"use client";

/**
 * Impact Engine v2.
 *
 *   1. Where New Jersey Is     (need_estimates, live)
 *   2. Where Seed & Spoon Is   (impact_org_snapshot(), live, aggregates only)
 *   3. Where We Can Go         (projections anchored to 1 and 2)
 *
 * Seed & Spoon doesn't plan to close this gap alone. "Our path" is Seed &
 * Spoon's own plan; "What it takes, together" are shared goals for schools,
 * parent leaders, community groups and policymakers, with Seed & Spoon as one
 * partner. Never present the Together goals as Seed & Spoon's fundraising
 * targets.
 */
import { FOOD_COST_NOTE } from "@/data/foodCost";
import { useEffect, useMemo, useState } from "react";
import {
  calcOutputs,
  childrenPerFamily,
  countySlug,
  DEFAULT_COST_PER_MEAL_EQUIVALENT,
  fmt,
  fmtDollar,
  fmtPct,
  HOME_COUNTY,
  MEAL_EQUIVALENTS_PER_CHILD_WEEK,
  OUR_PHASES,
  pct,
  PILOT_CAPACITY_CHILDREN,
  VOLUNTEER_HOURS_PER_FAMILY_WEEK,
  type GiftLedgerRow,
  type NeedData,
  type OrgSnapshot,
} from "@/lib/impactEngine/model";
import NeedSection from "./impact/NeedSection";
import OrgSection from "./impact/OrgSection";
import WhyMycelium from "./impact/WhyMycelium";
import { BRAND, card, grid, label, ProgressBar, SectionHeader, StatCard } from "./impact/ui";

type Selection =
  | { kind: "ours"; id: 1 | 2 | 3 }
  | { kind: "together"; id: "county" | "state" }
  | { kind: "custom" };

