const rules = [
  [
    [1, 71, 8, 67],
    "A summary cannot test a causal claim. Stratify mixed populations before combining readings.",
    "Recompute after omitting a single extreme value on a copy. Which statistic moved most?",
  ],
  [
    [12, 6, 10, 11],
    "Do not use mean comparisons for binary outcomes. Use matched differences only when rows represent the same units.",
    "Change the reference or comparison data on a copy. Check the interval against a meaningful engineering difference.",
  ],
  [
    [13, 14, 30, 31, 47, 45],
    "Do not count multiple defects on one item as separate defective units. Each inspected item has one binary result.",
    "Increase inspection coverage while holding the fraction constant. Compare uncertainty.",
  ],
  [
    [114, 33, 32, 48, 46, 121],
    "Counts from unequal exposures need denominators. A binomial model is more appropriate for one pass/fail decision per unit.",
    "Double counts and exposure together. Explain what changes about the estimated rate and precision.",
  ],
  [
    [15, 16, 17],
    "Outliers and heavy tails can distort variance tests. Inspect within-group plots first.",
    "Compare the spread with and without one extreme value. Document why deleting a valid reading would bias the comparison.",
  ],
  [
    [115, 72, 7, 165],
    "Do not extrapolate beyond the observed range or infer causation from association. Check whether batches explain the trend.",
    "Hold back the last five observations and check the direction of the relationship.",
  ],
  [
    [9, 73, 36, 37, 188, 94],
    "Do not mix different processes to force a single distribution fit. Retain original units for engineering decisions.",
    "Inspect the upper tail separately. Would one unusually high reading change the decision?",
  ],
  [
    [166, 167],
    "Check the category order. Use an ordinal link only if the levels have a defensible order.",
    "Compare predicted category probabilities for two settings and check that they sum to one.",
  ],
  [
    [0, 118, 91, 92, 163],
    "Do not treat repeated readings on the same part as independent replicates. Use a repeated or mixed design when required.",
    "Compare the groups separately by one additional factor. Check for a reversal of the apparent effect.",
  ],
  [
    [28, 29, 156, 27, 97, 95, 96, 168, 169, 170, 142, 143, 145],
    "Do not reorder readings or pool deliberate process changes into one reference period. Specifications cannot replace control limits.",
    "Introduce a sustained shift on a copy. Locate the first signal and distinguish a change in spread from a change in location.",
  ],
  [
    [123, 124, 125, 175, 176, 177, 178, 179, 180, 181],
    "Do not record surviving units as failures. Check whether exposure, censoring and repair history match the selected model.",
    "Compare two planning horizons and explain how limited failure evidence affects the recommendation.",
  ],
  [
    [112, 182, 183, 184, 113, 185],
    "Do not let units dominate distances. Check scales, missing measurements and unusual observations before interpreting groups.",
    "Rescale one column and compare the result. Explain whether the business grouping still holds.",
  ],
  [
    [186, 187, 74, 76, 75, 77, 78],
    "Do not enter percentages as independent counts. Investigate sparse or empty categories.",
    "Pool two defensibly related categories and compare the resulting pattern.",
  ],
  [
    [68, 103, 107, 104, 105, 106, 108, 99, 98, 100, 101, 102, 153],
    "Do not shuffle periods or bridge unrecorded gaps without checking the sampling interval.",
    "Reserve the final five observations and compare conclusions with the full history.",
  ],
  [
    [79, 80, 81, 82, 83, 84],
    "Ranks do not repair dependence. Check whether observations are paired, blocked or independent before ranking.",
    "Introduce a tie in a copy and inspect how ranks and the conclusion change.",
  ],
  [
    [85, 86, 87, 171],
    "Do not infer equivalence from an insignificant difference or choose the margin after seeing the result.",
    "Halve the margin without changing observations. Does the same interval still demonstrate equivalence?",
  ],
  [
    [172, 18, 19, 20, 21, 22, 23, 24, 25, 26],
    "Do not use a post hoc effect to justify the original sample size. Check whether sample size is per group or total.",
    "Increase precision or reduce the smallest effect of interest. Recalculate the required observations.",
  ],
  [
    [34, 35, 38, 158],
    "Do not release material on a capability index before establishing stability and measurement adequacy.",
    "Tighten both specifications on a copy. Compare the index and the observed failure fraction.",
  ],
  [
    [39, 43, 154, 40, 41, 42, 155, 44],
    "Check whether parts are shared, nested or rated categorically. Production variability cannot substitute for repeat measurements.",
    "Change one repeat reading or rating. Decide whether the evidence points to the instrument or the appraiser.",
  ],
  [
    [152, 174, 122],
    "A lot acceptance decision cannot demonstrate long-term process capability. Check producer and consumer risks separately.",
    "Compare the acceptance probability at a good and a poor quality level.",
  ],
  [
    [93, 173, 146],
    "A large contribution or suspected cause needs confirmation before a corrective action is authorized.",
    "Plan an independent check of the leading cause using the next production lot.",
  ],
];
export function companion(id, study, lesson, select, download) {
  const panel = document.getElementById("caseGuide");
  const rule = rules.find(([ids]) => ids.includes(id));
  panel.hidden = false;
  panel.innerHTML =
    "<small>WORKED EXAMPLE · SIMULATED PRODUCTION STUDY</small><h3></h3><p></p><p><b>When to avoid and common mistakes</b> · " +
    (rule?.[1] ||
      "Check sampling and measurement conditions before applying this method.") +
    "</p><p><b>Independent practice</b> · " +
    (rule?.[2] || "Test the same decision on a second lot.") +
    '</p><div class="mt-actions"></div>';
  panel.querySelector("h3").textContent = study.title;
  panel.querySelector("p").textContent = lesson[1];
  const buttons = panel.querySelector("div");
  function add(text, action) {
    const el = document.createElement("button");
    el.textContent = text;
    el.onclick = action;
    buttons.append(el);
  }
  add("Download example inputs", download);
  for (const [label, step] of [
    ["Theory & limits", 2],
    ["Minitab steps", 4],
    ["Interpretation", 7],
    ["Recommendation", 8],
    ["Assessment", 9],
  ])
    add(label, () => {
      select(step);
      document
        .getElementById(step === 9 ? "lesson" : "brief")
        .scrollIntoView({ block: "center" });
    });
  add("View calculated output", () =>
    document.getElementById("session").scrollIntoView({ block: "start" }),
  );
}
const problems = {
  rates: "Do two inspection lines report different flaw rates per metre?",
  gof: "Can the service desk plan staffing with a Poisson model for defects per equal-length coil?",
  deming:
    "Can a portable wall gauge replace the reference instrument without a scale correction?",
  pls: "Can correlated rolling speed and temperature signals predict wall thickness?",
  binaryline: "At which rolling speeds does the estimated defect risk rise?",
  anom: "Which crew means warrant a setup review against the mill average?",
  nested:
    "Does wall variation arise mainly between mills or lots within a mill?",
  xbar: "Did rolling setup move the center of five-tube subgroup readings?",
  rchart:
    "Which five-tube groups have unusually large extreme-to-extreme spread?",
  schart:
    "Does thickness variation within a five-tube sample remain consistent?",
  zone: "Do repeated small departures build enough evidence to review the setting?",
  zmr: "Is there a signal after accounting for changes in product targets and scales?",
  ind: "Is individual casting thickness stable between consecutive inspections?",
  mr: "Which adjacent readings suggest a sudden change in measurement variation?",
  pd: "Are binary rejects more dispersed than a binomial chart assumes?",
  ud: "Is a Poisson variance adequate for inspection defects per unit of exposure?",
  joint:
    "Do changes in paired dimensions affect the center, covariance, or both?",
};
export function sheetBrief(k, caution, fields, names) {
  const task = problems[k];
  const edit = fields.length
    ? "Enter the settings in the order shown. Change one planning assumption at a time."
    : "Keep the column order " +
      names.join(", ") +
      ". Compare the first result with a rerun on a copy.";
  return (
    (task ? "<p><b>Mill decision</b> · " + task + "</p>" : "") +
    "<p><b>When to avoid and common mistakes</b> · " +
    caution +
    "</p><p><b>Try it</b> · " +
    edit +
    " Use Reset to recover the original example.</p>"
  );
}
