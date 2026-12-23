/* Shared core: seeded random numbers and input checking. */
(function (g) {
  var JD = g.JD = g.JD || {};
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  JD.rng = mulberry32;
  var C = JD.calc = JD.calc || {};
  C.round = function (x, dp) { var k = Math.pow(10, dp == null ? 2 : dp); return Math.round((x + Number.EPSILON) * k) / k; };
  function num(x) { return typeof x === 'number' ? x : parseFloat(x); }
  C.num = num;
  C.check = function (spec, v) { /* spec: [[key,label,{min,max,gt,int}]] -> {ok, errors, vals} */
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
  C.list = function (s) { return String(s).split(/[,\s;]+/).filter(function (x) { return x !== ''; }).map(Number); };
})(typeof window !== 'undefined' ? window : globalThis);
