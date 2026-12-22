/* Line balancing methods. Station-oriented procedures plus an exact solver for small problems.
   Heuristics return feasible assignments and make no claim of optimality. */
(function (g) {
  var LB = g.LB = g.LB || {};
  var E = LB.engine, M = LB.methods = {};

  M.NAMES = {
    lcr: 'Largest Candidate Rule',
    rpw: 'Ranked Positional Weight',
    kw: 'Kilbridge and Wester (column method)',
    spt: 'Shortest time first (scheduling rule)',
    lpt: 'Longest time first (scheduling rule)',
    trial: 'Trial and error (seeded random search)',
    optimal: 'Exact solver (minimum stations)'
  };
  /* Which entries are established assembly-line balancing procedures, and which are borrowed from scheduling. */
  M.KIND = { lcr: 'established', rpw: 'established', kw: 'established', spt: 'scheduling-derived', lpt: 'scheduling-derived', trial: 'search', optimal: 'exact' };

  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  M.rng = mulberry32;

  function cmpKeys(a, b) {
    for (var i = 0; i < a.length; i++) { if (a[i] < b[i]) return -1; if (a[i] > b[i]) return 1; }
    return 0;
  }

  /* keyFn(task, ctx) returns an array; smallest array wins. Ties fall through the array, last element is the id. */
  function build(tasks, cycle, keyFn, label, describe) {
    var idx = E.indexTasks(tasks), n = tasks.length;
    var chk = E.validate(tasks, (function () { var a = {}; tasks.forEach(function (t) { a[t.id] = 1; }); return a; })(), 1, 0);
    var hard = chk.errors.filter(function (e) { return ['precedence','station-sequence','equipment','exclusion'].indexOf(e.type) < 0; });
    if (hard.length) return { ok: false, error: hard[0].msg, errors: hard };
    var tooBig = tasks.filter(function (t) { return t.time > cycle + 1e-9; });
    if (tooBig.length) return { ok: false, error: 'Task ' + tooBig[0].id + ' (' + tooBig[0].time + ' min) is longer than the cycle time (' + cycle + ' min). Raise the cycle time, split the task, or use parallel stations.' };
    var ctx = { weights: E.positionalWeights(tasks), columns: E.columns(tasks), idx: idx };
    var done = {}, assignment = {}, stations = [], trace = [], count = 0;
    var guard = 0;
    while (count < n && guard++ < n + 12) {
      var st = { n: stations.length + 1, tasks: [], load: 0 };
      var remaining = cycle;
      for (;;) {
        var elig = tasks.filter(function (t) {
          return !done[t.id] && (t.pred || []).every(function (p) { return done[p]; });
        });
        var fit = elig.filter(function (t) {
          if (t.time > remaining + 1e-9) return false;
          if (t.allowed && t.allowed.length && t.allowed.indexOf(st.n) < 0) return false;
          return !(t.exclude || []).some(function (o) { return st.tasks.indexOf(o) >= 0; }) && !st.tasks.some(function (o) { return (idx[o].exclude || []).indexOf(t.id) >= 0; });
        });
        if (!fit.length) {
          if (st.tasks.length) trace.push({ station: st.n, closed: true, remaining: E.round(remaining, 4), eligible: elig.map(function (t) { return t.id; }), text: 'Station ' + st.n + ' closes with ' + E.round(remaining, 2) + ' min unused' + (elig.length ? ': no eligible task fits (' + elig.map(function (t) { return t.id + ' needs ' + t.time; }).join(', ') + ').' : ': no task is eligible yet.') });
          break;
        }
        fit.sort(function (a, b) { return cmpKeys(keyFn(a, ctx), keyFn(b, ctx)); });
        var pick = fit[0];
        trace.push({ station: st.n, task: pick.id, remaining: E.round(remaining, 4), eligible: elig.map(function (t) { return t.id; }), fit: fit.map(function (t) { return t.id; }), text: 'Station ' + st.n + ': ' + pick.id + ' chosen. ' + describe(pick, fit, ctx) });
        done[pick.id] = true; count++; assignment[pick.id] = st.n; st.tasks.push(pick.id); st.load += pick.time; remaining -= pick.time;
        if (count === n) { trace.push({ station: st.n, closed: true, remaining: E.round(remaining, 4), text: 'All tasks assigned. Station ' + st.n + ' is the last station.' }); break; }
      }
      stations.push(st);
    }
    if (count < n) return { ok: false, error: 'No feasible station exists for ' + tasks.filter(function (t) { return !done[t.id]; }).map(function (t) { return t.id; }).join(', ') + ' under the equipment or exclusion restrictions.' };
    return { ok: true, method: label, assignment: assignment, stations: stations, nStations: stations.length, trace: trace, optimal: false };
  }

  var byTimeDesc = function (t) { return [-t.time, t.id]; };
  M.lcr = function (tasks, cycle) {
    return build(tasks, cycle, byTimeDesc, 'lcr', function (p, fit) { return fit.length > 1 ? 'Largest time (' + p.time + ' min) among the eligible tasks that fit: ' + fit.map(function (t) { return t.id + '=' + t.time; }).join(', ') + '.' : 'It is the only eligible task that fits (' + p.time + ' min).'; });
  };
  M.rpw = function (tasks, cycle) {
    return build(tasks, cycle, function (t, c) { return [-c.weights[t.id], -t.time, t.id]; }, 'rpw', function (p, fit, c) { return fit.length > 1 ? 'Highest positional weight (' + c.weights[p.id] + ') among the eligible tasks that fit: ' + fit.map(function (t) { return t.id + '=' + c.weights[t.id]; }).join(', ') + '.' : 'It is the only eligible task that fits (weight ' + c.weights[p.id] + ').'; });
  };
  M.kw = function (tasks, cycle) {
    return build(tasks, cycle, function (t, c) { return [c.columns[t.id], -t.time, t.id]; }, 'kw', function (p, fit, c) { return 'Earliest precedence column (' + c.columns[p.id] + '), then longest time, among: ' + fit.map(function (t) { return t.id + '(col ' + c.columns[t.id] + ', ' + t.time + ')'; }).join(', ') + '.'; });
  };
  M.spt = function (tasks, cycle) {
    return build(tasks, cycle, function (t) { return [t.time, t.id]; }, 'spt', function (p, fit) { return 'Shortest time (' + p.time + ' min) among the eligible tasks that fit. This is a scheduling rule, not an established assembly-line balancing method.'; });
  };
  M.lpt = function (tasks, cycle) {
    return build(tasks, cycle, byTimeDesc, 'lpt', function (p) { return 'Longest time (' + p.time + ' min) among the eligible tasks that fit. Same selection logic as the Largest Candidate Rule.'; });
  };
  /* Seeded random priority, repeated; keeps the best by (stations, smoothness). Not guaranteed optimal. */
  M.trial = function (tasks, cycle, opts) {
    opts = opts || {}; var iters = opts.iterations || 200, rand = mulberry32(opts.seed == null ? 1 : opts.seed), best = null;
    for (var k = 0; k < iters; k++) {
      var pr = {}; tasks.forEach(function (t) { pr[t.id] = rand(); });
      var r = build(tasks, cycle, function (t) { return [pr[t.id], t.id]; }, 'trial', function () { return 'Random priority draw ' + (k + 1) + '.'; });
      if (!r.ok) return r;
      var loads = r.stations.map(function (s) { return s.load; });
      r.sm = E.smoothness(loads);
      if (!best || r.nStations < best.nStations || (r.nStations === best.nStations && r.sm < best.sm - 1e-9)) best = r;
    }
    best.trace = [{ text: 'Best of ' + iters + ' random feasible assignments (seed ' + (opts.seed == null ? 1 : opts.seed) + '): fewest stations, then lowest smoothness index. Random search proves nothing about optimality.' }].concat(best.trace);
    return best;
  };

  /* Exact minimum number of stations (SALBP-1, straight line, fixed cycle time) by dynamic programming over
     precedence-closed task subsets. State per subset: (stations used, load in the open station); fewer stations
     dominates, then lower open load. This dominance is exact, so the result is a proven minimum. Limit 22 tasks. */
  M.optimal = function (tasks, cycle) {
    var n = tasks.length;
    if (tasks.some(function (t) { return (t.allowed && t.allowed.length) || (t.exclude && t.exclude.length); })) return { ok: false, error: 'The exact solver here covers precedence and cycle time only. This problem has equipment or exclusion restrictions, so only heuristic results are available.' };
    if (n > 22) return { ok: false, error: 'The exact solver is limited to 22 tasks in this browser (this problem has ' + n + ').' };
    var tooBig = tasks.filter(function (t) { return t.time > cycle + 1e-9; });
    if (tooBig.length) return { ok: false, error: 'Task ' + tooBig[0].id + ' is longer than the cycle time.' };
    var topo = E.topoOrder(tasks); if (topo.cycle.length) return { ok: false, error: 'Circular dependency among: ' + topo.cycle.join(', ') };
    var ids = tasks.map(function (t) { return t.id; }), pos = {}; ids.forEach(function (id, i) { pos[id] = i; });
    var predMask = tasks.map(function (t) { var m = 0; (t.pred || []).forEach(function (p) { if (pos[p] != null) m |= (1 << pos[p]); }); return m; });
    var size = 1 << n, K = new Int32Array(size).fill(1e9), L = new Float64Array(size), par = new Int32Array(size).fill(-1), newSt = new Uint8Array(size);
    K[0] = 1; L[0] = 0;
    for (var mask = 0; mask < size; mask++) {
      if (K[mask] >= 1e9) continue;
      for (var j = 0; j < n; j++) {
        if (mask & (1 << j)) continue;
        if ((predMask[j] & mask) !== predMask[j]) continue;
        var nm = mask | (1 << j), k = K[mask], l = L[mask] + tasks[j].time, opened = 0;
        if (l > cycle + 1e-9) { k++; l = tasks[j].time; opened = 1; }
        if (k < K[nm] || (k === K[nm] && l < L[nm] - 1e-12)) { K[nm] = k; L[nm] = l; newSt[nm] = opened; par[nm] = j; }
      }
    }
    var full = size - 1, nS = K[full], seq = [], m = full;
    while (m) { var j2 = par[m]; seq.push({ j: j2, opened: newSt[m] }); m = m & ~(1 << j2); }
    seq.reverse();
    var assignment = {}, stations = [], cur = null;
    seq.forEach(function (s, i) {
      if (i === 0 || s.opened) { cur = { n: stations.length + 1, tasks: [], load: 0 }; stations.push(cur); }
      var t = tasks[s.j]; cur.tasks.push(t.id); cur.load += t.time; assignment[t.id] = cur.n;
    });
    return { ok: true, method: 'optimal', assignment: assignment, stations: stations, nStations: nS, optimal: true,
      trace: [{ text: 'Exact search over all precedence-feasible task subsets. No assignment with fewer than ' + nS + ' station(s) exists at this cycle time (proven).' }] };
  };

  /* U-line heuristic: a task becomes eligible when all its predecessors OR all its successors are assigned.
     Longest-time-first within eligible. Returns the stations in the order they are filled. */
  M.uline = function (tasks, cycle) {
    var idx = E.indexTasks(tasks), succ = E.successors(tasks), done = {}, stations = [], assignment = {}, count = 0, n = tasks.length;
    var tooBig = tasks.filter(function (t) { return t.time > cycle + 1e-9; });
    if (tooBig.length) return { ok: false, error: 'Task ' + tooBig[0].id + ' is longer than the cycle time.' };
    var topo = E.topoOrder(tasks); if (topo.cycle.length) return { ok: false, error: 'Circular dependency among: ' + topo.cycle.join(', ') };
    while (count < n) {
      var st = { n: stations.length + 1, tasks: [], load: 0 }, rem = cycle;
      for (;;) {
        var fit = tasks.filter(function (t) {
          if (done[t.id] || t.time > rem + 1e-9) return false;
          var pOk = (t.pred || []).every(function (p) { return done[p]; });
          var sOk = succ[t.id].every(function (s) { return done[s]; });
          return pOk || sOk;
        });
        if (!fit.length) break;
        fit.sort(function (a, b) { return cmpKeys(byTimeDesc(a), byTimeDesc(b)); });
        var p = fit[0]; done[p.id] = true; count++; assignment[p.id] = st.n; st.tasks.push(p.id); st.load += p.time; rem -= p.time;
        if (count === n) break;
      }
      stations.push(st);
    }
    return { ok: true, method: 'uline', assignment: assignment, stations: stations, nStations: stations.length, optimal: false };
  };

  /* Check U-line feasibility of an assignment: each task must have all preds in stations <= its own
     from the entry side, or all successors, never mixed past. Simplified rule used by the lesson: valid when,
     for every task, either every predecessor or every successor is assigned to the same or an earlier-filled station. */

  /* Baseline: tasks taken in list order (each task listed after its predecessors), first-fit into the open station.
     Used only as a "before" layout in the case studies. */
  M.byOrder = function (tasks, cycle) {
    var r = build(tasks, cycle, function (t) { return [tasks.indexOf(t)]; }, 'order', function (p) { return 'Next task in the drawing order.'; });
    return r;
  };

  M.run = function (key, tasks, cycle, opts) {
    if (!M[key] || key === 'run') return { ok: false, error: 'Unknown method ' + key };
    return M[key](tasks, cycle, opts);
  };
})(typeof window !== 'undefined' ? window : globalThis);
