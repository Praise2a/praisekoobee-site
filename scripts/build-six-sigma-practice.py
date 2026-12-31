#!/usr/bin/env python3
"""Build contextual Six Sigma links and optional practice extracts.
The curriculum and workbooks remain the authoritative lesson sources.
Requires openpyxl for reading existing fictional worked-example workbooks.
"""
from pathlib import Path
import csv,json,re,math
from openpyxl import load_workbook
ROOT=Path(__file__).resolve().parents[1];P=ROOT/'praisekoobee-github-pages';SS=P/'six-sigma-sensei'
rows=list(csv.DictReader((ROOT/'docs/platform-audit/six-sigma-lesson-audit.csv').open()))
catalog={x['url']:x['title'] for x in json.loads((P/'simulators/catalog.json').read_text())['entries']}
data={'schemaVersion':1,'lessons':{}}
def url(slug):return '/lean-games/'+slug+'/'
# Each decision is grounded in the relevant lesson and actually exposed lab workflows.
# Do not promise that a lab covers every method named by a lesson.
def pick(slug,key,title):
 k=key.lower(); t=title.lower(); combined=k+' '+t
 if slug=='statistical-engineering-lab':
  if 'variation-and-the-customer' in k or 'variation-customer' in k:return 'Choose Descriptive Statistics and a histogram; compare the before/after tube lengths in separate columns, keeping the tolerance visible. Mean and spread answer different questions.'
  if 'centre-and-spread' in k:return 'Summarize Product A and Product B separately, compare mean, median and standard deviation, then inspect what pooling unlike products hides.'
  if 'data-management' in k or 'data-quality' in k:return 'Use worksheet checks and a predictive-analytics study on simulated data. Identify missing/duplicate values and reserve data for validation; do not treat in-sample fit as a forecast.'
  if 'time-series' in k or 'autocorrelation' in k:return 'Open Time series; examine ACF/PACF and the ARIMA study. Compare residual autocorrelation and held-forward forecasts before assuming independence.'
  if 'ordinal' in k or 'nominal' in k or 'logistic-regression-binary-ordinal-and-nominal' in k:return 'Under Regression, select Ordinal logistic and Nominal logistic to compare response ordering and model interpretation. Inspect fitted probabilities and reference coding; do not treat ordered categories as equally spaced.'
  if 'nonlinear' in k:return 'Open Nonlinear regression or General linear model with covariates. Inspect coefficient uncertainty, residuals and model assumptions; a curved fit does not justify extrapolation.'
  if 'nested-designs' in k or 'components-of-variation' in k:return 'Select Nested ANOVA and trace the part-within-supplier or lot structure; identify the appropriate variance component rather than treating nested units as crossed.'
  if 'multivariate' in k:return 'Open Multivariate > Principal components; inspect the loadings and explain which joint measurements drive the component before interpreting the score.'
  if 'distribution' in k or 'probability' in k or 'three-point' in k:return 'Choose a probability/distribution study and compare simulated results with its theoretical distribution. Check the event definition and relevant assumptions before interpreting tails.'
  if 'nonparametric' in k:return 'Select an appropriate rank-based study for the lesson’s question; compare the distributional assumption and effect interpretation with a parametric alternative.'
  if 'chart' in k or 'basic-quality' in k:return 'Use the graphical-analysis studies to compare histogram, Pareto, scatter and other plots based on the question. A distribution plot does not establish stability over time.'
  return 'Choose a descriptive-statistics or graphical-analysis study, isolate the relevant worksheet columns, and explain the summary, units and data limitations before drawing a conclusion.'
 if slug=='inference-lab':
  if 'correlation' in k or 'relationships-between-variables' in k:return 'Choose Model a continuous response / Simple regression or the association question. Put the response first and predictor second; compare slope, r/R² and residual evidence without claiming causation.'
  if 'power' in k or 'sample-size' in k:return 'Use the test advisor and the sample-size/power design panel to compare the chosen test at alternative sample sizes, differences and α; relate power to a practically important effect.'
  if 'after-the-anova' in k:return 'Compare groups with One-way ANOVA + Tukey, then examine variability with Levene. The Tukey example assumes comparable variance; unequal-group Welch ANOVA is not provided here.'
  if 'anova-and-chi-square' in k:return 'Run one-way ANOVA for continuous responses and an association/contingency analysis for counts; compare the questions and assumptions rather than interchanging F and χ².'
  if 'nonparametric' in k:return 'Compare the Mann–Whitney, Wilcoxon signed-rank or Kruskal–Wallis study using the correct independent or matched layout; interpret ranks rather than automatically calling them differences in arithmetic means.'
  if 'multiple' in k and 'regression' in k:return 'Choose Multiple regression; compare predictors and residuals, and inspect multicollinearity rather than ranking a model by R² alone.'
  if 'logistic' in k:return 'Use Model a binary outcome / Binary logistic regression and interpret the coefficient and odds ratio. This lab does not fit ordinal or nominal multi-category outcomes; those are separate studies in Applied Statistics.'
  if 'nonlinear' in k:return 'Try quadratic regression as a contrasting curved-model example and inspect residuals. The general nonlinear/ANCOVA work belongs in the Applied Statistics & Analytics Lab.'
  if 'means-variances-and-proportions' in k or 'means-and-proportions' in k:return 'Choose Compare averages, Compare variability and Compare defect rates in separate studies; use the question and independent/matched layout to choose a valid test.'
  return 'Use the test advisor to specify the question, sample layout and significance level. Run the appropriate simulated test, inspect estimates/intervals and check assumptions before interpreting its p-value.'
 if slug=='spc-lab':
  if 'box-cox' in k or 'non-normal' in k:return 'In Chart studio, inspect Normality and transformation and compare an original-distribution analysis with Box–Cox where values are strictly positive. Do not transform specification limits inconsistently.'
  if 'ewma' in k or 'short-run' in k:return 'Open CUSUM & EWMA or the Chart studio’s time-weighted charts, hold a baseline constant, and observe how a persistent shift accumulates evidence sooner than a single 3σ reading.'
  if 'eight-tests' in k or 'select-variables' in k or 'signals' in k:return 'Use the Chart studio’s Nelson-rule controls, inspect which observations trigger and compare with the process history. More rules also increase false alarms.'
  if 'attribute-chart' in k or 'counts-and-proportions' in k or 'p-np-c-and-u' in k:return 'Use Attributes or the Chart studio’s P/NP/C/U choices. Compare the event type (defective unit versus defect count) and denominator, and examine stepped limits when subgroup size varies.'
  if 'capability' in k or 'dmadv' in k:return 'Evaluate capability only after reviewing stability; compare within and overall spread and check both Cp/Cpk and Pp/Ppk against specifications rather than control limits.'
  if 'xbar-s-and-individuals' in k:return 'Compare X̄–S and I–MR in the Chart studio using data with the appropriate subgroup structure; the two methods use different estimates of within variation.'
  if 'xbar-r' in k or 'x-bar' in combined or 'build-and-read' in k:return 'Use X̄–R in Chart studio with one rational subgroup per row. Establish limits from a baseline and judge signals in time order; distinguish control limits from specs.'
  return 'Run a simulated process, inspect the control chart and fixed reference limits, then connect a signal to a process action instead of adjusting for common-cause noise.'
 if slug=='msa-lab':
  if 'attribute' in k or 'destructive' in k:return 'Compare Attribute agreement and Nested R&R using the separate Quality tools worksheets. Preserve ordered rating categories and use parts nested in appraiser for destructive coupons where required.'
  if 'interval' in k:return 'Use crossed Gage R&R, the ANOVA components and available uncertainty output; compare study variation and part-to-part variation before combining the gauge and capability evidence.'
  if 'reanalysis' in k:return 'Compare a crossed gauge study before and after a change and check whether the measurement system supports the control plan; use the same parts and conditions where the design requires it.'
  return 'Choose Crossed R&R, inspect repeatability/reproducibility and distinct categories, and use the bias/linearity/stability studies for distinct measurement-system questions.'
 if slug=='doe-lab':
  if 'fractional' in k:return 'Use fractional-factorial lessons to compare generators, alias chains and resolution; record which effects are aliased before recommending a confirmation design.'
  if 'response-surface' in k:return 'Run a response-surface study, inspect curvature and model predictions, then plan independent confirmation at the proposed settings.'
  if 'nested' in k:return 'Study factor structure and randomized experiment planning; use the Applied Statistics Nested ANOVA study for nested variance-component estimation where needed.'
  if 'one-factor' in k:return 'Compare experiment designs and randomization. Use the design lesson that matches the factor/blocks in the question, rather than analysing observational shifts as treatments.'
  return 'Run designed-factor experiments and inspect main effects, interactions, replicates and residuals. A factor average can hide an interaction; verify with a planned confirmation.'
 if slug=='precision-launch':
  if 'fractional' in k:return 'Choose the half-factorial launch design, compare its runs and model terms with a full factorial, and confirm promising settings with independent runs.'
  if 'response-surface' in k or 'robust-design' in k:return 'Compare the quadratic response-surface design with a simpler factorial, inspect competing response targets and independently validate selected settings.'
  return 'Plan the simulated precision-launch experiment, compare experimental settings and quality responses, and record a confirmation decision. This is applied launch practice, not a substitute for every DFSS tool.'
 if slug=='reliability-lab':
  if 'fmea' in k or 'fault-trees' in k:return 'Investigate simulated failure modes and risk controls using FMEA; connect a likely failure mechanism to a testable action, rather than lowering a risk score without evidence.'
  if 'weibull' in k or 'bathtub' in k:return 'Use simulated lifetime/failure records and the reliability analyses to distinguish failure rate, availability and maintenance strategy; compare conclusions with the assumed population and censoring.'
  return 'Investigate a simulated asset and compare failure evidence, condition, corrective actions and risk records.'
 if slug=='monte-carlo-lab':
  if 'three-point' in k or 'project-management' in k:return 'Choose a project-risk simulation and compare probability of finishing by a target with a single-point plan; vary assumptions and examine percentiles.'
  if 'tolerance' in k:return 'Compare simulated variation and risk under different assumptions; evaluate tail risk rather than relying only on mean performance.'
  if 'multivariate' in k:return 'Vary correlation in the risk model and compare dependent vs independent outcomes; correlation is an input assumption, not automatically an identified causal mechanism.'
  return 'Choose a risk/decision scenario, vary the uncertain inputs and correlation assumptions, and compare percentile or probability results with a deterministic decision.'
 if slug=='rca-lab':
  if 'basic-quality' in k:return 'Use the simulated case evidence and the structured cause-analysis workflow; build a fishbone and rank evidence before selecting a likely cause.'
  if 'preventive-action' in k:return 'Work through an investigation to establish a prevention action, owner and verification criteria; distinguish preventing recurrence from correcting the current symptom.'
  if 'corrective-action' in k:return 'Identify an evidence-supported cause, select a corrective action and verify that the event no longer recurs; do not stop at containment.'
  if 'fault-trees' in k or '8d' in k:return 'Use the existing 8D or A3 investigation workflow, test cause hypotheses, then document verification and recurrence prevention.'
  return 'Investigate a simulated plant problem with 8D or A3. Keep the problem statement separate from hypotheses, test potential causes and record verification before closing an action.'
 if slug=='oee-lab':
  if 'tpm' in k or 'maintenance' in k:return 'Run a standard and frequent-breakdown week; separate availability, performance and quality losses and relate the result to maintenance decisions.'
  if 'flow' in k or 'yield' in k:return 'Compare losses during an operating week. Read availability, performance and quality separately before interpreting throughput or yield.'
  return 'Compare OEE, OOE and TEEP using the correct planned-time/calendar denominators. Inspect the loss breakdown and avoid calling reclassification of hours a real improvement.'
 if slug=='supply-chain-lab':
  return 'Change inventory, demand and replenishment assumptions in a simulated case; trace stock, lead time, service and shortages together instead of optimizing one measure alone.'
 if slug=='plant-manager':
  return 'Run a separate simulated operating shift and inspect production, cost, quality, delivery and maintenance results; relate the management decision to the lesson’s measure without treating simulated savings as real business evidence.'
 if slug=='run-the-funnel':return 'Screen and prioritize improvement projects through the stage-gate simulation; test the budget and resource trade-off before advancing a project. Do not let a high score replace evidence.'
 if slug=='value-stream-map':return 'Map an existing simulated plant flow, distinguish value-adding time from waiting, and compare the resulting future-state measures.'
 if slug=='smed-changeover':return 'Separate internal and external changeover tasks, test a change under the investment constraint and compare verified stopped time before and after.'
 if slug=='heijunka-production-leveling':return 'Level product volume and mix under demand and inventory constraints. Test a different schedule and compare shortages, WIP and flow.'
 if slug=='poka-yoke':return 'Test a realistic error-proofing device and compare attempted, prevented and escaped errors; distinguish detection after a mistake from preventing it.'
 if slug=='5s-workplace':return 'Run the 5S workplace task, compare search and walking measures, and check that the new arrangement is sustained rather than merely cleaned once.'
 raise ValueError('Unmapped '+slug)
