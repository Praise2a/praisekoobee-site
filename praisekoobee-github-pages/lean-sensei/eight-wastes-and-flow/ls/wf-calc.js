/* Flow and waste calculations. Used by calculators, simulator read-outs, assessments and the capstone. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc = JD.calc || {};
  C.leadTime = function (wip, tp) { return tp > 0 ? wip / tp : NaN; };                    /* Little's Law, steady state: LT = WIP / throughput */
  C.wipFor = function (lt, tp) { return lt * tp; };
  C.vaRatio = function (va, lt) { return lt > 0 ? va / lt * 100 : NaN; };
  C.carry = function (wipRemoved, cost, rate) { var cap = wipRemoved * cost; return { capital: cap, perYear: cap * rate / 100 }; };
  C.floor = function (wipRemoved, perRack, m2) { var racks = wipRemoved / perRack; return { racks: racks, area: racks * m2 }; };
  C.takt = function (availMin, demand) { return demand > 0 ? availMin * 60 / demand : NaN; };    /* seconds */
  C.load = function (workSec, taktSec) { return taktSec > 0 ? workSec / taktSec * 100 : NaN; };
  C.growth = function (releaseRate, pullRate, hours) { return (releaseRate - pullRate) * hours; };
  C.walk = function (before, after, cycles) { var s = before - after; return { saved: s, perDayKm: s * cycles / 1000 }; };
  C.batchDelay = function (k, ratePerH) { return ratePerH > 0 ? (k - 1) / (2 * ratePerH) : NaN; };  /* average wait for a transfer batch of k to form, hours */
  C.stats = function (a) { var n = a.length, m = a.reduce(function (x, y) { return x + y; }, 0) / n, v = a.reduce(function (x, y) { return x + (y - m) * (y - m); }, 0) / n; return { n: n, mean: m, sd: Math.sqrt(v), cv: m ? Math.sqrt(v) / m * 100 : NaN, max: Math.max.apply(null, a), min: Math.min.apply(null, a) }; };
  C.craneUtil = function (moves, minPerMove, availMin) { return availMin > 0 ? moves * minPerMove / availMin * 100 : NaN; };
  C.pct = function (a, b) { return b ? a / b * 100 : NaN; };
})(typeof window !== 'undefined' ? window : globalThis);
