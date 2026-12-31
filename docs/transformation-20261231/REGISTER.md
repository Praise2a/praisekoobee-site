# Transformation: 16 phases, seven releases

Scope authorized by the owner on 31 December 2026. This is a presentation, discovery and integration program, not new application development. Existing educational content, professional evidence, methodology, game/lab engines, assets, URLs, browser-local learning records, certificates, campaigns and guides are preservation requirements. The owner's earlier freeze on Takt Time Challenge remains in force. No independent Minitab, accreditation, standards, classroom hosting, or real-world qualification claims are made without evidence. Existing Ask Praise remains general-purpose (not restricted to the website), with verified internal links on explicit site-resource questions.

## Baseline evidence

Baseline production commit: `9fd5cfe` (latest existing gate label and responsive dual-funnel changes). [Baseline source inventory](baseline-tree.txt): 1,671 tracked public website files and 369 HTML routes (including redirects/legacy pages), [all routes](baseline-routes.json), [35-app catalog snapshot](baseline-catalog.json): 2 management, 11 engineering, 10 Lean games and 12 course simulators. Nine representative live entry pages matched the exact baseline HTML bytes: home, About, Advisory, Method, Learning Hub, Simulation Center, leadership cases, My Learning and Ask Praise. Prior release tests and source history are available under `docs/platform-audit/`; a historical passing result is not a new test.

## Requirement register

Mark each phase verified only after its release's new tests and production checks have passed. Record incomplete/unsupported items and reasons explicitly. Proposed scores and performance targets are not achieved scores until measured.

| Release | Phase | Requirements to verify | Status |
|---|---|---|---|
| 1 | 1 — Design system | Existing ivory/charcoal/gold/teal identity, serif + sans hierarchy, typography/spacing/readability, accessible contrast, reusable executive/framework/learning/application/resource card styles, preserve math and app controls. | Tested; deployment pending |
| 1 | 2 — Homepage | Hero headline/portrait, two primary actions, compact qualified evidence, three equal pathways, three case studies, interactive six-gate dual funnel, eight frameworks, four actual application previews, About/profile/contact, preserve existing anchors, no deleted technical content, target 9–12 initial mobile screens. | Tested; deployment pending |
| 1 | 3 — Navigation | Consistent desktop/phone header, grouped method by purpose, Learning Hub Learn/Apply/Reference, Simulators Management/Engineering/Interactive, Insights; My Learning/search/contact/theme; no duplicated categories, accessible keyboard and compact layout. | Tested; deployment pending |
| 2 | 4 — Advisory | Six existing challenge selections with diagnosis, framework, evidence, outputs, case and inquiry; three services with capabilities, outcomes and examples, connected four-stage process, commercial clarity. | Pending |
| 2 | 6 — Leadership cases | Three existing evidence portfolios with clear responsibility, constraints, diagnosis, implementation, results, sustainment, lessons and frameworks; visual evidence only from supported data; real versus illustrative distinction. | Pending |
| 2 | 10 — About | Executive summary, portrait, philosophy, experience, achievements, expertise/methods, cases, qualifications, existing executive profile download/LinkedIn/contact. Clean portrait, mobile 6–7 screens target. | Pending |
| 2/7 | 15 — Contact | Concise existing form: name/email/optional organization/interest/challenge; nine inquiry categories; origin preselection; direct email; no unsolicited external test messages. Test authorized delivery workflow or state limitation. | Pending |
| 3 | 5 — Koobee Method | Eight cards indicate problem, use, decision and output; each page consistent with inputs, methodology, maths, examples, limits, resources/advisory; framework-specific valid interactive visualizations using original source calculations and methodology. | Pending |
| 4 | 7 — Learning Hub | Nine professional pathways and existing role pathways, continue learning, course objectives, lesson counts, levels, prerequisites, progress, start/resume, durations only when supported; resources and initial mobile 7–9 screens. | Pending |
| 4 | 11 — Insights & library | Searchable categories across existing articles; title, topic, author, dates only when source supports them, reading time estimate, contents for long articles, related frameworks/applications/articles. | Pending |
| 5 | 8 — Simulation Center | All 35 catalog entries; category-first/featured/recent, filters by discipline/difficulty/role/business problem, actual screenshots, compact details, favorites and saved campaign resumption, all launch and guide URLs; initial mobile 6–9 screens target. | Pending |
| 5 | 9 — Application experience | All 35 application entry/guide paths: objectives, background, instructions, data/study, results/interpretation/action, exports where supported; preserve existing technical scopes, behavior, controls, model correctness and help guides. No edits to frozen Takt runtime; standalone guide only. | Pending |
| 6 | 12 — My Learning and Ask Praise | Existing browser-local progress, courses, simulations, favorites, recents, next activities, support content links with actual AI tests; no false cloud claims; minimize obstruction inside simulations and mobile. | Pending |
| 6 | 13 — Mobile/tablet | Nine required widths, page-length targets, touch, images, disclosures, tables and charts, landscape and full-screen where supported, no overlap or clipped labels, no horizontal overflow. | Pending |
| 7 | 14 — SEO, accessibility, performance | Unique titles, metadata, canonical, structured data, image alternatives, breadcrumbs, sitemap, meaningful links, hierarchy, keyboard/contrast/reduced motion/tables/dialogs; measure Lighthouse, LCP, CLS, INP when tools/data available; proposed performance 90+, accessibility/SEO 95+, LCP ≤2.5s, CLS ≤.1, INP ≤200ms. | Pending |
| 7 | 16 — Final verification | All main routes and original URLs, eight frameworks, 35 application launches, 11 labs/2 management/10 games/12 embedded, all curricula and downloadable tools, progress/assessment/certificates, search/filtering, Ask Praise, both themes, accessibility, SEO, benchmarks, authorized contact check; 320/375/390/430/768/1024/1366/1440/1920 Chrome/Edge/Firefox/Safari where available; report each item honestly. | Pending |

