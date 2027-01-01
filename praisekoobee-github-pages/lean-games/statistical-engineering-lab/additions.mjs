export const useSheet = {
  items:
    "Assess internal consistency across multiple ratings of one construct.",
  runs: "Check whether ordered readings alternate or cluster around a cut point.",
  avg: "Estimate a robust center from one symmetric sample.",
  delta: "Estimate the location shift between two independent samples.",
  slope: "Estimate a robust linear slope from paired numeric variables.",
  box: "Stabilize changing variation in a strictly positive time series.",
  adf: "Test for a unit root before choosing whether to difference a series.",
  table:
    "Compare descriptive statistics by category without testing a hypothesis.",
  variability:
    "Compare within-group spread and between-group location visually.",
  normal:
    "Cover a specified fraction of a stable normal population with stated confidence.",
  free: "Use observed extremes for a distribution-free tolerance interval on continuous data.",
  size: "Plan a distribution-free two-sided tolerance interval before collecting observations.",
  agreement:
    "Generate randomized repeated rating orders before an attribute agreement study.",
  arima:
    "Forecast using a specified low-order autoregressive or moving-average model.",
  best: "Choose among low-order models using holdout forecast error.",
  np: "Explore stable data without a distribution model. Extreme quantiles require large samples.",
  auto: "Screen positive measurements for a normal or lognormal fit before checking capability.",
  multi:
    "Compare several stable normal variables with common specification limits.",
  logmulti:
    "Compare several positive lognormal variables with common specification limits.",
  rate1: "Plan exposure to detect a difference from a reference event rate.",
  rate2: "Plan equal exposures to compare two independent event rates.",
  eq1: "Plan equivalence of one mean to a reference.",
  eq2: "Plan an equivalence trial with two independent groups.",
  eq3: "Size an equivalence trial on within-pair differences.",
  eq4: "Size a balanced two-period equivalence crossover without carryover.",
  design1: "Plan replication for one contrast in a two-level factorial.",
  design2:
    "Plan a main-effect screening contrast with negligible interactions.",
  design3: "Size a planned level comparison in a balanced general factorial.",
};
const count = ["Count"],
  one = ["Wall"],
  five = ["Part1", "Part2", "Part3", "Part4", "Part5"];
