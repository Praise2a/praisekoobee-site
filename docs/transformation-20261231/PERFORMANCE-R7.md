# Release 7 / Phase 14 — performance evidence
## Scope and method
Baseline public artifact is immutable Git commit `b849065` (R6 feature commit `82971c0`, subsequent deployment retry changed no application assets). Official Lighthouse CLI **13.9.1**, installed in a temporary tool directory, with supplied working Chromium **158.0.8127.0**; system chromium wrapper was unavailable. The same local HTTP server applies gzip to text assets and 600-second Cache-Control, matching observed production response headers. Lighthouse ran mobile simulated throttling and Desktop preset, with headless Chromium, no sandbox and WebGL disabled for the numerical/UI fallback benchmark; actual WebGL is separately verified. No artificial removal of content, formulas, charts, user functions or native simulator controls for scoring.

Baseline and intermediate candidate runs were two concurrent Lighthouse subprocesses per stage; other release browser audits were running on the same host, so TBT and scores may be noisy. The final source-frozen run is sequential where possible. Results are specific laboratory samples, not CrUX/real-user field metrics. In the local baseline Chrome network the remote Google font stylesheet was attempted but failed (status -1, transfer 0), while self-hosted originals now load. Comparing baseline transfer with final therefore includes the cost of restoring the intended typography rather than silently using fallback fonts. Baseline Lighthouse attributed ~780ms mobile simulated render-blocking delay to the external Google stylesheet. The user should not interpret a single Lighthouse score as a guarantee of their connection or device performance.

## Verified bottlenecks and changes
- **Source-faithful fonts:** 307 exact existing head-only stylesheet URL/preconnect substitutions; frozen Takt Time excluded (the only remaining original Google stylesheet among these routes). Exact common CSS 43 face definitions; Six Sigma directory 49 including original Great Vibes for certificates. All original style/weight/Unicode ranges remain, same binary WOFF2 files from the original Google Fonts API, not a substitute design. 22 unique files, total 595,184 bytes on disk across all languages; only used subsets download. Each family includes official SIL OFL license. `editorial-fonts-r7-pages.csv` records immediate pre/post SHA256 and exact source URL, `editorial-fonts-r7-assets.json` records original file URLs, bytes and SHA256. The script verifies body bytes unchanged at each transformation. All other SEO/accessibility agent changes preserved as-is.
- **Editorial 3D funnel:** previous code imported 194 KiB compressed Three.js on initial homepage navigation even though the map was below the fold; Lighthouse identified 139 KiB unused initial transfer. Existing SVG stays visible immediately, including no-JS and unsupported WebGL browsers. IntersectionObserver requests native Three.js only as the actual map nears the viewport; keyboard focus also requests enhancement. Existing renderer function, geometry, pointer and keyboard controls, theme, active framework focus and educational content unchanged. No intentional loading screen or hidden content. Actual WebGL2 tests at 390/1440, direct hash, original no-JS SVG and existing Canvas2D G-Framework verified. The old early head class that hid the SVG was removed only on the affected editorial pages; three exact script cache keys changed.
- **Portrait:** existing original 720×901 portrait (80,303 bytes) unchanged, with two resize-only derivatives (240×300, 13,077 bytes; 480×601, 43,687 bytes). Responsive srcset/sizes on the hero chooses appropriate existing pixels rather than re-generating/retouching the portrait. Original remains source/fallback for larger displays and preserved original metadata.
- **Learning Hub CLS:** static Ask Praise card from first paint; no async insertion before Continue Learning. The existing standalone link remains valid even if AI service is unavailable, and visible copy explicitly says that standalone page displays service availability and free usage limits. No provider/API/price/quota change.
- **Simulation Center CLS:** existing search/filter panel reserves its actual layout from first paint, with form inert while catalog initializes and visible loading status. On success native controls activate; on failure explicit unavailable status and all 35 original static category cards/links remain. No-JS fallback keeps all original cards accessible. Removed the late override that forced all four offscreen featured images to eager; original responsive WebP images retain authored lazy/async attributes and are decoded on scroll. All image/guide/app routes and native course/simulation saves unchanged. No hidden detail was used to raise score.
- **Compact navigation:** when viewport is already unconditionally below 1240px and both header/menu already carry the correct compact state, repeated loaded-font/theme/resize callbacks now return rather than toggling the same attributes and closing hidden desktop dropdowns. Above 1240px existing measured fit logic remains intact. This is purely a no-op avoidance, not a breakpoint change.

