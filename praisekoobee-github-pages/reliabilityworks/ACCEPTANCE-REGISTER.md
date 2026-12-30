# ReliabilityWorks — acceptance register (December 30, 2026)

**Scope:** all 46 original sections mapped to reproducible internal evidence. “Internal acceptance” is a software/training-model finding, not external engineering certification. Formal acceptance cannot be represented as 100% while dependencies and unachieved challenge targets remain.

| Section | Result | Evidence / limitation |
|---|---|---|
| 1 — The overall concept | Internal acceptance | Six modes, engine, theme, integrated feature tests; platform operational. |
| 2 — Main operating modes | Internal acceptance | management.mjs and management_browser.py; six modes and transitions. |
| 3 — The physical manufacturing facility | Internal acceptance/physical limit | facility-state-acceptance.md; 33 areas, 14 models, 70 selections, WebGL2 and fallback; teaching geometry. |
| 4 — Equipment hierarchy and asset management | Internal acceptance | core-acceptance.mjs, deterioration-review.mjs; asset hierarchy, register, condition, history. |
| 5 — Interactive equipment laboratory | Internal acceptance/physical limit | facility-state-browser.py and core-acceptance-browser.py; rotate, inspect, explode, live maintenance. |
| 6 — Equipment deterioration and failure engine | Internal acceptance/field limit | deterioration-review.md: 18 factors, matched seed and latent defect. |
| 7 — Maintenance strategies | Internal acceptance | deterioration-review.mjs; 16 policy trigger/scope checks. |
| 8 — Computerized Maintenance Management System | Internal acceptance | engine.mjs, core.mjs, safety-acceptance.mjs; actual requests, planning, authorization, work, verification. |
| 9 — Preventive maintenance program development | Internal acceptance | pm.mjs, maintenance-period.mjs; observed obligation cohort and missed cases. |
| 10 — Maintenance planning and scheduling | Internal acceptance | planning.mjs, planner_browser.py; finite crew/tool/material windows. |
| 11 — Maintenance workforce management | Internal acceptance | crew.mjs, finance-acceptance.mjs; staffing, skill, cost allocation. |
| 12 — Spare parts and warehouse management | Internal acceptance | inventory.mjs, facility-state-browser.py; receipts, serial trace, reservations, movement. |
| 13 — Purchasing and contractor management | Internal acceptance | purchasing.mjs and finance-acceptance.mjs; qualified suppliers and contractor cost. |
| 14 — Predictive maintenance and condition monitoring laboratory | Internal acceptance/field limit | NEXT-ANALYTICAL-ACCEPTANCE.md: 14 instrument categories, uncertainty and teaching thresholds. |
| 15 — P–F curve and failure detection | Internal acceptance/field limit | next-instruments.py and detection.mjs; combined detection, P–F and economics. |
| 16 — Reliability engineering and statistical laboratory | Internal acceptance/external limit | NEXT-ANALYTICAL-ACCEPTANCE.md; mathematical/SciPy checks; actual Minitab not available. |
| 17 — Maintenance interval optimization laboratory | Internal acceptance | review-analytics.py, engine.mjs, reference-calibration.mjs; cost/life optimization and boundary tests. |
| 18 — Equipment criticality and risk management | Internal acceptance | risk.mjs, risk-review.mjs; calibrated teaching risk criteria, not certification. |
| 19 — Failure Mode and Effects Analysis laboratory | Internal acceptance | risk-review.mjs and risk_browser.py; FMEA records and residual risk. |
| 20 — Reliability-Centered Maintenance laboratory | Internal acceptance/external limit | risk.mjs, RCM decisions; official SAE scope reviewed, licensed clause review pending. |
| 21 — Root cause analysis and failure investigation | Internal acceptance | risk-review.mjs; investigation, recorded evidence, linked CAPA and effectiveness. |
| 22 — Total Productive Maintenance laboratory | Internal acceptance | risk_browser.py and risk-review.mjs; TPM, autonomous strategy, workplace audits. |
| 23 — Safety and permit-to-work management | Internal acceptance/external limit | SAFETY-STANDARDS-ACCEPTANCE.md; 157 denial assertions, 16 categories; not physical safety authorization. |
| 24 — Shutdown and turnaround management | Internal functionality; target not passed | live_shutdown.mjs; 85 work orders with handback, 179h versus 72h target, transparent overrun. |
| 25 — Maintenance financial management | Internal acceptance | finance-acceptance-review.md; actual transactions, 16 categories, decade, independent financial equations. |
| 26 — Maintenance performance and KPI dashboard | Internal acceptance | review-reconciliation.mjs, period maintenance, annual-budget-review.mjs. |
| 27 — Graphs, charts and analytical reporting | Internal acceptance | review-charts-browser.py, next-analytics-browser.py, report-acceptance.py; chart and export paths. |
| 28 — Realistic simulation clock | Internal acceptance | clock.mjs, review-multiyear.mjs, finance-acceptance.mjs; intervals, storage and calendar duration. |
| 29 — Daily maintenance meetings | Internal acceptance | business events and daily meeting records in enterprise.mjs; enterprise acceptance tests. |
| 30 — Random industrial events | Internal acceptance | enterprise.mjs, hazard-scenario.mjs, facility weather and safety state tests. |
| 31 — Production and maintenance coordination | Internal acceptance | production plan, utility and warehouse checks; actual line throughput reconciled. |
| 32 — Maintenance experiments laboratory | Internal acceptance | next-protocol-acceptance.mjs; all 20 randomized protocols and confirmation rubrics. |
| 33 — Complete training academy | Internal review; learner evidence pending | academy-checkpoint-acceptance.csv: 1,540 rows; 1,190 internal and 350 learner/campaign evidence dependent. |
| 34 — Industry standards and professional alignment | External review pending | SAFETY-STANDARDS-ACCEPTANCE.md: 18 official catalogue scope/edition checks; licensed clause review, qualified professional and field evidence still needed. |
| 35 — Career progression and game mechanics | Internal boundary verification; full earned progression pending | 15 roles, unique authority/interviews, gated promotions, actual portfolios, appraisals and role-specific evidence; full long career player run not certified. |
| 36 — Challenge mode | Partial acceptance | 45 configurations and 15 actual scenario interventions; successful cases and measurable nonpasses in challenge-playthrough.mjs; no claim all targets achieved. |
| 37 — The ultimate open simulation | Internal functionality | Open simulator, actual independent saved campaign, 10-year activity; continuous plant performance not guaranteed. |
| 38 — Performance scoring system | Internal acceptance | Management objectives, serious safety cap, weighted score and coverage; actual campaign outcomes. |
| 39 — Reports and document generation | Internal acceptance; native app limits | 24 reports × six browser exports; parsers, LibreOffice verification; Microsoft Office not installed. |
| 40 — Instructor and classroom management | Infrastructure pending | Local Node/SQLite server and independent two-context auth/classroom test; authenticated persistent hosted server and live URL pending user hosting selection. |
| 41 — Recommended simulator interface | Internal acceptance | 38 screens × 2 themes × 3 widths; opened exercises, charts, academy, facility and navigation tested. |
| 42 — Independent software architecture | Internal acceptance | GitHub Pages + separate server, versioned JS modules, offline browser state, backups; hosted backend pending. |
| 43 — What a typical day would look like | Internal acceptance | 24 guided checkpoints and actual 12-hour coached shift; recorded outcomes. |
| 44 — Recommended development roadmap | Review ongoing | All scope packages mapped, tested and independently documented; outstanding external tests and hosting not represented as complete. |
| 45 — Recommended platform name | Internal acceptance | ReliabilityWorks name and dedicated existing route preserved. |
| 46 — The complete vision | Partial final acceptance | Internal engineering acceptance evidence assembled; hosted classroom, actual Minitab, external professional review and remaining full-playthrough proofs unresolved. |