const series = {
  rates: [
    "2-Sample Poisson Rate",
    ["Events A", "Exposure A", "Events B", "Exposure B"],
    "Compare independent counts with potentially unequal exposure.",
    "Conditional on total events the first count is binomial with probability exposure A / total exposure. Double the smaller tail.",
    "Keep exposure units identical and check independent events.",
  ],
  gof: [
    "Goodness-of-Fit Test for Poisson",
    count,
    "Check a Poisson assumption for counts in equal observation windows.",
    "Estimate λ using the mean. Pool adjacent bins until expected counts reach five. Pearson df = bins − 2.",
    "Use independent equal exposures and at least three pooled bins.",
  ],
  deming: [
    "Orthogonal Regression",
    ["Reference", "Instrument"],
    "Compare paired numeric measurements when both instruments have error.",
    "Deming line with assumed equal measurement error variances.",
    "Check the equal-error assumption. Ordinary regression treats X as fixed.",
  ],
  pls: [
    "Partial Least Squares",
    ["Speed", "Heat", "Wall"],
    "Predict thickness when numeric predictors are highly correlated.",
    "One centered, unscaled PLS component with weights proportional to X′y.",
    "Use comparable predictor scales and validate independently.",
  ],
  binaryline: [
    "Binary Fitted Line Plot",
    ["Speed", "Event"],
    "Visualize event probability versus one numeric predictor.",
    "Logistic maximum likelihood by Newton iteration.",
    "Use independent 0/1 responses with overlapping outcomes.",
  ],
  anom: [
    "Analysis of Means",
    ["Group", "Wall"],
    "Screen independent group means against their overall mean.",
    "Balanced normal teaching chart with simultaneous Bonferroni t limits using pooled within-group error.",
    "This conservative screen differs from exact ANOM critical values.",
  ],
  nested: [
    "Fully Nested ANOVA",
    ["Mill", "Lot", "Wall"],
    "Test variation among mills and lots unique to each mill.",
    "Balanced two-stage random model. Test mill MS against nested lot MS, then lot MS against residual MS.",
    "Use equal lots per mill and equal independent replicate counts.",
  ],
  xbar: [
    "Xbar",
    five,
    "Monitor averages in rational subgroups of five.",
    "Center at grand mean. Limits use ±0.577 times mean range.",
    "Check subgroup spread first.",
  ],
  rchart: [
    "R",
    five,
    "Monitor within-subgroup ranges for five observations per subgroup.",
    "Limits are 0 and 2.114 times mean range.",
    "Keep subgroup size constant at five.",
  ],
  schart: [
    "S",
    five,
    "Monitor subgroup sample SD for groups of five.",
    "Limits are 0 and 2.089 times mean SD.",
    "Keep subgroup size constant at five.",
  ],
  zone: [
    "Zone",
    five,
    "Detect repeated subgroup means departing in the same direction.",
    "Accumulate scores 0, 2, 4 or 8 for absolute deviations below 1, 2, 3 or beyond 3 estimated SDs. Restart on a side change or after 8.",
    "Scores use the subgroup mean standard error from the mean range.",
  ],
  zmr: [
    "Z-MR",
    ["Reading", "Target", "SD"],
    "Compare short runs with different known centers and scales.",
    "Standardize each reading, chart Z with ±3 limits and check successive ranges against 3.686.",
    "Use reliable process SDs and time order.",
  ],
  ind: [
    "Individuals",
    one,
    "Monitor individual measurements in time order.",
    "Use mean ± 2.66 times average moving range.",
    "Check the moving range before interpreting location.",
  ],
  mr: [
    "Moving Range",
    one,
    "Monitor differences between successive individual readings.",
    "Chart absolute successive differences with upper limit 3.267 times their mean.",
    "Preserve time order.",
  ],
  pd: [
    "P Chart Diagnostic",
    ["Defective", "Inspected"],
    "Check for extra dispersion in binary inspection samples.",
    "Pearson dispersion = sum of squared standardized binomial residuals / (groups − 1).",
    "Check subgroup independence and sufficient expected counts.",
  ],
  ud: [
    "U Chart Diagnostic",
    ["Defects", "Exposure"],
    "Check for extra dispersion in defect rates with varying exposure.",
    "Pearson dispersion uses Poisson variance and a pooled defect rate.",
    "Multiple defects per unit are allowed.",
  ],
  joint: [
    "T²-Generalized Variance",
    ["X1", "Y1", "X2", "Y2", "X3", "Y3", "X4", "Y4", "X5", "Y5"],
    "Review paired subgroup centers and covariance spread together.",
    "Phase I screen. T² = 5 times squared Mahalanobis distance using pooled within-group covariance. Generalized variance = determinant of subgroup covariance.",
    "Use five paired readings per row. This exploratory comparison does not calculate control limits.",
  ],
};
const checks = {
  rates: ["Can you compare counts alone if exposures differ?", false],
  gof: ["Should observation windows have equal exposure?", true],
  deming: [
    "Can this exercise allow both instruments to have measurement error?",
    true,
  ],
  pls: ["Does a good in-sample fit replace independent validation?", false],
  binaryline: ["Can the event column have three categories?", false],
  anom: ["Do these limits account for simultaneous comparisons?", true],
  nested: [
    "Can the same lot label represent different lots in different mills?",
    true,
  ],
  xbar: ["Should you check spread before interpreting mean shifts?", true],
  rchart: [
    "Can the same range constants be used if subgroup size changes?",
    false,
  ],
  schart: ["Does this chart track variation inside each subgroup?", true],
  zone: ["Does this score restart when the mean crosses the center?", true],
  zmr: [
    "Does standardizing require a trustworthy estimate of each scale?",
    true,
  ],
  ind: ["Is time order irrelevant when estimating moving ranges?", false],
  mr: ["Does one moving range require two consecutive readings?", true],
  pd: ["Can one unit count twice as defective in the same sample?", false],
  ud: ["Can a unit contribute several defects?", true],
  joint: [
    "Does the determinant alone test movement of the process center?",
    false,
  ],
};
export const extra = Object.fromEntries(
  Object.entries(series).map(([k, [title, names, use, formula, limit]]) => {
    useSheet[k] = use;
    return [
      k,
      [
        title,
        names,
        [],
        use,
        formula,
        "Compare the session statistics with the row-level results before changing production.",
        limit,
        ...checks[k],
      ],
    ];
  }),
);
const avg = (a) => jStat.mean(a),
  sd = (a) => jStat.stdev(a, true),
  sq = (a) => a * a;
