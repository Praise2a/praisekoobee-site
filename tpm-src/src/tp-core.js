/* Total Productive Maintenance academy: calculation library. Pure functions, no DOM. Used by the calculators, lessons, simulator read-outs,
   assessments, case studies and capstone, and tested in tests/unit.test.js. Times are in the unit the caller passes unless a name says otherwise.
   Definitions used throughout the course (stated so every number can be checked):
   - Planned production time (PPT) = operations time minus planned stops (planned maintenance windows, breaks, meetings, no orders).
   - Operating time = PPT minus availability losses (breakdowns, setups and adjustments, and other unplanned stops longer than the minor-stop limit).
   - Availability = operating time / PPT. Performance = ideal cycle time x total count / operating time. Quality = good count / total count.
   - OEE = A x P x Q = fully productive time / PPT. OOE uses operations time, TEEP uses calendar time (as in the Lean Sensei OEE course).
   - MTBF = relevant operating time / number of failures. MTTR here = total time to restore / number of repairs, from the stop to the hand-back to production,
     unless a function says it uses active repair time only. */
(function (g) {
  var JD = g.JD = g.JD || {}, T = JD.tpm = JD.tpm || {};
  var fin = function (x) { return typeof x === 'number' && isFinite(x); };
  T.r = function (x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + Number.EPSILON) * k) / k; };

  /* ---------- OEE and its factors ---------- */
  T.availability = function (operating, ppt) { return ppt > 0 ? operating / ppt * 100 : NaN; };
  T.performance = function (ict, total, operating) { return operating > 0 ? ict * total / operating * 100 : NaN; };
  T.quality = function (good, total) { return total > 0 ? good / total * 100 : NaN; };
  T.oeeFactors = function (a, p, q) { return a * p * q / 10000; };
  /* Full OEE from a production record. v: {ppt, down, ict, total, good}; times in one unit (minutes in the course). */
  T.oee = function (v) {
    var op = v.ppt - v.down, A = T.availability(op, v.ppt), P = T.performance(v.ict, v.total, op), Q = T.quality(v.good, v.total), fpt = v.ict * v.good;
    return { op: op, A: A, P: P, Q: Q, OEE: T.oeeFactors(A, P, Q), fpt: fpt, netOp: v.ict * v.total, speedLoss: op - v.ict * v.total, qualityLoss: v.ict * (v.total - v.good), check: fpt / v.ppt * 100 };
  };
  T.ooe = function (fpt, ops) { return ops > 0 ? fpt / ops * 100 : NaN; };
  T.teep = function (fpt, cal) { return cal > 0 ? fpt / cal * 100 : NaN; };
  /* Six Big Losses in time. l: {breakdown, setup, minor, speed, defect, startup} (time); ppt. Returns the OEE waterfall. Minor stops and reduced
     speed are performance losses; defects and startup losses are quality losses expressed as the ideal time spent on the bad parts. */
  T.sixLosses = function (ppt, l) {
    var avail = ppt - l.breakdown - l.setup, net = avail - l.minor - l.speed, fp = net - l.defect - l.startup;
    return { ppt: ppt, operating: avail, netOperating: net, fullyProductive: fp, A: avail / ppt * 100, P: avail > 0 ? net / avail * 100 : NaN, Q: net > 0 ? fp / net * 100 : NaN, OEE: fp / ppt * 100 };
  };

  /* ---------- reliability measures ---------- */
  T.mtbf = function (opTime, failures) { return failures > 0 ? opTime / failures : Infinity; };
  T.mttr = function (repairTime, repairs) { return repairs > 0 ? repairTime / repairs : NaN; };
  T.failureRate = function (failures, opTime) { return opTime > 0 ? failures / opTime : NaN; };
  T.reliabilityExp = function (t, mtbf) { return Math.exp(-t / mtbf); };
  T.weibullR = function (t, beta, eta) { return t <= 0 ? 1 : Math.exp(-Math.pow(t / eta, beta)); };
  T.weibullH = function (t, beta, eta) { return beta / eta * Math.pow(Math.max(t, 1e-9) / eta, beta - 1); };
  T.weibullMean = function (beta, eta) { return eta * gammaFn(1 + 1 / beta); };
  function gammaFn(z) { /* Lanczos approximation, good to about 1e-10 for z > 0.5 */
    if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gammaFn(1 - z));
    var p = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    z -= 1; var x = 0.99999999999980993; for (var i = 0; i < 8; i++) x += p[i] / (z + i + 1); var t = z + 7.5; return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
  }
  T.gamma = gammaFn;
  /* Availability definitions. Each uses a different time boundary; see lesson 2.8. */
  T.inherentAvail = function (mtbf, mttrActive) { return mtbf + mttrActive > 0 ? mtbf / (mtbf + mttrActive) * 100 : NaN; };
  T.achievedAvail = function (mtbm, mActive) { return mtbm + mActive > 0 ? mtbm / (mtbm + mActive) * 100 : NaN; };
  T.operationalAvail = function (uptime, downtime) { return uptime + downtime > 0 ? uptime / (uptime + downtime) * 100 : NaN; };
  /* Mean time between maintenance from corrective and preventive counts over an operating time. */
  T.mtbm = function (opTime, corrective, preventive) { var n = corrective + preventive; return n > 0 ? opTime / n : Infinity; };
  /* Mean active maintenance time weighted by frequency. */
  T.meanActive = function (nc, mc, np, mp) { var n = nc + np; return n > 0 ? (nc * mc + np * mp) / n : NaN; };
  /* Series system: every element must work. Parallel (redundant): one is enough. */
  T.series = function (rs) { return rs.reduce(function (a, r) { return a * r; }, 1); };
  T.parallel = function (rs) { return 1 - rs.reduce(function (a, r) { return a * (1 - r); }, 1); };

  /* ---------- downtime and maintenance performance ---------- */
  T.downtime = function (events) { return events.reduce(function (a, e) { return a + e; }, 0); };
  T.downtimeCost = function (minutes, unitsPerMin, margin, repairCost) { return minutes * unitsPerMin * margin + (repairCost || 0); };
  T.pmCompliance = function (doneOnTime, scheduled) { return scheduled > 0 ? doneOnTime / scheduled * 100 : NaN; };
  T.scheduleCompliance = function (hoursDoneAsScheduled, hoursScheduled) { return hoursScheduled > 0 ? hoursDoneAsScheduled / hoursScheduled * 100 : NaN; };
  T.emergencyPct = function (emergencyHours, totalHours) { return totalHours > 0 ? emergencyHours / totalHours * 100 : NaN; };
  T.plannedPct = function (plannedHours, totalHours) { return totalHours > 0 ? plannedHours / totalHours * 100 : NaN; };
  T.backlogWeeks = function (backlogHours, crewHoursPerWeek) { return crewHoursPerWeek > 0 ? backlogHours / crewHoursPerWeek : NaN; };
  T.repeatRate = function (repeatFailures, failures) { return failures > 0 ? repeatFailures / failures * 100 : NaN; };
  T.wrenchTime = function (handsOnHours, paidHours) { return paidHours > 0 ? handsOnHours / paidHours * 100 : NaN; };
  T.labourUtil = T.wrenchTime;
  /* Maintenance cost from its parts. c: {labourHours, rate, overtimeHours, otPremium, parts, contractors, other} */
  T.maintCost = function (c) { var lab = c.labourHours * c.rate + (c.overtimeHours || 0) * c.rate * (c.otPremium == null ? 0.5 : c.otPremium); return { labour: lab, total: lab + (c.parts || 0) + (c.contractors || 0) + (c.other || 0) }; };
  T.costPerUnit = function (cost, goodUnits) { return goodUnits > 0 ? cost / goodUnits : NaN; };
  T.costPctRAV = function (annualCost, rav) { return rav > 0 ? annualCost / rav * 100 : NaN; };

  /* ---------- risk and criticality ---------- */
  T.rpn = function (s, o, d) { return s * o * d; };
  /* Criticality: weighted sum of consequence scores (1 to 5) times likelihood (1 to 5). weights default to the course matrix. */
  T.CRIT_W = { safety: 3, environment: 2, quality: 2, production: 3, cost: 1 };
  T.criticality = function (v, w) {
    w = w || T.CRIT_W; v = Object.assign({}, v); if (v.env == null && v.environment != null) v.env = v.environment; if (v.environment == null) v.environment = v.env; var cons = 0, wsum = 0; Object.keys(w).forEach(function (k) { cons += (v[k] || 0) * w[k]; wsum += 5 * w[k]; });
    var redundant = !!v.redundant, conseq = cons / wsum * 5 * (redundant ? 0.6 : 1), score = conseq * (v.likelihood || 1);
    var cls = (v.safety >= 4 || v.env >= 4 || v.environment >= 4) ? 'A' : score >= 12 ? 'A' : score >= 6 ? 'B' : 'C';
    return { consequence: conseq, score: score, cls: cls };
  };

  /* ---------- spare parts ---------- */
  T.reorderPoint = function (usePerDay, leadDays, safety) { return usePerDay * leadDays + (safety || 0); };
  T.eoq = function (annualDemand, orderCost, holdingCost) { return holdingCost > 0 ? Math.sqrt(2 * annualDemand * orderCost / holdingCost) : NaN; };
  T.poissonCdf = function (k, mu) { var s = 0, t = Math.exp(-mu); for (var i = 0; i <= k; i++) { s += t; t = t * mu / (i + 1); } return Math.min(1, s); };
  /* Probability that more failures occur during one replenishment lead time than the spares held (a stockout), for a constant failure rate. */
  T.stockoutRisk = function (failuresPerYear, leadDays, spares) { var mu = failuresPerYear * leadDays / 365; return 1 - T.poissonCdf(spares, mu); };
  /* Spares needed to keep the stockout risk at or below a target. */
  T.sparesFor = function (failuresPerYear, leadDays, target) { for (var s = 0; s < 50; s++) if (T.stockoutRisk(failuresPerYear, leadDays, s) <= target) return s; return 50; };

  /* ---------- maintenance strategy maths ---------- */
  /* Age replacement with a Weibull life: cost per unit operating time when replacing at age Tp or on failure (Barlow and Proschan model). */
  T.ageReplCost = function (Tp, beta, eta, cp, cf) {
    var n = 400, dt = Tp / n, area = 0; for (var i = 0; i < n; i++) { var t0 = i * dt, t1 = t0 + dt; area += (T.weibullR(t0, beta, eta) + T.weibullR(t1, beta, eta)) / 2 * dt; }
    var R = T.weibullR(Tp, beta, eta); return (cp * R + cf * (1 - R)) / area;
  };
  T.runToFailureCost = function (beta, eta, cf) { return cf / T.weibullMean(beta, eta); };
  T.optimalAge = function (beta, eta, cp, cf) {
    var best = { T: Infinity, cost: T.runToFailureCost(beta, eta, cf) }; if (beta <= 1 || cp >= cf) return best;
    for (var k = 1; k <= 300; k++) { var tp = eta * k / 100, c = T.ageReplCost(tp, beta, eta, cp, cf); if (c < best.cost) best = { T: tp, cost: c }; }
    return best;
  };
  /* P-F interval: probability that at least one of n inspections inside the P-F window detects the defect, each with probability p. */
  T.detectProb = function (pf, interval, p) { if (interval <= 0) return NaN; var n = Math.floor(pf / interval); return 1 - Math.pow(1 - p, n); };
  T.inspectionInterval = function (pf, n) { return n > 0 ? pf / n : NaN; };
  /* Lifecycle cost: present value of a capital cost plus yearly costs over n years at rate r (percent). */
  T.npv = function (capex, yearly, years, ratePct, salvage) { var r = ratePct / 100, pv = capex; for (var y = 1; y <= years; y++) pv += yearly / Math.pow(1 + r, y); if (salvage) pv -= salvage / Math.pow(1 + r, years); return pv; };
  T.crf = function (ratePct, years) { var r = ratePct / 100; return r === 0 ? 1 / years : r * Math.pow(1 + r, years) / (Math.pow(1 + r, years) - 1); };
  T.eac = function (pv, ratePct, years) { return pv * T.crf(ratePct, years); };
  T.payback = function (invest, savingPerYear) { return savingPerYear > 0 ? invest / savingPerYear : Infinity; };
  /* Pareto: items [[label, value]] sorted descending with cumulative percent. */
  T.pareto = function (items) { var tot = items.reduce(function (a, i) { return a + i[1]; }, 0), cum = 0; return items.slice().sort(function (a, b) { return b[1] - a[1]; }).map(function (i) { cum += i[1]; return { label: i[0], value: i[1], pct: tot ? i[1] / tot * 100 : 0, cum: tot ? cum / tot * 100 : 0 }; }); };
  /* Skills matrix coverage: rows of levels 0-4 per task; coverage = people at level 3 or above per task versus a target. */
  T.skillsCover = function (matrix, target) { return matrix[0].map(function (_, j) { var n = matrix.filter(function (r) { return r[j] >= 3; }).length; return { task: j, qualified: n, gap: Math.max(0, target - n) }; }); };
  /* Weekly maintenance capacity check: hours of planned work against crew hours in the window. */
  T.windowLoad = function (jobs, crew, windowHours) { var need = jobs.reduce(function (a, j) { return a + j.hours * (j.people || 1); }, 0), have = crew * windowHours; return { need: need, have: have, overflow: Math.max(0, need - have), load: have > 0 ? need / have * 100 : NaN }; };

  /* ---------- the illustrative reference line used in lessons, cases and the capstone ---------- */
  /* Tube Mill 2 (illustrative): one week, two 8-hour shifts, five days, 30 min of breaks a shift. Ideal rate 10 tubes a minute (cycle 0.1 min). */
  T.REF = { shifts: 2, shiftMin: 480, breakMin: 30, days: 5, ict: 0.1, breakdown: 420, setup: 270, minor: 410, total: 31200, scrapRun: 620, scrapStart: 280, failures: 9, repairs: 9, margin: 14, labourRate: 85 };
  T.refWeek = function () {
    var R = T.REF, ops = R.shifts * R.shiftMin * R.days, ppt = ops - R.shifts * R.breakMin * R.days, down = R.breakdown + R.setup, op = ppt - down, good = R.total - R.scrapRun - R.scrapStart;
    var o = T.oee({ ppt: ppt, down: down, ict: R.ict, total: R.total, good: good });
    return { ops: ops, ppt: ppt, down: down, op: op, good: good, total: R.total, oee: o, mtbf: T.mtbf(op, R.failures), mttr: T.mttr(R.breakdown, R.repairs) };
  };
})(typeof window !== 'undefined' ? window : globalThis);
