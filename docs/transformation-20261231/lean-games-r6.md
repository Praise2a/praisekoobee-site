# Release 6 / Phase 13 — Lean Games responsiveness

## Verified issues and corrections against R5 (d5da4f8)

| Game | Reproduced issue | Focused correction |
|---|---|---|
| Value Stream Map | At 320×700, full-map camera toolbar was 178px high and overlapped the map's own toolbar by about 130px; Plant/Map buttons could not receive the pointer. The WebGL-unavailable notice also obscured the map. | At <=1100px full-map mode uses normal flow for the Steps toolbar and map dock. Plant-only camera controls return when Plant/Split is selected; the fallback notice is hidden only while the non-3D map is full width. Touch target minimum 40px for full-map dock controls. The 900px SVG remains intentionally pannable inside its own map container. |
| 5S | Native Sort completion review at 320px produced page scrollWidth 340px; Sustain progress button extended right to x340. | Constrained stage grid tracks with minmax(0,1fr); compact touch targets, full stage names, a three-column wrap on <=360px. No scoring or stage state changes. |
| Run the Funnel | At completed-year results the returning legend overflowed the page: scrollWidth 460/495/515px at 320/390/430px. Its 300px min-width and translated absolute anchor were the source. | Replaced narrow-screen legend positioning with bounded left/right insets, no transform and flexible width/wrap. No results/finance models changed. |
| Heijunka | At 320px the left decision sheet stayed visible after its native toggle closed it: the desktop .hj-left flex rule overrode the generic mobile hidden state. | Explicit narrow-screen rule hides unopened sheet and restores flex only when opened, respecting the native full-view panel-hide state. |

The baseline file comparison covers all 104 previously tracked files of the ten Game directories. Only four local CSS files and four CSS cache-version strings changed; original scripts, engines, 3D assets, scores, storage, links, guides and other markup are byte-identical. The frozen Takt app is unchanged in its entirety. No shared chat asset is touched by this work. Global floating Ask Praise collision handling is independently owned by the global design update.

## Test scope and limitations

- Actual native game workspace, representative results and panels exercised at 320×700, 390×844, 430×932, 768×1024, mobile landscape 844×390, 1024×768 and 1440×900, in both supported themes. In fallback mode, compare result charts, mobile sheets/touch restore, map/plant toggles, 5S review expanded/Escape, Heijunka comparison dialog/Escape, Poka-Yoke native fullscreen toggle, and frozen Takt help result/dialog.
- 140/140 standalone guide snapshots at all seven viewport/orientation combinations and both themes. Guide resources are unchanged.
- Twenty actual WebGL software-rendered touch cases (all ten games at 390×844/844×390; Takt only existing help dialog). Native hide/restore for LF, OF, SMED, Jidoka, 5S, Funnel, Heijunka, map/return for VSM, and Poka fullscreen entry/exit; actual game draw calls recorded, no JS errors or page horizontal overflow. This is a SwiftShader desktop emulation smoke test, not a physical-device performance claim.
- Native result states are assembled using real controls; VSM accepted-map setup and frozen Takt finish use their pre-existing test hooks. No external submit, real plant operations or learner data are involved.
- Internal map scroll is a deliberate readable-data affordance: browser report preserves these diagnostics rather than forcing its wide technical diagram to illegible size. Browser assertions compare page width, clipped visible buttons, actual panel/modal transitions and return controls.

Reproduction:
`python scripts/transformation/lean-games-responsive-r6.py`;
`python scripts/transformation/lean-games-expanded-webgl-r6.py`;
`python scripts/transformation/lean-guides-responsive-r6.py`.
Optional `CHROMIUM` points to installed browser; `LEAN_RESPONSIVE_GAMES`, `LEAN_RESPONSIVE_THEMES`, `LEAN_RESPONSIVE_OUTPUT` allow focused reruns. R5 native engine and broad interaction suites already passed; no engine files changed in R6.

## Final acceptance

**354/354** actual native result/control/modal snapshots (all ten games, seven sizes, both themes) completed without page-level horizontal overflow, clipped visible text buttons, oversized visible controls or JavaScript errors in the checked states. A further **140/140** guide layouts and **20/20** real WebGL touch expansion/return cases passed. This is **514** observations altogether. Full map and other intentionally scrolling chart/table containers remain independently scrollable; canvas stage clipping is intentional. Audit/test raw evidence: `lean-games-r6-responsive.json`, `lean-games-r6-webgl.json`, `lean-games-r6-guides.json`, and `lean-games-r6-preservation.json`. Exact source comparison: 104 baseline files, 96 unchanged, four CSS edits and four cache-version-only HTML edits. Takt nine tracked files unchanged. Production verification is by the release owner.
