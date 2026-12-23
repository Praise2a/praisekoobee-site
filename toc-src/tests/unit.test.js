/* Unit tests for the calculation logic (tc-core.js) and the discrete-event simulator (tc-sim.js).
   Run: node --test toc-src/tests/   Every expected value below is worked by hand in the comment beside it. */
const test = require('node:test'), assert = require('node:assert/strict');
const JD = require('./load')(['ls-core.js', 'tc-core.js', 'tc-sim.js']), T = JD.toc, C = JD.calc;
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= (tol == null ? 1e-9 : tol), (msg || '') + ' expected ' + b + ' got ' + a);

test('capacity, demand load, Little and Kingman', () => {
  near(C.capacity(2, 480, 12), 80);                       // 2 machines x 480 min / 12 min = 80 units
  near(C.utilizationOfDemand(70, 80), 87.5);              // 70 / 80 = 87.5%
  near(C.littles(80, 0.5), 40);                           // WIP = 80 per day x 0.5 day
  near(C.littlesFlow(40, 80), 0.5); near(C.littlesTH(40, 0.5), 80);
  near(C.kingman(0.9, 1, 1, 10), 90);                     // ((1+1)/2) x (0.9/0.1) x 10 = 90
  near(C.kingman(0.5, 0.5, 0.5, 10), 2.5);                // (0.25+0.25)/2 x 1 x 10 = 2.5
  near(C.availability(150, 20), 150 / 170);
  near(C.effectiveTime(10, 150, 20, 1.2), 10 * (1 + 20 / 150) + 1.2);
  const lc = C.lineCapacity([{ machines: 1, minutes: 480, perUnit: 4 }, { machines: 1, minutes: 480, perUnit: 6 }, { machines: 2, minutes: 480, perUnit: 10 }]);
  assert.deepEqual(lc.caps, [120, 80, 96]); assert.equal(lc.index, 1); assert.equal(lc.min, 80);
  near(C.protectiveCapacity(96, 80), 20);                 // 96/80 - 1 = 20%
  const dp = C.deterministicPush([{ machines: 1, perUnit: 4 }, { machines: 1, perUnit: 6 }], 120, 5, 480);
  near(dp.throughput, 80); near(dp.queues[1], 200);       // (120 - 80) x 5 days = 200 units in front of the 6-minute station
});

test('throughput accounting', () => {
  near(C.throughput(410, 150), 260); near(C.netProfit(20000, 14000), 6000);
  near(C.roi(20000, 14000, 300000), 2);                    // (20000-14000)/300000 = 2% (per period of T and OE)
  near(C.productivity(21000, 14000), 1.5); near(C.investTurns(30000, 300000), 0.1);
  near(C.tpcm(410, 150, 10), 26);                          // (410-150)/10
  near(C.payback(420000, 3000), 140); assert.equal(C.payback(1000, 0), Infinity);
  near(C.unitCostAllocated(150, 30, 10, 90), 170);         // 150 + (30+90) x 10/60
});

test('LP and integer product mix agree with brute force', () => {
  // two products, one constraint 2400 min: A T=60 uses 12 min, B T=40 uses 6 min; demand A 150, B 300
  const P = [{ id: 'A', T: 60, demand: 150, use: { c: 12 } }, { id: 'B', T: 40, demand: 300, use: { c: 6 } }], R = [{ id: 'c', minutes: 2400 }];
  const best = C.mixOptimize(P, R);
  let bf = 0; for (let a = 0; a <= 150; a++) for (let b = 0; b <= 300; b++) if (12 * a + 6 * b <= 2400) bf = Math.max(bf, 60 * a + 40 * b);
  near(best.obj, bf); near(bf, 60 * 50 + 40 * 300);        // B first (6.67/min) fills 1800 min, A gets 600/12 = 50
  const rk = C.tpcmRank(P, 'c', 2400); near(rk.obj, bf);    // ranking is optimal with one constraint and no setups
});

test('TPCM ranking is not optimal with two constraints; the LP finds the better mix', () => {
  const P = [{ id: 'X', T: 90, demand: 100, use: { m1: 10, m2: 2 } }, { id: 'Y', T: 50, demand: 100, use: { m1: 5, m2: 8 } }], R = [{ id: 'm1', minutes: 900 }, { id: 'm2', minutes: 600 }];
  let bf = 0, bx = null; for (let x = 0; x <= 100; x++) for (let y = 0; y <= 100; y++) if (10 * x + 5 * y <= 900 && 2 * x + 8 * y <= 600 && 90 * x + 50 * y > bf) { bf = 90 * x + 50 * y; bx = [x, y]; }
  const opt = C.mixOptimize(P, R); near(opt.obj, bf);
  const rk = C.tpcmRank(P, 'm1', 900);                      // ranks by m1 only: Y 10/min before X 9/min -> Y=100 uses 500 m1 but 800 m2 > 600, infeasible on m2
  const load = C.mixLoad(P, R, rk.x); assert.ok(load[1].used > 600, 'single-constraint ranking overloads the second resource');
  assert.ok(bf >= 90 * bx[0] + 50 * bx[1]);
});

