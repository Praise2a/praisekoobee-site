# Release 17 — Integrated regression and acceptance runner

**Status:** reusable test orchestration prepared independently from Release 6. This is not a claim that the later candidate releases or a live deployment passed. Execute against the exact committed integrated source after Release 16, then verify production bytes after deployment. The final run has explicit blocked/not-run statuses; initial diagnostic evidence cannot substitute for the full gate.

## How to execute

Prerequisites: Python 3 with Playwright, lxml, NumPy, SciPy, Python DOCX/PPTX/openpyxl/PyPDF/Pillow; Node 24+ with the existing app/browser dependencies (including Node Playwright); available Chromium executable; OpenSSL for the synthetic local HTTPS classroom test. System/execution dependency failures are reported rather than passed. Existing proprietary software, real industrial instruments and physical graphics/audio hardware are not required for local synthetic coverage but remain outside its evidence.

From the integrated repository:

    BROWSER=/path/to/chromium python scripts/platform-audit/run-final-acceptance.py \
      --source . --ref HEAD --through-release 16 --profile full \
      --phase local --output /tmp/pk-final-acceptance

This archives the exact committed Git tree into a temporary independent directory, makes a separate Git metadata store with read-only object alternates for historical source tests, runs existing app and new cross-release checks with isolated local guest browsers and synthetic fixtures, and makes no production/API writes. Existing original test evidence and learner storage are not overwritten. A few older scripts' Chromium executable/output paths are adjusted only in the temporary copy; adjustments are recorded, and their assertions are unchanged. Local browser requests exercise the local source; external production classroom and contact submissions are never attempted.

Once the same audited static source is approved and deployed, verify production without repeating local tests:

    BROWSER=/path/to/chromium python scripts/platform-audit/run-final-acceptance.py \
      --source . --ref <audited-commit> --through-release 16 --profile full \
      --phase live --output /tmp/pk-final-acceptance

The public phase sends only anonymous GET requests to PraiseKoobee.com. Every historical and current HTML path and each changed/new public production asset is validated against a hash of the audited bytes. GitHub Pages builds can squash commits; use the source ref that was tested and record the actual deployment commit/workflow separately. Classroom health response is reported independently; a matching public site cannot establish secure classroom deployment.

Profiles:
- full (required for a complete final gate): original deterministic engines, all existing HTML entry routes, full representative width/theme matrix and dedicated release-specific interaction tests, plus extended ten-year continuity/actual report export gates. A failure, blocked dependency or required not-run test prevents full acceptance.
- gate: broad acceptance including all requested release interaction paths, but extended ten-year/144-download checks explicitly not rerun. Report cannot claim full acceptance.
- smoke or --only: diagnostic subset. Exit 0 means executed cases passed, not full acceptance. Earlier candidate may use --through-release N with later releases marked NOT_APPLICABLE_RELEASE.

Output files include acceptance-run.json (audited commit/options), local-gates.csv (individual executed/not-run/failure status, exit code, duration and log path), local-summary.json, source-summary.json, baseline-url-continuity.csv, changed-public-source.csv, final-source-findings.csv, sitemap-final-check.csv, integrated-browser-routes.csv, integrated-navigation.csv, generated-evidence/ and logs/. Live phase adds live-byte-verification.csv and live-summary.json. acceptance-report.md summarizes coverage and actual remaining limits.

## Release-to-evidence register

