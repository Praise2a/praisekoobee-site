# Release 15 — Professional learning portfolio

## Delivered

A responsive, browser-local professional evidence workspace at **`/portfolio/`**. It supports user-created entries for Lean improvement, Six Sigma/DMAIC, measurement system analysis, statistical process control, capability, designed experiments, reliability and maintenance, structured root cause investigation, plant management, and operational/financial assessment (plus Other).

Each project records:
- Project title, method, experience type, date, industrial/problem statement, objective and methodology.
- Evidence provenance, actual findings and limits, recommendations and financial implications with assumptions or an explicit not-assessed value.
- Assessment/review status and review comments or source-assessment evidence. The status is **self-recorded**, never a source-app grade or accreditation.
- Optional source-app ID and up to eight supporting report references with type, title, locator/filename, and notes. References describe an existing source file or record; they do not upload or duplicate the report, student record, campaign, or private data.

The workspace uses the existing 35-entry shared Simulation Center catalog, with accurate course/assessment destinations as additional options. The category selector recommends applicable available apps, while the user can choose other sources. Actual launches and published Help Guides are linked separately; the two in-app guides and embedded course guides retain their original access method and display their source control instructions. If the catalog is unavailable, existing course/manual source fields still work. No existing calculations, simulator, course, classroom, certificates, or learner-progress stores are read, modified, or reset.

Users can create, view, edit, and explicitly confirm deletion of entries; filter by method, context, review status, and text, sort by date/title/last update, and print a selection or a single project. A descriptive evidence-fields count is not represented as a score or proficiency claim. Entries and printed output clearly distinguish simulated/learning work from real-world **self-reported, unverified** experience. The public app shell carries a noindex directive; personal data is never embedded in a public page or URL.

## Data contract and privacy

- The only new application storage key is `pk.learningPortfolio.v1`, with explicit `{version:1,entries:[...]}` schema. Each entry has a stable random ID, UTC creation/update timestamps, validated text fields/enums/date and references. Up to 120 entries, 8 references per entry, bounded strings. The full portfolio remains backup-exportable under the same 4 MB limit.
- Everything is locally maintained within the current browser profile. There is no account, backend, cloud sync, upload or external evidence fetch. The workspace warns that other people using the browser profile can access records, that sensitive data should be excluded, and that backup files should be protected.
- Downloaded JSON backup carries `format: pk.learningPortfolio.backup`, version and export date. Restore validates the full file, previews additions/identical/conflicting IDs, and requires explicit confirmation. Existing IDs are always skipped, even if imported contents differ; malformed, unsupported, duplicate-ID, overcapacity, reserved-key and oversized files are rejected. If an import would exceed capacity, the whole import is held rather than partially truncating it.
- User text and report locators are rendered as text, never evaluated as HTML or made into automatic links. Only verified local catalog/course routes are clickable. Unknown previously selected app IDs are retained as unavailable references.
- Browser storage failures preserve the previous stored copy and keep working entries in session memory with a conspicuous warning and backup action; corrupt/unknown-version records are not erased. A stale tab's save is blocked when another tab changes the stored portfolio. A browser leave warning protects an unsaved editor or memory-only changes.
- Automatic retrieval of historical native assessment results, app evidence files, or authenticated employer evidence is deliberately not represented. Use the original app and its reports; manually reference them here. The dashboard retains its own native-record summaries independently.

## Dashboard link at integrated Release 15

This isolated candidate is based on verified Release 5; Release 11 dashboard is delivered independently. No missing route has been linked in earlier releases.

Once Release 11 is present, run this idempotent integration helper in the current checkout **after cherry-picking the portfolio and before Release 15 deployment**:

```
python scripts/platform-audit/link_portfolio_dashboard.py
```

It verifies both pages exist, inserts one portfolio action under the established dashboard Projects section, and adds a return link to My Learning Dashboard in the portfolio hero. It changes neither the native project adapter nor progress/storage code. It was tested twice against a disposable copy of the Release 11 dashboard and portfolio shell; links were inserted only once. The release coordinator must verify the actual two-way routes, current shared navigation and responsive layout after applying it to then-current main. The private workspace is intentionally omitted from the public SEO sitemap and search corpus; access is through the dashboard.

## Functional evidence

All tests run in a local checkout with isolated synthetic profiles and records. No actual learner or employer data read.

| Check | Result | Evidence |
|---|---|---|
| Data model | **5/5** grouped tests passed: schema strictness, local/backup round-trip, malformed/oversized/poison/duplicate input rejection, conflict-safe merge and capacity, filtering/coverage. | [model tests](portfolio-model-tests.txt) |
| Responsive and theme | **36/36** independent view-state checks: 9 widths × dark/light × actual populated editor and saved detail. Zero horizontal overflow; visible input/control heights at least 44px. All 11 method categories show applicable published source suggestions. | [viewport results](portfolio-viewports.csv) |
| Full user workflow | Create simulated and real-world entries, required-input validation, exact Helper Guide keyboard popup, edit/reload, filter, self-recorded status, report references, print selection, export and import, conflict skip/confirmed deletion, malicious text literal and unrelated keys unchanged. | [functional results](portfolio-functional-tests.csv) |
| Failure/edge behavior | Storage read/write blocked, corrupted stored value preserved, explicit temporary-memory backup, quota failure retains old stored bytes and exports session records, cross-tab stale-save protection, source catalog unavailable fallback. | [functional results](portfolio-functional-tests.csv) |
| Browser page errors | **0** | [page error register](portfolio-browser-errors.csv) |

## Actual screenshots

- [Homepage, dark desktop](screenshots/portfolio-home-dark-1440.webp) · [Homepage, light mobile](screenshots/portfolio-home-light-390.webp)
- [Editor, dark mobile](screenshots/portfolio-editor-dark-390.webp) · [Editor, light desktop](screenshots/portfolio-editor-light-1440.webp)
- [Project detail, light mobile](screenshots/portfolio-detail-light-390.webp) · [Project detail, dark desktop](screenshots/portfolio-detail-dark-1440.webp)

All screenshots use synthetic data and the actual tested UI. Evidence images are documentation only; not served from the public website.

## Re-run / production scope

```
node --test scripts/platform-audit/portfolio-model.test.mjs
BROWSER=/path/to/chromium python scripts/platform-audit/portfolio-browser.py
```

Production changes in this isolated candidate are four new static files under `praisekoobee-github-pages/portfolio/`: index.html, portfolio.css, portfolio.mjs and portfolio-model.mjs. All styling is scoped to the portfolio's main region. Shared navigation/footer/brand are preserved; the current nav script enhances the app shell during integration. No app code changes, storage migrations, authentication or classroom modifications. Native game/curriculum/report files and the Takt Time exclusion remain untouched.

The release coordinator must cherry-pick sequentially after the earlier releases, run the documented dashboard integration helper only after both routes exist, re-test on current main and verify public deployment. This isolated candidate was not deployed.
