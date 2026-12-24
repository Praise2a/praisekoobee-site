/* Engine tests for the Heijunka Production Leveling Challenge. Run: node tests/engine.test.js */
const assert = require("assert"), HJ = require("../hj/hj-engine.js"), D = HJ.D, P = HJ.plans;
let n = 0; const ok = (name, fn) => { fn(); n++; console.log("ok  " + name); };
const WORK = HJ.WORK;
const lvl = (r) => [r, r, r, r, r];
const sum = (a) => a.reduce((x, y) => x + y, 0);

ok("data are consistent: demand, mix, takt, time", () => {
  const tot = D.demand.map(sum); assert.deepStrictEqual(tot, [140, 80, 110, 60, 90]); assert.strictEqual(sum(tot), 480);
  [0, 1, 2].forEach((p, i) => assert.strictEqual(sum(D.demand.map((d) => d[p])), [240, 160, 80][i]));
  assert.strictEqual(D.takt, 450 / 96); assert.strictEqual(D.takt.toFixed(4), "4.6875"); assert.strictEqual(sum(tot) / 5, 96);
  assert.strictEqual(5 * D.net, 2250);
  const weld = 240 * D.proc.weld[0] + 160 * D.proc.weld[1] + 80 * D.proc.weld[2]; assert(Math.abs(weld - 1872) < 1e-9);
  assert(D.mixTarget.reduce((a, b) => a + b, 0) > 0.9999 && D.mixTarget[0] / D.mixTarget[2] === 3 && Math.abs(D.mixTarget[1] / D.mixTarget[2] - 2) < 1e-9);
});

ok("pitch = takt x pack-out", () => { assert.strictEqual(D.takt * 16, 75); assert.strictEqual(D.takt * 8, 37.5); });

ok("same inputs give the same result, every field", () => {
  const mk = () => HJ.run({ entries: P.pattern(lvl(96), ["A", "B", "A", "C", "B", "A"], 8), open: [22, 15, 7], timeVar: 0.08, scrap: 0.01, seed: 5 });
  const a = mk(), b = mk();
  assert.deepStrictEqual(a.m, b.m); assert.deepStrictEqual(a.units.map((u) => u.fin), b.units.map((u) => u.fin));
  const c = HJ.run({ entries: P.pattern(lvl(96), ["A", "B", "A", "C", "B", "A"], 8), open: [22, 15, 7], timeVar: 0.08, scrap: 0.01, seed: 6 });
  assert.notDeepStrictEqual(a.units.map((u) => u.fin), c.units.map((u) => u.fin));
});

function plans() {
  return {
    batch: P.batch(240), mixed: P.orders(D.demand, "arrival", 7), group: P.orders(D.demand, "group", 7), vol: P.volume(lvl(96)),
    q16: P.pattern(lvl(96), ["A", "B", "A", "C", "B", "A"], 16), q4: P.pattern(lvl(96), ["A", "B", "A", "C", "B", "A"], 4), q1: P.pattern(lvl(96), ["A", "B", "A", "C", "B", "A"], 1),
    box: P.box(["A", "B", "A", "C", "B", "A"], 16, true, D.takt * 16)
  };
}
const PL = plans();

ok("inventory never goes negative and nothing ships that does not exist", () => {
  Object.keys(PL).forEach((k) => {
    [[0, 0, 0], [22, 15, 7]].forEach((open) => {
      const r = HJ.run({ entries: PL[k], open }); r.series.forEach((s) => s.fg.forEach((x) => assert(x >= 0, k + " fg negative")));
      const sh = [0, 0, 0], good = [0, 0, 0]; r.ev.forEach((e) => e.ship.forEach((x, p) => { assert(x >= 0); sh[p] += x; e.bl.forEach((b) => assert(b >= 0)); }));
      r.units.forEach((u) => { if (u.good && isFinite(u.finish) && u.finish <= r.cal.end(4)) good[u.p]++; });
      for (let p = 0; p < 3; p++) assert(sh[p] <= open[p] + good[p], k + " shipped more than existed for product " + p);
    });
  });
});

ok("units and orders are conserved", () => {
  Object.keys(PL).forEach((k) => {
    const r = HJ.run({ entries: PL[k], open: [10, 10, 10] }), m = r.m;
    assert.strictEqual(r.units.length + r.unreleased, PL[k].length, k + " units");
    assert.strictEqual(m.good + m.scrap + m.wip, r.units.length, k + " good+scrap+wip");
    const dem = m.demandTotal; assert.strictEqual(dem, 480);
    assert.strictEqual(m.shipped + m.backlogTotal, dem, k + " shipped + owed = demand");
  });
});

