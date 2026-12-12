-- 5 Loaves participant survey: outcome measures for funders + multilingual links
--
-- Adds the two outcome measures chosen Dec 12, 2026:
--   1. Hunger Vital Sign (HVS) — validated 2-item food-insecurity screener,
--      asked at baseline and endline with a 30-day look-back (adapted from
--      the standard 12-month wording so pre/post change is visible).
--      A household screens positive if EITHER item is "often" or "sometimes" true.
--   2. Weekly consumption — about how many of the 10 meal-equivalents in each
--      child's kit were eaten (household average, 0-10).
-- Also: pilot is now 15 weekends (was 6), and we record the language the
-- family answered in (en / es / fr).
--
-- food_ran_out (old B6) is kept for history but no longer asked; HVS replaces it.

alter table public.survey_responses
  drop constraint if exists survey_responses_week_number_check;
alter table public.survey_responses
  add constraint survey_responses_week_number_check
  check (week_number between 1 and 15);

alter table public.survey_responses
  add column if not exists hvs_worried text
    check (hvs_worried is null or hvs_worried in ('often_true', 'sometimes_true', 'never_true')),
  add column if not exists hvs_didnt_last text
    check (hvs_didnt_last is null or hvs_didnt_last in ('often_true', 'sometimes_true', 'never_true')),
  add column if not exists meals_eaten numeric(3,1)
    check (meals_eaten is null or (meals_eaten >= 0 and meals_eaten <= 10)),
  add column if not exists response_language text
    check (response_language is null or response_language in ('en', 'es', 'fr'));

comment on column public.survey_responses.hvs_worried is
  'HVS item 1 (30-day look-back): worried food would run out before money to buy more';
comment on column public.survey_responses.hvs_didnt_last is
  'HVS item 2 (30-day look-back): food bought did not last and no money to get more';
comment on column public.survey_responses.meals_eaten is
  'Weekly: about how many of the 10 meal-equivalents per child were eaten (household average)';

-- Screens positive if either HVS item is often/sometimes true; null if neither answered.
create or replace function public.hvs_positive(worried text, didnt_last text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select case
    when worried is null and didnt_last is null then null
    else coalesce(worried in ('often_true', 'sometimes_true'), false)
      or coalesce(didnt_last in ('often_true', 'sometimes_true'), false)
  end
$$;

-- Recreate the metrics view with the new outcome columns appended at the end
-- (create or replace view only allows adding columns after existing ones).
create or replace view public.survey_metrics
with (security_invoker = true) as
with baseline as (
  select household_id, trips_per_week, miles_round_trip,
         delivery_times_per_week, delivery_fee_each,
         meals_from_stock, hours_per_week,
         hvs_worried, hvs_didnt_last
  from public.survey_responses
  where phase = 'baseline'
),
weekly_avg as (
  select household_id,
         avg(trips_per_week) as avg_trips,
         avg(delivery_times_per_week) as avg_delivery_times,
         avg(coalesce(delivery_total_paid, delivery_times_per_week * coalesce(delivery_fee_each, 0))) as avg_delivery_cost,
         avg(meals_from_stock) as avg_meals_from_stock,
         avg(hours_per_week) as avg_hours,
         count(*) as weeks_completed,
         avg(meals_eaten) as avg_meals_eaten
  from public.survey_responses
  where phase = 'weekly'
  group by household_id
),
endline as (
  select household_id, trips_per_week, miles_round_trip,
         delivery_times_per_week, delivery_fee_each,
         meals_from_stock, hours_per_week,
         recommend_score, feeding_ease,
         hvs_worried, hvs_didnt_last
  from public.survey_responses
  where phase = 'endline'
)
select
  b.household_id,
  b.trips_per_week as baseline_trips,
  coalesce(e.trips_per_week, wa.avg_trips) as pilot_trips,
  b.trips_per_week - coalesce(e.trips_per_week, wa.avg_trips) as trips_avoided,
  b.miles_round_trip,
  (b.trips_per_week - coalesce(e.trips_per_week, wa.avg_trips))
    * coalesce(e.miles_round_trip, b.miles_round_trip) as miles_not_traveled,
  (b.delivery_times_per_week * coalesce(b.delivery_fee_each, 0)) as baseline_delivery_cost_weekly,
  coalesce(
    wa.avg_delivery_cost,
    e.delivery_times_per_week * coalesce(e.delivery_fee_each, 0)
  ) as pilot_delivery_cost_weekly,
  (b.delivery_times_per_week * coalesce(b.delivery_fee_each, 0))
    - coalesce(
        wa.avg_delivery_cost,
        e.delivery_times_per_week * coalesce(e.delivery_fee_each, 0)
      ) as delivery_fees_averted_weekly,
  b.meals_from_stock as baseline_meals_from_stock,
  coalesce(e.meals_from_stock, wa.avg_meals_from_stock) as pilot_meals_from_stock,
  coalesce(e.meals_from_stock, wa.avg_meals_from_stock) - b.meals_from_stock as meals_from_stock_change,
  b.hours_per_week as baseline_hours,
  coalesce(e.hours_per_week, wa.avg_hours) as pilot_hours,
  b.hours_per_week - coalesce(e.hours_per_week, wa.avg_hours) as hours_saved,
  e.recommend_score,
  e.feeding_ease,
  wa.weeks_completed,
  -- Outcome measures (Dec 2026)
  public.hvs_positive(b.hvs_worried, b.hvs_didnt_last) as baseline_hvs_positive,
  public.hvs_positive(e.hvs_worried, e.hvs_didnt_last) as endline_hvs_positive,
  round(wa.avg_meals_eaten, 1) as avg_meals_eaten,
  round(wa.avg_meals_eaten / 10.0, 3) as share_meals_eaten
from baseline b
left join weekly_avg wa on wa.household_id = b.household_id
left join endline e on e.household_id = b.household_id;

-- Pilot-level summary for funder reports and the Impact Engine.
create or replace view public.survey_outcomes_summary
with (security_invoker = true) as
select
  count(*) filter (where baseline_hvs_positive is not null) as households_baseline_hvs,
  count(*) filter (where baseline_hvs_positive) as households_baseline_positive,
  count(*) filter (where endline_hvs_positive is not null) as households_endline_hvs,
  count(*) filter (where endline_hvs_positive) as households_endline_positive,
  -- Paired: households that answered HVS at both baseline and endline
  count(*) filter (where baseline_hvs_positive is not null and endline_hvs_positive is not null) as households_paired,
  count(*) filter (where baseline_hvs_positive and endline_hvs_positive = false) as households_improved,
  count(*) filter (where baseline_hvs_positive = false and endline_hvs_positive) as households_worsened,
  round(avg(avg_meals_eaten), 1) as avg_meals_eaten_per_kit,
  round(avg(share_meals_eaten), 3) as avg_share_meals_eaten
from public.survey_metrics;

revoke all on public.survey_outcomes_summary from anon;
grant select on public.survey_outcomes_summary to authenticated, service_role;
revoke execute on function public.hvs_positive(text, text) from public, anon;
grant execute on function public.hvs_positive(text, text) to authenticated, service_role;
