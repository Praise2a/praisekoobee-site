# Release 7 independent learner continuity acceptance

## Exact R6 source

Tested a disposable `git archive` of published R6 commit `b8490657298b0174f9fd9cfd6817f9141a334520`, with isolated local HTTP servers, Chromium guest browser contexts and synthetic learning/campaign records only. No user profile or real progress was accessed or changed. Existing acceptance scripts were run in the disposable copy, retaining assertions and writing results there; the evidence in this directory is copied from that run.

### Complete results

| Area | Observed checks |
|---|---:|
| Lean Sensei | 595/595 original lesson routes; 216 viewport/theme states, all zero document overflow; 12/12 actual course completion, external links, assessment/gate and reload checks; 128 resource destinations; 83 exact glossary/metric hash references; zero page errors |
| Six Sigma Sensei | 188/188 released lesson routes; 72 viewport/theme states, no page overflow; contextual hrefs, downloads and retrieval question counts checked exactly |
| Six Sigma mathematics and practice | 98/98 independent numerical calculations; nine actual linked lab dataset imports; 15 exact downloaded resources compared with source |
| Six Sigma certificates | All four belt thresholds; actual mark/unmark and reload; legacy restore/migration behavior; explicit zero overrides older reviewed work; undated sentinel; 1800×1200 PNG and print rendering; practice exam source records unchanged |
| Native retrieval and practice exam | Four additional synthetic belt tests: correct/incorrect feedback, persisted retrieval and lesson mark, study/exam modes, answer/flag/resume after reload, submitted expected 1/10 grade and dashboard 10% score; native mark/review records unchanged by practice |
| My Learning | 18 unit checks; 18 seeded browser viewport states, actual native launch recording, course filters, lesson search, backup/summary export, IDB count-only archive read, validate-preview-skip-existing restore and invalid input rejection; 16 native/dashboard certificate parity states |
| Portfolio | Five unit checks, 36 viewport/view-state checks, six functional suites (CRUD, security, backup/restore), four Dashboard→Portfolio→Dashboard round trips; no page errors |
| Industry Metrics | 638/638 actual metric routes; 629 calculator defaults; nine intentionally noncalculating entries; 15 boundary tests; 29 independent source-definition checks |
| Resource Library | 104 responsive layout checks; 120 exact resource URLs; eight existing template/download assets intact; actual metric→simulation, glossary→simulation and Q&A disclosure actions |
| Glossary | 353/353 original term headings; all 135 mapped term link sets; four native legacy redirects; no page errors |

The complete 783/783 lesson result is an actual browser render verification, not merely a count or HTTP probe. The Lean run used the existing reviewer mode only in isolated test contexts for the exhaustive lesson renders, and separately tested native locking/progression through real normal-user actions. The Six Sigma exam and certificate tests used synthetic guest fixtures, not an examination on behalf of a learner.

## Source integrity

Original baseline `9fd5cfe` versus exact R6: all 323 Lean and 293 Six Sigma paths remain; 314 Lean files and 292 Six Sigma files are byte-identical. The remaining Lean changes are the directory index plus four scoped course CSS/cache-reference pairs; the remaining Six Sigma change is only the belt directory index. All 71 Resource Library and four Portfolio files, along with dashboard curriculum, model, backup and archive modules, are byte-identical. The original course content, questions, lesson identifiers, assessment engines and native storage formats are preserved.

The R7 Green Belt deep-anchor repair (`#dom-iii`) was independently tested in both themes at 390 and 1440 widths: four actual native lesson launches passed.

## Limitations

The numerical checks are the documented independent calculation suite, not an external professional accreditation or a claim of 100% equivalence to an installed Minitab Desktop version. The existing instructional review flags 42 passages without a detected mathematical-foundation marker and 14 without a detected caution marker; these source-heuristic review flags are inherited, not new R7 failures. All 188 instructional records and original retrieval markup are preserved, and the 98 independent numeric checks have no discrepancy. Native practice banks label difficulty provisional and practice scores are not official certification outcomes. No claim is made about real learner records or external credentials.

## Frozen R7 presentation/semantic retest

The final candidate changes only approved font/metadata and accessibility semantics in the learner areas. The exact final hash manifest contains 910 learner, resource, course, dashboard, portfolio, font and linked native application files. Explicit normalization of known ARIA labels, Green Belt anchor and cache versions confirms original HTML bodies and native JavaScript computational logic remain byte-identical. Scoped CSS rules are appended, not substituted for source educational logic. See `learner-final-content-preservation-r7.json` and `learner-final-file-hashes-r7.json`.

- **288/288** post-freeze course/belt responsive states (every original course/belt, nine widths, light/dark) passed with font readiness and no document overflow.
- Nine linked statistical dataset imports rerun on the post-SPC-change native candidate: all passed, including both SPC worksheet cases.
- Value Stream Mapping: 49 original lessons rerun, 18 viewport states, real native gates/progress/reload; 128 exact resource destinations, no page errors. Original interactive SVG group and keyboard selection, 24px checkbox touch target, and disabling auto-connect while adding a new symbol verified with four actual studio browser cases.
- Line Balancing and OEE: 80 lessons rerun, 36 viewport states, two actual native gates/progress/reload, 128 exact resource destinations, no errors.
- Post-font Dashboard full browser suite: 18 states plus native resume, archive count-only access, data export and validated non-overwriting restore passed.
- Post-font Portfolio full browser suite: 36 states and six functional suites passed, zero page errors.

Late accessibility-only edits (native SVG labels and control semantics) do not change calculations, lesson content, training records or source routes. All adjusted educational app logic was inverse-compared byte-for-byte against exact R6.

### Final Standard Work accessibility correction

The new named chart group exposed an unintended interaction with the old WebGL-fallback selector: the first ARIA group was hidden, now selecting the chart instead of Camera controls. The approved one-selector correction specifically hides the Camera group, preserving the original chart. A genuine pre-existing narrow-screen page overflow was then isolated: exact R6 and corrected R7 both measured 477px document width at 320px/390px after the cycle result table appeared. The full original table is now contained in a named, keyboard-focusable horizontal scroll region, and the revealed change-plan select is constrained only at narrow widths; all option text remains available in the native select. The source inverse comparison confirms original calculation logic and all result values/labels remain unchanged. Native browser tests cover both actual WebGL2 and disabled-WebGL paths.

**Final corrected matrix: 12/12 native cycle runs passed** (actual software WebGL2 and disabled-WebGL fallback, 320/390/1440, both themes). Every chart remained visible; Camera controls are visible with WebGL2 and hidden in fallback, the named table scrolled internally by keyboard where required, no document overflow or page errors, all original guide requests returned 200, the native locked lesson gate stayed locked, and the saved lesson record bytes were unchanged. Every native result table exactly matches: takt 3.00 min, cell cycle 3.30 min, Forming operator constraint, capacity 136 units, waiting 0.35 min per cycle, takt not met. The original computation code is unchanged. Initial test attempts revealed the precise fallback defect and two existing small-screen result-control layout defects; a 300ms keyboard-scroll timing assertion under three simultaneous software GPUs was subsequently resolved by a serialized actual-WebGL browser test, with no production workaround. See `standard-work-fallback-r7.json`.

Final targeted late accessibility checks: **16/16** native course lesson/simulator states (all 12 courses, both themes for changed key controls) and **4/4** actual Dashboard Refresh button contrast/read-only states. Final exact 910 source hashes verified against shared candidate. No changes were made to scoring or assessment gates.
