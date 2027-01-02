import { publicFormHandler, text } from '@/lib/public-form'

export const runtime = 'nodejs'

/** POST /api/affiliates  (public -- the affiliate application form) */
export const POST = publicFormHandler({
  table: 'affiliates',
  required: ['name', 'email', 'affiliateType', 'planToHelp'],
  toRow: (body) => ({
    affiliate_type: text(body.affiliateType, 50),
    organization_name: text(body.organizationName, 200) || null,
    website: text(body.website, 300) || null,
    social_handle: text(body.socialHandle, 100) || null,
    plan_to_help: text(body.planToHelp, 2000),
  }),
  staffType: 'affiliate_internal',
  receipt: {
    type: 'affiliate_received',
    subject: 'We received your affiliate application',
    paragraphs: [
      'We received your application to become a Seed & Spoon affiliate. Thank you for wanting to help us reach children in Newark.',
      'We read every application and will contact you at our earliest convenience about next steps.',
    ],
  },
})
