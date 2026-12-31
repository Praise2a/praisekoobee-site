# PraiseKoobee.com integrated platform development register

**Authoritative baseline:** GitHub main `58e9d8a06b3e3310a1088f0efaf11c60b1c4dc17` verified 2026-12-31 against production. Includes the latest ReliabilityWorks light-default change, full meeting dialogue and navigation guide. No simulation engine, learner storage, certificate, course, or existing route was changed by this baseline release.

## Requirement-level register

[requirements.csv](requirements.csv) records every substantive line of the 30-section master scope with IDs, owning release, status, verification evidence and outstanding work. Status is conservative: ✅ completed and verified; 🟡 partial; 🔴 outstanding; 🔵 implemented and awaiting independent verification; ⚠️ blocked by identified dependency. A requirement is not complete merely because a screen or control exists.

## Roadmap status

| Release | Scope | Status | Evidence / next work |
|---|---|---|---|
| 1 | Current inventory and regression baseline | ✅ Completed and verified | 345 live byte matches, 665 render checks, 55 engine tests, curriculum, catalog and storage audits. Findings assigned to subsequent releases. |
| 2 | Homepage and mobile presentation | ✅ Completed and verified live | PR #290; Pages workflow 52910753290 success; exact production HTML/CSS verified. |
| 3 | Featured simulator showcase | ✅ Completed and verified live | PR #291; Pages workflow 52911229555 success; all six production assets byte-matched. |
| 4 | Industrial Simulation Center | ✅ Completed and verified live | PR #292; Pages workflow 52911879550 success; 37 production files verified exactly. |
| 5 | Unified catalog/search | ✅ Completed and verified live (unknown dates remain noted) | PR #293; Pages workflow 52912845151 success; all 12 live assets exact. |
| 6 | Navigation | ✅ Completed and verified live (My Learning deferred) | PR #294; Pages workflow 52913337926 success, ten live production files exact. Dashboard link follows actual Release 11. |
| 7 | Learning Hub/role pathways | ✅ Completed and verified live | PR #295; Pages workflow 52913878095 success, all three live assets exact. |
| 8 | Lean Sensei integration | ✅ Completed and verified live | PR #296; Pages workflow 52914440520 success; all 15 live production files exact. |
| 9 | Six Sigma Sensei integration | ✅ Completed and verified live (technical boundaries noted) | PR #297; workflow 52915005106 success, all 22 live production assets exact. |
| 10 | Engineering Lab enhancement | ✅ Completed and verified live | PR #298; workflow 52915586802 success, five production assets exact. |
| 11 | Personal learning dashboard | ✅ Completed and verified live | PR #299; workflow 52916103808 success, 17 exact live assets; native certificate and nav checks integrated. |
| 12 | Resource library | ✅ Completed and verified live | PR #300; workflow 52916444691 success; 16 exact production assets. |
| 13 | Koobee Method and Advisory | ✅ Completed and verified live | PR #301; workflow 52916767022 success; all 15 changed live assets exact. |
| 14 | ReliabilityWorks classroom | ⚠️ Local service tested, hardened and committed; hosting blocked | PR #302; workflow 52917054623 succeeded (no changed public assets); public health still 404 and host unconfigured. |
| 15 | Professional learning portfolios | ✅ Completed and verified live | PR #303; workflow 52917421882 success, five exact live assets. |
| 16 | SEO, accessibility, performance | ✅ Completed and verified live (field limits noted) | PR #304; workflow 52918499209 success; all 260 production assets exact. |
| 17 | Comprehensive regression and acceptance | ✅ Completed and verified | 171/171 consolidated local gates, 349 routes, 1,032 browser route/viewport checks, 35 launches, 144 exports and 441/441 exact production bytes. External classroom activation remains separately blocked. |
| 18 | Competitions and virtual industrial campus | 🟡 Architecture complete; future implementation | [Roadmap and activation gates](future-architecture-release18.md); no unavailable UI, services, or paid dependency introduced. |

## Release 1: evidence collected

