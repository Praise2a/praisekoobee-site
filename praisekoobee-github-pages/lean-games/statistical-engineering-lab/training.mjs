import { sheetBrief } from "./companion.mjs";
import { when } from "./when.mjs";
import {
  workflows,
  workspace,
  ready,
  prerequisite,
} from "./follow.mjs?v=cases1";
import { extra, useSheet, runExtra, example } from "./additions.mjs";
import { calculate } from "./training-model.mjs";
const groups = {
  "Basic Statistics": [
    1,
    71,
    8,
    12,
    6,
    10,
    11,
    13,
    14,
    114,
    "rates",
    15,
    16,
    115,
    72,
    9,
    73,
    "gof",
  ],
  Regression: [7, 165, "deming", "pls", "binaryline", 166, 167],
  ANOVA: [0, "anom", 118, "nested", 163, 17, 67, 91, 92],
  "Control Charts": [37],
  "Control Charts → Variables Charts for Subgroups": [
    28,
    29,
    156,
    "xbar",
    "rchart",
    "schart",
    "zone",
  ],
  "Control Charts → Variables Charts for Individuals": [27, "zmr", "ind", "mr"],
  "Control Charts → Attributes Charts": ["pd", 30, 47, 31, "ud", 33, 48, 32],
  "Control Charts → Time-Weighted Charts": [97, 95, 96],
  "Control Charts → Multivariate Charts": ["joint", 168, 169, 170],
  "Control Charts → Rare Event Charts": [142, 143],
  "Reliability/Survival": [123, 124, 125, 175, 176, 177, 178, 179, 180, 181],
  Multivariate: [112, 182, "items", 183, 184, 113, 185, 186, 187],
  "Time Series": [
    "Time series plot",
    103,
    107,
    104,
    105,
    106,
    108,
    99,
    98,
    100,
    101,
    102,
    "box",
    "adf",
    "best",
    "arima",
    153,
  ],
  Tables: [74, 76, 75, 77, "table", 78],
  Nonparametrics: [79, 80, 81, 82, 83, 84, "runs", "avg", "delta", "slope"],
  "Equivalence Tests": [85, 86, 87, 171],
  "Power and Sample Size": [
    172,
    "size",
    18,
    19,
    20,
    21,
    22,
    23,
    "rate1",
    "rate2",
    24,
    25,
    "eq1",
    "eq2",
    "eq3",
    "eq4",
    26,
    "design1",
    "design2",
    "design3",
  ],
  "Quality Tools": [
    145,
    93,
    173,
    36,
    188,
    38,
    "normal",
    "free",
    "agreement",
    44,
    152,
    174,
    146,
    "variability",
    94,
    122,
  ],
  "Quality Tools → Capability Analysis": [
    34,
    158,
    35,
    "np",
    "auto",
    "multi",
    "logmulti",
    45,
    46,
    37,
  ],
  "Quality Tools → Gage Study": [39, 43, 154, 40, 41, 42, 155],
};
const titles = {
  114: "1-Sample Poisson Rate",
  47: "Laney P′",
  48: "Laney U′",
  7: "Fitted Line Plot",
  168: "T²",
  170: "Multivariate EWMA",
  74: "Tally Individual Variables",
  75: "Cross Tabulation and Chi-Square",
  76: "Chi-Square Test for Association",
  77: "Chi-Square Goodness-of-Fit Test",
  79: "1-Sample Sign",
  80: "1-Sample Wilcoxon",
  83: "Mood’s Median Test",
  100: "Autocorrelation (ACF)",
  101: "Partial Autocorrelation (PACF)",
  105: "Single Exponential Smoothing",
  106: "Double Exponential Smoothing",
  108: "Winters’ Method",
  113: "Cluster K-Means",
  153: "ARIMA · existing AR(1) study",
  172: "Sample Size for Estimation",
  174: "Acceptance Sampling by Variables",
};
const range = (label, value, min = 1, max = 10000, step = 1) => [
  label,
  value,
  min,
  max,
  step,
];
const coverage = range("Population coverage", 0.95, 0.5, 0.9999, "any"),
  confidence = range("Confidence", 0.95, 0.5, 0.9999, "any");
const limits = [
  range("LSL", 4.8, -1e6, 1e6, "any"),
  range("USL", 5.2, -1e6, 1e6, "any"),
];
const order = (l) => range(l, 1, 0, 1),
  h = range("Forecast periods", 5, 1, 30);
