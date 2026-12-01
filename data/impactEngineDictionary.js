/**
 * Impact Engine data dictionary and metric status rules.
 *
 * Every number on /impact should map to an entry here: what it means, how it
 * is calculated, where it comes from, and what status it carries. The page
 * renders this list, so the definitions people read and the ones the code
 * uses stay the same.
 *
 * Statuses (the only five allowed):
 *   projected     Expected from program design or an approved planning assumption.
 *   estimated     A planning figure from incomplete information or an approximation
 *                 (including published modeled estimates such as Map the Meal Gap).
 *   actual        Supported by an operational record in the database.
 *   pending       Entered but not yet confirmed against the required evidence.
 *   not_measured  No reliable data yet. Shown as "Not yet measured", never as 0.
 */

export const METRIC_STATUSES = {
  projected: { label: 'Projected', description: 'Expected from program design or an approved planning assumption.' },
  estimated: { label: 'Estimated', description: 'An approximation or a published modeled estimate.' },
  actual: { label: 'Actual', description: 'Supported by an operational record.' },
  pending: { label: 'Pending verification', description: 'Recorded but not yet confirmed against evidence.' },
  not_measured: { label: 'Not yet measured', description: 'No reliable data yet.' },
};

/** kind: 'need' (context), 'output' (what we do), 'outcome' (change that results), 'financial', 'demand' */
export const IMPACT_METRICS = [
  // Layer 1: need
  {
    key: 'need_rate',
    name: 'Child food insecurity rate',
    kind: 'need',
    status: 'estimated',
    unit: 'percent of children under 18',
    definition: 'Estimated share of children living in food-insecure households.',
    calculation: 'Published by NJ OFSA from Feeding America Map the Meal Gap; not recalculated by Seed & Spoon.',
    source: 'need_estimates (rate_source, rate_source_url, rate_source_page)',
    frequency: 'Annually, when a new Map the Meal Gap release is published',
    verification: 'Row checked against the source table before insert; source page stored on each row.',
  },
  {
    key: 'need_count',
    name: 'Food-insecure children',
    kind: 'need',
    status: 'estimated',
    unit: 'children',
    definition: 'Estimated number of children in food-insecure households.',
    calculation: 'State: published count. Counties: rate × child population (Seed & Spoon calculation).',
    source: 'need_estimates (food_insecure_count, count_method, population_source)',
    frequency: 'Annually',
    verification: 'County counts must sum to within ~1% of the published state count.',
  },
  {
    key: 'food_cost_full_coverage',
    name: 'Food cost of full coverage',
    kind: 'financial',
    status: 'projected',
    unit: 'US dollars per year',
    definition:
      'Food cost to provide every child in a group 10 meal-equivalents a week, year-round. Food only: program operations & distribution and organizational costs are not included.',
    calculation: 'children × 52 weeks × 10 meal-equivalents × $5 food cost per meal-equivalent',
    source: 'Seed & Spoon planning standard ($5 food cost per meal-equivalent)',
    frequency: 'Recalculated on every page view',
    verification: 'The $5 standard is reviewed against actual food purchases once deliveries begin.',
  },
  // Layer 2: where we are
  {
    key: 'applications',
    name: 'Families and children who applied',
    kind: 'demand',
    status: 'actual',
    unit: 'families; children',
    definition: 'Applications received through the website Get Help form. An application is not an enrollment.',
    calculation: 'Count of application records; children counted from each application’s child list.',
    source: 'impact_org_snapshot() → applications (aggregates only)',
    frequency: 'Live (page refreshes hourly)',
    verification: 'Each application is a stored form submission.',
  },
  {
    key: 'children_enrolled',
    name: 'Children enrolled',
    kind: 'output',
    status: 'actual',
    unit: 'children',
    definition: 'Children in households with an active 5 Loaves enrollment.',
    calculation: 'Sum of children_count on active enrollments.',
    source: 'impact_org_snapshot() → enrolled',
    frequency: 'Live',
    verification: 'Enrollment completed and allergen matrix confirmed. Shown as Not yet measured before the first enrollment.',
  },
  {
    key: 'deliveries_completed',
    name: 'Deliveries completed',
    kind: 'output',
    status: 'actual',
    unit: 'deliveries',
    definition: 'Weekend kit deliveries recorded as completed.',
    calculation: 'Count of completed delivery records.',
    source: 'impact_org_snapshot() → service.deliveries_completed',
    frequency: 'Live',
    verification:
      'Planned: a doorstep scan of the carrier’s NFC tag records the delivery as Pending verification; staff confirmation makes it Actual. Not yet measured before the first delivery.',
  },
  {
    key: 'meal_equivalents_delivered',
    name: 'Meal-equivalents delivered',
    kind: 'output',
    status: 'actual',
    unit: 'meal-equivalents',
    definition: 'Meals and snacks delivered, counted in meal-equivalents (a weekend kit is 10).',
    calculation: 'Sum of recorded quantities.',
    source: 'impact_org_snapshot() → service.meal_equivalents_delivered',
    frequency: 'Live',
    verification: 'Not yet measured before the first delivery.',
  },
  {
    key: 'campaign_raised',
    name: 'Raised toward a campaign',
    kind: 'financial',
    status: 'actual',
    unit: 'US dollars',
    definition: 'Completed gifts restricted to a campaign. Cash and in-kind are counted; test transactions are excluded.',
    calculation: 'Sum of completed, non-test donations attributed to the campaign.',
    source: 'impact_org_snapshot() → campaigns',
    frequency: 'Live',
    verification: 'Stripe payment record, check record, or in-kind receipt.',
  },
  {
    key: 'general_support',
    name: 'General support (unrestricted)',
    kind: 'financial',
    status: 'actual',
    unit: 'US dollars',
    definition: 'Completed cash gifts not restricted to a campaign. Allocated under the 30/60/10 policy.',
    calculation: 'Sum of completed, non-test, non-in-kind donations with no campaign.',
    source: 'impact_org_snapshot() → giving.unrestricted_total',
    frequency: 'Live',
    verification: 'Stripe payment record or check record.',
  },
  // Layer 3: projections
  {
    key: 'phase_children',
    name: 'Children in a phase or goal',
    kind: 'output',
    status: 'projected',
    unit: 'children',
    definition: 'Planned reach for a phase (Pilot, Growth, Scale) or a shared goal (a county, New Jersey).',
    calculation: 'Phase targets are fixed planning figures; shared goals equal the latest need estimate.',
    source: 'lib/impactEngine/model.ts (OUR_PHASES); need_estimates',
    frequency: 'On change',
    verification: 'Phase targets are planning assumptions, not commitments.',
  },
  {
    key: 'families_estimate',
    name: 'Families (estimate)',
    kind: 'output',
    status: 'estimated',
    unit: 'families',
    definition: 'Families implied by a number of children. The pilot uses its planned 15 families.',
    calculation: 'children ÷ children per family, where children per family = children ÷ families across 5 Loaves applications (2.0 if none).',
    source: 'impact_org_snapshot() → applications',
    frequency: 'Live',
    verification: 'Replaced by enrollment counts once families enroll.',
  },
  {
    key: 'meal_equivalents_projected',
    name: 'Meal-equivalents per year (projected)',
    kind: 'output',
    status: 'projected',
    unit: 'meal-equivalents',
    definition: 'Meal-equivalents a group of children would receive at full coverage.',
    calculation: 'children × 10 × 52',
    source: 'Planning standard',
    frequency: 'On page view',
    verification: 'Compared with actual deliveries once available.',
  },
  {
    key: 'lbs_food',
    name: 'Pounds of food per year',
    kind: 'output',
    status: 'estimated',
    unit: 'pounds',
    definition: 'Rough weight of food at full coverage.',
    calculation: 'meal-equivalents × 1.2 lbs (from a 12 lb, 10-meal kit assumption)',
    source: 'Planning assumption; not yet weighed',
    frequency: 'On page view',
    verification: 'To be replaced with weighed kit data after launch.',
  },
  {
    key: 'grocery_trips_avoided',
    name: 'Grocery trips avoided',
    kind: 'outcome',
    status: 'estimated',
    unit: 'trips per year',
    definition: 'Rough estimate of family grocery trips a kit could replace.',
    calculation: 'families × 1.5 trips per week × 52',
    source: 'Planning assumption; not measured',
    frequency: 'On page view',
    verification:
      'Will be checked against the 5 Loaves participant survey (trips per week at baseline vs. endline). Until then it is an estimate, not a result.',
  },
  {
    key: 'volunteer_hours',
    name: 'Volunteer hours per week',
    kind: 'output',
    status: 'estimated',
    unit: 'hours',
    definition: 'Rough staffing estimate for packing and delivery.',
    calculation: 'families × 0.15 hours',
    source: 'Planning assumption',
    frequency: 'On page view',
    verification: 'To be replaced with logged volunteer hours.',
  },
  {
    key: 'family_reported_outcomes',
    name: 'Family-reported changes in food access',
    kind: 'outcome',
    status: 'not_measured',
    unit: 'survey measures',
    definition:
      'Changes families report between the baseline and endline 5 Loaves surveys (for example, whether food ran out, trips per week, ease of feeding the family).',
    calculation: 'Baseline vs. endline comparison from the participant survey.',
    source: 'survey_responses; survey_metrics view',
    frequency: 'Each cohort',
    verification: 'Voluntary family responses. No causal claim without an appropriate comparison.',
  },
];

export const METRICS_BY_KEY = Object.fromEntries(IMPACT_METRICS.map((m) => [m.key, m]));
