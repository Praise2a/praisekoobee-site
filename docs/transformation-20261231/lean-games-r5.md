# Release 5 / Phase 9 — Lean Games

The ten currently catalogued Lean Games were reviewed against the exact 13-element application-entry standard. Their existing nine full player handbooks and frozen Takt standalone guide already cover game instructions, learning objectives, worked examples, controls, metrics, limitations and transfer. No replacement guide, educational engine, duplicate workflow or fabricated export was necessary. The 13-element per-game coverage register is `lean-games-r5-coverage.csv`.

Nine existing game pages now present an accessible, native, closed-by-default **Study brief · Objectives** disclosure alongside their original Helper Guide link. This makes the business problem, purpose/objectives, required background, interactive instructions, data collection/results, interpretation/action and help/export status visible before gameplay without growing the default game workspace or changing its engine. All original app scripts, IDs, links, guide routes, player data, model visuals, scoring and storage are unchanged. The only added stylesheet is explicitly opted into by these nine pages. Takt Time's entire app directory is unchanged; its standalone seven-chapter guide and existing directory entry remain available. No new Takt styling, imports, script, markup or progress changes.

**Exports:** VSM supports Save as PNG and Print of the map; others have no dedicated game-results export. Their displayed results can be recorded manually. The existing help guides have print/PDF capability. This is communicated honestly rather than promising unsupported downloads.

All model figures in briefs are sourced from existing native games/handbooks and are illustrative, not plant data. Existing safety/qualification boundaries remain.

## Reproduction

- `python scripts/transformation/lean-games-r5.py`: both themes and nine sizes, actual game and guide launches, open/close briefs, existing links/IDs/scripts and frozen Takt preservation. On 390/1440 it exercises directory-to-app and in-game guide pop-up.
- `python scripts/transformation/lean-games-controls-r5.py`: representative native controls/results, fresh local profile; VSM map export and print action, no external send. VSM accepted-map setup and frozen Takt simulation completion use their existing test hooks, explicitly not full manual workflows.
- `python scripts/transformation/lean-games-webgl-r5.py`: actual desktop WebGL draw-call smoke checks using Chromium SwiftShader, not a performance benchmark on physical devices.
- Prior native game tests: all 12 engine scripts executed locally; exact logs retained in `lean-games-r5-engines.txt`.

All tests serve the actual repository via localhost and block external calls. No user progress or production data is touched, no actual industrial operation controlled. Production verification is performed by the release owner separately.

## Final verified results

- **180/180** game × width × theme responsive cases (ten launches and guide destinations at each of 320, 375, 390, 430, 768, 1024, 1366, 1440, 1920, dark/light): no horizontal overflow or JS errors; 162 actual brief expansions and collapses. Directory launch and handbook pop-up interactions verified at 390 and 1440 in both themes. All original links, scripts and IDs preserved; frozen Takt app unchanged.
- **10/10** representative native controls/result flows. Lean Factory Floor 340→450 shipped; One-piece Flow 4:46 and 90 s; SMED 16/16 classification and improved result; Jidoka 480-minute final comparison and start Challenge; VSM accepted current-map setup through its existing test hook, reference design and 40-day current/future results, valid PNG signature and print invocation; 5S correct decision and saved/resumed Stage 1; Funnel full 12-month year with 61 decisions; Heijunka Round 1 week result and forward/back replay; Poka-Yoke deliberate 3/4 failure/4/4 good input and native score; frozen Takt Level 1 feedback and failed/successful Level 2 with existing completion test hook. These are representative paths, not a manual playthrough of every round or randomized trajectory.
- **10/10** real WebGL application render smoke cases on software SwiftShader, desktop 1000×740, including the frozen Takt runtime and 5S workshop after choosing Beginner. Observed actual game draw calls (68–2,474 counted at first frame/sample); no JS errors. Fallback and real render tested separately, no claim of physical-device performance.
- **12/12** original engine scripts completed successfully. Actual output retained.
- Manual light/dark desktop/mobile screenshots of the Study brief were visually reviewed for heading/description contrast and clarity. Main game layout remains closed by default.

Evidence: `lean-games-r5-responsive.json`, `lean-games-r5-controls.json`, `lean-games-r5-webgl.json`, `lean-games-r5-engines.txt`, and `lean-games-r5-coverage.csv`.
