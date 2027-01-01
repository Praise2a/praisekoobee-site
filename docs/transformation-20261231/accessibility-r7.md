# Transformation Release 7 / Phase 14 — Accessibility validation and corrections

## Scope and approach

Used actual **axe-core 4.10.3** browser analysis from the official npm tarball (not a custom substitute), filtering WCAG 2.0, 2.1 and 2.2 A/AA rules: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. Tested the actual local static candidate using Chromium, fresh browser contexts, reduced-motion preference, disabled WebGL fallback for DOM accessibility and blocked external requests. Native WebGL/interaction/responsive acceptance was independently covered in Releases 5–6; keyboard tests in this release exercise real focused controls and native dialog visibility.

Initial rolling audit: **196** attempts; 194 HTTP-200 snapshots (54 critical editorial snapshots, 70/70 native/embedded launch snapshots covering all 35 entries in both themes, 70/70 standalone guide snapshots covering all 35 guides in both themes). Two initial attempts used an incorrect Ask Praise path and returned 404; these are excluded from valid coverage and were replaced with `/learning-hub/ask-praise/` in both modes, both HTTP 200, zero axe violations. Total initial valid coverage including corrected URL: **196**. No JS page errors or axe execution errors in the recorded snapshots. Because source changes were taking place in the parallel release work and high-confidence defects were corrected during the audit, the first-pass result is a rolling diagnostic, not an immutable all-page baseline. Final targeted rechecks have their own separate evidence.

## Confirmed defects and corrections

| Affected area | Verified defect | Correction |
|---|---|---|
| Homepage; PROFIT/PETROL/Higher SID; Portfolio; guide category nav | Named generic div attributes not supported; portfolio empty list had actual axe ARIA violation | Appropriate group/navigation role with existing label. No form, storage or application logic change |
| SPC & Process Capability Lab | Seven native analysis selection buttons used aria-selected without tab semantics; mobile chart and table scroll containers lacked keyboard access | Native aria-pressed state, matching CSS hook, named and focusable chart/table scroll regions. Existing view click and calculation behavior unchanged |
| DOE Lab | Light progress numerals 4.29:1; named factory container lacked role | Remove attenuation on light step numbers; add group role |
| ReliabilityWorks | Stage status color was 2.28:1 in light mode; mobile activity log lacked focusability | Stage-local accent preserving red failure state; Time/Activity wrapper only gets tabindex=0, named region, no data/engine changes |
| MSA and SPC shared handbook footer | Direct guide link measured 1.40:1 on actual dark footer | Explicit high-contrast direct footer link with visible focus. Shared markup/cache versions retained across ten guide consumers |
| Statistical Lab, Precision Launch, Poka-Yoke | Four closed native dialogs lacked accessible name | aria-labelledby to existing headings; actual opened-dialog rechecks |
| Lean games and guides | Player handbook/flow/result/station named generic divs; utilization bars and plant clock names were not reliable; guide Return actions too close/partly obscured | Valid group roles; meaningful image role for the utilization summary bars; group role for clock; separated responsive actions |
| SMED | White internal badge on #c8503f was 4.49:1; 28 repeated nodes per mode | Darker red/green status fill with white labels; text category remains visible |
| Heijunka | Native current round instructions scroll region not keyboard focusable | Named keyboard-focusable region; no schedule, round or score changes |
| Dashboard | Two dark ghost buttons inherited browser-gray ButtonFace, contrast 4.2:1 | Explicit editorial surface/text/border color; no storage or export behavior changes |
| Embedded Value Stream Mapping | Interactive SVG exposed as flattened role=img despite focusable symbol controls; small connection checkbox | Interactive maps use role=group, static map figures remain role=img; checkbox target 24×24 with spacing |
| Embedded Eight Wastes, OEE, Line Balancing | Dark 3D fallback inset text inherited dark body text at 1.73:1 in light mode | High-contrast dark-stage fallback text only |
| Embedded Line Balancing | Validation list had alert/status role overriding native list semantics, 10 listitem violations | Preserve native list and use aria-live for existing feedback |
| Embedded Jishuken | Dark selected tab/heading inherited light-page ink (1.06/1.14:1) | Explicit light text in intentionally dark inset |
| Eleven embedded Lean courses | SVG generator referenced nonexistent aria-labelledby="t" | Use escaped existing title and description as valid accessible name, retaining SVG title/desc and visual content, no new calculations |
| Embedded TPM | Schematic scroll region lacked focusability | Existing schematic role/description retained, keyboard tabindex added |
| Frozen Takt | Initial and post keyboard/axe checks did not require source changes | All runtime files remain unchanged; existing guide and controls retained |

Source changes are semantics, CSS or associated cache-version updates. No scoring/storage/assessment/course/data changes. The exact source snapshot hash inventory is `accessibility-r7-source-hashes.csv`; it reflects latest shared candidate at accessibility freeze, including any concurrent approved source changes to those same files. Final acceptance and production verification by release owner remain separate.

## Manual/keyboard and contrast coverage