export default function ImpactEngine({ need, org, ledger = null }: { need: NeedData | null; org: OrgSnapshot | null; ledger?: GiftLedgerRow[] | null }) {
  const counties = need?.counties ?? [];
  const [county, setCounty] = useState<string>(HOME_COUNTY);
  const [costPerMeal, setCostPerMeal] = useState(DEFAULT_COST_PER_MEAL_EQUIVALENT);
  const [selection, setSelection] = useState<Selection>({ kind: "ours", id: 1 });
  const [ourPhaseId, setOurPhaseId] = useState<1 | 2 | 3>(1);
  const [customChildren, setCustomChildren] = useState<number | null>(null);
  const [yourPart, setYourPart] = useState<number | null>(null);
  const [tab, setTab] = useState("outputs");

  // County lives in the URL (?county=camden) so people can share their county's view.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("county");
    const match = counties.find((c) => countySlug(c.name) === slug);
    if (match) setCounty(match.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function chooseCounty(name: string) {
    setCounty(name);
    const url = new URL(window.location.href);
    if (name === HOME_COUNTY) url.searchParams.delete("county");
    else url.searchParams.set("county", countySlug(name));
    window.history.replaceState(null, "", url.toString());
  }

  const countyRow = counties.find((c) => c.name === county) ?? null;
  const homeRow = counties.find((c) => c.name === HOME_COUNTY) ?? null;
  const countyNeed = countyRow?.count ?? null;
  const stateNeed = need?.state?.count ?? null;
  const hasTogether = countyNeed !== null && stateNeed !== null;
  const kidsPerFamily = childrenPerFamily(org);

  const togetherGoals = hasTogether
    ? [
        { id: "county" as const, name: `Every food-insecure child in ${county} County`, children: countyNeed!, of: countyNeed!, ofLabel: `${county} County` },
        { id: "state" as const, name: "Every food-insecure child in New Jersey", children: stateNeed!, of: stateNeed!, ofLabel: "New Jersey" },
      ]
    : [];

  const selectedChildren = (() => {
    if (selection.kind === "custom") return customChildren ?? 0;
    if (selection.kind === "ours") return OUR_PHASES.find((p) => p.id === selection.id)!.children;
    return togetherGoals.find((g) => g.id === selection.id)?.children ?? 0;
  })();
  const selectedOurPhase = selection.kind === "ours" ? OUR_PHASES.find((p) => p.id === selection.id)! : null;
  const out = calcOutputs(
    selectedChildren,
    costPerMeal,
    selectedOurPhase?.families ? selectedOurPhase.children / selectedOurPhase.families : kidsPerFamily
  );
  const countyShare = pct(selectedChildren, countyNeed);
  const stateShare = pct(selectedChildren, stateNeed);

  const ourPhase = OUR_PHASES.find((p) => p.id === ourPhaseId)!;
  const fiveLoaves = org?.campaigns.find((c) => c.slug === "five-loaves");
  const raisedTowardPath = (fiveLoaves ? fiveLoaves.raised_cash + fiveLoaves.in_kind : 0) + (org?.giving.unrestricted_total ?? 0);

  const grantRows = useMemo(
    () => [10_000, 50_000, 100_000, 500_000, 1_000_000].map((funding) => {
      const children = Math.floor(funding / out.perChild);
      const o = calcOutputs(children, costPerMeal, kidsPerFamily);
      return { funding, ...o };
    }),
    [out.perChild, costPerMeal, kidsPerFamily]
  );

  const isTogether = selection.kind === "together";
  const scenarioLabel =
    selection.kind === "ours" ? `${OUR_PHASES.find((p) => p.id === selection.id)!.name} phase`
    : selection.kind === "together" ? togetherGoals.find((g) => g.id === selection.id)?.name ?? ""
    : "Custom scenario";

  return (
    <div style={{ fontFamily: "sans-serif", background: BRAND.cream, minHeight: "100vh", padding: "0 0 60px" }}>
      <div style={{ background: BRAND.green, padding: "28px 32px 24px" }}>
        <div style={{ fontSize: 13, fontFamily: "monospace", color: "rgba(255,255,255,0.8)", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>🌱 Seed &amp; Spoon</div>
        <h1 style={{ margin: 0, fontSize: 32, color: "#fff", fontWeight: 900 }}>Mycelium</h1>
        <div style={{ margin: "2px 0 0", fontSize: 15, color: "rgba(255,255,255,0.9)", fontStyle: "italic" }}>Seed &amp; Spoon&apos;s impact engine</div>
        <p style={{ margin: "12px 0 0", fontSize: 18, color: "#fff", fontWeight: 700 }}>Where data, people, and nourishment connect.</p>
        <p style={{ margin: "8px 0 0", fontSize: 14, color: "rgba(255,255,255,0.85)", maxWidth: 640, lineHeight: 1.5 }}>
          Where New Jersey is, where Seed &amp; Spoon is, and what it would take, together, to make sure no child goes without the nutrition they need.
        </p>
      </div>

      <div style={{ padding: "24px 20px", maxWidth: 960, margin: "0 auto" }}>
        <WhyMycelium />
        {need && <NeedSection need={need} selectedCounty={county} />}
        <OrgSection org={org} homeCountyNeed={homeRow?.count ?? null} ledger={ledger} />

        {/* ───────────── 3. Where we can go ───────────── */}
        <section aria-labelledby="where-we-can-go">
          <SectionHeader id="where-we-can-go" eyebrow="3 · Projections" title="Where We Can Go" />

          {hasTogether && (
            <p style={{ ...card, margin: "0 0 16px", fontSize: 15, lineHeight: 1.6, borderLeft: `4px solid ${BRAND.green}` }}>
              <strong>Today:</strong> {org ? `${org.applications.children.toLocaleString("en-US")} children applied for ${PILOT_CAPACITY_CHILDREN} pilot spots. ` : ""}
              <strong>{county} County:</strong> {countyNeed!.toLocaleString("en-US")} food-insecure children.{" "}
              <strong>Reaching all of them together:</strong> {fmtDollar(countyNeed! * out.perChild)}/year.
            </p>
          )}
          {!need && (
            <p style={{ ...card, margin: "0 0 16px", fontSize: 14, color: BRAND.muted }}>
              County need data is temporarily unavailable, so only Seed &amp; Spoon&apos;s own phases are shown.
            </p>
          )}

          <div style={{ ...grid(260), marginBottom: 16 }}>
            {hasTogether && (
              <div style={card}>
                <label htmlFor="county-picker" style={{ ...label, display: "block", marginBottom: 6 }}>Your county</label>
                <select
                  id="county-picker"
                  value={county}
                  onChange={(e) => chooseCounty(e.target.value)}
                  style={{ width: "100%", padding: "8px 10px", fontSize: 16, borderRadius: 6, border: `1px solid ${BRAND.border}`, background: "#fff" }}
                >
                  {counties.map((c) => <option key={c.name} value={c.name}>{c.name} County</option>)}
                </select>
                <p style={{ margin: "6px 0 0", fontSize: 12, color: BRAND.muted }}>Share this page and it opens on your county.</p>
              </div>
            )}
            <div style={card}>
              <label htmlFor="cost-per-meal" style={{ ...label, display: "block", marginBottom: 6 }}>Cost per meal-equivalent</label>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <input
                  id="cost-per-meal"
                  type="range" min={3} max={12} step={0.25} value={costPerMeal}
                  onChange={(e) => setCostPerMeal(Number(e.target.value))}
                  aria-valuetext={`$${costPerMeal.toFixed(2)} per meal-equivalent`}
                  style={{ flex: 1, accentColor: BRAND.green }}
                />
                <span style={{ fontSize: 22, fontWeight: 800, color: BRAND.green, minWidth: 64 }}>${costPerMeal.toFixed(2)}</span>
              </div>
              <p style={{ margin: "6px 0 0", fontSize: 12, color: BRAND.muted }}>
                $5* is Seed &amp; Spoon&apos;s standard. {MEAL_EQUIVALENTS_PER_CHILD_WEEK} meal-equivalents per child per week, year-round = {fmtDollar(out.perChild)} per child per year.
              </p>
              <p style={{ margin: "6px 0 0", fontSize: 12, color: BRAND.muted }}>{FOOD_COST_NOTE}</p>
            </div>
          </div>

          {/* Our path */}
          <h3 style={{ margin: "0 0 4px", fontSize: 17, color: BRAND.dark }}>Our path</h3>
          <p style={{ margin: "0 0 10px", fontSize: 13, color: BRAND.muted }}>Seed &amp; Spoon&apos;s own plan.</p>
          <div style={{ ...grid(220), marginBottom: 22 }}>
            {OUR_PHASES.map((p) => {
              const o = calcOutputs(p.children, costPerMeal, p.families ? p.children / p.families : kidsPerFamily);
              const active = selection.kind === "ours" && selection.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => { setSelection({ kind: "ours", id: p.id }); setOurPhaseId(p.id); }}
                  style={phaseButton(active)}
                >
                  <div style={{ fontSize: 11, fontFamily: "monospace", color: active ? "rgba(255,255,255,0.8)" : BRAND.muted, textTransform: "uppercase" }}>
                    Phase {p.id}{p.period ? ` · ${p.period}` : ""}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: active ? "#fff" : BRAND.dark }}>{p.name}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: active ? "#c8f0bd" : BRAND.green, marginTop: 4 }}>{fmt(p.children)} <span style={{ fontSize: 12, fontWeight: 500 }}>children</span></div>
                  <div style={{ fontSize: 12, fontFamily: "monospace", color: active ? "rgba(255,255,255,0.8)" : BRAND.muted, marginTop: 4 }}>
                    {p.families ? `up to ${p.families}` : `~${fmt(o.families)}`} families · {fmtDollar(o.annualCost)}/yr
                    {homeRow?.count ? ` · ${fmtPct(pct(p.children, homeRow.count))} of ${HOME_COUNTY}` : ""}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Together */}
          {hasTogether && (
            <>
              <h3 style={{ margin: "0 0 4px", fontSize: 17, color: BRAND.dark }}>What it takes, together</h3>
              <p style={{ margin: "0 0 10px", fontSize: 14, color: BRAND.dark, lineHeight: 1.6 }}>
                No single organization will close this gap. These are shared goals for schools, parent leaders, community
                groups, and policymakers, with Seed &amp; Spoon as one partner.
              </p>
              <div style={{ ...grid(280), marginBottom: 12 }}>
                {togetherGoals.map((g) => {
                  const o = calcOutputs(g.children, costPerMeal, kidsPerFamily);
                  const active = selection.kind === "together" && selection.id === g.id;
                  return (
                    <button key={g.id} type="button" aria-pressed={active} onClick={() => setSelection({ kind: "together", id: g.id })} style={phaseButton(active)}>
                      <div style={{ fontSize: 11, fontFamily: "monospace", color: active ? "rgba(255,255,255,0.8)" : BRAND.muted, textTransform: "uppercase" }}>Shared goal</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: active ? "#fff" : BRAND.dark, lineHeight: 1.3 }}>{g.name}</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: active ? "#c8f0bd" : BRAND.green, marginTop: 4 }}>{fmt(g.children)} <span style={{ fontSize: 12, fontWeight: 500 }}>children</span></div>
                      <div style={{ fontSize: 12, fontFamily: "monospace", color: active ? "rgba(255,255,255,0.8)" : BRAND.muted, marginTop: 4 }}>
                        ~{fmt(o.families)} families · {fmtDollar(o.annualCost)}/yr combined
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Shared bar */}
              <SharedBar
                goal={togetherGoals.find((g) => isTogether && g.id === (selection as { id: string }).id) ?? togetherGoals[0]}
                ours={ourPhase.children}
                oursLabel={`Seed & Spoon (${ourPhase.name})`}
                yourPart={yourPart}
                perChild={out.perChild}
              />
              <div style={{ ...card, marginBottom: 22 }}>
                <label htmlFor="your-part" style={{ ...label, display: "block", marginBottom: 6 }}>Your part (optional)</label>
                <input
                  id="your-part"
                  type="number" min={0} inputMode="numeric" placeholder="Number of children you could reach"
                  value={yourPart ?? ""}
                  onChange={(e) => setYourPart(e.target.value ? Math.max(0, Number(e.target.value)) : null)}
                  style={{ width: "100%", padding: "8px 12px", border: `1px solid ${BRAND.border}`, borderRadius: 6, fontSize: 16, fontFamily: "monospace" }}
                />
                <p style={{ margin: "6px 0 0", fontSize: 13, color: BRAND.muted, lineHeight: 1.5 }}>
                  Run a pantry, a school, a congregation, or a council office? Enter how many children you could reach and see your share.
                  {yourPart ? ` That's ${fmtDollar(yourPart * out.perChild)} a year at full coverage.` : ""} Nothing you enter is saved or sent anywhere.
                </p>
              </div>
            </>
          )}

          {/* Custom */}
          <div style={{ ...card, marginBottom: 20 }}>
            <label htmlFor="custom-children" style={{ ...label, display: "block", marginBottom: 6 }}>Custom number of children</label>
            <div style={{ display: "flex", gap: 10 }}>
              <input
                id="custom-children"
                type="number" min={1} inputMode="numeric" placeholder="e.g. 2500"
                value={customChildren ?? ""}
                onChange={(e) => {
                  const v = e.target.value ? Math.max(0, Number(e.target.value)) : null;
                  setCustomChildren(v);
                  setSelection(v ? { kind: "custom" } : { kind: "ours", id: ourPhaseId });
                }}
                style={{ flex: 1, padding: "8px 12px", border: `1px solid ${BRAND.border}`, borderRadius: 6, fontSize: 16, fontFamily: "monospace" }}
              />
              {customChildren !== null && (
                <button type="button" onClick={() => { setCustomChildren(null); setSelection({ kind: "ours", id: ourPhaseId }); }}
                  style={{ padding: "8px 14px", background: "#f3f4f6", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 13 }}>
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Funding progress: our path only */}
          {selection.kind === "ours" && org && (
            <div style={{ ...card, marginBottom: 20, borderLeft: `4px solid ${BRAND.orange}` }}>
              <div style={label}>Funding the {ourPhase.name.toLowerCase()} phase · year-round</div>
              <div style={{ ...grid(160), marginTop: 8 }}>
                <div><div style={{ fontSize: 20, fontWeight: 800, color: BRAND.green }}>{fmtDollar(out.annualCost)}</div><div style={{ fontSize: 12, color: BRAND.muted }}>annual cost</div></div>
                <div><div style={{ fontSize: 20, fontWeight: 800, color: BRAND.green }}>{fmtDollar(raisedTowardPath)}</div><div style={{ fontSize: 12, color: BRAND.muted }}>raised so far</div></div>
                <div><div style={{ fontSize: 20, fontWeight: 800, color: BRAND.orangeDark }}>{fmtDollar(Math.max(0, out.annualCost - raisedTowardPath))}</div><div style={{ fontSize: 12, color: BRAND.muted }}>still needed</div></div>
              </div>
              {out.weeklyCost > 0 && (
                <p style={{ margin: "10px 0 0", fontSize: 14, color: BRAND.dark }}>
                  What&apos;s raised so far covers{" "}
                  <strong>{(raisedTowardPath / out.weeklyCost).toFixed(raisedTowardPath / out.weeklyCost < 1 ? 2 : 1)} weeks</strong>{" "}
                  for every child in this phase. Every gift adds days.
                </p>
              )}
              <p style={{ margin: "8px 0 0", fontSize: 12, color: BRAND.muted }}>
                The 2027 pilot itself runs 15 weekends; its campaign goal is on the Full Spoons page. This view models year-round coverage.
              </p>
            </div>
          )}

          {/* Tabs */}
          <div role="tablist" aria-label="Projection details" style={{ display: "flex", gap: 4, marginBottom: 16, background: "#e5e7eb", borderRadius: 8, padding: 4 }}>
            {[
              { id: "outputs", label: "Outputs" },
              { id: "grant", label: "Grant Calculator" },
              { id: "coverage", label: "Coverage" },
              { id: "kpis", label: "KPIs" },
            ].map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} style={{
                flex: 1, padding: "8px 4px", border: "none", borderRadius: 6,
                background: tab === t.id ? "#fff" : "transparent",
                color: tab === t.id ? BRAND.green : BRAND.muted,
                fontFamily: "monospace", fontSize: 11, fontWeight: tab === t.id ? 700 : 500,
                cursor: "pointer", textTransform: "uppercase",
                boxShadow: tab === t.id ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
              }}>{t.label}</button>
            ))}
          </div>
          <div style={{ fontSize: 13, color: BRAND.muted, marginBottom: 10 }}>Showing: <strong style={{ color: BRAND.dark }}>{scenarioLabel}</strong> · {selectedChildren.toLocaleString("en-US")} children</div>

          {tab === "outputs" && (
            <div role="tabpanel">
              <div style={{ ...grid(200), marginBottom: 14 }}>
                <StatCard label="Children" value={fmt(out.children)} sub={selectedOurPhase?.families ? `up to ${selectedOurPhase.families} families (pilot plan)` : `~${fmt(out.families)} families (based on Full Spoons applicants)`} accent />
                <StatCard label="Meal-equivalents / year" value={fmt(out.mealEqPerYear)} sub={`${MEAL_EQUIVALENTS_PER_CHILD_WEEK} per child per week`} />
                <StatCard label="Lbs food / year" value={fmt(out.lbsPerYear)} sub="est. 1.2 lbs per meal-equivalent" />
                <StatCard label="Grocery trips avoided" value={fmt(out.tripsAvoided)} sub="per year, est." />
                <StatCard label={`Share of ${county} need`} value={fmtPct(countyShare)} sub={countyNeed ? `of ${countyNeed.toLocaleString("en-US")} children` : "need data unavailable"} accent />
                <StatCard label="Share of NJ need" value={fmtPct(stateShare)} sub={stateNeed ? `of ${stateNeed.toLocaleString("en-US")} children` : "need data unavailable"} />
              </div>
              <div style={{ ...grid(200), marginBottom: 14 }}>
                <StatCard label="Annual cost" value={fmtDollar(out.annualCost)} sub="year-round, full coverage" />
                <StatCard label="Cost per meal-equivalent" value={`$${costPerMeal.toFixed(2)}`} sub="food only*" />
                <StatCard label="Cost per child / year" value={fmtDollar(out.perChild)} />
                <StatCard label="Children per $100K" value={fmt(out.childrenPer100k)} sub="covered year-round" />
              </div>
              <div style={{ background: BRAND.green, borderRadius: 10, padding: "20px 24px" }}>
                <div style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(255,255,255,0.8)", textTransform: "uppercase", marginBottom: 10 }}>📋 Grant statement</div>
                <p style={{ margin: 0, color: "#fff", fontSize: 14, lineHeight: 1.7, fontStyle: "italic" }}>
                  {isTogether ? (
                    <>&ldquo;Reaching all {selectedChildren.toLocaleString("en-US")} food-insecure children in {togetherGoals.find((g) => g.id === (selection as { id: string }).id)?.ofLabel} would take approximately <strong>{fmt(out.mealEqPerYear)} meal-equivalents</strong> a year, at a combined full-coverage, year-round cost of <strong>{fmtDollar(out.annualCost)}</strong> (${costPerMeal.toFixed(2)} per meal-equivalent). No single organization will meet this alone; Mycelium, Seed &amp; Spoon&apos;s impact engine, helps schools, community groups, and policymakers see their share.&rdquo;</>
                  ) : (
                    <>&ldquo;At {selectedChildren.toLocaleString("en-US")} children, Seed &amp; Spoon&apos;s operating model projects approximately <strong>{fmt(out.mealEqPerYear)} meal-equivalents</strong> a year, at a full-coverage, year-round cost of <strong>{fmtDollar(out.annualCost)}</strong> (${costPerMeal.toFixed(2)} per meal-equivalent, {fmtDollar(out.perChild)} per child).{countyNeed ? <> This represents <strong>{fmtPct(countyShare)}</strong> of the estimated {countyNeed.toLocaleString("en-US")} food-insecure children in {county} County.</> : null}&rdquo;</>
                  )}
                </p>
              </div>
            </div>
          )}

          {tab === "grant" && (
            <div role="tabpanel">
              <p style={{ margin: "0 0 10px", fontSize: 13, color: BRAND.muted }}>What a year of funding covers at ${costPerMeal.toFixed(2)} per meal-equivalent, year-round.</p>
              {grantRows.map((r) => (
                <div key={r.funding} style={{ ...card, marginBottom: 8, padding: "14px 18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <span style={{ fontSize: 20, fontWeight: 800, color: BRAND.orangeDark }}>{fmtDollar(r.funding)}</span>
                    <span style={{ fontSize: 12, fontFamily: "monospace", color: BRAND.muted }}>per year</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                    {[
                      { l: "Children", v: fmt(r.children) },
                      { l: "Families", v: fmt(r.families) },
                      { l: "Meal-eq.", v: fmt(r.mealEqPerYear) },
                      { l: "Lbs food", v: fmt(r.lbsPerYear) },
                    ].map((s) => (
                      <div key={s.l} style={{ textAlign: "center" }}>
                        <div style={{ fontSize: 16, fontWeight: 700, color: BRAND.green }}>{s.v}</div>
                        <div style={{ fontSize: 11, fontFamily: "monospace", color: BRAND.muted }}>{s.l}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "coverage" && (
            <div role="tabpanel">
              {[
                countyRow && { name: `${county} County`, need: countyRow.count },
                county !== HOME_COUNTY && homeRow && { name: `${HOME_COUNTY} County`, need: homeRow.count },
                need?.state && { name: "New Jersey", need: need.state.count },
              ].filter(Boolean).map((g) => {
                const { name, need: n } = g as { name: string; need: number | null };
                if (!n) return null;
                const reached = Math.min(n, selectedChildren);
                const p = pct(reached, n);
                return (
                  <div key={name} style={{ ...card, marginBottom: 8, padding: "14px 18px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: BRAND.dark }}>{name}</div>
                        <div style={{ fontSize: 12, fontFamily: "monospace", color: BRAND.muted }}>{n.toLocaleString("en-US")} food-insecure children</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 18, fontWeight: 800, color: BRAND.green }}>{fmtPct(p)}</div>
                        <div style={{ fontSize: 12, fontFamily: "monospace", color: BRAND.muted }}>{reached.toLocaleString("en-US")} reached</div>
                      </div>
                    </div>
                    <ProgressBar value={reached} max={n} labelText={`${name}: ${fmtPct(p)} of food-insecure children reached in this scenario`} />
                  </div>
                );
              })}
              {!need && <p style={{ fontSize: 13, color: BRAND.muted }}>Coverage needs the county data, which is temporarily unavailable.</p>}
            </div>
          )}

          {tab === "kpis" && (
            <div role="tabpanel">
              {[
                {
                  category: "Operational KPIs", color: BRAND.green,
                  items: [
                    { kpi: "Meal kits delivered / week", target: fmt(out.children), unit: "kits (1 per child)" },
                    { kpi: "Meal-equivalents / week", target: fmt(out.children * MEAL_EQUIVALENTS_PER_CHILD_WEEK), unit: "meal-eq." },
                    { kpi: "Lbs food distributed / week", target: fmt(Math.round(out.lbsPerYear / 52)), unit: "lbs" },
                    { kpi: "On-time delivery rate", target: "≥ 95%", unit: "target" },
                    { kpi: "Volunteer hours / week", target: fmt(Math.ceil(out.families * VOLUNTEER_HOURS_PER_FAMILY_WEEK)), unit: "hrs est." },
                  ],
                },
                {
                  category: "Impact KPIs", color: BRAND.orangeDark,
                  items: [
                    { kpi: "Children reached", target: fmt(out.children), unit: "children" },
                    { kpi: "Families reached", target: fmt(out.families), unit: "est." },
                    { kpi: `Share of ${county} need`, target: fmtPct(countyShare), unit: "children" },
                    { kpi: "Grocery trips avoided / yr", target: fmt(out.tripsAvoided), unit: "trips" },
                    { kpi: "Family retention rate", target: "≥ 80%", unit: "target" },
                  ],
                },
                {
                  category: "Financial KPIs", color: "#4f46e5",
                  items: [
                    { kpi: "Annual cost", target: fmtDollar(out.annualCost), unit: "projected" },
                    { kpi: "Cost per meal-equivalent", target: `$${costPerMeal.toFixed(2)}`, unit: "food only*" },
                    { kpi: "Cost per child / year", target: fmtDollar(out.perChild), unit: "year-round" },
                    { kpi: "Children per $100K", target: fmt(out.childrenPer100k), unit: "annually" },
                    { kpi: "Children per $1M", target: fmt(out.childrenPerMillion), unit: "annually" },
                  ],
                },
              ].map((section) => (
                <div key={section.category} style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 11, fontFamily: "monospace", color: section.color, textTransform: "uppercase", marginBottom: 8, fontWeight: 700 }}>{section.category}</div>
                  {section.items.map((item) => (
                    <div key={item.kpi} style={{ ...card, padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, color: BRAND.dark }}>{item.kpi}</span>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontSize: 15, fontWeight: 800, color: section.color }}>{item.target}</span>
                        <span style={{ fontSize: 11, fontFamily: "monospace", color: BRAND.muted, marginLeft: 6 }}>{item.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>

        <p style={{ margin: "40px 0 0", textAlign: "center", fontSize: 20, fontWeight: 800, fontStyle: "italic", color: BRAND.green }}>
          Built to connect, not to stand alone.
        </p>

        <div style={{ marginTop: 32, paddingTop: 16, borderTop: `1px solid ${BRAND.border}`, textAlign: "center" }}>
          <p style={{ margin: 0, fontSize: 12, fontFamily: "monospace", color: BRAND.muted, lineHeight: 1.6 }}>
            Seed &amp; Spoon, Inc. · Newark, NJ · Mycelium (Impact Engine) v2.0<br />
            Service Capacity Projections based on standardized operating assumptions. Need figures: Map the Meal Gap estimates via NJ OFSA; see Methods &amp; sources above.
          </p>
        </div>
      </div>
    </div>
  );
}

function phaseButton(active: boolean): React.CSSProperties {
  return {
    background: active ? BRAND.green : "#fff",
    border: `2px solid ${active ? BRAND.green : BRAND.border}`,
    borderRadius: 10,
    padding: "14px 18px",
    cursor: "pointer",
    textAlign: "left",
    transition: "all 0.2s",
    width: "100%",
  };
}

function SharedBar({ goal, ours, oursLabel, yourPart, perChild }: {
  goal: { name: string; children: number; ofLabel: string };
  ours: number;
  oursLabel: string;
  yourPart: number | null;
  perChild: number;
}) {
  const total = goal.children;
  const s = Math.min(ours, total);
  const y = Math.min(yourPart ?? 0, total - s);
  const rest = Math.max(0, total - s - y);
  const segs = [
    { key: "ss", label: oursLabel, value: s, color: BRAND.orange },
    ...(y > 0 ? [{ key: "you", label: "Your part", value: y, color: "#4f46e5" }] : []),
    { key: "rest", label: "Room for partners and policy", value: rest, color: "#cfe7c9" },
  ];
  return (
    <div style={{ ...card, marginBottom: 12 }}>
      <div style={{ ...label, marginBottom: 8 }}>{goal.ofLabel}: {total.toLocaleString("en-US")} children, shared</div>
      <div aria-hidden="true" style={{ display: "flex", height: 18, borderRadius: 6, overflow: "hidden", background: "#eef0f2" }}>
        {segs.map((g) => (
          <div key={g.key} style={{ width: `${(g.value / total) * 100}%`, minWidth: g.value > 0 ? 4 : 0, background: g.color }} />
        ))}
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: "10px 0 0", display: "grid", gap: 6 }}>
        {segs.map((g) => (
          <li key={g.key} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: BRAND.dark }}>
            <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: 3, background: g.color, flex: "none" }} />
            <span style={{ flex: 1 }}>{g.label}</span>
            <span style={{ fontFamily: "monospace" }}>
              {g.value.toLocaleString("en-US")} · {fmtPct(pct(g.value, total))} · {fmtDollar(g.value * perChild)}/yr
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
