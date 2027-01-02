import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { createClient } from '@supabase/supabase-js'
import { sendEmail } from '@/lib/email-service'
import { notifyStaff } from '@/lib/notify'
import { checkRateLimit, getClientIp } from '@/lib/api-helpers'
import { renderVolunteerConfirmationEmail } from '@/emails/templates/volunteer'
import {
  CONTACT_OPTIONS,
  TRANSPORTATION_OPTIONS,
  RESUME_MAX_BYTES,
  RESUME_TYPES,
  RESUME_TYPE_ERROR,
  RESUME_SIZE_ERROR,
} from '@/data/volunteerApplication'

/**
 * POST /api/email/volunteer  (public -- the Volunteer page posts here)
 *
 * multipart/form-data: `payload` (JSON string) plus an optional `resume` file.
 * Plain JSON without a resume is accepted too.
 *
 * Resumes go to the private `volunteer-resumes` bucket. Accommodation notes go
 * to their own table and are never put in an email.
 */

export const runtime = 'nodejs'

const BUCKET = 'volunteer-resumes'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DAY_MS = 24 * 60 * 60 * 1000
const SAVE_ERROR = 'We couldn’t save your application. Please try again, or email hello@seedandspoon.org.'

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const bad = (error: string, status = 422) => NextResponse.json({ error }, { status })
const oneOf = (list: { key: string }[], v: string) => (list.some((o) => o.key === v) ? v : null)

function getServiceSupabase() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Missing Supabase service role environment variables')
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

/** The file's type by extension, only if its first bytes agree. */
function resumeExt(name: string, bytes: Buffer): keyof typeof RESUME_TYPES | null {
  const ext = name.split('.').pop()?.toLowerCase()
  const head = bytes.subarray(0, 4).toString('hex')
  if (ext === 'pdf' && head === '25504446') return 'pdf'
  if (ext === 'docx' && head === '504b0304') return 'docx'
  if (ext === 'doc' && head === 'd0cf11e0') return 'doc'
  return null
}

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`volunteer_ip:${getClientIp(req)}`, 10, DAY_MS).allowed) {
    return bad('We’ve received several applications from this network today. Please email hello@seedandspoon.org instead.', 429)
  }

  let body: Record<string, unknown>
  let resume: File | null = null
  try {
    if ((req.headers.get('content-type') ?? '').includes('multipart/form-data')) {
      const form = await req.formData()
      body = JSON.parse(String(form.get('payload') ?? '{}'))
      const file = form.get('resume')
      resume = file && typeof file !== 'string' && file.size > 0 ? file : null
    } else {
      body = await req.json()
    }
    if (!body || typeof body !== 'object') throw new Error('not an object')
  } catch {
    return bad('We couldn’t read the form. Please try again.', 400)
  }

  const name = str(body.name, 160)
  const email = str(body.email, 200).toLowerCase()
  const phone = str(body.phone, 30) || null
  const availability = str(body.availability, 1000)
  const interests = Array.isArray(body.interests)
    ? body.interests.map((i) => str(i, 120)).filter(Boolean).slice(0, 50)
    : []
  const linkedin = str(body.linkedin, 300)
  const accommodations = str(body.accessibilityNotes, 2000)

  if (!name || !availability || interests.length === 0) return bad('Please fill in all required fields.')
  if (!EMAIL_RE.test(email)) return bad('Please enter a valid email address.')
  if (linkedin && !/^https?:\/\//i.test(linkedin)) return bad('Please enter your full LinkedIn link, starting with https://')

  let resumeBytes: Buffer | null = null
  let ext: keyof typeof RESUME_TYPES | null = null
  if (resume) {
    if (resume.size > RESUME_MAX_BYTES) return bad(RESUME_SIZE_ERROR)
    resumeBytes = Buffer.from(await resume.arrayBuffer())
    ext = resumeExt(resume.name, resumeBytes)
    if (!ext) return bad(RESUME_TYPE_ERROR)
  }

  const supabase = getServiceSupabase()
  const id = randomUUID()

  // Upload first so the row never points to a missing file.
  let resumePath: string | null = null
  if (resumeBytes && ext) {
    resumePath = `applications/${id}/resume.${ext}`
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(resumePath, resumeBytes, { contentType: RESUME_TYPES[ext], upsert: false })
    if (error) {
      console.error('[volunteer] resume upload failed:', error.message)
      return bad('We couldn’t upload your resume. Please try again, or apply without it and email it to us.', 500)
    }
  }

  const { error: dbError } = await supabase.from('volunteer_applications').insert({
    id,
    name,
    email,
    phone,
    interests,
    availability,
    preferred_contact: oneOf(CONTACT_OPTIONS, str(body.preferredContact, 20)),
    transportation: oneOf(TRANSPORTATION_OPTIONS, str(body.transportation, 20)),
    linkedin_url: linkedin || null,
    message: str(body.message, 4000) || null,
    resume_path: resumePath,
    orientation_agreed: typeof body.orientationAgreed === 'boolean' ? body.orientationAgreed : null,
    photo_consent: typeof body.photoConsent === 'boolean' ? body.photoConsent : null,
    status: 'pending',
  })

  if (dbError) {
    console.error('[volunteer] db error:', dbError.message)
    if (resumePath) await supabase.storage.from(BUCKET).remove([resumePath])
    return bad(SAVE_ERROR, 500)
  }

  if (accommodations) {
    const { error } = await supabase
      .from('volunteer_application_accommodations')
      .insert({ application_id: id, notes: accommodations })
    if (error) {
      // Never tell someone we have a request we failed to keep: undo and ask them to retry.
      console.error('[volunteer] accommodations save failed:', error.message)
      await supabase.from('volunteer_applications').delete().eq('id', id)
      if (resumePath) await supabase.storage.from(BUCKET).remove([resumePath])
      return bad(SAVE_ERROR, 500)
    }
  }

  try {
    const html = await renderVolunteerConfirmationEmail({
      firstName: name.split(' ')[0],
      interests,
      availability,
    })

    await sendEmail({
      to: email,
      subject: 'We received your volunteer application',
      html,
      emailType: 'volunteer_confirmation',
      metadata: { volunteer_id: id },
    })
  } catch (emailError) {
    console.error('[volunteer] email error:', emailError)
  }

  await notifyStaff({
    type: 'volunteer_internal',
    table: 'volunteer_applications',
    record: { name, email, phone, interests, availability, resume_path: resumePath },
    metadata: { volunteer_id: id },
  })

  return NextResponse.json({ success: true, volunteerId: id }, { status: 200 })
}
