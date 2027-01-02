import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase-server'
import { sendTransactional } from '@/lib/email'
import { notifyStaff } from '@/lib/notify'
import { checkRateLimit, getClientIp } from '@/lib/api-helpers'
import FormReceived from '@/emails/FormReceived'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DAY_MS = 24 * 60 * 60 * 1000
const SAVE_ERROR = 'We couldn’t save your form. Please try again, or email hello@seedandspoon.org.'

type Body = Record<string, unknown>

type PublicForm = {
  table: 'food_drives' | 'affiliates'
  required: string[]
  /** Returns the columns to save, or an error message to show the person. */
  toRow: (body: Body) => Record<string, unknown> | string
  staffType: string
  receipt: { type: string; subject: string; paragraphs: string[] }
}

export const text = (v: unknown, max: number) => (v == null ? '' : String(v).trim().slice(0, max))

/**
 * Shared handler for simple public forms: validate, save, thank the person,
 * and alert staff. Only reports success once the row is saved. A failed email
 * never fails the submission.
 */
export function publicFormHandler(form: PublicForm) {
  return async function POST(request: NextRequest) {
    if (!checkRateLimit(`${form.table}_ip:${getClientIp(request)}`, 10, DAY_MS).allowed) {
      return NextResponse.json(
        { error: 'We’ve received several forms from this network today. Please email hello@seedandspoon.org instead.' },
        { status: 429 }
      )
    }

    let body: Body
    try {
      body = await request.json()
      if (!body || typeof body !== 'object') throw new Error('not an object')
    } catch {
      return NextResponse.json({ error: 'We couldn’t read the form. Please try again.' }, { status: 400 })
    }

    if (form.required.some((field) => !text(body[field], 1))) {
      return NextResponse.json({ error: 'Please fill in all required fields.' }, { status: 400 })
    }
    const name = text(body.name, 200)
    const email = text(body.email, 200).toLowerCase()
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }

    const fields = form.toRow(body)
    if (typeof fields === 'string') return NextResponse.json({ error: fields }, { status: 400 })

    const row = {
      name,
      email,
      phone: text(body.phone, 30) || null,
      ...fields,
      status: 'pending',
      submitted_at: new Date().toISOString(),
    }

    const supabase = createServiceClient()
    if (!supabase) {
      console.error(`[${form.table}] Supabase service client is not configured`)
      return NextResponse.json({ error: SAVE_ERROR }, { status: 503 })
    }
    const { error } = await supabase.from(form.table).insert([row])
    if (error) {
      console.error(`[${form.table}] insert failed:`, error.message)
      return NextResponse.json({ error: SAVE_ERROR }, { status: 500 })
    }

    try {
      await sendTransactional({
        type: form.receipt.type,
        to: email,
        subject: form.receipt.subject,
        react: FormReceived({
          firstName: name.split(' ')[0],
          preview: form.receipt.subject,
          paragraphs: form.receipt.paragraphs,
        }),
      })
    } catch (err) {
      console.error(`[${form.table}] receipt email failed:`, err)
    }

    await notifyStaff({ type: form.staffType, table: form.table, record: row })

    return NextResponse.json({ ok: true, stored: true })
  }
}
