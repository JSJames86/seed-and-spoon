/**
 * Impact Engine, layer 2: "Where Seed & Spoon Is".
 * Live from impact_org_snapshot(), which returns aggregate counts only.
 * Totals only, never per-family detail.
 */
import {
  fmt,
  fmtDollar,
  fmtPct,
  HOME_COUNTY,
  pct,
  PILOT_CAPACITY_CHILDREN,
  type GiftLedgerRow,
  type OrgSnapshot,
} from "@/lib/impactEngine/model";
import GiftLedger from "./GiftLedger";
import { BRAND, card, grid, label, ProgressBar, SectionHeader, StatCard } from "./ui";

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

function asOf(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
    }).format(new Date(iso)) + " ET";
  } catch {
    return iso;
  }
}

export default function OrgSection({ org, homeCountyNeed, ledger = null }: { org: OrgSnapshot | null; homeCountyNeed: number | null; ledger?: GiftLedgerRow[] | null }) {
  if (!org) {
    return (
      <section aria-labelledby="where-we-are" style={{ marginBottom: 36 }}>
        <SectionHeader id="where-we-are" eyebrow="2 · Today" title="Where Seed & Spoon Is" />
        <p style={{ ...card, margin: 0, fontSize: 14, color: BRAND.muted }}>Live figures are temporarily unavailable. Please check back soon.</p>
      </section>
    );
  }

  const { applications, enrolled, service, giving, campaigns } = org;
  const live = service.deliveries_completed > 0 || enrolled.children > 0;
  const allEssex = applications.families > 0 && applications.essex_families === applications.families;
  const pilotShare = pct(PILOT_CAPACITY_CHILDREN, homeCountyNeed);

  return (
    <section aria-labelledby="where-we-are" style={{ marginBottom: 36 }}>
      <SectionHeader id="where-we-are" eyebrow="2 · Today" title="Where Seed & Spoon Is" />

      {live ? (
        <div style={{ ...grid(200), marginBottom: 14 }}>
          <StatCard label="Children enrolled" value={fmt(enrolled.children)} sub={`${fmt(enrolled.families)} families`} accent />
          <StatCard label="Meal-equivalents delivered" value={fmt(service.meal_equivalents_delivered)} />
          <StatCard label="Deliveries completed" value={fmt(service.deliveries_completed)} />
        </div>
      ) : (
        <div style={{ ...card, marginBottom: 14, borderLeft: `4px solid ${BRAND.orange}` }}>
          <div style={{ ...label, color: BRAND.orangeDark, fontWeight: 700 }}>Status</div>
          <p style={{ margin: "4px 0 0", fontSize: 16, fontWeight: 700, color: BRAND.dark }}>
            Preparing to launch: the Full Spoons pilot begins in 2027.
          </p>
        </div>
      )}

      <div style={{ ...grid(280), marginBottom: 14 }}>
        <div style={card}>
          <div style={label}>Demand</div>
          {applications.families > 0 ? (
            <>
              <p style={{ margin: "6px 0 10px", fontSize: 15, lineHeight: 1.5, color: BRAND.dark }}>
                <strong>{applications.families.toLocaleString("en-US")} families</strong> have applied for{" "}
                <strong>{applications.children.toLocaleString("en-US")} children</strong>
                {allEssex ? ", all in Essex County." : `, ${applications.essex_families} of them in Essex County.`}
              </p>
              <ProgressBar
                value={Math.min(PILOT_CAPACITY_CHILDREN, applications.children)}
                max={Math.max(applications.children, PILOT_CAPACITY_CHILDREN)}
                labelText={`${PILOT_CAPACITY_CHILDREN} pilot spots for ${applications.children} children who applied`}
                color={BRAND.orange}
              />
              <p style={{ margin: "8px 0 0", fontSize: 13, color: BRAND.muted }}>
                {PILOT_CAPACITY_CHILDREN} pilot spots for {applications.children.toLocaleString("en-US")} children who applied
                {applications.children > PILOT_CAPACITY_CHILDREN ? `: more children applied than the pilot can serve.` : "."}
              </p>
            </>
          ) : (
            <p style={{ margin: "6px 0 0", fontSize: 14, color: BRAND.muted }}>Applications open soon.</p>
          )}
        </div>

        <div style={card}>
          <div style={label}>Funding</div>
          {campaigns.map((c) => {
            const raised = c.raised_cash + c.in_kind;
            const p = pct(raised, c.goal);
            return (
              <div key={c.slug} style={{ marginTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 14, marginBottom: 4 }}>
                  <a href={`/campaigns/${c.slug}`} style={{ color: BRAND.green, fontWeight: 700 }}>{c.title}</a>
                  <span style={{ fontFamily: "monospace", color: BRAND.dark }}>{usd(raised)} of {usd(c.goal)}</span>
                </div>
                <ProgressBar value={raised} max={c.goal} labelText={`${c.title}: ${usd(raised)} raised of ${usd(c.goal)} goal`} />
                <div style={{ fontSize: 12, color: BRAND.muted, marginTop: 3 }}>{fmtPct(p ?? 0, 0)} funded</div>
              </div>
            );
          })}
          <p style={{ margin: "12px 0 0", fontSize: 14, color: BRAND.dark }}>
            General support: <strong>{usd(giving.unrestricted_total)}</strong>
          </p>
          <p style={{ margin: "6px 0 0", fontSize: 12, color: BRAND.muted, lineHeight: 1.5 }}>
            Includes gifts made online, by check, through donor-advised funds, and through Facebook/PayPal Giving Fund once recorded.
          </p>
        </div>
      </div>

      <GiftLedger rows={ledger} />

      {pilotShare !== null && homeCountyNeed !== null && (
        <p style={{ ...card, margin: "0 0 10px", fontSize: 15, lineHeight: 1.6, color: BRAND.dark }}>
          Our pilot reaches <strong>{fmtPct(pilotShare)}</strong> of {HOME_COUNTY} County&apos;s{" "}
          {homeCountyNeed.toLocaleString("en-US")} food-insecure children. Here&apos;s what it takes to reach the rest.
        </p>
      )}
      <p style={{ margin: 0, fontSize: 12, color: BRAND.muted, fontFamily: "monospace" }}>Updated {asOf(org.as_of)}</p>
    </section>
  );
}
