-- Impact Engine, layer 2: "Where Seed & Spoon Is".
--
-- One SECURITY DEFINER function that returns aggregate counts only, so the
-- public /impact page can show live totals without anon ever reading
-- applications, enrollments, deliveries, or donations (all service-role only).
-- No row, name, contact detail, or per-family field ever leaves this function.
--
-- Money rules match lib/campaignTotals.js: completed gifts only, in-kind
-- counted separately from cash, and test transactions (is_test) excluded.

create or replace function public.impact_org_snapshot()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'as_of', now(),
    'applications', (
      select jsonb_build_object(
        'families', count(*),
        'children', coalesce(sum(case when jsonb_typeof(children) = 'array' then jsonb_array_length(children) else 0 end), 0),
        'essex_families', count(*) filter (where essex_county),
        'first_received', min(created_at)::date,
        'last_received', max(created_at)::date
      ) from applications
    ),
    'enrolled', (
      select jsonb_build_object(
        'families', count(*),
        'children', coalesce(sum(children_count), 0)
      ) from household_enrollments where status in ('active', 'enrolled')
    ),
    'service', jsonb_build_object(
      'deliveries_completed', (select count(*) from service_deliveries where status = 'completed'),
      'meal_equivalents_delivered', (select coalesce(sum(quantity), 0) from impact_meals where not coalesce(is_deleted, false))
    ),
    'giving', (
      select jsonb_build_object(
        'gifts', count(*),
        'total', coalesce(sum(amount) filter (where coalesce(payment_method, '') <> 'in_kind'), 0),
        'unrestricted_total', coalesce(sum(amount) filter (where campaign_id is null and coalesce(payment_method, '') <> 'in_kind'), 0),
        'in_kind_total', coalesce(sum(amount) filter (where payment_method = 'in_kind'), 0)
      ) from donations where status = 'completed' and not is_test
    ),
    'campaigns', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'slug', c.slug,
        'title', c.title,
        'goal', c.goal_amount,
        'raised_cash', coalesce((select sum(d.amount) from donations d
                                  where d.campaign_id = c.id and d.status = 'completed'
                                    and not d.is_test and coalesce(d.payment_method, '') <> 'in_kind'), 0),
        'in_kind', coalesce((select sum(d.amount) from donations d
                              where d.campaign_id = c.id and d.status = 'completed'
                                and not d.is_test and d.payment_method = 'in_kind'), 0),
        'gift_count', (select count(*) from donations d
                        where d.campaign_id = c.id and d.status = 'completed' and not d.is_test)
      ) order by c.created_at), '[]'::jsonb)
      from campaigns c where c.status = 'active'
    )
  );
$$;

comment on function public.impact_org_snapshot() is
  'Impact Engine org layer: aggregate counts only (no rows, names, or contact details) from applications, enrollments, deliveries, meals, donations (excluding is_test), and active campaigns. Safe for public/anon use.';

revoke all on function public.impact_org_snapshot() from public;
grant execute on function public.impact_org_snapshot() to anon, authenticated;
