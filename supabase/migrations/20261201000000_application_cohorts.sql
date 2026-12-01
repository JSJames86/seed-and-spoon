-- 5 Loaves cohort cutoff.
--
-- Applications received on or before December 1, 2026 (Eastern time) go into
-- the first lottery for the current cohort. Anything received after that is
-- held for the next cohort selection (Spring/Summer 2027). Applications stay
-- open on a rolling basis; this view only labels each row so the intake team
-- knows which ones to consider.
--
-- Read-only and additive. security_invoker keeps the applications table's
-- service-role-only RLS in force for anyone querying the view.

create or replace view public.application_cohorts
with (security_invoker = true) as
select
  a.id,
  a.created_at,
  (a.created_at at time zone 'America/New_York') as received_at_eastern,
  case
    when a.created_at < timestamptz '2026-12-02 00:00:00 America/New_York'
      then 'current'
    else 'next'
  end as cohort,
  a.created_at < timestamptz '2026-12-02 00:00:00 America/New_York'
    as in_first_lottery,
  a.status,
  a.first_name,
  a.last_name,
  a.email,
  a.phone
from public.applications a;

revoke all on public.application_cohorts from anon, authenticated;

comment on view public.application_cohorts is
  'Labels each 5 Loaves application by cohort. cohort = current (received on or before Dec 1, 2026 ET, first lottery) or next (after Dec 1, Spring/Summer 2027 selection).';
