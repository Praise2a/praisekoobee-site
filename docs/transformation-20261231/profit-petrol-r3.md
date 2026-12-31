# Release 3 / Phase 5 — PROFIT and PETROL applied decision guides

## Baseline, source and scope

The production pages were fetched before modification and matched their R2 repository counterparts (commit `c8d64fa`) byte-for-byte:
- PROFIT SHA-256 `c946fca98a0c478ed0f6b7bbc83dd5cc3a60628a8c8c718ce920c94c394c9828`
- PETROL SHA-256 `c1c2b72311648a7083233e4daeb78a70ec523ee2bb0f2cc752bcd1732e6611ad`

Each original `.doc` (all published method explanation, original visual elements and facts) is byte-equivalent after HTML parsing. Original context panels, resource links and every existing ID are retained. Only the two original page directories are enhanced; no app shell, saved progress, existing formula, model, certificate, student data or production gate instrument is altered. All new scenario data are explicitly illustrative, not business results or real project authorizations.

## Implementation matrix

| Requirement | One-Page Gate Case (PROFIT) | G2 Readiness Filter (PETROL) |
|---|---|---|
| Framework presentation | Original six published elements: Problem, Recommendation, Options, Financial impact, Implementation, Threats; linked visual reading-order sequence | Original six published feasibility dimensions: Process, Economic, Technical, Risk, Operational and Lifecycle; linked visual sequencing |
| Applied guide | Twelve sections: problem, timing, map, inputs, procedure, framework dimensions, math, worked example, decision, ownership, limitations and continuation | Same twelve-part structure; original method guidance and exact six groups of questions retained |
| Educational interaction | Mutually-exclusive illustrative pump retrofit/replacement vs do nothing, editable CAPEX/gross annual benefit/incremental OPEX/years/rate/current baseline loss, incremental net cash flow, payback and NPV; accessible numeric comparison and bidirectional bars | Six owner evidence-review statuses, illustrated example/preset/reset, coverage (not a score), evidence gaps and unresolved constraints; calculation of G1 ±50% and G2 ±10% example bands and deviations |
| Source fidelity | SCQDPCME eight dimensions explicitly assessed using evidence; no invented scoring rubric, no auto-recommendation/approval; financial ranking is limited to financial comparison | Source requires G1 handoff, six dimensions, evidence/owner review, savings confidence and a G2 gate go/no-go; no weighted readiness score, pass threshold, or approval |
| Limitations | Standard incremental NPV assumes flat year-end net benefits, no tax, salvage, inflation or financing; current loss contextual only, to avoid double-counting | Deterministic input bands, not proven estimates or confidence intervals. Exact deviations shown; visual clipped at ±50%. A mitigation requires review, even if documented |
| Integration | Links to original explanations, linked case studies, Pugh Matrix, companion G2 method and Strategy Planning | Links to original explanations, actual worked case, FMEA, Monte Carlo and Risk Lab, PROFIT and Strategy Planning |
| Design | R1 shared editorial tokens; common R3 styling, scoped responsive exercise CSS, accessible native labels, focus and status outputs | Same tokens/style and direct jump into interactive work; no changes to original technical palettes |

## Independent worked references

PROFIT initial example: A investment 80,000, gross 36,000 and annual incremental OPEX 6,000; B investment 120,000, gross 44,000 and incremental OPEX 4,000. Net benefits 30,000 / 40,000 per year, both five years at 8%. Independent closed-form annuity factor `(1-(1+r)^-T)/r` yields incremental NPV $39,781.30111234 / $39,708.40148312, payback 2.66666667 / 3.0 years. Do nothing incremental NPV = 0; contextual avoidable-loss estimate is 50,000/year. Zero-rate reference 70,000 / 80,000 NPV. Negative annual net benefit has no positive simple payback.

PETROL central estimate 40,000; G1 example band 20,000–60,000; G2 band 36,000–44,000. Initial bounds 34,000–46,000 correspond to −15%/+15%, outside the stated G2 planning band. Entering 36,000–44,000 gives exact ±10%, within the illustration only. Source specifies the decision remains with owner and gate committee.

## Reproduction

`python scripts/transformation/profit-petrol-r3.py` (optionally set `CHROMIUM` to a Chromium executable). The test serves the actual static website locally, blocks third-party network calls, uses the original R2 markup for preservation checks and tests both themes at 320, 375, 390, 430, 768, 1024, 1366, 1440 and 1920 widths. No production form submissions or data changes.

Final verification: **36/36** framework × viewport × theme runs; **234** representative interactive states (108 financial and 126 readiness). Default and zero discount, no-positive-net cash flow, blank horizon, large finite investment and reset checks independently matched numeric references. Readiness checks covered initial missing evidence, example owner review, exact ±10% boundaries, six reviewed dimensions, mitigated constraint still requiring gate review, invalid range, reset. All original main IDs and links preserved; every newly referenced route and anchor resolves locally. Original `.doc` subtree equivalence for each page passed. Browser observed no horizontal page or guide-content overflow and no JS page error. Light/dark desktop/mobile screenshots reviewed; numerical labels and input controls remain readable. Evidence file: `profit-petrol-r3.json`. These are local regression/acceptance results; release owner separately verifies production.