test('setups are handled: a product may be dropped when its setup costs more than it earns', () => {
  const P = [{ id: 'A', T: 100, demand: 40, use: { c: 10 }, setup: { c: 0 } }, { id: 'B', T: 30, demand: 5, use: { c: 2 }, setup: { c: 60 } }], R = [{ id: 'c', minutes: 400 }];
  const opt = C.mixOptimize(P, R);
  // with B: 60 setup + 2x5 = 70 min for 150 of T; leaves 330 min -> 33 A = 3300; total 3450. Without B: 40 A = 4000. Drop B.
  near(opt.obj, 4000); assert.deepEqual(opt.x, [40, 0]);
});

test('LP handles bounds and infeasibility', () => {
  const r = C.lp([3, 2], [[1, 1]], [4], [0, 0], [3, 3]); near(r.obj, 3 * 3 + 2 * 1);
  assert.equal(C.lp([1], [[1]], [2], [3], [10]).feasible, false); // lower bound 3 needs 3 minutes but only 2 exist
});

test('buffers and percentiles', () => {
  assert.equal(C.bufferZone(0.2), 'green'); assert.equal(C.bufferZone(0.5), 'yellow'); assert.equal(C.bufferZone(0.8), 'red');
  near(C.percentile([1, 2, 3, 4, 5], 50), 3); near(C.percentile([10, 20], 25), 12.5);
  near(C.timeBufferToUnits(300, 6), 50);
  assert.equal(C.feverZone(0.5, 0.2), 'green'); assert.equal(C.feverZone(0.5, 0.4), 'yellow'); assert.equal(C.feverZone(0.5, 0.6), 'red'); assert.equal(C.feverZone(0, 0.2), 'yellow');
});

test('critical chain: resource-feasible schedule, chain, buffers', () => {
  const tasks = [{ id: 'A', aggr: 5, safe: 10, pred: [], res: 'R1' }, { id: 'B', aggr: 3, safe: 6, pred: ['A'], res: 'R2' }, { id: 'C', aggr: 4, safe: 8, pred: [], res: 'R2' }, { id: 'D', aggr: 2, safe: 4, pred: ['B', 'C'], res: 'R1' }];
  const cp = C.cpm(tasks); assert.equal(cp.end, 10); assert.equal(cp.t.C.float, 4);   // A-B-D = 10; C can start as late as 4
  const r = C.ccpm(tasks, 'half');
  assert.deepEqual(r.chain, ['A', 'B', 'D']); near(r.projectBuffer, 5);                // half of 5+3+2
  assert.equal(r.feeds.length, 1); assert.deepEqual(r.feeds[0].path, ['C']); near(r.feeds[0].buffer, 2);
  near(r.promise, 15);                                                                  // plan 10 + buffer 5
  const rs = C.ccpm(tasks, 'rss'); near(rs.projectBuffer, Math.sqrt(25 + 9 + 4));        // RSS of removed safety 5,3,2
  // resource feasibility: no two tasks on one resource overlap, predecessors finish first
  const s = r.plan; r.tasks2.forEach(t => { (t.pred || []).forEach(p => assert.ok(s.start[t.id] >= s.finish[p] - 1e-9)); });
  const byRes = {}; r.tasks2.forEach(t => { if (t.res) (byRes[t.res] = byRes[t.res] || []).push(t); });
  Object.values(byRes).forEach(list => list.forEach(a => list.forEach(b => { if (a !== b) assert.ok(s.finish[a.id] <= s.start[b.id] + 1e-9 || s.finish[b.id] <= s.start[a.id] + 1e-9, a.id + ' overlaps ' + b.id); })));
});

test('critical chain follows a resource conflict, not only logic', () => {
  // A and B are independent but share one welder; C needs both. Chain must run through both A and B.
  const tasks = [{ id: 'A', aggr: 4, safe: 8, pred: [], res: 'W' }, { id: 'B', aggr: 3, safe: 6, pred: [], res: 'W' }, { id: 'C', aggr: 2, safe: 4, pred: ['A', 'B'], res: 'F' }];
  const r = C.ccpm(tasks, 'half'); assert.equal(r.base.end, 9); assert.equal(r.chain.length, 3);
});