## Release sequence

Complete and test each release, verify the exact public deployment, then advance. Preserve existing source files and avoid rewriting static application engines. Obtain owner permission for any new cost, third-party communication or credential scope. Document unavailable external validation or cross-browser tools rather than making unsupported claims.

- **R1:** Design, homepage, navigation.
- **R2:** Advisory, About, leadership cases, contact presentation.
- **R3:** Method and eight framework visualizations.
- **R4:** Learning Hub, pathways, article/knowledge library.
- **R5:** Simulation Center and 35 individual application experiences.
- **R6:** Dashboard, Ask Praise integration, responsive user journeys.
- **R7:** Technical quality, final authorized contact check, preservation and acceptance report.

### Release 1 verification evidence (pre-publication)

- [Design system](../platform-audit/transformation/DESIGN-SYSTEM.md): five reusable components, 50 checks (18 width/theme tests, 24 existing editorial comparisons, eight protected app comparisons). Minimum component foreground/background contrast 7.80:1 dark and 6.07:1 light. The foundation is shared; detailed card adoption continues in Releases 2–6.
- [Homepage matrix](homepage-r1.json): 18 responsive cases and [actual WebGL2 interactions](homepage-webgl-r1.txt) at 390 and 1440 pixels; preserved every prior homepage main link, image and anchor ID, exact financial attribution and contact/newsletter functionality. At 390 × 850, 21.5 screens to 9.7 (54.9% reduction); primary CTA visible in first viewport. Eight sections, three destinations and four real simulator screenshots.
- [Navigation matrix](navigation-r1.csv): 180 route/width/theme checks, no nav intersections or horizontal page overflow, 46 distinct valid destinations, desktop and mobile groups, keyboard and Escape. Dedicated mobile check: 12 cases ensure floating Ask Praise is hidden while menu is open and returns after close. The existing 315 shared editorial headers use the same grouped menu at runtime; the independent application shells remain untouched. Insights classification expansion will be integrated in R4.
- Baseline preservation: all 1,671 existing public file paths present; all 35 catalog entries byte-identical with valid launch paths; only three existing public files changed (homepage and shared nav CSS/JS), plus two new design/home CSS files. No course, game, lab, framework, storage, assessment or certificate source altered.
