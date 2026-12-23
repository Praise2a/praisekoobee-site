/* Content checks: every simulation figure quoted in the lessons matches the model, every numeric question agrees with its
   hand-worked value, grading and progression rules work, the capstone model answers score 100%, and the case studies are
   internally consistent. Run: node --test toc-src/tests/content.test.js */
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const files = fs.readFileSync(path.join(__dirname, '..', 'scripts.txt'), 'utf8').split(/\s+/).filter(f => f && !/^(ls-ui|tc-tools|tc-blocks|ls-ui2|tc-3d)\.js$/.test(f));
const JD = require('./load')(files), T = JD.toc, K = JD.calc, A = JD.assess, CAP = JD.capstone;

test('simulation figures quoted in lessons match the model (three seeds, 22 days)', () => {
  for (const [k, s] of Object.entries(JD.SIMREF)) {
    const c = T.applyActions(T.factory(), s.acts).cfg; c.release.mode = s.mode; let th = 0, wip = 0, lt = 0;
    for (const seed of [11, 12, 13]) { c.seed = seed; const r = T.simulate(c).res; th += r.throughput; wip += r.wip; lt += r.leadDays; }
    th /= 3; wip /= 3; lt /= 3;
    assert.ok(Math.abs(th - s.th) <= 0.15, k + ' throughput ' + th + ' vs ' + s.th);
    assert.ok(Math.abs(wip - s.wip) <= 1.5, k + ' wip ' + wip + ' vs ' + s.wip);
    assert.ok(Math.abs(lt - s.lt) <= 0.02, k + ' lead time ' + lt + ' vs ' + s.lt);
  }
});

test('ten levels, lessons with blocks, 30 and 25 advanced topics, 8 cases of 13 sections', () => {
  const C = JD.content; for (let n = 1; n <= 10; n++) { assert.ok(C.levels[n], 'level ' + n); assert.ok(C.levels[n].lessons.length >= 5, 'lessons in ' + n); assert.ok(C.levels[n].objectives.length >= 4); }
  const count = n => C.levels[n].lessons.reduce((a, l) => a + (l.blocks || []).filter(b => b.t === 'topic').length, 0);
  assert.strictEqual(count(9), 30); assert.strictEqual(count(10), 25);
  assert.strictEqual(Object.keys(C.cases).length, 8); Object.values(C.cases).forEach(c => assert.strictEqual(c.length, 13));
  const acts = new Set(); for (let n = 1; n <= 10; n++) C.levels[n].lessons.forEach(l => (l.blocks || []).forEach(b => { if (b.t === 'act') acts.add(b.n); if (b.t === 'fig') assert.ok(JD.viz.figs[b.kind], 'figure ' + b.kind); if (b.t === 'widget') assert.ok(JD.widgets[b.id], 'widget ' + b.id); }));
  for (let a = 1; a <= 20; a++) assert.ok(acts.has(a), 'activity ' + a + ' is placed in a lesson');
});

test('200 questions, 20 a level, numeric answers agree with the hand working', () => {
  assert.strictEqual(A.questions.length, 200);
  for (let n = 1; n <= 10; n++) assert.strictEqual(A.byLevel(n).length, 20, 'level ' + n);
  A.questions.forEach(q => {
    assert.ok(JD.content.levels[q.level].lessons.some(l => l.id === q.lesson), 'lesson ' + q.lesson);
    if (q.type === 'num') { assert.ok(isFinite(q.value)); assert.ok(Math.abs(q.hand - q.value) <= Math.max(q.tol, Math.abs(q.value) * 0.005), q.q + ' hand ' + q.hand + ' calc ' + q.value); }
    else { assert.ok(q.opts.length >= 2); assert.strictEqual(new Set(q.opts).size, q.opts.length, 'duplicate options: ' + q.q); }
  });
});