- [Page/route inventory](inventory.csv): 345 HTML files checked against the exact live HTTPS bytes. All 345 returned 200 and matched source. Explicit inventory covers 18 requested destinations and discovered pages from repository; links/assets, title/description/canonical, type/category, page purpose, static capabilities, storage references, dependencies, related links, and regression needs are recorded. Source-link scan reported zero missing local HTML/asset destinations (does not assert every dynamically constructed URL or external link works).
- [Browser render matrix](browser-baseline.csv): 665 local guest render checks over all 345 HTML pages and representative widths 320, 375, 390, 430, 768, 1024, 1366, 1440, 1920. All HTTP 200; known /library/ redirect interrupted one measurement; Reliability Engineering Lab has overflow of 62 px at 320 and 8 px at 375. Initial render smoke uses WebGL-disabled fallback and is not a walkthrough of every interactive state.
- [Engine tests](engine-tests.csv): 55/55 existing Node tests, including ReliabilityWorks maintenance-period / renewal finance checks, Academy, safety, dialogue and help guide, TOC, TPM, glossary, Kanban simulation invariants, classroom backend. Tests exercise an isolated environment, not a real learner's data.
- [Preservation smoke](preservation-smoke.txt): actual Six Sigma lesson completion survives reload and navigation; certificate entrance preserved; all 13 named Engineering Lab launch destinations rendered; ReliabilityWorks clock advance survives reload and help guide does not advance it. No page errors in this smoke.
- [Static link findings](source-link-findings.csv): no missing local link/asset destinations from static HTML. 32 missing canonical, 27 missing meta descriptions, 9 no static H1; inspect dynamic rendering and intentional redirects before fixing.
- [Storage and classroom audit](storage-and-classroom.md): exact key/shape boundaries, guest-safe adapters, existing classroom service 404 and host unconfigured. Actual guest test found Six Sigma completion/certificate legacy-store mismatch; track for Release 9; do not silently grant credentials or lose old evidence. All backend tests pass locally, external hosting requires authorization.
- [Catalog](catalog-audit.json): 35 launch entries (13 labs, 10 Lean Games and 12 embedded simulators), 316 lesson routes and 487 interactive references, 168 widget definitions; 35 actual screenshot checksums; full embedded launch checks.
- [Lean Sensei course audit](lean-sensei-course-audit.csv), [curriculum](lean-sensei-curriculum.csv), [route smoke](lean-sensei-route-smoke.json): 12 active curricula and 3 redirects, 595 lesson records, 72/72 browser route checks. Existing gates preserved.
- [Six Sigma released lesson audit](six-sigma-lesson-audit.csv): all 188 current lessons, 26 domains, 117 proposed laboratory links, flagged retrieval copy and technical coverage review items; no educational content altered.
- Homepage screenshots: [mobile before](screenshots/home-before-390.webp) and [desktop before](screenshots/home-before-1440.webp).
- Regression runners: `scripts/platform-audit/`. Browser harness uses isolated guest environment and may use fallback graphics. Later releases must run relevant actual interactions and test saved progress without touching real users' storage.
- Rollback: baseline commit is retained on remote backup branch `backup/platform-baseline-20261231` and in repository history; deployment uses existing GitHub Pages workflow only. Changes will be proposed as independently reviewable commits, no hosting configuration changes.

## Release evidence format

For each release record actual diffs; tests and screenshots; saved data/URL preservation; known limitations; deployment workflow, exact production link and verification. Update individual requirement records only upon concrete evidence. Do not add fake screenshots, learning results, company claims, accreditation, payment, registration or unavailable features. Keep Takt Time Challenge unchanged (catalog links are allowed).

Release 1: baseline and documentation only, no public application assets changed. The baseline stage is verified, but technical curriculum deep audits, full user interaction and external classroom hosting remain downstream requirements.

## Release 2: homepage enhancements

- Preserved exact hero headline, existing text, portrait, achievement values and Finance qualification, leadership case studies, all existing sections and existing URLs. Four audience journeys now reach advisory, frameworks, learning and simulations; existing Simulation section anchor is used until Release 4. Corrected obsolete Eight labs copy to verified 13.
- Homepage-only CSS; mobile primary action now appears at 325px vertical at 390px width (previously 1,149px); no page overflow, 44px+ action targets. Portrait and credibility copy form a two-column mobile block. No app engine or learner store changes.
- Files: `praisekoobee-github-pages/index.html`, `home-integration.css`; evidence [18 checks](homepage-tests.csv), [dark mobile](screenshots/home-after-dark-390.webp), [light mobile](screenshots/home-after-light-390.webp), [dark desktop](screenshots/home-after-dark-1440.webp), [light desktop](screenshots/home-after-light-1440.webp). All 9 widths x 2 themes pass, all new paths resolve; two browser navigation round trips and source headline/claims checked.
- Release 3 adds application showcase; Release 4 supplies dedicated simulation URL.

Release 2 live: https://praisekoobee.com/?v=platform-r2; both production assets byte-match the tested release.

## Release 3: featured industrial simulations

- Expanded existing Learn it, then practise it section without replacing it. Four featured application cards include actual browser captures for Plant Manager, ReliabilityWorks, Applied Statistics & Analytics and Lean Factory Floor (Lean Games collection), objectives, audience, named launch actions and existing guides. ReliabilityWorks guide is clearly in-app, not a fabricated URL. Difficulty/level is labelled either published mode or suggested practice level.
- Four lightweight lazy-loaded 840×525 WebP assets; no additional simulation engine or embedded 3D app runs on homepage. Added homepage-only card styling. Original app routes, guide controls and course progress unchanged.
- [18 responsive checks](showcase-tests.csv), [mobile dark](screenshots/showcase-dark-390.webp), [desktop dark](screenshots/showcase-dark-1440.webp), [mobile light](screenshots/showcase-light-390.webp), [desktop light](screenshots/showcase-light-1440.webp). Every launch/help href, image decode, exact headline and metrics, CTA visibility and overflow checked. The all-simulations link temporarily resolves to the existing Learning Hub section until Release 4; no broken routes.

Release 3 live: https://praisekoobee.com/?v=platform-r3#simulation-showcase; all six changed production assets verified.

## Release 4: central catalog

[Full release evidence](release-04-simulation-center.md). 35 audited applications and 316 linked interactive lessons, 168 widget definitions in the reusable catalog. 18 responsive checks and 35 actual launches passed in isolated browser. Original routes, guides, lesson gates and storage untouched. Public URL /simulators/ awaits deployment. Release 5 adds filters, recency, favorites and shared site search.

Release 4 live: https://praisekoobee.com/simulators/?v=platform-r4; production entry HTTP 200, all 37 changed production assets match tested bytes.

## Release 5: discovery and unified search

