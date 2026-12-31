# Release 3 — Phase 5: DIFT Downtime Index and SCALE

## Scope and source evidence
- Latest production source fetched for both routes and matched the R2 commit `c8d64fa` exactly by SHA-256 (DIFT `88464dde6d7c776718bbedb95c74aca86173660f4f3d8608bbbb06585019c58e`; SCALE `d217d35bf5b351b64f4c4272fd074250a13063fac6a6e69077b62f0f19`).
- Both pages now include an accessible twelve-element technical guide: overview, business problem, when to use, interactive visual, inputs, method, mathematics, worked example, decision, limitations, related frameworks and advisory context. The original full main HTML is retained byte-for-byte outside the inserted guide. All existing visuals, formulas, method links, disclosures, claims, calibration tables and references are unchanged. The new workbenches do not persist data or modify existing progress.
- Existing R1 design tokens and carefully scoped CSS; matching technical guide anchor `#decision-guide`. This is instructional and not an employer/client outcome or a decision approval.

## DIFT workbench
- Four explicitly synthetic exercise reasons, common scheduled hours per period, current lost hours/event counts, baseline lost hours. Frozen example cutpoints and actual source weights **0.10 / 0.40 / 0.20 / 0.30**. Raw formulas and each mapped score visible. Priority ranks, original priority bands, Pareto ranks and visual index bars shown, with explicit ties.
- Form validates finite positive denominators/current loss, positive integer counts, nonnegative baseline loss and reconciled total lost hours no larger than scheduled hours. Zero-event reason is explicitly unsupported because average duration is undefined.
- New exercise computes exact population median split points (no attempt to recreate the source's confidential or 25-reason example); equality is explicitly labeled a boundary because source provides no equality rule. Original published synthetic log-scale quadrant retained. Safety, environmental, customer or regulatory consequences take precedence.
- Worked reference A: D=60, I=2, F=2, T=1.5 gives 4/5/2/5, weighted 4.3 Critical. Changing current loss from 20 to 10 hours gives D=30, I=1, F=2, T=0.5; 2/4/2/5 produces 3.7 High. No causal, predictive or financial claim.

## SCALE workbench
- The original published hypothetical V10 medians and V11 example cuts only are offered (97/94/89%; 97.2/94.3/89.6% respectively). Conceptual percentile markers demonstrate 50th versus 55th percentile; not an observed yield histogram and no invented ventiles or estimation algorithm. Source's proposed maturity-to-target mapping is not represented as validated. No higher-than-median step can be evaluated without hypothetical commitment checkbox.
- Editable input and actual output tons; absent products excluded; nonnegative quantities, actual no larger than input, and positive total input validated. Candidate target weighted by input, actual weighted yield, expected output and signed actual-minus-expected gap shown. No automatic change to targets.
- Published Day 1 V11: 288.7/300 = 96.2333...%; Day 2: 183.9/200 = 91.95%; Day 2 V10 183/200 = 91.5%. Actual output quantities in the workbench are explicitly invented. No batch dataset or confidence intervals were supplied, so no actual distribution, bootstrap, SPC stability or Kruskal–Wallis result is fabricated.

## QA
- `scripts/transformation/dift-scale-r3.py` exercises 2 routes × 9 widths × 2 themes, including keyboard navigation, recalculation with independent arithmetic references, invalid inputs, reset, explicit no-commitment gate, both day presets, original DIFT SVG and source preservation. All new guide links opened locally, including fragment targets. Existing external reference links preserved but their current availability not claimed.
- See `dift-scale-r3.csv` for exact per-case outcomes; computed opaque text contrast only, not a full accessibility certification.

Final run: **36/36 passed**, 19 distinct technical-guide links inventoried; all local destinations and fragments verified. Lowest measured visible opaque text/control contrast was **5.02:1**. Both universal `#decision-guide` and `#technical-guide` deep links retained.