Actual keyboard tests: mobile nav Enter/Escape/focus return, desktop navigation arrow movement and Escape focus return, Advisory disclosure Enter open/close, pause on reduced motion, SPC scroll region ArrowRight and native view pressed state, and five real opened native dialogs (Statistical Curriculum, Precision Field Guide, Poka Concepts, Heijunka Help and frozen Takt Help) in each theme. All five named modal pairs were checked for keyboard focus containment, Escape close and restoring focus; each opened dialog had zero axe violations. Standalone theme-toggle test checks keyboard state, destination label, stored setting and persistence across page navigation at mobile and desktop sizes in both initial modes.

Independent sRGB luminance spot-check ratios (opaque source pairs or darkest CTA gradient stop):

| Sample | Pair | Ratio |
|---|---|---:|
| Gold CTA darkest gradient stop | #161513 / #937d59 | 4.621:1 |
| Guide dark footer link | #f2eee6 / #23201c | 14.016:1 |
| Dark 3D fallback text | #e8e2d6 / #1a1917 | 13.620:1 |
| SMED internal label | #fff / #b63d2c | 5.687:1 |
| SMED external label | #fff / #237544 | 5.677:1 |

These pass the sampled 4.5:1 normal-text target. They do not claim every gradient, transparent layer, chart mark or model texture has been exhaustively measured.

## Limits and residual checks

Axe flags `incomplete` where gradient/overlap/image/opacity or ambiguous roles cannot be determined automatically. Initial rolling audit had 3,027 incomplete **node instances**, overwhelmingly color-contrast manual-review items repeated by viewport/theme; they are not confirmed failures or unique defects. Raw audit evidence retains exact targets and reasons. The confirmed initial 126 violation node instances are likewise repeated instances, not 126 distinct defects. No formal WCAG certification or claim of full conformance is made. Full manual assistive-technology testing of every lesson, all generated statistical plots, all 3D scenarios, physical mobile/touch devices, and all dynamic application dialogs is beyond this sampled automated/browser acceptance. Existing numeric tables, textual results, guide explanations and chart titles/desc preserved; new chart names do not imply complete nonvisual data equivalence.

Reproduce with `AXE_JS` pointing to the extracted axe-core 4.10.3 `axe.min.js` (official npm package `https://registry.npmjs.org/axe-core/-/axe-core-4.10.3.tgz`). Use `python scripts/transformation/accessibility-r7.py`, selecting `AXE_GROUP=editorial|apps|guides|recheck|custom`; custom paths/widths and output location configurable. Use `python scripts/transformation/accessibility-keyboard-r7.py` and `python scripts/transformation/accessibility-mode-r7.py`. Browser executable may be set through `CHROMIUM`.

## Final results

**316 axe runs** across initial, intermediate and final-target evidence (314 valid HTTP-200 snapshots; two wrong-path attempts excluded). Latest evidence merged by route/theme/viewport gives **208 distinct valid snapshots, zero confirmed violation node instances and zero JS errors**; every originally flagged route/state in the sampled suite was rechecked (66 affected-route cases, 24 embedded-course cases, 16 target cases and 2 final ReliabilityWorks mobile cases, with overlap). Intermediate dashboard and ReliabilityWorks scroll findings superseded by their exact final rechecks. All 35 launch/guide pairs are covered in both themes. Final source freeze after the approved ReliabilityWorks activity-log semantic correction. Native agent independently passed the final activity log 6/6 width/theme combinations (320, 390, 1440 both themes); see `rw-activity-log-r7.json`.

Twenty keyboard/modal/focus/reduced-motion cases and four explicit mode-switch keyboard/persistence cases passed, ten opened-dialog axe checks had zero violations, and ten contrast spot samples met >=4.5:1. Frozen Takt runtime remained byte-identical and its tested existing help dialogs are included.

The merged latest evidence still records **3,166 incomplete node instances**: 3,164 automated color-contrast manual-review flags (mostly gradients, overlapping/visual surfaces, SVG/non-BMP symbols) and two link-in-text-block overlap flags on the Plant Manager header link, one per theme. Neither is automatically confirmed a WCAG failure. Do not label this a full WCAG 2.2 conformance audit. The rolling suite did not retest every state after each unrelated parallel font/SEO change; production verification and exact-ref regression are separately tracked by the release owner.

Evidence files:
- `accessibility-r7-axe-final.json` – merged latest counts and remaining confirmed axe violations (empty list).
- `accessibility-r7-axe-summary.csv` – every snapshot with rule counts, status and JS/audit errors.
- Raw axe output is reproducible locally using the evidence script; the public report includes the actionable summary, per-snapshot counts, verified source hashes and focused keyboard/mode results instead of publishing the opaque compressed raw dump.
- `accessibility-r7-keyboard.json`, `accessibility-r7-mode.json` – manual/native automated focus and contrast spot results.
- `accessibility-r7-source-hashes.csv` – 87 scoped source paths and SHA-256 at final accessibility freeze (including approved concurrent changes on shared paths).

Use `python scripts/transformation/accessibility-evidence-r7.py` to regenerate the compact CSV/JSON and gzip raw evidence after running the recorded audit groups.