# Additional clearly applicable lessons found while checking initial candidate list.
extra={
'yellow.i-e.six-sigma-metrics':['oee-lab','statistical-engineering-lab'],
'yellow.i-e.defects-and-defective-units':['spc-lab'],
'yellow.ii-a.choosing-projects-and-people':['run-the-funnel'],
'yellow.ii-b.the-project-charter':['run-the-funnel'],
'green.i-a.six-sigma-and-organizational-goals':['plant-manager'],
'green.ii-c.plan-with-a-critical-path':['monte-carlo-lab'],
'green.iii-a.map-release':['value-stream-map'],
'black.v-b.check-sheets-and-the-data-collection-plan':['statistical-engineering-lab'],
'black.v-c.metrology-measurement-systems-capability-design-and-attribute-capability':['spc-lab'],
'black.v-f.non-normal-data-box-cox-transformations-and-capability':['statistical-engineering-lab'],
'black.vi-b.after-the-anova-multiple-comparisons-and-unequal-variances':['statistical-engineering-lab'],
'black.vi-b.power-sample-size-and-intervals-for-individual-values':['statistical-engineering-lab'],
'black.vii-a.nested-designs-fixed-and-random-factors-and-the-doe-vocabulary':['statistical-engineering-lab'],
'black.ix-c.robust-design-and-tolerancing':['monte-carlo-lab'],
'master.vi-a.attribute-and-destructive-measurement-systems':['statistical-engineering-lab'],
'master.vi-b.logistic-regression-binary-ordinal-and-nominal':['statistical-engineering-lab']
}
# Adjust links whose initial automated heuristic would imply unsupported methods.
replace={
'yellow.iv-e.from-question-to-chart-to-decision':['statistical-engineering-lab'],
'black.vii-a.planning-experiments-and-one-factor-designs':['doe-lab'],
'master.vi-b.autocorrelation-time-series-and-arima-forecasting':['statistical-engineering-lab'],
'master.vi-b.nonlinear-fits-and-general-linear-models':['statistical-engineering-lab','inference-lab'],
'master.iii-b.monitor-with-earned-value-and-correct':['plant-manager','run-the-funnel'],
}
for r in rows:
 id=r['lesson_id'];key=id.split('.',2)[2];slugs=replace.get(id,[u.strip('/').split('/')[-1] for u in r['proposed_contextual_links'].split('; ') if u])
 slugs=list(dict.fromkeys(slugs+extra.get(id,[])))
 if not slugs:continue
 d={'task':r['learning_objective'],'links':[{'url':url(s),'title':catalog[url(s)],'focus':pick(s,key,r['title'])} for s in slugs]}
 data['lessons'][id]=d

