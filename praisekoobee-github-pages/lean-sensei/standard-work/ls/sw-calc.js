/* Calculation functions for the standard work chapter. No DOM. All times in minutes unless a name says otherwise. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc = JD.calc || {};
  C.round = C.round || function (x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + Number.EPSILON) * k) / k; };
  C.sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  C.list = C.list || function (s) { return String(s == null ? '' : s).split(/[,;\s]+/).filter(function (x) { return x !== ''; }).map(Number); };
  /* takt time = net available production time / customer demand */
  C.takt = function (avail, demand) { return avail / demand; };
  C.mean = function (a) { return C.sum(a) / a.length; };
  C.median = function (a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length, m = n >> 1; return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  C.range = function (a) { return Math.max.apply(null, a) - Math.min.apply(null, a); };
  /* sample standard deviation (n - 1) */
  C.sd = function (a) { if (a.length < 2) return 0; var m = C.mean(a); return Math.sqrt(C.sum(a.map(function (x) { return (x - m) * (x - m); })) / (a.length - 1)); };
  C.quantile = function (a, q) { var s = a.slice().sort(function (x, y) { return x - y; }), p = (s.length - 1) * q, lo = Math.floor(p), hi = Math.ceil(p); return s[lo] + (s[hi] - s[lo]) * (p - lo); };
  /* Outlier rule used in this chapter (a teaching rule, stated on screen): with 8 or more observations, outside 1.5 x IQR of the quartiles;
     with fewer, more than 25% away from the median. Flagged values are checked, not deleted automatically. */
  C.outliers = function (a) {
    var out = [], i;
    if (a.length >= 8) { var q1 = C.quantile(a, 0.25), q3 = C.quantile(a, 0.75), iq = q3 - q1; for (i = 0; i < a.length; i++) if (a[i] < q1 - 1.5 * iq || a[i] > q3 + 1.5 * iq) out.push(i); }
    else { var md = C.median(a); for (i = 0; i < a.length; i++) if (Math.abs(a[i] - md) > 0.25 * md) out.push(i); }
    return out;
  };
  C.stats = function (a) { var m = C.mean(a); return { n: a.length, mean: m, median: C.median(a), min: Math.min.apply(null, a), max: Math.max.apply(null, a), range: C.range(a), sd: C.sd(a), cv: m ? C.sd(a) / m * 100 : NaN, out: C.outliers(a) }; };
  /* observations needed for a stated relative precision r (0.05 = 5%) at 95% confidence, from a pilot sample: n = (1.96 s / (r mean))^2 */
  C.sampleSize = function (mean, sd, r) { return Math.ceil(Math.pow(1.96 * sd / (r * mean), 2)); };
  /* classical work measurement: normal time = observed x rating / 100; standard time = normal x (1 + allowance / 100).
     Allowance here is a percentage of NORMAL time, added on. Some organisations express it as a percentage of the shift
     (standard = normal / (1 - allowance)); the two conventions differ and this chapter uses the first throughout. */
  C.normalTime = function (observed, rating) { return observed * rating / 100; };
  C.standardTime = function (normal, allowancePct) { return normal * (1 + allowancePct / 100); };
  C.utilization = function (work, takt) { return work / takt * 100; };
  C.pctImprove = function (before, after) { return before > 0 ? (before - after) / before * 100 : NaN; };
  /* production capacity sheet row: process time per piece = manual + automatic machine + changeover per piece */
  C.processTime = function (manual, auto, changeover, pieces) { return manual + auto + (pieces > 0 ? changeover / pieces : 0); };
  C.capacity = function (avail, uptime, ptime) { return avail * uptime / 100 / ptime; };
  /* standard work-in-process (one convention): pieces held in the machines of the sequence + pieces needed to cover a hold step
     (cooling, curing, waiting for a result) + extra pieces the work sequence needs, each of which must be justified. It is not always zero. */
  C.swip = function (machines, holdMin, takt, extra) { return machines + (holdMin > 0 ? Math.ceil(holdMin / takt - 1e-9) : 0) + (extra || 0); };
})(typeof window !== 'undefined' ? window : globalThis);
