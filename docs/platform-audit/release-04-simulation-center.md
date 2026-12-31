# Release 4 — Industrial Simulation Center

## Scope and implementation
- Added `/simulators/`: one static, accessible catalog of 35 audited launch destinations, grouped as 13 Engineering Lab applications, 10 Lean Games, and 12 course simulators. Preserved original application paths and course progression.
- All entries have original, actual browser captures optimized to 840×525 WebP, direct application launch, practice objectives, topic categories, recommended background and audience, related resources, and a real helper guide or accurate in-app guide where verified. Published or suggested levels are identified distinctly; no unverifiable completion times, update dates or mandatory prerequisites were invented.
- The 12 course cards expose 316 actual lesson anchors, with widget/activity names and existing course progression boundaries made clear.
- Added a compact, reusable `/simulators/catalog.json` (schemaVersion 1) with source-grounded fields and capture hashes, including the lesson tools and 168 widget definitions for the next release's search. A generator regenerates the static page and catalog from audited JSON and current screenshot assets.
- Homepage's Launch a Simulator, fourth audience journey, practice link and simulator-showcase action now point to the Center. The existing Learning Hub `#simulations` anchor and Open the courses action remain, with the Center action added. New canonical and sitemap entry.
- Shared header, footer and site theme preserved; no simulator engines are embedded or preloaded in the directory. No game files, including the frozen Takt Time Challenge, were changed. No keys, progress, campaigns or certificates are changed. Search and custom catalog preferences are intentionally next release.

## Local acceptance
- `simulation-center-viewports.csv`: 18/18 checks, nine specified widths × dark/light. All 35 cards and 35 actual screenshots decoded in each check, 316 lesson links present, one expandable lesson link section exercised, no horizontal overflow, no uncaught page errors on the directory. Tested the real generated route with Chromium.
- `simulation-center-launch-tests.csv`: 35/35 independently launched existing application routes (HTTP 200; rendered body; no uncaught page errors in the initial page-render smoke). The browser used a WebGL-disabled fallback; actual screenshot evidence was rendered earlier in a WebGL-capable isolated browser. This is not a full re-audit of each app's calculations, and no claim is made about production traffic or device-specific GPU acceleration.
- Validated HTTP availability of every distinct local resource href in the directory; course hash routes were independently audited in Release 1, including gates. Tested actual clicks from homepage and Learning Hub to the Center. Search, favorites and recent use UI are not yet introduced.

## Visual evidence
- [Dark mobile hero](screenshots/center-dark-390.webp) · [Dark desktop hero](screenshots/center-dark-1440.webp)
- [Light mobile hero](screenshots/center-light-390.webp) · [Light desktop hero](screenshots/center-light-1440.webp)
- [Dark mobile cards](screenshots/center-cards-dark-390.webp) · [Dark desktop cards](screenshots/center-cards-dark-1440.webp)
- [Light mobile cards](screenshots/center-cards-light-390.webp) · [Light desktop cards](screenshots/center-cards-light-1440.webp)

## Files and deployment
New static files: `praisekoobee-github-pages/simulators/{index.html,center.css,catalog.json}`; new images under `img/simulators/` (existing Release 3 captures reused). Existing homepage, Learning Hub, and sitemap changed narrowly. New generation/test scripts and evidence under `scripts/platform-audit/` and `docs/platform-audit/`. Local candidate only; merge and production verification handled by the release coordinator.
