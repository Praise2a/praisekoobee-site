/* Calculation functions for the 5S chapter. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc = JD.calc || {};
  C.round = C.round || function (x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + Number.EPSILON) * k) / k; };
  C.sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  /* time released per shift in minutes, from search time in minutes before and after and searches per shift */
  C.saved = function (before, after, n) { return (before - after) * n; };
  C.lostPerShift = function (minEach, n) { return minEach * n; };
  C.perPeriod = function (minPerShift, shiftsPerDay, daysPerWeek, weeksPerYear) { var w = minPerShift * shiftsPerDay * daysPerWeek; return { week: w, year: w * weeksPerYear }; };
  C.hours = function (min) { return min / 60; };
  C.pctImprove = function (before, after) { return before > 0 ? (before - after) / before * 100 : NaN; };
  C.walk = function (oneWayM, tripsPerShift) { return 2 * oneWayM * tripsPerShift; };
  C.walkTimeMin = function (metres, speedMps) { return metres / speedMps / 60; };
  /* audit: scores is an array of null (not applicable) or 0..4; returns earned, maximum applicable and percentage */
  C.audit = function (scores) { var e = 0, m = 0; scores.forEach(function (s) { if (s == null) return; e += s; m += 4; }); return { earned: e, max: m, pct: m > 0 ? e / m * 100 : NaN }; };
  C.list = C.list || function (s) { return String(s == null ? '' : s).split(/[,;\s]+/).filter(function (x) { return x !== ''; }).map(Number); };
})(typeof window !== 'undefined' ? window : globalThis);
