# Release 5 — Phase 9: Engineering Academy laboratories

## Scope and preservation
- Reviewed actual latest production and repository source at R4 commit `7c45456`. All 23 exact entry routes (11 native lab launches, 11 individual guides and existing Engineering Lab directory) matched production SHA-256; see `engineering-live-baseline-r5.txt`.
- The existing eleven labs have extensive original guides, in-app help links and substantial engines. This phase intentionally **does not rebuild** an engine or invent separate learner progress. All eleven original native index files and all original guide content from each first chapter onward are byte-identical to R4; no application logic, saved data, native scoring, progress, certificate or course files changed.
- Every original individual guide now has a compact study brief with 13 explicit elements: **business problem, why study this, learning objectives, recommended background, instructions, data collection, workspace, results, interpretation, recommended action, help/troubleshooting, export/records, limits/assumptions**. Each specific entry links to the relevant original chapter (143 source-grounded entries, in `engineering-elements-r5.csv`). Original guide navigation and all prior anchors preserved. The brief is a disclosure, closed on ordinary visits so existing guide content remains accessible; direct #study-brief links open it; print opens then restores it.
- Directory adds source-backed category shortcut buttons while retaining existing advanced filters, recent launch history and storage handling. Original eleven actual screenshots, cards, links, descriptions and existing outcomes remain. Responsive compact mobile cards retain their original content. Every card now has separate Open Help Guide and Study brief links.
- All labs remain simulated instructional applications. Precision Launch references only the existing educational virtual exercise and its statistical evidence, not real equipment or weapon function. Actual Minitab Desktop equivalence, plant calibration or professional certification is not claimed.
- The original guide generator was not changed: future regeneration should preserve the added study brief and its original chapter anchors.

## Numerical evidence
Seven original native reference/regression suites executed unchanged; all passed. Details in `engineering-reference-r5.csv`.
- Statistical Engineering: independent SciPy/formulas, fourteen DOE designs and independent MSA.
- MSA: seven study modes, correction/confirmation, exact crossed ANOVA, agreement/CI and sampling.
- SPC: rules, stages, variable-limit and transformation checks, X̄/R, I/MR, EWMA startup and product-specific moving-range breaks.
- Inference: 24 independent method references, zero-effect F tests and invalid/zero-variance guards.
- DOE: matrix/design and zero-error inference.
- Supply Chain: worked day 1/7/90, 216 × 90-day scenarios with stock/order/capacity reconciliation and replay.
- OEE: worked cases and 1,000 random weeks, output/loss reconciliation, period Pareto denominator and undefined ratios.

## Browser evidence
- `engineering-direct-r5.py`: 44/44 verified actual fresh Study brief link navigations from catalog, all 11 guides × 390/1440 × both themes by keyboard, direct disclosure opens with all thirteen facts, no horizontal overflow.
- Native launch and guide/directory matrix in `engineering-r5.py` uses all nine widths and both themes. Browser native checks use WebGL-disabled fallback; no claim that current run independently re-certified WebGL rendering, physical equipment or Minitab Desktop. Separate actual control interactions exercise representative existing functions; all full source engines left intact.

Final matrix **414/414 passed**: 18 directory, 198 guide and 198 native launch checks (11 × nine widths × two themes each), with 44 existing native control interactions (390/1440 × both themes). No page errors or horizontal document overflow. The native exercises included Statistics Run analysis, MSA Measure one, SPC Next sample, inference Analyze, DOE eight-row synthetic worksheet (independent residual SS=8), Precision Launch native Field guide open/close only, Reliability asset selection and expanded return, Supply Chain advance one day, Monte Carlo 1,000-trial simulation results, OEE baseline/scenario change, and RCA method/case file. These representative UI checks are not exhaustive native control, export or physical certification tests; pre-existing numerical regression evidence is separate.
Focused final directory check **18/18**: main height at 320/375/390/430 is 6,564/5,404/5,305/5,141 px (844 px viewport: ~7.8/6.4/6.3/6.1 screens). Minimum visible opaque directory card/control text contrast was 5.51:1; original guide chapters and native UI not claimed comprehensively re-certified. Evidence: `engineering-directory-r5.csv`, `engineering-r5.csv`, `engineering-direct-r5.csv`.
