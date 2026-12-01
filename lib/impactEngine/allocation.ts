/**
 * Deterministic split of a gift across allocation categories.
 *
 * Works in whole cents and hands leftover cents out by largest remainder, so
 * the parts always add up to the exact gift amount. Pure: no I/O.
 */

export type AllocationCategory = { key: string; label: string; percent: number };
export type AllocationLine = { key: string; label: string; percent: number; cents: number };

export function validatePercents(categories: AllocationCategory[]) {
  const total = categories.reduce((s, c) => s + c.percent, 0);
  if (categories.some((c) => !Number.isFinite(c.percent) || c.percent < 0)) {
    throw new Error("Allocation percentages must be non-negative numbers");
  }
  if (Math.abs(total - 100) > 1e-9) {
    throw new Error(`Allocation percentages must total 100 (got ${total})`);
  }
}

/** Parse a user-entered dollar amount. Returns cents, or null if not a valid positive amount. */
export function parseGiftCents(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined || input === "") return null;
  const n = typeof input === "number" ? input : Number(String(input).replace(/[$,\s]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return null;
  const cents = Math.round(n * 100);
  return cents > 0 ? cents : null;
}

export function allocateCents(totalCents: number, categories: AllocationCategory[]): AllocationLine[] {
  validatePercents(categories);
  if (!Number.isInteger(totalCents) || totalCents < 0) {
    throw new Error("Gift amount must be a non-negative whole number of cents");
  }
  const raw = categories.map((c) => (totalCents * c.percent) / 100);
  const floors = raw.map((r) => Math.floor(r));
  let leftover = totalCents - floors.reduce((s, v) => s + v, 0);
  // Largest remainder first; ties go to the earlier category (stable, deterministic).
  const order = raw
    .map((r, i) => ({ i, rem: r - Math.floor(r) }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i);
  for (const { i } of order) {
    if (leftover <= 0) break;
    floors[i] += 1;
    leftover -= 1;
  }
  return categories.map((c, i) => ({ key: c.key, label: c.label, percent: c.percent, cents: floors[i] }));
}

export function formatCents(cents: number, forceCents = false) {
  const dollars = cents / 100;
  return dollars.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 && !forceCents ? 0 : 2,
    maximumFractionDigits: 2,
  });
}
