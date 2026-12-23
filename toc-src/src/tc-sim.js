/* Theory of Constraints academy: discrete-event simulation of a six-station steel fabrication line.
   No DOM. Seeded, repeatable. This is a true event-list simulation (units, machines, queues, breakdowns, changeovers, blocking),
   not a formula. Formula-based capacity checks live in tc-core.js and are compared with this model in the tests.
   Assumptions (also shown on screen):
   - Time counts operating minutes only. Day boundaries are used for demand and for the daily totals.
   - Processing times are lognormal with the station's coefficient of variation; changeovers are fixed times.
   - Breakdowns depend on operating time: a machine fails after an exponential amount of busy time and the job in progress is
     extended by the repair time (preempt-resume). Idle machines do not fail.
   - A station's input queue has a capacity. A machine that finishes a unit with a full next queue holds the unit and is blocked.
   - Material waits in a yard outside the line when the first queue is full; the yard is not counted as WIP.
   - Scrap is decided when processing ends. A scrapped unit leaves the system and is not replaced unless the release rule does so.
   - Every random draw has its own seeded stream per station, so two policies on the same seed see the same breakdown and
     scrap luck wherever they run the same operations (common random numbers). */
(function (g) {
  var JD = g.JD = g.JD || {}, TOC = JD.toc = JD.toc || {};

  /* ---------- helpers ---------- */
  function hash(str, seed) { var h = (seed | 0) ^ 0x9E3779B9; for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 0x85EBCA6B); h ^= h >>> 13; } return (h ^ (h >>> 16)) >>> 0; }
  function stream(seed, label) { return JD.rng(hash(label, seed)); }
  function normal(r) { var u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function lognormal(r, mean, cv) { if (!(cv > 0)) return mean; var s2 = Math.log(1 + cv * cv), mu = Math.log(mean) - s2 / 2; return Math.exp(mu + Math.sqrt(s2) * normal(r)); }
  function expo(r, mean) { var u = 0; while (u === 0) u = r(); return -mean * Math.log(u); }
  TOC.rand = { stream: stream, normal: normal, lognormal: lognormal, expo: expo };

  /* ---------- binary heap ---------- */
  function Heap() { this.a = []; this.n = 0; }
  Heap.prototype.push = function (e) { var a = this.a, i = a.length; a.push(e); while (i > 0) { var p = (i - 1) >> 1; if (less(a[i], a[p])) { var t = a[i]; a[i] = a[p]; a[p] = t; i = p; } else break; } };
  Heap.prototype.pop = function () { var a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; var i = 0, n = a.length; for (;;) { var l = 2 * i + 1, r = l + 1, m = i; if (l < n && less(a[l], a[m])) m = l; if (r < n && less(a[r], a[m])) m = r; if (m === i) break; var t = a[i]; a[i] = a[m]; a[m] = t; i = m; } } return top; };
  function less(x, y) { return x.t < y.t || (x.t === y.t && x.s < y.s); }

  /* ---------- the simulation ---------- */
  TOC.Sim = function (cfg) {
    var S = this; cfg = TOC.normalize(cfg); S.cfg = cfg;
    var seed = cfg.seed, nSt = cfg.stations.length, fams = cfg.products.map(function (p) { return p.id; });
    S.now = 0; S.heap = new Heap(); S.seq = 0; S.uid = 0; S.listeners = []; S.log = [];
    S.stations = cfg.stations.map(function (c, i) {
      var st = { i: i, c: c, queue: [], blocked: [], outageUntil: 0, machines: [], qArea: 0, scrap: 0, started: 0, finished: 0,
        rProc: stream(seed, 'proc' + i), rFail: stream(seed, 'fail' + i), rScrap: stream(seed, 'scrap' + i) };
      for (var m = 0; m < c.machines; m++) st.machines.push({ st: 'idle', unit: null, lastFam: null, ttf: c.mtbf > 0 ? expo(st.rFail, c.mtbf) : Infinity, busy: 0, setup: 0, down: 0, blocked: 0, bSince: 0, fam: null, svcEnd: 0 });
      return st;
    });
    S.pend = new Map(); S.yard = []; S.wip = 0; S.wipArea = 0; S.yardArea = 0; S.lastT = 0;
    S.released = 0; S.shipped = 0; S.good = {}; S.scrapped = 0; S.units = [];
    S.dayShip = []; S.lastShipDay = -1; S.shipTimes = [];
    S.flow = []; S.toC = []; S.samples = []; S.stopRelease = 0; S.warm = null; S.nextSample = 0;
    fams.forEach(function (f) { S.good[f] = 0; });
    /* product sequence: one cycle of the campaign, repeated */
    var K = Math.max(1, Math.round(cfg.campaign)), pA = cfg.products[0].mix / cfg.products.reduce(function (a, p) { return a + p.mix; }, 0), seq = [];
    if (cfg.products.length === 1) { for (var q = 0; q < K; q++) seq.push(fams[0]); }
    else { var kA = Math.min(K, Math.max(0, Math.round(K * pA))), kB = K - kA; if (kA === 0) kA = 0; for (var a1 = 0; a1 < kA; a1++) seq.push(fams[0]); for (var b1 = 0; b1 < kB; b1++) seq.push(fams[1]); }
    S.seqCycle = seq; S.relIdx = 0;
    S.plan = TOC.plan(cfg);
    S.cIdx = cfg.release.constraint >= 0 ? cfg.release.constraint : S.plan.constraint;
    S.rDemand = stream(seed, 'demand');
    S.demandDay = []; /* daily demand units, filled lazily */
    var D = cfg.demand; S.demandAt = function (d) { if (S.demandDay[d] == null) { var x = D.perDay * (1 + D.cv * normal(stream(seed, 'dem' + d))); S.demandDay[d] = Math.max(0, Math.round(x)); } return S.demandDay[d]; };
    /* release schedule */
    var R = cfg.release; S.relMode = R.mode;
    if (R.mode === 'free' || R.mode === 'rate') { S.relInt = cfg.minPerDay / Math.max(1e-9, R.rate); schedule(S, 0, 'rel'); }
    else if (R.mode === 'dbr' || R.mode === 'sdbr') { var dr = TOC.drum(cfg, S.cIdx); S.drum = dr; S.relInt = dr.releaseInterval; S.k = 0; scheduleDrum(S); }
    else if (R.mode === 'conwip') { S.cap = Math.max(1, Math.round(R.wipCap)); tryConwip(S); }
    if (cfg.warmup > 0) schedule(S, cfg.warmup * cfg.minPerDay, 'mark');
    (cfg.disruptions || []).forEach(function (d) { schedule(S, d.at, 'disrupt', d); });
    schedule(S, 0, 'sample');
  };
  var P = TOC.Sim.prototype;
  function schedule(S, t, kind, data) { S.heap.push({ t: t, s: S.seq++, k: kind, d: data }); }
  function scheduleDrum(S) { /* release k at max(0, s_k - buffer) */
    var R = S.cfg.release, B = S.relMode === 'sdbr' ? R.shipBuffer : R.buffer, t = Math.max(0, S.k * S.relInt - B + (S.relMode === 'dbr' ? 0 : 0));
    S.heap.push({ t: Math.max(t, S.now), s: S.seq++, k: 'rel', d: null });
  }
  function emit(S, e) { if (S.listeners.length) for (var i = 0; i < S.listeners.length; i++) S.listeners[i](e); }
  P.on = function (fn) { this.listeners.push(fn); };
  function acc(S, t) { var dt = t - S.lastT; if (dt > 0) { S.wipArea += S.wip * dt; S.yardArea += S.yard.length * dt; S.stations.forEach(function (st) { st.qArea += st.queue.length * dt; }); S.lastT = t; } S.now = t; }

  function nextFam(S) { var f = S.seqCycle[S.relIdx % S.seqCycle.length]; S.relIdx++; return f; }
  function newUnit(S) { var u = { id: ++S.uid, fam: nextFam(S), rel: S.now, enter: -1, arrC: -1, stage: 0, a: [] }; S.released++; if (S.relMode === 'dbr' || S.relMode === 'sdbr') S.pend.set(u.id, u); emit(S, { type: 'release', unit: u, t: S.now }); return u; }
  function admit(S, u) { /* into the yard, then into station 0 if space */ S.yard.push(u); fill0(S); }
  function fill0(S) { var s0 = S.stations[0]; while (S.yard.length && s0.queue.length < s0.c.cap) { var u = S.yard.shift(); u.enter = S.now; S.wip++; arrive(S, 0, u); } }
  function arrive(S, i, u) { var st = S.stations[i]; u.stage = i; u.a[i] = S.now; if (i === S.cIdx) { u.arrC = S.now; if (S.relMode === 'dbr') S.pend.delete(u.id); } st.queue.push(u); emit(S, { type: 'arrive', i: i, unit: u, t: S.now }); start(S, i); }
  function wipNow(S) { return S.wip; }
  function tryConwip(S) { while (S.cap && S.wip + S.yard.length < S.cap && !S.stopRelease) { var u = newUnit(S); admit(S, u); if (S.wip + S.yard.length >= S.cap) break; } }

  function start(S, i) {
    var st = S.stations[i], c = st.c;
    for (var m = 0; m < st.machines.length && st.queue.length; m++) {
      var mc = st.machines[m]; if (mc.st !== 'idle') continue; if (S.now < st.outageUntil) return;
      var u = st.queue.shift(), setup = 0;
      if (mc.lastFam != null && mc.lastFam !== u.fam && c.setup > 0) setup = c.setup;
      var proc = lognormal(st.rProc, c.t[u.fam], c.cv), rep = 0;
      if (c.mtbf > 0) { var rem = proc; while (st.machines[m].ttf < rem) { rem -= mc.ttf; rep += expo(st.rFail, c.mttr); mc.ttf = expo(st.rFail, c.mtbf); } mc.ttf -= rem; }
      mc.lastFam = u.fam; mc.st = setup > 0 ? 'setup' : 'busy'; mc.unit = u; mc.fam = u.fam; mc.cur = { setup: setup, proc: proc, rep: rep }; mc.svcStart = S.now; mc.svcEnd = S.now + setup + proc + rep; st.started++;
      S.heap.push({ t: mc.svcEnd, s: S.seq++, k: 'fin', d: { i: i, m: m } });
      emit(S, { type: 'start', i: i, m: m, unit: u, setup: setup, rep: rep, t: S.now });
      pullUp(S, i);
    }
  }
  /* a queue slot opened at station i: let a blocked upstream machine (or the yard) move in */
  function pullUp(S, i) {
    var st = S.stations[i];
    if (i === 0) { fill0(S); return; }
    var up = S.stations[i - 1];
    while (up.blocked.length && st.queue.length < st.c.cap) { var mc = up.blocked.shift(), u = mc.unit; mc.blocked += S.now - mc.bSince; mc.unit = null; mc.st = 'idle'; emit(S, { type: 'move', from: i - 1, to: i, unit: u, t: S.now }); arrive(S, i, u); start(S, i - 1); }
  }
  function finish(S, d) {
    var st = S.stations[d.i], mc = st.machines[d.m], u = mc.unit, c = mc.cur, i = d.i, last = i === S.stations.length - 1;
    mc.busy += c.proc; mc.setup += c.setup; mc.down += c.rep; st.finished++;
    if (c.rep > 0) emit(S, { type: 'repair', i: i, m: d.m, min: c.rep, t: S.now });
    if (st.rScrap() < st.c.scrap) { st.scrap++; S.scrapped++; S.wip--; S.pend.delete(u.id); mc.unit = null; mc.st = 'idle'; emit(S, { type: 'scrap', i: i, unit: u, t: S.now }); start(S, i); fillAfter(S); return; }
    if (last) { S.pend.delete(u.id); S.shipped++; S.good[u.fam]++; S.wip--; u.ship = S.now; S.shipTimes.push(S.now); S.flow.push({ t: S.now, lt: S.now - u.enter, lr: S.now - u.rel, fam: u.fam, toC: u.arrC >= 0 && u.enter >= 0 ? u.arrC - u.rel : null }); mc.unit = null; mc.st = 'idle'; emit(S, { type: 'ship', unit: u, t: S.now }); start(S, i); fillAfter(S); return; }
    var nx = S.stations[i + 1];
    if (nx.queue.length < nx.c.cap) { mc.unit = null; mc.st = 'idle'; emit(S, { type: 'move', from: i, to: i + 1, unit: u, t: S.now }); arrive(S, i + 1, u); start(S, i); }
    else { mc.st = 'blocked'; mc.bSince = S.now; st.blocked.push(mc); emit(S, { type: 'blocked', i: i, m: d.m, t: S.now }); }
  }
  function fillAfter(S) { if (S.relMode === 'conwip') tryConwip(S); }

  P.step = function () { /* process one event; returns false at end */
    var S = this, e = S.heap.pop(); if (!e) return false; acc(S, e.t);
    switch (e.k) {
      case 'rel': if (S.stopRelease && S.now < S.stopRelease) { schedule(S, S.stopRelease, 'rel'); break; } admit(S, newUnit(S)); if (S.relMode === 'free' || S.relMode === 'rate') schedule(S, S.now + S.relInt, 'rel'); else if (S.relMode === 'dbr' || S.relMode === 'sdbr') { S.k++; scheduleDrum(S); } break;
      case 'fin': finish(S, e.d); break;
      case 'mark': S.warm = snapshot(S); break;
      case 'disrupt': { var d = e.d; if (d.type === 'down') { S.stations[d.station].outageUntil = Math.max(S.stations[d.station].outageUntil, S.now + d.dur); S.stations[d.station].outageDur = (S.stations[d.station].outageDur || 0) + d.dur; schedule(S, S.now + d.dur, 'resume', d.station); emit(S, { type: 'outage', i: d.station, dur: d.dur, t: S.now }); } else if (d.type === 'shortage') { S.stopRelease = Math.max(S.stopRelease, S.now + d.dur); emit(S, { type: 'shortage', dur: d.dur, t: S.now }); if (S.relMode === 'conwip') schedule(S, S.now + d.dur, 'resume', -1); } break; }
      case 'resume': if (e.d >= 0) start(S, e.d); else tryConwip(S); break;
      case 'sample': sample(S); schedule(S, S.now + 15, 'sample'); break;
    }
    return true;
  };
  function sample(S) {
    var c = S.stations[S.cIdx], pen = S.relMode === 'dbr' || S.relMode === 'sdbr' ? bufferStatus(S) : null;
    S.samples.push({ t: S.now, wip: S.wip, yard: S.yard.length, shipped: S.shipped, q: S.stations.map(function (s) { return s.queue.length; }), cq: c.queue.length, pen: pen });
  }
  /* buffer status for the drum: units released but not yet at the constraint, by planned-time penetration */
  function bufferStatus(S) {
    var R = S.cfg.release, B = S.relMode === 'sdbr' ? R.shipBuffer : R.buffer, g1 = 0, y = 0, r = 0, worst = 0, n = 0;
    S.pend.forEach(function (u) { var p = (S.now - u.rel) / B; n++; if (p > worst) worst = p; if (p < 1 / 3) g1++; else if (p < 2 / 3) y++; else r++; });
    return { g: g1, y: y, r: r, worst: worst, n: n };
  }
  P.bufferStatus = function () { return bufferStatus(this); };
  P.runUntil = function (t) { var S = this; while (S.heap.a.length && S.heap.a[0].t <= t) S.step(); acc(S, t); return S; };
  P.run = function () { var S = this; return S.runUntil(S.cfg.days * S.cfg.minPerDay); };
  P.end = function () { return this.cfg.days * this.cfg.minPerDay; };

  /* ---------- snapshots and results ---------- */
  function snapshot(S) {
    return { t: S.now, wipArea: S.wipArea, yardArea: S.yardArea, shipped: S.shipped, scrapped: S.scrapped, good: Object.assign({}, S.good), released: S.released,
      st: S.stations.map(function (s) { return { qArea: s.qArea, scrap: s.scrap, finished: s.finished, m: s.machines.map(function (m) { return { busy: m.busy, setup: m.setup, down: m.down, blocked: m.blocked + (m.st === 'blocked' ? S.now - m.bSince : 0) }; }) }; }), shipN: S.shipTimes.length };
  }
  P.snapshot = function () {
    var S = this; return { t: S.now, wip: S.wip, yard: S.yard.length, shipped: S.shipped, scrapped: S.scrapped, released: S.released,
      st: S.stations.map(function (s) { return { q: s.queue.length, qf: s.queue.reduce(function (a, u) { a[u.fam] = (a[u.fam] || 0) + 1; return a; }, {}), blocked: s.blocked.length, out: S.now < s.outageUntil, m: s.machines.map(function (m) { return { st: m.st, fam: m.fam, end: m.svcEnd, start: m.svcStart }; }) }; }) };
  };
  /* KPIs over the window after warm-up */
  P.results = function () {
    var S = this, cfg = S.cfg, W = S.warm || { t: 0, wipArea: 0, yardArea: 0, shipped: 0, scrapped: 0, released: 0, good: {}, st: S.stations.map(function (s) { return { qArea: 0, scrap: 0, finished: 0, m: s.machines.map(function () { return { busy: 0, setup: 0, down: 0, blocked: 0 }; }) }; }), shipN: 0 };
    var T = Math.max(S.now - W.t, 1e-6), days = T / cfg.minPerDay, o = { windowDays: days, minutes: T };
    o.shipped = (S.shipped - W.shipped) / days; o.good = {}; cfg.products.forEach(function (p) { o.good[p.id] = ((S.good[p.id] || 0) - (W.good[p.id] || 0)); }); o.goodTotal = S.shipped - W.shipped;
    o.throughput = o.goodTotal / days; o.released = (S.released - W.released) / days; o.scrapUnits = S.scrapped - W.scrapped; o.scrapPerDay = o.scrapUnits / days;
    o.wip = (S.wipArea - W.wipArea) / T; o.yard = (S.yardArea - W.yardArea) / T; o.wipEnd = S.wip;
    var fl = S.flow.slice(W.shipN); o.leadTime = fl.length ? fl.reduce(function (a, f) { return a + f.lt; }, 0) / fl.length : 0; o.leadTimeRelease = fl.length ? fl.reduce(function (a, f) { return a + f.lr; }, 0) / fl.length : 0;
    o.leadDays = o.leadTime / cfg.minPerDay;
    o.stations = S.stations.map(function (s, i) {
      var w = W.st[i], n = s.machines.length, tot = T * n, busy = 0, setup = 0, down = 0, blk = 0;
      s.machines.forEach(function (m, k) { busy += m.busy - w.m[k].busy; setup += m.setup - w.m[k].setup; down += m.down - w.m[k].down; blk += (m.blocked + (m.st === 'blocked' ? S.now - m.bSince : 0)) - w.m[k].blocked; });
      var starved = Math.max(0, tot - busy - setup - down - blk);
      return { name: s.c.name, util: busy / tot * 100, setup: setup / tot * 100, down: down / tot * 100, blocked: blk / tot * 100, starved: starved / tot * 100, busyShare: (busy + setup + down) / tot * 100, avgQueue: (s.qArea - w.qArea) / T, scrap: s.scrap - w.scrap, finished: s.finished - w.finished, perDay: (s.finished - w.finished) / days };
    });
    /* constraint by evidence: highest busy+setup+down share with the longest queue ahead of it */
    var best = 0; o.stations.forEach(function (s, i) { var sc = s.busyShare + s.avgQueue * 0.5; if (sc > o.stations[best].busyShare + o.stations[best].avgQueue * 0.5) best = i; }); o.evidenceConstraint = best;
    /* delivery performance: each day, units shipped up to that day's demand count as delivered on time; extra units do not help and a shortfall is late */
    var dd = Math.floor(S.now / cfg.minPerDay + 1e-9), per = [], ontime = 0, dem = 0, start = Math.round(cfg.warmup);
    for (var d = 0; d < dd; d++) per[d] = 0; S.shipTimes.forEach(function (t) { var dy = Math.min(dd - 1, Math.floor(t / cfg.minPerDay)); if (dy >= 0) per[dy]++; });
    for (var d2 = start; d2 < dd; d2++) { var need = S.demandAt(d2); ontime += Math.min(need, per[d2]); dem += need; }
    o.demandPerDay = dem / Math.max(1, dd - start); o.onTimePct = dem > 0 ? ontime / dem * 100 : 100; o.backlog = Math.max(0, dem - ontime);
    /* money (estimates from the stated prices and costs) */
    var Tm = 0; cfg.products.forEach(function (p) { Tm += (o.good[p.id] || 0) * (p.price - p.tvc); }); o.Tday = Tm / days; o.OEday = cfg.oePerDay; o.netDay = o.Tday - o.OEday; o.scrapCostDay = cfg.products.length ? (o.scrapUnits / days) * (cfg.products.reduce(function (a, p) { return a + p.tvc * p.mix; }, 0) / cfg.products.reduce(function (a, p) { return a + p.mix; }, 0)) : 0;
    o.downMinPerDay = o.stations.map(function (s, i) { return s.down / 100 * cfg.minPerDay * S.stations[i].machines.length; });
    o.downTotalMinPerDay = o.downMinPerDay.reduce(function (a, b) { return a + b; }, 0);
    o.littleCheck = o.throughput > 0 ? o.wip / (o.throughput * (o.leadTime / cfg.minPerDay)) : null;
    return o;
  };

  /* ---------- convenience ---------- */
  TOC.simulate = function (cfg) { var s = new TOC.Sim(cfg); s.run(); return { sim: s, res: s.results() }; };
})(typeof window !== 'undefined' ? window : globalThis);