| Release | Mandatory evidence in integrated run | Completion boundary |
|---|---|---|
| 1 | All historical HTML URLs, source preservation and frozen Takt path; static href/src/import and sitemap checks; actual native lesson mark; all 13 lab entries; existing source and engine tests | Existing route and instructional integrity, not external qualification |
| 2 | Homepage exact headline, four existing metrics, disclaimer, primary contact button, mobile/desktop visibility | Original identity preserved |
| 3 | Featured screenshots and simulator launch buttons | Local active destinations, actual links |
| 4 | Catalog thumbnails/destination count, 35 simulator launches, 13 Engineering Labs, 10 Lean Games, 12 embedded resources | All original simulation routes remain independently reachable |
| 5 | Simulation search/filter/share/favorites/recents; site-wide search index and OEE/acronym behavior | Actual local interaction, no fake tracking or remote identity |
| 6 | Integrated key-page layout and real user navigation to Simulators, Search, later dashboard, keyboard submenu and Escape. Historical R6 standalone test also run before R11; its original “no dashboard” assertion is intentionally superseded once R11 exists | Existing feature links remain; independent game shells are not reconstructed |
| 7 | Role-based pathways, verified learning resource links and read-only progress | Suggested sequence is not a mandatory gate |
| 8 | Every 595 Lean lesson route and practice panel; all courses' normal native completion/locked level preservation; no in-assessment shortcut | Existing checks and progress, no artificial competence |
| 9 | Every 188 Six Sigma released lesson, contextual labs, mapped datasets/downloads, numerical examples, native four-belt certificate state and legacy/explicit-unmark behavior | Course completion only; not third-party accredited certification |
| 10 | Engineering directory launches all 13 applications, categories and guide links | Independent applications preserved |
| 11 | Dashboard models, 18 responsive cases, actual native lesson/launch parity, read-only existing records, 16 native certificate comparisons, exact compact backup/restore preview/missing-only/rollback/malicious import, IDB count only | Local guest data, no sync. Unsupported data distinguished |
| 12 | All 638 industry metric examples and real supporting resource/download destinations; interactive library behavior | Education and definitions, not auditing an actual industrial organization |
| 13 | Original eight framework and advisory/case-study sources retained, diagrams and original links, contextual actions, professional identity and contact route | No fabricated accomplishments or independent client references |
| 14 | Synthetic local classroom endpoint and durable SQLite, secure role/class isolation, assignments, event/revision handling, one submission, actual two-context trusted loopback TLS + restart; live health recorded separately | Production hosting, domain, credentials, retention and privacy approval remain required; no live student data |
| 15 | Portfolio structured fields, native local edit/filter/export/restore and protection of existing data; responsive UI | Self-recorded simulated evidence only |
| 16 | Static SEO inventory and responsive/a11y/performance browser audit plus integrated matrix; check source findings and recorded performance deviations | Observed lab metrics only, not WCAG certification or production field Core Web Vitals |
| 17 | All current committed HTML routes at desktop baseline, 9 requested widths × dark/light for representative key pages including labs, 35 launch routes, all protected ReliabilityWorks test cases, 10-year synthetic restore and actual report exports. Each chosen executable test status explicit | Full gate requires no unresolved local failures/blocked or not-run checks, then exact deployed source hashes |
| 18 | Outside current implementation road map; future competition/campus requirements are registered | Do not clutter site with unavailable functions |

### Protected numerical and data continuity checks

ReliabilityWorks review-reconciliation.mjs validates actual engine across scorecard, report and annual appraisal: one timely PM out of two = 50%; 16 of 20 planned labor hours = 80%; 4 of 20 emergency hours = 20%; approved year-2 allocation $900,000 vs expenditure $1,000,000; $100,000 overrun and 11.11%. Full profile additionally executes ten annual management periods and renders the actual native long-save IndexedDB restore/history export. Existing safety, logistics, finance, shift-dialogue, academy, planning, risk, reports, independent statistical/reference test suites are retained and rerun rather than substituting UI-only checks.

Local browser simulation disables WebGL in most entry-point and gate checks to exercise the documented fallback; record exact theme observed (independent simulator shells may have a fixed visual palette). This does not prove hardware-accelerated 3D performance, audible output on the owner's device, or external Minitab/OEM/standards calibration. Existing explicit tests verify synthetic audio samples/manifest and programmatic playback where supported. Professional accreditation, external physical measurements and classroom hosting are not asserted as complete.

## Evidence preflight (not final)

Initial reduced diagnostic on verified Release 6 commit 6265d678f9c8be4bb4633e94ea0c42de6048f662:
- 345 historical HTML routes, 347 HTML sources, no historical route deleted, no Takt file change.
- 55 changed public files, 725 static ES imports and 302 sitemap URLs checked; zero source findings.
- 205 reduced integrated browser cases (including every one of 35 applications) and four real navigation checks, zero observed failures.
- Existing progress preservation, 35-entry discovery model, site search OEE/acronyms and the protected ReliabilityWorks reconciliation test all passed. Six selected tests including static/browser gates; other tests explicitly not run in this preflight.
- Earlier Release 13 independent preservation test ran successfully in the isolated Git snapshot with history-object alternates. Final merged Release 13 must still be tested again.
