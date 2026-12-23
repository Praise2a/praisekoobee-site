/* Serial line flow simulation: stations in series, finite buffers, optional random processing times.
   Used for starvation and blocking, bottleneck migration and variability exercises.
   Departure rule: job n leaves station i when it has finished AND job n-b-1 has started at station i+1
   (b = buffer slots between i and i+1). Station 1 is never starved; the last station never blocks. */
(function (g) {
  var LB = g.LB = g.LB || {};
  var F = LB.flow = {};
  F.simulate = function (cfg) {
    var m = cfg.times.length, N = cfg.jobs || 2000, warm = cfg.warmup != null ? cfg.warmup : Math.floor(N / 5);
    var cv = cfg.cv || 0, rand = LB.methods.rng(cfg.seed == null ? 1 : cfg.seed), buf = cfg.buffers || [];
    function draw(mean) { // gamma-like: use lognormal with matching mean and cv, common random numbers via order
      if (!cv) return mean;
      var s2 = Math.log(1 + cv * cv), mu = Math.log(mean) - s2 / 2;
      var u1 = Math.max(rand(), 1e-12), u2 = rand(), z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      return Math.exp(mu + Math.sqrt(s2) * z);
    }
    var p = [], S = [], D = [], i, n;
    for (n = 0; n < N; n++) { p[n] = []; for (i = 0; i < m; i++) p[n][i] = draw(cfg.times[i] / ((cfg.parallel && cfg.parallel[i]) || 1)); }
    for (n = 0; n < N; n++) { S[n] = []; D[n] = []; }
    var busy = []; for (i = 0; i < m; i++) busy.push(0);
    for (n = 0; n < N; n++) {
      for (i = 0; i < m; i++) {
        var arrive = i === 0 ? 0 : D[n][i - 1];
        var free = n > 0 ? D[n - 1][i] : 0;
        S[n][i] = Math.max(arrive, free);
      }
      for (i = 0; i < m; i++) {
        var fin = S[n][i] + p[n][i], d = fin;
        if (i < m - 1) {
          var b = buf[i] == null ? Infinity : buf[i];
          if (isFinite(b) && n - b - 1 >= 0) d = Math.max(fin, S[n - b - 1][i + 1]);
        }
        D[n][i] = d;
        // S for the next station of this job depends on D[n][i]; but D[n][i] depends on S[n-b-1][i+1] (earlier job): consistent
        if (i < m - 1) S[n][i + 1] = Math.max(D[n][i], n > 0 ? D[n - 1][i + 1] : 0);
        if (n >= warm) busy[i] += p[n][i];
      }
    }
    var t0 = D[warm - 1 >= 0 ? warm - 1 : 0][m - 1], t1 = D[N - 1][m - 1];
    var thr = (N - 1 - (warm - 1 >= 0 ? warm - 1 : 0)) / (t1 - t0);
    var util = busy.map(function (b) { return b / (t1 - t0) * 100; });
    var out = { throughput: thr, utilization: util, jobs: N };
    if (cfg.trace) { out.S = S; out.D = D; out.p = p; }
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
