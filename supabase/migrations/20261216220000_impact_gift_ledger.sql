-- Impact Engine: public gift ledger.
--
-- Every completed, non-test gift as one anonymous line: date (Eastern), amount,
-- where it went (campaign title or Unrestricted), and type. Like
-- impact_org_snapshot(), anon never reads the donations table itself; this
-- SECURITY DEFINER function is the only door, and it returns no name, email,
-- donor id, receipt, note, or Stripe/transaction id.

create or replace function public.impact_gift_ledger()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'date', (coalesce(d.donated_at, d.created_at) at time zone 'America/New_York')::date,
    'amount', d.amount,
    'designation', coalesce(c.title, 'Unrestricted'),
    'campaign_slug', c.slug,
    'type', case
      when d.payment_method = 'in_kind' then 'in_kind'
      when d.donation_type = 'monthly' then 'monthly'
      else 'one_time'
    end
  ) order by coalesce(d.donated_at, d.created_at) desc), '[]'::jsonb)
  from donations d
  left join campaigns c on c.id = d.campaign_id
  where d.status = 'completed' and not d.is_test;
$$;

comment on function public.impact_gift_ledger() is
  'Impact Engine public gift ledger: date, amount, designation (campaign title or Unrestricted) and type for each completed non-test gift. No names, contact details, or transaction ids. Safe for public/anon use.';

revoke all on function public.impact_gift_ledger() from public;
grant execute on function public.impact_gift_ledger() to anon, authenticated;
