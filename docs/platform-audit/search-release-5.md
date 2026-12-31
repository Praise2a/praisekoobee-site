# Release 5 — Unified Site Search

## Scope and evidence

- **1,925 unique public source routes**, including 595 Lean Sensei lessons, 188 Six Sigma lessons, 353 glossary terms and all 638 industry metrics (definitions and formulas). All 13 engineering labs, 10 Lean games, 12 free embedded simulators and 314 interaction-bearing Lean lessons are searchable alongside course resources, help guides, templates, frameworks, case studies, assessments and articles.
- The existing Learning Hub finder retains `#find`, its resource metadata for build-time generation, and its initially empty result list. It shares a single runtime index and ranking implementation with `/search/`. No independent live index, registration, third-party search service, tracking or learner-record access.
- The index generator reads the original course content definitions, existing Hub metadata, glossary/metric datasets, application catalog and original page metadata. It validates all target files and exact original learner-navigation anchors as supplied by source. Existing lesson gates remain in force; the result describes them.
- Search supports acronym/full-name query expansion, relevant synonyms, partial term matching, exact title ranking, category filtering, related-resource matches, semantic HTML links, accessible result keyboard navigation, text-safe query highlighting, 24-entry pages, meaningful empty state and query URL restoration on the dedicated page. The glossary and metrics routes stay separate because their definitions/calculations are distinct experiences. ReliabilityWorks and Precision Launch in-app guides have verified control directions, not fabricated deep links.
- OEE results on the first page include its definition and exact formula, the Production Effectiveness Lab, Plant Manager Simulator, Lean and Six Sigma lessons, the published OEE article, and A3 as a related template from the catalog. No unverified OEE-specific template was invented.
- Index generated reproducibly by `python scripts/build-search.py`. The 891 KB uncompressed JSON is loaded only on demand; gzip is approximately 185 KB. The main site's unchanged nav/head/footer conventions and colors are preserved, including dark/light controls. No application engine is loaded by search.
- Dedicated route declares canonical/metadata and is included in the sitemap. Global nav controls are intentionally reserved for Release 6.

## Automated verification

`node scripts/platform-audit/search-test.cjs`: passed all unique path/source population constraints plus direct OEE, full name, acronym, partial-match, category and blank/no-results assertions.

`BROWSER=<chromium> python scripts/platform-audit/search-browser.py`: passed all nine requested widths (320, 375, 390, 430, 768, 1024, 1366, 1440, 1920) in both themes, OEE first-page results, visible exact formula, keyboard focus, category filter, empty and clear states, URL rehydration, more-results pagination, no horizontal overflow, no page errors and exact unchanged synthetic learner/campaign storage. Existing Hub finder verified against the same live local implementation. Evidence: search-browser-tests.csv and screenshots search-dark-1440.webp / search-light-390.webp.

Remaining limitations: this is curated source-index search, not a verbatim full-text crawl of every lesson. Exact anchor mapping is source-based; browser protocol checks test representative routes and search behavior, not an independent runtime interaction test for all 1,925 destination states. Production publication and smoke checks are performed by the release integrator.
