# Post-acceptance performance correction
Owner requested that all measurable performance targets be achieved. The original native Statistics workspace produced reproducible desktop Lighthouse 79 / CLS .32478. The original first-paint layout contained empty study step tabs and brief; independent CSV fetches then ran in seven successive waves, shifting the entire analysis workspace after paint.
- Preserve the exact initial ANOVA study's existing Problem Statement, Business Impact, Study Objective, example column names, row count and step labels in initial HTML; the native application still renders the same brief and initializes all 189 methods. No speculative fixed empty height, hidden results, or calculation substitution.
- Load independent native example worksheets concurrently, keeping original parsing, order in the gage array, file versions and all native formulas/analysis/export functions. Workspace and tabs are temporarily inactive until their respective native data initialize; an unavailable dataset reports a visible error and leaves unavailable controls inactive. If only curriculum JSON fails, the working browser analysis remains usable. No-JS keeps the initial brief and existing guide visible.
- No numerical/report/model modules, worksheet source, course content, progress storage or existing user data changed. Native test scripts now wait for actual ready controls rather than the already-visible brief.
- Direct startup regression: nine actual browser cases: both themes and 320/390/1440, intentionally delayed initial dataset, static-versus-native exact text, all 189 methods, ten steps, 15 worksheet rows, native result and a seeded progress record unchanged; two deliberately failed data endpoints; no-JS fallback.
- Native exact-ref suites: 5/5 passed; 189/189 report exports, 96 invalid inputs rejected, 115,200 case variants, independent numerical checks (including 14 DOE designs and MSA), 1440/390/320 import/export/challenge workflow. See [native CSV](statistics-native-followup.csv), [startup cases](statistics-startup-functional-followup.txt) and executable [startup test](../../scripts/transformation/statistics-startup-followup.py).
- The earlier two candidate pass pairs were desktop 100, mobile 99, and desktop 100, mobile 98. Final source was then tested across the original full six-page benchmark matrix with the same Lighthouse 13.9.1 and Chromium 158 procedure; prior reports and earlier score variation remain in PERFORMANCE-R7.md. Lab observations are not field INP or a guarantee across all individual runs.

## Completed post-release acceptance matrix

12/12 latest page/device samples meet all Lighthouse performance, accessibility, SEO, LCP and CLS targets. Field INP remains unmeasured.

| Page | Device | Performance | Accessibility | SEO | LCP (s) | CLS |
|---|---|---:|---:|---:|---:|---:|
| home | mobile | 99 | 99 | 100 | 1.357 | 0.00205 |
| home | desktop | 100 | 99 | 100 | 0.529 | 0.00541 |
| hub | mobile | 91 | 100 | 100 | 1.569 | 0.00319 |
| hub | desktop | 100 | 100 | 100 | 0.380 | 0.00757 |
| catalog | mobile | 98 | 100 | 100 | 1.684 | 0.00072 |
| catalog | desktop | 100 | 100 | 100 | 0.389 | 0.00209 |
| search | mobile | 98 | 96 | 100 | 1.340 | 0.00079 |
| search | desktop | 100 | 96 | 100 | 0.326 | 0.00198 |
| stats | mobile | 99 | 100 | 100 | 1.612 | 0.00288 |
| stats | desktop | 100 | 100 | 100 | 0.441 | 0.01379 |
| rw | mobile | 99 | 100 | 100 | 1.069 | 0.02489 |
| rw | desktop | 96 | 100 | 100 | 1.366 | 0.06729 |

[Machine-readable official benchmark results](followup-lighthouse-final.csv). Retained all prior measurements in the original report. This matrix is based on the exact revised source before deployment; the live deployment must still be checked.

## Production verification
All 38 checked public files match the tested release exactly (27 changed public files and 11 protected entrypoints/data files). All 20 actual production browser states passed: 16 grouped menu states plus 4 Statistics native ANOVA/P-chart checks, light/dark at 390/1440, and a seeded progress record was unchanged. The live deployment was PR #329, commit `89f7ba6ce9e543835577cfabb6e6f98e30c1750b`, Pages run 53066013473 successful. See [production byte evidence](followup-production-bytes.json) and [production UI checks](followup-production-browser.json).
