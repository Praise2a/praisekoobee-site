// Teaching models. All worksheet inputs are finite, complete numeric rows.
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const variance = (a) => {
  const m = mean(a);
  return a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1);
};
const sd = (a) => Math.sqrt(variance(a));
const seq = (n) => Array.from({ length: n }, (_, i) => i);
const diff = (x) => x.slice(1).map((v, i) => v - x[i]);
const check = (v, msg) => {
  if (!v) throw Error(msg);
};
const N = (x) => jStat.normal.cdf(x, 0, 1),
  Z = (p) => jStat.normal.inv(p, 0, 1);
function quant(a, p) {
  let b = [...a].sort((x, y) => x - y),
    k = p * (a.length - 1),
    i = Math.floor(k);
  return b[i] + (k - i) * ((b[i + 1] ?? b[i]) - b[i]);
}
function forecast(x, p, d, q, h) {
  const y = d ? diff(x) : x,
    m = mean(y),
    z = y.map((v) => v - m);
  let best;
  // Conditional residuals with zero initial innovation and sample mean fixed.
  for (let i = p ? -19 : 0; i <= (p ? 19 : 0); i++)
    for (let j = q ? -19 : 0; j <= (q ? 19 : 0); j++) {
      let e = 0,
        s = 0,
        a = i / 20,
        b = j / 20;
      for (let t = 1; t < z.length; t++) {
        e = z[t] - a * z[t - 1] - b * e;
        s += e * e;
      }
      if (!best || s < best.s) best = { s, a, b, e };
    }
  let { a, b, e } = best,
    last = z.at(-1),
    v = x.at(-1);
  return {
    a,
    b,
    f: seq(h).map(() => {
      last = a * last + b * e;
      e = 0;
      v = (d ? v : 0) + m + last;
      return v;
    }),
  };
}
export function calculate(k, rows, args) {
  const [a, b, c, d, e] = args,
    cols = rows[0]?.map((_, i) => rows.map((r) => r[i])) || [],
    [x, y] = cols,
    n = rows.length;
  const result = (stats, series, label, detail = [], head = []) => ({
    stats,
    series,
    label,
    detail,
    head,
  });
  if (k === "agreement") {
    let seed = d,
      random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let sheet = [];
    for (let t = 1; t <= c; t++)
      for (let j = 1; j <= b; j++) {
        let order = seq(a);
        for (let i = a - 1; i > 0; i--) {
          let r = Math.floor(random() * (i + 1));
          [order[r], order[i]] = [order[i], order[r]];
        }
        order.forEach((i) => sheet.push([i + 1, "", j, "", t]));
      }
    return result(
      { "Ratings required": sheet.length, "Ratings per coupon": b * c },
      sheet.map((r) => r[0]),
      "Coupon in inspection order",
      sheet,
      ["Coupon", "Rating", "Appraiser", "Standard", "Trial"],
    );
  }
  if (k === "size") {
    let count = 2;
    const conf = (i) => 1 - a ** i - i * (1 - a) * a ** (i - 1);
    while (conf(count) < b && count < 200000) count++;
    return result(
      {
        "Minimum n": count,
        Confidence: conf(count),
        "At n − 1": conf(count - 1),
      },
      seq(count).map((i) => conf(i + 1)),
      "Confidence by sample size",
    );
  }
  if (/^(rate|eq|design)/.test(k)) {
    if (k.startsWith("eq"))
      check(
        Math.abs(d) < c,
        "Choose a true difference inside the equivalence margin.",
      );
    const power = (m) => {
      const z = Z(0.975);
      if (k.startsWith("eq")) {
        const se = b * Math.sqrt((k === "eq2" ? 2 : 1) / m),
          limit = c - Z(0.95) * se;
        return Math.max(0, N((limit - d) / se) - N((-limit - d) / se));
      }
      let u;
      if (k.startsWith("rate")) {
        const s = Math.sqrt((k === "rate1" ? c : b + c) / m),
          w = z * Math.sqrt((k === "rate1" ? b : b + c) / m);
        return N((-w - c + b) / s) + N((c - b - w) / s);
      }
      const runs = k === "design1" ? 2 ** b : k === "design2" ? 4 * b : b ** c;
      u = (e * Math.sqrt((m * runs) / (k === "design3" ? 2 * b : 4))) / d;
      return N(-z - u) + N(u - z);
    };
    let m = 1;
    while (power(m) < 0.8 && m <= 100000) m++;
    const total =
      k === "design1"
        ? 2 ** b * a
        : k === "design2"
          ? 4 * b * a
          : k === "design3"
            ? a * b ** c
            : k === "eq4" || k === "eq2"
              ? 2 * a
              : a;
    const grid = seq(60).map((i) =>
      Math.ceil(((i + 1) * Math.max(a, Math.min(m, 100000))) / 60),
    );
    return result(
      {
        Power: power(a),
        [k.startsWith("rate")
          ? "Exposure per observed rate"
          : "Total observations"]: total,
        "Input needed for 80% power": m > 100000 ? ">100000" : m,
      },
      grid.map(power),
      "Power vs increasing exposure or replication",
      grid.map((v) => [v, power(v)]),
      ["Input", "Power"],
    );
  }
  check(n >= 4 && n <= 300, "Use 4–300 complete rows.");
  if (k === "items") {
    check(cols.length >= 2, "Enter at least two item columns.");
    const alpha = (cs) => {
      let r = cs.length;
      return (
        (r / (r - 1)) *
        (1 -
          cs.reduce((s, v) => s + variance(v), 0) /
            variance(seq(n).map((i) => cs.reduce((s, v) => s + v[i], 0))))
      );
    };
    const v = cols.map(variance);
    return result(
      { "Cronbach α": alpha(cols), Items: cols.length },
      v,
      "Variance by item",
      cols.map((_, i) => [
        i + 1,
        v[i],
        cols.length > 2 ? alpha(cols.filter((_, j) => i !== j)) : "—",
      ]),
      ["Item", "Variance", "α if removed"],
    );
  }
  if (k === "runs") {
    const signs = x.filter((v) => v !== a).map((v) => v > a),
      u = signs.filter(Boolean).length,
      v = signs.length - u,
      t = u + v;
    check(u && v, "Include values on both sides of the cut.");
    const r = signs.filter((s, i) => s !== signs[i - 1]).length,
      m = 1 + (2 * u * v) / t,
      z =
        (r - m) / Math.sqrt((2 * u * v * (2 * u * v - t)) / (t * t * (t - 1)));
    return result(
      {
        Runs: r,
        Expected: m,
        "Approx. p": 2 * N(-Math.abs(z)),
        "Ties omitted": n - t,
      },
      x,
      "Reading in production order",
    );
  }
  if (["avg", "delta", "slope"].includes(k)) {
    let values = [];
    for (let i = 0; i < n; i++)
      for (let j = k === "avg" ? i : 0; j < n; j++) {
        if (k === "slope" && (i >= j || x[i] === x[j])) continue;
        values.push(
          k === "avg"
            ? (x[i] + x[j]) / 2
            : k === "delta"
              ? x[i] - y[j]
              : (y[j] - y[i]) / (x[j] - x[i]),
        );
      }
    check(values.length, "Use distinct X values.");
    values.sort((a, b) => a - b);
    return result(
      { Pairs: values.length, Median: quant(values, 0.5) },
      values,
      "Ordered pair statistics",
      values.map((v) => [v]),
      ["Value"],
    );
  }
  if (k === "adf") {
    check(n >= 20, "Use at least 20 time points.");
    const w = diff(x),
      dep = w.slice(1),
      level = x.slice(1, -1),
      lag = w.slice(0, -1);
    function residual(r) {
      let u = mean(lag),
        v = mean(r),
        s =
          mean(r.map((t, i) => (t - v) * (lag[i] - u))) /
          ((variance(lag) * (lag.length - 1)) / lag.length);
      return r.map((t, i) => t - v - s * (lag[i] - u));
    }
    const l = residual(level),
      r = residual(dep),
      ss = l.reduce((s, v) => s + v * v, 0),
      g = l.reduce((s, v, i) => s + v * r[i], 0) / ss,
      err = r.map((v, i) => v - g * l[i]),
      T = n - 2;
    return result(
      {
        "ADF τ": g / Math.sqrt((variance(err) * (T - 1)) / (T - 3) / ss),
        "5% critical value":
          -2.86154 - 2.8903 / T - 4.234 / T ** 2 - 40.04 / T ** 3,
        "Lagged differences": 1,
      },
      err,
      "Regression residuals",
    );
  }
  if (k === "best" || k === "arima") {
    check(n >= 20, "Use at least 20 time points.");
    let candidates =
      k === "best"
        ? seq(8).map((i) => [i >> 2, (i >> 1) & 1, i & 1])
        : [[a, b, c]];
    let scores = candidates
      .map((o) => {
        let f = forecast(x.slice(0, -5), ...o, 5).f;
        return [
          ...o,
          Math.sqrt(mean(f.map((v, i) => (v - x[n - 5 + i]) ** 2))),
        ];
      })
      .sort((a, b) => a[3] - b[3]);
    let [p, dif, q, rmse] = scores[0],
      { a: phi, b: theta, f } = forecast(x, p, dif, q, k === "best" ? a : d);
    return result(
      {
        Model: "ARIMA(" + [p, dif, q] + ")",
        "Holdout RMSE": rmse,
        AR: phi,
        MA: theta,
        "Next forecast": f[0],
      },
      x.concat(f),
      "Observed series followed by forecasts",
      f.map((v, i) => [i + 1, v]),
      ["Horizon", "Forecast"],
    );
  }
  if (k === "box") {
    check(
      x.every((v) => v > 0),
      "Box-Cox needs positive readings.",
    );
    const t = x.map((v) => (a === 0 ? Math.log(v) : (v ** a - 1) / a));
    return result(
      { "Transformed mean": mean(t), "Transformed SD": sd(t) },
      t,
      "Transformed series",
      x.map((v, i) => [v, t[i]]),
      ["Original", "Transformed"],
    );
  }
  if (k === "normal" || k === "free") {
    const h =
      Z((1 + a) / 2) *
      Math.sqrt(((n - 1) * (1 + 1 / n)) / jStat.chisquare.inv(1 - b, n - 1)) *
      sd(x);
    return result(
      k === "normal"
        ? { "Lower limit": mean(x) - h, "Upper limit": mean(x) + h }
        : {
            Minimum: Math.min(...x),
            Maximum: Math.max(...x),
            "Achieved confidence": 1 - a ** n - n * (1 - a) * a ** (n - 1),
          },
      [...x].sort((a, b) => a - b),
      "Ordered measurements",
    );
  }
  if (k === "table" || k === "variability") {
    const groups = [...new Set(x)].sort((a, b) => a - b);
    const table = groups.map((g) => {
      let t = y.filter((_, i) => x[i] === g);
      check(t.length >= 2, "Need at least two readings per group.");
      return [g, t.length, mean(t), sd(t), Math.min(...t), Math.max(...t)];
    });
    return result(
      {
        Groups: groups.length,
        "Largest SD": Math.max(...table.map((v) => v[3])),
      },
      table.map((v) => v[3]),
      "Standard deviation by ordered group",
      table,
      ["Group", "N", "Mean", "SD", "Min", "Max"],
    );
  }
  check(b > a, "USL must exceed LSL.");
  const table = cols.map((v, i) => {
    let log = k === "logmulti";
    if (k === "auto" && a > 0 && v.every((t) => t > 0)) {
      const skew = (t) =>
        Math.abs(mean(t.map((u) => ((u - mean(t)) / sd(t)) ** 3)));
      log = skew(v.map(Math.log)) < skew(v);
    }
    check(
      !log || (a > 0 && v.every((t) => t > 0)),
      "Lognormal fit requires positive limits and measurements.",
    );
    const trans = log ? Math.log : (v) => v,
      t = v.map(trans),
      m = k === "np" ? quant(t, 0.5) : mean(t);
    const lo = k === "np" ? quant(t, 0.00135) : m - 3 * sd(t),
      hi = k === "np" ? quant(t, 0.99865) : m + 3 * sd(t);
    check(
      lo < m && m < hi,
      "Use data with measurable variation in both tails.",
    );
    const index = Math.min(
      (m - trans(a)) / (m - lo),
      (trans(b) - m) / (hi - m),
    );
    return [
      i + 1,
      k === "np" ? "Empirical" : log ? "Lognormal" : "Normal",
      index,
      v.filter((t) => t < a || t > b).length,
    ];
  });
  return result(
    {
      "Lowest overall index": Math.min(...table.map((r) => r[2])),
      Columns: cols.length,
    },
    cols.length > 1 ? table.map((r) => r[2]) : x,
    cols.length > 1 ? "Overall index per column" : "Individual measurements",
    table,
    ["Column", "Model", "Ppk-style index", "Outside"],
  );
}
