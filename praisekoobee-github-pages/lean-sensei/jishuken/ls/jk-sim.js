/* Gemba learning studio: process model, data collection and learning score. No DOM.
   The model is a deterministic calculation, not a plant. Assumptions are in J.ASSUME and shown in the studio. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc, J = JD.jk = JD.jk || {};
  J.ENVS = J.ENVS || {}; J.ORDER = J.ORDER || [];
  J.ASSUME = [
    'The line is a serial flow of stations. Each station has a standard cycle time, operators, and a list of losses with a size per day.',
    'Stops and changeovers remove run minutes from the planned minutes. Extra cycle time (searching, waiting, method differences) is added to each unit. Rework costs one extra cycle at that station per reworked unit.',
    'Scrap leaves the line. Units needed at the start are demand divided by the yield of all stations. Output is the smaller of demand and the capacity of the tightest station.',
    'Queues in front of each station use a simple formula that grows with utilisation and with unevenness, and is capped by the buffer space. Work in process is the queues plus the units being worked. Lead time is work in process divided by output (Little\'s law).',
    'OEE is measured at the capacity-constraint station as availability x performance x quality, where quality is first-pass good units. Labor hours are operators x planned hours.',
    'A countermeasure reduces the size of the loss it acts on by a stated fraction. A loss that is a symptom of another loss falls when its parent falls. Some countermeasures have side effects, which are included.',
    'Data collected is the model value with seeded measurement noise: a one-shift snapshot is noisier than a five-day sample. Same scenario and same choices give the same numbers.',
    'Targets are set at 80% of the improvement available if every root-cause countermeasure worked as stated. Everything is illustrative, in made-up plants, and no result here is a forecast for a real operation.'
  ];
  var MODES = J.MODES = ['Observe', 'Understand', 'Investigate', 'Experiment', 'Evaluate', 'Reflect', 'Repeat'];
  var KIND = { stop: 'Unplanned stop', setup: 'Changeover', scrap: 'Scrap', rework: 'Rework', ct: 'Extra cycle time', cv: 'Unevenness' };
  J.KIND = KIND;
  var r2 = C.round;

  /* ---- losses for a given state ---- */
  function lossList(env, st) {
    st = st || {}; var cyc = st.cycle || 1, list = env.losses.map(function (l) { return Object.assign({}, l); });
    if (cyc >= 2 && env.challenge && env.challenge.add) env.challenge.add.forEach(function (l) { list.push(Object.assign({}, l, { challenge: true })); });
    return list;
  }
  function fixesAll(env) { var a = []; env.losses.forEach(function (l) { if (l.fix) a.push(Object.assign({ loss: l.id }, l.fix)); }); (env.challenge && env.challenge.add || []).forEach(function (l) { if (l.fix) a.push(Object.assign({ loss: l.id }, l.fix)); }); return a; }
  J.fixes = fixesAll;
  J.decoys = function (env) { return J.DECOYS.map(function (d) { return Object.assign({}, d); }); };
  J.DECOYS = [
    { id: 'd-buffer', name: 'Double the buffer space in front of every station', mode: 'Inventory controls', note: 'Gives the line room to hold more work. It does not remove any loss.' },
    { id: 'd-operator', name: 'Add one operator at the constraint station', mode: 'Workload balancing', note: 'Adds labor at the busiest station. Cycle time and losses stay the same unless the work is split.' },
    { id: 'd-speed', name: 'Run the constraint station 8% faster', mode: 'Work sequence changes', note: 'Shortens the standard time but pushes the process harder; scrap and rework rise with it.' },
    { id: 'd-training', name: 'Send a reminder and refresher message to all shifts', mode: 'Visual management', note: 'Cheap and quick. Effects on the losses are small and fade.' },
    { id: 'd-balance', name: 'Move 3% of the constraint\'s work to its quieter neighbour', mode: 'Workload balancing', note: 'Shifts work content between neighbouring stations, if the neighbour has spare time.' },
    { id: 'd-wip', name: 'Cap work in process at half the buffer space', mode: 'Inventory controls', note: 'Limits queues. Lead time and inventory fall; output only changes if the constraint starves.' }
  ];

  /* ---- the model ---- */
  J.model = function (env, st) {
    st = st || {}; var applied = st.applied || [], cyc = st.cycle || 1, list = lossList(env, st), fx = {}, i;
    fixesAll(env).forEach(function (f) { fx[f.id] = f; });
    var base = {}; list.forEach(function (l) { base[l.id] = l.amt; });
    var red = {}; list.forEach(function (l) { red[l.id] = 1; });
    applied.forEach(function (id) { var f = fx[id]; if (f && red[f.loss] != null) red[f.loss] *= (1 - f.frac); });
    var eff = {}; list.forEach(function (l) { var a = base[l.id] * red[l.id]; if (l.dep && base[l.dep.on]) { a = a * (1 - l.dep.share * (1 - red[l.dep.on])); } eff[l.id] = a; });
    var extra = []; applied.forEach(function (id) { var f = fx[id]; if (f && f.side) extra.push(f.side); });
    var D = env.D; if (cyc >= 2 && env.challenge && env.challenge.D) D = env.challenge.D;
    var n = env.stations.length, S = env.stations.map(function (s, k) { return { id: s.id, name: s.name, ct0: s.ct, ct: s.ct, ops: s.ops, buf: s.buf, stop: 0, setup: 0, scrap: 0, rework: 0, ctx: 0 }; });
    var cv = env.cv0 || 0.35, bufMul = 1, speedMul = 1, speedScrap = 0, balMove = 0;
    list.forEach(function (l) { var a = eff[l.id], s = S[l.st]; if (l.kind === 'stop') s.stop += a; else if (l.kind === 'setup') s.setup += a; else if (l.kind === 'scrap') s.scrap += a / 100; else if (l.kind === 'rework') s.rework += a / 100; else if (l.kind === 'ct') s.ctx += a; else if (l.kind === 'cv') cv += a; });
    extra.forEach(function (e) { var s = S[e.st]; if (e.kind === 'ct') s.ctx += e.amt; if (e.kind === 'stop') s.stop += e.amt; if (e.kind === 'scrap') s.scrap += e.amt / 100; if (e.kind === 'rework') s.rework += e.amt / 100; if (e.kind === 'cv') cv += e.amt; });
    var extraOps = 0, notes = [];
    function constraintOf() { var best = -1, bi = 0, y = 1; S.forEach(function (s, k) { var t = (s.ct + s.ctx) * (1 + s.rework), run = env.P - s.stop - s.setup, cap = run * 60 / t / y; if (best < 0 || cap < best) { best = cap; bi = k; } y *= (1 - s.scrap); }); return bi; }
    if (applied.indexOf('d-buffer') >= 0) bufMul *= 2;
    if (applied.indexOf('d-wip') >= 0) bufMul *= 0.5;
    var cb = constraintOf();
    if (applied.indexOf('d-operator') >= 0) { S[cb].ops += 1; extraOps = 1; }
    if (applied.indexOf('d-speed') >= 0) { S[cb].ct = S[cb].ct * 0.92; S[cb].scrap += 0.012; S[cb].rework += 0.02; }
    if (applied.indexOf('d-training') >= 0) { list.forEach(function (l) { if (l.kind === 'ct') S[l.st].ctx -= eff[l.id] * 0.05; }); }
    if (applied.indexOf('d-balance') >= 0) {
      var cands = []; if (cb > 0) cands.push(cb - 1); if (cb < n - 1) cands.push(cb + 1);
      var nb = cands.sort(function (a, b) { return (S[a].ct + S[a].ctx) - (S[b].ct + S[b].ctx); })[0], move = 0.03 * S[cb].ct;
      if (nb != null && (S[nb].ct + S[nb].ctx + move) < (S[cb].ct + S[cb].ctx - move)) { S[cb].ct -= move; S[nb].ct += move; balMove = move; } else notes.push('The neighbours have no spare time, so the move was not made.');
    }
    var y = 1, minCap = Infinity, ci = 0, detail = [], ytot;
    S.forEach(function (s, k) {
      s.ctEff = s.ct + s.ctx; s.tUnit = s.ctEff * (1 + s.rework); s.run = env.P - s.stop - s.setup; s.cap = s.run * 60 / s.tUnit;
      var starve = 0; var bufEff = s.buf * bufMul; if (bufEff < 2) starve = 0.12 * (1 - bufEff / 2); s.cap *= (1 - starve); s.bufEff = bufEff;
      s.yb = y; s.capN = s.cap / y; if (s.capN < minCap) { minCap = s.capN; ci = k; } y *= (1 - s.scrap);
    });
    ytot = y; var needed = D / ytot, R = Math.min(needed, minCap), TH = R * ytot, f = (1 + cv * cv) / 2, wip = 0;
    S.forEach(function (s) { s.inflow = R * s.yb; s.rho = Math.min(1, s.inflow / s.cap); var q = s.rho >= 0.97 ? s.bufEff : Math.min(s.bufEff, f * s.rho * s.rho / (1 - s.rho)); s.queue = q; wip += q + s.rho; });
    var c = S[ci], starts = c.inflow, A = c.run / env.P, Pf = starts * c.ct0 / (c.run * 60), Q = 1 - c.scrap - c.rework, oee = A * Pf * Q;
    var rwTot = 0; S.forEach(function (s) { rwTot += s.yb * s.rework; });
    var labor = C.sum(S.map(function (s) { return s.ops; })) * env.P / 60, thHr = TH / (env.P / 60);
    var m = { th: TH, cap: minCap * ytot, demand: D, ct: c.tUnit, lt: wip / thHr, down: c.stop + c.setup, downLine: C.sum(S.map(function (s) { return s.stop + s.setup; })), scrap: (1 - ytot) * 100, rework: rwTot * 100, wip: wip, oee: oee * 100, avail: A * 100, perf: Pf * 100, qual: Q * 100, labor: labor, laborUnit: labor / TH, constraint: ci, constraintName: c.name, demandLimited: needed < minCap - 1e-9, stations: S, losses: eff, base: base, notes: notes, extraOps: extraOps };
    return m;
  };

  /* targets: 80% of the way from baseline to the result with every root-cause countermeasure applied */
  J.fullFix = function (env, cyc) { return fixesAll(env).filter(function (f) { return f.root; }).map(function (f) { return f.id; }); };
  J.targets = function (env, cyc) {
    var b = J.model(env, { cycle: cyc || 1, applied: [] }), a = J.model(env, { cycle: cyc || 1, applied: J.fullFix(env) }), t = {};
    ['th', 'ct', 'lt', 'down', 'scrap', 'rework', 'wip', 'oee', 'laborUnit', 'cap'].forEach(function (k) { t[k] = r2(b[k] + 0.8 * (a[k] - b[k]), 2); });
    t.th = Math.min(t.th, b.demand);
    J.METRICS.forEach(function (mm) { var k = mm[0]; if (mm[4] === 'down' && t[k] > b[k]) t[k] = b[k]; if (mm[4] === 'up' && t[k] < b[k]) t[k] = b[k]; });
    return t;
  };
  J.METRICS = [['th', 'Throughput', 'units/day', 1, 'up'], ['ct', 'Cycle time at the constraint', 's/unit', 1, 'down'], ['lt', 'Lead time', 'h', 1, 'down'], ['down', 'Downtime at the constraint', 'min/day', 0, 'down'], ['scrap', 'Scrap', '% of starts', 2, 'down'], ['rework', 'Rework', '% of starts', 2, 'down'], ['wip', 'Inventory (work in process)', 'units', 1, 'down'], ['oee', 'OEE at the constraint', '%', 1, 'up'], ['laborUnit', 'Labor hours per good unit', 'h/unit', 3, 'down'], ['cap', 'Capacity (good units)', 'units/day', 1, 'up']];
  J.labor = function (m) { return m.labor; };
  /* A common yardstick for the losses: minutes of that station's time lost per day (illustrative equivalence). */
  J.lossMin = function (env, l, m) { var s = m.stations[l.st], a = m.losses[l.id]; if (l.kind === 'stop' || l.kind === 'setup') return a; if (l.kind === 'ct') return a * s.inflow / 60; if (l.kind === 'scrap' || l.kind === 'rework') return a / 100 * s.inflow * s.ctEff / 60; return 0; };
  J.allLosses = function (env, cyc) { return env.losses.concat(cyc >= 2 && env.challenge ? env.challenge.add : []); };

  /* ---- observations and data requests ---- */
  J.stationFacts = function (env, stIdx, cyc) {
    var s = env.stations[stIdx], out = [], list = lossList(env, { cycle: cyc });
    out.push({ id: 'o-' + s.id + '-std', st: stIdx, loss: null, type: 'fact', text: s.name + ': standard time ' + s.ct + ' s per unit, ' + s.ops + ' operator' + (s.ops > 1 ? 's' : '') + ', room for about ' + s.buf + ' units in front of it.' });
    list.forEach(function (l) { if (l.st === stIdx && l.obs && l.vis !== false) out.push({ id: 'o-' + l.id, st: stIdx, loss: l.id, type: 'fact', text: l.obs }); });
    return out;
  };
  J.hearsay = function (env) { return (env.hearsay || []).map(function (h, i) { return { id: 'h-' + env.id + '-' + i, st: null, loss: h.loss || null, type: h.type, text: h.text, src: h.src || 'Heard on the floor' }; }); };
  J.REQS = [
    { id: 'stops', name: 'Stop log by cause', kind: 'stop', unit: 'min/day', h1: 1, h2: 3 },
    { id: 'scrap', name: 'Scrap by cause', kind: 'scrap', unit: '% of units', h1: 1, h2: 3 },
    { id: 'rework', name: 'Rework by cause', kind: 'rework', unit: '% of units', h1: 1, h2: 3 },
    { id: 'setup', name: 'Changeover timing', kind: 'setup', unit: 'min/day', h1: 1, h2: 3 },
    { id: 'ct', name: 'Time study of cycle time', kind: 'ct', unit: 's/unit', h1: 1, h2: 3 },
    { id: 'var', name: 'Method and shift variation', kind: 'cv', unit: 'index', h1: 1, h2: 2 }
  ];
  var NOISE = { 1: 0.30, 2: 0.07 };
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  J.collect = function (env, req, depth, st) {
    var r = typeof req === 'string' ? J.REQS.filter(function (x) { return x.id === req; })[0] : req, rnd = JD.rng(hash(env.id + r.id + depth + (st && st.cycle || 1))), list = lossList(env, st), rows = [], m = J.model(env, { cycle: st && st.cycle, applied: st && st.applied });
    list.forEach(function (l) { if (l.kind !== r.kind) return; var truth = m.losses[l.id], noise = 1 + (rnd() * 2 - 1) * NOISE[depth]; rows.push({ loss: l.id, st: l.st, station: env.stations[l.st].name, name: l.name, value: r2(truth * noise, 2), truth: r2(truth, 2), unit: r.unit }); });
    if (r.id === 'ct') { env.stations.forEach(function (s, k) { var sx = m.stations[k]; var noise = 1 + (rnd() * 2 - 1) * NOISE[depth] * 0.3; rows.push({ loss: null, st: k, station: s.name, name: 'Observed mean cycle time against standard ' + s.ct + ' s', value: r2(sx.ctEff * noise, 1), truth: r2(sx.ctEff, 1), unit: 's/unit', std: s.ct }); }); }
    if (r.id === 'var') { rows.push({ loss: null, st: null, station: 'Whole line', name: 'Queue unevenness index (0.35 is typical of a steady line)', value: r2((env.cv0 || 0.35) + C.sum(list.filter(function (l) { return l.kind === 'cv'; }).map(function (l) { return m.losses[l.id]; })), 2), truth: null, unit: 'index' }); }
    rows.sort(function (a, b) { return b.value - a.value; }); return { req: r.id, depth: depth, rows: rows, hours: depth === 1 ? r.h1 : r.h2, label: r.name + (depth === 1 ? ' (one shift)' : ' (five days)') };
  };
  J.WIPREQ = function (env, st) { var m = J.model(env, st); return env.stations.map(function (s, k) { return { st: k, station: s.name, queue: r2(m.stations[k].queue, 1), cap: s.buf }; }); };

  /* ---- hypotheses, tests and the learning score ---- */
  J.testResult = function (env, state, cms) {
    var before = J.model(env, { cycle: state.cycle, applied: state.applied }), after = J.model(env, { cycle: state.cycle, applied: state.applied.concat(cms) }), tg = J.targets(env, state.cycle), out = {};
    J.METRICS.forEach(function (mm) { out[mm[0]] = { before: before[mm[0]], after: after[mm[0]], target: tg[mm[0]], closed: tg[mm[0]] === before[mm[0]] ? null : C.gapClosed(before[mm[0]], tg[mm[0]], after[mm[0]]) }; });
    return { before: before, after: after, metrics: out };
  };
  J.isReal = function (env, cmId, cyc) { var f = fixesAll(env).filter(function (x) { return x.id === cmId; })[0]; return f ? f : null; };
  /* Fractions for the six learning dimensions. state is the studio state. */
  J.learning = function (env, s) {
    var sts = env.stations.length, obsStations = Object.keys(s.observed || {}).length, tagged = (s.obs || []).filter(function (o) { return o.tag; }), right = tagged.filter(function (o) { return o.tag === o.type; }).length;
    var tagAcc = tagged.length >= 4 ? right / tagged.length : right / 4, obs = 0.5 * Math.min(1, obsStations / sts) + 0.5 * Math.min(1, tagAcc);
    var hyps = s.hyps || [], rel = function (h) { return (h.ev || []).filter(function (e) { return e.loss && e.loss === h.loss; }).length; };
    var full = Object.keys(s.data || {}).filter(function (k) { return /\|2\|/.test(k); }).length;
    var evid = hyps.length ? 0.6 * (hyps.filter(function (h) { return rel(h) >= 2; }).length / hyps.length) + 0.4 * Math.min(1, full / 2) : 0;
    var hq = hyps.filter(function (h) { return C.wordCount(h.text) >= 8 && (h.ev || []).length >= 1 && h.pred != null; }).length, hyp = hyps.length ? Math.min(1, hq / Math.max(2, hyps.length)) : 0;
    var tests = s.tests || [], exp = 0;
    if (tests.length) exp = C.mean(tests.map(function (t) { var one = t.cms.length === 1 ? 0.3 : t.cms.length === 2 ? 0.15 : 0, acc = Math.abs(t.pred - t.actual) <= 10 ? 0.3 : Math.abs(t.pred - t.actual) <= 25 ? 0.15 : 0; return 0.4 + one + acc; }));
    var refs = s.reflections || {}, rk = Object.keys(refs), refl = 0;
    if (rk.length) refl = C.mean(rk.map(function (c) { var r = refs[c], sc = 0; ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'].forEach(function (q) { var t = r[q] || ''; var w = C.wordCount(t); sc += (w >= 12 ? 0.7 : w >= 5 ? 0.3 : 0) + ((q === 'q2' || q === 'q3') && C.hasNumber(t) ? 0.3 : (q === 'q2' || q === 'q3') ? 0 : 0.3); }); return Math.min(1, sc / 6); }));
    var failed = tests.filter(function (t) { return t.supported === false; }), revised = hyps.filter(function (h) { return h.revisedFrom; }).length, rev = failed.length ? Math.min(1, revised / failed.length) : (rk.length >= 2 || (s.cycle || 1) >= 2 ? 1 : 0.5);
    return { obs: obs, evid: evid, hyp: hyp, exp: exp, refl: refl, rev: rev };
  };
})(typeof window !== 'undefined' ? window : globalThis);
