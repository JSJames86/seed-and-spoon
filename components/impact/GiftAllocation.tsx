"use client";

/**
 * "How Seed & Spoon Uses Unrestricted Gifts": the 30/60/10 calculator.
 * Policy values and approval status come from data/giftAllocationPolicy.js.
 * The arithmetic lives in lib/impactEngine/allocation.ts (tested).
 */
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ALLOCATION_CATEGORIES,
  ALLOCATION_POLICY_LABELS,
  ALLOCATION_POLICY_STATUS,
  GIFT_PRESETS,
} from "@/data/giftAllocationPolicy";
import { allocateCents, formatCents, parseGiftCents } from "@/lib/impactEngine/allocation";
import { BRAND, card, grid, label, SectionHeader } from "./ui";

const COLORS: Record<string, string> = { food: BRAND.green, program_ops: BRAND.orange, reserve: "#4f46e5" };

export default function GiftAllocation() {
  const [amount, setAmount] = useState<string>("100");
  const cents = parseGiftCents(amount);
  const lines = useMemo(() => (cents ? allocateCents(cents, ALLOCATION_CATEGORIES) : null), [cents]);
  const policyLabel = ALLOCATION_POLICY_LABELS[ALLOCATION_POLICY_STATUS as keyof typeof ALLOCATION_POLICY_LABELS];

  return (
    <section aria-labelledby="unrestricted-gifts" style={{ marginTop: 36 }}>
      <SectionHeader
        id="unrestricted-gifts"
        eyebrow={policyLabel}
        title="How Seed & Spoon Uses Unrestricted Gifts"
        intro="Enter an amount to see how an unrestricted gift is allocated under our policy."
      />

      <div style={{ ...card, marginBottom: 12 }}>
        <div role="group" aria-label="Preset gift amounts" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          {GIFT_PRESETS.map((p) => {
            const active = cents === p * 100;
            return (
              <button
                key={p}
                type="button"
                aria-pressed={active}
                onClick={() => setAmount(String(p))}
                style={{
                  padding: "8px 14px", borderRadius: 999, cursor: "pointer", fontSize: 15, fontWeight: 700,
                  border: `2px solid ${active ? BRAND.green : BRAND.border}`,
                  background: active ? BRAND.green : "#fff", color: active ? "#fff" : BRAND.dark,
                }}
              >${p.toLocaleString("en-US")}</button>
            );
          })}
        </div>
        <label htmlFor="gift-amount" style={{ ...label, display: "block", marginBottom: 6 }}>Or enter an amount</label>
        <div style={{ display: "flex", alignItems: "center", gap: 6, maxWidth: 280 }}>
          <span aria-hidden="true" style={{ fontSize: 18, fontWeight: 700, color: BRAND.dark }}>$</span>
          <input
            id="gift-amount"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-describedby="gift-amount-help"
            style={{ flex: 1, padding: "8px 12px", border: `1px solid ${BRAND.border}`, borderRadius: 6, fontSize: 18, fontFamily: "monospace" }}
          />
        </div>
        <p id="gift-amount-help" style={{ margin: "6px 0 0", fontSize: 12, color: BRAND.muted }}>
          {cents ? `Showing ${formatCents(cents)}.` : "Enter an amount greater than $0."}
        </p>
      </div>

      {lines && cents && (
        <div aria-live="polite" style={{ ...card, marginBottom: 12 }}>
          <div aria-hidden="true" style={{ display: "flex", height: 14, borderRadius: 6, overflow: "hidden", marginBottom: 14 }}>
            {lines.map((l) => <div key={l.key} style={{ width: `${l.percent}%`, background: COLORS[l.key] ?? BRAND.greenLight }} />)}
          </div>
          <div style={grid(220)}>
            {lines.map((l) => {
              const cat = ALLOCATION_CATEGORIES.find((c) => c.key === l.key)!;
              return (
                <div key={l.key} style={{ borderLeft: `4px solid ${COLORS[l.key] ?? BRAND.greenLight}`, paddingLeft: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: BRAND.dark }}>{l.label} · {l.percent}%</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: BRAND.green, margin: "2px 0 4px" }}>{formatCents(l.cents, cents % 100 !== 0)}</div>
                  <p style={{ margin: 0, fontSize: 13, color: BRAND.dark, lineHeight: 1.5 }}>{cat.plain}</p>
                </div>
              );
            })}
          </div>
          <p style={{ margin: "12px 0 0", fontSize: 13, color: BRAND.muted }}>
            Total: <strong style={{ color: BRAND.dark }}>{formatCents(lines.reduce((s, l) => s + l.cents, 0), cents % 100 !== 0)}</strong> (100%)
          </p>
        </div>
      )}

      <div style={{ ...grid(280), marginBottom: 8 }}>
        <div style={card}>
          <h3 style={{ margin: "0 0 6px", fontSize: 15, color: BRAND.dark }}>Make an unrestricted gift</h3>
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: BRAND.dark }}>
            Supports Seed &amp; Spoon&apos;s work wherever it&apos;s needed most and is allocated under the policy above.{" "}
            <Link href="/donate" style={{ color: BRAND.green, fontWeight: 700 }}>Give now</Link>
          </p>
        </div>
        <div style={card}>
          <h3 style={{ margin: "0 0 6px", fontSize: 15, color: BRAND.dark }}>Support a program</h3>
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: BRAND.dark }}>
            A gift to a specific program, such as the <Link href="/campaigns/five-loaves" style={{ color: BRAND.green, fontWeight: 700 }}>5 Loaves campaign</Link>,
            goes to that program as designated. It is not pooled into the 30/60/10 allocation.
          </p>
        </div>
      </div>
      <p style={{ margin: 0, fontSize: 12, color: BRAND.muted, lineHeight: 1.6 }}>
        This is Seed &amp; Spoon&apos;s {policyLabel.toLowerCase()} for unrestricted gifts. It describes how unrestricted funds are
        allocated; it is not a promise that a particular donor&apos;s dollars will be traced to specific purchases. Program Operations
        &amp; Distribution is program spending, not general overhead. General organizational costs are tracked separately.
      </p>
    </section>
  );
}
