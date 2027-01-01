// Each command has a different synthetic production trial and decision.
const scenarios = {
  reg: [
    "Size the first-pass trial|Does increasing speed raise wall thickness at nominal heat? Check the speed coefficient before assigning a trial.",
    "Release a short coil|Estimate mean wall thickness for a rush order at speed +1 and heat −1. Compare it with the 5.10 mm planning ceiling.",
    "Investigate a setup reversal|Compare the speed effect with the furnace cold and hot. Would a single speed correction work equally well on both shifts?",
    "Mark the thin-wall boundary|Locate settings producing less than 5.00 mm. Choose two neighboring settings for a confirmation trial.",
    "Explain the rolling surface|Look for a change in slope across the roll-speed range. Decide where another trial would best test the interaction.",
    "Cut gauge and energy losses|Find settings at or below 5.05 mm and 40 kWh per run. Reject settings below the separately specified minimum of 4.85 mm before trial.",
    "Center the new order|Find a trial setting near 5.03 mm. Compare a second target of 4.98 mm before changing the setup sheet.",
  ],
  binary: [
    "Investigate seam failures|Use inspection flags to estimate the odds of a reject as speed increases at nominal heat.",
    "Estimate reject risk|For speed +1 and heat −1, decide whether the fitted reject probability exceeds 30%.",
    "Compare furnace recipes|Determine whether the change in reject probability across speeds is greater at low or high heat.",
    "Locate the high-risk area|Mark the region above 40% predicted rejection. Propose a lower-risk trial point.",
    "Review nonlinear risk|Identify where a small change in speed produces the steepest change in rejection probability.",
    "Set an energy budget|Find points satisfying a maximum 25% reject probability and a 40 kWh energy ceiling.",
    "Plan a risk reduction trial|Find a setting close to a 15% event probability. Compare with 10% before committing inspection resources.",
  ],
  poisson: [
    "Count weld indications|Estimate the change in expected indications per 100 m when speed increases one coded unit at nominal heat.",
    "Staff reinspection|Predict indications per 100 m at speed +1 and heat −1. Decide whether a crew handling three indications per 100 m has enough average capacity.",
    "Separate rate effects|Compare expected defect counts across the two heat extremes as speed increases.",
    "Draw a rework boundary|Locate operating regions where the predicted count exceeds three indications per 100 m.",
    "Check a steep count increase|Explain why equal increments of speed can add different numbers of defects as the starting speed changes.",
    "Balance inspection and power|Find settings meeting two indications per 100 m and 40 kWh per run as upper limits.",
    "Target a manageable count|Choose a candidate setting near 1.5 indications per 100 m. Check whether reducing the target to one is feasible.",
  ],
  glm: [
    "Separate grade from setup|Estimate whether changing grade shifts mean wall thickness after controlling for speed and heat.",
    "Review a grade allowance|Check whether the adjusted grade difference is distinguishable from zero. Compare its size with the 0.06 mm engineering allowance.",
    "Quote a grade-specific order|Estimate grade 1 wall thickness at speed +1 and heat −1. Compare with the same settings for grade 0.",
    "Transfer a rolling recipe|Compare the speed effect at both heat extremes. Determine whether this model allows the effect to change by grade.",
    "Map a grade change|For grade 1, locate the region below 5.05 mm. Compare with grade 0 at the same settings.",
    "Review grade compensation|Check whether the two grade surfaces have different slopes or a constant offset.",
    "Qualify a low-energy grade|Screen grade 1 points against 5.08 mm and 40 kWh upper limits. Verify the lower wall specification separately.",
    "Set the grade 1 target|Find a candidate grade 1 setting nearest 5.04 mm. Check whether grade 0 requires a different setup.",
  ],
  mixed: [
    "Separate batch effects|Estimate how much wall thickness varies between randomly sampled batches after accounting for the two settings.",
    "Decide on a tool change|Use the paired batch difference to compare B with A. Is the interval consistent with zero?",
    "Plan the next batch|Predict the population mean under B for an unseen batch. Explain why one future reading could differ.",
    "Compare paired setups|Review the mean change from A to B. Check whether the batch-to-batch spread makes the comparison less precise.",
  ],
  stability: [
    "Plan retained samples|Build a monthly inspection schedule including the initial visit. Count the samples needed through month 11.",
    "Track adhesive aging|Estimate monthly strength loss in retained samples from a single batch. Check the sign of the fitted slope.",
    "Review storage at nine months|Predict mean retained strength at month 9. Compare it with the 96 MPa review threshold before scheduling extra tests.",
  ],
};
const model = {
  reg: [
    "Wall in mm",
    "Independent errors with roughly constant variance. Check residuals for curvature.",
    "Least squares minimizes the sum of squared wall errors.",
    "Use a binary model for pass/fail observations.",
  ],
  glm: [
    "Wall in mm, Grade coded 0 or 1",
    "Both grades must cover comparable settings. The grade shift is constant in this model.",
    "Least squares adds a fixed grade indicator to the speed, heat and interaction terms.",
    "Avoid an adjusted grade comparison if grade and settings are confounded.",
  ],
  binary: [
    "Defect, 1 for reject and 0 for pass",
    "Independent inspections with both outcomes and no complete separation.",
    "log[p/(1−p)] = η. Convert back with p = 1/(1+exp(−η)).",
    "Use count regression when a unit may contain multiple defects.",
  ],
  poisson: [
    "Count per 100 m",
    "Independent equal-length inspections. Check whether conditional variance is near the fitted mean.",
    "log(μ) = η. Exponentiate η for expected counts.",
    "Unequal lengths need an exposure offset. Do not compare raw counts across unequal lengths.",
  ],
  mixed: [
    "A and B in mm, one pair per batch",
    "Independent batches, paired measurements and roughly normal differences.",
    "B − A is the mean paired difference. Batch variance = max(0, variance of batch means − variance of differences / 4).",
    "With missing pairs use an appropriate unbalanced mixed model.",
  ],
  stability: [
    "Strength in MPa versus storage month",
    "Independent retained samples from one batch with approximately linear aging.",
    "Mean strength = intercept + slope × month. Least squares minimizes squared strength errors.",
    "Do not use this single-batch model to certify shelf life across batches.",
  ],
};
const method = {
  fit: [
    "Check the coefficient units and the fitted values against observations.",
    "A fit statistic alone cannot rule out bias.",
    "Remove the last two records, refit and explain which estimate changed most.",
  ],
  plan: [
    "Visits occur at 0, interval, …, (visits − 1) × interval.",
    "Counting from month 1 omits the baseline.",
    "Plan seven visits spaced two months apart. Check the final month.",
  ],
  Predict: [
    "Substitute the requested values into the fitted equation. Apply the inverse link for probability or count.",
    "A fitted mean is not an individual prediction limit.",
    "Change one predictor or setting. Compare the new predicted mean with your first result.",
  ],
  Comparisons: [
    "Use estimate ± t₀.₉₇₅,df × standard error for the single adjusted contrast.",
    "A small p-value does not establish that a difference matters in production.",
    "Change the last observation by 0.02 mm. Refit and compare interval endpoints.",
  ],
  "Factorial Plots": [
    "Subtract the low-setting fitted mean from the high-setting mean on each line.",
    "Different response-scale slopes can reflect a nonlinear link.",
    "Compare both endpoints with the observed range. Identify an intermediate setting for a trial.",
  ],
  "Contour Plot": [
    "Each band groups similar predicted values on a 31 × 31 grid.",
    "An estimated boundary is not a guaranteed specification limit.",
    "Find a neighboring point in another band and verify both using Predict.",
  ],
  "Surface Plot": [
    "Height represents the fitted response. Compare heights at fixed heat before changing heat.",
    "The viewing angle can exaggerate changes. Check numerical values.",
    "Use Predict at two opposite corners and quantify the response difference.",
  ],
  "Overlaid Contour Plot": [
    "Count grid points where both fitted responses are at or below their respective limits.",
    "A percentage of grid points is not a probability of conforming production.",
    "Reduce the energy ceiling by 2 kWh and recompute the feasible count.",
  ],
  "Response Optimizer": [
    "Choose the grid point minimizing |fitted response − target|.",
    "Target matching is different from minimizing the response. The grid can miss an optimum between points.",
    "Change the target and compare both the selected settings and the absolute error.",
  ],
};
export function caseInfo(e, actions) {
  const i =
    e.action === "plan"
      ? 0
      : (e.type === "stability" ? 1 : 0) + 1 + actions.indexOf(e.action);
  const [name, decision] = scenarios[e.type][i].split("|");
  return { i, name, decision };
}
const num = (v) => Number(v.toPrecision(5));
export function trial(e, actions) {
  const { i } = caseInfo(e, actions),
    t = e.type;
  const series = Object.keys(model).indexOf(t) * 10 + i + 1;
  let seed = series * 541;
  const u = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = () => u() + u() + u() - 1.5;
  if (t === "stability")
    return Array.from({ length: i === 0 ? 12 : 16 }, (_, m) => [
      m,
      num(100 - (0.36 + i * 0.04) * m + 0.4 * noise()),
    ]);
  if (t === "mixed")
    return Array.from({ length: 14 }, () => {
      const a = 5 + 0.09 * noise();
      return [
        num(a + 0.014 * noise()),
        num(a + 0.025 + 0.004 * i + 0.014 * noise()),
      ];
    });
  const rows = [];
  for (let rep = 0; rep < 6; rep++)
    for (let x = -2; x <= 2; x++)
      for (let z = -2; z <= 2; z++) {
        const grade = rep % 2,
          eta = (0.45 + 0.04 * i) * x - 0.38 * z + 0.17 * x * z;
        let y =
          5 +
          0.002 * i +
          0.047 * x -
          0.026 * z +
          0.012 * x * z +
          0.015 * noise() +
          (t === "glm" ? 0.043 * grade : 0);
        if (t === "binary") y = +(u() < 1 / (1 + Math.exp(0.65 - eta)));
        if (t === "poisson") {
          let bound = Math.exp(-Math.exp(0.82 + eta * 0.42)),
            w = u();
          y = 0;
          while (w > bound) {
            y++;
            w *= u();
          }
        }
        rows.push([
          x,
          z,
          ...(t === "glm" ? [grade] : []),
          num(y),
          num(40 + 2 * x + 3 * z + noise()),
        ]);
      }
  return rows;
}
export function settings(t, a) {
  if (a === "Predict") return t === "stability" ? [9] : [1, -1];
  if (a === "Overlaid Contour Plot")
    return [{ reg: 5.05, binary: 0.25, poisson: 2, glm: 5.08 }[t], 40];
  if (a === "Response Optimizer")
    return [{ reg: 5.03, binary: 0.15, poisson: 1.5, glm: 5.04 }[t]];
  return [];
}
export function guide(e, actions, fitTitle) {
  const { name, decision } = caseInfo(e, actions),
    t = e.type,
    a = e.action;
  const [units, assume, math, avoid] = model[t],
    [rule, mistake, practice] = method[a];
  const overlay = a === "Overlaid Contour Plot";
  const setup =
    t === "mixed"
      ? "Use long form in desktop software. Stack A and B as response, retain batch ID, use setting as fixed and batch as random."
      : t === "stability"
        ? "Use Month as time and Strength as response."
        : "Use Speed and Heat as continuous predictors including their product" +
          (t === "glm" ? ", and Grade as a fixed categorical factor" : "") +
          ". The two predictors use coded levels −2 to +2. " +
          (overlay
            ? "Fit Energy (kWh per run) separately with speed, heat and their product."
            : "");
  return (
    '<section class="worked"><small>WORKED EXAMPLE · SIMULATED MILL DATA</small><h3 tabindex="-1">' +
    name +
    "</h3><p>" +
    decision +
    "</p><p><b>When to use</b> · " +
    e.use +
    "</p><p><b>When to avoid</b> · " +
    avoid +
    "</p><details><summary>Data, assumptions and calculations</summary><p>" +
    units +
    ". " +
    assume +
    "</p><p>" +
    math +
    " " +
    (t === "binary" || t === "poisson"
      ? "η = β₀ + β₁ Speed + β₂ Heat + β₃ Speed × Heat. "
      : "") +
    rule +
    "</p></details><details open><summary>Walkthrough</summary><ol><li>Download the worksheet or use the example below. " +
    setup +
    "</li><li>Stat → " +
    e.group +
    " → " +
    (a === "plan" ? e.title : fitTitle) +
    ". " +
    (a === "plan"
      ? "Set 12 visits one month apart, starting at zero."
      : "Check column assignments and fit the model.") +
    "</li>" +
    (actions.includes(a)
      ? "<li>Return to the same submenu and choose <b>" +
        a +
        "</b>. " +
        (t === "glm" && a !== "Comparisons" ? "Select grade 1. " : "") +
        (t === "mixed" && a === "Predict" ? "Select B. " : "") +
        (settings(t, a).length && t !== "mixed"
          ? "Use the prefilled values " +
            settings(t, a).join(", ") +
            " in order. "
          : "") +
        "Read the result below.</li>"
      : "") +
    '</ol></details><p class="mt-note"><b>Common mistake</b> · ' +
    mistake +
    "</p><p><b>Independent practice</b> · " +
    practice +
    "</p></section>"
  );
}
export function lessonCheck(
  host,
  e,
  value,
  question,
  reason,
  decision,
  graph = [],
) {
  const wrap = document.createElement("section");
  wrap.className = "worked answer";
  const expected = num(value);
  let svg = "";
  if (graph.length) {
    const min = Math.min(...graph),
      max = Math.max(...graph);
    const points = graph.map((v, i) => [
      65 + (350 * i) / (graph.length - 1),
      120 - (95 * (v - min)) / (max - min || 1),
    ]);
    svg =
      "<figure><figcaption>" +
      (e.action === "Comparisons"
        ? "Lower bound · contrast · upper bound"
        : e.action === "plan"
          ? "Visit dates in months"
          : e.action === "fit"
            ? "Observed responses in worksheet order"
            : "Fitted means across the design") +
      '</figcaption><svg viewBox="0 0 440 150" role="img" aria-label="Example results"><text x="0" y="25">' +
      num(max) +
      '</text><text x="0" y="120">' +
      num(min) +
      '</text><polyline points="' +
      points.join(" ") +
      '" fill="none" stroke="#08736e" stroke-width="2"/>' +
      points
        .map(
          ([x, y]) =>
            '<circle cx="' + x + '" cy="' + y + '" r="2.5" fill="#075c57"/>',
        )
        .join("") +
      "</svg></figure>";
  }
  wrap.innerHTML =
    svg +
    "<h4>Read the output</h4><p>" +
    reason +
    "</p><p><b>Next decision</b> · " +
    decision +
    "</p><form><label>Check your result · " +
    question +
    '<input type="number" step="any" required placeholder="Enter a number"></label><button>Check answer</button> <button type="button">Explain</button><p role="status"></p></form>';
  const form = wrap.querySelector("form"),
    status = form.querySelector("p");
  const key = "pk.analytics.case." + e.type + "." + e.action;
  form.onsubmit = (event) => {
    event.preventDefault();
    const correct =
      Math.abs(form.querySelector("input").valueAsNumber - expected) <=
      Math.max(0.00001, Math.abs(expected) * 0.001);
    status.textContent = correct
      ? "Correct. " + reason
      : "Check the units and rounding. Use at least four significant digits or select Explain.";
    if (correct)
      try {
        localStorage.setItem(key, "passed");
      } catch {}
  };
  form.querySelector("[type=button]").onclick = () =>
    (status.textContent = "Answer · " + expected + ". " + reason);
  host.append(wrap);
}