const positive = (l, v) => range(l, v, 0.00001, 10000, "any");
const dimensions = ["Wall A", "Wall B", "Wall C"];
// Name, worksheet columns, settings, decision, method, interpretation, limitation, assessment.
const lessons = {
  items: [
    "Item Analysis",
    ["Safety", "Setup", "Inspection"],
    [],
    "Do three audit ratings measure a consistent construct?",
    "Raw Cronbach α = k/(k−1) × (1 − sum of item variances / variance of total).",
    "Compare α with α after deleting each item. Inspect wording before dropping a question.",
    "Use independent audits with consistently coded items. High consistency alone cannot establish validity.",
    "Does a high α prove the checklist measures the right skill?",
    false,
  ],
  runs: [
    "Runs Test",
    ["Wall"],
    [range("Cut point", 5, -1e6, 1e6, "any")],
    "Are thick and thin tubes clustering in production order?",
    "Count runs above and below the cut. E(R) = 1 + 2ab/(a+b), where a and b are side counts. Use a two-sided normal approximation without continuity correction.",
    "A small p-value (below 0.05) warrants investigating order effects. Compare runs to expectation for clustering or alternation.",
    "Keep production order. Ties are omitted. Use the approximation only with at least ten on each side.",
    "Would sorting readings invalidate this check?",
    true,
  ],
  avg: [
    "Pairwise Averages",
    ["Wall"],
    [],
    "Estimate typical thickness without giving one extreme tube too much weight.",
    "Walsh averages (xᵢ + xⱼ)/2 for i ≤ j include the original observations.",
    "The median estimates a symmetric population center. Compare with the 5 mm target.",
    "Use independent readings. The pairs share observations.",
    "Are self-pairs included?",
    true,
  ],
  delta: [
    "Pairwise Differences",
    ["Line A", "Line B"],
    [],
    "Estimate the thickness shift between two independent lines.",
    "Compute every Aᵢ − Bⱼ across columns.",
    "A positive median indicates A tends to run thicker. Check material cost before adjusting.",
    "This sheet uses equal column lengths and comparable distribution shapes. Distinguish matched pairs from independent samples.",
    "Does changing column order reverse the estimated shift?",
    true,
  ],
  slope: [
    "Pairwise Slopes",
    ["Speed", "Wall"],
    [],
    "How does wall thickness change with rolling speed?",
    "Compute (Yⱼ−Yᵢ)/(Xⱼ−Xᵢ) for i < j and distinct speeds.",
    "The median is the Theil–Sen slope in mm per speed unit. Check the direction against engineering expectations.",
    "Requires a roughly linear relationship. Shared pairs are dependent.",
    "Should pairs at identical speeds contribute zero slopes?",
    false,
  ],
  box: [
    "Box-Cox Transformation",
    ["Energy"],
    [range("λ", 0, -3, 3, "any")],
    "Can a transform stabilize energy consumption before forecasting?",
    "Use (x^λ − 1)/λ, or ln(x) at λ = 0.",
    "Compare the spread across periods on the transformed scale before choosing a model.",
    "Use positive data. This exercise uses a specified λ and unscaled transformation.",
    "Does zero λ mean natural log?",
    true,
  ],
  adf: [
    "Augmented Dickey-Fuller Test",
    ["Energy"],
    [],
    "Is a unit root plausible in weekly mill demand?",
    "Regress ΔY on a constant, prior level and one lagged difference. Compare the level t statistic with the MacKinnon 5% critical value.",
    "Reject a unit root only when τ is more negative than the critical value. Otherwise investigate differencing.",
    "Use equal time steps. Fixed one-lag model with intercept only. Check residual correlation and structural breaks.",
    "Does failure to reject prove a unit root?",
    false,
  ],
  table: [
    "Descriptive Statistics",
    ["Shift", "Wall"],
    [],
    "Which shift has the greatest thickness variation?",
    "Group by shift and calculate the arithmetic mean and sample SD with denominator n−1.",
    "Compare centers against 5 mm and SD across shifts. Review sample counts before ranking.",
    "Use comparable products and independent samples. A difference in SD alone is not a significance test.",
    "Does the highest mean always imply the highest SD?",
    false,
  ],
  variability: [
    "Variability Chart",
    ["Shift", "Wall"],
    [],
    "Which shift needs a setup consistency review?",
    "Plot individual measurements by group and compare sample SD within each group.",
    "Investigate shifts with large spread even when means meet the target.",
    "One grouping factor. Balance sample sizes and avoid pooling distinct product families.",
    "Can two shifts have the same mean and different spreads?",
    true,
  ],
  normal: [
    "Tolerance Intervals (Normal Distribution)",
    ["Wall"],
    [coverage, confidence],
    "Will the bore clearance accommodate the required fraction of tubes?",
    "Approximate two-sided Howe limits x̄ ± s z((1+P)/2) √[(n−1)(1+1/n)/χ²(1−C,n−1)].",
    "Compare both endpoints to engineering limits. Wider coverage or confidence requires a wider interval.",
    "Use independent, stable normal readings. These approximate population limits differ from a confidence interval for the mean.",
    "Is this an interval for the mean alone?",
    false,
  ],
  free: [
    "Tolerance Intervals (Nonnormal Distribution)",
    ["Wall"],
    [coverage],
    "How much assurance can the observed thickness range provide?",
    "Use the distribution-free minimum and maximum. Confidence = 1 − Pⁿ − n(1−P)Pⁿ⁻¹.",
    "Compare achieved confidence to 0.95. Increase sample size if it falls short.",
    "Continuous independent data. Only the extreme order-statistic method is included.",
    "Does this method require normality?",
    false,
  ],
  size: [
    "Sample Size for Tolerance Intervals",
    [],
    [coverage, confidence],
    "How many tubes must be inspected to support a distribution-free range?",
    "Find the smallest n for which 1 − Pⁿ − n(1−P)Pⁿ⁻¹ ≥ C.",
    "Budget that many independent observations. Check the previous sample size against the confidence requirement.",
    "Continuous distribution, two-sided min–max interval. Different parametric plans need different calculations.",
    "Does more required confidence allow a smaller sample?",
    false,
  ],
  agreement: [
    "Create Attribute Agreement Analysis Worksheet",
    [],
    [
      range("Coupons", 12, 2, 100),
      range("Appraisers", 3, 2, 10),
      range("Trials", 2, 2, 5),
      range("Random seed", 27, 1, 99999),
    ],
    "Prepare a blinded weld inspection repeatability study.",
    "Ratings = coupons × appraisers × trials. Randomize coupon order within each trial and appraiser.",
    "Download the output sheet. Keep the reference standard hidden during scoring, then populate Rating and Standard and use Attribute Agreement Analysis.",
    "Use the same representative coupons throughout. Avoid revealing previous ratings.",
    "Should inspectors see the standard while rating?",
    false,
  ],
};
for (const key of ["arima", "best"])
  lessons[key] = [
    key === "best" ? "Forecast with Best ARIMA Model" : "ARIMA",
    ["Energy"],
    key === "best"
      ? [h]
      : [order("AR order p"), order("Differences d"), order("MA order q"), h],
    "Forecast weekly energy needs for a mill scheduling decision.",
    (key === "best"
      ? "Compare all eight (p,d,q) combinations by RMSE over the last five periods. "
      : "Choose p, d and q from 0 or 1. ") +
      "Fit centered values by conditional squared error on a 0.05 grid from −0.95 to 0.95 with initial innovation zero. Refit on all data for forecasting.",
    "Compare RMSE in energy units. Read the next forecast and inspect the full horizon in the table.",
    "Teaching subset with fixed sample mean or drift, no seasonality or prediction intervals. Selection error on the same holdout can be optimistic.",
    "Does the selected fit guarantee the best future forecast?",
    false,
  ];