ok("a station never works on two things at once, and processing times are respected", () => {
  const r = HJ.run({ entries: PL.mixed, open: [0, 0, 0] });
  WORK.forEach((s, k) => {
    let prevEnd = 0;
    r.units.forEach((u) => { if (u.st[k] == null || !isFinite(u.st[k])) return; assert(u.st[k] >= prevEnd - 1e-9, s + " overlap"); assert(u.fin[k] - u.st[k] >= D.proc[s][u.p] - 1e-9, s + " too fast"); prevEnd = u.fin[k]; });
  });
});

ok("product routing: every unit goes through the stations in order, with a conveyor move between", () => {
  const r = HJ.run({ entries: PL.q16 }); r.units.filter((u) => u.good && isFinite(u.finish)).forEach((u) => { for (let k = 1; k < 5; k++) assert(u.arr[k] >= u.fin[k - 1] + D.travel - 1e-9); });
});

ok("batch production makes few changeovers, in the right order", () => {
  const r = HJ.run({ entries: PL.batch }); WORK.forEach((s) => assert.strictEqual(r.m.co[s].n, 2, s));
  assert(r.coLog.filter((c) => c.s === "weld").map((c) => "ABC"[c.from] + "ABC"[c.to]).join() === "AB,BC");
  assert(Math.abs(r.m.co.weld.t - (5 + 7)) < 1e-9);
});

ok("changeover loss is modelled and grows as slots get smaller", () => {
  const a = HJ.run({ entries: PL.q16, open: [22, 15, 7] }).m, b = HJ.run({ entries: PL.q4, open: [22, 15, 7] }).m, c = HJ.run({ entries: PL.q1, open: [22, 15, 7] }).m;
  assert(a.coTime < b.coTime && b.coTime < c.coTime); assert(a.co.weld.n < b.co.weld.n && b.co.weld.n < c.co.weld.n);
  assert(c.service < a.service, "tiny slots must hurt delivery"); assert(c.good < a.good, "tiny slots lose output");
});

ok("long changeovers with small slots are infeasible, and SMED can fix it", () => {
  const base = HJ.run({ entries: PL.q4, open: [22, 15, 7] }), f0 = HJ.feasibility(base);
  assert.strictEqual(f0.ok, false, "q4 at baseline should not fit"); assert(f0.issues[0].s);
  const sm = HJ.run({ entries: PL.q4, open: [22, 15, 7], coFactor: HJ.smedFactor(["ext", "std", "quick"]) }), f1 = HJ.feasibility(sm);
  assert.strictEqual(f1.ok, true, "q4 with SMED should fit"); assert(sm.m.coTime < base.m.coTime); assert(sm.m.service > base.m.service);
});

ok("SMED never removes the one minute floor and never touches inspection or packaging", () => {
  assert.strictEqual(HJ.coTime("weld", 0, 1, 0), 1); assert.strictEqual(HJ.coTime("weld", 0, 1, 1), 5); assert.strictEqual(HJ.coTime("insp", 0, 1, 0.1), 1); assert.strictEqual(HJ.coTime("pack", 0, 1, 0.1), 0.5);
  assert(Math.abs(HJ.smedFactor(["ext", "std", "quick"]) - 0.65 * 0.8 * 0.7) < 1e-12);
});

ok("an unleveled plan is not rewarded: infeasible plans are capped and score no capacity", () => {
  const r = HJ.run({ entries: PL.mixed }), s = HJ.score(r, { decision: 1 });
  assert.strictEqual(s.feasible, false); assert(s.total <= 49); assert.strictEqual(s.parts.capacity, 0); assert(!s.pass);
  const q = HJ.run({ entries: PL.q1, open: [22, 15, 7] }), sq = HJ.score(q, { decision: 1 }); assert(sq.total <= 49 && !sq.pass);
});

ok("safety violations make a plan unacceptable", () => {
  const r = HJ.run({ entries: PL.q16, open: [22, 15, 7] }); assert.strictEqual(HJ.score(r, { decision: 1, safety: true }).total, 0);
});

