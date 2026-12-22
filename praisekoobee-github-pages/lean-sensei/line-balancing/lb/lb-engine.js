/* Line balancing calculation engine. Pure functions, no DOM. Used by the lessons, calculators,
   simulator, assessments and the automated tests. Times are in minutes unless stated. */
(function (g) {
  var LB = g.LB = g.LB || {};
  var E = LB.engine = {};

  function num(x) { return (typeof x === 'number' && isFinite(x)) ? x : NaN; }
  E.round = function (x, d) { if (!isFinite(x)) return x; var m = Math.pow(10, d == null ? 2 : d); return Math.round((x + Number.EPSILON) * m) / m; };

  /* Validation helper: returns {ok, value, error}. Used by every calculator. */
  E.checkPositive = function (v, name, opts) {
    opts = opts || {};
    var x = typeof v === 'string' ? parseFloat(v) : v;
    if (v === '' || v == null || !isFinite(x)) return { ok: false, error: name + ' must be a number.' };
    if (x < 0) return { ok: false, error: name + ' cannot be negative.' };
    if (x === 0 && !opts.allowZero) return { ok: false, error: name + ' must be greater than zero.' };
    return { ok: true, value: x };
  };

  /* 2.1 */ E.takt = function (availMin, demand) { return (availMin > 0 && demand > 0) ? availMin / demand : NaN; };
  /* 2.2 */ E.totalWork = function (times) { var s = 0; for (var i = 0; i < times.length; i++) s += times[i]; return s; };
  /* 2.3 */ E.nMin = function (total, ct) {
    if (!(total > 0) || !(ct > 0)) return NaN;
    return Math.ceil(total / ct - 1e-9);   // tolerance so 40/10 does not become 5 through float error
  };
  /* 2.4 */ E.efficiency = function (total, n, ct) { return (n > 0 && ct > 0) ? total / (n * ct) * 100 : NaN; };
  /* 2.5 */ E.balanceDelay = function (eff) { return 100 - eff; };
  /* 2.6 */ E.stationIdle = function (ct, load) { return ct - load; };
  /* 2.7 */ E.totalIdle = function (n, ct, total) { return n * ct - total; };
  /* 2.8 */ E.utilization = function (busy, avail) { return avail > 0 ? busy / avail * 100 : NaN; };
  /* 2.10 Smoothness index: sqrt( sum (max load - load_i)^2 ), in minutes */
  E.smoothness = function (loads) {
    if (!loads.length) return NaN;
    var mx = Math.max.apply(null, loads), s = 0;
    for (var i = 0; i < loads.length; i++) s += (mx - loads[i]) * (mx - loads[i]);
    return Math.sqrt(s);
  };
  /* 2.9 / 2.12 Capacity. Station time is the time one unit occupies one copy of the station.
     parallel = number of identical parallel copies (default 1). Returns units per minute. */
  E.bottleneckRate = function (stationTimes, parallel) {
    var r = Infinity;
    for (var i = 0; i < stationTimes.length; i++) {
      var k = (parallel && parallel[i]) || 1;
      if (stationTimes[i] > 0) r = Math.min(r, k / stationTimes[i]);
    }
    return r === Infinity ? NaN : r;
  };
  E.theoreticalOutput = function (availMin, rate) { return availMin * rate; };
  /* Effective capacity = theoretical x availability x performance x quality factors (fractions). */
  E.effectiveCapacity = function (theoretical, factors) {
    var c = theoretical; for (var i = 0; i < factors.length; i++) c *= factors[i]; return c;
  };
  /* Little's law: WIP = throughput x flow time */
  E.littleWip = function (throughputPerMin, flowTimeMin) { return throughputPerMin * flowTimeMin; };
  E.littleFlowTime = function (wip, throughputPerMin) { return throughputPerMin > 0 ? wip / throughputPerMin : NaN; };

  /* Mixed model: weighted average task time. mix = shares (any positive scale), times = per-model times. */
  E.weightedTime = function (times, mix) {
    var s = 0, t = 0; for (var i = 0; i < times.length; i++) { s += mix[i]; t += mix[i] * times[i]; }
    return s > 0 ? t / s : NaN;
  };

  /* Normal distribution for variability. Abramowitz and Stegun 7.1.26 erf approximation (|error| < 1.5e-7). */
  E.erf = function (x) {
    var s = x < 0 ? -1 : 1; x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  };
  E.normCdf = function (z) { return 0.5 * (1 + E.erf(z / Math.SQRT2)); };
  /* Probability that a station whose tasks have independent normal times exceeds the cycle time.
     means and sds are per task. */
  E.pOverload = function (means, sds, ct) {
    var m = 0, v = 0; for (var i = 0; i < means.length; i++) { m += means[i]; v += sds[i] * sds[i]; }
    if (v === 0) return m > ct ? 1 : 0;
    return 1 - E.normCdf((ct - m) / Math.sqrt(v));
  };

  /* Cost per unit for a manned line: stations x operators/station x wage per hour / units per hour. */
  E.laborCostPerUnit = function (operators, wagePerHour, unitsPerHour) { return unitsPerHour > 0 ? operators * wagePerHour / unitsPerHour : NaN; };

  /* Rate of a stage limited by machine time and by labour. Times in minutes per piece; returns pieces per hour. */
  E.stageRate = function (machineMin, labourMin, operators) {
    var m = machineMin > 0 ? 60 / machineMin : Infinity, l = (labourMin > 0 && operators > 0) ? operators * 60 / labourMin : (labourMin > 0 ? 0 : Infinity);
    var r = Math.min(m, l); return r === Infinity ? NaN : r;
  };
  /* Rolled throughput yield and the gross starts needed to ship a given good output. */
  E.rolledYield = function (yields) { var y = 1; yields.forEach(function (v) { y *= v; }); return y; };
  E.grossRequired = function (goodUnits, y) { return y > 0 ? goodUnits / y : NaN; };
  /* Fixed-pace station with mixed models: worst cumulative overload in minutes for a repeating sequence.
     times[k] = this station's time for the model at position k; ct = pace. Operator carries unfinished work
     into the next cycle (no helper), so overload accumulates until a fast model gives time back. */
  E.sequenceOverload = function (times, ct, repeats) {
    var carry = 0, worst = 0, reps = repeats || 3;
    for (var r = 0; r < reps; r++) for (var k = 0; k < times.length; k++) { carry = Math.max(0, carry + times[k] - ct); worst = Math.max(worst, carry); }
    return worst;
  };
  /* Expected shortfall and expected idle capacity for discrete demand scenarios [{demand, p}] against a capacity. */
  E.expectedGap = function (capacity, scenarios) {
    var sh = 0, idle = 0, ps = 0; scenarios.forEach(function (s) { ps += s.p; sh += s.p * Math.max(0, s.demand - capacity); idle += s.p * Math.max(0, capacity - s.demand); });
    return { shortfall: sh, idle: idle, probSum: ps };
  };
  /* Pair sharing: loads a (heavier) and b (lighter); a cross-trained operator may move up to s minutes. */
  E.shareLoad = function (a, b, s) { var hi = Math.max(a, b), lo = Math.min(a, b), mv = Math.min(s, (hi - lo) / 2); return { hi: hi - mv, lo: lo + mv, moved: mv }; };

  /* ---- Problem model ----
     problem = { tasks:[{id, name, time, pred:[ids], zone?, equip?, skill?}] }
     assignment = { taskId: stationIndex(1-based) } */
  E.indexTasks = function (tasks) { var m = {}; tasks.forEach(function (t) { m[t.id] = t; }); return m; };

  E.successors = function (tasks) {
    var s = {}; tasks.forEach(function (t) { s[t.id] = []; });
    tasks.forEach(function (t) { (t.pred || []).forEach(function (p) { if (s[p]) s[p].push(t.id); }); });
    return s;
  };

  /* Transitive closure of successors, per task. */
  E.allSuccessors = function (tasks) {
    var succ = E.successors(tasks), memo = {};
    function go(id, stack) {
      if (memo[id]) return memo[id];
      var set = {};
      (succ[id] || []).forEach(function (s) {
        set[s] = true;
        if (stack[s]) return;                       // cycle guard
        stack[s] = true; var sub = go(s, stack); delete stack[s];
        for (var k in sub) set[k] = true;
      });
      return (memo[id] = set);
    }
    var out = {}; tasks.forEach(function (t) { var st = {}; st[t.id] = true; out[t.id] = Object.keys(go(t.id, st)); });
    return out;
  };

  E.positionalWeights = function (tasks) {
    var idx = E.indexTasks(tasks), all = E.allSuccessors(tasks), w = {};
    tasks.forEach(function (t) {
      var s = t.time; all[t.id].forEach(function (x) { if (idx[x]) s += idx[x].time; }); w[t.id] = s;
    });
    return w;
  };

  /* Kilbridge and Wester columns: column = 1 + max column of predecessors (earliest column). */
  E.columns = function (tasks) {
    var idx = E.indexTasks(tasks), memo = {};
    function col(id, stack) {
      if (memo[id]) return memo[id];
      if (stack[id]) return 1;
      stack[id] = true;
      var m = 0; (idx[id].pred || []).forEach(function (p) { if (idx[p]) m = Math.max(m, col(p, stack)); });
      delete stack[id]; return (memo[id] = m + 1);
    }
    var out = {}; tasks.forEach(function (t) { out[t.id] = col(t.id, {}); }); return out;
  };

  /* Topological order. Returns {order, cycle: [ids unresolved]} */
  E.topoOrder = function (tasks) {
    var idx = E.indexTasks(tasks), indeg = {}, succ = E.successors(tasks), order = [], q = [];
    tasks.forEach(function (t) { indeg[t.id] = (t.pred || []).filter(function (p) { return idx[p]; }).length; });
    tasks.forEach(function (t) { if (indeg[t.id] === 0) q.push(t.id); });
    while (q.length) {
      var id = q.shift(); order.push(id);
      succ[id].forEach(function (s) { if (--indeg[s] === 0) q.push(s); });
    }
    var left = tasks.filter(function (t) { return order.indexOf(t.id) < 0; }).map(function (t) { return t.id; });
    return { order: order, cycle: left };
  };

  /* Station loads (index 0..n-1 for stations 1..n). */
  E.stationLoads = function (tasks, assignment, nStations) {
    var loads = []; for (var i = 0; i < nStations; i++) loads.push(0);
    tasks.forEach(function (t) {
      var s = assignment[t.id];
      if (s >= 1 && s <= nStations) loads[s - 1] += t.time;
    });
    return loads;
  };

  /* Full validation. Returns {errors:[{type,msg,ids}], warnings:[...], feasible, stationOrder:{station:[ids]}}.
     Same-station precedence links are NOT violations: they are accepted when a feasible internal sequence exists.
     options: {cycle: target cycle time, nStations, zones:{taskId:[allowed stations]} } */
  E.validate = function (tasks, assignment, nStations, cycle) {
    var errors = [], warnings = [], idx = E.indexTasks(tasks);
    var seen = {};
    tasks.forEach(function (t) {
      if (seen[t.id]) errors.push({ type: 'duplicate-task', msg: 'Task id ' + t.id + ' is defined more than once.', ids: [t.id] });
      seen[t.id] = true;
      if (!(t.time > 0)) errors.push({ type: 'bad-time', msg: 'Task ' + t.id + ' needs a processing time greater than zero.', ids: [t.id] });
      (t.pred || []).forEach(function (p) {
        if (!idx[p]) errors.push({ type: 'invalid-ref', msg: 'Task ' + t.id + ' names predecessor ' + p + ', which does not exist.', ids: [t.id] });
        if (p === t.id) errors.push({ type: 'cycle', msg: 'Task ' + t.id + ' lists itself as a predecessor.', ids: [t.id] });
      });
    });
    var topo = E.topoOrder(tasks);
    if (topo.cycle.length) errors.push({ type: 'cycle', msg: 'Circular dependency among: ' + topo.cycle.join(', ') + '.', ids: topo.cycle });
    var perSt = {};
    tasks.forEach(function (t) {
      var s = assignment[t.id];
      if (s == null || s === '' || s === 0) { errors.push({ type: 'unassigned', msg: 'Task ' + t.id + ' is not assigned to a station.', ids: [t.id] }); return; }
      if (!(s >= 1 && s <= nStations) || Math.floor(s) !== s) { errors.push({ type: 'bad-station', msg: 'Task ' + t.id + ' is assigned to station ' + s + ', which does not exist.', ids: [t.id] }); return; }
      (perSt[s] = perSt[s] || []).push(t.id);
    });
    /* Duplicate assignment: an assignment given as {taskId:[s1,s2]} */
    tasks.forEach(function (t) {
      var s = assignment[t.id];
      if (Array.isArray(s)) errors.push({ type: 'duplicate-assignment', msg: 'Task ' + t.id + ' is assigned to more than one station (' + s.join(', ') + ').', ids: [t.id] });
    });
    /* Precedence: predecessor must be in the same or an earlier station */
    tasks.forEach(function (t) {
      var s = assignment[t.id]; if (typeof s !== 'number') return;
      (t.pred || []).forEach(function (p) {
        var sp = assignment[p]; if (typeof sp !== 'number' || !idx[p]) return;
        if (sp > s) errors.push({ type: 'precedence', msg: 'Precedence violated: ' + p + ' (station ' + sp + ') must come before ' + t.id + ' (station ' + s + ').', ids: [p, t.id] });
      });
    });
    /* Equipment restriction: task may only run in listed stations. Exclusion: two tasks may not share a station. */
    tasks.forEach(function (t) {
      var s = assignment[t.id]; if (typeof s !== 'number') return;
      if (t.allowed && t.allowed.length && t.allowed.indexOf(s) < 0) errors.push({ type: 'equipment', msg: 'Task ' + t.id + ' needs equipment found only at station ' + t.allowed.join(' or ') + ', but is assigned to station ' + s + '.', ids: [t.id] });
      (t.exclude || []).forEach(function (o) {
        if (assignment[o] === s && t.id < o) errors.push({ type: 'exclusion', msg: 'Tasks ' + t.id + ' and ' + o + ' cannot share a station (zoning, safety or skill restriction).', ids: [t.id, o] });
      });
    });
    /* Same-station internal sequence */
    var stationOrder = {};
    Object.keys(perSt).forEach(function (s) {
      var sub = perSt[s].map(function (id) { var t = idx[id]; return { id: id, time: t.time, pred: (t.pred || []).filter(function (p) { return perSt[s].indexOf(p) >= 0; }) }; });
      var o = E.topoOrder(sub);
      if (o.cycle.length) errors.push({ type: 'station-sequence', msg: 'Station ' + s + ' has no feasible internal task sequence.', ids: o.cycle });
      else stationOrder[s] = o.order;
    });
    var loads = E.stationLoads(tasks, assignment, nStations);
    if (cycle > 0) loads.forEach(function (l, i) {
      if (l > cycle + 1e-9) warnings.push({ type: 'overload', msg: 'Station ' + (i + 1) + ' load ' + E.round(l, 2) + ' min exceeds the target cycle time ' + cycle + ' min.', ids: [i + 1] });
    });
    return { errors: errors, warnings: warnings, feasible: errors.length === 0, cycleFeasible: errors.length === 0 && warnings.length === 0, stationOrder: stationOrder, loads: loads };
  };

  /* Summary metrics for an assignment. */
  E.metrics = function (tasks, assignment, nStations, targetCycle, opts) {
    opts = opts || {};
    var loads = E.stationLoads(tasks, assignment, nStations);
    var total = E.totalWork(tasks.map(function (t) { return t.time; }));
    var maxLoad = Math.max.apply(null, loads.concat([0]));
    var bottleneck = []; loads.forEach(function (l, i) { if (maxLoad > 0 && Math.abs(l - maxLoad) < 1e-9) bottleneck.push(i + 1); });
    var line = maxLoad;                                  // line cycle time = slowest station
    var eff = E.efficiency(total, nStations, line);
    var effTarget = targetCycle > 0 ? E.efficiency(total, nStations, targetCycle) : NaN;
    return {
      loads: loads, totalWork: total, maxLoad: maxLoad, bottleneckStations: bottleneck,
      lineCycle: line, efficiency: eff, balanceDelay: E.balanceDelay(eff),
      efficiencyAtTarget: effTarget,
      totalIdle: E.totalIdle(nStations, line, total),
      idle: loads.map(function (l) { return line - l; }),
      idleAtTarget: targetCycle > 0 ? loads.map(function (l) { return targetCycle - l; }) : null,
      smoothness: E.smoothness(loads),
      nMin: targetCycle > 0 ? E.nMin(total, targetCycle) : NaN,
      ratePerMin: line > 0 ? 1 / line : NaN
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
