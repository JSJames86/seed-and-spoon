import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calcOutputs, childrenPerFamily, costPerChildYear, fmtPct, pct, statusForCount,
  OUR_PHASES, PILOT_CAPACITY_CHILDREN, PILOT_CAPACITY_FAMILIES, DEFAULT_COST_PER_MEAL_EQUIVALENT,
} from "../../lib/impactEngine/model.ts";
import { IMPACT_METRICS, METRIC_STATUSES } from "../../data/impactEngineDictionary.js";

test("food cost per child per year is 52 x 10 x $5 = $2,600", () => {
  assert.equal(DEFAULT_COST_PER_MEAL_EQUIVALENT, 5);
  assert.equal(costPerChildYear(), 2600);
  assert.equal(costPerChildYear(4), 2080);
});

test("outputs scale with children", () => {
  const o = calcOutputs(25, 5, 25 / 15);
  assert.equal(o.annualCost, 65000);
  assert.equal(o.mealEqPerYear, 13000);
  assert.equal(o.families, 15);
  assert.equal(o.weeklyCost, 1250);
  const zero = calcOutputs(0, 5, 2);
  assert.equal(zero.annualCost, 0);
  assert.equal(zero.families, 0);
});

test("pilot phase matches the pilot plan (25 children, 15 families)", () => {
  const pilot = OUR_PHASES.find((p) => p.id === 1);
  assert.equal(pilot.children, PILOT_CAPACITY_CHILDREN);
  assert.equal(pilot.families, PILOT_CAPACITY_FAMILIES);
});

test("missing data never becomes a zero or a fake percentage", () => {
  assert.equal(statusForCount(0), "not_measured");
  assert.equal(statusForCount(null), "not_measured");
  assert.equal(statusForCount(undefined), "not_measured");
  assert.equal(statusForCount(1), "actual");
  assert.equal(pct(25, null), null);
  assert.equal(pct(25, 0), null);
  assert.equal(fmtPct(null), "—");
});

test("children per family falls back when there are no applications", () => {
  assert.equal(childrenPerFamily(null), 2);
  assert.equal(childrenPerFamily({ applications: { families: 0, children: 0 } }), 2);
  assert.equal(childrenPerFamily({ applications: { families: 15, children: 37 } }), 37 / 15);
});

test("every dictionary metric has a valid status, a source and a unique key", () => {
  const keys = new Set();
  for (const m of IMPACT_METRICS) {
    assert.ok(METRIC_STATUSES[m.status], `${m.key} has unknown status ${m.status}`);
    assert.ok(["need", "demand", "output", "outcome", "financial"].includes(m.kind), `${m.key} kind`);
    for (const f of ["name", "definition", "calculation", "source", "unit", "frequency", "verification"]) {
      assert.ok(m[f], `${m.key} is missing ${f}`);
    }
    assert.ok(!keys.has(m.key), `duplicate key ${m.key}`);
    keys.add(m.key);
  }
  assert.deepEqual(Object.keys(METRIC_STATUSES).sort(), ["actual", "estimated", "not_measured", "pending", "projected"]);
});

test("outcomes are never labeled Actual without a measurement source", () => {
  for (const m of IMPACT_METRICS.filter((x) => x.kind === "outcome")) {
    assert.notEqual(m.status, "actual", `${m.key} claims an actual outcome`);
  }
});
