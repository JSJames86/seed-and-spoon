// Run: npm run test:impact   (Node's built-in test runner; no extra packages)
import { test } from "node:test";
import assert from "node:assert/strict";
import { allocateCents, parseGiftCents, validatePercents, formatCents } from "../../lib/impactEngine/allocation.ts";
import { ALLOCATION_CATEGORIES, ALLOCATION_POLICY_STATUS, ALLOCATION_POLICY_LABELS, GIFT_PRESETS } from "../../data/giftAllocationPolicy.js";

const byKey = (lines) => Object.fromEntries(lines.map((l) => [l.key, l.cents]));

test("policy is 30/60/10 and totals 100%", () => {
  const p = Object.fromEntries(ALLOCATION_CATEGORIES.map((c) => [c.key, c.percent]));
  assert.deepEqual(p, { food: 60, program_ops: 30, reserve: 10 });
  assert.doesNotThrow(() => validatePercents(ALLOCATION_CATEGORIES));
});

test("policy status is one the page knows how to label", () => {
  assert.ok(ALLOCATION_POLICY_LABELS[ALLOCATION_POLICY_STATUS]);
});

test("$100 splits exactly 60 / 30 / 10", () => {
  assert.deepEqual(byKey(allocateCents(10000, ALLOCATION_CATEGORIES)), { food: 6000, program_ops: 3000, reserve: 1000 });
});

test("$10,000 splits exactly 6,000 / 3,000 / 1,000", () => {
  assert.deepEqual(byKey(allocateCents(1_000_000, ALLOCATION_CATEGORIES)), { food: 600000, program_ops: 300000, reserve: 100000 });
});

test("parts always add up to the exact gift, to the cent", () => {
  for (let cents = 1; cents <= 20000; cents += 7) {
    const lines = allocateCents(cents, ALLOCATION_CATEGORIES);
    assert.equal(lines.reduce((s, l) => s + l.cents, 0), cents, `failed at ${cents}`);
    for (const l of lines) assert.ok(Number.isInteger(l.cents) && l.cents >= 0);
  }
  for (const preset of GIFT_PRESETS) {
    const lines = allocateCents(preset * 100, ALLOCATION_CATEGORIES);
    assert.equal(lines.reduce((s, l) => s + l.cents, 0), preset * 100);
  }
});

test("rounding is deterministic and never more than a cent off the exact share", () => {
  const a = allocateCents(3333, ALLOCATION_CATEGORIES);
  const b = allocateCents(3333, ALLOCATION_CATEGORIES);
  assert.deepEqual(a, b);
  for (const l of a) assert.ok(Math.abs(l.cents - (3333 * l.percent) / 100) < 1);
});

test("percentages that don't total 100 are rejected", () => {
  assert.throws(() => allocateCents(10000, [{ key: "a", label: "A", percent: 50 }, { key: "b", label: "B", percent: 40 }]));
  assert.throws(() => allocateCents(10000, [{ key: "a", label: "A", percent: 110 }, { key: "b", label: "B", percent: -10 }]));
});

test("gift input parsing handles missing and invalid amounts", () => {
  assert.equal(parseGiftCents(""), null);
  assert.equal(parseGiftCents(null), null);
  assert.equal(parseGiftCents("0"), null);
  assert.equal(parseGiftCents("-5"), null);
  assert.equal(parseGiftCents("abc"), null);
  assert.equal(parseGiftCents("$1,000"), 100000);
  assert.equal(parseGiftCents("25.5"), 2550);
  assert.equal(parseGiftCents(0.001), null);
});

test("currency formatting", () => {
  assert.equal(formatCents(10000), "$100");
  assert.equal(formatCents(3333), "$33.33");
  assert.equal(formatCents(2000, true), "$20.00");
});