for (const [i, key] of ["np", "auto", "multi", "logmulti"].entries())
  lessons[key] = [
    [
      "Nonparametric",
      "Automated",
      "Multiple Variables (Normal)",
      "Multiple Variables (Nonnormal)",
    ][i],
    i < 2 ? ["Wall"] : dimensions,
    limits,
    "Which extrusion measurements need a capability investigation?",
    [
      "Use the median and empirical 0.135% and 99.865% percentiles as center and tails.",
      "Compare absolute standardized skewness on raw and log scales when positive, then use the less skewed scale. This is a two-model screening heuristic.",
      "Use sample mean and ±3 overall standard deviations per column.",
      "Fit each positive column on the log scale using lognormal assumptions.",
    ][i] +
      " Take the smaller distance from center to a limit divided by the corresponding center-to-tail distance.",
    "Compare the lowest overall index against your internal requirement. Values below 1 indicate estimated tails beyond tolerance. Check actual failures separately.",
    "Use stable independent production data with common specifications. Small samples cannot support reliable extreme tail estimates. Confirm model fit before release.",
    "Does zero observed scrap guarantee capability?",
    false,
  ];
for (let i = 1; i <= 2; i++)
  lessons["rate" + i] = [
    i + "-Sample Poisson Rate",
    [],
    [
      range("Exposure per line", 200),
      positive(i === 1 ? "Reference rate" : "Line A rate", 0.2),
      positive("Alternative rate", 0.35),
    ],
    "Plan inspection hours to detect a change in defects per hour.",
    "Two-sided normal approximation at 5%. Variance = rate / exposure. " +
      (i === 1
        ? "Use reference variance for critical limits and alternative variance for power."
        : "Use the sum of the two variances with equal exposures."),
    "Compare power with 80%. The required input is exposure per observed line.",
    "Independent Poisson events with constant rates. Use exact methods for sparse counts.",
    "Will more exposure generally improve detection of a real change?",
    true,
  ];