## Outstanding release boundaries

- Public classroom infrastructure requires the approved persistent host, sign-in and verification of actual remote student/instructor sessions. The local server is implemented, not a public classroom.
- Physical measurement/deterioration models require real field readings and OEM data. Independent mathematical references are not Minitab Desktop output equivalence.
- Professional alignment is based on public catalogue descriptions; licensed clause-level and qualified professional review remains outstanding.
- 350 Academy checkpoints require actual learner/campaign results. A test fixture is not an individual learner's competence.
- The 72-hour turnaround target remains a performance target rather than a demonstrated pass. A safe actual run took 179 hours. Other challenge failures and incomplete objectives remain visible; do not turn failing scores into passes.


## Integrated release measurements

- All 38 screens × two themes × three widths = 228 passed after integrating the workstreams. Shared Inter typography, theme persistence, cross-tab sync, expand/return passed.
- All 24 report templates × six browser download formats = 144 passed after export styling and date fixes. File content, chart image existence, workbook/Word/PowerPoint structures, PDF text, CSV sections and PNG dimensions verified. All 72 Word/Excel/PowerPoint generated files opened/rendered in LibreOffice. Microsoft Office itself was not available.
- Actual integrated financial month: 12,186.87 prime tonnes, 113.43 non-prime tonnes, $40,194.80 maintenance expense, 24 shipments. Actual quarter: 17,025.64 prime tonnes, 249.20 non-prime tonnes, $40,594.80 maintenance expense. All statements reconcile. Ten actual simulated management years (87,600 hours), year 1 expense $38,055 and years 2–10 positive expenses, annual funding/expense and restored backup reconciled every year. Five-year file 8.95 MB; ten-year file 16.46 MB. Independent 3-year and long-history browser save tests remain in the suite. This unattended case does not claim continuous production for ten years.
- 45 challenge/difficulty configurations and terminal budget-failure tests passed. With real simulated actions, 10 of 15 Guided scenarios achieved their criteria: breakdown, backlog, missing spare, vibration, supplier, aging, predictive, staffing, bottleneck, and safety. Recurring RCA and reliability turnaround remained active; budget, 72-hour shutdown and annual target were not met in this executed strategy. Separately the actual 85-job turnaround completed safely in 179 hours (107 over target). Do not claim undisplayed success or reduce safety to reach a deadline.
- All 15 role interview/authority boundaries tested, including actual regional budget transfer authorization. Full individual career from trainee through director requires documented player performance and remains a separate acceptance exercise.
