# Release 5 — Simulation Center discovery

## Scope / preservation

Builds on Release 4's 35 independently launchable applications, 316 original lesson destinations, actual screenshots and shared `/simulators/catalog.json`. The static directory remains complete without JavaScript or a reachable catalog. No app engine, course assessment, certificate, learning gate or campaign storage changed. This package does not modify site-wide search/navigation; it is the Simulation Center portion of Release 5.

| Requirement | Implementation | Status / evidence |
|---|---|---|
| Search titles, abbreviations, terms, industrial problems and learning objectives | Weighted lookup over title, topics, aliases, outcomes, audience, descriptions and lesson tools; relevant matches displayed in the original cards | Verified: 13 representative queries including OEE, full acronym and equipment downtime; browser OEE relevance |
| Fifteen subject filters | All 15 requested published categories retained | Verified: each facet produces a matching application |
| Difficulty and type filtering | Three suggested levels, inclusive supported ranges and three application types. Existing published level takes precedence over editorial recommendation | Verified: combined facets at all 9 widths in both themes |
| Individual lesson discoverability | Existing catalog's 316 lesson links and widget metadata are indexed. Query-matched lesson links appear in their associated application without changing original progression requirements | Verified: time-study lesson results link to Standard Work and original course route |
| Suggested sequences | Five optional, directly linked paths through Lean fundamentals, quality/statistics, maintenance/reliability, flow/supply chain and operations leadership | Verified: keyboard-accessible disclosure and hash navigation, including restoring a destination hidden by another filter |
| Favorites | Local per-card accessible favorite toggles and "My favorites" filter | Verified: add, persistence after reload, remove, empty-state help; stale IDs sanitized |
| Recently launched simulations | Records actual directory launch-control clicks, provides descending-time local list | Verified: actual Applied Statistics launch, Back to directory, recent result and unit-test ordering. Does not claim to observe launches elsewhere or browsing history |
| Recently updated | Only genuine date-stamped catalog records appear, sorted by date | Logic verified on known-date unit-test fixtures. Two real merged PR dates were verified in integration (#288 ReliabilityWorks and #230 Poka-Yoke); view shows those two in descending date order. Other applications retain unknown dates |
| Clear and shareable filters | Clear only current query, facets and view; state is stored in shareable URL parameters `q`, `category`, `difficulty`, `type`, `view` and restored after reload | Verified: all combinations restored, unrelated theme/version preserved, clipboard copy and manual-copy fallback. No personal ID list shared |
| Existing persistence | Only two namespaced discovery keys; safe reads, input validation and storage-denial handling | Verified: Six Sigma, Lean and ReliabilityWorks representative existing storage keys remain byte-for-byte unchanged. Browser local-storage denial permits transient use with a visible warning |

## New data contract

- `pk.simCenter.favorites.v1`: JSON array of valid catalog IDs, unique, at most 35.
- `pk.simCenter.recent.v1`: JSON array of valid `{id, at}` objects, where `at` is launch time in epoch milliseconds; descending, unique by ID, at most 35.
- Both stores are local to this browser, with in-memory fallback when writing is denied.
- `/simulators/?view=favorites` and `?view=recent` reopen local views. Example shareable query: `/simulators/?q=OEE&category=operational-performance&type=engineering-lab`. A shared URL stores filters only, never personal activity records or course data.

## Verification

- `scripts/platform-audit/simulation_discovery_model_test.mjs`: all 35 routes, all 15 topic facets, levels/types, 13 representative queries, URL sanity, ranking, date-only validation, favorites/recents and lesson-tool search.
- `scripts/platform-audit/simulation_discovery_browser.py`: actual isolated Chromium browser interactions at widths 320, 375, 390, 430, 768, 1024, 1366, 1440, 1920 in both themes (18 passes). Tests query, select facets, add/reload/clear favorites, verified-update ordering, no overflow, no uncaught page errors, actual launch/back/recents, copy link, pre-existing storage-key preservation, inaccessible storage and no-script/unavailable-catalog fallback.
- `scripts/platform-audit/simulation_discovery_final_smoke.py`: final responsive check, text/input-boundary contrast, correct accessible favorite label, manual clipboard fallback; see CSV.
- Original Release 4 launch evidence remains intact. The new additional browser-verified launch follows the original application URL.
- This is focused release accessibility verification, not independent WCAG certification.

## Evidence and affected files

Viewport evidence is in `simulation-discovery-viewports.csv` and `simulation-discovery-final-smoke.csv`; four representative final desktop/mobile screenshots are under `screenshots/discovery-final-*`.

Production files:
- `simulators/index.html`
- `simulators/discovery-model.mjs`
- `simulators/discovery.mjs`
- `simulators/discovery.css`

Build and tests:
- `scripts/platform-audit/build_simulation_center.py`
- `scripts/platform-audit/simulation_discovery_model_test.mjs`
- `scripts/platform-audit/simulation_discovery_browser.py`
- `scripts/platform-audit/simulation_discovery_final_smoke.py`

Deployment status: isolated, tested release candidate for integration with the site-wide search portion of Release 5. This package has not independently deployed. Intended public route: https://praisekoobee.com/simulators/

Integration rerun: all 18 theme/viewport combinations, storage namespace preservation, real launch history, URL restoration, blocked storage, noscript and fetch-failure fallback passed with verified feature dates. Unknown dates remain null. See catalog-release-dates.json for exact evidence.