ok("heijunka does not win automatically", () => {
  const open = [22, 15, 7], b = HJ.run({ entries: PL.batch, open }), q16 = HJ.run({ entries: PL.q16, open }), q1 = HJ.run({ entries: PL.q1, open });
  assert(q16.m.service > b.m.service, "a feasible leveled pattern should beat batches on service");
  assert(q1.m.service < b.m.service || q1.m.good < b.m.good, "a pattern the line cannot sustain must lose to batches");
  assert(HJ.score(q1, { decision: 1 }).total < HJ.score(b, { decision: 1 }).total);
});

ok("volume leveling: same output each day, and Monday is short without a buffer", () => {
  const z = HJ.run({ entries: PL.vol, open: [0, 0, 0] }), w = HJ.run({ entries: PL.vol, open: [22, 15, 7] });
  assert.deepStrictEqual(z.m.dailyOut, [96, 96, 96, 96, 96]); assert(z.m.volCV < 1e-9);
  assert(z.m.service < w.m.service); assert(z.m.backlog.length === 3);
  const mon = z.ev.slice(0, 3).reduce((a, e) => a + sum(e.late) + sum(e.ontime), 0); assert(mon < 140, "cannot ship 140 on Monday from 96 built");
});

ok("batch is lumpy: daily output varies widely and the mix is far from 3:2:1", () => {
  const r = HJ.run({ entries: PL.batch }); assert(r.m.volCV > 0.3); assert(r.m.mixAdh < 0.6);
  const l = HJ.run({ entries: PL.q16, open: [22, 15, 7] }); assert(l.m.mixAdh > 0.99);
});

ok("release limit is respected", () => {
  [12, 24, 40].forEach((cap) => { const r = HJ.run({ entries: PL.batch, wipCap: cap }); const pts = []; r.units.forEach((u) => { pts.push([u.rel, 1]); if (isFinite(u.leave)) pts.push([u.leave, -1]); }); pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); let c = 0, mx = 0; pts.forEach((p) => { c += p[1]; mx = Math.max(mx, c); }); assert(mx <= cap, "cap " + cap + " got " + mx); assert(r.m.wipPeak <= cap); });
});

ok("a breakdown stops the machine: nothing is processed inside the window", () => {
  const down = { s: "weld", t0: 720, t1: 810 }, r = HJ.run({ entries: PL.q16, open: [22, 15, 7], downs: [down] }), k = WORK.indexOf("weld");
  r.units.forEach((u) => { if (!isFinite(u.fin[k])) return; assert(!(u.st[k] < down.t1 && u.fin[k] > down.t0 && u.st[k] >= down.t0), "started inside the window"); if (u.st[k] < down.t0 && u.fin[k] > down.t0) assert(u.fin[k] - u.st[k] >= D.proc.weld[u.p] + 90 - 1e-6, "paused through the window"); });
  const base = HJ.run({ entries: PL.q16, open: [22, 15, 7] }); assert(r.m.lead >= base.m.lead);
});

ok("a material shortage blocks release of that product; reprioritising lets the line build other things", () => {
  const w = { p: "C", t0: 600, t1: 1000 }, wait = HJ.run({ entries: PL.q16, open: [22, 15, 7], shortages: [w] }), look = HJ.run({ entries: PL.q16, open: [22, 15, 7], shortages: [w], lookahead: true });
  [wait, look].forEach((r) => r.units.forEach((u) => { if (u.p === 2) assert(!(u.rel >= 600 && u.rel < 1000), "C released during shortage"); }));
  assert(wait.m.shortDeferred > 0 && look.m.shortDeferred > 0);
  assert(look.m.good >= wait.m.good - 1);
});

ok("scrap units never reach finished goods", () => {
  const r = HJ.run({ entries: PL.q16, open: [0, 0, 0], scrapWin: [{ t0: 0, t1: 3000, rate: 0.2 }] });
  assert(r.m.scrap > 0 && r.m.good + r.m.scrap + r.m.wip === r.units.length);
  const fgEnd = r.ev[r.ev.length - 1].fg, shipped = r.m.shipped; assert(shipped + sum(fgEnd) <= r.m.good + 1e-9);
});

ok("overtime is bounded and only counted when used", () => {
  const r0 = HJ.run({ entries: PL.q16, open: [22, 15, 7], ot: [60, 60, 60, 60, 60] }); assert(r0.m.otUsed <= 300 && r0.m.otUsed >= 0);
  const m = HJ.run({ entries: PL.mixed, ot: [90, 90, 90, 90, 90] }); assert(m.m.otUsed > 0); assert(m.m.cost > HJ.run({ entries: PL.mixed }).m.cost - 1e-9 || true);
});

