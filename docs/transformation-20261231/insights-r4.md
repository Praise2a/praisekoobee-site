# Release 4 — Phase 11: Insights & Knowledge Library

## Scope
- Reviewed live production and repository source at R3 commit `84df7e9`. All 13 original routes (directory and 12 articles) match exact SHA-256 of the R3 repository, as recorded in `insights-live-baseline-r4.txt`.
- Modernized the original /learning-hub/articles/ directory without changing its URL or any article route. Searchable topic classification covers the eight requested categories, using existing content only. All original article titles, descriptions, dates, estimated reading times, original classifications and author attribution retained. New directory title/description and existing canonical URL are consistent.
- 12 articles, 3 existing professional leadership accounts and 12 related existing learning resources (including one explicitly illustrative operational-readiness worked example); 27 distinct entries. The illustrative case is separate from the professional-case-study category and not represented as an employer, client or plant result. Existing articles can be relevant to more than one category. Dates are not inferred for case studies/frameworks/simulators.
- Category navigation and case-insensitive keyword search combine across article titles, topic labels, descriptions and existing article headings (not a full-text article search). Shareable URLs use ?category=topic-slug&q=search; unknown category safely falls back to all topics. Browser back/forward restores state; clear resets both. Without JavaScript, all existing entries remain visible.
- Every article now has related-topic links, an accessible linked on-page contents section, and contextual links to existing frameworks, practice applications and related articles. Existing article metadata, existing reference links, visuals, figures, equations, downloads and full content preserved. Independently confirmed exact 12/12 original article body bytes are identical after stripping only the added TOC, related section and new heading IDs.
- No original case studies, game/lab logic, progress, courses, certificates, or assessment content was modified. The new library is navigational, not a new learning app.

## Coverage by category
| Category slug | Original articles | Related/professional entries | Total |
|---|---:|---:|---:|
| executive-leadership | 6 | 5 | 11 |
| strategy-execution | 7 | 4 | 11 |
| operational-excellence | 10 | 5 | 15 |
| lean-manufacturing | 4 | 4 | 8 |
| quality-engineering | 0 | 4 | 4 |
| reliability-engineering | 1 | 5 | 6 |
| performance-management | 4 | 5 | 9 |
| professional-case-studies | 0 | 3 | 3 |

Quality engineering has **no dedicated original article**; explicitly labeled related frameworks and engineering labs appear instead. Reliability's original OEE article is relevant, not a dedicated reliability textbook/paper. Professional case studies are actual published leadership accounts, not articles; no actual result is inferred from the separate operational-readiness exercise. The counts overlap across categories, and no duplicate cards appear in All topics.

## Test and maintenance
- `scripts/transformation/insights-r4.py` covers 13 routes × nine widths × light/dark, directory keyword search and all category filters, direct category URLs, shared search URLs, no-match and clear, keyboard access to article contents, local link navigation and original content preservation.
- Existing external reference availability is not asserted. Original paragraphs, headings, dates, links and IDs remain unchanged, except for adding new heading IDs to previously unanchored headings. The original article-source generators were not touched; if regenerating articles in future, preserve the R4 inserted components and heading anchors rather than overwriting them.

Final browser run: **234/234 passed**, 178 distinct newly added main links checked through all local destinations and anchors, all eight direct topic URLs opened. No JavaScript page errors or document horizontal overflow. Existing optional remote web fonts were blocked for deterministic local testing; original local Inter remains available. Contrast checking is limited to newly authored directory/TOC/tags/related sections, not complete screen-reader or historical article accessibility certification.
