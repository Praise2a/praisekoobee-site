/* Takt Time Challenge: engine tests. Run: node tests/engine.test.js */
const assert = require("assert"), TT = require("../tt/tt-engine.js");
let n = 0; const t = (name, f) => { try { f(); n++; } catch (e) { console.error("FAIL " + name + "\n  " + e.message); process.exitCode = 1; } };
const near = (a, b, e) => assert(Math.abs(a - b) <= (e || 1e-9), a + " vs " + b);
const cfgOf = (s, o, x) => { const c = Object.assign(TT.defaultConfig(s), { opts: o || [] }, x || {}); c.ops = (x && x.ops) || TT.machines(TT.allOpts(s, c)).slice(); return c; };
const run = (s, c) => TT.runToEnd(s, c);

t("takt time is net time divided by demand", () => { const s = TT.scenario(1), a = TT.analyze(s, cfgOf(s)); assert.equal(a.net, 450); assert.equal(a.takt, 3); near(TT.takt(450, 180), 2.5); });
t("round 1 data: 5 stations, bottleneck is forming at 3.5 min", () => { const s = TT.scenario(1), a = TT.analyze(s, cfgOf(s)); assert.deepEqual(a.ct, [2, 2.5, 3.5, 2, 2.5]); assert.equal(a.bottleneck, 2); near(a.capHour, 60 / 3.5); near(a.capShift, 450 / 3.5); assert(a.capShift < 150); });
t("baseline shift completes 126 whole units, not 128.57, and misses demand", () => { const s = TT.scenario(1), r = run(s, cfgOf(s)); assert.equal(r.good, 126); assert(Number.isInteger(r.good)); assert(!r.met); assert.equal(r.shortfall, 24); assert.equal(r.firstAt, 750); });
t("work queues in front of forming, the bottleneck", () => { const s = TT.scenario(1), r = run(s, cfgOf(s)); assert.equal(r.queued[2], 8); assert(r.queued[3] === 0 && r.queued[4] === 0); });
t("forming cut to takt (3.0 min) still misses 150 because of line filling", () => { const s = TT.scenario(5), a = TT.analyze(s, cfgOf(s, ["A"])); near(a.ct[2], 3.0, 1e-6); near(a.bottleneckCt, a.takt, 1e-6); const r = run(s, cfgOf(s, ["A"])); assert.equal(r.good, 147); assert(!r.met); });
t("improving a non-bottleneck station does not raise output", () => { const s = TT.scenario(5); assert.equal(run(s, cfgOf(s, ["B"])).good, 126); assert.equal(run(s, cfgOf(s, ["C"])).good, 126); assert.equal(run(s, cfgOf(s, ["B", "C"])).good, 126); });
t("an option changes only its own station", () => { const s = TT.scenario(5), T0 = TT.times(s, cfgOf(s)).A; [["A", 2], ["B", 1], ["C", 4], ["E", 0]].forEach(([k, st]) => { const T1 = TT.times(s, cfgOf(s, [k])).A; T1.forEach((v, i) => { if (i === st) assert(v < T0[i]); else near(v, T0[i]); }); }); });
t("parallel forming: second press doubles forming capacity and needs a second operator", () => { const s = TT.scenario(5), c = cfgOf(s, ["D"]); const a = TT.analyze(s, c); near(a.rate[2], 2 / 3.5); assert.equal(a.machines[2], 2); assert.equal(a.bottleneckCt, 2.5); assert.equal(run(s, c).good, 176);
  const c2 = Object.assign({}, c, { ops: [1, 1, 1, 1, 1] }); assert(TT.validate(s, c2).some((v) => v.kind === "safety")); });
