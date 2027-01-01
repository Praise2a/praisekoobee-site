export const names = [
  "Normal",
  "Box-Cox transformation",
  "Lognormal",
  "3-parameter lognormal",
  "Gamma",
  "3-parameter gamma",
  "Exponential",
  "2-parameter exponential",
  "Smallest extreme value",
  "Weibull",
  "3-parameter Weibull",
  "Largest extreme value",
  "Logistic",
  "Loglogistic",
  "3-parameter loglogistic",
  "Johnson transformation",
];
const avg = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const sd = (v) => {
  const m = avg(v);
  return Math.sqrt(avg(v.map((x) => (x - m) ** 2)));
};
const fmt = (x) => String(+x.toPrecision(5));
const { log, exp } = Math;
export function identify(v, fits, selected = names.map((_, i) => i)) {
  const n = v.length,
    min = v[0],
    span = v[n - 1] - min,
    models = [],
    skip = [];
  if (n < 8 || !(span > 0) || !v.every(Number.isFinite))
    throw Error("Use at least eight varying numeric measurements.");
  if (!selected.length || (selected.length > 4 && selected.length !== 16))
    throw Error("Specify one to four choices or choose all.");
  const { normal, gamma } = globalThis.jStat;
  const base = min > 0 ? fits(v) : [];
  function candidate(a, cdf, q, param) {
    let ad = -n;
    for (let i = 0; i < n; i++) {
      const p = cdf(a[i]);
      ad -=
        ((2 * i + 1) * log(Math.max(1e-15, p)) +
          (2 * (n - i) - 1) * Math.log1p(-Math.min(1 - 1e-15, p))) /
        n;
    }
    return { ad, q, param, values: a };
  }
  function gaussian(a, label) {
    const m = avg(a),
      s = sd(a);
    return candidate(
      a,
      (x) => normal.cdf(x, m, s),
      (p) => normal.inv(p, m, s),
      label + "μ " + fmt(m) + " · σ " + fmt(s),
    );
  }
  const best = (list) =>
    list.filter((f) => Number.isFinite(f.ad)).sort((a, b) => a.ad - b.ad)[0];
  const gaps = [0.001, 0.01, 0.05, 0.15, 0.4, 1, 3, 10].map((x) => x * span);
  function fit(id, t = 0) {
    const a = v.map((x) => x - t),
      m = avg(a),
      s = sd(a),
      label = t ? "Threshold " + fmt(t) + " · " : "";
    if (id === 3) {
      const b = a.map(log),
        u = avg(b),
        w = sd(b);
      return candidate(
        v,
        (x) => normal.cdf(log(x - t), u, w),
        (p) => t + exp(normal.inv(p, u, w)),
        label + "log μ " + fmt(u) + " · log σ " + fmt(w),
      );
    }
    if (id === 4 || id === 5) {
      const shape = (m / s) ** 2,
        scale = (s * s) / m;
      return candidate(
        v,
        (x) => gamma.cdf(x - t, shape, scale),
        (p) => t + gamma.inv(p, shape, scale),
        label + "Shape " + fmt(shape) + " · scale " + fmt(scale),
      );
    }
    if (id === 6 || id === 7)
      return candidate(
        v,
        (x) => -Math.expm1(-(x - t) / m),
        (p) => t - m * Math.log1p(-p),
        label + "Mean excess " + fmt(m),
      );
    if (id === 8 || id === 11 || id === 10) {
      const sign = id === 11 ? -1 : 1,
        b = id === 10 ? a.map(log) : a,
        r = (sd(b) * Math.sqrt(6)) / Math.PI,
        u = avg(b) + sign * 0.5772156649 * r;
      const cdf = (x) => -Math.expm1(-exp((sign * (x - u)) / r)),
        inv = (p) => u + sign * r * log(-Math.log1p(-p));
      return candidate(
        v,
        (x) => (id === 10 ? cdf(log(x - t)) : sign > 0 ? cdf(x) : 1 - cdf(x)),
        (p) => (id === 10 ? t + exp(inv(p)) : inv(sign > 0 ? p : 1 - p)),
        label +
          (id === 10
            ? "Shape " + fmt(1 / r) + " · scale " + fmt(exp(u))
            : "Location " + fmt(u) + " · scale " + fmt(r)),
      );
    }
    const b = id === 12 ? v : a.map(log),
      u = avg(b),
      r = (sd(b) * Math.sqrt(3)) / Math.PI;
    return candidate(
      v,
      (x) => 1 / (1 + exp((u - (id === 12 ? x : log(x - t))) / r)),
      (p) =>
        id === 12
          ? u + r * log(p / (1 - p))
          : t + exp(u + r * log(p / (1 - p))),
      label +
        (id === 12 ? "" : "Log ") +
        "location " +
        fmt(u) +
        " · scale " +
        fmt(r),
    );
  }
  for (const id of selected) {
    const name = names[id];
    if (min <= 0 && [1, 2, 4, 6, 9, 13].includes(id)) {
      skip.push(name + " requires positive data");
      continue;
    }
    let f = base.find((b) => b.name === name);
    if (f) f = { ...f, param: f.param + " · " + fmt(f.a) + " / " + fmt(f.b) };
    else if (id === 0) f = gaussian(v, "");
    else if (id === 1)
      f = best(
        Array.from({ length: 41 }, (_, i) => {
          const l = (i - 20) / 10;
          return gaussian(
            v.map((x) => (l ? Math.expm1(l * log(x)) / l : log(x))),
            "λ " + l + " · ",
          );
        }),
      );
    else if (id === 15) {
      const list = [];
      for (const gap of gaps) {
        const lo = min - gap;
        list.push(
          gaussian(
            v.map((x) => log(x - lo)),
            "SL lower " + fmt(lo) + " · ",
          ),
        );
        for (const g of gaps) {
          const hi = v[n - 1] + g;
          list.push(
            gaussian(
              v.map((x) => log((x - lo) / (hi - x))),
              "SB bounds " + fmt(lo) + " / " + fmt(hi) + " · ",
            ),
          );
        }
        for (const center of [
          min - gap,
          min,
          v[Math.floor(n / 2)],
          v[n - 1],
          v[n - 1] + gap,
        ])
          list.push(
            gaussian(
              v.map((x) => Math.asinh((x - center) / gap)),
              "SU center " + fmt(center) + " · width " + fmt(gap) + " · ",
            ),
          );
      }
      f = best(list);
    } else if ([3, 5, 10, 14].includes(id))
      f = best(gaps.map((d) => fit(id, min - d)));
    else f = fit(id, id === 7 ? min : 0);
    if (
      !f ||
      !Number.isFinite(f.ad) ||
      ![0.625 / (n + 0.25), 1 - 0.625 / (n + 0.25)].every((p) =>
        Number.isFinite(f.q(p)),
      )
    )
      skip.push(name + " could not be estimated reliably");
    else models.push({ ...f, name });
  }
  if (!models.length) throw Error(skip.join(". "));
  return { k: 36, v, models, note: skip.join(". ") };
}