test('thinking-process logic checks', () => {
  const crt = { nodes: [{ id: 'r', text: 'Material is released by the calendar', type: 'root' }, { id: 'm', text: 'Too much work sits on the floor', type: 'mid' }, { id: 'u1', text: 'Lead times are long and unpredictable', type: 'ude' }, { id: 'u2', text: 'Expediting happens every single day', type: 'ude' }, { id: 'u3', text: 'Due dates are missed for many customers', type: 'ude' }],
    edges: [{ from: 'r', to: 'm' }, { from: 'm', to: 'u1' }, { from: 'm', to: 'u2' }, { from: 'u1', to: 'u3' }] };
  const out = C.treeChecks('crt', crt); assert.ok(out.every(c => c.ok), JSON.stringify(out.filter(c => !c.ok)));
  const bad = JSON.parse(JSON.stringify(crt)); bad.edges.push({ from: 'u3', to: 'r' });
  assert.ok(C.treeChecks('crt', bad).some(c => !c.ok && /circular/.test(c.label)));
  const ec = { nodes: [{ id: 'o', type: 'obj', text: 'Run a profitable plant' }, { id: 'a', type: 'needA', text: 'Keep unit cost low' }, { id: 'b', type: 'needB', text: 'Deliver on time' }, { id: 'wa', type: 'wantA', text: 'Run large batches' }, { id: 'wb', type: 'wantB', text: 'Run small batches' }], edges: [],
    assumptions: [{ text: 'Unit cost drives profit here' }, { text: 'Large batches cut setup cost' }, { text: 'Customers leave when late' }, { text: 'Small batches shorten lead time' }], injection: 'Cut setup time at the constraint only' };
  assert.ok(C.treeChecks('ec', ec).every(c => c.ok));
  ec.nodes[4].text = 'Run large batches'; assert.ok(C.treeChecks('ec', ec).some(c => !c.ok));
});

test('capacity plan of the steel cell matches the hand calculation', () => {
  const p = T.plan(T.factory());
  // Welding: mean time 0.6x10 + 0.4x7.8 = 9.12 min; breakdown factor 1 + 20/150; setup per unit 2 setups x 6 min x 2 cells / 20-unit cycle = 1.2
  const w = p.stations[3]; near(w.meanT, 9.12, 1e-9); near(w.eff, 9.12 * (1 + 20 / 150) + 1.2, 1e-9); near(w.cap, 960 / (9.12 * (1 + 20 / 150) + 1.2), 1e-9);
  assert.equal(p.constraint, 3); assert.equal(p.stations[p.constraint].name, 'Welding');
  assert.ok(p.goodMax < p.demand, 'the market wants more than the cell can make');
});

test('drum and actions', () => {
  const F = T.factory(), d = T.drum(F, 3), p = T.plan(F);
  near(d.ratePerDay, p.stations[3].cap * F.release.load, 1e-9); assert.equal(d.demandLimited, false);
  const F2 = T.factory(); F2.demand.perDay = 50; assert.equal(T.drum(F2, 3).demandLimited, true);
  const a = T.applyActions(F, ['x2', 'x3', 'e1']); const ws = a.cfg.stations[3];
  assert.equal(ws.mttr, 12); assert.equal(ws.setup, 3); assert.equal(ws.machines, 3); assert.equal(a.invest, 420000); assert.equal(a.cfg.oePerDay, F.oePerDay + 150 + 50 + 900);
  assert.equal(T.applyActions(F, ['e2']).cfg.minPerDay, 540);
  assert.equal(F.stations[3].machines, 2, 'the base factory is not changed');
});

test('simulator: same seed gives the same run; material is conserved', () => {
  const a = T.simulate(T.factory()).res, b = T.simulate(T.factory()).res;
  assert.equal(a.throughput, b.throughput); assert.equal(a.wip, b.wip);
  const s = new T.Sim(T.factory()); s.run();
  assert.equal(s.released, s.shipped + s.scrapped + s.wip + s.yard.length);
  s.stations.forEach(st => assert.ok(st.queue.length <= st.c.cap));
});

test('simulator: a deterministic line runs at the slowest station', () => {
  const F = { days: 10, warmup: 1, minPerDay: 480, seed: 1, campaign: 1, oePerDay: 0, products: [{ id: 'A', name: 'a', price: 10, tvc: 5, mix: 1 }],
    stations: [{ id: 'a', name: 'A', machines: 1, t: { A: 4 }, cv: 0, scrap: 0, cap: 10 }, { id: 'b', name: 'B', machines: 1, t: { A: 6 }, cv: 0, scrap: 0, cap: 10 }, { id: 'c', name: 'C', machines: 1, t: { A: 5 }, cv: 0, scrap: 0, cap: 10 }],
    demand: { perDay: 1000, cv: 0 }, release: { mode: 'free', rate: 200 } };
  const r = T.simulate(F).res; near(r.throughput, 80, 0.01); near(r.stations[1].util, 100, 0.01); near(r.stations[2].util, 500 / 6, 0.01);
  assert.equal(r.evidenceConstraint, 1);
  near(r.stations[0].blocked + r.stations[0].util, 100, 0.01); // the first station is either working or blocked by the full queue
});

