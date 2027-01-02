import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireRole, ADMIN_ROLES } from '@/lib/api-auth'
import { logActivityServer } from '@/lib/activity-server'

function serviceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}

/** One full application, including confidential notes and a 5-minute resume link. */
export async function GET(request: NextRequest) {
  const auth = await requireRole(request, ADMIN_ROLES)
  if (auth instanceof NextResponse) return auth

  const id = request.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })

  const supabase = serviceClient()
  const [application, accommodations] = await Promise.all([
    supabase
      .from('volunteer_applications')
      .select('id, phone, preferred_contact, transportation, linkedin_url, message, resume_path, orientation_agreed, photo_consent')
      .eq('id', id)
      .maybeSingle(),
    supabase.from('volunteer_application_accommodations').select('notes').eq('application_id', id).maybeSingle(),
  ])

  // An unreadable accommodation note must not look like "none".
  const error = application.error ?? accommodations.error
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!application.data) return NextResponse.json({ error: 'Application not found' }, { status: 404 })

  const { resume_path, ...rest } = application.data
  let resumeUrl: string | null = null
  if (resume_path) {
    const { data, error: signError } = await supabase.storage.from('volunteer-resumes').createSignedUrl(resume_path, 300)
    if (signError) console.error('[admin/volunteers] resume link failed:', signError.message)
    resumeUrl = data?.signedUrl ?? null
  }

  return NextResponse.json(
    {
      application: {
        ...rest,
        has_resume: Boolean(resume_path),
        resume_url: resumeUrl,
        accommodations: accommodations.data?.notes ?? null,
      },
    },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}

export async function PATCH(request: NextRequest) {
  const auth = await requireRole(request, ADMIN_ROLES)
  if (auth instanceof NextResponse) return auth

  const { id, status } = await request.json()
  const supabase = serviceClient()

  const { data, error } = await supabase
    .from('volunteer_applications')
    .update({ status })
    .eq('id', id)
    .select('name, email')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  if (status === 'approved' || status === 'active') {
    try {
      await logActivityServer({
          event_type: 'volunteer.approved',
          record_type: 'volunteer',
          record_label: data?.name || data?.email || 'Volunteer',
          actor_name: 'Admin',
          metadata: { status, email: data?.email }
        })
    } catch {}
  }

  return NextResponse.json({ success: true })
}
