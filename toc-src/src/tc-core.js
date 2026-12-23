/* Theory of Constraints academy: calculation logic. No DOM. Every function is tested in tests/unit.test.js.
   Money figures are illustrative. Formulas follow the definitions taught in the course (see the lessons for the sources). */
(function (g) {
  var JD = g.JD = g.JD || {}, TOC = JD.toc = JD.toc || {}, C = JD.calc = JD.calc || {};
  C.sum = C.sum || function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  C.mean = C.mean || function (a) { return C.sum(a) / a.length; };
  C.sd = C.sd || function (a) { if (a.length < 2) return 0; var m = C.mean(a); return Math.sqrt(C.sum(a.map(function (x) { return (x - m) * (x - m); })) / (a.length - 1)); };
  C.wordCount = function (s) { return String(s || '').trim().split(/\s+/).filter(Boolean).length; };
  C.hasNumber = function (s) { return /\d/.test(String(s || '')); };
  var round = function (x, d) { return C.round(x, d); };

  /* ---------- the illustrative steel fabrication line ---------- */
  TOC.FACTORY = {
    name: 'Illustrative steel fabrication cell',
    note: 'Fictional data written for teaching. It is not a real plant. Times, failure rates, prices and costs are assumptions, and every figure the simulator reports is an estimate from those assumptions.',
    days: 22, warmup: 2, minPerDay: 480, seed: 11, campaign: 20, oePerDay: 14000,
    products: [{ id: 'A', name: 'Structural frame', price: 410, tvc: 150, mix: 60 }, { id: 'B', name: 'Plate assembly', price: 290, tvc: 110, mix: 40 }],
    stations: [
      { id: 'prep', name: 'Material Preparation', machines: 1, t: { A: 3.0, B: 2.6 }, cv: 0.25, mtbf: 240, mttr: 12, scrap: 0.005, setup: 0, cap: 30 },
      { id: 'cut', name: 'Cutting', machines: 1, t: { A: 3.0, B: 2.5 }, cv: 0.25, mtbf: 180, mttr: 15, scrap: 0.010, setup: 5, cap: 30 },
      { id: 'form', name: 'Forming', machines: 1, t: { A: 3.4, B: 2.8 }, cv: 0.25, mtbf: 200, mttr: 18, scrap: 0.015, setup: 10, cap: 30 },
      { id: 'weld', name: 'Welding', machines: 2, t: { A: 10.0, B: 7.8 }, cv: 0.30, mtbf: 150, mttr: 20, scrap: 0.020, setup: 6, cap: 30 },
      { id: 'insp', name: 'Inspection', machines: 1, t: { A: 3.5, B: 3.2 }, cv: 0.20, mtbf: 400, mttr: 8, scrap: 0.010, setup: 0, cap: 30 },
      { id: 'pack', name: 'Packaging', machines: 1, t: { A: 2.8, B: 2.2 }, cv: 0.20, mtbf: 300, mttr: 6, scrap: 0.002, setup: 0, cap: 30 }
    ],
    demand: { perDay: 100, cv: 0 },
    release: { mode: 'free', rate: 120, constraint: -1, buffer: 300, shipBuffer: 480, wipCap: 40, load: 0.95 }
  };
  TOC.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  TOC.factory = function () { return TOC.clone(TOC.FACTORY); };
  TOC.normalize = function (c) {
    c = TOC.clone(c); var F = TOC.FACTORY;
    ['days', 'warmup', 'minPerDay', 'seed', 'campaign', 'oePerDay'].forEach(function (k) { if (c[k] == null) c[k] = F[k]; });
    c.products = c.products || TOC.clone(F.products); c.stations = (c.stations || TOC.clone(F.stations)).map(function (s) { s = TOC.clone(s); if (s.cap == null || s.cap === 0) s.cap = 1e9; if (s.cv == null) s.cv = 0; if (s.mtbf == null) s.mtbf = 0; if (s.mttr == null) s.mttr = 0; if (s.scrap == null) s.scrap = 0; if (s.setup == null) s.setup = 0; if (s.machines == null) s.machines = 1; return s; });
    c.demand = Object.assign({ perDay: 100, cv: 0 }, c.demand || {}); c.release = Object.assign({ mode: 'free', rate: 120, constraint: -1, buffer: 300, shipBuffer: 480, wipCap: 40, load: 0.95 }, c.release || {}); c.disruptions = c.disruptions || [];
    return c;
  };


  /* Other illustrative lines used in lessons and activities. */
  TOC.LINES = {
    factory: function () { return TOC.factory(); },
    /* Level 2: the station with the longest cycle time is not the constraint; frequent press stops make Forming the lowest effective capacity. */
    five: function () { return TOC.normalize({ name: 'Illustrative bracket line', days: 20, warmup: 2, minPerDay: 480, seed: 5, campaign: 1, oePerDay: 9000,
      products: [{ id: 'A', name: 'Bracket', price: 240, tvc: 95, mix: 100 }],
      stations: [{ id: 'saw', kind: 'cut', name: 'Saw', machines: 1, t: { A: 4.0 }, cv: 0.2, mtbf: 300, mttr: 10, scrap: 0.005, setup: 0, cap: 25 },
        { id: 'press', kind: 'form', name: 'Press', machines: 1, t: { A: 4.4 }, cv: 0.3, mtbf: 90, mttr: 30, scrap: 0.01, setup: 0, cap: 25 },
        { id: 'weld', kind: 'weld', name: 'Weld', machines: 2, t: { A: 10.4 }, cv: 0.25, mtbf: 400, mttr: 10, scrap: 0.01, setup: 0, cap: 25 },
        { id: 'grind', kind: 'insp', name: 'Grind and inspect', machines: 1, t: { A: 4.6 }, cv: 0.2, mtbf: 500, mttr: 8, scrap: 0.005, setup: 0, cap: 25 },
        { id: 'pack', kind: 'pack', name: 'Pack', machines: 1, t: { A: 3.0 }, cv: 0.2, mtbf: 600, mttr: 6, scrap: 0, setup: 0, cap: 25 }],
      demand: { perDay: 95, cv: 0 }, release: { mode: 'free', rate: 110 } }); }
  };

  /* ---------- improvement actions (every effect is a stated assumption, not a percentage claim) ---------- */
  TOC.ACTIONS = [
    { id: 'x1', group: 'exploit', title: 'Move the weld fit-up gauge check to Forming', st: 'weld', why: 'Assumes the 0.6 minute fit-up check now done at the weld cell moves to the end of Forming, where it costs 0.15 minute and Forming has spare capacity.', mods: [['weld', 't.A', 'add', -0.6], ['weld', 't.B', 'add', -0.5], ['form', 't.A', 'add', 0.15], ['form', 't.B', 'add', 0.15]], invest: 0, oe: 100 },
    { id: 'x2', group: 'exploit', title: 'Repair kits and spares staged at the weld cells', st: 'weld', why: 'Assumes the most common repairs are prepared for in advance, cutting the average repair from 20 to 12 minutes. Breakdowns are not less frequent.', mods: [['weld', 'mttr', 'set', 12]], invest: 0, oe: 150 },
    { id: 'x3', group: 'exploit', title: 'Pre-staged fixtures and wire for the weld changeover', st: 'weld', why: 'Assumes fixtures, wire and the program are staged during the previous run, so the changeover between structural frames and plate assemblies takes 3 minutes instead of 6.', mods: [['weld', 'setup', 'set', 3]], invest: 0, oe: 50 },
    { id: 'x4', group: 'exploit', title: 'Gauge the weld preparation before it reaches the weld cells', st: 'weld', why: 'Assumes a gauge at Forming exit catches bad weld preparation, so scrap at the weld cells falls from 2.0% to 1.2% (a unit scrapped at the constraint wastes constraint time).', mods: [['weld', 'scrap', 'set', 0.012]], invest: 4000, oe: 60 },
    { id: 'n1', group: 'nonconstraint', title: 'Faster saw blade and feed at Cutting', st: 'cut', why: 'Assumes cutting time falls by 0.3 minute (frames) and 0.25 minute (plates). Cutting already has spare capacity.', mods: [['cut', 't.A', 'add', -0.3], ['cut', 't.B', 'add', -0.25]], invest: 18000, oe: 0 },
    { id: 'n2', group: 'nonconstraint', title: 'Cut scrap at Cutting from 1.0% to 0.4%', st: 'cut', why: 'Assumes better measuring stops most cutting scrap. It saves material but does not change the weld cells\u2019 rate.', mods: [['cut', 'scrap', 'set', 0.004]], invest: 25000, oe: 120 },
    { id: 'n3', group: 'nonconstraint', title: 'Add a second Material Preparation line', st: 'prep', why: 'Doubles preparation capacity. Preparation already has the most spare capacity of any station.', mods: [['prep', 'machines', 'addm', 1]], invest: 160000, oe: 300 },
    { id: 'n4', group: 'nonconstraint', title: 'Add a second inspector at Inspection', st: 'insp', why: 'Doubles inspection capacity. Inspection is not limiting the line.', mods: [['insp', 'machines', 'addm', 1]], invest: 60000, oe: 250 },
    { id: 'e1', group: 'elevate', title: 'Add a third weld cell', st: 'weld', why: 'Adds one weld cell with the same times, failure and changeover behaviour as the other two.', mods: [['weld', 'machines', 'addm', 1]], invest: 420000, oe: 900 },
    { id: 'e2', group: 'elevate', title: 'Add 60 operating minutes a day (extended shift, whole plant)', st: 'weld', why: 'Every station runs 60 minutes longer each day. Overtime premium and utilities are in the operating expense.', mods: [['*', 'minPerDay', 'addday', 60]], invest: 0, oe: 1400 },
    { id: 'e3', group: 'elevate', title: 'Robotic weld fixtures on the weld cells', st: 'weld', why: 'Assumes positioners cut weld time by 1.7 minutes (frames) and 1.3 minutes (plates). The estimate comes from the vendor\u2019s trial on one part and must be checked.', mods: [['weld', 't.A', 'add', -1.7], ['weld', 't.B', 'add', -1.3]], invest: 310000, oe: 250 },
    { id: 'e4', group: 'elevate', title: 'Add a second press brake at Forming', st: 'form', why: 'A second forming machine with the same times and behaviour.', mods: [['form', 'machines', 'addm', 1]], invest: 380000, oe: 500 }
  ];
  TOC.actionById = function (id) { return TOC.ACTIONS.filter(function (a) { return a.id === id; })[0]; };
  TOC.applyActions = function (base, ids) {
    var cfg = TOC.clone(base), inv = 0, oe = 0, applied = [];
    (ids || []).forEach(function (id) {
      var a = TOC.actionById(id); if (!a) return; inv += a.invest; oe += a.oe; applied.push(id);
      a.mods.forEach(function (m) { var st = m[0] === '*' ? null : cfg.stations.filter(function (s) { return s.id === m[0]; })[0]; var f = m[1], k = m[2], v = m[3];
        if (f === 'minPerDay') { cfg.minPerDay += v; return; } if (!st) return;
        if (f.indexOf('t.') === 0) { var fam = f.slice(2); st.t[fam] = Math.round((st.t[fam] + v) * 1000) / 1000; } else if (k === 'addm') st[f] += v; else st[f] = v; });
    });
    cfg.oePerDay = base.oePerDay + oe; return { cfg: cfg, invest: inv, oe: oe, applied: applied };
  };

  /* ---------- deterministic capacity analysis (formula, not simulation) ---------- */
  TOC.plan = function (cfg) {
    cfg = TOC.normalize(cfg); var mixTot = C.sum(cfg.products.map(function (p) { return p.mix; })), K = Math.max(1, Math.round(cfg.campaign)), fr = {};
    if (cfg.products.length === 1) fr[cfg.products[0].id] = 1; else { var kA = Math.min(K, Math.max(0, Math.round(K * cfg.products[0].mix / mixTot))); fr[cfg.products[0].id] = kA / K; fr[cfg.products[1].id] = (K - kA) / K; }
    var both = cfg.products.length > 1 && fr[cfg.products[0].id] > 0 && fr[cfg.products[0].id] < 1, yb = 1, out = [];
    cfg.stations.forEach(function (s, i) {
      var meanT = 0; cfg.products.forEach(function (p) { meanT += (fr[p.id] || 0) * s.t[p.id]; });
      var ff = s.mtbf > 0 ? 1 + s.mttr / s.mtbf : 1, setupPerUnit = both && s.setup > 0 ? 2 * s.setup * s.machines / K : 0, eff = meanT * ff + setupPerUnit, cap = s.machines * cfg.minPerDay / eff;
      out.push({ name: s.name, meanT: meanT, ff: ff, avail: 1 / ff * 100, setupPerUnit: setupPerUnit, eff: eff, cap: cap, yieldBefore: yb, relCap: cap / yb, rawCap: s.machines * cfg.minPerDay / meanT });
      yb *= (1 - s.scrap);
    });
    var ci = 0; out.forEach(function (o, i) { if (o.relCap < out[ci].relCap) ci = i; });
    var maxRel = out[ci].relCap, yAll = yb;
    return { stations: out, constraint: ci, maxRelease: maxRel, goodMax: maxRel * yAll, yieldAll: yAll, fractions: fr, demand: cfg.demand.perDay, marketLimited: cfg.demand.perDay < maxRel * yAll,
      second: (function () { var o = out.map(function (x, i) { return [x.relCap, i]; }).sort(function (a, b) { return a[0] - b[0]; }); return o[1][1]; })() };
  };
  /* The drum: what the constraint can actually do, limited by demand. Returns minutes between units at the constraint and at the gate. */
  TOC.drum = function (cfg, c) {
    cfg = TOC.normalize(cfg); var p = TOC.plan(cfg), capC = p.stations[c].cap, load = Math.max(0.05, cfg.release.load), yUp = p.stations[c].yieldBefore, yDown = 1; for (var j = c; j < cfg.stations.length; j++) yDown *= (1 - cfg.stations[j].scrap);
    var tCap = cfg.minPerDay / capC, tPlan = tCap / load, tDem = cfg.demand.perDay > 0 ? cfg.minPerDay * yDown / cfg.demand.perDay : Infinity, tau = Math.max(tPlan, tDem);
    return { interval: tau, releaseInterval: tau * yUp, ratePerDay: cfg.minPerDay / tau, releasePerDay: cfg.minPerDay / (tau * yUp), demandLimited: tDem > tPlan, capacityPerDay: capC };
  };

  /* ---------- basic flow calculations ---------- */
  C.capacity = function (machines, minutesPerDay, minPerUnit) { return machines * minutesPerDay / minPerUnit; };
  C.utilizationOfDemand = function (demand, capacity) { return demand / capacity * 100; };
  C.littles = function (th, ft) { return th * ft; };                        /* WIP = TH x FT, same time unit */
  C.littlesFlow = function (wip, th) { return wip / th; };                  /* FT = WIP / TH */
  C.littlesTH = function (wip, ft) { return wip / ft; };
  /* Kingman (VUT) approximation for a single-server queue, mean wait in queue: ((ca^2 + cs^2)/2) * (u/(1-u)) * te */
  C.kingman = function (u, ca, cs, te) { return (ca * ca + cs * cs) / 2 * (u / (1 - u)) * te; };
  C.availability = function (mtbf, mttr) { return mtbf / (mtbf + mttr); };
  C.effectiveTime = function (t, mtbf, mttr, setupPerUnit) { return t * (1 + (mtbf > 0 ? mttr / mtbf : 0)) + (setupPerUnit || 0); };
  C.lineCapacity = function (stations) { /* stations: [{machines, minutes, perUnit}] -> {caps, min, index} */ var caps = stations.map(function (s) { return s.machines * s.minutes / s.perUnit; }), mi = 0; caps.forEach(function (c, i) { if (c < caps[mi]) mi = i; }); return { caps: caps, min: caps[mi], index: mi }; };
  C.protectiveCapacity = function (cap, constraintCap) { return (cap / constraintCap - 1) * 100; };   /* percent above the constraint */
  C.deterministicPush = function (stations, release, days, dayMin) { /* tandem line, no variability, infinite queues: WIP and output after days */
    var caps = stations.map(function (s) { return s.machines * dayMin / s.perUnit; }), flow = release, queues = [], out = [];
    caps.forEach(function (cp, i) { var thru = Math.min(flow, cp); queues.push(Math.max(0, (flow - cp) * days)); flow = thru; out.push(thru); });
    return { throughput: flow, queues: queues, wip: C.sum(queues), caps: caps };
  };

  /* ---------- throughput accounting ---------- */
  C.throughput = function (revenue, tvc) { return revenue - tvc; };               /* T = sales revenue - totally variable costs */
  C.netProfit = function (T, OE) { return T - OE; };
  C.roi = function (T, OE, I) { return (T - OE) / I * 100; };                      /* percent */
  C.productivity = function (T, OE) { return T / OE; };
  C.investTurns = function (T, I) { return T / I; };
  C.tpcm = function (price, tvc, minutes) { return (price - tvc) / minutes; };    /* throughput per constraint minute */
  C.payback = function (invest, netPerPeriod) { return netPerPeriod > 0 ? invest / netPerPeriod : Infinity; };
  C.unitCostAllocated = function (matl, laborRate, minutes, overheadRate) { return matl + (laborRate + overheadRate) * minutes / 60; };

  /* ---------- product mix optimization ---------- */
  /* Maximize sum(t_i x_i) subject to sum_i(a_ri x_i) <= cap_r for each resource r, lb_i <= x_i <= ub_i. Simplex with Bland's rule after shifting lower bounds. */
  C.lp = function (c, A, b, lb, ub) {
    var n = c.length, m = A.length, i, j, k; lb = lb || c.map(function () { return 0; }); ub = ub || c.map(function () { return Infinity; });
    var bb = b.slice(); for (i = 0; i < m; i++) for (j = 0; j < n; j++) bb[i] -= A[i][j] * lb[j];
    for (i = 0; i < m; i++) if (bb[i] < -1e-9) return { feasible: false };
    var rows = A.map(function (r) { return r.slice(); }), rhs = bb.slice();
    for (j = 0; j < n; j++) if (isFinite(ub[j])) { var r = c.map(function () { return 0; }); r[j] = 1; if (ub[j] - lb[j] < -1e-9) return { feasible: false }; rows.push(r); rhs.push(ub[j] - lb[j]); }
    var M = rows.length, W = n + M, T = []; for (i = 0; i < M; i++) { var row = new Array(W + 1).fill(0); for (j = 0; j < n; j++) row[j] = rows[i][j]; row[n + i] = 1; row[W] = Math.max(0, rhs[i]); T.push(row); }
    var z = new Array(W + 1).fill(0); for (j = 0; j < n; j++) z[j] = -c[j]; var basis = []; for (i = 0; i < M; i++) basis.push(n + i);
    for (var it = 0; it < 500; it++) {
      var e = -1; for (j = 0; j < W; j++) if (z[j] < -1e-10) { e = j; break; } if (e < 0) break;
      var lv = -1, best = Infinity; for (i = 0; i < M; i++) if (T[i][e] > 1e-10) { var ratio = T[i][W] / T[i][e]; if (ratio < best - 1e-12 || (Math.abs(ratio - best) <= 1e-12 && basis[i] < basis[lv])) { best = ratio; lv = i; } }
      if (lv < 0) return { feasible: true, unbounded: true };
      var pv = T[lv][e]; for (j = 0; j <= W; j++) T[lv][j] /= pv; for (i = 0; i < M; i++) if (i !== lv) { var f = T[i][e]; if (f !== 0) for (j = 0; j <= W; j++) T[i][j] -= f * T[lv][j]; } var fz = z[e]; for (j = 0; j <= W; j++) z[j] -= fz * T[lv][j]; basis[lv] = e;
    }
    var x = lb.slice(); for (i = 0; i < M; i++) if (basis[i] < n) x[basis[i]] += T[i][W];
    var obj = 0; for (j = 0; j < n; j++) obj += c[j] * x[j]; return { feasible: true, x: x, obj: obj };
  };
  /* Integer solution by branch and bound on the LP. */
  C.ilp = function (c, A, b, lb, ub) {
    var n = c.length, best = null; lb = lb || c.map(function () { return 0; }); ub = ub || c.map(function () { return Infinity; });
    (function bb(lo, hi) {
      var r = C.lp(c, A, b, lo, hi); if (!r.feasible || r.unbounded) return; if (best && r.obj <= best.obj + 1e-9) return;
      var f = -1; for (var j = 0; j < n; j++) if (Math.abs(r.x[j] - Math.round(r.x[j])) > 1e-7) { f = j; break; }
      if (f < 0) { best = { x: r.x.map(Math.round), obj: r.obj }; return; }
      var hi2 = hi.slice(); hi2[f] = Math.floor(r.x[f]); bb(lo, hi2); var lo2 = lo.slice(); lo2[f] = Math.ceil(r.x[f]); bb(lo2, hi);
    })(lb, ub);
    if (best) { var o = 0; for (var j = 0; j < n; j++) o += c[j] * best.x[j]; best.obj = o; } return best || { x: null, obj: null };
  };
  /* products: [{id, T (unit throughput), demand, use:{resourceId: minutes}, setup:{resourceId: minutes}}], resources: [{id, minutes}] */
  C.mixOptimize = function (products, resources, o) {
    o = o || {}; var n = products.length, best = null, subsets = 1 << n, hasSetup = products.some(function (p) { return p.setup && Object.keys(p.setup).some(function (k) { return p.setup[k] > 0; }); });
    for (var mask = 0; mask < (hasSetup ? subsets : 1); mask++) {
      var on = hasSetup ? products.map(function (_, i) { return !!(mask & (1 << i)); }) : products.map(function () { return true; }), b = resources.map(function (r) { var s = r.minutes; products.forEach(function (p, i) { if (on[i] && p.setup && p.setup[r.id]) s -= p.setup[r.id]; }); return s; });
      if (b.some(function (v) { return v < 0; })) continue;
      var A = resources.map(function (r) { return products.map(function (p, i) { return on[i] ? (p.use[r.id] || 0) : 0; }); }), cc = products.map(function (p, i) { return on[i] ? p.T : 0; }), ub = products.map(function (p, i) { return on[i] ? p.demand : 0; });
      var s = o.integer === false ? C.lp(cc, A, b, undefined, ub) : C.ilp(cc, A, b, undefined, ub); if (!s || s.x == null) continue; var obj = 0; s.x.forEach(function (x, i) { obj += x * products[i].T; });
      if (!best || obj > best.obj + 1e-9) best = { x: s.x.map(function (v) { return o.integer === false ? v : Math.round(v); }), obj: obj, produced: on };
    }
    return best;
  };
  /* The rule of thumb: rank by throughput per constraint minute, fill demand in rank order. Only valid for one constraint and no setups. */
  C.tpcmRank = function (products, resId, minutes) {
    var rank = products.map(function (p, i) { return { i: i, id: p.id, tpcm: p.T / p.use[resId] }; }).sort(function (a, b) { return b.tpcm - a.tpcm; }), left = minutes, x = products.map(function () { return 0; });
    rank.forEach(function (r) { var p = products[r.i], q = Math.min(p.demand, Math.floor(left / p.use[resId] + 1e-9)); x[r.i] = q; left -= q * p.use[resId]; });
    var obj = 0; x.forEach(function (q, i) { obj += q * products[i].T; }); return { x: x, obj: obj, rank: rank, leftover: left };
  };
  C.mixLoad = function (products, resources, x) { return resources.map(function (r) { var used = 0; products.forEach(function (p, i) { if (x[i] > 0) used += x[i] * (p.use[r.id] || 0) + ((p.setup && p.setup[r.id]) || 0); }); return { id: r.id, used: used, avail: r.minutes, pct: used / r.minutes * 100 }; }); };

  /* ---------- buffers ---------- */
  C.percentile = function (arr, p) { if (!arr.length) return 0; var a = arr.slice().sort(function (x, y) { return x - y; }), k = (a.length - 1) * p / 100, f = Math.floor(k), c = Math.ceil(k); return a[f] + (a[c] - a[f]) * (k - f); };
  C.bufferZone = function (penetration) { return penetration < 1 / 3 ? 'green' : penetration < 2 / 3 ? 'yellow' : 'red'; };   /* thirds are the common convention, see lesson 4.5 */
  C.timeBufferToUnits = function (bufferMin, intervalMin) { return bufferMin / intervalMin; };

  /* ---------- critical chain ---------- */
  /* tasks: [{id, name, aggr, safe, pred:[], res}] ; returns schedule, critical chain, feeding paths and buffers. method: 'rss' | 'half' */
  C.cpm = function (tasks) { /* resource-free forward and backward pass */
    var by = {}; tasks.forEach(function (t) { by[t.id] = t; t.es = null; });
    function es(t) { if (t.es != null) return t.es; var m = 0; (t.pred || []).forEach(function (p) { m = Math.max(m, es(by[p]) + by[p].aggr); }); return (t.es = m); }
    tasks.forEach(es); var end = 0; tasks.forEach(function (t) { end = Math.max(end, t.es + t.aggr); }); var succ = {}; tasks.forEach(function (t) { (t.pred || []).forEach(function (p) { (succ[p] = succ[p] || []).push(t.id); }); });
    function lf(t) { if (t.lf != null) return t.lf; var m = end; (succ[t.id] || []).forEach(function (s) { m = Math.min(m, lf(by[s]) - by[s].aggr); }); return (t.lf = m); }
    tasks.forEach(function (t) { t.lf = null; }); tasks.forEach(lf); var out = {}; tasks.forEach(function (t) { out[t.id] = { es: t.es, ls: t.lf - t.aggr, float: t.lf - t.aggr - t.es }; delete t.es; delete t.lf; }); return { end: end, t: out };
  };
  C.schedule = function (tasks) { /* resource-feasible, serial schedule generation, priority = latest start from the resource-free backward pass */
    var cp = C.cpm(tasks.map(function (t) { return { id: t.id, aggr: t.aggr, pred: t.pred }; })), by = {}; tasks.forEach(function (t) { by[t.id] = t; });
    var done = {}, st = {}, ft = {}, resFree = {}, order = [], left = tasks.slice();
    while (left.length) {
      var ready = left.filter(function (t) { return (t.pred || []).every(function (p) { return done[p]; }); });
      ready.sort(function (a, b) { return cp.t[a.id].ls - cp.t[b.id].ls || (a.id < b.id ? -1 : 1); });
      var t = ready[0], s = 0; (t.pred || []).forEach(function (p) { s = Math.max(s, ft[p]); }); if (t.res) s = Math.max(s, resFree[t.res] || 0);
      st[t.id] = s; ft[t.id] = s + t.aggr; if (t.res) resFree[t.res] = ft[t.id]; done[t.id] = 1; order.push(t.id); left.splice(left.indexOf(t), 1);
    }
    var end = 0; tasks.forEach(function (t) { end = Math.max(end, ft[t.id]); }); return { start: st, finish: ft, end: end, order: order };
  };
  C.criticalChain = function (tasks, sch) { /* trace back the tasks that set each start, through logic or a shared resource */
    var by = {}; tasks.forEach(function (t) { by[t.id] = t; }); var last = null; tasks.forEach(function (t) { if (last == null || sch.finish[t.id] > sch.finish[last] + 1e-9) last = t.id; });
    var chain = [], cur = last; while (cur != null) { chain.unshift(cur); var t = by[cur], s = sch.start[cur], nxt = null; if (s <= 1e-9) break;
      (t.pred || []).forEach(function (p) { if (Math.abs(sch.finish[p] - s) < 1e-9 && nxt == null) nxt = p; });
      if (nxt == null && t.res) tasks.forEach(function (o) { if (o.id !== cur && o.res === t.res && Math.abs(sch.finish[o.id] - s) < 1e-9 && nxt == null) nxt = o.id; });
      cur = nxt; } return chain;
  };
  C.bufferSize = function (items, method) { /* items: [{aggr, safe}] */
    if (method === 'half') return 0.5 * C.sum(items.map(function (t) { return t.aggr; }));
    return Math.sqrt(C.sum(items.map(function (t) { var d = Math.max(0, t.safe - t.aggr); return d * d; })));
  };
  C.ccpm = function (tasks, method) {
    method = method || 'rss'; var base = C.schedule(tasks), chain = C.criticalChain(tasks, base), onChain = {}; chain.forEach(function (id) { onChain[id] = 1; });
    var by = {}; tasks.forEach(function (t) { by[t.id] = t; });
    /* feeding paths: for each chain task, each non-chain predecessor starts a path traced back through non-chain tasks */
    var feeds = [];
    chain.forEach(function (cid) { (by[cid].pred || []).forEach(function (p) { if (onChain[p]) return; var path = [], cur = p; while (cur != null && !onChain[cur]) { path.unshift(cur); var t = by[cur], nxt = null, bestF = -1; (t.pred || []).forEach(function (q) { if (!onChain[q] && base.finish[q] > bestF) { bestF = base.finish[q]; nxt = q; } }); cur = nxt; }
      feeds.push({ into: cid, path: path, buffer: C.bufferSize(path.map(function (id) { return by[id]; }), method) }); }); });
    var chainItems = chain.map(function (id) { return by[id]; }), pb = C.bufferSize(chainItems, method), chainLen = C.sum(chainItems.map(function (t) { return t.aggr; }));
    /* second pass: insert feeding buffers as waiting time before the chain task */
    var t2 = tasks.map(function (t) { return Object.assign({}, t, { pred: (t.pred || []).slice() }); }), fb = [];
    feeds.forEach(function (f, i) { var id = 'FB' + (i + 1), tt = t2.filter(function (x) { return x.id === f.into; })[0], last = f.path[f.path.length - 1]; t2.push({ id: id, name: 'Feeding buffer', aggr: f.buffer, safe: f.buffer, pred: [last], res: null, isBuffer: true }); tt.pred = tt.pred.filter(function (q) { return q !== last; }).concat([id]); fb.push(id); });
    var final = C.schedule(t2), chain2 = C.criticalChain(t2, final), end = final.end;
    return { method: method, base: base, chain: chain, feeds: feeds, projectBuffer: pb, chainLength: chainLen, plan: final, chain2: chain2, tasks2: t2, promise: end + pb, planEnd: end,
      sumSafe: C.sum(tasks.map(function (t) { return t.safe; })) };
  };
  /* Zone rule used in the course: both lines are inputs. Green: consumption <= g(comp); yellow: <= y(comp); otherwise red. */
  C.feverZone = function (comp, cons, o) { o = o || { g0: 0.15, g1: 0.35, y0: 0.35, y1: 0.70 }; var g = o.g0 + (o.g1 - o.g0) * comp, y = o.y0 + (o.y1 - o.y0) * comp; return cons <= g ? 'green' : cons <= y ? 'yellow' : 'red'; };

  /* ---------- logic checks for thinking-process diagrams ---------- */
  /* graph: {nodes:[{id,text,type}], edges:[{from,to,andGroup?}]} */
  C.treeChecks = function (kind, g) {
    var n = g.nodes || [], e = g.edges || [], ids = {}; n.forEach(function (x) { ids[x.id] = x; }); var out = [];
    function chk(label, ok, detail) { out.push({ label: label, ok: !!ok, detail: detail || '' }); }
    var inc = {}, outc = {}; n.forEach(function (x) { inc[x.id] = 0; outc[x.id] = 0; }); e.forEach(function (x) { if (ids[x.from] && ids[x.to]) { outc[x.from]++; inc[x.to]++; } });
    chk('Every box has a sentence of at least 3 words', n.length > 0 && n.every(function (x) { return C.wordCount(x.text) >= 3; }));
    if (kind !== 'ec') chk('Every box is connected to the diagram', n.length > 1 && n.every(function (x) { return inc[x.id] + outc[x.id] > 0; }));
    /* cycles */
    var state = {}, cyc = false; function dfs(id) { if (state[id] === 1) { cyc = true; return; } if (state[id] === 2) return; state[id] = 1; e.forEach(function (x) { if (x.from === id && ids[x.to]) dfs(x.to); }); state[id] = 2; } if (kind !== 'ec') n.forEach(function (x) { dfs(x.id); });
    if (kind === 'crt' || kind === 'frt' || kind === 'tt') chk('No circular cause and effect (a loop needs a separate analysis)', !cyc);
    function ofType(t) { return n.filter(function (x) { return x.type === t; }); }
    if (kind === 'crt') { var ude = ofType('ude'), root = ofType('root'); chk('At least three undesirable effects (UDEs) are marked', ude.length >= 3); chk('At least one root cause is marked, with nothing causing it inside the diagram', root.length >= 1 && root.every(function (x) { return inc[x.id] === 0; })); chk('Each UDE is reached from a root cause', ude.every(function (u) { return reach(root, u.id); }), 'Follow the arrows from a root cause to each UDE.'); chk('The diagram has two or more levels of cause between root and UDE', maxDepth(root) >= 2);
      chk('Each box with two or more causes is an AND or an OR (stated)', true); }
    if (kind === 'frt') { var inj = ofType('injection'), de = ofType('de'); chk('At least one injection (a change you would make) is marked', inj.length >= 1); chk('At least two desired effects are marked', de.length >= 2); chk('Each desired effect follows from an injection', de.every(function (d) { return reach(inj, d.id); })); chk('At least one negative branch is written down', ofType('nbr').length >= 1); }
    if (kind === 'prt') { var obs = ofType('obstacle'), io = ofType('io'), go = ofType('goal'); chk('One objective (goal) is stated', go.length === 1); chk('At least two obstacles are listed', obs.length >= 2); chk('Each obstacle has an intermediate objective that overcomes it', obs.every(function (o) { return e.some(function (x) { return x.from === o.id && ids[x.to] && ids[x.to].type === 'io'; }) || e.some(function (x) { return x.to === o.id && ids[x.from] && ids[x.from].type === 'io'; }); })); chk('The intermediate objectives all lead to the goal', io.every(function (i) { return reach([i], go[0] && go[0].id); }) && io.length > 0); }
    if (kind === 'tt') { var act = ofType('action'), eff = ofType('effect'); chk('At least two actions are in sequence', act.length >= 2); chk('Each action has an expected effect', act.every(function (a) { return outc[a.id] > 0; })); chk('At least one effect is a desired result', ofType('de').length + eff.length >= 1); }
    if (kind === 'ec') { var need = ['obj', 'needA', 'needB', 'wantA', 'wantB'], miss = need.filter(function (k) { return !n.some(function (x) { return x.type === k && C.wordCount(x.text) >= 2; }); }); chk('All five boxes are filled in (objective, two needs, two wants)', miss.length === 0, miss.length ? 'Missing: ' + miss.join(', ') : ''); chk('The two wants are different actions', (function () { var a = n.filter(function (x) { return x.type === 'wantA'; })[0], b = n.filter(function (x) { return x.type === 'wantB'; })[0]; return a && b && a.text.trim().toLowerCase() !== b.text.trim().toLowerCase(); })()); chk('At least one assumption is written on each of the four arrows', (g.assumptions || []).filter(function (a) { return C.wordCount(a.text) >= 3; }).length >= 4, 'Each arrow hides a "because"; write it down.'); chk('An injection (a way to break the conflict) is written', (g.injection || '').trim().split(/\s+/).filter(Boolean).length >= 4); }
    function reach(from, target) { if (!target) return false; var seen = {}, stack = from.map(function (x) { return x.id; }); while (stack.length) { var c = stack.pop(); if (c === target) return true; if (seen[c]) continue; seen[c] = 1; e.forEach(function (x) { if (x.from === c) stack.push(x.to); }); } return false; }
    function maxDepth(from) { var best = 0; (function walk(id, d, seen) { best = Math.max(best, d); e.forEach(function (x) { if (x.from === id && !seen[x.to]) { var s2 = Object.assign({}, seen); s2[x.to] = 1; walk(x.to, d + 1, s2); } }); })(from[0] ? from[0].id : null, 0, {}); from.forEach(function (r) { (function walk(id, d, seen) { best = Math.max(best, d); e.forEach(function (x) { if (x.from === id && !seen[x.to]) { var s2 = Object.assign({}, seen); s2[x.to] = 1; walk(x.to, d + 1, s2); } }); })(r.id, 0, {}); }); return best; }
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
