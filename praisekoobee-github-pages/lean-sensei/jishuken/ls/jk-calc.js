/* Calculation logic for the Jishuken academy. No DOM. Each function is tested in tests/unit.test.js. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc = JD.calc || {};
  C.sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  C.mean = function (a) { return C.sum(a) / a.length; };
  C.sd = function (a) { if (a.length < 2) return 0; var m = C.mean(a); return Math.sqrt(C.sum(a.map(function (x) { return (x - m) * (x - m); })) / (a.length - 1)); };
  C.takt = function (minutes, demand) { return minutes * 60 / demand; };                 /* seconds per unit */
  C.utilisation = function (ct, takt) { return ct / takt * 100; };                       /* percent of takt used */
  C.gap = function (current, target) { return { abs: target - current, pct: (target - current) / current * 100 }; };
  C.gapClosed = function (base, target, result) { return (result - base) / (target - base) * 100; };  /* works for higher or lower is better */
  C.pctChange = function (before, after) { return (after - before) / before * 100; };
  C.oee = function (a, p, q) { return a * p * q; };                                      /* fractions in, fraction out */
  C.littles = function (wip, thPerHour) { return wip / thPerHour; };                      /* hours */
  C.rty = function (yields) { return yields.reduce(function (x, y) { return x * y; }, 1); };
  C.pareto = function (items) { var tot = C.sum(items.map(function (i) { return i[1]; })), cum = 0; return items.slice().sort(function (a, b) { return b[1] - a[1]; }).map(function (i) { cum += i[1]; return { name: i[0], v: i[1], pct: i[1] / tot * 100, cum: cum / tot * 100 }; }); };
  C.workSample = function (hits, n) { var p = hits / n, hw = 1.96 * Math.sqrt(p * (1 - p) / n); return { p: p * 100, hw: hw * 100, lo: Math.max(0, (p - hw) * 100), hi: Math.min(100, (p + hw) * 100) }; };
  C.sampleSize = function (p, e) { return Math.ceil(1.96 * 1.96 * p * (1 - p) / (e * e)); };   /* p and e as fractions */
  C.timeStudy = function (obs, std) { var m = C.mean(obs); return { n: obs.length, mean: m, sd: C.sd(obs), over: m - std, overPct: (m - std) / std * 100, cv: C.sd(obs) / m * 100 }; };
  C.spaghetti = function (legs) { return C.sum(legs); };
  C.predError = function (pred, actual) { return pred - actual; };                       /* points; positive = over-predicted */
  C.hours = function (n, hrs, days) { return n * hrs * days; };
  /* Learning score: weights are the six dimensions shown in the studio. Inputs are fractions 0 to 1. */
  C.LEARN_W = { obs: 20, evid: 20, hyp: 15, exp: 20, refl: 15, rev: 10 };
  C.learningScore = function (f) { var s = 0, k; for (k in C.LEARN_W) s += C.LEARN_W[k] * Math.max(0, Math.min(1, f[k] || 0)); return s; };
  C.wordCount = function (s) { return String(s || '').trim().split(/\s+/).filter(Boolean).length; };
  C.hasNumber = function (s) { return /\d/.test(String(s || '')); };
})(typeof window !== 'undefined' ? window : globalThis);