function assert(v) {
  if (!v)
    throw Error(
      "Check sample size, balance, numeric variation and the input conditions.",
    );
}
export function example(k) {
  const noise = (i) => Math.sin(i * 13.4) + 0.31 * Math.cos(i * 4.2);
  return Array.from({ length: k === "gof" ? 120 : 24 }, (_, i) => {
    const x = (i % 8) + 1,
      y = 5 + 0.02 * noise(i);
    const samples = Array.from(
      { length: series[k][1].length },
      (_, j) => +(5 + 0.02 * noise(i * 9 + j)).toFixed(4),
    );
    return (
      {
        rates: [i % 4, 50, (i + 1) % 5, 45],
        gof: [[0, 1, 1, 2, 2, 2, 3, 3, 4, 5][i % 10]],
        deming: [x, 1.12 * x + 0.2 * noise(i)],
        pls: [x, x + 0.5 * noise(i), 5 + 0.01 * x + 0.01 * noise(i + 2)],
        binaryline: [x, +(x + 3 * noise(i) > 4)],
        anom: [1 + (i % 3), y + 0.02 * (i % 3)],
        nested: [
          1 + Math.floor(i / 8),
          1 + (Math.floor(i / 4) % 2),
          y + 0.01 * Math.floor(i / 8),
        ],
        zmr: [y, 5, 0.02],
        pd: [(i % 8) + 2, 120],
        ud: [(i % 10) + 3, 100],
      }[k] || samples
    );
  }).map((r) => r.map((t) => +t.toFixed(5)));
}
export function runExtra(k, rows) {
  const n = rows.length,
    cols = rows[0].map((_, j) => rows.map((r) => r[j])),
    [x, y, z, w] = cols;
  assert(n >= 5 && n <= 300);
  const result = (
    stats,
    series,
    label,
    detail = series.map((v, i) => [i + 1, v]),
    head = ["Row", label],
  ) => ({ stats, series, label, detail, head });
  const counts = (a) => a.every((v) => Number.isInteger(v) && v >= 0);
  if (k === "rates") {
    assert(counts(x) && counts(z) && [...y, ...w].every((v) => v > 0));
    const [A, B, C, D] = cols.map((c) => jStat.sum(c)),
      p = B / (B + D);
    assert(A + C > 0 && A + C < 100000);
    const left = jStat.binomial.cdf(A, A + C, p),
      right = jStat.binomial.cdf(C, A + C, 1 - p);
    return result(
      {
        "Rate A": A / B,
        "Rate B": C / D,
        "Two-sided p": Math.min(1, 2 * left, 2 * right),
      },
      rows.map(([a, b, c, d]) => a / b - c / d),
      "Rate difference",
    );
  }
  if (k === "gof") {
    const m = avg(x);
    assert(counts(x) && m > 0 && m < 100);
    const bins = [];
    let expected = 0,
      obs = 0,
      start = 0;
    for (let i = 0; i < 300; i++) {
      expected += n * jStat.poisson.pdf(i, m);
      obs += x.filter((t) => t === i).length;
      if (expected >= 5) {
        bins.push([start, i, obs, expected]);
        start = i + 1;
        obs = expected = 0;
      }
      if (n * (1 - jStat.poisson.cdf(i, m)) + expected < 5) break;
    }
    assert(bins.length >= 3);
    const last = bins.at(-1);
    last[1] = "∞";
    last[2] += x.filter((t) => t >= start).length;
    last[3] += n - jStat.sum(bins.map((t) => t[3]));
    const parts = bins.map((t) => sq(t[2] - t[3]) / t[3]),
      chi = jStat.sum(parts);
    return result(
      {
        Mean: m,
        "χ²": chi,
        DF: bins.length - 2,
        p: 1 - jStat.chisquare.cdf(chi, bins.length - 2),
      },
      parts,
      "Contribution by bin",
      bins,
      ["Low", "High", "Count", "Expected"],
    );
  }
  if (k === "deming" || k === "pls" || k === "binaryline") {
    let a = 0,
      b = 0,
      c = 0;
    if (k === "deming") {
      const d = jStat.variance(y, true) - jStat.variance(x, true),
        v = jStat.covariance(x, y);
      b = (d + Math.sqrt(d * d + 4 * v * v)) / (2 * v);
      a = avg(y) - b * avg(x);
    } else if (k === "pls") {
      const u = jStat.covariance(x, z),
        v = jStat.covariance(y, z),
        t = rows.map(([r, s]) => u * r + v * s),
        s = jStat.covariance(t, z) / jStat.variance(t, true);
      b = s * u;
      c = s * v;
      a = avg(z) - b * avg(x) - c * avg(y);
    } else {
      assert(y.every((t) => t === 0 || t === 1));
      for (let i = 0; i < 50; i++) {
        let A = 0,
          B = 0,
          C = 0,
          D = 0,
          E = 0;
        for (const [u, v] of rows) {
          const p = 1 / (1 + Math.exp(-a - b * u)),
            w = p * (1 - p);
          A += w;
          B += w * u;
          C += w * u * u;
          D += v - p;
          E += u * (v - p);
        }
        const det = A * C - B * B;
        assert(det > 1e-10);
        const da = (D * C - E * B) / det,
          db = (E * A - D * B) / det;
        a += da;
        b += db;
        if (Math.max(Math.abs(da), Math.abs(db)) < 1e-8) break;
        assert(i < 49);
      }
    }
    const table = rows
      .map(([u, v]) => [
        u,
        k === "binaryline" ? 1 / (1 + Math.exp(-a - b * u)) : a + b * u + c * v,
      ])
      .sort((r, s) => r[0] - s[0]);
    return result(
      { Intercept: a, Slope: b, ...(k === "pls" ? { "Heat slope": c } : {}) },
      table.map((t) => t[1]),
      "Fitted values ordered by first predictor",
      table,
      ["X", "Fit"],
    );
  }
  if (k === "anom" || k === "nested") {
    const groups = [...new Set(x)].map((g) => rows.filter((t) => t[0] === g)),
      m = groups.length,
      r = groups[0].length;
    assert(m > 1 && r > 1 && groups.every((g) => g.length === r));
    const means = groups.map((g) => avg(g.map((t) => t.at(-1))));
    if (k === "anom") {
      const mse = avg(groups.map((g) => sq(sd(g.map((t) => t[1]))))),
        d =
          jStat.studentt.inv(1 - 0.025 / m, n - m) *
          Math.sqrt((mse * (m - 1)) / n);
      return result(
        { Lower: avg(y) - d, Mean: avg(y), Upper: avg(y) + d },
        means,
        "Group means",
        [...new Set(x)].map((v, i) => [v, means[i]]),
        ["Group", "Mean"],
      );
    }
    const lots = groups.flatMap((g) =>
      [...new Set(g.map((t) => t[1]))].map((v) =>
        g.filter((t) => t[1] === v).map((t) => t[2]),
      ),
    );
    const l = lots.length / m,
      h = lots[0].length;
    assert(l > 1 && h > 1 && lots.every((t) => t.length === h));
    const within = avg(lots.map((t) => sq(sd(t)))),
      between =
        (h *
          jStat.sum(
            lots.map((t, i) => sq(avg(t) - means[Math.floor(i / l)])),
          )) /
        (lots.length - m);
    return result(
      {
        "Mill F": (r * sq(sd(means))) / between,
        "Lot F": between / within,
        "Error MS": within,
      },
      lots.map(avg),
      "Nested lot means",
    );
  }
  if (k === "joint") {
    const cov = rows.map((r) => {
      const a = r.filter((_, i) => i % 2 === 0),
        b = r.filter((_, i) => i % 2);
      return [avg(a), avg(b), sq(sd(a)), sq(sd(b)), jStat.covariance(a, b)];
    });
    const [u, v, A, B, C] = cov[0].map((_, i) => avg(cov.map((t) => t[i]))),
      det = A * B - C * C;
    assert(det > 0);
    const table = cov.map(([a, b, r, s, t], i) => [
      i + 1,
      (5 * (B * sq(a - u) + A * sq(b - v) - 2 * C * (a - u) * (b - v))) / det,
      r * s - t * t,
    ]);
    return result(
      {
        "Pooled determinant": det,
        "Max T²": Math.max(...table.map((t) => t[1])),
      },
      table.map((t) => t[1]),
      "Subgroup T²",
      table,
      ["Group", "T²", "Generalized variance"],
    );
  }
  if (k === "pd" || k === "ud") {
    const p = jStat.sum(x) / jStat.sum(y);
    assert(
      counts(x) &&
        y.every((t) => t > 0) &&
        (k === "ud" || (counts(y) && x.every((t, i) => t <= y[i]))),
    );
    const residuals = x.map(
      (v, i) => (v - y[i] * p) / Math.sqrt(y[i] * p * (k === "pd" ? 1 - p : 1)),
    );
    return result(
      { Rate: p, Dispersion: jStat.sum(residuals.map(sq)) / (n - 1) },
      residuals,
      "Standardized residuals",
    );
  }
  const mr = (v) => v.slice(1).map((t, i) => Math.abs(t - v[i]));
  const ranges = rows.map((r) => Math.max(...r) - Math.min(...r)),
    means = rows.map(avg),
    s = rows.map(sd);
  let values = means,
    cl = avg(means),
    lo = cl - 0.577 * avg(ranges),
    hi = cl + 0.577 * avg(ranges);
  if (k === "zone") {
    let score = 0,
      last = 0;
    assert(hi > cl);
    values = means.map((v) => {
      let z = (3 * (v - cl)) / (hi - cl);
      if (last * z < 0 || score >= 8) score = 0;
      last = z;
      score += [0, 2, 4, 8][Math.min(3, Math.floor(Math.abs(z)))];
      return score;
    });
    return result(
      { Signals: values.filter((v) => v >= 8).length },
      values,
      "Zone score",
    );
  }
  if (k === "zmr") {
    assert(z.every((v) => v > 0));
    values = x.map((v, i) => (v - y[i]) / z[i]);
    const moving = mr(values);
    return result(
      {
        "Z signals": values.filter((v) => Math.abs(v) > 3).length,
        "MR signals": moving.filter((v) => v > 3.686).length,
      },
      values,
      "Z score",
      values.map((v, i) => [i + 1, v, i ? moving[i - 1] : "—"]),
      ["Row", "Z", "MR"],
    );
  }
  if (k === "ind") {
    values = x;
    cl = avg(x);
    lo = cl - 2.66 * avg(mr(x));
    hi = 2 * cl - lo;
  }
  if (["mr", "rchart", "schart"].includes(k)) {
    values = k === "mr" ? mr(x) : k === "rchart" ? ranges : s;
    cl = avg(values);
    lo = 0;
    hi = cl * { mr: 3.267, rchart: 2.114, schart: 2.089 }[k];
  }
  return result(
    {
      LCL: lo,
      Center: cl,
      UCL: hi,
      Signals: values.filter((v) => v > hi || v < lo).length,
    },
    values,
    "Plotted statistic",
  );
}