# Export only the selected raw data ranges from existing released worked-example sheets.
# No exercise solution, formulas, marks, live campaign state or personal data included.
datasets=[
('yellow.i-a.variation-customer','yellow-belt','define-and-flow-workbook.xlsx','Variation','tube-length-before-after.csv',['Before_mm','After_mm'],4,13,[2,3],'/lean-games/statistical-engineering-lab/','Tube-length before/after','Open Applied Statistics & Analytics Lab → Import CSV / Excel / MWX; confirm the worksheet replacement. Select the Before_mm or After_mm column in Descriptive Statistics / Histogram; preserve the paired row order for paired analyses.'),
('yellow.iii-a.centre-and-spread','yellow-belt','measure-and-analyze-workbook.xlsx','Mill speed','mill-speed-by-product.csv',['Product_A_t_per_h','Product_B_t_per_h'],4,17,[2,3],'/lean-games/statistical-engineering-lab/','Mill speed by product','Open Applied Statistics & Analytics Lab → Import CSV / Excel / MWX; choose the file, confirm worksheet replacement, then summarize each product column separately before considering a pooled result.'),
('yellow.iv-f.correlation-and-regression','yellow-belt','improve-and-control-workbook.xlsx','Speed and rejects','yellow-speed-rejects.csv',['Reject_pct','Speed_t_per_h'],4,27,[3,2],'/lean-games/inference-lab/','Speed and rejects (24 rows)','Open Hypothesis Testing & Regression Lab → Upload data or change the question. Keep First row contains column names checked; upload this file. Choose Model a continuous response, Simple regression. Reject % is first (Y); speed is second (X).'),
('green.iv-a.correlation-and-regression','green-belt','green-analyze-workbook.xlsx','Regression','green-speed-rejects.csv',['Reject_pct','Speed_m_per_min'],4,23,[2,1],'/lean-games/inference-lab/','Line speed and rejects (20 runs)','Open Hypothesis Testing & Regression Lab → Upload data or change the question. Keep First row contains column names checked; upload this file. Choose Model a continuous response, Simple regression. Reject % is first (Y); speed is second (X).'),
('black.vi-a.relationships-between-variables','black-belt','black-analyze-workbook.xlsx','Regression','black-speed-thickness.csv',['Thickness_mm','Speed'],4,33,[3,2],'/lean-games/inference-lab/','Speed and thickness (30 runs)','Open Hypothesis Testing & Regression Lab → Upload data or change the question. Keep First row contains column names checked; upload this file. Choose Model a continuous response, Simple regression. Thickness is first (Y); speed is second (X).'),
('green.vi-a.build-and-read-a-control-chart','green-belt','green-control-workbook.xlsx','X-bar and R','green-carton-subgroups.csv',None,4,28,[2,3,4,5,6],'/lean-games/spc-lab/','Carton fill weights, 25 subgroups','Open SPC & Process Capability Lab → Chart studio. Select X̄–R; Import CSV (no header, five measurements per row). To reproduce the lesson baseline, select Hold first-stage parameters and enter last baseline row 20. Choose Original readings; clear Nelson tests and enable test 1 only for the three-sigma beyond-limit comparison. Analyze the later subgroups against that baseline.'),
('green.vi-a.charts-for-counts-and-proportions','green-belt','green-control-workbook.xlsx','p and c charts','green-carton-p-chart.csv',None,4,23,[3,2],'/lean-games/spc-lab/','Carton reject counts, 20 days','Open SPC & Process Capability Lab → Chart studio → P chart. The headerless rows are Rejects, Cartons inspected. Choose one set of limits, clear the Nelson tests and enable test 1 for the beyond-limit comparison; import and analyze those denominator-dependent limits.'),
]
outdir=SS/'practice-data';outdir.mkdir(exist_ok=True)
manifest=[]
for id,belt,name,sheet,file,header,start,end,cols,lab,label,instr in datasets:
 workbook=next((SS/belt).rglob(name));ws=load_workbook(workbook,read_only=True,data_only=False)[sheet]
 values=[[ws.cell(i,col).value for col in cols] for i in range(start,end+1)]
 assert values and all(isinstance(x,(int,float)) and math.isfinite(x) for row in values for x in row),(name,sheet,file)
 # Exact numeric cells only; original lesson workbook remains unchanged.
 with (outdir/file).open('w',newline='',encoding='utf-8') as fh:
  w=csv.writer(fh,lineterminator='\n')
  if header:w.writerow(header)
  w.writerows(values)
 itm={'file':'practice-data/'+file,'title':label,'instructions':instr,'lab':lab,'source':str(workbook.relative_to(P)),'worksheet':sheet,'rows':len(values),'columns':len(cols),'sourceCellRows':f'{start}:{end}','sourceColumnNumbers':cols,'hasHeader':bool(header)}
 data['lessons'][id].setdefault('datasets',[]).append(itm)
 manifest.append({'lesson':id,**itm})
