# Transformation Release 2 — Phase 4: Advisory

## Source and preservation

Live Advisory page retrieved before implementation and compared to Release 1 repository file at commit `80bb511`. Both matched SHA-256 `306cd9fc5a54cf6a8e6e8e917dba97cf3fc8237d35094ead0ced2a67c546e10c`. Existing three services, evidence, case-study claims, capability details, links and anchors were preserved. Only the Advisory page markup and its opt-in editorial CSS were changed for this phase; the contact form is separately owned by the contact integration. No simulator, saved progress, application data, external contact submission or third-party service was touched.

| Requirement | Implementation |
|---|---|
| Positioning and sequence | Advisory positioning → selectable business challenges → three services → verified leadership evidence → engagement process → six working commitments → contact. |
| Six selectable challenges | Native exclusive details disclosures identify an applicable service or work area; contain diagnosis/investigation, original method/framework, evidence required, potential deliverables, related leadership evidence and a preselected contact action. |
| Services | Three original services; business problem and expected outcome visible, expandable original capabilities/approach/deliverables/evidence/indicators, existing examples and contact action. |
| Evidence | Existing 8 mills, $20M+ and 93.5% evidence retained in original context; related case links explicitly not guarantees of equivalent results. |
| Engagement | Four connected stages: Understand the challenge; Establish the baseline; Implement and verify; Transfer ownership. Each lists written outputs aligned with existing advisory commitments. |
| Editorial theme | R1 palette, typography, gold emphasis, ivory/charcoal surfaces, responsive cards and native keyboard-accessible details controls. Light hero headings measured for contrast. |
| Compact mobile reading | At 390 × 850: main 8,998 → 6,645 px (10.59 → 7.82 screens; 26.2% reduction). Total including unchanged shared navigation and footer: 10,372 → 8,019 px (12.20 → 9.43 screens; 22.7% reduction). Main meets 7–9-screen target. User can still expand full capabilities and challenge evidence; those open states naturally add height. |

## Verification

Reproduce with `python scripts/transformation/advisory-r2.py`; set `CHROMIUM` to a local Chromium executable if necessary. Browser serves static pages from a temporary localhost server, blocks external network and never submits the contact form. A baseline source from R1 is used to verify preservation of all main-page anchors and link destinations, including fragments. Manual screenshot inspection: desktop and mobile light/dark, including opened challenge content. This is browser verification of actual implementation, not a claim of future advisory results or production deployment. Production deployment verification is managed separately by the release owner.

**Final localized test run:** 18/18 width/theme combinations (320, 375, 390, 430, 768, 1024, 1366, 1440, 1920; both light and dark); 108/108 actual challenge disclosures; 54/54 service disclosures; 24 actual challenge-to-contact clicks with correct area preselection (six at 390 and 1440 in both themes). No horizontal overflow in any closed or expanded state checked; no JavaScript page errors. All existing main-page links/IDs preserved; every local destination and linked fragment exists. Intro heading minimum contrast 6.09:1 light and 9.27:1 dark. Raw browser measurements are in `advisory-r2.json`. Shared contact form submission tests are recorded separately.
