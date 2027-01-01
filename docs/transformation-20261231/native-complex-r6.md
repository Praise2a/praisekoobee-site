# R6 / Phase 13 — opened engineering and management workspaces

## Audit
All 11 engineering lab routes, Engineering Lab directory and both management simulator entries were exercised in fresh guest browser contexts over four profiles (320×700, 390×844, 844×390 landscape, 1440×900) and both light/dark preference requests. Existing fixed-color technical output surfaces were retained; a native app's supported theme behavior was not converted. Browser requests were confined to local staging; the management tests used fallback rendering, not a fresh 3D/audio recertification.

The initial sweep found two actual MSA worksheet overflow states and four native Return-button click failures in desktop and landscape. The worksheet model select exceeded 320px viewport by 24px; the full-view layer had z-index 5, beneath sticky navigation (z-index 50). SPC full-view layer had the same stacking vulnerability (z-index 10), independently confirmed from its native CSS. The first probe also used the wrong chart-studio expanded selector for SPC and sometimes clicked the statistical curriculum before its module handler initialized; these eight SPC and five statistics probe errors were not counted as application defects. The corrected harness waits for the actual controls/dialog and uses the genuine SPC #stage.full.

## Fixes (CSS only)
- MSA Lab: `.stage.full` is raised to the same layer as existing Reliability Lab (1100), with contained overscroll; model/worksheet field labels and selects constrained to available width. No laboratory data, analysis, results, modes or calculations changed.
- SPC Lab: `#stage.full` is raised to 1100, with contained overscroll. No SPC constants, method rules, chart calculations or data changed.
- Cache version changes to the two native CSS links only. No other code changes in engineering or management apps. Shared Ask Praise launcher overlap is handled separately by the shared design task.

## Results
584 final opened-state checks passed, 112 fresh viewport/theme contexts across 14 routes. All final states have document horizontal overflow ≤2px, no oversized or horizontally displaced open root dialog/full workspace, no visible unauthorized offscreen form controls outside a local scroll area and no browser exceptions. Initial baseline and fixed-state rerun are retained in the JSON; final states include unaffected routes from the first pass and the corrected three-lab rerun. Relevant actual interactions:
- Statistical Engineering: 40 states, native curriculum modal, generated worksheet/analysis, graph editor and practice workspace.
- MSA: 40 states, native full workspace and both Return click/Escape, worksheet generator and simulation results. Independent focused hit-testing at 320px and landscape confirmed exit button occupies top hit target, and 320px worksheet overflow is now zero.
- SPC: 72 states, expanded workspace and Return/Escape, next sample, capability, run sheet, attributes, CUSUM/EWMA, Sixpack and native chart studio modal. Independent focused hit-testing confirms click target at 320px and landscape.
- Inference (24): expanded trial control group, actual Analyze output.
- DOE (24): native builder, eight-row synthetic worksheet and fit; residual SS 8 preserved, dialog exit.
- Precision Launch (24): instructional Field guide open/close only; did not operate or tune launch mechanism.
- Reliability Lab (32): select asset, complete expanded view return with button/Escape, asset evidence.
- Supply Chain (24): actual one-day and one-week inventory ledgers and charts.
- Monte Carlo (32): expand assumptions, native 1,000 paired-trial run, edit inputs after results.
- OEE (24): calendar picker, close, save baseline, scenario comparison.
- RCA (16): native A3 case file and evidence.
- Directory (24): actual expanded catalog card/category and clearing filter.
- Plant Manager (88): fresh guest unified campaign (not user campaigns), native full expansion and restoration, Finance, Procurement, Workforce, HSE, Credit, Studies, Enterprise, Quality, Operations panels.
- ReliabilityWorks (120): full facility button/Escape from plant overview and equipment lab, condition monitoring, diagnostic lab, shift meeting, work orders, finance, reports, experiments and native Help, and rendered report results.

The local horizontal scroll areas intentionally retained include Statistical Engineering #sheet, MSA .scroll, DOE .ax-table, Supply Chain and OEE .scroll, Plant Manager register table .scroll, and ReliabilityWorks #strip and .scroll. These isolate dense tables/worksheets or equipment strip instead of expanding the document; offscreen children of intentional scroll containers are not flagged as viewport failures. Vertical scroll in long dialogs/panels is supported, not treated as clipping. The probes do not replace individual mathematical, physical-instrument, WebGL/audio, or complete career-campaign certification.

Reproduce with `python scripts/transformation/native-complex-r6.py`. Optional `LABS` selects comma-separated routes; `REPORT` sets separate output location. Exact evidence: `native-complex-r6.json`.

Independent final repeat of both management simulators and Engineering Lab directory: 232/232 opened states, zero layout failures or browser/probe errors, exact measurements in the JSON. This confirms the broader unaffected-route run without double-counting these states in the 584-state primary result.
