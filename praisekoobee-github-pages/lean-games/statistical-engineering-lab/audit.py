"""Run from the lab directory after each release to reconcile the audited scope."""
import json,re
from pathlib import Path
def registry(file):return json.loads(Path(file+'.js').read_text().split('=',1)[1].strip().rstrip(';'))
topics=json.load(open('topics.json'))
legacy=json.loads(Path('learning.js').read_text().split('legacy=')[1].split('const stages')[0])
labs={tuple(topics[i][:2]) for i in legacy}
modules=registry('modules')
labs.update((r[0],r[2]) for r in modules)
desktop=registry('fieldwork')
designs={tuple(desktop[int(i)][:2]) for i in re.findall(r'([0-9]+):',Path('experiments.js').read_text().split('const defaults={')[1].split('}')[0])}
projects={tuple(r[:2]) for r in desktop if r[0]=='Applied projects'}
software={tuple(desktop[i][:2]) for i in json.loads(Path("practice.js").read_text().split("practicalIds=")[1].splitlines()[0])}
openTopics=[tuple(t[:2]) for t in topics if tuple(t[:2]) not in labs|designs|projects|software]
assert len(labs|designs|projects|software)+len(openTopics)==len(topics)
report=f"""# Statistical Engineering Lab delivery audit

## 1. Coverage

{len(topics)} topics, {len(legacy)+len(modules)} browser studies, {len(labs)} distinct study topics, {len(designs-labs)} additional experiment topics, {len(software)} interactive software practice topics, {len(projects)} projects and {len(openTopics)} topics without a dedicated browser exercise. The {len(desktop)-len(projects)} non-project desktop activities overlap these counts. Coverage measures access to an exercise only.

"""
for i,title in enumerate(['Statistical analyses','Software and worksheets'],2):
 report+=f'## {i}. {title} — coverage and limits\n\n'
 if not openTopics:
  report+=("Models are scoped teaching implementations. See the release notes below for numerical checks and limitations.\n\n" if i==2 else "All 127 practice and project activities export dated evidence reports. Practice panels cover 21 desktop workflow topics. Shared training tools use sample snapshots, first-sheet Excel import, a restricted DESCRIBE interpreter, read-only CSV joins, .MAC templates and .MTB files. Native execution requires desktop software.\n\n")
 for family,name in openTopics:
  if (family in ['Orientation','Data','Graphs','Assistant and automation'])==(i==3):report+=f'- [ ] {family} — {name}\n'
 report+='\n'
report+='''## 4. Cross-course validation still required

- Graphs — editable titles and subtitles, scales, reference lines, annotations, confidence and prediction bands, panels, point identification and consistent formatting.
- DOE — ANOVA, coded and uncoded equations, aliases, generators, Pareto and normal effects, interactions, response surfaces, multiple-response desirability, confirmations, residuals and mixture constraints.
- Evidence per method — Minitab Support procedure and worksheet, numeric baselines, formulas, confidence intervals, tests, invalid inputs, edge cases and visual comparison. Screen rendering alone does not establish agreement.

## 5. Academy acceptance criteria

Implemented internal Yellow, Green, Black and Master Black Belt assessments, randomized questions, timers, two required numerical assignments per attempt drawn from 32 scenarios across four levels, automatic grading, competency summaries, downloadable internal certificates and browser-local records. Item calibration requires learner response data.

## 6. Release order

1. Advanced ANOVA — five scoped models implemented. Balanced mixed model checked against Alfalfa.MWX. Full desktop options and comparison of every table remain open.
2. Regression — two-predictor stepwise, exponential saturation, three-category ordinal and nominal exercises implemented. Example coefficients checked against SciPy and statsmodels. Desktop comparison remains open.
3. SPC and capability — paired T², generalized variance and MEWMA checks against NumPy. MEWMA uses an external UCL. Johnson quantile search reproduced CalciumContent.MWX p-values 0.046 and 0.986. Additional datasets remain open.
4. Reliability — seven scoped models implemented. Weibull plan, interval MLE and Cox fit checked. Four-panel lognormal, exponential and Weibull overview implemented. EngineWindingReliability.MWX reproduced both lognormal fits, failure and censor counts and AD* values. Other distributions and full desktop comparisons remain open.
5. Multivariate — six exercises checked against NumPy and SciPy. Full desktop method options remain open.
6. Quality and sampling — crossover, precision, cause-and-effect and known-σ acceptance exercises implemented. Estimated-σ plans use published formulas and numerical integration verified against the noncentral t distribution.
7. DOE — coded and factored uncoded equations, ANOVA, effect plots, residual panels, lack-of-fit when estimable, two-response grid optimization and confirmation. Balanced split-plot inference and component bounds implemented. Combined linear mixture constraints, response overlays and dual confirmation tested. Full desktop comparison remains open.
8. Worksheet and graph editor — subtitle and figure notes, fitted-line confidence and prediction bands, selected reference lines and practice axes implemented. Extend scale controls to all report types.
9. Assistant and automation — practice panels implemented. Native commands are outside the browser sandbox.
10. Statistical validation — 319 unique help destinations found in the Minitab index. Release 56 checks selected quantities across 188 example analyses and the cause mapping for the qualitative exercise. Coverage checks inspect all 17 elements for 236 topics. Guided work requires learner interpretation. The published AIAG example differs in T (6.69346 versus 6.70123). Native execution and full output comparison remain open.
11. Examinations and internal certification — self-assessments implemented. External accreditation is outside this course.

## 7. Acceptance checklist for each tool

1. Industrial problem
2. Purpose
3. Business and engineering implications
4. Dataset and dictionary
5. Responses and factors
6. Mathematics
7. Assumptions
8. Official procedure
9. Interactive calculation
10. Tables
11. Graphs
12. Interpretation
13. Engineering recommendation
14. Common mistakes
15. Independent practice
16. Assessment and feedback
17. Downloadable analysis report
'''
Path('SCOPE.md').write_text(report)
