/* Calculation logic for the pull, kanban and heijunka chapter. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc = JD.calc || {};
  C.round = C.round || function (x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + Number.EPSILON) * k) / k; };
  C.sum = C.sum || function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  C.list = C.list || function (s) { return String(s == null ? '' : s).split(/[,;\s]+/).filter(function (x) { return x !== ''; }).map(Number); };
  /* K = [D x L x (1 + alpha)] / C, rounded up. alpha is a proportion (0.20 = 20%). */
  C.kanban = function (D, L, a, Cq) { var units = D * L * (1 + a), exact = units / Cq, cards = Math.ceil(exact - 1e-9), maxWip = cards * Cq; return { units: units, exact: exact, cards: cards, maxWip: maxWip, days: maxWip / D, rounding: cards - exact }; };
  C.pitch = function (takt, pack) { return takt * pack; };
  C.pitches = function (avail, pitch) { return avail / pitch; };
  C.changeovers = function (seq, cyclic) { var n = 0; for (var i = 1; i < seq.length; i++) if (seq[i] !== seq[i - 1]) n++; if (cyclic && seq.length > 1 && seq[0] !== seq[seq.length - 1]) n++; return n; };
  C.coBudget = function (avail, n, co, prod) { var used = n * co, left = avail - used; return { used: used, left: left, feasible: prod == null ? left > 0 : left >= prod }; };
  C.maxChangeover = function (avail, prod, n) { return n > 0 ? (avail - prod) / n : Infinity; };
  C.signal = function (D, L, a, batch) { var rop = D * L * (1 + a); return { reorder: rop, batch: batch, peak: rop + batch }; };
  C.twoBin = function (D, L, a) { return Math.ceil(D * L * (1 + a) - 1e-9); };
  C.epei = function (n, co, avail, share) { return n * co / (avail * share); };
  C.milkrun = function (stops, perStop, travel, interval) { var t = stops * perStop + travel; return { time: t, util: t / interval * 100, ok: t <= interval }; };
  C.amplify = function (a0, f, stages) { var out = [a0]; for (var i = 1; i <= stages; i++) out.push(out[i - 1] * f); return out; };
  C.coverDays = function (stock, D) { return stock / D; };
  C.pctImprove = C.pctImprove || function (before, after) { return before > 0 ? (before - after) / before * 100 : NaN; };
  C.utilization = C.utilization || function (work, avail) { return work / avail * 100; };
})(typeof window !== 'undefined' ? window : globalThis);
