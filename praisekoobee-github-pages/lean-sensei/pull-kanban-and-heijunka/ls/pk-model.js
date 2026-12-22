/* Simulation logic: a push system and a kanban loop fed by the same variable demand, loop tightening, levelled sequences and the changeover budget.
   Deterministic (seeded). All figures are illustrative estimates from stated assumptions. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc, P = JD.pk = {};
  P.rng = function (seed) { var s = (seed >>> 0) || 1; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
  /* demand series: d_t = base x (1 + v x (2u - 1)), v a proportion, never below zero */
  P.demand = function (base, v, n, seed) { var r = P.rng(seed), a = []; for (var i = 0; i < n; i++) a.push(Math.max(0, base * (1 + v * (2 * r() - 1)))); return a; };
  P.DEFAULTS = { D: 24, L: 4, C: 12, K: 10, cap: 2, v: 0.4, rate: 125, n: 120, seed: 7 };
  P.check = function (o) {
    var e = [], need = function (k, lab, lo, hi, int) { var x = Number(o[k]); if (!isFinite(x) || o[k] === '' || o[k] == null) e.push(lab + ' must be a number.'); else if (x < lo || (hi != null && x > hi)) e.push(lab + ' must be ' + (hi != null ? 'between ' + lo + ' and ' + hi : lo + ' or more') + '.'); else if (int && Math.floor(x) !== x) e.push(lab + ' must be a whole number.'); };
    need('D', 'Demand per period', 1, 100000); need('L', 'Lead time in periods', 1, 100, true); need('C', 'Container quantity', 1, 100000); need('K', 'Number of cards', 1, 1000, true); need('cap', 'Containers that can be started per period', 1, 100, true); need('v', 'Demand variability', 0, 1); need('rate', 'Push release rate (% of average demand)', 10, 400); need('n', 'Periods', 10, 2000, true); need('seed', 'Seed', 1, 1e9, true);
    return e;
  };
  /* push: release r units every period, arriving after L periods, regardless of what is in stock */
  function runPush(o, dem) {
    var L = o.L, r = o.D * o.rate / 100, S = o.D * o.L, pipe = [], wip = [], deliv = 0, need = 0, short = 0, peak = 0;
    for (var i = 0; i < L; i++) pipe.push(o.D);
    for (var t = 0; t < dem.length; t++) { S += pipe.shift(); pipe.push(r); var d = dem[t], x = Math.min(S, d); S -= x; deliv += x; need += d; short += d - x; var w = S + C.sum(pipe); wip.push(w); if (w > peak) peak = w; }
    return { wip: wip, delivered: deliv, demand: need, short: short, fill: need ? deliv / need * 100 : 100, avg: C.sum(wip) / wip.length, peak: peak, end: wip[wip.length - 1] };
  }
  /* pull: K cards of C units. A card is in use while its container is full in stock (partly used counts), in transit or being made. */
  function runPull(o, dem) {
    var K = o.K, Cq = o.C, S = Math.min(K, Math.ceil(o.D * o.L / Cq)) * Cq, pipe = [], wip = [], deliv = 0, need = 0, short = 0, peak = 0, starved = 0;
    for (var t = 0; t < dem.length; t++) {
      pipe = pipe.filter(function (c) { if (c <= t) { S += Cq; return false; } return true; });
      var d = dem[t], x = Math.min(S, d); S -= x; deliv += x; need += d; short += d - x; if (x < d) starved++;
      var inUse = Math.ceil(S / Cq - 1e-9) + pipe.length, started = 0; while (inUse < K && started < o.cap) { pipe.push(t + o.L); inUse++; started++; }
      var w = S + pipe.length * Cq; wip.push(w); if (w > peak) peak = w;
    }
    return { wip: wip, delivered: deliv, demand: need, short: short, fill: need ? deliv / need * 100 : 100, avg: C.sum(wip) / wip.length, peak: peak, end: wip[wip.length - 1], starved: starved, cap: K * Cq };
  }
  P.compare = function (o) { o = Object.assign({}, P.DEFAULTS, o || {}); var e = P.check(o); if (e.length) return { ok: false, errors: e }; var dem = P.demand(o.D, o.v, o.n, o.seed); return { ok: true, o: o, demand: dem, push: runPush(o, dem), pull: runPull(o, dem) }; };
  /* rule six: remove a card at a time and watch what breaks */
  P.tighten = function (o, from, to) { var rows = []; for (var k = from; k >= to; k--) { var r = P.compare(Object.assign({}, o, { K: k })); if (!r.ok) return { ok: false, errors: r.errors }; rows.push({ K: k, fill: r.pull.fill, avg: r.pull.avg, peak: r.pull.peak, starved: r.pull.starved, short: r.pull.short, cap: r.pull.cap }); } return { ok: true, rows: rows }; };
  /* levelled sequence: at each slot choose the product with the largest shortfall against its ideal cumulative share; ties go to the larger demand */
  P.gcd = function (a, b) { return b ? P.gcd(b, a % b) : a; };
  P.reduce = function (q) { var g0 = q.reduce(function (a, b) { return P.gcd(a, b); }, 0) || 1; return q.map(function (x) { return x / g0; }); };
  P.levelled = function (names, qty) { var tot = C.sum(qty), made = qty.map(function () { return 0; }), seq = []; for (var k = 0; k < tot; k++) { var best = -1, bs = -Infinity; for (var i = 0; i < qty.length; i++) { if (made[i] >= qty[i]) continue; var sc = (k + 1) * qty[i] / tot - made[i]; if (sc > bs + 1e-12 || (Math.abs(sc - bs) <= 1e-12 && qty[i] > qty[best])) { bs = sc; best = i; } } made[best]++; seq.push(names[best]); } return seq; };
  P.pattern = function (names, qty) { return P.levelled(names, P.reduce(qty)); };
  P.batched = function (names, qty) { var seq = []; qty.forEach(function (n, i) { for (var j = 0; j < n; j++) seq.push(names[i]); }); return seq; };
  /* qty = slots (pitches) per day for each product. Changeovers are counted between consecutive slots in the day's sequence. */
  P.plan = function (o) {
    var e = [], names = o.names, qty = o.qty; if (!names || !qty || names.length < 2 || names.length !== qty.length) e.push('Enter at least two products, each with a number of pitches per day.');
    qty && qty.forEach(function (x, i) { if (!(x > 0) || !isFinite(x) || Math.floor(x) !== x) e.push('Pitches per day for ' + (names[i] || 'product ' + (i + 1)) + ' must be a whole number above zero.'); });
    [['takt', 'Takt time'], ['pack', 'Pack-out quantity'], ['avail', 'Available time'], ['co', 'Changeover time']].forEach(function (k) { var x = Number(o[k[0]]); if (!isFinite(x) || (k[0] === 'co' ? x < 0 : x <= 0)) e.push(k[1] + ' must be ' + (k[0] === 'co' ? 'zero or more.' : 'above zero.')); });
    if (o.prod != null && o.prod !== '' && !(Number(o.prod) > 0)) e.push('Production time must be above zero.');
    if (e.length) return { ok: false, errors: e };
    var bat = P.batched(names, qty), lev = P.levelled(names, qty), pitch = C.pitch(o.takt, o.pack), prod = o.prod != null && o.prod !== '' ? Number(o.prod) : C.sum(qty) * pitch, nb = C.changeovers(bat, false), nl = C.changeovers(lev, false);
    return { ok: true, pitch: pitch, slots: C.sum(qty), batched: bat, levelled: lev, pattern: P.pattern(names, qty), coBatched: nb, coLevelled: nl, prod: prod, bBudget: C.coBudget(o.avail, nb, o.co, prod), lBudget: C.coBudget(o.avail, nl, o.co, prod), maxCoLevelled: C.maxChangeover(o.avail, prod, nl) };
  };
})(typeof window !== 'undefined' ? window : globalThis);
(function (g) {
  var P = g.JD.pk;
  P.csv = function (rows) { return rows.map(function (r) { return r.map(function (x) { if (typeof x === 'number' && isFinite(x)) return String(x); x = String(x == null ? '' : x); if (/^[=+\-@\t\r]/.test(x)) x = "'" + x; return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(','); }).join('\n'); };
})(typeof window !== 'undefined' ? window : globalThis);
