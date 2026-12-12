import { test } from "node:test";
import assert from "node:assert/strict";
import { matrix } from "../src/engine.ts";
import { example, path } from "../src/plan.ts";
import { outages, closePath } from "../src/resilience.ts";
test("entrance closure impacts every previously confirmed journey", () => {
  const risks = outages(example, matrix(example));
  assert.equal(risks[0].id, 0);
  assert.equal(risks[0].lost.length, 9);
  assert.equal(risks.length, 8);
  const closed = closePath(example, 0);
  assert.equal(outages(closed, matrix(closed)).length, 7);
  assert.equal(example.paths[0].surface, "firm");
});
test("a confirmed detour preserves access but an uncertain one does not", () => {
  const p = structuredClone(example);
  p.paths.push(path(0, 1, 68));
  const risk = outages(p, matrix(p)).find((r) => r.id === 1)!;
  assert.equal(risk.lost.length, 0);
  assert.equal(risk.detours, 3);
  assert.equal(risk.extra, 81);
  p.paths.at(-1)!.width = 0;
  assert.equal(outages(p, matrix(p)).find((r) => r.id === 1)!.lost.length, 3);
});
