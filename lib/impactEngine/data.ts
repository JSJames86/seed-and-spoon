/**
 * Impact Engine data layer (server only).
 *
 * Both sources are public by design and read with the anon client:
 *   - need_estimates: published food insecurity estimates (public-read RLS)
 *   - impact_org_snapshot(): SECURITY DEFINER function that returns aggregate
 *     counts only. Never query applications, enrollments, donations, or
 *     deliveries directly from here: they are service-role only on purpose.
 *
 * Every fetch fails closed (returns null) so the page renders its fallbacks
 * instead of stale or invented numbers.
 */
// Server-only by convention: imported from app/impact/page.tsx (a server component).
import { supabase } from "@/lib/supabase";
import type { GiftLedgerRow, NeedData, NeedRow, OrgSnapshot } from "./model";

type RawNeedRow = {
  geography_type: "nation" | "state" | "county" | "municipality";
  geography_name: string;
  year: number;
  food_insecurity_rate: string | number | null;
  population: number | null;
  food_insecure_count: number | null;
  count_method: NeedRow["countMethod"];
  rate_source: string;
  rate_source_url: string | null;
  rate_source_page: string | null;
  population_source: string | null;
  notes: string | null;
};

const num = (v: string | number | null) => (v === null || v === undefined ? null : Number(v));

export async function getNeedData(stateCode = "NJ"): Promise<NeedData | null> {
  try {
    const { data, error } = await supabase
      .from("need_estimates")
      .select(
        "geography_type, geography_name, year, food_insecurity_rate, population, food_insecure_count, count_method, rate_source, rate_source_url, rate_source_page, population_source, notes"
      )
      .eq("population_group", "children_under_18")
      .or(`state_code.eq.${stateCode},geography_type.eq.nation`)
      .order("year", { ascending: false });
    if (error) throw error;

    // Group by geography; newest year first thanks to the order above.
    const groups = new Map<string, RawNeedRow[]>();
    for (const r of (data ?? []) as RawNeedRow[]) {
      if (r.geography_type === "municipality") continue;
      const key = `${r.geography_type}|${r.geography_name}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(r);
    }

    const rows: NeedRow[] = [];
    for (const list of groups.values()) {
      const latest = list[0];
      const prior = list.find((r) => r.year < latest.year && r.food_insecurity_rate !== null) ?? null;
      rows.push({
        type: latest.geography_type as NeedRow["type"],
        name: latest.geography_name,
        year: latest.year,
        rate: num(latest.food_insecurity_rate),
        priorYear: prior?.year ?? null,
        priorRate: prior ? num(prior.food_insecurity_rate) : null,
        population: latest.population,
        count: latest.food_insecure_count,
        countMethod: latest.count_method,
        rateSource: latest.rate_source,
        rateSourceUrl: latest.rate_source_url,
        rateSourcePage: latest.rate_source_page,
        populationSource: latest.population_source,
        notes: prior?.notes ?? latest.notes,
      });
    }

    const counties = rows
      .filter((r) => r.type === "county")
      .sort((a, b) => a.name.localeCompare(b.name));
    if (counties.length === 0) return null;

    return {
      counties,
      state: rows.find((r) => r.type === "state") ?? null,
      nation: rows.find((r) => r.type === "nation") ?? null,
    };
  } catch (err) {
    console.error("[impactEngine] need_estimates unavailable:", (err as Error)?.message || err);
    return null;
  }
}

export async function getOrgSnapshot(): Promise<OrgSnapshot | null> {
  try {
    const { data, error } = await supabase.rpc("impact_org_snapshot");
    if (error) throw error;
    if (!data || typeof data !== "object") return null;
    const s = data as OrgSnapshot;
    // Normalize numerics that may arrive as strings from jsonb.
    s.giving = {
      gifts: Number(s.giving?.gifts ?? 0),
      total: Number(s.giving?.total ?? 0),
      unrestricted_total: Number(s.giving?.unrestricted_total ?? 0),
      in_kind_total: Number(s.giving?.in_kind_total ?? 0),
    };
    s.campaigns = (s.campaigns ?? []).map((c) => ({
      ...c,
      goal: Number(c.goal ?? 0),
      raised_cash: Number(c.raised_cash ?? 0),
      in_kind: Number(c.in_kind ?? 0),
      gift_count: Number(c.gift_count ?? 0),
    }));
    return s;
  } catch (err) {
    console.error("[impactEngine] impact_org_snapshot unavailable:", (err as Error)?.message || err);
    return null;
  }
}

export async function getGiftLedger(): Promise<GiftLedgerRow[] | null> {
  try {
    const { data, error } = await supabase.rpc("impact_gift_ledger");
    if (error) throw error;
    if (!Array.isArray(data)) return null;
    return (data as GiftLedgerRow[]).map((r) => ({
      date: String(r.date),
      amount: Number(r.amount ?? 0),
      designation: String(r.designation ?? "Unrestricted"),
      campaign_slug: r.campaign_slug ?? null,
      type: r.type === "monthly" || r.type === "in_kind" ? r.type : "one_time",
    }));
  } catch (err) {
    console.error("[impactEngine] impact_gift_ledger unavailable:", (err as Error)?.message || err);
    return null;
  }
}