[Simulation filters, sequence, favorites and recents](release-05-simulation-discovery.md) and [global searchable index](search-release-5.md), covering 1,925 unique source routes and 35 simulator entries. Searches include OEE, formula, lab, lesson, article and related template; category, keyboard, pagination, safe highlighting, local-only favorites/history and copyable URLs. Both share source-generated catalog metadata, and Learning Hub finder uses the same global index. Two verified feature dates from merged PRs; remaining dates unknown and not fabricated. All 18 width/theme checks for each surface, plus integrated simulator rerun and existing learner storage exact preservation; no registration, external search or analytics. Dedicated public /search/ awaits deployment; nav shortcut follows in Release 6.

Release 5 live: https://praisekoobee.com/search/?q=OEE and https://praisekoobee.com/simulators/?q=OEE; all 12 changed production assets verified.

## Release 6: shared editorial navigation

[Detailed evidence](release-06-navigation.md). Direct Simulators and Search in editorial header with responsive menu, preserved original 29 unique nav destination URLs, keyboard/Escape, touch and no-script fallbacks on eight core pages, shared builder and idempotent runtime for existing editorial pages. App-specific nav and Takt Time frozen, no dead dashboard link before Release 11. 20/20 matrices across 4 main routes, 8 dynamic editorial/course checks, 8 protected app checks, 4 no-JS fallback cases. Integrated post-Release5 rerun passed. Awaiting public deployment.

Release 6 live: https://praisekoobee.com/?v=platform-r6; all ten changed production assets verified.

## Release 7: role-based learning pathways

[Detailed evidence](release-07-pathways.md). Five original pathways and six additional distinct specialist paths; 57 actionable steps, 26 original hrefs retained, 78 unique resource routes verified and 11 actual role launches. Original Learning Hub headline/sections/search/navigation retained, read-only positive/zero/legacy/malformed course completion evidence, no store changes, all 18 width/theme checks on isolated build. Awaiting production verification.

Release 7 live: https://praisekoobee.com/learning-hub/?v=platform-r7#pathways; all three production assets byte-matched; rerun after search/navigation integration passed.

## Release 8: Lean Sensei contextual practice

[Full evidence](release-08-lean-sensei-integration.md). Preserved 12 independent course shells, 595 lesson IDs, curriculum, gates, assessment and engines. Contextual links to 128 verified resources: 386 topic-specific/209 conservative course-context. 595 native lesson renders, 216 scoped width/theme checks and 12 actual Mark Complete and reload/gate checks; 83 exact glossary/metric hash routes; all prior TOC/TPM/Kanban/VSM/OEE reference tests passed. Pre-existing Jishuken document overflow at 320/375 is tracked for Release 16; supplemental practice panel itself fits. Awaiting public deployment.

Release 8 live: https://praisekoobee.com/lean-sensei/?v=platform-r8; 15 production assets matched. All 595 lesson routes rechecked after integrating site nav and search.

## Release 9: Six Sigma integration and certificate reconciliation

[Full instructional and browser evidence](six-sigma-release9.md). 188 released lessons and all original four belt/domain/assessment/certificate paths preserved; 124 lessons linked to actual 164 lab destinations, 127 tailored sections incl supporting workbooks, nine optional verified native dataset imports and 15 downloads. Each lesson reviewed, 63 actual retrieval-label count discrepancies corrected without question/feedback changes, 98 independent numerical checks, applicable source markers reviewed, two narrow verified clarity corrections. Existing certificate completion had disagreed with current course marks; now respects current completion, positive legacy reconciliation, explicit zero and unknown date; actual PNG and print and old exam/answer records verified. No automatic import, altered score or external accreditation. 72 width/theme checks and 188 lesson renders; formal desktop Minitab equivalence is not asserted. Awaiting live verification.

Release 9 live: https://praisekoobee.com/six-sigma-sensei/?v=platform-r9; all 22 production assets verified; actual integrated numeric/certificate/188 lesson/72 responsive rerun passed.

## Release 10: Engineering Lab discovery and narrow selector correction

[Detailed evidence](release-10-engineering-directory.md). All 13 original descriptions, guide and launch paths preserved; actual screenshots, suggested difficulty, practical outcomes, related resources, three optional sequences, category/level filters, shared recently launched history and existing native save-key detection without copying campaign data. Reproduced baseline Reliability Engineering Lab 320/375 overflow to intrinsic selector width, confined mobile style and kept expanded Return control. Isolated and integrated 18 width/theme checks, 13 decoded screenshots and linked details, real MSA launch/back/recent and source progress preservation; 320/375/390 × both themes no overflow and actual expand/return passed. Awaiting live verification.

Release 10 live: https://praisekoobee.com/learning-hub/engineering-lab/?v=platform-r10; all five changed production assets match; narrow Lab selector/return rerun passed.

## Release 11: My Learning Dashboard

[Detailed evidence](release-11-dashboard.md). Browser-local data adapters cover all 12 Lean courses/595 lessons, 4 Six Sigma belts/188 lessons, supported simulation/assessment/project/campaign evidence, recents and favorites. Original application stores not initialized/reset/modified. 18 unit and 18 width/theme tests repeated on integrated branch; 16/16 native certificate parity comparisons matched final Release9, actual mark / exact compact backup / missing-only verified restore, blocked storage/invalid input, IDB count and no large campaign copying. Compact backups deliberately exclude private names, full campaigns, classroom and active drafts; original native backups remain authoritative. No cloud sync or fake competency. My Learning direct navigation is now implemented in R6 shared header and nine static entry pages, 100 responsive route checks, 30 valid nav destinations, keyboard/mobile and no-script tested. Awaiting public deployment.

[My Learning navigation evidence](my-learning-navigation-release11.md). All non-nav content of nine core pages preserved, direct /dashboard/ link now exists only with the actual dashboard.

