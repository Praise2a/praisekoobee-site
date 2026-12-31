# Release 8 — Lean Sensei contextual practice and reference integration

## Scope and preservation

A read-only, optional **Practice and reference for this lesson** panel is added to each of the **12 existing active Lean Sensei course shells**. It appears after native lesson content and before the original completion/assessment actions, only when the expected original lesson title and original Mark Complete control are present. Course dashboards also expose a compact course-specific exploration panel, including the Industrial Simulation Center. All existing lesson IDs, levels, gates, course URLs, native content, calculators, interactive widgets, simulators, assessments, marks, certificates, storage keys, and three compatibility redirects are retained. No modification was made to Lean Games, including frozen Takt Time Challenge; its activity is not added by this release.

Links open separately with `target="_blank"` and `rel="noopener noreferrer"`, so the learner can keep the course and its current context open. The panel explicitly states that optional resources do not mark lessons complete or unlock a level. The panel is excluded from locked routes, assessments, capstones, and free simulator views. No supplemental storage, tracking or cross-app result synchronization is introduced. Original browser-storage and scoring rules remain authoritative.

## Source-grounded catalog

The generator reads the existing curriculum audit for all **595 exact lesson IDs**, the original glossary concept IDs and Industry Metrics data, and verified local application paths. It emits a compact, static shared resource map; it is not an additional training engine:

- **386 topic-specific** mappings (curated title rules or reviewed lesson-specific exceptions).
- **209 course-context** recommendations for less-specific titles. These are explicitly documented as conservative topic recommendations, not validated individual learning prescriptions.
- **128 distinct existing resource destinations** including Lean simulations, Engineering Labs, ReliabilityWorks, other Lean Sensei training, detailed Glossary terms, Industrial Metrics with original formulas, professional templates, self-assessment, Koobee Method frameworks and the Simulation Center.
- Industry-specific bounds are retained. For example, DIFT is linked only for unscheduled-downtime prioritization; the capital readiness framework is linked for feasibility, not process capability or an assessment answer.
- The actual per-lesson mapping and its basis are in [lean-practice-link-evidence.csv](lean-practice-link-evidence.csv). Links are optional recommendations whose contextual relevance was selected from the source; programmatic coverage is not a claim of an exhaustive human instructional review of every lesson or independently validated academic outcome.

Examples: the 5S lesson links to the 5S Workplace game, audit workbook and existing 5S audit score metric; the equipment effectiveness introductory lesson links to OEE, OOE and TEEP formula articles; TPM failure investigation links to Reliability Engineering, ReliabilityWorks or root-cause resources as applicable; statistical monitoring and error-proofing link to SPC and Poka-Yoke. The native training-level simulator and assessment remain available using their original controls.

## Functional and regression verification

All tests used a local checkout with fresh disposable browser profiles and original native behavior. No real learner accounts or production data used.

| Check | Result | Evidence |
|---|---|---|
| Active course overview, actual native lesson render, exact per-lesson resource links and no duplicate panels | **595/595 lesson routes passed**; existing reviewer mode used only in disposable test contexts to reach every lesson. | [lesson results](lean-practice-browser-lessons.csv) |
| Normal course progress | **12/12** courses, actual Mark Complete, storage retained after reload, original locked level remains locked, no links in assessment, one keyboard-triggered optional popup per course, course progress unchanged by external launch | [progress results](lean-practice-browser-progress.csv) |
| Theme and layout | **216/216** scoped panel checks, 12 courses × 9 specified widths × dark/light; panel never overflowed, anchors remained usable, no page errors | [viewport results](lean-practice-browser-viewports.csv) |
| All destination stems | **128/128 HTTP 200** in local test server | [resource HTTP results](lean-practice-resource-http.csv) |
| Glossary/metric exact fragment navigation | Each linked concept and metric title matched the actual rendered article, and every linked metric's formula was present | [reference results](lean-practice-reference-links.csv) |
| Existing model tests | TOC/TPM engine and content tests passed; Kanban signal **298,377** checks and **5,184** trace combinations passed; VSM **60** model runs and OEE **48** records passed, zero mismatches | [engine results](lean-practice-engine-regression.txt) |

[Browser page errors](lean-practice-browser-errors.csv) is empty except for its header. Some original native course widgets save their own state while rendering (TOC/TPM reviewer routes), as recorded in the lesson results. The test instruments Storage writes and verifies none originate in the supplemental files; normal native lesson progress is verified independently. The supplemental code does not access localStorage/sessionStorage/IndexedDB or modify native course logic.

Known baseline: Jishuken on a 320px and 375px viewport had 61px and 6px page-level overflow respectively, identical with the supplemental files disabled or enabled in both themes. The new panel's overflow was zero in all 216 checks. This is an existing parent-layout issue, not introduced by this release; [native comparison](lean-practice-native-overflow.txt). Preserve native unrelated application geometry for later site-wide quality review. Tests exercised browser fallback rather than proving GPU scenes on every real device.

## Screenshots

- [5S light mobile](screenshots/lean-practice-5s-visual-management-light-390.webp)
- [5S dark desktop](screenshots/lean-practice-5s-visual-management-dark-1440.webp)
- [OEE dark mobile](screenshots/lean-practice-oee-ooe-and-teep-dark-390.webp)
- [OEE light desktop](screenshots/lean-practice-oee-ooe-and-teep-light-1440.webp)

Dark/light screenshots were captured at 390px and 1440px for these examples. The evidence files are documentation only, not added to the public site.

## Files / re-run

The only production edits are the 12 active course `index.html` shells (scoped stylesheet and two deferred scripts) and:
- `praisekoobee-github-pages/lean-sensei/shared/practice-links.css`
- `praisekoobee-github-pages/lean-sensei/shared/practice-links-data.js`
- `praisekoobee-github-pages/lean-sensei/shared/practice-links.js`

The first two scripts below regenerate and verify the static map and integrated lesson UI; the last checks actual dictionary article fragments.

```
python scripts/platform-audit/build_lean_practice.py
BROWSER=/path/to/chromium python scripts/platform-audit/lean_practice_browser.py
BROWSER=/path/to/chromium python scripts/platform-audit/lean_practice_reference_links.py
```

Release 8 is an isolated local candidate based on verified Release 4 and intended for sequential integration after Releases 5–7. Deployment/live verification must be performed by the release coordinator against then-current main. No public upload, merge or deployment was performed from this worktree.