## Baseline versus first candidate measurements (official Lighthouse)
| Page | Mobile perf. before → intermediate | Mobile LCP before → intermediate | Mobile CLS before → intermediate | Desktop perf. before → intermediate |
|---|---|---|---|---|
| Home | 65 → 70 | 2.85 → 1.38 s | .03173 → .00080 | 91 → 89 |
| Learning Hub | 65 → 75 | 2.76 → 1.82 s | .13150 → 0 | 97 → 98 |
| Simulation Center | 62 → 65 | 1.58 → 2.52 s | .19806 → .00072 | 84 → 71 |
| Site Search OEE | 72 → 77 | 1.44 → 1.97 s | 0 → 0 | 97 → 94 |
| Applied Statistics & Analytics | 68 → 73 | 2.08 → 1.83 s | .08164 → .08164 | 70 → 60 |
| ReliabilityWorks | 68 → 58 | 1.12 → 1.15 s | 0 → .23262 | 93 → 96 |

Intermediate candidate was before the final compact-nav no-op and removal of featured eager image override. Accessibility and SEO categories were 96–100 and 100 respectively for baseline and first candidate; these are automated Lighthouse audit scores and not proof of full accessibility conformance. ReliabilityWorks and statistics native engineering startup were intentionally not rebuilt simply to chase a benchmark score. Stats desktop CLS traces to its original dynamic analysis-area initialization (baseline .325; intermediate .325), while native ReliabilityWorks mobile variation was not repeatable yet. Remaining TBT, late workspace layout and local measurement variability must be reported, not concealed.

## HTTP and interaction measurements
27 real public production R6 HTTPS GETs (three samples each, no chat/model API calls). HTTP 200 on all. Example median TTFB from the current cloud/proxy environment: homepage 7.017s; Hub 3.123s; catalog 6.642s; site search 4.388s; statistics 3.669s; ReliabilityWorks 6.879s. These are measured transport times from this executor, not user field LCP, not expected production averages. Production R7 post-deploy can rerun `performance-http-r7.py production-r7` to compare the then-live documents and assets; until deployment no post-production claim is possible.

`performance-interactions-r7.csv` compares actual local search/filter and ReliabilityWorks Guide actions in desktop and phone profiles. Mobile has synthetic 4× CPU; measurements include automation and result appearance, not pure event dispatch. Event Timing duration recorded only when browser returned an interactionId with minimum 16ms observer threshold. No entries does not prove quick response. **Field INP is not available** and cannot be inferred from Lighthouse TBT, isolated event durations or one local action-to-result sample. Real-user analytics/CrUX would be needed for field performance and percentile reporting.

## Reproducibility and evidence
- `scripts/transformation/performance-lighthouse-r7.py`: official CLI benchmark for exact static copy with gzip, baseline/revised/final CLI JSON under separately supplied output directory.
- `performance-report-r7.py`: extracts all metrics, source diagnostics and failing Lighthouse audits from raw official reports into concise repository CSV/JSON (not raw screenshots).
- `self-host-editorial-fonts-r7.py`, `responsive-portrait-r7.py`: reproducible exact source transformations and asset evidence.
- `performance-visual-r7.py`, `performance-extra-r7.py`: actual local rendering, responsive image selection, SVG/no-JS/WebGL2/Canvas2D, keyboard focus, viewport crossing and catalog failure states.
- `simulation-center-r5.py` and `navigation-r6.py`: existing acceptance suites, with output destination override and correct inert readiness test for R7; no original app behavior removed.
- `performance-http-r7.py`, `performance-interactions-r7.py`: actual GET and synthetic browser event measurements.

### Final additional Hub-only CLS correction
The sequential run after the first reservation found an occasional earlier layout shift: the static Ask Praise card was now shifted by the Hub's initially hidden search controls. The full Site Search page already has source-native, disabled first-paint category buttons and a disabled input. The Hub now mirrors those exact 11 category buttons/input in reserved markup, with a preparing status; the unchanged shared search runtime activates them on mount. There is no new request, ranking change, extra index or interaction handler. No-JS hides unavailable controls and preserves static native links. `hub-search-layout-r7.json` records the exact single-file pre/post SHA256; `hub-search-layout-r7.csv` confirms **36/36** Hub + standalone search responsive states, all six original OEE source routes, 24 results and formula, category/clear/keyboard, no eager index, unchanged browser-local test records, no-JS and blocked-script fallback.