# Convert the crossed gauge's two readings into the documented long paste format.
id='green.iii-e.can-the-gauge-be-trusted';workbook=next((SS/'green-belt').rglob('green-measure-workbook.xlsx'));ws=load_workbook(workbook,read_only=True,data_only=False)['Gage R&R']
values=[]
for i in range(4,34):
 part,inspector,r1,r2=(ws.cell(i,c).value for c in range(1,5))
 assert isinstance(part,int) and inspector in ('A','B','C') and all(isinstance(x,(float,int)) for x in (r1,r2))
 values.extend([[part,inspector,1,r1],[part,inspector,2,r2]])
with (outdir/'green-gage-crossed.csv').open('w',newline='',encoding='utf-8') as fh:
 csv.writer(fh,lineterminator='\n').writerows(values)
itm={'file':'practice-data/green-gage-crossed.csv','title':'Crossed gauge measurements (60 readings)','instructions':'Open the CSV as text and copy all rows. In Measurement System Analysis Lab select Quality tools & worksheets → Analyze Gage R&R worksheet; Crossed design, paste Sample, Appraiser, Trial, Measurement (no header). Select ANOVA · retain interaction; set the worked-example tolerance width to 4 mm. Check 10 parts, 3 appraisers and 2 repeats before Analyze. The separate Try-it example has different inputs.','lab':'/lean-games/msa-lab/','source':str(workbook.relative_to(P)),'worksheet':'Gage R&R','rows':len(values),'columns':4,'sourceCellRows':'4:33','sourceColumnNumbers':[1,2,3,4],'hasHeader':False}
data['lessons'][id].setdefault('datasets',[]).append(itm);manifest.append({'lesson':id,**itm})
# A compact workbook for lessons that had inline fictional exhibits but no
# supporting file. It contains only the published Step 1 evidence, no quiz
# questions, answer keys, submissions or marks. The existing Green map-release
# lesson already provides its Observation log download control.
from lxml import html
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
byid={r['lesson_id']:r for r in rows}
def source_doc(id):
 return html.fromstring((P/byid[id]['route'].strip('/')/'index.html').read_bytes())
