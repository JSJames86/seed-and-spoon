/**
 * Impact Engine model: constants, types, and pure helpers shared by the server
 * data layer and the client components. No I/O here.
 *
 * The modeling standard is year-round, full coverage: every food-insecure
 * child gets 10 meal-equivalents a week, 52 weeks a year, at a $5 FOOD cost
 * each. That is the food cost of ending childhood food insecurity, not the
 * cost of the 5 Loaves pilot (15 weekends), and not the full cost of running
 * a program. Keep both distinctions in copy.
 */

export type MetricStatus = "projected" | "estimated" | "actual" | "pending" | "not_measured";

/** An operational count is Actual only once a record exists; before that it is Not yet measured, never 0. */
export function statusForCount(count: number | null | undefined): MetricStatus {
  return typeof count === "number" && count > 0 ? "actual" : "not_measured";
}

export const WEEKS_PER_YEAR = 52;
export const MEAL_EQUIVALENTS_PER_CHILD_WEEK = 10;
/**
 * FOOD cost per meal-equivalent. Program operations & distribution (trays,
 * carriers, packaging, kitchen, fuel) and organizational costs are NOT
 * included and must never be described as "fully loaded".
 */
export const DEFAULT_COST_PER_MEAL_EQUIVALENT = 5;

/** Weekend kit weight assumption carried over from v1 (12 lbs per 10-meal kit). */
export const LBS_PER_MEAL_EQUIVALENT = 1.2;
/** Carried over from v1; family-based. */
export const GROCERY_TRIPS_AVOIDED_PER_FAMILY_WEEK = 1.5;
/** Carried over from v1; family-based. */
export const VOLUNTEER_HOURS_PER_FAMILY_WEEK = 0.15;

export const PILOT_CAPACITY_CHILDREN = 25;
export const PILOT_CAPACITY_FAMILIES = 15;
export const FALLBACK_CHILDREN_PER_FAMILY = 2.0;

export const HOME_COUNTY = "Essex";

export type OurPhase = {
  kind: "ours";
  id: 1 | 2 | 3;
  name: string;
  children: number;
  /** Planned families, when known (the pilot is capped at 15). Otherwise estimated. */
  families?: number;
  /** null hides the period. Only the pilot has a confirmed year. */
  period: string | null;
};

/** Seed & Spoon's own plan. Growth and Scale carry over the v1 targets, in children. */
export const OUR_PHASES: OurPhase[] = [
  { kind: "ours", id: 1, name: "Pilot", children: PILOT_CAPACITY_CHILDREN, families: PILOT_CAPACITY_FAMILIES, period: "2027" },
  { kind: "ours", id: 2, name: "Growth", children: 432, period: null },
  { kind: "ours", id: 3, name: "Scale", children: 8640, period: null },
];

export type NeedRow = {
  type: "nation" | "state" | "county";
  name: string;
  year: number;
  rate: number | null;
  priorYear: number | null;
  priorRate: number | null;
  population: number | null;
  count: number | null;
  countMethod: "published" | "rate_x_population" | null;
  rateSource: string;
  rateSourceUrl: string | null;
  rateSourcePage: string | null;
  populationSource: string | null;
  notes: string | null;
};

export type NeedData = {
  counties: NeedRow[];
  state: NeedRow | null;
  nation: NeedRow | null;
};

export type OrgCampaign = {
  slug: string;
  title: string;
  goal: number;
  raised_cash: number;
  in_kind: number;
  gift_count: number;
};

export type OrgSnapshot = {
  as_of: string;
  applications: {
    families: number;
    children: number;
    essex_families: number;
    first_received: string | null;
    last_received: string | null;
  };
  enrolled: { families: number; children: number };
  service: { deliveries_completed: number; meal_equivalents_delivered: number };
  giving: { gifts: number; total: number; unrestricted_total: number; in_kind_total: number };
  campaigns: OrgCampaign[];
};

export function costPerChildYear(costPerMealEquivalent = DEFAULT_COST_PER_MEAL_EQUIVALENT) {
  return WEEKS_PER_YEAR * MEAL_EQUIVALENTS_PER_CHILD_WEEK * costPerMealEquivalent;
}

export function childrenPerFamily(org: OrgSnapshot | null) {
  const a = org?.applications;
  if (a && a.families > 0 && a.children > 0) return a.children / a.families;
  return FALLBACK_CHILDREN_PER_FAMILY;
}

export function calcOutputs(children: number, costPerMealEquivalent: number, kidsPerFamily: number) {
  const families = Math.round(children / kidsPerFamily);
  const mealEqPerYear = children * MEAL_EQUIVALENTS_PER_CHILD_WEEK * WEEKS_PER_YEAR;
  const lbsPerYear = Math.round(mealEqPerYear * LBS_PER_MEAL_EQUIVALENT);
  const tripsAvoided = Math.round(families * GROCERY_TRIPS_AVOIDED_PER_FAMILY_WEEK * WEEKS_PER_YEAR);
  const perChild = costPerChildYear(costPerMealEquivalent);
  const annualCost = children * perChild;
  const weeklyCost = children * MEAL_EQUIVALENTS_PER_CHILD_WEEK * costPerMealEquivalent;
  return {
    children,
    families,
    mealEqPerYear,
    lbsPerYear,
    tripsAvoided,
    annualCost,
    weeklyCost,
    perChild,
    childrenPer100k: Math.floor(100_000 / perChild),
    childrenPerMillion: Math.floor(1_000_000 / perChild),
  };
}

export function pct(part: number, whole: number | null | undefined) {
  if (!whole) return null;
  return (part / whole) * 100;
}

export function fmt(n: number) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 10_000) return (n / 1_000).toFixed(1) + "K";
  return Math.round(n).toLocaleString("en-US");
}

export function fmtDollar(n: number) {
  if (n >= 1_000_000) return "$" + (n / 1_000_000).toFixed(n >= 100_000_000 ? 0 : 1) + "M";
  if (n >= 10_000) return "$" + Math.round(n / 1_000).toLocaleString("en-US") + "K";
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function fmtPct(p: number | null, digits?: number) {
  if (p === null || !isFinite(p)) return "—";
  const d = digits ?? (p > 0 && p < 1 ? 2 : 1);
  return p.toFixed(d) + "%";
}

export function fmtRate(rate: number | null) {
  return rate === null ? "—" : (rate * 100).toFixed(1) + "%";
}

export function countySlug(name: string) {
  return name.toLowerCase().replace(/\s+/g, "-");
}
