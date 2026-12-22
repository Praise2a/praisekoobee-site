/* Capstone model answer and scoring. Pure logic, no DOM. Weights: calculations 25, constraint compliance 20, balancing solution 25,
   performance evaluation 15, engineering justification 15. Pass mark 80. */
(function (g) {
  var LB = g.LB = g.LB || {};
  var E = LB.engine, M = LB.methods, D = LB.data, K = LB.capstone = {};
  var d = D.capstone;
  K.WEIGHTS = { calc: 25, constraints: 20, solution: 25, performance: 15, justification: 15 };
  K.PASS = 80;
  K.baseline = function () {
    var m = E.metrics(d.tasks, d.start, d.stations, d.cycle), takt = E.takt(d.avail, d.demand);
    return { takt: takt, twc: m.totalWork, nmin: E.nMin(m.totalWork, takt), bottleneck: m.bottleneckStations[0], eff: m.efficiency, idle: m.totalIdle, throughput: d.avail / m.maxLoad, metrics: m };
  };
  K.model = function () {
    var res = M.rpw(d.tasks, d.cycle), m = E.metrics(d.tasks, res.assignment, res.nStations, d.cycle);
    return { result: res, metrics: m, stations: res.nStations, eff: m.efficiency, idle: m.totalIdle, throughput: d.avail / m.maxLoad, effAtTakt: m.efficiencyAtTarget };
  };
  function numScore(x, target, tol) {
    var v = parseFloat(x); if (!isFinite(v)) return 0; var err = Math.abs(v - target), t = Math.max(tol, Math.abs(target) * 0.005);
    if (err <= t) return 1; if (err <= Math.max(Math.abs(target) * 0.05, tol * 5)) return 0.5; return 0;
  }
  K.numScore = numScore;
  /* sub: {calc:{takt,twc,nmin,bn,eff,idle,thr}, assign:{}, stations:n, perf:{eff,idle,thr}, risks:[indexes], text:''} */
  K.score = function (sub) {
    var b = K.baseline(), out = { parts: {}, notes: {} };
    var c = sub.calc || {}, items = [numScore(c.takt, b.takt, 0.01), numScore(c.twc, b.twc, 0.01), numScore(c.nmin, b.nmin, 0), (String(c.bn).trim() === String(b.bottleneck) ? 1 : 0), numScore(c.eff, b.eff, 0.1), numScore(c.idle, b.idle, 0.05), numScore(c.thr, b.throughput, 0.1)];
    out.parts.calc = items.reduce(function (a, x) { return a + x; }, 0) / items.length;
    var v = E.validate(d.tasks, sub.assign || {}, Math.max(sub.stations || 1, 1), d.cycle), types = {};
    var viol = v.errors.length; out.parts.constraints = Math.max(0, 1 - 0.2 * viol); out.notes.violations = v.errors.map(function (e) { return e.msg; });
    var used = {}; d.tasks.forEach(function (t) { var s = (sub.assign || {})[t.id]; if (typeof s === 'number') used[s] = 1; }); var nUsed = Object.keys(used).length;
    var loads = v.loads, over = loads.filter(function (l) { return l > d.cycle + 1e-9; }).length, withWork = loads.filter(function (l) { return l > 0; }).length;
    if (viol) out.parts.solution = 0;
    else if (over === 0 && nUsed <= d.operators) out.parts.solution = 1;
    else if (over === 0) out.parts.solution = 0.7;
    else out.parts.solution = 0.4 * (withWork - over) / Math.max(withWork, 1);
    out.notes.used = nUsed; out.notes.over = over;
    var m = E.metrics(d.tasks, sub.assign || {}, Math.max(sub.stations || 1, 1), d.cycle), p = sub.perf || {};
    var pitems = [numScore(p.eff, m.efficiency, 0.1), numScore(p.idle, m.totalIdle, 0.05), numScore(p.thr, m.maxLoad > 0 ? d.avail / m.maxLoad : NaN, 0.1)];
    out.parts.performance = viol ? pitems.reduce(function (a, x) { return a + x; }, 0) / 3 * 0.5 : pitems.reduce(function (a, x) { return a + x; }, 0) / 3;   /* an infeasible layout earns at most half credit for describing it correctly */
    var good = 0, nGood = 0, bad = 0; d.risks.forEach(function (rk, i) { if (rk.ok) nGood++; });
    (sub.risks || []).forEach(function (i) { if (d.risks[i] && d.risks[i].ok) good++; else bad++; });
    var cl = Math.max(0, (good - bad) / nGood), words = String(sub.text || '').trim().split(/\s+/).filter(Boolean).length;
    out.parts.justification = 0.7 * cl + 0.3 * (words >= 40 ? 1 : words >= 15 ? 0.5 : 0);
    out.notes.words = words;
    var total = 0; Object.keys(K.WEIGHTS).forEach(function (k) { total += out.parts[k] * K.WEIGHTS[k]; });
    out.total = total; out.passed = total >= K.PASS - 1e-9; out.metrics = m; out.baseline = b;
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
