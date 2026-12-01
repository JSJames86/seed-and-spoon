/**
 * Renders the Impact Engine data dictionary from data/impactEngineDictionary.js,
 * so the published definitions and the code share one source.
 */
import { IMPACT_METRICS, METRIC_STATUSES } from "@/data/impactEngineDictionary";
import type { MetricStatus } from "@/lib/impactEngine/model";
import { BRAND, card, StatusBadge } from "./ui";

const KIND_LABEL: Record<string, string> = {
  need: "Need (context)",
  demand: "Demand",
  output: "Output",
  outcome: "Outcome",
  financial: "Financial",
};

export default function DataDictionary() {
  return (
    <details style={{ ...card, marginTop: 24, fontSize: 13, color: BRAND.dark, lineHeight: 1.6 }}>
      <summary style={{ cursor: "pointer", fontWeight: 700, color: BRAND.green }}>Data dictionary: what every number means</summary>

      <div style={{ margin: "12px 0" }}>
        <strong>Status labels</strong>
        <ul style={{ listStyle: "none", padding: 0, margin: "6px 0 0", display: "grid", gap: 6 }}>
          {(Object.keys(METRIC_STATUSES) as MetricStatus[]).map((k) => (
            <li key={k}><StatusBadge status={k} /> {METRIC_STATUSES[k].description}</li>
          ))}
        </ul>
        <p style={{ margin: "8px 0 0", color: BRAND.muted }}>
          Outputs are what Seed &amp; Spoon does (kits, meals, children reached). Outcomes are changes that may result, and are only
          reported when measured, for example through the voluntary 5 Loaves family survey.
        </p>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
          <caption style={{ textAlign: "left", fontSize: 12, color: BRAND.muted, paddingBottom: 6 }}>Impact Engine metrics</caption>
          <thead>
            <tr style={{ borderBottom: `2px solid ${BRAND.border}`, textAlign: "left" }}>
              <th scope="col" style={{ padding: "6px 8px" }}>Metric</th>
              <th scope="col" style={{ padding: "6px 8px" }}>Type</th>
              <th scope="col" style={{ padding: "6px 8px" }}>Status</th>
              <th scope="col" style={{ padding: "6px 8px" }}>Definition &amp; calculation</th>
              <th scope="col" style={{ padding: "6px 8px" }}>Source &amp; verification</th>
            </tr>
          </thead>
          <tbody>
            {IMPACT_METRICS.map((m) => (
              <tr key={m.key} style={{ borderBottom: `1px solid ${BRAND.border}`, verticalAlign: "top" }}>
                <th scope="row" style={{ padding: "6px 8px", textAlign: "left" }}>
                  {m.name}
                  <div style={{ fontWeight: 400, fontSize: 11, color: BRAND.muted }}>{m.unit}</div>
                </th>
                <td style={{ padding: "6px 8px" }}>{KIND_LABEL[m.kind] ?? m.kind}</td>
                <td style={{ padding: "6px 8px" }}><StatusBadge status={m.status as MetricStatus} /></td>
                <td style={{ padding: "6px 8px" }}>{m.definition}<div style={{ color: BRAND.muted, marginTop: 2 }}>{m.calculation}</div></td>
                <td style={{ padding: "6px 8px" }}>{m.source}<div style={{ color: BRAND.muted, marginTop: 2 }}>{m.frequency}. {m.verification}</div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
