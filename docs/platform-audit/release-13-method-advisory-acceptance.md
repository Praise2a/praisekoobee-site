# Release 13 — The Koobee Method, Advisory and leadership case studies

## Changes and preservation

This additive release uses existing source material rather than rewriting intellectual property, professional claims, or providing new consulting promises. It enhances 14 original pages: the Method directory, all eight original framework details, Advisory, the case study directory and all three original case studies.

- Framework detail pages retain their complete original methodology, definitions, mathematical material, cited sources, diagrams, prior names, examples, cautions, navigation and related resources. They add compact source-grounded context, decision/accountability/evidence summaries, direct navigation to original elements and sections, and complementary existing learning resources, templates, simulations and cases.
- The existing overview still distinguishes the four **Core Operating Systems** from the four **Supporting Frameworks**. Its new links connect the Method to Advisory, leadership evidence and the Industrial Simulation Center without adding or renaming any framework.
- Advisory retains the existing three service areas, approaches, potential benefits/deliverables and contact form. It adds specific evidence to examine, potential performance indicators, contextual case and method links, and a practical engagement sequence derived from current advisory principles. All contact actions lead to the original form; no messages were sent and no promise of financial improvement, cost, certification or timeline was introduced.
- Case study pages retain every existing first-person passage, technical example and qualification. Their concise summaries distinguish industrial context, business challenge, approach, reported evidence/limits and leadership lesson. The $20M+ figure remains Finance-reported and aggregate across the portfolio. The 32.4% and 13.5% to 93.5% changeover result is explicitly earlier than leadership of the five-person team and held for 12 months. The KPI case's example figures remain illustrative, not individual mill data.
- Existing educational tools are specifically described as related or complementary rather than as implementations, validation, or additional evidence of the original frameworks. No app code, learning progress, site header, theme, calculation or certificate changed.

## Requirement audit

`release-13-framework-audit.json` contains a source-grounded audit of all eight frameworks: business problem, purpose, industrial context, original elements, diagrams, implementation, responsibilities, measures/evidence, example, failure modes, contextual templates, articles, leadership cases, lessons, simulations and limitations.

All eight original names/methodologies and group membership are retained. Existing G-Framework and POST AT LAB interactive visuals, the DIFT quadrant, and existing HIGHER-SID element navigation remain intact. New linked diagrams/element strips simply point to the original published descriptions in the original order where the source defines an order. These are navigational aids, not redesigned methodologies or calculators.

The framework source has explicit synthetic-worked-example and unvalidated-commitment-ladder cautions, preserved here. Where an official standalone framework-specific worksheet, real client validation, independent certification or dedicated framework simulator is absent from the source, no claim of one is made. Generic related templates or practice applications are labeled as complementary.

## Functional evidence

- `release13-preservation.csv`: all 14 pages pass comparison to released baseline `720820b`. Original main-body text (including technical formulas, caveats and numerical claims), **248** original link destinations, titles, existing IDs, original diagram canvas markup and script source sequences all exactly preserved once this release's additive content is excluded. **148** new local actions resolve to existing file paths and exact fragment anchors. No duplicate IDs on touched pages.
- `release13-destinations.csv`: 42 unique new local destination paths tested via actual isolated HTTP 200 with non-empty bodies.
- `release13-viewports.csv`: **252/252** route×viewport×theme checks at 320, 375, 390, 430, 768, 1024, 1366, 1440 and 1920 px in dark and light themes. One H1 per page; zero horizontal document overflow, including expanded new summaries and service disclosures; native keyboard controls exercise exact original-element deep links and existing Advisory contact anchor (without form submission); no uncaught page errors.
- Actual browser confirmed ArrowRight changes the existing G-Framework and POST AT LAB canvas images, original HIGHER-SID element link works, and a new contextual resource opens the actual Lean Sensei Theory of Constraints free simulator at its existing hash route.
- Initial asynchronous URL check was corrected to await actual hash navigation; the complete final suite reran successfully after that fix and the mobile visual refinement.
- Existing external references were preserved, not independently researched anew. The browser checks cover isolated source and the new local destinations; public deployment must still be verified by the release integrator. Focused keyboard/viewport checks are not independent WCAG or methodology certification.

## Files and representative screenshots

Production: `frameworks/index.html`, eight `frameworks/*/index.html` pages, `advisory/index.html`, four `leadership-case-studies/*/index.html` / index pages, and scoped `method-practice.css`.

Tests: `scripts/platform-audit/release13_preservation.py`, `scripts/platform-audit/release13_browser.py`.

Compact browser evidence in `screenshots/r13-*.webp`: framework gate and element guides, Advisory engagement sequence, and portfolio case summary, across representative desktop/mobile and dark/light views.

Deployment: isolated tested candidate; no live publication by this work package. Intended existing public routes: https://praisekoobee.com/frameworks/, https://praisekoobee.com/advisory/, https://praisekoobee.com/leadership-case-studies/.