for (let i = 1; i <= 4; i++)
  lessons["eq" + i] = [
    "Equivalence Tests → " +
      ["1-Sample", "2-Sample", "Paired", "2×2 Crossover Design"][i - 1],
    [],
    [
      range(
        ["Tubes", "Tubes per group", "Pairs", "Subjects per sequence"][i - 1],
        30,
      ),
      positive(
        ["SD", "Common SD", "SD of differences", "Within-subject SD"][i - 1],
        0.1,
      ),
      positive("Margin ±", 0.06),
      range("True difference", 0.01, -100, 100, "any"),
    ],
    "How large a trial will demonstrate interchangeable thickness readings?",
    "Known-SD normal approximation for two one-sided 5% tests. Power = probability that the 90% interval lies inside ±margin. SE = SD × √(" +
      ["1/n", "2/n", "1/n", "1/n"][i - 1] +
      ").",
    "Use the smallest sample reaching 80% power. Plan with a true difference strictly inside the margin.",
    "Independent normal sampling units. " +
      (i === 4
        ? "Balanced AB/BA sequences with no carryover. Total participants = 2n."
        : "Use a justified SD and predefine the equivalence margin."),
    "Can an insignificant difference alone establish equivalence?",
    false,
  ];
for (let i = 1; i <= 3; i++)
  lessons["design" + i] = [
    [
      "2-Level Factorial Design",
      "Plackett-Burman Design",
      "General Full Factorial Design",
    ][i - 1],
    [],
    [
      range("Replicates", 2, 1, 100),
      [
        range("Factors", 3, 2, 10),
        range("Four-run blocks (3 = 12 runs)", 3, 2, 5),
        range("Levels per factor", 3, 2, 5),
      ][i - 1],
      ...(i === 3 ? [range("Factors", 2, 2, 5)] : []),
      positive("Residual SD", 0.1),
      positive("Detectable difference", 0.12),
    ],
    "Budget experimental runs for detecting a change in wall thickness.",
    "Known-SD two-sided normal power at 5% for one balanced main-effect contrast. SE = σ√(2 / observations per compared level).",
    "Check total runs against capacity and increase replicates until power reaches 80%.",
    "Independent errors, balanced orthogonal design. " +
      (i === 2
        ? "Use a supported screening run size. Main effects may be confounded with interactions."
        : "One planned comparison, without multiplicity correction."),
    "Can replication reduce standard error?",
    true,
  ];
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const fmt = (v) => (typeof v === "number" ? Number(v.toPrecision(6)) : esc(v));
function sample(names) {
  let seed = 7843;
  const u = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = () => Math.sqrt(-2 * Math.log(u())) * Math.cos(6.283185 * u());
  let load = 240;
  return Array.from({ length: 48 }, (_, i) => {
    const speed = 40 + i,
      group = (i % 3) + 1,
      rating = 2 + Math.floor(3 * u());
    load = 240 + 0.65 * (load - 240) + noise() * 6;
    return names.map(
      (v, j) =>
        +(
          { Speed: speed, Energy: load, Shift: group }[v] ??
          (names[0] === "Safety"
            ? Math.max(1, Math.min(5, Math.round(rating + 0.6 * noise())))
            : 5 +
              0.024 * j +
              (names[0] === "Speed" ? 0.002 * (speed - 60) : 0) +
              0.027 * group * noise())
        ).toFixed(4),
    );
  });
}
function explain(k, r, args, rows) {
  if (extra[k]) {
    const stats = r.stats;
    if ("Signals" in stats)
      return stats.Signals + " signals. Inspect departures in time order.";
    if ("Dispersion" in stats)
      return "Dispersion near 1 is consistent with nominal variation. A large value warrants investigating special causes before changing limits.";
    if (k === "rates" || k === "gof")
      return Object.values(stats).at(-1) < 0.05
        ? "At 5%, reject the null assumption."
        : "At 5%, evidence is insufficient to reject the null assumption.";
    return extra[k][4];
  }
  const v = Object.values(r.stats),
    number = (i) => fmt(v[i]);
  if ("Power" in r.stats)
    return (
      "At the proposed setting, power is " +
      (100 * v[0]).toFixed(1) +
      "%. This " +
      (v[0] >= 0.8 ? "meets" : "falls below") +
      " the 80% planning target. " +
      (k.startsWith("design")
        ? "The required input is replicates."
        : k.startsWith("eq")
          ? "Use the same sampling unit as the first field."
          : "")
    );
  if (k === "size")
    return (
      "Collect at least " +
      v[0] +
      " observations for the specified coverage and confidence."
    );
  if (k === "free")
    return (
      "The observed range achieves " +
      (100 * v[2]).toFixed(2) +
      "% confidence, " +
      (v[2] >= 0.95 ? "meeting" : "below") +
      " the 95% benchmark."
    );
  if (k === "normal")
    return (
      "The interval spans " +
      number(0) +
      " to " +
      number(1) +
      " mm. It " +
      (v[0] >= 4.8 && v[1] <= 5.2 ? "fits inside" : "extends outside") +
      " the illustrative 4.8–5.2 mm specification."
    );
  if (k === "items")
    return (
      "The audit scale has α = " +
      number(0) +
      ". " +
      (r.detail.some((row) => row[2] > v[0])
        ? "At least one item reduces consistency. Review it before changing the checklist."
        : "No single removal shown improves consistency.")
    );
  if (k === "runs")
    return (
      (v[2] < 0.05
        ? "Evidence against random order."
        : "Insufficient evidence against random order.") +
      " " +
      (Math.min(
        ...[1, -1].map(
          (s) => rows.filter(([x]) => s * (x - args[0]) > 0).length,
        ),
      ) < 10
        ? "Too few observations on at least one side for a dependable approximation."
        : "")
    );
  if (k === "adf")
    return v[0] < v[1]
      ? "Reject the unit-root null at 5% for this specification."
      : "Do not reject the unit-root null at 5%.";
  if (k === "box")
    return (
      "The transformed mean is " +
      number(0) +
      ". Do not compare it directly with a raw energy target."
    );
  if (k === "best" || k === "arima")
    return (
      "The first forecast is " +
      number(4) +
      " kWh. The dashed line marks the end of observed demand."
    );
  if (k === "table" || k === "variability")
    return (
      "Shift " +
      r.detail.find((t) => t[3] === v[1])[0] +
      " has the largest sample SD at " +
      number(1) +
      " mm."
    );
  if (k === "agreement")
    return (
      "Schedule " + number(0) + " ratings across " + args[1] + " inspectors."
    );
  if ("Pairs" in r.stats)
    return (
      "The median of " +
      v[0] +
      " pair statistics is " +
      number(1) +
      (k === "slope" ? " mm per m/min." : " mm.")
    );
  return (
    "The weakest result is column " +
    r.detail.find((t) => t[2] === v[0])[0] +
    ". " +
    (v[0] < 1
      ? "Investigate the process before accepting the fit."
      : "Check stability and model fit before relying on this estimate.")
  );
}

