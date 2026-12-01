-- Flag staff test transactions so they never count toward totals.
--
-- Eight Stripe test charges from 2026-05-30 ($1 x7, $5 x1) were made by
-- Janelle while testing checkout. They're kept for Stripe reconciliation and
-- excluded everywhere by is_test.
--
-- Applied via Supabase MCP on 2026-12-01; recorded here for the repo history.

alter table public.donations add column if not exists is_test boolean not null default false;

comment on column public.donations.is_test is
  'True for test transactions made by staff. Excluded from campaign totals, the Impact Engine, and reports. Rows are kept for Stripe reconciliation.';

update public.donations
   set is_test = true
 where created_at::date = '2026-05-30'
   and amount in (1.00, 5.00);
