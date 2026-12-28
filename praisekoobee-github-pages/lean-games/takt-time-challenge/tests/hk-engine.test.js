// Run: node tests/hk-engine.test.js
const HK = require("../hk/hk-engine.js"); const assert = require("assert"); let n = 0;
const t = (name, f) => { f(); n++; console.log("ok - " + name); };
const L = (i) => HK.level(i);
t("takt is net time divided by demand", () => { assert.strictEqual(HK.takt(360, 120), 3); assert.strictEqual(HK.takt(360, 144), 2.5); });
t("work content is 10 minutes", () => assert.strictEqual(HK.TASKS.reduce((a, q) => a + q.min, 0), 10));
t("level 1 pace check: 3 min fits, 2 min overbuilds 60, 4 min is 30 short", () => {
  const a = HK.paceCheck(L(1), 3), b = HK.paceCheck(L(1), 2), c = HK.paceCheck(L(1), 4);
  assert(a.ok && a.passes === 120); assert(!b.ok && b.extra === 60 && b.passes === 180); assert(!c.ok && c.short === 30 && c.passes === 90);
});
t("pass keeps order and never empties an operator", () => {
  assert.deepStrictEqual(HK.pass([2, 3, 2, 2], 1, 1), [2, 2, 3, 2]); assert.deepStrictEqual(HK.pass([2, 3, 2, 2], 1, -1), [3, 2, 2, 2]);
  assert.strictEqual(HK.pass([1, 3, 3, 3], 0, 1), null); assert.strictEqual(HK.pass([2, 3, 2, 2], 0, -1), null); assert.strictEqual(HK.pass([2, 3, 2, 2], 3, 1), null);
});
t("every split adds to nine steps and 10 minutes", () => { const c = HK.pass([2, 3, 2, 2], 1, 1); assert.strictEqual(c.reduce((a, b) => a + b, 0), 9); assert.strictEqual(HK.times(c).reduce((a, b) => a + b, 0), 10); });
t("level 2 start loses: 23 caught, 7 missed", () => { const s = HK.simulate(L(2), L(2).counts); assert.strictEqual(s.caught, 23); assert.strictEqual(s.missed, 7); assert(!s.perfect); });
t("caught plus missed equals hooks, always integers", () => {
  for (let lv = 2; lv <= 3; lv++) HK.all && 0; for (const lv of [2, 3]) for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) { const d = 9 - a - b - c; if (d < 1) continue; const s = HK.simulate(L(lv), [a, b, c, d]); assert.strictEqual(s.caught + s.missed, s.N); assert(Number.isInteger(s.caught) && s.caught >= 0 && s.missed >= 0); }
});
t("level 2 perfect solutions exist and are exactly those whose slowest operator is under takt", () => {
  const sols = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) { const d = 9 - a - b - c; if (d < 1) continue; const s = HK.simulate(L(2), [a, b, c, d]); const ok = Math.max(...HK.times([a, b, c, d])) <= 3 + 1e-9; assert.strictEqual(s.perfect, ok, [a, b, c, d].join()); if (s.perfect) sols.push([a, b, c, d].join()); }
  assert(sols.includes("2,2,2,3") && sols.includes("3,1,2,3"));
});
t("level 3 has exactly one winning split, 2,2,2,3, reachable from the start", () => {
  const sols = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) { const d = 9 - a - b - c; if (d < 1) continue; if (HK.simulate(L(3), [a, b, c, d]).perfect) sols.push([a, b, c, d].join()); }
  assert.deepStrictEqual(sols, ["2,2,2,3"]); let c = L(3).counts; c = HK.pass(c, 0, 1); c = HK.pass(c, 1, 1); c = HK.pass(c, 2, 1); assert.deepStrictEqual(c, [2, 2, 2, 3]);
  assert(!HK.simulate(L(3), L(3).counts).perfect);
});
t("takt does not change when work is moved", () => { assert.strictEqual(HK.analyse(L(2), [2, 3, 2, 2]).takt, HK.analyse(L(2), [2, 2, 2, 3]).takt); });
t("simulation is reproducible", () => assert.deepStrictEqual(HK.simulate(L(3), [2, 2, 2, 3]), HK.simulate(L(3), [2, 2, 2, 3])));
t("each hook gets at most one part and each part at most one hook", () => { const s = HK.simulate(L(2), [2, 2, 2, 3]), seen = new Set(); s.hooks.forEach((h) => { if (h.caught) { assert(!seen.has(h.unit)); seen.add(h.unit); } }); assert.strictEqual(seen.size, 30); });
console.log(n + " tests passed");