### Final feature regression evidence
- Visual/source tests: **19/19** including restored exact local font asset loading in six representative routes, actual source-portrait selection, original no-JS SVG, native WebGL2 after scroll/direct hash at 390/1440, same reserved wrapper geometry and keyboard focus; Takt Time source remained byte-identical.
- Dynamic checks: **21/21** actual Canvas2D drawing/keyboard, resize across compact threshold and font-ready navigation behavior, catalog slow-load activation/failed-fetch/no-JS with all 35 native links.
- Shared nav: **180/180** real viewport/route fit checks, mobile and desktop group menus/keyboard, 50 exact destination HTTP checks.
- Simulation Center: **18/18** responsive states, all 35 deep links, 70 original launch/guide requests, R5 card content/source/screenshot parity, category/role/problem/favorites/recents/share, seeded local state unchanged, all native screenshots decoded when scrolled into view, no JavaScript fallback. At 390 CSS px, complete enhanced browse page is approximately six 850px screens (6.02 light / 5.97 dark), not artificially padded to satisfy a rounded threshold.
- Actual initial portrait transfer: 80,475 → 13,249 bytes mobile and 80,475 → 43,859 desktop. Actual initial catalog simulator image transfer: mobile seven → six image requests, 264,006 → 225,564 bytes; desktop remains thirteen requests/458,930 bytes. Browser lazy prefetch near the viewport accounts for some initial requests; no screenshot content was removed.

## Final source-frozen sequential Lighthouse measurements
All final metrics below use the actual final source, with the Hub and Search control pair rerun after the narrow static Hub search reservation. Baseline and intermediate parallel observations above remain in the evidence, not discarded. The unchanged standalone Search mobile page yielded 75 in its first sequential run and 95 in its repeated control run; this is genuine measurement variability, not a source change. Its first-run LCP 1.589s, CLS .00155 and TBT1203ms are retained here; repeated values appear below. The first final Hub run before static-search correction was 79/99 mobile/desktop, with CLS .13150/.08228 and TBT635/0ms, compared with the final static-search rows below.

| Page | Device | Perf. | A11y | SEO | LCP (s) | CLS | TBT (ms) |
|---|---|---:|---:|---:|---:|---:|---:|
| Home | Mobile | 72 | 99 | 100 | 2.275 | .06421 | 1413.0 |
| Home | Desktop | 100 | 99 | 100 | .518 | .00178 | 24.0 |
| Learning Hub | Mobile | 97 | 100 | 100 | 1.566 | .00319 | 160.5 |
| Learning Hub | Desktop | 100 | 100 | 100 | .459 | .00757 | 0 |
| Simulation Center | Mobile | 100 | 100 | 100 | 1.441 | .00072 | 44.5 |
| Simulation Center | Desktop | 99 | 100 | 100 | .398 | .00209 | 111.1 |
| Site Search OEE | Mobile (repeat control) | 95 | 96 | 100 | 1.943 | 0 | 197.0 |
| Site Search OEE | Desktop (repeat control) | 100 | 96 | 100 | .330 | .00565 | 0 |
| Applied Statistics & Analytics | Mobile | 94 | 100 | 100 | 1.855 | .05752 | 227.0 |
| Applied Statistics & Analytics | Desktop | 79 | 100 | 100 | 1.455 | .32478 | 0 |
| ReliabilityWorks | Mobile | 70 | 100 | 100 | 1.134 | 0 | 2564.0 |
| ReliabilityWorks | Desktop | 95 | 100 | 100 | 1.369 | .07095 | 0 |

Every final measured LCP is below the 2.5s laboratory target; CLS below .1 except the original native statistical workspace's desktop late-render pattern. Final accessibility 96–100, SEO100 on the six benchmark pages. The 90+ performance guideline is achieved in nine of the twelve latest final device/page pairs; below target are Home mobile, ReliabilityWorks mobile and Stats desktop. Search mobile previously scored below threshold despite same exact source; no guarantee that any given run reproduces the repeated 95. Remaining work would need careful profiling of native analytics layout startup, ReliabilityWorks CPU startup and long editorial layout tasks, preserving every calculation, teaching tool and app feature. No attempt was made to strip or hide required content to obtain 90+. Field INP remains unmeasured.

