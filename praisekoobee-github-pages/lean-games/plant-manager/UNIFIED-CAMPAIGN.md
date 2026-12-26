# Unified Industrial Campaign (release 1 / 3D integration foundation)

## What changed
- A new **Unified campaign** entry opens a shared 07:00/19:00 clock. North Mill and South Mill close each shift atomically, retaining their own production, resources, orders, equipment and expenses. The corporate view and CSV aggregate both plants; per-mill financial/operations reviews remain available.
- Choose the previous 30-day save, compatible dated fiscal saves, or a fresh simulation. Legacy keys `erw.manager.v2` and `erw.fiscal.v1.*` remain untouched. The original fiscal view can still finish an in-progress shift before migration. Legacy undated shifts are mapped to sequential slots of the chosen month, not silently presented as actual dates. Unequal histories remain unequal: no synthetic production is manufactured for earlier missing shifts. Old fiscal histories from other start months stay as backups. Existing raw records, outstanding orders, stock, wear, receivable, installed projects, planned work, actions and career profile are preserved when continuing the relevant source.
- Both plants must resolve events, acknowledgement, safety exercise and due handover review before advancing. Manual deliveries, kit purchases and service are supported; automatic operating policy is explicit rather than silently imposed on an imported 30-day plan. Demand renewal retains unresolved orders and records closed-cycle orders and decisions.
- The 3D industrial yard uses the selected plant, shared clock, projected production row and actual receipt/dispatch windows. It is a first phase of the living factory, not full walkable or task-specific workforce simulation. The older view becomes a read-only legacy snapshot after migration.
- Browser saves use a separate versioned key. Parallel tabs cannot silently overwrite a newer revision. JSON export includes original and unified data; CSV exports include per-mill and consolidated shift results. Browser storage capacity varies: export unified JSON periodically. The simulated full leap year used ~4.1 million characters in tests. Multi-year storage needs a dedicated database/archive before scaling far beyond one year.

## Verification
From this directory:

```sh
node tests/campaign.test.mjs
node tests/full-year.test.mjs
```

For browser smoke testing, serve the `praisekoobee-github-pages` root using `python -m http.server 8765` and run `python lean-games/plant-manager/tests/browser-smoke.py` from that root in an environment with Playwright and Chromium. Optionally set `CHROMIUM_EXECUTABLE`, `SIMULATOR_URL`, and `SIMULATOR_SCREENSHOT`.

The test fixtures use separate local browser profiles, not a user's production saves. The rollout intentionally leaves the live main branch unchanged. Review the branch before deployment. A future release should integrate the operational lab exchange, deeper SCADA, ERP, physical people/equipment and career progression with this authoritative history. The old 30-day mode is not silently replaced before explicit migration.

## Living complex follow-up (release 2 foundation)
The new visual layer is derived deterministically from each forecast and shared shift timestamp. The interior line, yard, vehicle legs, crane, role activity, radio feed and department cards do not advance plant history themselves. Core assets retain their existing failure model. Individual coil IDs, complete maintenance parts, physical tests, true weather-dependent production costs and other deeper features remain on the development roadmap. The enhanced corporate command center retains the established navy/teal design and all original financial report scopes; its operations plan restores released-order priority, dispatch slots, express deliveries, slitting relief, power, air and cooling controls in the continuing campaign.

Run `node tests/living-yard.test.mjs` for the deterministic timeline and visual state checks. The local Playwright check `python lean-games/plant-manager/tests/living-yard-browser.py` verifies operations controls, scene resolution/cameras, the line view, actual timeline and both mills closing together. Set `CAPTURE=1` for screenshots; browser graphics performance varies on software-rendered hosts.
