/* Calculation logic: changeover reduction, capacity, availability, payback (constrained and not), variation, survival. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc = JD.calc || {};
  C.round = C.round || function (x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + Number.EPSILON) * k) / k; };
  C.sum = C.sum || function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  C.list = C.list || function (s) { return String(s == null ? '' : s).split(/[,;\s]+/).filter(function (x) { return x !== ''; }).map(Number); };
  C.reduction = function (before, after) { return { saved: before - after, pct: before > 0 ? (before - after) / before * 100 : NaN }; };
  C.capacityHours = function (saved, perWeek, weeks) { return saved * perWeek * weeks / 60; };
  C.tonnes = function (hours, rate) { return hours * rate; };
  C.downHours = function (minutes, nPerYear) { return minutes * nPerYear / 60; };
  C.availability = function (run, down) { return (run - down) / run * 100; };
  C.annualValue = function (hours, perHour) { return hours * perHour; };
  C.paybackMonths = function (cost, annual) { return annual > 0 ? cost / annual * 12 : Infinity; };
  C.saleableHours = function (hours, soldOut) { return soldOut ? hours : 0; };
  C.variation = function (a) { var n = a.length, m = C.sum(a) / n, sd = n > 1 ? Math.sqrt(C.sum(a.map(function (x) { return (x - m) * (x - m); })) / (n - 1)) : 0, mn = Math.min.apply(null, a), mx = Math.max.apply(null, a); return { n: n, mean: m, sd: sd, cv: m ? sd / m * 100 : NaN, min: mn, max: mx, range: mx - mn }; };
  C.externalShare = function (ext, total) { return total > 0 ? ext / total * 100 : NaN; };
  C.survival = function (p0, months, halfLifeMonths) { return p0 * Math.pow(0.5, months / halfLifeMonths); };
  C.installedShare = function (done, total) { return total > 0 ? done / total * 100 : NaN; };
  C.adherence = function (followed, checked) { return checked > 0 ? followed / checked * 100 : NaN; };
  C.auditCoverage = function (shiftsAudited, shifts) { return shifts > 0 ? shiftsAudited / shifts * 100 : NaN; };
  C.check = C.check || function (spec, v) { var errs = [], vals = {}; spec.forEach(function (s) { var raw = v[s[0]], x = parseFloat(String(raw).replace(',', '.')); if (raw === '' || raw == null || !isFinite(x)) { errs.push(s[1] + ' must be a number.'); return; } var r = s[2] || {}; if (r.gt != null && !(x > r.gt)) errs.push(s[1] + ' must be greater than ' + r.gt + '.'); if (r.min != null && !(x >= r.min)) errs.push(s[1] + ' must be ' + r.min + ' or more.'); if (r.max != null && !(x <= r.max)) errs.push(s[1] + ' must be ' + r.max + ' or less.'); vals[s[0]] = x; }); return errs.length ? { ok: false, errors: errs } : { ok: true, vals: vals }; };
})(typeof window !== 'undefined' ? window : globalThis);