### Independent repeat samples (same final source and Lighthouse settings; no further edits)
| Page/device | First final perf. / LCP / CLS / TBT | Repeat perf. / LCP / CLS / TBT |
|---|---|---|
| Home mobile | 72 / 2.275s / .06421 / 1413ms | 96 / 1.405s / 0 / 213.9ms |
| ReliabilityWorks mobile | 70 / 1.134s / 0 / 2564ms | 79 / 1.069s / .23285 / 364.3ms |
| Statistical Engineering Lab desktop | 79 / 1.455s / .32478 / 0ms | 79 / 1.454s / .32478 / 0ms |

The homepage demonstrates an achieved 90+ mobile sample but also a lower separate sample, so it is not a consistent guarantee. ReliabilityWorks mobile scores below 90 in both repeats; its intermittent CLS is associated with the native `#metrics` summary shifting late in startup (repeat attribution .23262), not a missing simulator feature. Statistical Engineering Lab desktop reproducibly misses 90 solely with its original large layout shift (.324775); no educational output or native engine was removed or altered to manipulate the score. All repeat accessibility scores 99–100 and SEO100. The evidence file contains **41 actual Lighthouse reports** summarized across baseline, intermediate, independent pre-Hub-layout observations, final pairs and three same-source repeats. Source remains frozen after the final Hub-only static search markup; the benchmark results are the measured outcome, not a promise of further changes.

### Final permitted one-file ReliabilityWorks first-paint correction
After the preceding source freeze and repeats, an explicit final targeted investigation isolated the intermittent mobile ReliabilityWorks shift. A throttled Chromium frame trace recorded the duration dropdown growing from 70px (only the static “Hour” option) to 144px when the eleven existing options were populated by native JavaScript. The control bar moved Pause onto the next row; its height increased from 73 to 80px and the metrics grid moved down by 7.2px. The measured event attributed .232620 CLS to the downstream layout. It was not a simulator-engine or 3D defect.

The final authorized change is confined to the static duration select in `reliabilityworks/index.html`: all eleven native labels and values are present immediately in their original order and default to Hour, matching app.mjs exactly. The engine still populates the same list and calculates every duration. Nothing is hidden, removed or blanked. File SHA256 before: `f2679d852b878b8c203a14aa690c6d039e5bb7a0eb02b1c055f6e120200ac2d4`; after: `cff530edbfc0d2ba8d83038482141bc4151cda6d038a1da2bdbcbb2d82184ed6`.

| ReliabilityWorks device | Prior repeat / final perf, LCP, CLS, TBT | Final one-file correction perf, LCP, CLS, TBT |
|---|---|---|
| Mobile | 79 / 1.069s / .23285 / 364.3ms (other prior run 70 / 1.134s / 0 / 2564ms) | **98 / 1.066s / .024887 / 151ms** |
| Desktop | 95 / 1.369s / .07095 / 0ms | **96 / 1.254s / .067288 / 0ms** |

Official Lighthouse 13.9.1, unchanged benchmark conditions; both new runs accessibility 100 and SEO100. These are two separately retained lab observations, not field INP or guarantees. Six real browser states (320, 390, 1440px, light/dark) passed all eleven exact option labels/values, native one-minute and fifteen-minute advances (07:00 → 07:01 → 07:16), six metric cards, actual native Help Guide opening, no page errors and no document overflow. Static no-JS markup has the same eleven options with original Hour selection. See `rw-options-r7.csv` and reproducible `scripts/transformation/rw-options-r7.py`.

The Statistics desktop shift was also isolated by the controlled frame trace: empty #steps 13px → 51px after native step creation; empty #brief 0px → 217px after the original example worksheet data and study guidance finished loading; analysis area moved at y589 → 627 → 844. The second event measured .31055 at 1759ms. No Statistics source was modified: a fixed guessed reservation across methods, themes, viewport sizes and loading failures could leave misleading whitespace or distort the workspace. The reproducible original .324775 desktop CLS and score 79 remain documented rather than claiming the 90+ performance/CLS target for this state. Further startup design would require a separate validated native layout change.

The final evidence now contains **43 official Lighthouse reports** (including both new ReliabilityWorks measurements), not replacing any prior reports. The latest final source is permanently frozen after the one-file ReliabilityWorks option correction; no additional optimization planned. All six page pairs are represented, with Home/Search mobile variability and the Statistics desktop limitation still disclosed.
