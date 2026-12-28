// Run: node tests/hk-engine.test.js
const HK = require("../hk/hk-engine.js"); const assert = require("assert"); let n = 0;
const t = (name, f) => { f(); n++; console.log("ok - " + name); };
const L = (i) => HK.level(i);
const splits = () => { const o = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) { const d = 9 - a - b - c; if (d >= 1) o.push([a, b, c, d]); } return o; };
t("takt is net time divided by demand", () => { assert.strictEqual(HK.takt(360, 120), 3); assert.strictEqual(HK.takt(360, 144), 2.5); });
t("work content is 10 minutes in nine steps", () => { assert.strictEqual(HK.TASKS.length, 9); assert.strictEqual(HK.TASKS.reduce((a, q) => a + q.min, 0), 10); });
t("level 1 pace check: 3 min fits, 2 min overbuilds 60, 4 min is 30 short", () => {
  const a = HK.paceCheck(L(1), 3), b = HK.paceCheck(L(1), 2), c = HK.paceCheck(L(1), 4);
  assert(a.ok && a.passes === 120); assert(!b.ok && b.extra === 60 && b.passes === 180); assert(!c.ok && c.short === 30 && c.passes === 90);
});
t("pass keeps order and never empties an operator", () => {
  assert.deepStrictEqual(HK.pass([2, 3, 2, 2], 1, 1), [2, 2, 3, 2]); assert.deepStrictEqual(HK.pass([2, 3, 2, 2], 1, -1), [3, 2, 2, 2]);
  assert.strictEqual(HK.pass([1, 3, 3, 2], 0, 1), null); assert.strictEqual(HK.pass([2, 3, 2, 2], 0, -1), null); assert.strictEqual(HK.pass([2, 3, 2, 2], 3, 1), null);
});
t("every split adds to nine steps and 10 minutes", () => splits().forEach((c) => { assert.strictEqual(c.reduce((a, b) => a + b, 0), 9); assert(Math.abs(HK.times(c).reduce((a, b) => a + b, 0) - 10) < 1e-9); }));
t("level 2 start loses every door: operator 2 needs 4.0 min, the window glass is never fitted", () => {
  const s = HK.simulate(L(2), L(2).counts); assert.deepStrictEqual(s.times, [2.5, 4, 2, 1.5]); assert.strictEqual(s.caught, 0); assert.strictEqual(s.missed, 30); assert.deepStrictEqual(s.missing, ["glass"]);
});
t("a door is complete exactly when the slowest operator is within takt, at both levels and for every split", () => {
  for (const lv of [2, 3]) splits().forEach((c) => { const s = HK.simulate(L(lv), c), ok = Math.max(...HK.times(c)) <= HK.takt(L(lv).net, L(lv).demand) + 1e-9; assert.strictEqual(s.perfect, ok, lv + ":" + c); });
});
t("caught plus missed equals hooks, always integers", () => { for (const lv of [2, 3]) splits().forEach((c) => { const s = HK.simulate(L(lv), c); assert.strictEqual(s.caught + s.missed, s.N); assert(Number.isInteger(s.caught)); }); });
t("level 2 has several winning splits including 2,2,2,3 and 3,1,2,3", () => { const w = splits().filter((c) => HK.simulate(L(2), c).perfect).map(String); assert(w.includes("2,2,2,3") && w.includes("3,1,2,3")); });
t("level 3 has exactly one winning split, 2,2,2,3, reachable from the start by three passes", () => {
  assert.deepStrictEqual(splits().filter((c) => HK.simulate(L(3), c).perfect).map(String), ["2,2,2,3"]);
  let c = L(3).counts; c = HK.pass(c, 0, 1); c = HK.pass(c, 1, 1); c = HK.pass(c, 2, 1); assert.deepStrictEqual(c, [2, 2, 2, 3]); assert(!HK.simulate(L(3), L(3).counts).perfect);
});
t("takt does not change when work is moved", () => assert.strictEqual(HK.analyse(L(2), [2, 3, 2, 2]).takt, HK.analyse(L(2), [2, 2, 2, 3]).takt));
t("door timing: enters at k*takt, finish line (k+4)*takt, one door per takt", () => {
  const s = HK.simulate(L(3), [2, 2, 2, 3]); s.hooks.forEach((h, k) => { assert.strictEqual(h.enter, k * 2.5); assert.strictEqual(h.due, (k + 4) * 2.5); if (k) assert.strictEqual(h.due - s.hooks[k - 1].due, 2.5); });
  assert.strictEqual(s.end, (36 + 3) * 2.5 + 1);
});
t("each step is fitted inside its operator's zone", () => {
  const s = HK.simulate(L(3), [2, 2, 2, 3]); s.doneAt.forEach((d, j) => { const i = s.station[j]; assert(d > i * 2.5 - 1e-9 && d <= (i + 1) * 2.5 + 1e-9, j + ":" + d); });
  assert.deepStrictEqual(s.doneAt, [1, 2.5, 3, 5, 6.5, 7.5, 8.5, 9, 10].map((x) => x)); 
});
t("simulation is reproducible", () => assert.deepStrictEqual(HK.simulate(L(3), [2, 2, 2, 3]), HK.simulate(L(3), [2, 2, 2, 3])));
console.log(n + " tests passed");