def table_rows(node):return [[' '.join(c.text_content().split()) for c in tr.xpath('./th|./td')] for tr in node.xpath('.//tr')]
def worksheet(id,file,title,tables,notes):
 book=Workbook();book.remove(book.active)
 for sheet,values in tables:
  ws=book.create_sheet(sheet)
  for row in values:ws.append(row)
  for c in ws[1]:c.font=Font(bold=True,color='FFFFFF');c.fill=PatternFill('solid',fgColor='34495E')
  ws.freeze_panes='A2'
  for col in ws.columns:
   ws.column_dimensions[col[0].column_letter].width=min(68,max(14,max(len(str(c.value or '')) for c in col)+2))
   for c in col:c.alignment=Alignment(vertical='top',wrap_text=True)
 ws=book.create_sheet('Source and instructions')
 ws.append(['Fictional training evidence',title]);ws.append(['Lesson source',byid[id]['route']]);ws.append(['Use',notes]);ws.append(['Scope','Published Step 1 evidence only; no assessment answers or actual industrial data.'])
 ws.column_dimensions['A'].width=25;ws.column_dimensions['B'].width=100
 book.save(outdir/file)
 item=data['lessons'].setdefault(id,{'task':byid[id]['learning_objective'],'links':[]})
 item.setdefault('worksheets',[]).append({'file':'practice-data/'+file,'title':title,'instructions':notes})