test('grading: correct answers pass, wrong fail, near-miss gets half credit, 80% gate and retake', () => {
  for (let n = 1; n <= 10; n++) {
    const prep = A.prepare(n, 1234 + n), right = prep.map(p => p.q.type === 'num' ? String(p.q.value) : p.order.indexOf(p.q.ans));
    const r = A.score(prep, right); assert.strictEqual(Math.round(r.percent), 100); assert.ok(r.passed);
    const wrong = prep.map(p => p.q.type === 'num' ? String(p.q.value * 3 + 17) : (p.order.indexOf(p.q.ans) + 1) % p.order.length);
    const r2 = A.score(prep, wrong); assert.ok(!r2.passed); assert.strictEqual(r2.percent, 0); assert.ok(r2.weak.length > 0);
    const four = right.slice(); for (let i = 0; i < 4; i++) four[i] = wrong[i]; assert.ok(A.score(prep, four).passed, '16 of 20 passes');
    const five = right.slice(); for (let i = 0; i < 5; i++) five[i] = wrong[i]; assert.ok(!A.score(prep, five).passed, '15 of 20 fails');
    const p2 = A.prepare(n, 99); assert.notDeepStrictEqual(p2.map(p => p.q.q), prep.map(p => p.q.q), 'order is randomized');
  }
  const nq = A.questions.find(q => q.type === 'num' && Math.abs(q.value) > 50), p = { q: nq };
  assert.strictEqual(A.gradeOne(p, String(nq.value * 1.03)).score, 0.5); assert.strictEqual(A.gradeOne(p, 'abc').score, 0); assert.strictEqual(A.gradeOne(p, '').note, 'Not answered.');
  assert.ok(A.unlocked({ levels: {} }, 1)); assert.ok(!A.unlocked({ levels: {} }, 2)); assert.ok(A.unlocked({ levels: { 1: { passed: true } } }, 2));
});

test('capstone: 17 tasks in five parts of 20%, model answers 100%, blank 0%, partial credit', () => {
  const tasks = new Set(CAP.items.map(i => i.q.match(/^Task (\d+)/)[1])); assert.strictEqual(tasks.size, 17);
  assert.deepStrictEqual(Object.values(CAP.WEIGHTS), [20, 20, 20, 20, 20]);
  const m = CAP.modelAnswers(); assert.strictEqual(Math.round(CAP.score(m).total), 100); assert.ok(CAP.score(m).passed);
  assert.strictEqual(CAP.score({}).total, 0);
  const half = Object.assign({}, m); CAP.items.filter(i => i.part === 4).forEach(i => { delete half[i.id]; }); const s = CAP.score(half); assert.strictEqual(Math.round(s.total), 80); assert.strictEqual(Math.round(s.parts[4].pct), 0);
  const D = CAP.data; assert.strictEqual(D.st[D.cIdx].n, 'Welding'); assert.ok(Math.abs(D.cap[3] - 2 * 900 / 11.6) < 1e-9); assert.strictEqual(D.mixT, 40700);
  assert.ok(D.elev[1].payback < D.elev[0].payback); D.elev.forEach(e => assert.ok(Math.abs(e.out - D.cap[2]) < 1e-9, 'Forming limits after elevation'));
});

test('case studies are internally consistent', () => {
  for (const cs of JD.CASES) {
    const R = cs.result; assert.ok(R.p1.out >= R.p0.out - 1e-9, cs.key + ' exploitation does not lower output');
    assert.ok(R.p0.out <= cs.demand + 1e-9);
    R.elev.forEach(e => { assert.ok(Math.abs(e.net - (e.dT - (e.a.oe || 0))) < 1e-6); assert.ok(Math.abs(e.dT - (e.plan.out - R.p1.out) * cs.T) < 1e-6); });
    const E = JD.caseEngine, r = cs.res[0]; assert.ok(Math.abs(E.eff(r) - r.rate * (r.H - r.su) * r.A) < 1e-9);
  }
  const pipe = JD.CASES.find(c => c.key === 'pipe').result; assert.strictEqual(pipe.elev[0].plan.caps[pipe.elev[0].plan.c].n, 'Hydrotest');
  const maint = JD.CASES.find(c => c.key === 'maint').result; assert.strictEqual(maint.p1.caps[maint.p1.c].n, 'Planning (one planner)'); assert.strictEqual(maint.elev[0].dT, 0);
});

test('product mix example: ranking optimal with one constraint, not with two', () => {
  const M = JD.MIXREF; assert.strictEqual(M.best1.obj, M.rank1.obj);
  assert.ok(M.best2.obj > M.rankFill.obj && M.best2.obj > M.unitFill.obj);
  const lp = K.mixOptimize(M.products, [{ id: 'weld', minutes: 4800 }, { id: 'form', minutes: 2400 }], { integer: false });
  assert.ok(M.best2.obj <= lp.obj + 1e-6 && M.best2.obj >= lp.obj - 300);
  const load = K.mixLoad(M.products, [{ id: 'weld', minutes: 4800 }, { id: 'form', minutes: 2400 }], M.best2.x); load.forEach(l => assert.ok(l.used <= l.avail + 1e-9));
});

test('activities: 20 defined with titles and scored steps', () => {
  for (let n = 1; n <= 20; n++) { assert.ok(JD.acts.meta[n], 'title ' + n); assert.ok(JD.acts[n].steps.length >= 4, 'steps ' + n); assert.ok(typeof JD.customActs[n] === 'function');
    JD.acts[n].steps.forEach(s => assert.ok(s.opts.some(o => o[1]), 'a right answer in act ' + n)); }
});
