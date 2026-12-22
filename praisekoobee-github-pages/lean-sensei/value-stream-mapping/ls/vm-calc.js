/* Calculation functions for the value stream mapping chapter. No DOM. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc = JD.calc || {};
  C.takt = function (avail, demand) { return demand > 0 ? avail / demand : NaN; };
  C.invDays = function (qty, dem) { return qty / dem; };
  C.sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
  C.pce = function (va, lt) { return va / lt * 100; };
  C.capacity = function (avail, up, interval, co, batch, scrap) { return avail * up / 100 / (interval + (batch > 0 ? co / batch : 0)) * (1 - (scrap || 0) / 100); };
  C.little = function (thr, flow) { return thr * flow; };
  C.round = C.round || function (x, d) { var k = Math.pow(10, d == null ? 2 : d); return Math.round((x + Number.EPSILON) * k) / k; };
})(typeof window !== 'undefined' ? window : globalThis);
