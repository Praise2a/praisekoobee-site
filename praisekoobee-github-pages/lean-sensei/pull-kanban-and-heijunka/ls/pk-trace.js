/* Period-by-period trace of the push system and the kanban loop in pk-model.js, for the 3D plant.
   It repeats the arithmetic of runPush and runPull step by step and records what is where each period, so the 3D view shows exactly the numbers the model returns.
   tests: pk-trace.test.js checks that wip, delivered and short equal P.compare for many settings. All figures are illustrative. */
(function (g) {
  var JD = g.JD = g.JD || {}, C = JD.calc, P = JD.pk;
  /* returns { ok, mode, o, demand, steps:[{t,d,x,short,stock,arrived,started,pipe,inUse,free,wip}], result:{wip,delivered,demand,short,fill,avg,peak,starved} } */
  P.trace = function (o, mode) {
    o = Object.assign({}, P.DEFAULTS, o || {}); var e = P.check(o); if (e.length) return { ok: false, errors: e };
    var dem = P.demand(o.D, o.v, o.n, o.seed), steps = [], wip = [], deliv = 0, need = 0, short = 0, peak = 0, starved = 0, S, pipe = [], t;
    if (mode === 'push') {
      var L = o.L, r = o.D * o.rate / 100; S = o.D * o.L; for (var i = 0; i < L; i++) pipe.push(o.D);
      for (t = 0; t < dem.length; t++) {
        var arr = pipe.shift(); S += arr; pipe.push(r); var d = dem[t], x = Math.min(S, d); S -= x; deliv += x; need += d; short += d - x; if (x < d) starved++;
        var w = S + C.sum(pipe); wip.push(w); if (w > peak) peak = w;
        steps.push({ t: t, d: d, x: x, short: d - x, stock: S, arrived: arr, started: r, pipe: pipe.slice(), inUse: 0, free: 0, wip: w });
      }
    } else {
      var K = o.K, Cq = o.C; S = Math.min(K, Math.ceil(o.D * o.L / Cq)) * Cq;
      for (t = 0; t < dem.length; t++) {
        var got = 0; pipe = pipe.filter(function (c) { if (c <= t) { S += Cq; got++; return false; } return true; });
        var d2 = dem[t], x2 = Math.min(S, d2); S -= x2; deliv += x2; need += d2; short += d2 - x2; if (x2 < d2) starved++;
        var inUse = Math.ceil(S / Cq - 1e-9) + pipe.length, started = 0; while (inUse < K && started < o.cap) { pipe.push(t + o.L); inUse++; started++; }
        var w2 = S + pipe.length * Cq; wip.push(w2); if (w2 > peak) peak = w2;
        steps.push({ t: t, d: d2, x: x2, short: d2 - x2, stock: S, arrived: got, started: started, pipe: pipe.slice(), inUse: inUse, free: K - inUse, wip: w2 });
      }
    }
    return { ok: true, mode: mode, o: o, demand: dem, steps: steps, result: { wip: wip, delivered: deliv, demand: need, short: short, fill: need ? deliv / need * 100 : 100, avg: C.sum(wip) / wip.length, peak: peak, starved: starved } };
  };
  /* the smallest number of cards that keeps the fill rate at or above target (percent), searched with the same model; null when even 1.5x the sized loop cannot */
  P.fewestCards = function (o, target) { target = target == null ? 98 : target; var top = Math.max(2, Math.ceil(o.D * o.L * 3 / o.C)); for (var k = 1; k <= top; k++) { var r = P.compare(Object.assign({}, o, { K: k })); if (r.ok && r.pull.fill >= target) return { cards: k, fill: r.pull.fill, avg: r.pull.avg }; } return null; };
})(typeof window !== 'undefined' ? window : globalThis);