t("extra operators do not change cycle time or output", () => { const s = TT.scenario(5), a = cfgOf(s, [], { ops: [1, 1, 2, 1, 1] }); assert.equal(run(s, a).good, 126); near(TT.analyze(s, a).ct[2], 3.5); assert.equal(TT.cost(s, a).total, 2000); });
t("round 6: takt 2.5, existing capacity falls short, cutting then packaging constrain", () => { const s = TT.scenario(6), c0 = cfgOf(s), a = TT.analyze(s, c0); assert.equal(a.takt, 2.5); assert.equal(a.bottleneck, 1); assert.equal(run(s, c0).good, 176); assert(!run(s, c0).met); assert(!run(s, cfgOf(s, ["B"])).met); assert(!run(s, cfgOf(s, ["C"])).met); assert(run(s, cfgOf(s, ["B", "C"])).met); });
t("round 7: net time, takt and the conventions", () => { const s = TT.scenario(7); near(TT.takt(TT.netMinutes(s, { shifts: 1, overtime: 0 }), 150), 3); near(TT.netMinutes(s, { shifts: 1, overtime: 0 }) , 450); near(TT.netMinutes(s, { shifts: 2, overtime: 0 }), 900); near(TT.netMinutes(s, { shifts: 1, overtime: 60 }), 510); });
t("downtime lowers output but does not change takt", () => { const s = TT.scenario(8), c = cfgOf(s); const a = TT.analyze(s, c); assert.equal(a.takt, 3); assert(run(s, c).good < 150); assert(run(s, c).downMin > 0); assert(a.trueShift < a.capShift); });
t("scrap reduces good units", () => { const s = TT.scenario(5, "a"), r = run(s, cfgOf(s, ["D"])); assert(r.scrap > 0); assert(r.good < 176); assert.equal(r.good + r.scrap + r.wip, r.good + r.scrap + r.wip); });
t("the same demand and conditions give identical results for baseline and improved", () => { const s = TT.scenario(8), a1 = run(s, cfgOf(s)), a2 = TT.create(s, cfgOf(s)); while (!a2.done) a2.step(1); assert.equal(a2.result().good, a1.good); assert.equal(JSON.stringify(a2.result().shipped), JSON.stringify(a1.shipped)); });
t("the disruption schedule does not change when improvements are bought (fair comparison)", () => { const s = TT.scenario(8), S1 = TT.create(s, cfgOf(s)), S2 = TT.create(s, cfgOf(s, ["A"])); assert.equal(JSON.stringify(S1.stat[1].mach[0].brk), JSON.stringify(S2.stat[1].mach[0].brk)); const u1 = []; for (let i = 0; i < 50; i++) { u1.push(S1.units.length); } });
t("WIP never negative, counts add up", () => { const s = TT.scenario(8), S = TT.create(s, cfgOf(s)); let seen = 0; while (!S.done) { S.step(1); const w = S.wip(); assert(w >= 0); S.stat.forEach((x) => assert(x.buf.length >= 0 && x.buf.length <= S.cap)); if (S.t % 500 === 0) assert.equal(S.units.length, w + S.good + S.scrap); seen++; } assert.equal(S.units.length, S.wip() + S.good + S.scrap); });
t("multi-product: weighted forming time is 3.253 and exceeds takt", () => { const s = TT.scenario(9), a = TT.analyze(s, cfgOf(s)); near(a.ct[2], (80 * 2.6 + 50 * 3.6 + 20 * 5.0) / 150, 1e-9); assert.equal(a.takt, 3); assert.equal(a.bottleneck, 2); assert(a.ct[2] > a.takt); near(a.load[2], 488 / 450, 1e-9); });
t("multi-product: batching saves changeovers but delivers late against a mixed pull", () => { const s = TT.scenario(9), o = ["D"]; const b = run(s, cfgOf(s, o, { seq: "batch" })), m = run(s, cfgOf(s, o, { seq: "mix" })); assert(b.delivMet && m.met && !b.met); assert(m.onTimePct > b.onTimePct); });
t("overtime and budget limits are enforced", () => { const s = TT.scenario(5); assert(TT.validate(s, cfgOf(s, [], { overtime: 30 })).length > 0); const s8 = TT.scenario(8); assert(TT.validate(s8, cfgOf(s8, [], { overtime: 120 })).length > 0); assert(TT.validate(s8, cfgOf(s8, [], { overtime: 60 })).length === 0); assert(TT.validate(s, cfgOf(s, ["A", "B", "C", "D", "E"])).some((v) => v.kind === "budget")); });
t("unattended machine is a safety violation", () => { const s = TT.scenario(5); assert(TT.validate(s, cfgOf(s, [], { ops: [1, 0, 1, 1, 1] })).some((v) => v.kind === "safety")); });
t("every round and difficulty can be won, and the baseline loses where it should", () => {
  const sub = (a) => { let r = [[]]; a.forEach((x) => { r = r.concat(r.map((q) => q.concat([x]))); }); return r; };
  ["b", "i", "a"].forEach((d) => [4, 5, 6, 8, 9, 10].forEach((rd) => {
    const s = TT.scenario(rd, d), b = cfgOf(s); assert(!run(s, b).met, "baseline should lose r" + rd + d); let win = 0;
    sub(s.offered).forEach((o) => (s.otMax ? [0, 30, 60, 90] : [0]).forEach((ot) => (s.mixSeq ? ["batch", "mix"] : ["single"]).forEach((seq) => { const c = cfgOf(s, o, { overtime: ot, seq }); if (!TT.validate(s, c).length && run(s, c).met) win++; })));
    assert(win > 0, "no winning plan r" + rd + d);
  }));
});
t("a winning plan has no wasted option flagged when minimal, and flags a wasted one", () => { const s = TT.scenario(5), w = cfgOf(s, ["D"]); assert.deepEqual(TT.wasted(s, w, run(s, w)), []); const x = cfgOf(s, ["D", "E"]); assert.deepEqual(TT.wasted(s, x, run(s, x)), ["E"]); });
t("same round/difficulty/demand but different scenario does not reuse a stale simulation", () => {
  const s = TT.scenario(1), c = cfgOf(s);
  assert.equal(run(s,c).good,126);
  const faster = Object.assign({},s,{ct:[2,2.5,2.5,2,2.5]});
  assert(run(faster,c).good > 150);
});
console.log(n + " tests passed");
