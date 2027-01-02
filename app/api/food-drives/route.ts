import { publicFormHandler, text } from '@/lib/public-form'

export const runtime = 'nodejs'

/** POST /api/food-drives  (public -- the Host a Food Drive form) */
export const POST = publicFormHandler({
  table: 'food_drives',
  required: ['name', 'email', 'driveType', 'expectedDate', 'location', 'collectionType'],
  toRow: (body) => {
    const expectedDate = text(body.expectedDate, 10)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(expectedDate) || Number.isNaN(Date.parse(expectedDate))) {
      return 'Please enter a valid date.'
    }
    return {
      drive_type: text(body.driveType, 100),
      expected_date: expectedDate,
      location: text(body.location, 300),
      collection_type: text(body.collectionType, 100),
      needs_support: body.needsSupport === true,
      notes: text(body.notes, 2000) || null,
    }
  },
  staffType: 'food_drive_internal',
  receipt: {
    type: 'food_drive_received',
    subject: 'We received your food drive request',
    paragraphs: [
      'We received your request to host a food drive for Seed & Spoon. Thank you for wanting to help children in Newark.',
      'We’ll contact you at our earliest convenience to confirm the details. Please wait to hear from us before you start collecting.',
    ],
  },
})
