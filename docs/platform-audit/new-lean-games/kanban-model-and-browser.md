# Kanban Supermarket & Pull System Challenge — development and acceptance
**Target**: `/lean-games/kanban-supermarket/` · `help.html` · `thumb.jpg` (actual 840 × 525 WebGL scene capture).
No existing site, training, or game engine files modified by this standalone build.

## Scope
Four independent deterministic missions (24/30/32/40 simulated hours) on a two-SKU pump-housing factory. Both production and withdrawal Kanban loops, explicit signal / queue / WIP / finished inbound / supermarket / line-delivery / line-stock stages, finite-horizon immediate demand, matched four-hour forecast push / controlled withdrawal counterfactual. Configurable container size, nominal safety recommendation, card counts, milk-run interval and capacity, paid shorter lead lane, paid extra circuit and expedite. Physical stock, customer orders, withdrawal cards and pull production cards reconcile every hour. Operating-cost score and transparent cost component comparison. Actual WebGL factory cutaway with receiving, machining plant, supermarket racks, line-side racks, tugger, forklift, customer dock, PPE operators and animated material movement; orbit presets, full-fit mobile, expanded return and 2D live view. Full eight-section printable, themed Helper Guide covering controls, worked example, all four missions, interpretation, application, boundaries and troubleshooting. Safe namespaced browser best scores only, no personal data, no changes to course progress.
Theme: warm gold/charcoal and site light palette; local font and existing Three vendor dependency.

## Exact release test evidence
- `node tests/engine.test.mjs`: PASS 2,304 configurations / 72,576 hourly checks (both modes; four missions; 4 container sizes; 3 intervals; 3 production-card patterns; 2 withdrawal patterns; 2 capacities; standard/premium suppliers). Invariants, all four target-attainable reference runs, deterministic replay, emergency limits, real costs and no phantom stock.
- `tests/browser.py`: PASS 10 native viewport × theme workflows at 320, 390, 768, 1009, 1440 widths, 2D fallback, native planning/step/finish/compare, actual lesson-independent storage, readable 8-chapter guide popup and print control. All four achievable mission native playthroughs; emergency comparator disclosure. PASS actual SwiftShader WebGL desktop and 390-phone rendering, all camera presets, 2D view toggle, expanded return. No uncaught page errors or horizontal overflow.
- Thumb generated directly from running game; 840 × 525. Verified overview fits narrow screen with scaled camera and focus presets.
- Existing application state not touched. No real learner data involved. Software-rendered WebGL tested, not physical device GPU.

## Deterministic worked reference
Mission 01: capacity 6, production A6/B5, withdrawal A4/B3, interval 2, four per circuit, premium disabled, no emergency actions. Pull 298 ordered, 296 served, 2 missed, 99.3288% service, 62.04 mean stock, 58 physical ending, 246 made, $222.01 cost. Matched push 298 ordered, 290 served, 8 missed, 97.3154%, 49.79 mean stock, 46 physical ending, 228 made, $243.55 cost; 18 pipeline containers vs 8. Both service/stock tradeoffs explained in guide; no guarantee one policy always outperforms the other. Alternative does not repeat played emergency actions; compare warns when these differ.

## Catalog
Game title: Kanban Supermarket & Pull System Challenge
Description: Operate a pump-housing factory supermarket, size production and withdrawal loops, respond to demand changes and supplier delay, and compare pull with forecast push on service, inventory and cost.
Difficulty: Suggested Introductory to Advanced. Audience: manufacturing trainees, engineers, team leads and instructors. Topics: Kanban, Pull, supermarket, replenishment, materials logistics, operational performance, inventory. Prerequisite: basic production and demand terminology; no gate. Duration unknown (24–40 simulated hours are not learning time). Learning outcomes: size two Kanban loops with units and safety allowance; evaluate route and upstream capacity; distinguish physical stock, authorized pipeline and missed demand; compare matched push/pull and emergency decisions.
Files: index.html, app.mjs, engine.mjs, scene.mjs, game.css, help.html, help.css, thumb.jpg, tests/engine.test.mjs, tests/browser.py.
