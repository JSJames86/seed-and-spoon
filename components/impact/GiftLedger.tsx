/**
 * Impact Engine: public gift ledger.
 * One anonymous line per completed gift from impact_gift_ledger():
 * date, amount, where it went, and type. Never names or contact details.
 * Filterable by Unrestricted or by campaign.
 */
"use client";

import { useMemo, useState } from "react";
import type { GiftLedgerRow } from "@/lib/impactEngine/model";
import { BRAND, card, label } from "./ui";

const INITIAL_ROWS = 10;

const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const TYPE_LABEL: Record<GiftLedgerRow["type"], string> = {
  one_time: "One-time",
  monthly: "Monthly",
  in_kind: "In-kind",
};

function fmtDate(isoDate: string) {
  // isoDate is a plain YYYY-MM-DD already in Eastern time; format it without
  // shifting through the viewer's time zone.
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    timeZone: "UTC", month: "short", day: "numeric", year: "numeric",
  });
}

const th: React.CSSProperties = { ...label, textAlign: "left", padding: "8px 10px", borderBottom: `1px solid ${BRAND.border}` };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: `1px solid ${BRAND.border}`, fontSize: 14, color: BRAND.dark };

const ALL = "__all__";
const UNRESTRICTED = "__unrestricted__";
const keyOf = (r: GiftLedgerRow) => r.campaign_slug ?? UNRESTRICTED;

function chip(active: boolean): React.CSSProperties {
  return {
    padding: "5px 12px",
    borderRadius: 999,
    border: `1px solid ${active ? BRAND.green : BRAND.border}`,
    background: active ? BRAND.green : "#fff",
    color: active ? "#fff" : BRAND.dark,
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
  };
}

export default function GiftLedger({ rows }: { rows: GiftLedgerRow[] | null }) {
  const [filter, setFilter] = useState<string>(ALL);

  // Filter options come from the gifts themselves: Unrestricted plus every
  // campaign that has received at least one gift.
  const options = useMemo(() => {
    const seen = new Map<string, string>();
    for (const r of rows ?? []) {
      const k = keyOf(r);
      if (!seen.has(k)) seen.set(k, r.campaign_slug ? r.designation : "Unrestricted");
    }
    const list = [...seen.entries()].map(([value, text]) => ({ value, text }));
    list.sort((a, b) => (a.value === UNRESTRICTED ? -1 : b.value === UNRESTRICTED ? 1 : a.text.localeCompare(b.text)));
    return list;
  }, [rows]);

  if (!rows) return null;

  const shown = filter === ALL ? rows : rows.filter((r) => keyOf(r) === filter);
  const shownTotal = shown.filter((r) => r.type !== "in_kind").reduce((s, r) => s + r.amount, 0);
  const first = shown.slice(0, INITIAL_ROWS);
  const rest = shown.slice(INITIAL_ROWS);
  const renderRow = (r: GiftLedgerRow, i: number) => (
    <tr key={i}>
      <td style={{ ...td, fontFamily: "monospace", whiteSpace: "nowrap" }}>{fmtDate(r.date)}</td>
      <td style={{ ...td, fontFamily: "monospace", textAlign: "right", whiteSpace: "nowrap" }}>{money(r.amount)}</td>
      <td style={td}>
        {r.campaign_slug ? (
          <a href={`/campaigns/${r.campaign_slug}`} style={{ color: BRAND.green, fontWeight: 600 }}>{r.designation}</a>
        ) : (
          r.designation
        )}
      </td>
      <td style={{ ...td, color: BRAND.muted }}>{TYPE_LABEL[r.type] ?? r.type}</td>
    </tr>
  );

  return (
    <div style={{ ...card, marginBottom: 14 }}>
      <div style={label}>Gift ledger</div>
      <p style={{ margin: "6px 0 10px", fontSize: 14, lineHeight: 1.5, color: BRAND.dark }}>
        Every gift we&apos;ve received, newest first. No names, just what came in and where it goes.
      </p>
      {options.length > 1 && (
        <div role="group" aria-label="Filter gifts by designation" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          <button type="button" aria-pressed={filter === ALL} style={chip(filter === ALL)} onClick={() => setFilter(ALL)}>
            All
          </button>
          {options.map((o) => (
            <button key={o.value} type="button" aria-pressed={filter === o.value} style={chip(filter === o.value)} onClick={() => setFilter(o.value)}>
              {o.text}
            </button>
          ))}
        </div>
      )}
      {rows.length > 0 && (
        <p aria-live="polite" style={{ margin: "0 0 8px", fontSize: 13, color: BRAND.muted, fontFamily: "monospace" }}>
          {shown.length} {shown.length === 1 ? "gift" : "gifts"} · {money(shownTotal)}
          {shown.some((r) => r.type === "in_kind") ? " cash (in-kind listed, not totaled)" : ""}
        </p>
      )}
      {rows.length === 0 ? (
        <p style={{ margin: 0, fontSize: 14, color: BRAND.muted }}>No gifts recorded yet.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <caption style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
              Gifts received by Seed &amp; Spoon: date, amount, designation and type
            </caption>
            <thead>
              <tr>
                <th scope="col" style={th}>Date</th>
                <th scope="col" style={{ ...th, textAlign: "right" }}>Amount</th>
                <th scope="col" style={th}>Designation</th>
                <th scope="col" style={th}>Type</th>
              </tr>
            </thead>
            <tbody>{first.map(renderRow)}</tbody>
          </table>
          {rest.length > 0 && (
            <details key={filter} style={{ marginTop: 8 }}>
              <summary style={{ cursor: "pointer", fontSize: 13, color: BRAND.green, fontWeight: 600 }}>
                Show {rest.length} earlier {rest.length === 1 ? "gift" : "gifts"}
              </summary>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>{rest.map((r, i) => renderRow(r, i + INITIAL_ROWS))}</tbody>
              </table>
            </details>
          )}
        </div>
      )}
      <p style={{ margin: "10px 0 0", fontSize: 12, color: BRAND.muted, lineHeight: 1.5 }}>
        Unrestricted gifts follow our board-approved allocation: 60% direct food costs, 30% program operations and
        distribution, 10% organizational reserve.
      </p>
    </div>
  );
}
