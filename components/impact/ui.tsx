import type { CSSProperties, ReactNode } from "react";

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

export function StatCard({ label: l, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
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
      <span style={label}>{l}</span>
      <span style={{ fontSize: 24, fontWeight: 800, color: accent ? BRAND.orangeDark : BRAND.green, lineHeight: 1.1 }}>{value}</span>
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
