# Phase 7.4 – course and training cards (Release 4)
Scope: the public Lean Sensei and Six Sigma Sensei **directory pages only**. All original course entry URLs, descriptions, calculations, detail disclosures, Lean helper guide links, filters and Six Sigma comparison/certificate sections retained. No changes to lesson content/renderers, native assessment, course gates, certificate logic, local save formats or simulation engines.

## Source-backed fields
The native inventory is `praisekoobee-github-pages/dashboard/curriculum.json`, generated from the released course source by `scripts/platform-audit/build_dashboard_data.py`. Lean's suggested subject difficulty is copied from each native course page's "Keep going" section, explicitly a suggestion rather than prerequisite or graded assessment. Its plant/data prerequisite and challenge-paced format are stated by the previous directory's "Format and pacing" disclosure; cards distinguish applied workplace practice from fictional interactive examples. No estimated hours are published for the Lean courses. The Six Sigma directory's existing comparison table provides the preparation requirements and audience responsibilities. These are guidance, not belt-entry gates (the original directory explicitly says no belt requires another first). Six Sigma estimated lesson minutes are supplied by all 188 native lessons in `six-sigma-sensei/ss-data.js`; the card totals sum these estimates and explicitly exclude additional projects, practice exams and study. No fabricated duration, qualifications, certification or training-hour claims.

| Lean Sensei course | Suggested subject level | Released lessons | Assessed levels |
|---|---|---:|---:|
| Eight wastes and flow | Introductory | 36 | 6 |
| Value stream mapping | Intermediate | 49 | 6 |
| 5S and visual management | Introductory | 34 | 6 |
| Standard work | Intermediate | 39 | 6 |
| Pull, kanban and heijunka | Intermediate | 35 | 6 |
| Kaizen and sustainment | Intermediate | 35 | 6 |
| OEE, OOE and TEEP | Advanced | 38 | 6 |
| Line balancing | Advanced | 42 | 6 |
| Jidoka | Advanced | 38 | 6 |
| Jishuken | Advanced | 88 | 10 |
| Theory of Constraints | Advanced | 74 | 10 |
| Total Productive Maintenance | Advanced | 87 | 10 |
| Total | | 595 | 84 |

| Six Sigma course | Recommended preparation (existing directory wording) | Released lessons | Listed lesson time |
|---|---|---:|---:|
| Yellow | Basic arithmetic; no statistics background | 26 | 21h 20m |
| Green | Yellow Belt knowledge or the statistics refresher in the course | 31 | 23h 50m |
| Black | A completed improvement project; comfort with spreadsheets or statistical script | 70 | 66h 25m |
| Master Black | Black Belt knowledge and coaching experience | 61 | 56h 15m |
| Total | | 188 | 167h 50m |

## Local progress and preservation
Lean directory module reads only the existing JSON inventory and course-native localStorage keys, reusing the existing dashboard's shape and timestamp predicates. Marks count only known lessons, assessments count only passed levels, and capstone is separately identified; neither marks nor percentage are represented as full qualification. Invalid, oversized, unavailable or inaccessible saves are reported as unavailable, not overwritten. Existing course entry URL is kept for Start/Resume/Review so the native landing page, not the public catalogue, controls gates and saved progress. Six Sigma's established native card progress and Start/Resume logic, including its already deployed legacy migration rules, remain unchanged. This enhancement makes no additional writes to learner storage.

## Verification
`python scripts/platform-audit/transformation_training_cards_test.py` serves the exact checkout locally using ephemeral browser storage. Covered nine widths (320, 375, 390, 430, 768, 1024, 1366, 1440, 1920) in both themes on both directories, 36 matrix cases. Verified all 16 cards with sample lesson marks, start/resume routes and exact-byte invariance of seeded local keys, 44px action heights, zero overflow, minimum observed opaque card text contrast 6.07:1, detail disclosure, Lean catalogue search/filter and Six Sigma compare toggle. All 16 native course entry routes loaded HTTP 200 and displayed native heading/main; malformed and new-browser Lean save states tested separately. Existing Six Sigma migration is part of prior native application behavior, not changed by this work. This is a directory acceptance check, not a new full re-test of 783 lesson engines or production deployment verification; parent release regression/deployment follows separately.

Exact matrix: `training-card-verification.csv`.