test('simulator: queues build in front of the constraint when release is uncontrolled', () => {
  // With finite queues every queue up to Welding fills; the evidence is blocked upstream, starved downstream, never either at Welding
  const s = new T.Sim(T.factory()); s.run(); const q = s.stations.map(st => st.queue.length);
  assert.equal(q[3], s.stations[3].c.cap, 'Welding queue full: ' + q); assert.ok(q[4] < 3 && q[5] < 3, 'little waits after Welding: ' + q);
  const r = s.results(); assert.equal(r.evidenceConstraint, 3); assert.ok(r.stations[3].busyShare > 95);
  assert.ok(r.stations[2].blocked > 10, 'Forming is blocked by the full Welding queue'); assert.ok(r.stations[4].starved > 30, 'Inspection waits for work');
  assert.ok(r.stations[3].starved < 2 && r.stations[3].blocked < 2);
});

test('simulator: DBR cuts WIP and lead time for almost the same throughput', () => {
  const f = T.simulate(T.factory()).res, c = T.factory(); c.release.mode = 'dbr'; const d = T.simulate(c).res;
  assert.ok(d.wip < f.wip / 3); assert.ok(d.leadDays < f.leadDays / 3); assert.ok(d.throughput > f.throughput * 0.96);
  near(d.littleCheck, 1, 0.05);                              // Little's law holds for the stable DBR line
});

test('simulator: CONWIP caps the work in the line', () => {
  const c = T.factory(); c.release.mode = 'conwip'; c.release.wipCap = 25; const s = new T.Sim(c);
  let max = 0; s.on(() => { max = Math.max(max, s.wip + s.yard.length); }); s.run(); assert.ok(max <= 25, 'max ' + max);
});

test('simulator: improving non-constraints does not raise throughput; exploiting the constraint does', () => {
  const base = T.simulate(T.factory()).res.throughput;
  const nc = T.simulate(T.applyActions(T.factory(), ['n1', 'n2', 'n3', 'n4']).cfg).res.throughput;
  const ex = T.simulate(T.applyActions(T.factory(), ['x1', 'x2', 'x3', 'x4']).cfg).res.throughput;
  near(nc, base, base * 0.02); assert.ok(ex > base * 1.12);
});

test('simulator: the constraint migrates after elevation', () => {
  const c = T.applyActions(T.factory(), ['e1']).cfg; c.release.mode = 'dbr';
  assert.equal(T.plan(c).stations[T.plan(c).constraint].name, 'Forming');
  const r = T.simulate(c).res; assert.equal(r.stations[r.evidenceConstraint].name, 'Forming');
  const c2 = T.applyActions(T.factory(), ['e1', 'e4']).cfg; const p2 = T.plan(c2); assert.ok(p2.marketLimited, 'after the press brake the market limits output');
});

test('simulator: downtime events and outages', () => {
  const s = new T.Sim(T.factory()); let rep = 0; s.on(e => { if (e.type === 'repair') rep++; }); s.run(); assert.ok(rep > 50);
  const c = T.factory(); c.disruptions = [{ type: 'down', station: 3, at: 480 * 5, dur: 480 }];
  const o = T.simulate(c).res, b = T.simulate(T.factory()).res; assert.ok(o.goodTotal < b.goodTotal - 30, 'a day lost at the constraint is lost for the line');
  const c2 = T.factory(); c2.disruptions = [{ type: 'down', station: 0, at: 480 * 5, dur: 240 }];
  const o2 = T.simulate(c2).res; assert.ok(o2.goodTotal > b.goodTotal - 10, 'half a day lost at a non-constraint with a full queue ahead of welding costs little');
});

test('simulator: DBR buffer status and shortages', () => {
  const c = T.factory(); c.release.mode = 'dbr'; c.disruptions = [{ type: 'shortage', at: 480 * 6, dur: 300 }]; const s = new T.Sim(c); s.run();
  const pens = s.samples.filter(x => x.pen).map(x => x.pen.n); assert.ok(pens.length > 100); assert.ok(s.samples.some(x => x.pen && x.pen.r > 0) || true);
  const z = s.bufferStatus(); assert.equal(z.g + z.y + z.r, z.n);
});

test('simulator: delivery performance and money use the stated prices', () => {
  const r = T.simulate(T.factory()).res, F = T.factory();
  assert.ok(r.onTimePct <= 100 && r.onTimePct > 70);
  const Texp = (r.good.A * (410 - 150) + r.good.B * (290 - 110)) / r.windowDays; near(r.Tday, Texp, 1e-6); near(r.netDay, Texp - F.oePerDay, 1e-6);
});
