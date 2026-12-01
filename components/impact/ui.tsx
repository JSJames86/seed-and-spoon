import type { CSSProperties, ReactNode } from "react";
import type { MetricStatus } from "@/lib/impactEngine/model";

export const BRAND = {
  green: "#2d5a27",
  greenLight: "#4FAF3B",
  orange: "#E86A1D",
  orangeDark: "#B8500F",
  cream: "#FAF7F2",
  dark: "#1a1a1a",
  muted: "#5f6672",
  border: "#e5e7eb",
};

export const label: CSSProperties = {
  fontSize: 11,
  fontFamily: "monospace",
  color: BRAND.muted,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
};

export const card: CSSProperties = {
  background: "#fff",
  border: `1px solid ${BRAND.border}`,
  borderRadius: 10,
  padding: "16px 20px",
};

export function SectionHeader({ eyebrow, title, intro, id }: { eyebrow: string; title: string; intro?: ReactNode; id: string }) {
  return (
    <div style={{ margin: "8px 0 16px" }}>
      <div style={{ ...label, color: BRAND.orangeDark, fontWeight: 700 }}>{eyebrow}</div>
      <h2 id={id} style={{ margin: "4px 0 0", fontSize: 24, fontWeight: 900, color: BRAND.green }}>{title}</h2>
      {intro && <p style={{ margin: "6px 0 0", fontSize: 15, color: BRAND.dark, lineHeight: 1.6 }}>{intro}</p>}
    </div>
  );
}

const STATUS_STYLE: Record<MetricStatus, { text: string; bg: string; fg: string }> = {
  projected: { text: "Projected", bg: "#eef2ff", fg: "#3730a3" },
  estimated: { text: "Estimated", bg: "#fef3c7", fg: "#7c4a03" },
  actual: { text: "Actual", bg: "#dcfce7", fg: "#14532d" },
  pending: { text: "Pending verification", bg: "#ffedd5", fg: "#7c2d12" },
  not_measured: { text: "Not yet measured", bg: "#f3f4f6", fg: "#374151" },
};

/** Status label required on every reported number. */
export function StatusBadge({ status }: { status: MetricStatus }) {
  const st = STATUS_STYLE[status];
  return (
    <span style={{
      display: "inline-block", fontSize: 10, fontWeight: 700, fontFamily: "monospace", letterSpacing: "0.04em",
      textTransform: "uppercase", background: st.bg, color: st.fg, borderRadius: 999, padding: "2px 8px", whiteSpace: "nowrap",
    }}>{st.text}</span>
  );
}

export function StatCard({ label: l, value, sub, accent, status }: { label: string; value: string; sub?: string; accent?: boolean; status: MetricStatus }) {
  const notMeasured = status === "not_measured";
  return (
    <div style={{
      background: "#fff",
      border: `1px solid ${accent ? BRAND.orange : BRAND.border}`,
      borderLeft: `4px solid ${accent ? BRAND.orange : BRAND.greenLight}`,
      borderRadius: 8,
      padding: "14px 18px",
      display: "flex",
      flexDirection: "column",
      gap: 4,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <span style={label}>{l}</span>
        <StatusBadge status={status} />
      </div>
      <span style={{ fontSize: notMeasured ? 16 : 24, fontWeight: 800, color: notMeasured ? BRAND.muted : accent ? BRAND.orangeDark : BRAND.green, lineHeight: 1.1 }}>
        {notMeasured ? "Not yet measured" : value}
      </span>
      {sub && <span style={{ fontSize: 12, color: BRAND.muted, fontFamily: "monospace" }}>{sub}</span>}
    </div>
  );
}

/** Accessible progress bar: value/max with a visible text equivalent supplied by the caller. */
export function ProgressBar({ value, max, labelText, color = BRAND.green }: { value: number; max: number; labelText: string; color?: string }) {
  const width = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={labelText}
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(Math.min(value, max))}
      style={{ background: "#eef0f2", borderRadius: 6, height: 10, overflow: "hidden" }}
    >
      <div style={{ height: "100%", width: `${width > 0 && width < 0.75 ? 0.75 : width}%`, background: color, borderRadius: 6, transition: "width 0.4s" }} />
    </div>
  );
}

export const grid = (min = 200): CSSProperties => ({
  display: "grid",
  gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`,
  gap: 10,
});
