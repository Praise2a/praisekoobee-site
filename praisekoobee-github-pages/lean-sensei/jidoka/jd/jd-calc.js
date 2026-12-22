/* Calculation logic: metric definitions used by the calculators, the simulator and the capstone. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {};
  var C = JD.calc = {};
  C.round = function (x, dp) { var k = Math.pow(10, dp == null ? 2 : dp); return Math.round((x + Number.EPSILON) * k) / k; };
  function num(x) { return typeof x === 'number' ? x : parseFloat(x); }
  C.check = function (spec, v) { /* spec: [[key,label,{min,max,int}]] -> {ok, errors, vals} */
    var errors = [], vals = {};
    spec.forEach(function (s) {
      var raw = v[s[0]], x = num(raw), o = s[2] || {};
      if (raw === '' || raw == null || !isFinite(x)) { errors.push(s[1] + ' must be a number.'); return; }
      if (o.min != null && x < o.min) errors.push(s[1] + ' must be at least ' + o.min + '.');
      else if (o.max != null && x > o.max) errors.push(s[1] + ' must be at most ' + o.max + '.');
      else if (o.gt != null && x <= o.gt) errors.push(s[1] + ' must be greater than ' + o.gt + '.');
      else if (o.int && Math.floor(x) !== x) errors.push(s[1] + ' must be a whole number.');
      vals[s[0]] = x;
    });
    return { ok: !errors.length, errors: errors, vals: vals };
  };
  /* First-pass yield: units that pass every step the first time, with no rework, retest or repair, over units entering. */
  C.fpy = function (passedFirstTime, entered) { return entered > 0 ? passedFirstTime / entered * 100 : NaN; };
  /* Rolled throughput yield: product of step FPYs (each as a fraction). */
  C.rty = function (fpys) { return fpys.reduce(function (a, f) { return a * f / 100; }, 1) * 100; };
  /* Defect rate by units: defective units / units inspected. A unit with three defects is one defective unit. */
  C.defectRate = function (defectiveUnits, units) { return units > 0 ? defectiveUnits / units * 100 : NaN; };
  C.dpu = function (defectCount, units) { return units > 0 ? defectCount / units : NaN; };
  C.ppm = function (defective, units) { return units > 0 ? defective / units * 1e6 : NaN; };
  /* Defect escape rate. Boundary: a defect escapes when it passes the last detection point you chose (here, the shipping gate).
     Denominator: all defective units that reached or passed the point where they could have been caught = escaped + caught. */
  C.escapeRate = function (escaped, caught) { var d = escaped + caught; return d > 0 ? escaped / d * 100 : NaN; };
  C.meanResponse = function (times) { return times.length ? times.reduce(function (a, b) { return a + b; }, 0) / times.length : NaN; };
  /* Containment effectiveness, definition used on this site: defective units found inside the containment scope
     over all defective units made during the event (found in scope + escaped). */
  C.containment = function (foundInScope, escapedFromEvent) { var d = foundInScope + escapedFromEvent; return d > 0 ? foundInScope / d * 100 : NaN; };
  /* Repeat abnormality rate: events of a cause already closed within the look-back period / all events in the period. */
  C.repeatRate = function (repeats, events) { return events > 0 ? repeats / events * 100 : NaN; };
  C.copq = function (o) { return (o.scrap || 0) + (o.rework || 0) + (o.inspection || 0) + (o.warranty || 0) + (o.other || 0); };
  C.copqScrap = function (units, costEach, salvageEach) { return units * (costEach - (salvageEach || 0)); };
  C.availability = function (plannedMin, downMin) { return plannedMin > 0 ? (plannedMin - downMin) / plannedMin * 100 : NaN; };
  C.performance = function (idealCycleMin, totalCount, runMin) { return runMin > 0 ? idealCycleMin * totalCount / runMin * 100 : NaN; };
  C.quality = function (goodCount, totalCount) { return totalCount > 0 ? goodCount / totalCount * 100 : NaN; };
  C.oee = function (a, p, q) { return a * p * q / 10000; };
  /* Cost of waiting: units built on top of a defect before it is found = rate * detection delay. */
  C.unitsAtRisk = function (ratePerHour, delayMin) { return ratePerHour * delayMin / 60; };
  /* Detection-system trade-off from counts of a test on known-good and known-bad units. */
  C.detection = function (tp, fn, fp, tn) {
    return { sensitivity: tp + fn > 0 ? tp / (tp + fn) * 100 : NaN, falseAlarmRate: fp + tn > 0 ? fp / (fp + tn) * 100 : NaN, precision: tp + fp > 0 ? tp / (tp + fp) * 100 : NaN, miss: tp + fn > 0 ? fn / (tp + fn) * 100 : NaN };
  };
  /* Process capability. Cp compares spread to tolerance; Cpk also penalises an off-centre mean. Needs a stable process. */
  C.cpk = function (mean, sd, lsl, usl) { return { cp: (usl - lsl) / (6 * sd), cpk: Math.min((usl - mean) / (3 * sd), (mean - lsl) / (3 * sd)) }; };
  /* Individuals chart limits from the average moving range (d2 = 1.128). Control limits are computed from the data, not from the drawing. */
  C.individualsLimits = function (xs) {
    var n = xs.length, m = xs.reduce(function (a, b) { return a + b; }, 0) / n, mr = 0; for (var i = 1; i < n; i++) mr += Math.abs(xs[i] - xs[i - 1]); mr /= (n - 1);
    var sig = mr / 1.128; return { mean: m, ucl: m + 3 * sig, lcl: m - 3 * sig, sigma: sig, mr: mr };
  };
})(typeof window !== 'undefined' ? window : globalThis);