function chart(k, r, rows) {
  const v = r.series,
    scatter = k === "variability",
    ys = scatter ? rows.map((a) => a[1]) : v;
  const limits =
    r.stats.LCL === undefined ? [] : [r.stats.LCL, r.stats.Center, r.stats.UCL];
  const min = Math.min(
      ...limits,
      ys.reduce((a, b) => Math.min(a, b)),
    ),
    max = Math.max(
      ...limits,
      ys.reduce((a, b) => Math.max(a, b)),
    ),
    Y = (t) => 155 - (130 * (t - min)) / (max - min || 1);
  const X = (i, n) => 85 + (480 * i) / Math.max(1, n - 1);
  let shapes = "";
  if (scatter) {
    const g = r.detail.map((a) => a[0]);
    for (const [x, y] of rows)
      shapes +=
        '<circle r="3" opacity=".65" cx="' +
        X(g.indexOf(x), g.length) +
        '" cy="' +
        Y(y) +
        '"/>';
    g.forEach(
      (a, i) =>
        (shapes +=
          '<text text-anchor="middle" x="' +
          X(i, g.length) +
          '" y="176">' +
          a +
          "</text>"),
    );
  } else {
    let path = "";
    for (let i = 0; i < v.length; i += Math.ceil(v.length / 550))
      path += X(i, v.length) + "," + Y(v[i]) + " ";
    shapes =
      '<polyline stroke="currentColor" stroke-width="2" fill="none" points="' +
      path +
      '"/>';
    if (v.length < 65)
      shapes += v
        .map(
          (y, i) =>
            '<circle r="3" cx="' + X(i, v.length) + '" cy="' + Y(y) + '"/>',
        )
        .join("");
    if (k === "arima" || k === "best")
      shapes +=
        '<path d="M' +
        X(rows.length - 0.5, v.length) +
        ' 20v140" stroke="currentColor" stroke-dasharray="4 3"/>';
    shapes +=
      '<text x="85" y="178">' +
      (r.stats.Power !== undefined ? r.detail[0][0] : 1) +
      '</text><text x="565" y="178" text-anchor="end">' +
      (r.stats.Power !== undefined ? r.detail.at(-1)[0] : v.length) +
      "</text>";
  }
  return (
    "<figure><figcaption>" +
    (scatter ? "Wall thickness by shift" : esc(r.label)) +
    '</figcaption><svg role="img" aria-label="' +
    esc(scatter ? "Measurements grouped by shift" : r.label) +
    '" viewBox="0 0 590 190" fill="currentColor"><path stroke="currentColor" opacity=".35" d="M80 20v140h490M80 25h490"/><text x="2" y="28">' +
    fmt(max) +
    '</text><text x="2" y="155">' +
    fmt(min) +
    "</text>" +
    shapes +
    limits
      .map(
        (l, i) =>
          '<path fill="none" stroke="' +
          (i === 1 ? "#075c57" : "#a32f26") +
          '" stroke-dasharray="6 4" d="M85 ' +
          Y(l) +
          ' H565"/>',
      )
      .join("") +
    (limits.length
      ? v
          .map((t, i) =>
            t < limits[0] || t > limits[2]
              ? '<circle fill="#b92718" r="5" cx="' +
                X(i, v.length) +
                '" cy="' +
                Y(t) +
                '"/>'
              : "",
          )
          .join("")
      : "") +
    "</svg></figure>"
  );
}
export function install(existing, openStudy, download, tasks) {
  const dlg = document.getElementById("mtDialog"),
    $ = (s) => dlg.querySelector(s);
  Object.assign(lessons, extra);
  const entries = Object.entries(groups).flatMap(([group, ids]) =>
    ids.map((id) => {
      if (id === "Time series plot")
        id = existing.findIndex(
          (l) => l[0].toLowerCase() === "time series plot",
        );
      const native = typeof id === "number";
      const title = native
        ? titles[id] || existing[id][0].split(" · ").at(-1)
        : lessons[id][0];
      return { id, title, group, native };
    }),
  );
  entries.push(...workflows());
  entries.push(...tasks);
  const order = [
    "Basic Statistics",
    "Regression",
    "ANOVA",
    "DOE",
    "Control Charts",
    "Quality Tools",
    "Reliability/Survival",
    "Multivariate",
    "Time Series",
    "Tables",
    "Nonparametrics",
    "Equivalence Tests",
    "Power and Sample Size",
  ];
  const family = (e) => e.group.split(" → ")[0];
  entries.sort((a, b) => order.indexOf(family(a)) - order.indexOf(family(b)));
  const group = $("#mtGroup"),
    search = $("#mtSearch"),
    body = $("#mtBody");
  for (const key of order) {
    group.add(new Option(key, key));
    for (const sub of new Set(
      entries
        .filter((e) => family(e) === key && e.group !== key)
        .map((e) => e.group),
    ))
      group.add(new Option(sub, sub));
  }
  const records = "pk.analytics.practice.v1";
  let passed = new Set();
  try {
    passed = new Set(JSON.parse(localStorage.getItem(records) || "[]"));
  } catch {}
  function list() {
    $("#mtProgress").textContent =
      Object.keys(lessons).filter((k) => passed.has(k)).length +
      " / " +
      Object.keys(lessons).length +
      " practice sheet checks passed on this device";
    let previous = "";
    const filtered = entries.filter(
      (e) =>
        (!group.value ||
          group.value === e.group ||
          group.value === family(e)) &&
        (
          e.group +
          " " +
          e.title +
          " " +
          (e.native ? existing[e.id][0] : "") +
          " " +
          (e.use || (e.native ? when[e.id] : useSheet[e.id]))
        )
          .toLowerCase()
          .includes(search.value.trim().toLowerCase()),
    );
    for (const e of filtered.slice()) {
      if (!e.type || ready(e)) continue;
      const fit = entries.find(
        (candidate) => candidate.type === e.type && candidate.action === "fit",
      );
      if (!filtered.includes(fit)) filtered.splice(filtered.indexOf(e), 0, fit);
    }
    body.innerHTML =
      filtered
        .map((e) => {
          let heading =
            e.group !== previous ? "<h3>" + esc(e.group) + "</h3>" : "";
          previous = e.group;
          const locked = e.type && !ready(e);
          const use = e.use || (e.native ? when[e.id] : useSheet[e.id]);
          const hint = locked
            ? prerequisite(e)
            : e.task
              ? "Desktop practice"
              : e.type
                ? "Model worksheet"
                : e.native
                  ? "Browser lab"
                  : "Practice sheet";

          return (
            heading +
            '<div class="mt-choice"><button ' +
            (locked ? "disabled " : "") +
            'class="mt-entry" data-index="' +
            entries.indexOf(e) +
            '">' +
            (passed.has(e.id) ? "✓ " : "") +
            esc(e.title) +
            "<small>" +
            esc(hint) +
            (locked ? "" : " →") +
            "</small><span class='mt-when'>When to use · " +
            esc(use) +
            "</span></button>" +
            (e.native || e.task
              ? '<a class="caseLink" target="_blank" rel="noopener" href="?' +
                (e.native ? "study=" + e.id : "design=" + e.field) +
                '" aria-label="Worked example for ' +
                esc(e.title) +
                ' in a new tab">Worked example ↗</a>'
              : '<button type="button" class="caseLink" data-example="' +
                entries.indexOf(e) +
                '" aria-label="Worked example for ' +
                esc(e.title) +
                '">Worked example →</button>') +
            "</div>"
          );
        })
        .join("") ||
      "<p>No match. Clear your search or choose another menu.</p>";
    body.querySelectorAll("button.caseLink").forEach(
      (btn) =>
        (btn.onclick = () => {
          const entry = entries[btn.dataset.example];
          if (!entry.type) {
            study(entry, true);
            return;
          }
          $("#mtFilters").hidden = true;
          $("#mtBack").hidden = false;
          workspace(entry, body, download, true);
        }),
    );
    body.querySelectorAll(".mt-entry").forEach(
      (btn) =>
        (btn.onclick = () => {
          const e = entries[btn.dataset.index];
          if (e.type) {
            $("#mtFilters").hidden = true;
            $("#mtBack").hidden = false;
            workspace(e, body, download);
            return;
          }
          if (e.task) {
            dlg.close();
            e.task();
            return;
          }
          if (e.native) {
            dlg.close();
            document.getElementById("labOpen").click();
            openStudy(e.id);
            document
              .getElementById("method")
              .scrollIntoView({ block: "center" });
          } else study(e);
        }),
    );
    $("#mtFilters").hidden = false;
    $("#mtBack").hidden = true;
    dlg.scrollTop = 0;
  }
  function study({ id: k, group }, worked = false) {
    const [
      name,
      names,
      fields,
      problem,
      formula,
      read,
      caution,
      question,
      answer,
    ] = lessons[k];
    const initial = (extra[k] ? example(k) : sample(names))
      .map((row) => row.join(", "))
      .join("\n");
    $("#mtFilters").hidden = true;
    $("#mtBack").hidden = false;
    body.innerHTML =
      '<div class="mt-path">Stat → ' +
      esc(group) +
      " → " +
      esc(name) +
      '</div><h3 tabindex="-1">' +
      esc(name) +
      "</h3><p>" +
      "<b>When to use</b> · " +
      esc(useSheet[k]) +
      (extra[k] ? "" : "</p><p>" + problem) +
      "</p>" +
      sheetBrief(k, caution, fields, names) +
      "<details><summary>Repeat in Minitab</summary><p>" +
      (extra[k]
        ? "Download the worksheet and match the named columns in the displayed order. " +
          extra[k][4]
        : names.length
          ? "Download the input CSV, open it as a worksheet and follow the Stat menu path above. " +
            (k === "table" || k === "variability"
              ? "Use Wall as the response and Shift as the grouping variable."
              : k === "slope"
                ? "Use Speed as X and Wall as Y."
                : k === "delta"
                  ? "Use Line A as the first sample and Line B as the second."
                  : "Select " + names.join(", ") + " in worksheet order.")
          : "Follow the Stat path above. Enter the study settings shown below.") +
      " Match supported options, then compare the session output, units and assumptions. The browser uses the teaching method documented below. Desktop defaults and algorithms may differ.</p></details><form><fieldset><legend>Worksheet settings</legend>" +
      (names.length
        ? "<label>Simulated data · " +
          names.join(", ") +
          '<textarea rows="5" spellcheck="false">' +
          initial +
          "</textarea></label><small>Paste numeric rows without headings, separated by commas or tabs. Wall and line readings in mm, energy in kWh, speed in m/min. Shift and audit ratings use numeric codes.</small>"
        : "") +
      '<div class="mt-grid">' +
      fields
        .map(
          ([label, value, min, max, step]) =>
            "<label>" +
            esc(label) +
            '<input type="number" required value="' +
            value +
            '" min="' +
            min +
            '" max="' +
            max +
            '" step="' +
            step +
            '"></label>',
        )
        .join("") +
      '</div><div class="mt-actions"><button class="mt-run">Run analysis</button><button type="reset">Reset</button><button type="button" id="mtData">Download inputs</button></div></fieldset></form><div role="alert"></div><div id="mtReport"></div><details><summary>Method and assumptions</summary><p>' +
      formula +
      "</p><p>" +
      caution +
      "</p></details>";
    const report = $("#mtReport"),
      form = $("form"),
      error = $("[role=alert]");
    const inputs = () =>
      Array.from(form.querySelectorAll("input"), (el) => el.valueAsNumber);
    function parse() {
      if (!names.length) return [];
      const data = $("textarea")
        .value.trim()
        .split(/\r?\n/)
        .map((s) => s.split(/[,\t]/).map((t) => (t.trim() ? Number(t) : NaN)));
      if (
        data.some(
          (row) =>
            row.length !== names.length ||
            row.some((v) => !Number.isFinite(v) || Math.abs(v) > 1e9),
        )
      )
        throw Error(
          "Each row needs " +
            names.length +
            " finite numeric values. Use a decimal point and no blank cells.",
        );
      return data;
    }
    const csv = (type, head, rows) =>
      download(
        k + "-" + type + ".csv",
        Papa.unparse([head, ...rows]),
        "text/csv",
      );
    $("#mtData").onclick = () => {
      try {
        if (!form.reportValidity()) return;
        const rows = parse();
        csv(
          "input",
          names.length ? names : fields.map((f) => f[0]),
          names.length ? rows : [inputs()],
        );
      } catch (e) {
        error.textContent = e.message;
      }
    };
    form.oninput = form.onreset = () => {
      report.replaceChildren();
      error.textContent = "";
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      report.replaceChildren();
      error.textContent = "";
      try {
        const rows = parse(),
          args = inputs();
        if (k === "design1" || k === "design2") args.splice(2, 0, 1);
        const r = extra[k] ? runExtra(k, rows) : calculate(k, rows, args);
        if (
          [...Object.values(r.stats), ...r.series, ...r.detail.flat()].some(
            (v) => typeof v === "number" && !Number.isFinite(v),
          )
        )
          throw Error(
            "Undefined result. Check variation, row count and model assumptions.",
          );
        const stats = Object.entries(r.stats);
        report.innerHTML =
          '<h3 tabindex="-1">Session output</h3><div class="mt-grid">' +
          stats
            .map(
              ([l, v]) =>
                '<div class="mt-value">' +
                esc(l) +
                "<strong>" +
                fmt(v) +
                "</strong></div>",
            )
            .join("") +
          "</div>" +
          chart(k, r, rows) +
          (r.detail.length
            ? '<div class="mt-table" tabindex="0"><table><thead><tr>' +
              r.head.map((t) => "<th>" + esc(t) + "</th>").join("") +
              "</tr></thead><tbody>" +
              r.detail
                .slice(0, 100)
                .map(
                  (row) =>
                    "<tr>" +
                    row.map((v) => "<td>" + fmt(v) + "</td>").join("") +
                    "</tr>",
                )
                .join("") +
              "</tbody></table></div>" +
              (r.detail.length > 100
                ? "<small>Showing 100 rows. Download for all rows.</small>"
                : "")
            : "") +
          '<button id="mtExport">Download results</button><h4>Interpret the result</h4><p>' +
          explain(k, r, args, rows) +
          " " +
          read +
          "</p><h4>Independent practice</h4><p>" +
          (fields.length
            ? "Change " +
              esc(fields[0][0]) +
              " and predict the effect before rerunning."
            : "Replace the first reading with another plausible value and rerun.") +
          " Record whether your recommendation changes and why.</p><p>" +
          question +
          '</p><button id="mtYes">Yes</button> <button id="mtNo">No</button><p role="status"></p>';
        $("#mtExport").onclick = () =>
          csv(
            "results",
            k === "agreement" ? r.head : ["Metric", "Value"],
            k === "agreement"
              ? r.detail
              : [...stats, ...(r.head.length ? [[], r.head, ...r.detail] : [])],
          );
        for (const choice of [true, false])
          $(choice ? "#mtYes" : "#mtNo").onclick = () => {
            if (choice === answer) {
              passed.add(k);
              try {
                localStorage.setItem(records, JSON.stringify([...passed]));
              } catch {}
            }
            $("[role=status]").textContent =
              (choice === answer ? "Correct. " : "Review this answer. ") +
              (answer ? "Yes. " : "No. ") +
              caution +
              " " +
              read;
          };
        $("#mtReport h3").focus();
        $("#mtReport h3").scrollIntoView({ block: "start" });
      } catch (e) {
        error.textContent = e.message;
      }
    };
    if (worked) {
      form.requestSubmit();
      const banner = document.createElement("p");
      banner.className = "mt-note";
      banner.textContent =
        "Worked example · Review the prefilled inputs and calculated output, then change one setting or measurement and rerun.";
      body.prepend(banner);
    }
    $("#mtBody h3").focus();
    dlg.scrollTop = 0;
  }
  search.oninput = group.onchange = list;
  $("#mtBack").onclick = () => {
    list();
    search.focus();
  };
  $("#mtClose").onclick = () => dlg.close();
  document.getElementById("mtOpen").onclick = () => {
    list();
    dlg.showModal();
    search.focus();
  };
}
