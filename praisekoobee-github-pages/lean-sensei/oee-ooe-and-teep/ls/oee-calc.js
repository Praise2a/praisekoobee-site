/* OEE calculation logic. Used by the calculators, the simulator read-outs, the assessments and the capstone. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc = JD.calc || {};
  var pc = function (x) { return x * 100; };
  C.availability = function (operating, planned) { return planned > 0 ? operating / planned * 100 : NaN; };
  C.performanceCT = function (idealCycle, units, operating) { return operating > 0 ? idealCycle * units / operating * 100 : NaN; };   /* idealCycle and operating in the same time unit */
  C.performanceRate = function (actualRate, idealRate) { return idealRate > 0 ? actualRate / idealRate * 100 : NaN; };
  C.quality = function (good, total) { return total > 0 ? good / total * 100 : NaN; };
  C.oeeFactors = function (a, p, q) { return a * p * q / 10000; };                          /* percentages in, percentage out */
  C.oeeTime = function (fpt, ppt) { return ppt > 0 ? fpt / ppt * 100 : NaN; };
  C.ooe = function (fpt, ops) { return ops > 0 ? fpt / ops * 100 : NaN; };
  C.teep = function (fpt, cal) { return cal > 0 ? fpt / cal * 100 : NaN; };
  C.utilization = function (ppt, cal) { return cal > 0 ? ppt / cal * 100 : NaN; };
  /* The full bridge from calendar time to fully productive time, from the log inputs. */
  C.bridge = function (v) {
    var cal = v.cal, ops = cal - v.closure, ppt = ops - v.planned, ot = ppt - v.unplanned, rate = ot > 0 ? v.cast / ot : NaN;
    var P = rate / v.ideal, good = v.cast - v.crop - v.down, Q = v.cast > 0 ? good / v.cast : NaN, nop = v.cast / v.ideal, fpt = good / v.ideal;
    return { cal: cal, ops: ops, ppt: ppt, ot: ot, rate: rate, A: ot / ppt * 100, P: P * 100, Q: Q * 100, good: good, nop: nop, fpt: fpt, OEE: fpt / ppt * 100, OOE: fpt / ops * 100, util: ppt / cal * 100, TEEP: fpt / cal * 100 };
  };
  /* Loss hours by Nakajima category from the same inputs (breakdown, setup/adjustment, minor stops and speed share the performance gap). */
  C.perfLoss = function (ot, nop) { return ot - nop; };
  C.qualityLoss = function (nop, fpt) { return nop - fpt; };
  /* Availability from reliability: MTBF and MTTR. Simple steady-state ratio, assumes repairs restore full running. */
  C.availMTBF = function (mtbf, mttr) { return mtbf + mttr > 0 ? mtbf / (mtbf + mttr) * 100 : NaN; };
  /* OEE needed to meet a demand in a given planned production time at an ideal rate. */
  C.oeeNeeded = function (demand, ideal, ppt) { return ideal * ppt > 0 ? demand / (ideal * ppt) * 100 : NaN; };
  /* Good output from planned time, OEE and ideal rate. */
  C.goodOutput = function (ppt, oee, ideal) { return ppt * oee / 100 * ideal; };
  /* Time-weighted OEE across assets: sum of fully productive time over sum of planned production time. A plain average of OEE is wrong when planned times differ. */
  C.aggregate = function (rows) { var f = 0, p = 0; rows.forEach(function (r) { f += r.oee / 100 * r.ppt; p += r.ppt; }); return p > 0 ? f / p * 100 : NaN; };
  /* Release planned hours (longer sequences, SMED): unplanned loss stays, P and Q unchanged. Hours released move into PPT and operating time. */
  C.release = function (v) {
    var ppt1 = v.ppt + v.released, ot1 = v.ot + v.released, f0 = v.ot * v.P / 100 * v.Q / 100, f1 = ot1 * v.P / 100 * v.Q / 100;
    return { ppt1: ppt1, ot1: ot1, fpt0: f0, fpt1: f1, A0: v.ot / v.ppt * 100, A1: ot1 / ppt1 * 100, OEE0: f0 / v.ppt * 100, OEE1: f1 / ppt1 * 100, OOE0: f0 / v.ops * 100, OOE1: f1 / v.ops * 100, TEEP0: f0 / v.cal * 100, TEEP1: f1 / v.cal * 100, extraH: f1 - f0 };
  };
  /* High-mix, low-volume: rows of {ct (ideal min per piece), made, scrap}. Everything is converted to hours at each part's own ideal cycle time before adding. */
  C.mix = function (rows) {
    var n = 0, good = 0, nop = 0, fpt = 0, rs = 0;
    rows.forEach(function (r) { n += r.made; good += r.made - r.scrap; nop += r.made * r.ct / 60; fpt += (r.made - r.scrap) * r.ct / 60; rs += 60 / r.ct; });
    return { made: n, good: good, nop: nop, fpt: fpt, rate: nop > 0 ? n / nop : NaN, avgCt: n > 0 ? nop * 60 / n : NaN, plainRate: rs / rows.length, Q: nop > 0 ? fpt / nop * 100 : NaN };
  };
  /* Ideal cycle time standard for one part: programmed cycle plus handling plus tool-index time, all per piece, in minutes. */
  C.idealCT = function (cycle, handling, index) { return cycle + handling + index; };
  C.weeksToYear = function (perWeek, weeks) { return perWeek * (weeks == null ? 52 : weeks); };
  C.pct = pc;
})(typeof window !== 'undefined' ? window : globalThis);