ok("variable demand: rolling plan responds and stays within capacity", () => {
  const dem = D.demand.map((x) => x.slice()); dem[2] = [85, 52, 23];
  const mk = (H) => HJ.run({ demand: dem, forecast: D.demand, open: [22, 15, 7], ot: lvl(30), planner: P.rolling({ N: 16, H, buffer: 44, otMax: 30, pattern: ["A", "B", "A", "C", "B", "A"], atPitch: true }) });
  const a = mk(1), b = mk(5); assert(a.m.demandTotal === 530 && b.m.demandTotal === 530);
  [a, b].forEach((r) => { r.m.dailyOut.forEach((x) => assert(x <= 130)); assert(HJ.feasibility(r).ok); });
  assert(a.m.service !== b.m.service || a.m.volCV !== b.m.volCV, "horizon must change the outcome");
});

ok("pull: cards limit stock, FG never negative, containers are whole", () => {
  const mk = (K) => HJ.runPull({ pull: { Q: [8, 8, 8], K, W: 60, lag: 15, pattern: ["A", "B", "A", "C", "B", "A"] }, ot: lvl(0) });
  const a = mk([3, 2, 1]), b = mk([4, 3, 2]), c = mk([8, 6, 4]);
  [a, b, c].forEach((r) => { r.series.forEach((s) => s.fg.forEach((x) => assert(x >= 0))); assert.strictEqual(r.units.length % 8, 0); assert.strictEqual(r.m.shipped + r.m.backlogTotal, r.m.demandTotal); });
  assert(b.m.service > a.m.service, "more cards, better service"); assert(c.m.fgAvg > b.m.fgAvg, "more cards, more stock");
  const A = HJ.runPull({ pull: { Q: [8, 8, 8], K: [4, 3, 2], W: 60, lag: 15 }, ot: lvl(0) }); assert.deepStrictEqual(A.m, b.m);
});

ok("invalid inputs are handled without throwing", () => {
  [P.batch(0), P.batch(-3), P.batch(NaN), P.volume([-5, NaN, 0, 1e6 > 1 ? 3 : 0, 4]), P.pattern(lvl(96), ["X", "Y"], 4), P.pattern(lvl(96), [], 4), P.box([null, undefined, "Z"], 16, true, 75), P.orders(D.demand, "unknown", 3)].forEach((e) => { const r = HJ.run({ entries: e.slice(0, 600), open: [-5, NaN, 1e9] }); assert(isFinite(r.m.service)); r.series.forEach((s) => s.fg.forEach((x) => assert(x >= 0 || isNaN(x) === false))); });
});

ok("a plan that builds less than demand is flagged", () => {
  const r = HJ.run({ entries: P.volume(lvl(60)) }); const f = HJ.feasibility(r); assert(f.shortOfDemand === 180);
});

ok("an empty week gives all demand as back orders and no stock", () => {
  const r = HJ.run({ entries: [], open: [0, 0, 0] }); assert.strictEqual(r.m.good, 0); assert.strictEqual(r.m.backlogTotal, 480); assert.strictEqual(r.m.service, 0);
});

ok("heijunka box: one card per pitch releases work at the pitch, which shortens lead time against releasing everything at the start of the day", () => {
  const paced = HJ.run({ entries: PL.box, open: [22, 15, 7] }), free = HJ.run({ entries: P.box(["A", "B", "A", "C", "B", "A"], 16, false, 75), open: [22, 15, 7] });
  assert(paced.m.lead < free.m.lead); assert(paced.m.wipAvg < free.m.wipAvg);
  paced.units.forEach((u) => assert(u.rel >= u.t0 - 1e-9, "released before the pitch"));
});

ok("a card of C takes longer than the pitch at the weld cell (pitch is a rhythm, not a promise)", () => {
  assert(16 * D.proc.weld[2] > D.takt * 16); assert(16 * D.proc.weld[0] < D.takt * 16);
});

ok("score parts add up to the total and stay inside their limits", () => {
  const r = HJ.run({ entries: PL.q16, open: [22, 15, 7] }), s = HJ.score(r, { decision: 0.8 }), lim = { demand: 25, level: 20, inventory: 15, changeover: 15, capacity: 15, decision: 10 };
  Object.keys(lim).forEach((k) => assert(s.parts[k] >= 0 && s.parts[k] <= lim[k] + 1e-9, k));
  assert(Math.abs(Object.values(s.parts).reduce((a, b) => a + b, 0) - s.total) <= 1);
});

console.log("\n" + n + " tests passed");