for id,file,title,names in [
 ('yellow.i-c.who-does-what','yellow-team-cost-evidence.xlsx','Team role and time evidence',['Role hours','Other inputs']),
 ('yellow.i-d.teams-and-how-they-develop','yellow-team-observations.xlsx','Team meeting observation evidence',['Observations','Counts and costs']),
 ('yellow.i-d.deciding-together','yellow-voting-evidence.xlsx','Multivoting and prioritization evidence',['Vote tallies','Priority points','Late shipments']),
 ('yellow.ii-b.the-project-charter','yellow-charter-baseline.xlsx','Project charter baseline evidence',['Baseline and goal'])]:
 doc=source_doc(id);tables=doc.xpath('//*[@id="p-try"]//table')
 clean=[]
 for i,name in enumerate(names):
  vals=table_rows(tables[i])
  if vals and vals[0] and not vals[0][0]: vals=[r[1:] for r in vals[1:]]
  clean.append((name,vals))
 worksheet(id,file,title,clean,'Use as a working sheet to calculate the lesson measures and record your reasoning before consulting the in-lesson feedback.')
id='master.iii.pb3-portfolio'
worksheet(id,'master-portfolio-inputs.xlsx','Portfolio capacity and candidate evidence',[('Projects',[['Project','Specialist hours','Expected annual net benefit CAD'],['A',700,110000],['B',500,85000],['C',500,80000]]),('Scenario',[['Constraint','Value'],['Annual specialist hours',1000],['Initial projects','Independent, indivisible'],['Sponsor change','Project A is required for compliance']])],'Reproduce the portfolio choices under the annual capacity and mandatory-project constraint; record your own recommendation. The lesson retains all scoring and feedback.')
# Interaction pilot: exact published replicated runs, numeric treatment coding for
# the balanced 2 x 2 method. The original DOE simulation remains available.
id='black.vii.interaction';doc=source_doc(id);t=doc.xpath('//*[@id="p-try"]//table')[0]
values=[]
for tr in t.xpath('.//tbody/tr'):
 v=[' '.join(c.text_content().split()) for c in tr.xpath('./th|./td')]
 method,shift=[x.strip() for x in v[1].split(',')]
 for reading in v[2].split(','):
  values.append([float(reading),-1 if method=='manual' else 1,-1 if shift=='day' else 1])
