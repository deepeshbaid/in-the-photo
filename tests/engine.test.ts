import { test } from "node:test";
import assert from "node:assert/strict";
import {
  matrix,
  inspect,
  count,
  proposals,
  relocate,
  routes,
} from "../src/engine.ts";
import {
  path,
  example,
  blank,
  decode,
  encode,
  parsePlan,
} from "../src/plan.ts";
test("photo relocation improves two profiles without changing the original", () => {
  const t = matrix(example);
  assert.deepEqual(
    t.map((row) => count(example, row)),
    [3, 4, 2],
  );
  assert.equal(proposals(example, t, 1, 0)[0].gain, 2);
  const p = relocate(example, 1, 5);
  assert.deepEqual(
    matrix(p).map((row) => count(p, row)),
    [4, 4, 3],
  );
  assert.equal(example.moments[1].at, 2);
  assert.throws(() => relocate(example, 3, 5));
});
test("move rejected when it would exclude someone else", () => {
  const p = structuredClone(example);
  p.guests[1].width = 100;
  p.moments[1].alternatives = [2, 4];
  p.paths[7].surface = "closed";
  assert.equal(proposals(p, matrix(p), 1, 0).length, 0);
});
test("measurements are inclusive, missing is unknown, steps outweigh unknowns", () => {
  const g = example.guests[0];
  assert.equal(inspect(path(0, 1, 10, 85), g).status, "open");
  assert.equal(inspect(path(0, 1, 10, 0), g).status, "unknown");
  assert.equal(inspect(path(0, 1, 10, 0, 1), g).status, "blocked");
  assert.equal(inspect(path(0, 1, 10, 90, 0, "closed"), g).status, "blocked");
});
test("a longer known path wins over a shortcut. disconnected stays blocked", () => {
  const p = structuredClone(example);
  p.paths = [path(0, 1, 1, 0), path(2, 0, 400), path(2, 1, 70)];
  const row = matrix(p)[0];
  assert.deepEqual(row[1].points, [0, 2, 1]);
  assert.equal(row[3].status, "blocked");
  assert.equal(matrix(blank)[0][1].status, "unknown");
});
test("Unicode roundtrip and malformed plan rejection", () => {
  const p = { ...example, title: "मेरी शादी 🎉" };
  assert.deepEqual(decode(encode(p)), p);
  for (const bad of [
    { paths: [path(0, 222)] },
    { paths: [path(1, 2), path(2, 1)] },
    { places: [] },
    { guests: [] },
    { moments: [{ name: "Photo", at: 2, alternatives: [1] }] },
    { title: " " },
  ]) {
    assert.throws(() => parsePlan(JSON.stringify({ ...p, ...bad })));
  }
  assert.throws(() => decode("!"));
});
test("500 deterministic graphs agree with independent Floyd-Warshall costs", () => {
  let seed = 241;
  function rnd(n: number) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed * n) / 2 ** 32);
  }
  for (let round = 0; round < 500; round++) {
    const p = structuredClone(example);
    p.paths = [];
    const n = p.places.length;
    const d = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j): number => (i === j ? 0 : Infinity)),
    );
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++)
        if (rnd(3)) {
          const m = rnd(80) + 1,
            mode = rnd(4);
          p.paths.push(path(i, j, m, mode === 1 ? 0 : 100, mode === 2 ? 1 : 0));
          d[i][j] = d[j][i] = m + (mode === 1 ? 1000 : mode === 2 ? 100000 : 0);
        }
    for (let k = 0; k < n; k++)
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    for (let i = 0; i < n; i++)
      routes(p, p.guests[0], i).forEach((r, j) =>
        assert.equal(
          r.points.length
            ? r.blocks * 100000 + r.unknown * 1000 + r.metres
            : Infinity,
          d[i][j],
        ),
      );
  }
});
