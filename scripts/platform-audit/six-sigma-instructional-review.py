#!/usr/bin/env python3
"""Record individual instructional evidence and disposition for the baseline flags."""
from pathlib import Path
import csv,json,re,collections
from lxml import html
ROOT=Path(__file__).resolve().parents[2];P=ROOT/'praisekoobee-github-pages';SS=P/'six-sigma-sensei';O=ROOT/'docs/platform-audit'
rows=list(csv.DictReader((O/'six-sigma-lesson-audit.csv').open()))
resources=json.loads((SS/'ss-lesson-practice.json').read_text())['lessons']
numeric=list(csv.DictReader((O/'six-sigma-numerical-checks.csv').open()))
nby=collections.defaultdict(list)
for x in numeric:nby[x['lesson_id']].append(x)
# Review each originally flagged mathematics marker. These are not assumed gaps:
# for non-statistical topics, the relevant quantitative method may be a table,
# a decision logic, a conceptual process, or a simple worked arithmetic example.
math_notes={
'who-does-what':'Conceptual role selection plus 270 person-hours × $65 and avoided overtime example; recalculate using team evidence.',
'teams-and-how-they-develop':'Team-stage recognition with explicit meeting cost and count; 8 × 1.5 × $65 = $780. No advanced mathematical derivation required for a team-stage lesson.',
'deciding-together':'32 votes, 7-of-32 share and ranked private votes; rounding explanation and visible tally; concept plus arithmetic.',
'choosing-projects-and-people':'Weighted selection matrix, weights sum to one and all six scores independently recomputed; stakeholder influence method explained in lesson.',
'the-project-charter':'Baseline 18/120, target six, point/relative change distinction; concept and 66.7% relative reduction.',
'collecting-data-you-can-trust':'Operational definition, source, frequency, method, ownership and review table. This is a measurement protocol lesson; no inferential formula necessary.',
'finding-the-root-cause':'Compares lateness with and without splice; 75% versus 16.7% is evidence to investigate, not proof. Cause verification and prioritization explained.',
'plan-with-a-critical-path':'Critical-path forward/backward logic, 16 days, slack and $1,800 crash example; appropriate network mathematics is present in prose and simulator.',
'choose-the-planning-tool':'Weighted criteria and option score matrix; four option scores independently reproduced.',
'decide-together':'Nominal ranking totals and scale conventions; five column totals independently reproduced.',
'map-release':'Observation log and process-map decision/corrective workflow, rather than a mathematical analysis lesson; existing interactive map and CSV download.',
'business-systems-swot-screening-and-continuity':'Explicit weighted screening threshold, pass/fail criteria and expected loss continuity example; numerical decision model is not absent.',
'lead-and-sustain-change':'ADKAR maturity/barrier rating and scored reinforcement examples; role/change concept does not require an advanced statistical formula.',
'segmentation-sipoc-ctq-trees-smart-goals-and-charter-reviews':'Seven point improvement and 58% relative reduction in late shipments independently reproduced; measurement and boundary choices explained.',
'check-sheets-and-the-data-collection-plan':'Defect totals, 29 of 72 burrs and concentration by edge; check sheet and traceable collection procedure.',
'kaizen-blitz-and-smed':'83 → 38 minutes; 45 minutes × 520 × $900/h = $351,000 gross capacity value. Explicit sustained time verification.',
'mistake-proofing-5s-and-managing-the-constraint-with-numbers':'Error-proofing and constraint examples with 5S audit figures and throughput; evaluate system output rather than local optimization.',
'strategic-planning-and-the-x-matrix':'Objective-project alignment matrix, measurable objectives and missing-owner test; conceptual strategy tool with counts, not a statistical analysis.',
'strategic-planning-tools-pestle-five-forces-ansoff':'Weighted strategic alternatives, average force intensity and probability case; decision arithmetic is present.',
'deployment-goals-and-catchball':'Allocates goal from $12m baseline of poor-quality cost, revises negotiated targets and checks total alignment; calculation in prose/table.',
'resource-planning-and-multiphase-rollout':'Quarter-by-quarter cost, benefit and net cash requirement; cumulative funding dip and break-even evidence; suitable portfolio planning.',
'choose-the-improvement-method':'Routing count and effort comparison, 129 weeks vs 240; constraint example and method-choice rationale.',
'pdca-theory-of-constraints-8d-and-process-management':'Constraint at 70 rolls/h and staged throughput/payback comparison; systematic PDCA/8D reasoning.',
'identify-and-qualify-projects':'40 ideas and qualification checklist score threshold 72; qualification/approval funnel with measurable evidence.',
'engage-stakeholders-and-intervene':'Force-field net +3 → +7 after addressing restraint, intervention choice tied to cause; concept and quantitative example.',
'project-identification-workshop':'20 ideas, candidate screen 3.0 and 7 qualifying; subsequent qualification and approval survival model.',
'risk-and-regulation-in-the-pipeline':'Expected value = success probability × benefit − cost; independently enumerated 32 feasible/nonfeasible combinations and verified A,D,E.',
'systems-thinking-culture-and-maturity':'Leadership/front-line dimension score differences; greatest gap 1.7 reproduced. System effects matter more than survey mean alone.',
'commitment-gaps-and-change-models':'Needed-held stakeholder ratings and total gap 8 verified; diagnose specific gap before intervention.',
'deployment-structure-and-belt-ratios':'42 BB, 105 GB and 3 MBB from stated workforce ratios; rounded local allocations and practical time/capacity safeguards.',
'revenue-growth-margin-market-share-and-opportunity-cost':'Growth, share, margin, break-even volume and delay arithmetic independently checked. Clarified price sensitivity table uses dollars per original unit.',
'overlap-and-prioritization':'Intersection/union overlap 2/3 and 210h × $85 independently checked; coordination and accountable owner described.',
'supply-and-demand-for-belt-hours':'Six month demand and carryover backlog; 99.3% utilization, peak 250h and June residual 80h independently checked.',
'portfolio-performance-measures':'Realized/planned dollars, on-time/cycle flow measures and weighted-vs-simple-average example. Closed-project denominator and selection bias cautions explicit.',
'hard-soft-dollars-and-activity-costing':'Hard dollars 180k of 300k = 60%; separates actual budget effect, soft time and cost avoidance.',
'build-the-training-plan':'Workbook rate $1,800/trainer day and group seat fees independently reconcile $176,100, 75 days, 1112 person-days and capacity. Clarified rates and removed unsupported claim 4 classes instead of 4 saves one.',
'align-training-with-strategy-and-existing-tools':'Goal-weight/relevance score minus overlap with existing training; score table supports priority choice and reuse.',
'scope-resource-and-review-with-champions':'Pool 1125h, cap 500h/project, selected 830h and remaining 295h independently checked. Fixed duplicated word only.',
'coach-non-belt-participants':'Layered people × hours and cost-per-belt example; 15% gives 9 belts at about $7333, checked.',
'logistic-regression-binary-ordinal-and-nominal':'Odds ratios from log-odds coefficients and threshold costs independently checked. Distinguish odds from probabilities; point learners to binary vs ordinal/nominal lab methods.',
'data-quality-and-a-tested-prediction':'Training-vs-held-out split, model comparison and confusion matrix; data quality and predictive validation are substantive.',
'data-management-elements-and-predictive-methods':'Data quality dimensions and score table, supervised/predictive method cautions and held-out validation; appropriate conceptual and quantitative basis.'
}
caution_notes={
'wbs-network-gantt-raci-toll-gates-and-planning-diagrams':'RACI must have exactly one Accountable entry per row; critical-path delay changes completion, float on other tasks does not necessarily do so.',
'check-sheets-and-the-data-collection-plan':'The final verification row is easy to skip; categories must not overlap and repeat inspection/gauge checks establish credibility.',
'kaizen-blitz-and-smed':'A blitz is not a project and works only with advance preparation and owned follow-up; verify the standard after four weeks.',
'pull-kanban-levelling-and-cells-sized-and-balanced':'Takt is customer rate, not demonstrated rate. Lead time includes waiting/move/return; safety allowance follows observed variation.',
'ewma-cusum-and-short-run-charts':'Short-run product targets and sigma must be known/stable; limits need revisiting when the process changes.',
'pdca-theory-of-constraints-8d-and-process-management':'Constraint is minimum effective station capacity; improving a nonconstraint can consume effort without system throughput gain.',
'systems-thinking-queues-and-unintended-consequences':'Queue response is nonlinear at high utilization; pooling assumes compatible flexible workers.',
'deployment-structure-and-belt-ratios':'Rounded divisional allocation and workforce release/mentor capacity must be checked before the plan is signed.',
'portfolio-performance-measures':'Realization measured on closed projects; selective reporting biases measures; aggregate ratios differ from unweighted project ratios.',
'gap-analysis-for-the-whole-programme':'Not every performance gap is trainable; compare self-rating with credible tests and remove workflow/incentive barriers.',
'build-the-training-plan':'Same seat cost at different class sizes; larger cohort reduces trainer access and practice time despite cost reduction.',
'evaluate-training-from-test-to-roi':'Attribution uncertainty and time away from work change ROI; use prior evidence layers rather than crediting every saving automatically.',
'coach-executives-and-champions':'Observational association of attendance and delivery does not imply cause; use evidence for conversation, not blame. Five changed ratings limit rank-test significance.',
'simulation-queuing-and-linear-programming':'Queue model assumes random arrivals/service, omits abandonment; relaxed fractional LP is not automatically an implementable indivisible plan.'
}
download_notes={'green.iii-a.map-release':'Existing Download observation log (CSV) is a runtime button; source scan did not count button. Verified in browser separately.'}
out=[]
for r in rows:
 id=r['lesson_id'];key=id.split('.',2)[2];a=html.fromstring((P/r['route'].strip('/')/'index.html').read_bytes());learn=a.xpath('//*[@id="p-learn"]')[0];ex=a.xpath('//*[@id="p-example"]')[0];tr=a.xpath('//*[@id="p-try"]')[0];ch=a.xpath('//*[@id="p-check"]')[0]
 item=resources.get(id,{})
 checks=nby[id]
 # Every question reviewed for source key/options/feedback contract. Do not inspect or export actual student answers.
 fields=ch.xpath('.//fieldset[@data-q]')
 retrieval=[]
 for f in fields:
  keyval=f.get('data-key');choices=[i.get('value') for i in f.xpath('.//input[@type="radio"]')]
  explains=[e.get('data-e') for e in f.xpath('.//*[@data-e]')]
  if keyval not in choices or len(set(choices))!=len(choices) or any(x not in explains for x in choices):retrieval.append(f.get('data-q'))
 math_flag='mathematical foundation not detected' in r['gaps']
 caution_flag='common mistake or caution not detected' in r['gaps']
 if math_flag: assert key in math_notes,id
 if caution_flag:assert key in caution_notes,id
 no_dl='download link not detected' in r['gaps']
 if no_dl:assert item.get('worksheets') or item.get('datasets') or id in download_notes,id
 dln=download_notes.get(id,'')
 if item.get('datasets') or item.get('worksheets'): dln+=(' · ' if dln else '')+'New optional worked-data extracts/workbooks; original source and assessment data unchanged.'
 if not dln:dln='Existing downloadable source file(s) resolved.' if r['downloads'] else 'No new download needed; see applicable lesson.'
 out.append({'lesson_id':id,'belt':r['belt'],'route':r['route'],'lesson_title':r['title'],
 'industrial_context_and_problem':r['industrial_context_evidence']+' | '+r['problem_statement_heading'],
 'objective_and_purpose':r['learning_objective'],'terminology_and_acronyms':r['glossary_terms'],
 'mathematical_foundation_review':math_notes[key] if math_flag else r['mathematical_foundation_evidence']+'; original calculation or formula preserved.',
 'worked_example':r['worked_example_headings'],'procedure':r['experimental_procedure_headings'],'data_collection':r['data_collection_evidence'],'graphical_output':r['graphical_output_evidence'],
 'interpretation':r['interpretation_evidence'],'caution_review':caution_notes[key] if caution_flag else r['common_mistakes_evidence']+'; caution/source preserved.',
 'practical_application':r['practical_application_evidence'],'retrieval_items':len(fields),'retrieval_copy_status':'Runtime count matched to actual interactive retrieval questions; existing items/answers unchanged.' if 'retrieval copy says five' in r['gaps'] else 'Existing count matched.',
 'retrieval_markup_integrity':'All radio keys/options/feedback references resolved.' if not retrieval else 'Review question IDs '+', '.join(retrieval),
 'supporting_downloads':r['downloads'],'download_disposition':dln,
 'contextual_application_links':' | '.join(x['url']+' — '+x['focus'] for x in item.get('links',[])) if item.get('links') else 'No direct matching application identified (do not add unrelated simulation).',
 'new_practice_files':' | '.join(x['file'] for x in item.get('datasets',[])+item.get('worksheets',[])),
 'independent_numeric_checks':len(checks),'numeric_check_disposition':'; '.join(x['check']+' '+x['status'] for x in checks) if checks else 'Source content and applicability reviewed; not an independent recomputation of every worked value.',
 'instructional_review_status':'Structured source review complete; rendered route, exercise count, contextual links and downloads tested. Technical correctness independently verified only for explicit logged calculations; further method-specific expert review remains required.'})
with (O/'six-sigma-instructional-release9.csv').open('w',newline='',encoding='utf-8') as f:
 wr=csv.DictWriter(f,fieldnames=list(out[0]),lineterminator='\n');wr.writeheader();wr.writerows(out)
print(len(out),'per-lesson review records; math flags',sum('mathematical foundation not detected' in r['gaps'] for r in rows),'caution flags',sum('common mistake or caution not detected' in r['gaps'] for r in rows),'retrieval markup flags',[(x['lesson_id'],x['retrieval_markup_integrity']) for x in out if not x['retrieval_markup_integrity'].startswith('All')])
