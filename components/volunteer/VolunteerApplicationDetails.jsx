'use client'
import { useState } from 'react'
import { authFetch } from '@/lib/auth-fetch'
import { CONTACT_OPTIONS, TRANSPORTATION_OPTIONS } from '@/data/volunteerApplication'

const labelFor = (options, key) => options.find(o => o.key === key)?.label ?? 'Not recorded'
const yesNo = (v) => (v === true ? 'Yes' : v === false ? 'No' : 'Not recorded')

function Row({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-medium text-gray-500">{label}</dt>
      <dd className="text-sm text-charcoal whitespace-pre-wrap break-words">{children}</dd>
    </div>
  )
}

/** Loads one application on demand, so private notes are only fetched when an admin opens them. */
export default function VolunteerApplicationDetails({ id }) {
  const [open, setOpen] = useState(false)
  const [details, setDetails] = useState(null)
  const [error, setError] = useState(null)

  const toggle = async () => {
    if (open) { setOpen(false); return }
    setOpen(true)
    setError(null)
    setDetails(null)
    // Fetch every time it opens: the resume link expires after 5 minutes.
    try {
      const res = await authFetch(`/api/admin/volunteers?id=${encodeURIComponent(id)}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setDetails(data.application)
    } catch {
      setError('Could not load this application. Please try again.')
    }
  }

  return (
    <div className="mb-3">
      <button type="button" onClick={toggle} aria-expanded={open}
        className="text-xs font-semibold text-green-700 hover:underline">
        {open ? 'Hide full application' : 'View full application'}
      </button>
      {open && (
        <div className="mt-2 rounded-lg bg-gray-50 p-3">
          {error ? <p className="text-sm text-red-600" role="alert">{error}</p>
            : !details ? <p className="text-sm text-gray-500">Loading…</p>
            : (
              <dl className="grid gap-3 sm:grid-cols-2">
                <Row label="Phone">{details.phone || 'None given'}</Row>
                <Row label="Preferred contact">{labelFor(CONTACT_OPTIONS, details.preferred_contact)}</Row>
                <Row label="Transportation">{labelFor(TRANSPORTATION_OPTIONS, details.transportation)}</Row>
                <Row label="LinkedIn">
                  {details.linkedin_url
                    ? <a href={details.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-green-700 underline">{details.linkedin_url}</a>
                    : 'None saved'}
                </Row>
                <Row label="Resume">
                  {details.resume_url
                    ? <a href={details.resume_url} target="_blank" rel="noopener noreferrer" className="text-green-700 underline">Open resume</a>
                    : details.has_resume ? 'Could not open the file. Please try again.' : 'None saved'}
                </Row>
                <Row label="Agreed to orientation">{yesNo(details.orientation_agreed)}</Row>
                <Row label="Photo consent">{yesNo(details.photo_consent)}</Row>
                <div className="sm:col-span-2">
                  <Row label="Message">{details.message || 'None saved'}</Row>
                </div>
                <div className="sm:col-span-2">
                  <Row label="Accommodations (confidential)">{details.accommodations || 'None saved'}</Row>
                </div>
              </dl>
            )}
        </div>
      )}
    </div>
  )
}