assert len(values)==24
file='black-entry-method-shift.csv'
with (outdir/file).open('w',newline='',encoding='utf-8') as fh:
 wr=csv.writer(fh,lineterminator='\n');wr.writerow(['Time_min','Entry_method','Shift']);wr.writerows(values)
item=data['lessons'][id]
item['links'].append({'url':'/lean-games/inference-lab/','title':catalog['/lean-games/inference-lab/'],'focus':'Reproduce the balanced two-way ANOVA from the exact lesson runs; compare interaction and main-effect F tests.'})
itm={'file':'practice-data/'+file,'title':'Replicated entry-method × shift pilot','instructions':'Open Hypothesis Testing & Regression Lab → Upload data or change the question, header checked; choose this CSV, then Study two experimental factors / Two-way ANOVA · 2 × 2. Response Time_min first; Entry_method −1 manual / +1 automated; Shift −1 day / +1 night.','lab':'/lean-games/inference-lab/','source':byid[id]['route'],'worksheet':'Try it, Replicated pilot table','rows':24,'columns':3,'hasHeader':True}
item.setdefault('datasets',[]).append(itm);manifest.append({'lesson':id,**itm})

(SS/'ss-lesson-practice.json').write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
(ROOT/'docs/platform-audit/six-sigma-practice-data-sources.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('Published lesson contexts',len(data['lessons']),'links',sum(len(x['links']) for x in data['lessons'].values()),'CSV practice extracts',len(manifest))