Release 11 live: https://praisekoobee.com/dashboard/?v=platform-r11; 17 production assets exact. Native lesson/certificate parity, 18 responsive dashboard cases and 100 combined nav route cases passed.

## Release 12: resource library and numeric boundaries

[Detailed evidence](release-12-resource-library.md). All 638 metrics and 629 default calculator outputs audited (9 intentionally examples-only), 29 independently reconstructed formula cases; seven existing template pages with worked evidence and linked resources, all eight existing downloadable files verified byte-identical. Curated 148 metric, 135 glossary, nine Q&A and assessment context links; unsubstantiated matches deliberately not invented. Corrected verified zero-discount NPV singularity and explicit impossible cross-field inputs; valid formula results preserved, clarified constant np subgroup requirement. 638 actual routes, 15 boundary, 104 responsive, 120 unique linked destinations tested; not formal independent audit of every organizational convention. Awaiting live verification.

Release 12 live: https://praisekoobee.com/library/?v=platform-r12; 16 production assets verified. Integrated formula, original-download and 104 responsive/120 link rerun passed.

## Release 13: Koobee Method, advisory and leadership evidence

[Detailed evidence](release-13-method-advisory-acceptance.md). All eight exact original frameworks, core and supporting distinction, original canvases/interactive elements and main-body text/formulas/claims, all 248 existing links and IDs preserved. Advisory service problem/diagnostic/deliverable and source case connections, three existing case studies with evidence-led summaries and 148 new actual contextual actions (42 unique verified HTTP destinations). 252 width/theme/14 route checks, native G/POST canvas behavior, HIGHER-SID element link and actual advisory contact anchor without submission. Related generic resources labeled complementary; no fabricated professional experience, client or independent accreditation. Awaiting deployment.

Release 13 live: https://praisekoobee.com/frameworks/?v=platform-r13 and https://praisekoobee.com/advisory/; 15 assets exact; preservation and 252 interaction checks reran.

## Release 14: classroom readiness (external hosting dependency)

[Detailed evidence and exact secure activation gate](release-14-classroom-verification.md). Reverified public health 404 and classroom-host.json unconfigured. Existing optional Node/SQLite local service is functional. Fixed independently reproduced private-data path under public root, malformed JSON 500 and shared-proxy cohort auth throttle; verified synthetic TLS browser instructor/student assignment, monitoring, sync, event, final submission, review/report, roles, CSRF, auth lock, backup/restart persistence and 25-learner valid login. Protected period PM/crew and annual finance cases preserved. Local backend source ready for authorized host; no credentials, public host configuration, paid subscription or real learner data introduced. Public activation remains explicitly blocked by owner-authorized persistent Node HTTPS runtime/private disk/privacy and end-to-end testing.

Release 14 repository source committed in PR #302 with Pages workflow successful (zero public asset changes). Rechecked public classroom health HTTP 404 and host unconfigured; no live host claimed.

## Release 15: professional learning portfolio

[Detailed evidence](release-15-professional-learning-portfolio.md). New local-only portfolio workspace: ten relevant project categories, explicit simulated versus self-reported real-world distinction; title/problem/objective/method/data/results/recommendation/financial implication/report references/completion date/self-recorded review; actual application links, CRUD and confirmed delete, filtering, printable report, versioned backup, preview and merge without overwrite. Storage unavailable/corrupt/quota/concurrent conflict and malicious input rejection tested. No cloud transfer, real student records or huge campaigns. All 36 interface states and six functional suites, model checks repeated on integrated branch; four real Dashboard → Portfolio → Dashboard round trips verified in light/dark mobile and desktop. Intentional noindex personal local workspace. Awaiting public deployment.

Release 15 live: https://praisekoobee.com/portfolio/?v=platform-r15, five production assets exact; dashboard linked and real round trips verified.

## Release 16: technical SEO and measurable site quality

[Detailed audit](release-16-quality.md). On merged R15 source 349/349 exact local HTTP routes, 329 indexable sitemap paths, 377 invalid breadcrumb targets corrected, no public missing canonical/description/OG or local static links/assets. 31 canonicals, 19 descriptions, 34 OG titles and 26 sitemap additions. Pre-existing narrow Jishuken citation overflow fixed and semantic Heijunka heading; ReliabilityWorks truthful startup shell and compressed shared search preserve engines/progress. 108 responsive + 24 opened browser checks with zero overflow/page errors; 174 opaque contrast passes + four manually verified gradient samples (min 11.07:1). Actual constrained sampled homepage, Center, search, statistics and RW LCP below 2.5s and CLS below .1; field telemetry, full assistive-device WCAG certification and actual hardware performance not independently proven. Search now 1926 source routes; canonical JSON and gzip share exact data. Frozen Takt bytes unchanged. Awaiting public verification; comprehensive final suite running on same integrated source.

Release 16 verified live: https://praisekoobee.com/?v=platform-r16, https://praisekoobee.com/search/?q=OEE; 260 changed production bytes exact.

## Release 17 and future phase

[Acceptance runner and evidence gates](release-17-acceptance-plan.md) execute the final R16 production source in a separate temporary guest environment, protect all original 345 routes and frozen Takt, and trace per-release native interaction, calculation, storage, browser and live evidence. [Final acceptance results](FINAL-ACCEPTANCE.md) record 171/171 unique passing local gates recovered across exact-source sessions, with one test harness base-URL issue corrected and rerun, and 441/441 production files independently byte-verified. The public classroom health check remains HTTP 404.

