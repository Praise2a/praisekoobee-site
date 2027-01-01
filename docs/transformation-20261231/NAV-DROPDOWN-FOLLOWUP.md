# Post-release dropdown correction — 2027-01-01 UTC
User screenshots revealed menu text breaking into narrow, letter-by-letter columns on desktop, in the Simulators and Koobee Method dropdowns. The earlier acceptance checked outer bounds but not inner column geometry. Legacy ID selectors overrode the new grouped panel display and width. The nested three-column content occupied just one cell in the old two-column grid.
- Scoped correction: editorial enhanced grouping only; full-width grouped panel, actual group columns use 100% available space, Insights retains its narrower two-column panel. No changes to navigation destinations, mobile structure or app files.
- Browser regression: 336 actual opening/closing checks (6 routes × 7 widths × 2 themes × 4 grouped menus) passed. Desktop asserts block panel display, inner grid at least 92% panel width, every group column ≥185 CSS px, each title/description width ≥130px and in-viewport panel. Compact menu verified separately. Screenshots visually verified at 1440px light.
- Test: scripts/transformation/navigation-dropdown-followup.py.

## Live deployment
[PR #329](https://github.com/Praise2a/praisekoobee-site/pull/329), merged commit `89f7ba6ce9e543835577cfabb6e6f98e30c1750b`; Deploy Pages run 53066013473 completed successfully. Real production browser: all four grouped menus at 390/1440 light/dark (16/16) passed actual open/close and desktop inner column geometry. Both reported dropdowns were visually checked on the live site.
