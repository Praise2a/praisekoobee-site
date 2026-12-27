# Plant Manager Simulator — QA review (2026-12-27)

Scope: existing unified campaign and all seven development releases, plus portable backups, finishing, department interiors, process permissives and strategic sourcing. This is a review of the fictional training simulator, not certification of actual industrial controls, metallurgy, safety systems or financial reporting.

## Acceptance checks

- Career: uninterrupted two-year engine playthrough, all seven interviews passed from Production Engineer through Director of Operations; both annual appraisals completed. Plant and corporate statements reconcile at periodic and year-end checkpoints.
- Integrated financial and operational stress: 2,922 shared shifts (5,844 individual plant shifts, 48 months) with all optional managed modes enabled; portable validation accepted the 155,435,166-byte fixture. All 588 plant and corporate monthly/campaign statement reconciliation checks were below $0.01 (maximum residual $0.00000790).
- Storage: 65-shift migration, original single-value and segmented archive compatibility, incomplete segment rejection, previous revision recovery, competing revision lease, four-year archive, fifth-year continuation and exported long history. The legacy save remains separate. A short file was restored in an independent mobile profile, with the prior campaign preserved as a separate recovery copy.
- Responsive workspace: 1,440, 820, 390 and 320 px viewport widths, all 28 opening navigation destinations, ten representative management panels and local table overflow.
- Year-end: correct year-end navigation, six report scopes, custom range CSV, annual appraisal and continuation with both mill histories intact.
- Interrupted multi-shift run: the required event pauses both mills before rendering report navigation; the first closed shift remains reportable.

## Confirmed fixes

1. Operations-plan fieldset no longer forces the entire mobile dialog to scroll sideways. Individual tables keep their own horizontal scrolling.
2. On a required decision interrupt, the pause state is established before navigation is built, so reports remain available. Report navigation is omitted while the clock is actively running.
3. When a year is closed, only available quick-navigation destinations remain. A prominent year-end summary and continuation button retain the current campaign.
4. Expensive WebGL yard rendering is gated by viewport visibility while operational and visual telemetry remains current. The visible yard refreshes when the player returns. Instrumented browser check observed 2,715 visible draw submissions, zero during the offscreen plan change, and new draws when returned to view.

## Scope and limitations

Tests use isolated browser profiles and synthetic campaigns; no player save is overwritten. Browser checks use Chromium with desktop/mobile viewport emulation and software WebGL. Real devices, hardware/driver combinations, accessibility assistive technology and very long campaigns beyond tested/import size limits still warrant independent testing. No Engineering Lab URL migration, new production lines or unrelated site changes are included.