[Release 18 architecture](future-architecture-release18.md) describes gated future competencies, competitions, classroom/team, training and campus; these are future implementation, not claimed live capabilities.

## Post-acceptance responsive navigation correction — 31 December 2026

User screenshot showed desktop navigation label/CTA overlap. Reproduced the underlying interaction on the prior source at 1600 and 1920 CSS pixels: the flex list's outer box fit but a leaf link extended into the CTA; the previous direct-child-only geometry assertion missed this. Header now uses an expanded layout area, intrinsic nonshrinking desktop links, and rendered-control measurement to switch to the compact menu when actual text/controls do not fit (including resize, text enlargement, substituted fonts and theme changes). Core entry pages request versioned navigation assets. The existing native application header and frozen Takt Time files remain unchanged.

[720-case regression matrix](nav-fit-regression.csv): 18 editorial routes × 19 viewport widths (320–2560 including 983, both breakpoint edges and desktop sizes) × two themes, plus 36 enlarged-text cases. All passed actual leaf-control bounds/intersection checks and menu visibility. Verified keyboard dropdown, Escape, resize/body unlock, simulator/dashboard/search navigation, and the actual contact anchor at both 983 and 1920. Previous integrated suite now checks leaf controls and uses observed menu mode; the new fit gate is included in future acceptance runs. These are local isolated Chromium tests, not a claim of verification on every physical display or actual browser font implementation.

## Post-acceptance compact dashboard actions — 31 December 2026

User identified excessively tall Continue buttons containing long lesson names. The Dashboard now keeps the exact native lesson title as readable normal text above a single-line **Continue lesson** control with a full accessible name. Suggested cards align action buttons at their base; all course cards use the same compact action model. Existing lesson URL selection, data adapters, progress model, saved records and all native course files are unchanged. Versioned dashboard CSS and module references prevent stale core presentation.

[26 responsive cases](dashboard-compact-actions.csv) passed with the exact Black, Yellow and Green Belt screenshot titles at 320–1920px, both themes, equal 44px-high buttons, unchanged native destinations, accessible full lesson labels and actual lesson navigation. Separately reran the complete 18-layout dashboard browser regression (filters, native visits, data/export, IDB counts, backup restore, malicious import and preservation) and all 18 dashboard model unit checks; all passed. New compact-action gate included in future acceptance runs.

## Comprehensive simulator Helper Guide release — 31 December 2026

All 35 cataloged simulations now have direct standalone Helper Guide URLs: 10 Lean Games, 11 engineering laboratories, two management simulators, and 12 Lean Sensei course studios. Fifteen guides were added (12 course studios, Precision Launch, ReliabilityWorks, and an external Takt Time guide); Poka-Yoke, Reliability Engineering, and Plant Manager instructions were refreshed against the current controls; the other detailed native handbooks retain their original chapters. The separate Takt Time guide is outside its explicitly frozen game directory; all game files remain byte-identical to the prior source. Native Precision Field Guide and ReliabilityWorks START → Help Guide still function; the new external ReliabilityWorks guide renders the same native guide data without importing campaign state.

