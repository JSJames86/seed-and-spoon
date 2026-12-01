"use client";

/**
 * Impact Engine, layer 1: "Where New Jersey Is".
 * Live from need_estimates. Nothing here is hard-coded: when a new Map the
 * Meal Gap year is added to the table, every figure updates.
 */
import { useMemo, useState } from "react";
import {
  costPerChildYear,
  fmt,
  fmtDollar,
  fmtRate,
  HOME_COUNTY,
  type NeedData,
  type NeedRow,
} from "@/lib/impactEngine/model";
import { BRAND, card, grid, label, SectionHeader, StatCard } from "./ui";

type SortKey = "rate" | "count";

function changePp(r: NeedRow) {
  if (r.rate === null || r.priorRate === null) return null;
  return (r.rate - r.priorRate) * 100;
}

export default function NeedSection({ need, selectedCounty }: { need: NeedData; selectedCounty: string }) {
  const [sortBy, setSortBy] = useState<SortKey>("rate");
  const perChild = costPerChildYear();
  const { counties, state, nation } = need;

  const rankByRate = useMemo(() => {
    const sorted = [...counties].sort((a, b) => (b.rate ?? -1) - (a.rate ?? -1));
    return new Map(sorted.map((c, i) => [c.name, i + 1]));
  }, [counties]);
  const rankByCount = useMemo(() => {
    const sorted = [...counties].sort((a, b) => (b.count ?? -1) - (a.count ?? -1));
    return new Map(sorted.map((c, i) => [c.name, i + 1]));
  }, [counties]);

  const sorted = useMemo(
    () => [...counties].sort((a, b) => sortBy === "rate" ? (b.rate ?? -1) - (a.rate ?? -1) : (b.count ?? -1) - (a.count ?? -1)),
    [counties, sortBy]
  );
  const maxValue = Math.max(...counties.map((c) => (sortBy === "rate" ? c.rate ?? 0 : c.count ?? 0)), 0.0001);
  const stateRate = state?.rate ?? null;

  const home = counties.find((c) => c.name === HOME_COUNTY);
  const year = home?.year ?? state?.year;
  const priorYear = home?.priorYear ?? state?.priorYear;
  const countyCountSum = counties.reduce((s, c) => s + (c.count ?? 0), 0);

  return (
    <section aria-labelledby="where-nj-is" style={{ marginBottom: 36 }}>
      <SectionHeader
        id="where-nj-is"
        eyebrow={`1 · The need${year ? ` · ${year} estimates` : ""}`}
        title="Where New Jersey Is"
        intro="Before we project anything, here's where New Jersey stands on childhood food insecurity, county by county."
      />

      <div style={{ ...grid(240), marginBottom: 16 }}>
        {state && (
          <StatCard
            status="estimated"
            label="New Jersey"
            value={state.count !== null ? fmt(state.count) : fmtRate(state.rate)}
            sub={`${fmtRate(state.rate)} of children are food insecure${state.count !== null ? ` · ${fmtDollar(state.count * perChild)}/yr food cost, full coverage` : ""}`}
          />
        )}
        {home && (
          <StatCard
            accent
            status="estimated"
            label={`${home.name} County`}
            value={home.count !== null ? fmt(home.count) : fmtRate(home.rate)}
            sub={`${fmtRate(home.rate)} · #${rankByRate.get(home.name)} of ${counties.length} counties by rate${home.count !== null ? ` · ${fmtDollar(home.count * perChild)}/yr food cost` : ""}`}
          />
        )}
        {nation && (
          <StatCard status="estimated" label="United States (benchmark)" value={fmtRate(nation.rate)} sub="of children are food insecure" />
        )}
      </div>

      <div style={{ ...card, marginBottom: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 6 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: BRAND.dark }}>All 21 counties</h3>
          <div role="group" aria-label="Rank counties by" style={{ display: "flex", gap: 4, background: "#eef0f2", borderRadius: 8, padding: 4 }}>
            {([["rate", "By rate"], ["count", "By number of children"]] as [SortKey, string][]).map(([k, t]) => (
              <button
                key={k}
                type="button"
                aria-pressed={sortBy === k}
                onClick={() => setSortBy(k)}
                style={{
                  border: "none", borderRadius: 6, padding: "6px 12px", cursor: "pointer", fontSize: 13,
                  background: sortBy === k ? "#fff" : "transparent",
                  color: sortBy === k ? BRAND.green : BRAND.muted,
                  fontWeight: sortBy === k ? 700 : 500,
                }}
              >{t}</button>
            ))}
          </div>
        </div>
        <p style={{ margin: "0 0 12px", fontSize: 13, color: BRAND.muted, lineHeight: 1.5 }}>
          All figures in this section are <strong>estimates</strong> (Map the Meal Gap modeled rates). A high rate and a high number of children aren&apos;t the same thing. Smaller counties can have high rates and
          fewer children; larger counties can have moderate rates and many more children. Switch views to see both.
        </p>

        {/* Bar chart (visual). The table below carries the same data for screen readers. */}
        <div aria-hidden="true" style={{ position: "relative", marginBottom: 16 }}>
          {sorted.map((c) => {
            const v = sortBy === "rate" ? c.rate ?? 0 : c.count ?? 0;
            const isHome = c.name === HOME_COUNTY;
            const isSelected = c.name === selectedCounty;
            return (
              <div key={c.name} style={{ display: "grid", gridTemplateColumns: "92px 1fr 64px", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: isHome || isSelected ? 800 : 500, color: isHome ? BRAND.orangeDark : BRAND.dark }}>{c.name}</span>
                <div style={{ position: "relative", height: 14, background: "#f3f4f6", borderRadius: 3 }}>
                  <div style={{ width: `${(v / maxValue) * 100}%`, height: "100%", borderRadius: 3, background: isHome ? BRAND.orange : isSelected ? BRAND.green : BRAND.greenLight }} />
                  {sortBy === "rate" && stateRate !== null && (
                    <div style={{ position: "absolute", top: -2, bottom: -2, left: `${(stateRate / maxValue) * 100}%`, borderLeft: `2px dashed ${BRAND.dark}` }} />
                  )}
                </div>
                <span style={{ fontSize: 12, fontFamily: "monospace", textAlign: "right", color: BRAND.dark }}>
                  {sortBy === "rate" ? fmtRate(c.rate) : c.count !== null ? fmt(c.count) : "—"}
                </span>
              </div>
            );
          })}
          {sortBy === "rate" && stateRate !== null && (
            <div style={{ fontSize: 11, color: BRAND.muted, marginTop: 6, fontFamily: "monospace" }}>
              Dashed line: New Jersey rate ({fmtRate(stateRate)})
            </div>
          )}
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 620 }}>
            <caption style={{ textAlign: "left", fontSize: 12, color: BRAND.muted, paddingBottom: 6 }}>
              Estimated food-insecure children by New Jersey county, {year}
              {sortBy === "rate" ? ", ranked by rate" : ", ranked by number of children"}
            </caption>
            <thead>
              <tr style={{ textAlign: "right", borderBottom: `2px solid ${BRAND.border}` }}>
                <th scope="col" style={{ textAlign: "left", padding: "6px 8px" }}>County</th>
                <th scope="col" style={{ padding: "6px 8px" }}>Rate</th>
                <th scope="col" style={{ padding: "6px 8px" }}>Change since {priorYear ?? "prior"}</th>
                <th scope="col" style={{ padding: "6px 8px" }}>Gap vs. NJ</th>
                <th scope="col" style={{ padding: "6px 8px" }}>Children</th>
                <th scope="col" style={{ padding: "6px 8px" }}>Food cost, full coverage / yr</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((c) => {
                const ch = changePp(c);
                const gap = c.rate !== null && stateRate !== null ? (c.rate - stateRate) * 100 : null;
                const isHome = c.name === HOME_COUNTY;
                const isSelected = c.name === selectedCounty;
                return (
                  <tr key={c.name} style={{ borderBottom: `1px solid ${BRAND.border}`, background: isHome ? "#fff4ec" : isSelected ? "#f0f7ee" : undefined }}>
                    <th scope="row" style={{ textAlign: "left", padding: "6px 8px", fontWeight: isHome ? 800 : 600 }}>
                      {c.name}
                      <span style={{ fontSize: 11, color: BRAND.muted, fontWeight: 400 }}>
                        {" "}#{sortBy === "rate" ? rankByRate.get(c.name) : rankByCount.get(c.name)}
                      </span>
                    </th>
                    <td style={{ textAlign: "right", padding: "6px 8px" }}>{fmtRate(c.rate)}</td>
                    <td style={{ textAlign: "right", padding: "6px 8px" }}>
                      {ch === null ? "—" : `${ch > 0 ? "▲ +" : ch < 0 ? "▼ " : ""}${ch.toFixed(1)} pts`}
                    </td>
                    <td style={{ textAlign: "right", padding: "6px 8px" }}>
                      {gap === null ? "—" : `${gap > 0 ? "+" : ""}${gap.toFixed(1)} pts`}
                    </td>
                    <td style={{ textAlign: "right", padding: "6px 8px" }}>{c.count !== null ? c.count.toLocaleString("en-US") : "—"}</td>
                    <td style={{ textAlign: "right", padding: "6px 8px" }}>{c.count !== null ? fmtDollar(c.count * perChild) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <details style={{ ...card, fontSize: 13, color: BRAND.dark, lineHeight: 1.6 }}>
        <summary style={{ cursor: "pointer", fontWeight: 700, color: BRAND.green }}>Methods &amp; sources</summary>
        <ul style={{ margin: "10px 0 0", paddingLeft: 18 }}>
          <li>
            <strong>Rates:</strong> Feeding America Map the Meal Gap modeled estimates, as published by the{" "}
            {home?.rateSourceUrl ? (
              <a href={home.rateSourceUrl} target="_blank" rel="noopener noreferrer" style={{ color: BRAND.green }}>
                NJ Office of the Food Security Advocate, <em>The State of Food Security in New Jersey: A Data Chart Book</em> (Dec. 2025)
              </a>
            ) : (
              <>NJ Office of the Food Security Advocate data chart book</>
            )}
            {home?.rateSourcePage ? `, ${home.rateSourcePage}` : ""}.
          </li>
          <li><strong>Child population:</strong> {home?.populationSource ?? "U.S. Census Bureau Population Estimates"}.</li>
          <li>
            <strong>County counts</strong> are rate × child population (a Seed &amp; Spoon calculation). They add up to about{" "}
            {countyCountSum.toLocaleString("en-US")}, close to the published statewide figure of{" "}
            {state?.count?.toLocaleString("en-US") ?? "—"}.
          </li>
          <li>Rates are modeled estimates without published confidence intervals. Small differences between counties are not precise rankings.</li>
          <li>The source table&apos;s title says 2019, while its columns say 2020; we follow the column labels. The published 2020 statewide rate also doesn&apos;t fully reconcile with the 2020 county rates.</li>
          <li>
            <strong>Food cost of full coverage</strong> uses Seed &amp; Spoon&apos;s planning standard: 10 meal-equivalents a week, year-round,
            at a $5 food cost each ({fmtDollar(perChild)} per child per year). It covers food only. Program operations &amp; distribution
            (trays, carriers, packaging, kitchen, delivery) and organizational costs are not included. It is not comparable to Feeding
            America&apos;s food-budget-shortfall estimate.
          </li>
        </ul>
      </details>
    </section>
  );
}
