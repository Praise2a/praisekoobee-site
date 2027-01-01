# Release 6 — Phase 13: Editorial critical-route quality review

## Scope and changes
31 existing editorial routes: homepage, About, Advisory, Framework directory and eight details, Leadership Case Study directory and three actual case details, Learning Hub, Insights library and 12 articles, plus the existing illustrative operational-readiness case. This is separate from the other agents' dashboard, Ask Praise, native applications, guide and shared navigation work.
- Initial mobile page lengths were measured at 390 × 850. Advisory and Framework directory initially exceeded approximate target lengths. Narrow-only spacing adjustments compact the two without removing, hiding or changing content, links, form fields or existing disclosure states. All other initial lengths were already approximately within their target bands.
- Root-text reflow test at 200% exposed a homepage method title link forced nowrap; wrapping added. Six additional existing reflow problems were found: long PROFIT and HIGHER SID element headings; long citation tokens in front-end loading, business case and sustainment articles; the operational-readiness phase/gate map's intrinsic grid width. Scoped word wrapping/minmax fixes preserve the full original text, figures and semantics. Existing wide tables continue to have their own horizontal scroll rather than hiding columns.
- All 18 modified editorial HTML files are exact R5 bytes after removing only stylesheet cache-version query changes. No content, article text, authored claims, dates, IDs, original URLs, form fields, interaction/scoring logic, or saved learner records changed in this scope.

## Initial mobile lengths
Measured document height includes shared header/footer; main height excludes them. Heights are content-, browser- and font-dependent; the owner's screen ranges are approximate.
| Route | Initial R5 dark total | R6 dark total | Main R6 | Approx. full screens |
|---|---:|---:|---:|---:|
| Home | 8197 | 8197 | 7061 | 9.64 |
| Learning Hub | 7493 | 7493 | 6121 | 8.82 |
| Advisory | 8017 | 7690 | 6318 | 9.05 |
| About | 5046 | 5046 | 3674 | 5.94 |
| Framework directory | 7356 | 6803 | 5431 | 8.00 |
| Leadership Case directory | 3022 | 3022 | 1650 | 3.55 |

Light Advisory 7692; light Framework directory 6805. No typography shrunk globally merely to meet a height target, no content deletion, and original progressive disclosures remain functional. Final browser matrix records both themes and main/document height.

## Validation
- `editorial-r6.py`: 31 routes × 9 widths × 2 themes (558 portrait cases), plus all 31 routes × 2 themes at 844 × 390 landscape (62). Checks one H1, theme, document horizontal overflow, JS errors, real route-specific disclosure/search/anchor controls and representative technical guide control behavior at 390/1440. Initial heights recorded before activating disclosures. No contact form submitted.
- `editorial-access-r6.py`: all 31 routes at 390 × 850 and 200% root text size, both themes; real finger tap tests for five critical disclosure routes, center-point unobscured hit tests, focus indicator measurements, Canvas2D funnel touch drag and KPI week selector touch tap (both themes).
- These are reproducible local browser checks, not an exhaustive WCAG audit, assistive-technology certification or physical device assurance. Browser root text scaling is not identical to arbitrary OS font magnification; figures and data table containers maintain their intentional internal scrolling. Shared navigation itself was not modified here.

All **31/31 live production HTML baseline SHA-256 hashes** match R5 `d5da4f8` (see `editorial-live-baseline-r6.txt`).
Final access suite **76/76 passed**: 62 enlarged-root-text reflow, 10 actual targeted touch/focus tests (solid 2–3 px focus outlines), two Canvas2D funnel touch drags and two KPI chart week-selector taps. Evidence in `editorial-access-r6.csv`.

Final editorial browser matrix **620/620 passed** (558 portrait and 62 landscape), no JS page errors or document horizontal overflow in the initial or interacted states. Exact final initial 390 × 850 full-height/main-height measurements (dark/light), including the shared footer/header, are in the CSV: Home 8197/8199 (7061/7061), Hub 7521/7533 (6121/6159), Advisory 7690/7692 (6318/6318), About 5046/5076 (3674/3674), Framework directory 6803/6833 (5431/5431), Case directory 3050/3024 (1650/1650). Minor footer/theme/font rendering differences explain the variation from the spot-check initial table above. Approximate ranges achieved without content removal. Manual 390px light screenshots of compact Advisory and Framework directory cards reviewed for legibility. The floating Ask Praise launcher can cover a card's lower-right text at arbitrary scroll positions; scrolling reveals it, and tested independent controls remained hit-testable. This is shared/Ask Praise behavior outside the editorial CSS scope and was reported to the parent for separate handling.
