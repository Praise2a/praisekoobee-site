/* node pk-sig.test.js <site dir>  : checks pk-sig.js against pk-model.js and its own invariants */
const g = globalThis; g.window = undefined;
for (const f of ['ls-core', 'pk-calc', 'pk-model', 'pk-trace', 'pk-sig']) require('' + process.argv[2] + '/lean-sensei/pull-kanban-and-heijunka/ls/' + f + '.js');
const P = g.JD.pk, S = P.sig; let n = 0, bad = 0, fails = [];
const ok = (c, m) => { n++; if (!c) { bad++; fails.push(m); } };
const near = (a, b) => Math.abs(a - b) < 1e-9;
for (const C of [6, 12, 24]) for (const v of [0, 0.2, 0.4, 0.6]) for (const L of [1, 2, 4, 6]) for (const seed of [1, 7, 99]) {
  const o = { C, v, L, seed }, o2 = Object.assign({}, P.DEFAULTS, o), K = S.sizing(o2, 'kanban').cards, ref = P.compare(Object.assign({}, o, { K }));
  for (const id of ['kanban', 'ekanban', 'conwip']) { const r = S.trace(o, id, false).result; ok(near(r.fill, ref.pull.fill) && near(r.avg, ref.pull.avg) && r.short - ref.pull.short < 1e-9 && near(r.peak, ref.pull.peak), id + ' equals pull ' + JSON.stringify(o)); }
  /* the FIFO lane with room for K containers behaves like the loop of K cards */
  const f = S.trace(o, 'fifo', false).result; ok(near(f.fill, ref.pull.fill) && near(f.avg, ref.pull.avg), 'fifo equals pull ' + JSON.stringify(o));
  for (const id of S.TYPES.map((t) => t.id)) for (const b of [false, true]) {
    const t = S.trace(o, id, b); ok(t.ok && t.steps.length === o2.n, id + ' runs');
    t.steps.forEach((s) => { ok(s.x <= s.d + 1e-9 && s.x >= -1e-9 && near(s.short, s.d - s.x) && s.stock >= -1e-9 && s.wip >= s.stock - 1e-9, id + ' step sane'); });
    ok(near(t.result.delivered + t.result.short, t.result.demand), id + ' units add up');
  }
  /* kanban loop never holds more than K containers */
  const k = S.trace(o, 'kanban', false); k.steps.forEach((s) => ok(s.wip <= K * C + 1e-9, 'kanban wip within K x C'));
  /* two-bin never holds more than two bins; triangle peak = reorder + batch at most */
  const tb = S.trace(o, 'twobin', false); tb.steps.forEach((s) => ok(s.wip <= 2 * tb.size.bin + 1e-9, 'two-bin wip within two bins'));
  const tg = S.trace(o, 'triangle', false); tg.steps.forEach((s) => ok(s.wip <= tg.size.reorder + tg.size.batch + 1e-9 && s.pipe.length <= 1, 'triangle one batch at a time'));
}
/* the mistakes must show in the numbers, with the default settings */
const d = (id, b) => S.trace({}, id, b).result;
for (const id of ['kanban', 'ekanban', 'fifo', 'conwip']) ok(d(id, true).avg > d(id, false).avg, id + ' broken holds more stock');
for (const id of ['supplier', 'triangle', 'twobin']) ok(d(id, true).fill < d(id, false).fill, id + ' broken serves the customer worse');
ok(d('supplier', true).short > 0 && d('supplier', false).fill > 99, 'supplier sized with the interval serves, without it does not');
/* the sized loop with the delivery interval has more cards */
ok(S.sizing(P.DEFAULTS, 'supplier', false).cards > S.sizing(P.DEFAULTS, 'supplier', true).cards, 'supplier cards with interval > without');
console.log('checks', n, 'failed', bad, fails.slice(0,4));
S.TYPES.forEach((t) => { const a = d(t.id, false), b = d(t.id, true); console.log(t.id.padEnd(9), 'ok fill', a.fill.toFixed(1), 'avg', a.avg.toFixed(0), 'peak', a.peak.toFixed(0), '| broken fill', b.fill.toFixed(1), 'avg', b.avg.toFixed(0), 'peak', b.peak.toFixed(0), 'short periods', b.starved); });
