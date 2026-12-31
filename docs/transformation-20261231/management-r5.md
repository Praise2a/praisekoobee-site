# Release 5 / Phase 9 – management simulators
**Reviewed:** Plant Manager Simulator and ReliabilityWorks. Production entry and Help pages matched the Release 4 repository baseline `7c454560e8e90b01aae1e754f8ae29036c6ce229` exactly.

## Scope and preservation
This is a handbook/discoverability enhancement, not a simulation rebuild. Plant Manager had ten complete Help chapters and entry points from the opening, initial campaign setup and active unified campaign. ReliabilityWorks already had a shared native and standalone guide, 38 screen cards, five practical workflows, six navigation groups and seven operating/reference chapters.

Clear, concise 13-element practice briefs explicitly connect learning goals to the native workspaces and real simulator-generated evidence. The existing chapters, instructions, links, model boundaries and export directions remain intact. Both independent guide pages now respond to the existing site `pk-theme` preference and offer a light/dark toggle. No simulation storage is created by opening either standalone guide.

- Plant Manager: 170 tracked baseline files; only `help.html` changed. All ten original chapters compare as exact serialized HTML. Native application, campaign, archive, clock, engine, 3D and audio untouched.
- ReliabilityWorks: 182 baseline files; `help.html` and `help-guide.mjs` augmented. The existing renderer is byte-identical after removing the new brief and its jump button. Three additional existing files change *only* the cache-busting module references (`index.html`, `app.mjs`, `management-ui.mjs`), verified exact-byte substitution. The new common stylesheet applies only to independent management guide pages. All other original campaign, audio, 3D, safety, analytics, reporting, data and classroom files remain byte-identical. No classroom configuration, payment, external hosting or authentication change.
- No actual user campaign accessed. Browser tests created isolated guest fixtures, and blocked external requests. Plant Manager's existing operating workspace palette was not redesigned or dynamically themed; its existing saved site preference is applied to the separate readable guide. ReliabilityWorks native theme toggle was preserved.

## Thirteen teaching requirements

| Requirement | Plant Manager | ReliabilityWorks |
|---|---|---|
| Title | Native simulator title and unified campaign | Native ReliabilityWorks/Northline title |
| Business problem | Safe, productive ERW operations, demand, quality and cost | Reliability, maintenance, production, safety and cost |
| Why study | Trade-off decisions and consequences across plants | Reliability diagnosis, maintenance and performance |
| Objectives | Complete shared shift, analyze actuals, justify improvement | Identify condition, plan simulated intervention, interpret outcomes |
| Required background | No formal prerequisite; OEE, Lean and finance helpful | No formal prerequisite; maintenance and safety basics |
| Instructions | Fresh practice only when appropriate, resolve both readiness checks, run one shift | Guided day/open simulator, preserve current campaign, use proper maintenance workflow |
| Data procedure | Record baseline and use actual modeled shift, scope and period | Asset tag, readings, time period, comparable modeled conditions |
| Workspace | Shift control, operations, facility, finance, engineering and reports | Overview, diagnosis, CMMS, planning, reliability, reports |
| Results | Native shift history, production, safety, cost and finance actuals | Native condition, failures, availability, OEE, costs and reports |
| Interpretation | Production vs actual dispatch, profits vs receipts, safety exposure | Recorded versus modeled inputs, comparable scope, permission limitations |
| Recommended action | Investigate observed loss; compare next shift | Investigate cause, authorize simulated response, review subsequent actual outcome |
| Help | Ten preserved chapters, Help link without advancing clock | Shared native 38-screen guide, six modes, five workflows, search/filter/navigation |
| Exports | Native selected period and corporate reports, meeting CSV, portable JSON/JSON.GZ, handbook Print/PDF | Native six report formats, separate campaign backup, handbook Print/PDF |

## Verification and limits
Guide regression: 36 responsive standalone cases (two guides × nine widths × both themes), all passed. Each Plant Manager case sampled 373 visible main text runs; each ReliabilityWorks case expanded all 38 screen cards and sampled 1,175 runs. Total 27,864 sampled contrast checks, minimum ratio 5.54, no page exceptions or horizontal document overflow. Each guide had all 13 practice-brief labels, actual theme toggle, and no created campaign. Existing help chapters and live directory operations exercised.

Native result regression: four browser sessions, desktop/light 1440 and phone/dark 390 for each simulator. Plant Manager's real setup and live campaign Help links open the guide without changing archived campaign state or advancing the shared clock; native run closes a shift in both mills and actual meeting tonnage matches actual history and downloaded CSV data. ReliabilityWorks native Help search and direct workspace button preserve clock and local campaign, native Advance generates a recorded hour and native report center exports PDF, DOCX, XLSX, PPTX, CSV, PNG in each theme. Fourteen actual native downloads verified; the prior Release 4/earlier exhaustive report acceptance remains unchanged.

Reproducible: `python scripts/transformation/management-r5.py`, optionally split using `MANAGEMENT_TEST_MODE=guide` or `native` and `MANAGEMENT_TEST_OUTPUT`. Results are saved as JSON. Browser tests use flat/fallback rendering, not a fresh full WebGL/audio rendering certification; unchanged 3D/audio assets and engine code are independently verified against baseline. All calculations, permits, finance, and maintenance evidence remain fictional instructional model outputs, not certified real equipment limits or authorizations. The native online classroom remains unconfigured and untouched.

Independent handbook print regression: four actual browser-generated PDFs (both guides, both themes), each parsed to confirm learning objectives, business problem and export guidance. Plant Manager guide printed 13 pages; ReliabilityWorks handbook printed 40 pages. See `management-print-r5.json`; reproduce with `python scripts/transformation/management-print-r5.py`.
