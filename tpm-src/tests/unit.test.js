/* Unit tests: calculations, the reliability model, inspection and failure-analysis scoring, and the case engine. Run: node tests/unit.test.js */
const assert = require('assert');
const JD = require('./load.js')(['ls-core.js', 'tp-cfg.js', 'ls-viz.js', 'tp-core.js', 'tp-sim.js', 'tp-fa.js', 'tp-viz.js', 'ls-blocks.js', 'tp-blocks0.js', 'tp-widgets.js', 'ls-store.js', 'tp-templates.js', 'tp-content1.js', 'tp-content2.js', 'tp-content3.js', 'tp-content4.js', 'tp-cases.js']);
const T = JD.tpm; let n = 0; const near = (a, b, t, m) => { n++; assert.ok(Math.abs(a - b) <= (t == null ? 1e-6 : t), (m || '') + ' got ' + a + ' expected ' + b); };
const ok = (c, m) => { n++; assert.ok(c, m); };
/* A. calculations, against hand values */
near(T.availability(3810, 4500), 84.6667, 1e-3, 'availability'); near(T.performance(0.1, 31200, 3810), 81.8898, 1e-3, 'performance'); near(T.quality(30300, 31200), 97.1154, 1e-3, 'quality');
const W = T.refWeek(); near(W.ppt, 4500); near(W.op, 3810); near(W.oee.OEE, 67.33, 0.01, 'OEE'); near(W.oee.check, W.oee.OEE, 1e-6, 'OEE equals fully productive / ppt');
ok(isNaN(T.availability(10, 0)), 'availability rejects zero ppt'); ok(isNaN(T.quality(1, 0)), 'quality rejects zero total');
near(T.mtbf(1820, 14), 130); near(T.mttr(690, 5), 138); near(T.failureRate(14, 1820) * 1000, 7.6923, 1e-3, 'failure rate');
near(T.reliabilityExp(500, 4000), Math.exp(-0.125)); near(T.inherentAvail(80, 2.5), 96.9697, 1e-3); near(T.pmCompliance(102, 120), 85);
near(T.maintCost({ labourHours: 320, rate: 85, overtimeHours: 90, parts: 18400, contractors: 6200, other: 1100 }).total, 320 * 85 + 90 * 85 * 0.5 + 18400 + 6200 + 1100);
near(T.rpn(8, 4, 6), 192); near(T.criticality({ safety: 2, env: 2, production: 5, quality: 2, cost: 5, likelihood: 4 }).score, 34 / 11 * 4, 1e-9, 'criticality');
ok(T.criticality({ safety: 4, env: 1, production: 1, quality: 1, cost: 1, likelihood: 1 }).cls === 'A', 'safety 4 forces class A');
ok(T.criticality({ safety: 1, environment: 5, production: 1, quality: 1, cost: 1, likelihood: 1 }).cls === 'A', 'environment 5 forces class A (either key)');
near(T.criticality({ safety: 1, environment: 3, production: 1, quality: 1, cost: 1 }).consequence, T.criticality({ safety: 1, env: 3, production: 1, quality: 1, cost: 1 }).consequence, 1e-12, 'env and environment keys agree');
near(T.detectProb(8, 4, 0.8), 0.96, 1e-12); near(T.stockoutRisk(7.3, 21, 1), 1 - Math.exp(-0.42) * 1.42, 1e-9); near(T.backlogWeeks(640, 160), 4); near(T.crf(8, 10), 0.149029, 1e-5);
near(T.weibullMean(1, 1000), 1000, 1e-6, 'Weibull mean with shape 1'); near(T.runToFailureCost(1, 1000, 5000), 5, 1e-6);
const oa = T.optimalAge(3, 1000, 800, 5000); ok(oa.T < 1000 && oa.cost < T.runToFailureCost(3, 1000, 5000), 'age replacement pays for wear-out'); ok(!isFinite(T.optimalAge(1, 1000, 800, 5000).T), 'no optimum for random failures');
const sl = T.sixLosses(4500, { breakdown: 420, setup: 270, minor: 410, speed: 280, defect: 62, startup: 28 }); near(sl.fullyProductive, 4500 - 420 - 270 - 410 - 280 - 62 - 28, 1e-9);
/* widgets reject invalid input */
const Wg = JD.widgets; Object.keys(Wg).forEach(k => { const v = {}; Wg[k].inputs.forEach(i => v[i.k] = i.v); const r = Wg[k].run(v); ok(r.ok, 'widget ' + k + ' default runs'); });
ok(!Wg.oee.run({ ppt: 100, down: 200, ict: 0.1, tot: 10, good: 5 }).ok, 'OEE rejects downtime above planned time'); ok(!Wg.oee.run({ ppt: 100, down: 10, ict: 0.1, tot: 10, good: 50 }).ok, 'OEE rejects good above total');
ok(!Wg.mtbf.run(Object.assign({}, ...Wg.mtbf.inputs.map(i => ({ [i.k]: -5 })))).ok, 'MTBF rejects negative');
/* B. simulator: determinism, accounting, strategies, decisions matter */
const r1 = T.runStrategy('reactive', 11), r2 = T.runStrategy('reactive', 11); assert.deepStrictEqual(JSON.stringify(r1), JSON.stringify(r2)); n++;
ok(Math.abs(r1.operatingH + r1.breakdownH + r1.shortH + r1.setupH + r1.adjustH - r1.pptH) < 1e-6, 'time adds up');
ok(r1.good <= r1.total && r1.OEE > 0 && r1.OEE < 100, 'OEE bounds'); near(r1.OEE, r1.A * r1.P * r1.Q / 10000, 1e-9);
near(r1.mtbf, r1.failures ? r1.operatingH / r1.failures : r1.operatingH, 1e-9, 'MTBF from run');
const keys = T.STRAT_ORDER, decs = {}; keys.forEach(k => decs[k] = T.STRATEGIES[k].dec()); const cmp = T.compare(decs);
keys.forEach(k => ['OEE', 'A', 'P', 'Q', 'failures', 'mtbf', 'mttr', 'breakdownH', 'cost'].forEach(f => near(cmp[k][f], JD.SIMREF[k][f], f === 'cost' ? 1 : 0.06, 'SIMREF ' + k + ' ' + f)));
ok(cmp.tpm.failures < cmp.reactive.failures && cmp.tpm.OEE > cmp.reactive.OEE, 'TPM beats reactive in this model');
const weak = T.blankDecisions(); weak.am.clean = true; weak.am.assets = ['CLS']; weak.am.freq = 'week'; const rw = T.average(T.SEEDS.map(s => T.runDecisions(weak, s)));
ok(Math.abs(rw.OEE - cmp.reactive.OEE) < 3, 'a weak plan does not give a large improvement');
const sim = new T.Sim(T.plant('intermediate'), T.STRATEGIES.reactive.dec(), 11); sim.runUntil(500); sim.runUntil(500); ok(sim.now >= 500, 'runUntil'); const sim2 = new T.Sim(T.plant('intermediate'), T.STRATEGIES.reactive.dec(), 11); ok(sim2.now === 0, 'reset gives a fresh run');
ok(T.plant('advanced').crew === 3 && T.plant('advanced').prodDays.length === 6, 'advanced difficulty');
/* inspection scoring and safety */
['beginner', 'intermediate', 'advanced'].forEach(lv => { const f = T.faultsFor(lv), ans = {}; f.forEach(x => ans[x.c] = { finding: x.finding, act: x.acts[0] }); const s = T.scoreInspection(lv, ans); ok(s.passed, 'model inspection passes ' + lv); const u = Object.assign({}, ans, { __u0: { finding: '', act: 'unsafe1' } }); ok(!T.scoreInspection(lv, u).passed, 'unsafe action fails ' + lv); });
/* failure analysis: supported conclusions only */
T.FA.forEach(c => { const good = { problem: c.problem.findIndex(o => o.ok), hyps: c.hyps.map(h => h.truth), cause: c.cause.findIndex(o => o.ok), cms: c.cms.map((m, i) => m.ok ? i : -1).filter(i => i >= 0), prevent: c.prevent.map((m, i) => m.ok ? i : -1).filter(i => i >= 0) };
  const s = T.scoreFA(c.id, good); ok(s.score >= 95, 'model FA scores high ' + c.id + ' ' + s.score);
  const wrong = Object.assign({}, good, { cause: c.cause.findIndex(o => !o.ok) }); ok(T.scoreFA(c.id, wrong).score < s.score - 20, 'unsupported cause loses credit ' + c.id);
  ok(T.FA.some(x => x.cms.some(m => /Not permitted/i.test(m.t + (m.why || '')))), 'a protective-device bypass is offered and marked Not permitted ' + c.id); });
/* case engine against hand calculation */
const E = JD.tpmCase, d = { ppt: 100, rate: 10, setupH: 5, minorH: 3, speedH: 2, defects: 20, startup: 10, modes: [{ m: 'x', n: 2, rep: 3, wait: 2, cost: 100 }] }, c = E.calc(d);
near(c.bdH, 10); near(c.op, 85); near(c.total, 800); near(c.good, 770); near(c.A, 85); near(c.P, 800 / 10 / 85 * 100, 1e-9); near(c.mtbf, 42.5); near(c.mttr, 5);
JD.TPMCASES.forEach(cs => { const R = cs.result; ok(R.a.OEE >= R.b.OEE && R.a.nF <= R.b.nF, 'case improves ' + cs.key); ok(R.b.op > 0 && R.b.good > 0, 'case data valid ' + cs.key); });
/* templates */
ok(JD.tpl.order.length === 20, '20 templates'); JD.tpl.order.forEach(id => { const b = JD.tpl.blank(id); ok(b && b.type === id || b, 'template blank ' + id); });
console.log('unit tests passed:', n);