A new searchable [all-guides directory](https://praisekoobee.com/simulators/guides/) and direct buttons in the Simulation Center, Lean Games, Engineering Lab, Lean Sensei, homepage, Learning Hub and My Learning make the guides discoverable. Simulators and Learning Hub desktop/mobile dropdowns have direct guide links; the shared header template preserves prior navigation. All 12 native course simulator screens link to their own guide in a separate tab without interfering with active course content. The site search and sitemap index all guide routes. See [route manifest](../../scripts/platform-audit/helper-guide-routes.json), [engineering/management audit](helper-guides/engineering-management.md), [Lean Games audit](helper-guides/lean-games.md), [embedded guide source review A](helper-guides/embedded-a.md), [embedded guide source review B](helper-guides/embedded-b.md), [280 responsive guide checks](helper-guides/render-matrix.csv) and [56 actual discovery checks](helper-guides/entry-links.csv). All verified responsive/browser/link checks passed including desktop/phone dropdowns, exact course launches, print controls, and full native guide content. No engine/scoring, stored campaign or assessment records changed. Existing applications were not rebuilt; Takt Time game bytes unchanged. Separate upcoming Kanban and Standardized Work & TWI game additions will extend this count once independently completed and deployed.

The 35-guide release was deployed through PR #308 (merged f514a98b739e76e29dfe8132e24f3c98eb23d306, Pages workflow 52936092405). All 73 changed production assets and routes matched the verified bytes.

## Two new 3D Lean Games — 31 December 2026

Added two independently playable games, not replacements for any existing training:

1. **[Kanban Supermarket & Pull System Challenge](https://praisekoobee.com/lean-games/kanban-supermarket/)**: four industrial missions, deterministic two-SKU demand, conserved physical inventory and separate production/withdrawal signal loops, replenishment and finite transport, supplier delays and demand mix, explicit emergency actions, stock/service/cost and matched forecast push versus pull comparison. The [eight-chapter Helper Guide](https://praisekoobee.com/lean-games/kanban-supermarket/help.html) includes exact seeded worked examples, formula conventions, interpretation and operational limits.
2. **[Standardized Work & TWI Challenge](https://praisekoobee.com/lean-games/standardized-work-twi/)**: three mission scenarios and six learning stages, guarded pump assembly, measured manual/walking/machine time, standard work sequence and WIP, combination/work charts, four TWI Job Instruction steps with important steps/key points/reasons, validated quality and finite-shift outcomes, sustainment under changed demand. The [ten-chapter Helper Guide](https://praisekoobee.com/lean-games/standardized-work-twi/help.html) covers all actual controls, reference computations, feedback and safe application.

Both have original real-time interactive 3D industrial scenes, camera controls and explicit Return controls, actual scene-derived thumbnails, accessible non-WebGL alternatives, site light/dark palettes, and separate-tab guide access. Source-verified numerical tests: 2,304 Kanban configurations and 72,576 hourly conservation checks; 2,844 Standard Work valid plans × two demand scenarios (5,688). Independent native browser tests completed all four Kanban missions and all three Standard Work missions, print guides, camera/expand return, both themes and mobile layouts. Tested actual software WebGL, not certified physical device GPU. See [Kanban developer evidence](new-lean-games/kanban-model-and-browser.md), [Standard Work developer evidence](new-lean-games/standard-work-model-and-browser.md), [32 integrated game interactions](new-lean-games/integrated-gameplay.csv), [16 real discovery actions](new-lean-games/integrated-discovery.csv), [37 catalog launches](new-lean-games/catalog-launches.csv), [18 catalog viewport checks](new-lean-games/catalog-viewports.csv), [296 guide renders](new-lean-games/render-matrix.csv) and [56 guide discovery checks](new-lean-games/entry-links.csv). All original 10 game routes, native course data, assessment and certificate logic, saved campaigns and frozen Takt Time game files are unchanged. New games appear in the Lean Games landing, homepage expandable game list, Learning Hub, Industrial Simulation Center, unified search and searchable guide library. Catalog expanded from 35 to 37, Lean Games from 10 to 12 and direct guides from 35 to 37; no existing entry removed. Exact published-route verification follows deployment.

The integrated catalog's [18 discovery viewport cases](new-lean-games/catalog-discovery-viewports.csv) also passed, including updated-date ordering, real favorites/recents, query/facet filters, navigation, preserved synthetic unrelated storage, denied storage fallback, no-JavaScript fallback and catalog-fetch failure. The Lean Games landing passed all 12 image/launch checks and existing shared panel/keyboard/cache regression. All 421 linked catalog destinations returned HTTP 200. Search now indexes 1,946 valid unique source routes; compressed and raw search content reconcile exactly.

The two-game release was deployed through PR #309 (merged b8052b851d3c2872478fead77d398ed753222dd9, Pages workflow 52938415229). All 65 changed production files matched the verified release, including both native games, both guides, actual thumbnails and the 12-game/37-simulation directories.

## Guide directory readability and new-game visibility correction

The user reported pale text against the old light card background and asked to make the two new games easier to find. The original Lean Games Help Guides and Engineering Lab Help Guides URLs now use the shared site header and its actual light/dark preference, one compact heading instead of duplicate bars, searchable image-led cards with direct guide and launch actions, then full printable directory content. All 12 game and 13 engineering/management guide links remain exact, with the two new games first in the game guide list. The Lean Games landing also shows the new releases first plus a compact two-link new-game strip, while preserving the existing recommended beginner route and every original launch.

[32 directory viewport/theme contrast cases](new-lean-games/guide-directory-contrast.csv) passed at 320, 390, 768, 983, 1440, 1653, 1909 and 1920 pixels; minimum measured description text contrast 6.15:1 against actual card background. Verified real guide filtering, print PDF, all guide/launch addresses, theme toggle and single shared header. [16 featured game landing cases](new-lean-games/featured-game-landing.csv) passed, including real clicks into both new simulations. Existing detailed handbooks and native applications were unchanged. Search rebuilt with updated directory metadata and all 1,946 validated source routes.

## Kanban 3D factory visibility — 31 December 2026

Improved the existing Kanban Supermarket & Pull System Challenge in response to the learner's screenshot: larger responsive 3D stage, a high-contrast slate background, adjusted lighting, clearer enlarged live zone and rack labels, aspect-aware camera fit for the entire facility, four focused area presets (including Customer), and zoom in/out controls alongside orbit and Expand. The 2D fallback disables unavailable camera actions. Updated the existing Helper Guide with the same controls. No engine, scoring, mission, inventory, training progress or saved-state changes.

Visually inspected actual WebGL captures at 390, 1009 and 1440 pixels, including a supermarket close-up. Native tests passed 10 viewport/theme gameplay and guide cases, all four mission targets and emergency comparator, plus five actual software-WebGL layouts from 390 to 1920 pixels exercising every camera preset, zoom, 2D toggle and expanded return. All 2,304 engine configurations and 72,576 hourly conservation/card/financial checks passed unchanged. The test suite now covers the added controls and fallback behavior.

## Kanban material-handling traffic correction — 31 December 2026

Replaced abrupt vehicle pivots, resets and sliding forklift movement with a continuous marked one-way milk-run circuit. The tugger stops at the supermarket to load, drives forward to the line-side bay, stops to unload and completes both smooth U-turns to its starting bay; each trailing cart independently follows the same distance-parameterized route with visible couplings. The forklift has a segregated receiving aisle, stationary pickup/set-down and a deliberate unloaded reverse into its starting bay. The docked supplier vehicle now faces out from the receiving door. Status labels explain the phases. Route animation uses actual dispatch/inbound events, retains the active journey during faster model stepping, and clears pending visual trips on reset; only the latest pending illustrative trip is displayed during accelerated replay. Helper Guide updated with distinction between animation and the audited hourly model. No simulation-engine, accounting, scoring or save changes.

Validated 12,650 distance/heading/path/phase/clearance samples, all 2,304 engine configurations and 72,576 inventory/card/financial checks, 10 fallback viewport/theme cases, five WebGL viewport cases, all four achievable missions, and a real WebGL dispatch including uninterrupted continuation under fast stepping, return, reset and fallback toggle. Visually checked parked, loaded delivery and returning factory states.

## Owner-requested removal of the two new Lean Games — 31 December 2026

At the owner's request, removed the recently added Kanban Supermarket & Pull System Challenge and Standardized Work & TWI Challenge, including both application directories, their guides and thumbnails, homepage/Lean Games/Learning Hub cards, simulation and guide catalogs, navigation counts, search entries, sitemap routes and future registration/acceptance scripts. Historical release evidence remains in Git and this register; no source-history rewrite or learner-storage deletion was performed. The original 10 games, 35 simulators and 35 direct guides are restored, with the recent guide-directory readability improvements retained. The independent G-Framework update and all original game, course, assessment, certificate and campaign files remain intact.

Verified exact equality of the 35 catalog entries to the pre-addition catalog; 1,942 unique searchable routes, matching raw/gzip search index, 32 directory contrast cases (minimum 6.15:1), 16 original game landing cases, 36 navigation cases across desktop/phone and themes, all 70 surviving launch/guide URLs, and eight removed local game/guide/source routes returning HTTP 404. Checked synthetic unrelated progress unchanged. Updated future discovery and removal regression coverage; [directory checks](removed-two-games/guide-directory-contrast.csv) and [landing checks](removed-two-games/featured-game-landing.csv).

## Standardized Work Toolkit — 31 December 2026

Owner approved the connected practical toolkit after providing references for the Work Instruction Template, Standardized Work Combination Table and Process Capacity Sheet. Implemented a genuinely functional standalone tool in [Templates and Tools](https://praisekoobee.com/library/templates/standardized-work-toolkit/), not a replacement for the existing Standard Work course or a new Lean Game. Four forms share one versioned editable project and work sequence:

- **Process Capacity Sheet (Form 1):** net time, measured manual/automatic times, tool-change allowances, repeated-resource capacity, integer floor capacity, parts-per-unit conversion, bottleneck identification and capacity bars. The reference machining example exactly gives 721, 1,430, 716 and 2,300 parts/shift, 28 seconds manual content, and 716 as the limiting resource.
- **Standardized Work Combination Table (Form 2):** explicit manual, automatic, walking and waiting elements, required waits, independent automatic overlap, same-machine resource constraints and end-of-cycle availability; live SVG timeline and comparison to takt. Reference assembly example exactly gives 30 s manual + 7 s walk + 6 s wait = 43 s cycle vs 45 s takt.
- **Standardized Work Chart (Form 3):** editable normalized work locations, directed sequence and return route, point-level standard WIP, target comparison, safety/quality markers and measured walking time. Diagram is intentionally not surveyed distance.
- **Work Instruction & TWI (Form 4):** editable important steps, key-point categories and paired reasons, locally validated/resized JPEG/PNG photos, completion indicators, four-step TWI Job Instruction coaching, printable approved-work draft. Approval text is not digital signoff.

Three worked examples and blank start, shared metadata/sequence, reorder/add/delete controls, local-only persistence, JSON backup/restore including photos, print/Save PDF, real editable XLSX for the selected form or all four with a Project worksheet, and printable [Helper Guide](https://praisekoobee.com/library/templates/standardized-work-toolkit/help.html). Workbook values are a live-data snapshot, not a duplicate Excel calculation engine; photos are in printable instructions/JSON, not embedded in XLSX. User-entered spreadsheet strings are stored as inline strings to prevent formula execution. Integrated direct links in the Templates and Tools directory, Learning Hub/search, existing Standard Work course, Plant Manager and ReliabilityWorks. All app links open without editing campaign or training storage. Search regenerated with 1,944 unique routes. No existing simulator/assessment/certificate engine, frozen Takt Time, or student progress data changed.

Independent tests: 1,088 machine capacity boundaries plus valid/invalid/reference/grouped machine checks; 150 SWCT deterministic schedule checks and reference timing; layout sequence/WIP/coordinate/marker/closing route checks; TWI completeness, paired export and photo validation; normalized shared-project/import and safe XLSX strings. Real entry tests: 32 form desktop/mobile/light/dark renders, cross-form blur edits and persistence, editable chart, TWI local photo resizing, multi-sheet XLSX opened with openpyxl, PDF, JSON backup/restore, actual links, unrelated synthetic storage preserved. Independently verified individual capacity, combination and layout browser flows and Form 1 PDF content. See executable tests alongside the toolkit source.

## Ask Lean Sensei AI — conversational coach, activation-gated release — 31 December 2026

Owner requested a site chat box, selected **full conversational AI** rather than an FAQ or community chat, and explicitly clarified that users may ask anything rather than only material on this website. Implemented a general-purpose multi-turn model integration with an optional Lean/Six Sigma/reliability specialty and 24 verified site-resource links; questions about unrelated subjects are not filtered to the site. Dedicated chat/Helper Guide/ privacy page follows the established Inter/navy/teal light/dark theme. Floating button, Learning Hub menu and card are activated only after a verified HTTPS model endpoint is configured; native fullscreen and embedded simulation states do not show the floating control. Frozen Takt Time and assessment routes excluded. No game/lab/course engines, assessment logic, certificate/progress stores or existing learning data changed.

The new independently deployable Cloudflare Worker uses the server-side Workers AI binding (default Gemma 4 26B, subject to owner-approved account/model availability), SQLite Durable Object global/per-client quotas, exact allowed origins, request-size and output-token limits, final-response-only extraction, safe text rendering, no external tools, no raw provider response disclosure or application chat-transcript database. Conversation history remains in current browser tab session storage and recent messages are sent only on submission; the guide discloses provider processing, limits/uncertainty and no live browsing. The optional site references do not restrict general questions or claim external evidence. No host credentials or service subscriptions purchased/configured.

Verification: six backend tests cover genuine multi-turn request shape (mock provider), unrelated prompts, relevance and real route mapping, activation/origin/content-type/role/size gating, malformed input and response, fail-closed model/quota handling, final answer extraction and durable quota limits. Responsive browser checks use mock HTTP responses, not live inference: eight theme/viewport states, new chat, retries, session continuity, resource-link/XSS handling, five existing entry pages, inactive gating, frozen Takt Time and simulator exclusion. Activation still requires owner-authorized Cloudflare account, configured AI binding and secret, actual-model safety/quality and quota smoke test, then host configuration and production verification; no claim that the live AI is responding until these are complete. [Activation instructions](../../lean-coach-worker/README.md).

### Owner-selected chat name and unrestricted subject scope

Renamed the new assistant to **Ask Praise**, distinguished explicitly from Praise Koobee personally, and moved the canonical preview to `/learning-hub/ask-praise/` with a compatible redirect from the original link. All visible chat titles, assistant speaker names, launcher, Learning Hub entry, guide, accessibility labels and server-side identity now use the new name. Per owner clarification, the default is a general-purpose AI; unrelated questions are answered without steering users to Lean content. Site resources are suggested only for explicit site-resource queries. Prior hosting/activation gate and safeguards remain unchanged, and no existing courses or apps are renamed. Tests cover unrelated multistep prompts, generic Lean questions without automatic site links, explicit site requests and navigation.

### Ask Praise — authorized free-plan activation (31 December 2026)

The owner signed into the project Cloudflare account and explicitly approved account/user read, Worker script and Workers AI write and required temporary background authorization for the deployment. Confirmed the current Workers Free plan is $0, with 10,000 AI neurons/day; no upgrade, payment or classroom hosting was added. Deployed the verified AI Worker with its SQLite quota migration and a server-only randomly generated RATE_SALT, initially disabled, then explicitly enabled. Final Worker deployment version `584b8f47-fbad-4832-97c9-9fce186c73f8`. Site-wide 80 requests/day, shared-network 12/hour and 2/minute; provider caps also apply. The public chat discloses limitations and privacy, is clearly identified as AI, has no live web access and does not access learning records. It is not a human-operated service.

Actual provider smoke: HTTPS health available, unrelated school fundraiser invitation and context-aware one-sentence follow-up returned real model answers with no site links; takt calculation correctly gave 2 minutes/unit; site-specific toolkit query returned a verified link; excess requests returned HTTP 429, disallowed origin 403 and malformed message 400. Updated the system prompt to request plain text and readable arithmetic rather than Markdown or LaTeX. Six backend mock regressions, 8 responsive desktop/tablet/phone theme states, five launcher routes, chat history, clear, quota/retry, XSS, inactive and frozen Takt/embedded simulator exclusions passed. Search rebuilt and tested: 1,945 unique valid routes. Production activation publishes the verified host configuration, page indexing and its sitemap entry. No existing game, lab, assessments, course or student data changed.

### Ask Praise — theme alignment and response speed (31 December 2026)

Owner reported that the floating chat did not match the active theme and replies took too long. Replaced the separate navy/mint dark palette with the existing dark-shop charcoal, warm cream and gold theme; light mode follows shared PK white, teal and slate tokens. The header, controls, composer, launcher, links, dialogue and dedicated Help Guide now match both themes and change immediately when the site theme is switched. Retained the original chat interaction, all course progress, and simulator exclusions. Browser regression: eight viewport/theme states, theme changes while chat is open, message and input contrast/color checks, five launcher routes, retry, history and guide behavior all passed.

Using Cloudflare's documented Gemma configuration (`chat_template_kwargs: { enable_thinking: false }`), disabled optional extended model thinking for conversational latency while retaining the same model, 1,200-output-token ceiling, safety/response parsing, quotas and privacy; simple questions prefer concise answers, complex questions can request depth. Applied the two source edits to the existing deployed Worker in its dashboard, version `a684b718` active. Real production API smoke after deployment: three-sentence sky explanation HTTP 200 in 3.87 seconds; correct takt time calculation HTTP 200 in 7.31 seconds. This is measured sample latency, not a guarantee under free-tier load; no plan, quota or pricing changes and no new OAuth permission. Six backend tests passed, including the documented speed setting.

### Ask Praise — one-click New chat (31 December 2026)

The owner requested removal of the browser-native confirmation after clicking New chat. The control immediately clears only the Ask Praise tab's conversation and input, returns focus to the composer, and shows a brief inline confirmation. It does not affect learner storage, game progress, courses, or the AI host. Regression checks: eight theme/viewport configurations, no browser dialog on reset, empty session after refresh, new request contains only the new question, multi-turn history and retry preserved, five floating launcher routes, frozen Takt and embedded simulator exclusions. All passed.

## New website transformation program (seven releases, 16 phases) — 31 December 2026

Follow the owner's new presentation/integration roadmap after the previous release program. Requirement-by-requirement register and exact initial inventory: [Transformation register](../transformation-20261231/REGISTER.md). Release 1 introduces the shared premium design system, condensed eight-section homepage and purpose-grouped desktop/mobile nav, preserving all 35 apps and 369 existing page routes.
