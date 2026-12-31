# Release 7 — role-based Learning Hub pathways

## Scope and implementation

- Reworked only the existing Learning Hub `#pathways` section. Preserved **“Find it, learn it, practise it.”**, the shared search/navigation, all other Hub sections, 26 existing pathway destinations, free access, original course progression, and existing application storage.
- Expanded the five existing audiences (Beginners, Continuous improvement practitioners, Engineers, Operations managers, Senior leaders) into distinct pathways. Each contains a concrete objective, recommended starting point, optional sequence, context for each action, practical exercise and next step.
- Added six focused variants: quality engineers; maintenance and reliability practitioners; manufacturing supervisors; industrial engineering students; Six Sigma professionals; instructors and corporate trainers. These have different decisions and practice outputs rather than additional copies of the broad pathways.
- 11 role routes and 57 suggested steps across the existing Lean Sensei, Six Sigma Sensei, Industrial Simulation Center, individual labs, Lean Games, templates, frameworks, articles, assessments and guides. Selected lesson links use real Level 1 Lean Sensei hash routes from the baseline curriculum audit or existing Six Sigma lesson routes. Explicitly describe existing lesson access rules and avoid implying mandatory new prerequisites.
- The recommended exercise is a reflection/learning suggestion, not a new simulated scenario, certification criterion or scored assignment. Do not imply that a real learner has completed a pathway.
- Responsive, theme-consistent cards: a compact role selector, visible objectives and recommended start, keyboard-accessible disclosure for each sequence, related resource links, exercise and suggested next step. All links remain static and usable without JavaScript.

## Read-only progress
`learning-hub/pathways.js` recognizes only linked, known lesson IDs and version-1 schemas in explicitly allowlisted existing Lean Sensei progress stores and the present Six Sigma visible completion store `pk-ssl-v1`. Only finite positive lesson timestamps count, and duplicate links do not inflate the count. It does not read the old Six Sigma record for eligibility, infer project completion, generate a certificate, initialize absent storage, modify any storage, or add a parallel progress key. If storage is absent or malformed, no indicator is presented; this is not a failed course. The summary labels recorded lesson marks separately from a pathway score.

## Rebuild and files
- `scripts/platform-audit/build_pathways.py`: deterministic generation from curated pathway text, exact source routes and existing curriculum audit CSVs. Checks every original pathway destination is preserved and verifies the target file/Lean lesson ID.
- `praisekoobee-github-pages/learning-hub/index.html`: only the existing pathways section plus scoped CSS/script links.
- `praisekoobee-github-pages/learning-hub/pathways.css`, `pathways.js`: section-only styling and read-only marks.
- `scripts/platform-audit/pathways_browser.py`: actual isolated browser checks, including responsive widths/themes, disclosure keyboard navigation, selected destinations and synthetic saved course marks. No real student data involved.

## Acceptance evidence
- [18/18 width and theme checks](pathways-viewports.csv), all nine specified viewport widths × dark/light. 11 cards, 57 sequence steps; no horizontal overflow with disclosures opened and closed; no uncaught page errors. Test verifies unchanged main headline and keyboard toggling of a disclosure.
- [78 distinct resource destinations](pathways-routes.csv) returned HTTP 200. All 11 role anchors resolved; 11 actual representative browser launch clicks exercised (one per role), including course landing, actual lesson route/automatic Learn tab, Engineering Labs, Plant Manager, ReliabilityWorks, and guide.
- Tested saved-progress compatibility with synthetic guest Lean Sensei records (positive known mark and explicitly unmarked), current Six Sigma records and legacy store, unrelated key, absent records, malformed JSON, and incompatible store version. Valid marks displayed accurately; actual raw storage and unrelated keys unchanged.
- Visual inspection: [mobile dark overview](screenshots/pathways-overview-390.webp), [desktop dark overview](screenshots/pathways-overview-1440.webp), [mobile light expanded](screenshots/pathways-expanded-390.webp), [desktop light expanded](screenshots/pathways-expanded-1440.webp).
- All links are source-backed; this is not a new exercise engine or a claim that each underlying course or simulation has been comprehensively re-audited. No curriculum, engine or assessment files changed. Production deployment and live verification remain with the release coordinator.
