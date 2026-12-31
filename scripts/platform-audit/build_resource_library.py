"""Curated, source-validated resource integration; no changes to learner stores."""
from pathlib import Path
import csv,json,subprocess,html,re
from urllib.parse import urlsplit
from lxml import html as lh
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages';AUDIT=ROOT/'docs/platform-audit'
def app(slug,title):return ('/lean-games/'+slug+'/',title,'Simulation')
def course(slug,title):return ('/lean-sensei/'+slug+'/',title,'Course')
def tpl(slug,title):return ('/library/templates/'+slug+'/',title,'Template')
def article(slug,title):return ('/learning-hub/articles/'+slug+'/',title,'Article')
def fw(slug,title):return ('/frameworks/'+slug+'/',title,'Framework')
def met(slug,title):return ('/library/industry-metrics/#/kpi/'+slug,title,'Metric')
def gl(slug,title):return ('/library/glossary/#/term/'+slug,title,'Glossary')
def lesson(slug,id,title):return ('/lean-sensei/'+slug+'/#/lesson/'+id,title,'Lesson')
def six(id,title):
 row=next(r for r in csv.DictReader((AUDIT/'six-sigma-lesson-audit.csv').open()) if r['lesson_id']==id)
 return(row['route'],title,'Lesson')
OEE=course('oee-ooe-and-teep','OEE, OOE and TEEP')
OEE_L=app('oee-lab','Production Effectiveness Lab')
FLOW=course('eight-wastes-and-flow','Eight wastes and flow')
VSM=course('value-stream-mapping','Value stream mapping')
FLOW_G=app('one-piece-flow','One-piece flow vs batch')
PULL=course('pull-kanban-and-heijunka','Pull, kanban and heijunka')
SUPPLY=app('supply-chain-lab','Supply Chain & Inventory Optimization Lab')
BAL=course('line-balancing','Line balancing')
TOC=course('theory-of-constraints','Theory of Constraints')
PM=app('plant-manager','Plant Manager Simulator')
TPM=course('total-productive-maintenance','Total Productive Maintenance')
REL=app('reliability-lab','Reliability Engineering Lab')
RW=('/reliabilityworks/','ReliabilityWorks','Simulation')
DIFT=fw('dift-index','DIFT Downtime Index')
STATS=app('statistical-engineering-lab','Applied Statistics & Analytics Lab')
SPC=app('spc-lab','SPC & Process Capability Lab')
MSA=app('msa-lab','Measurement System Analysis Lab')
RCA=app('rca-lab','Root Cause Analysis & Structured Problem Solving Lab')
RCA_T=tpl('root-cause-analysis-workbook','Root cause analysis workbook')
A3=tpl('a3-problem-solving-report','A3 problem-solving report')
T5=tpl('5s-audit-workbook','5S Audit Checklist')
C5=course('5s-visual-management','5S and visual management')
G5=app('5s-workplace','5S Workplace Transformation')
CCTRL=tpl('control-chart-template','Control Chart Template')
FMEA=tpl('fmea-template','FMEA Template')
PUGH=tpl('pugh-matrix','Pugh Matrix')
SWOT=tpl('swot-analysis','SWOT Analysis')
FUNNEL=app('run-the-funnel','Run the Funnel')
GF=fw('g-framework','Dual-Funnel Stage-Gate System')
PROFIT=fw('profit','One-Page Gate Case (PROFIT)')
RISK=app('monte-carlo-lab','Monte Carlo Simulation & Risk Lab')
STD=course('standard-work','Standardized work')
KAI=course('kaizen-and-sustainment','Kaizen and sustainment')
JID=course('jidoka','Jidoka')
ASS=('/assessment/','Operational excellence self-assessment','Assessment')
CROSS=('/simulators/','Industrial Simulation Center','Practice directory')
READ_OEE=article('when-a-good-oee-hides-a-bad-week','When a good OEE hides a bad week')
READ_SUSTAIN=article('why-improvements-slip-back','Why improvements slip back')
READ_PORT=article('why-your-project-list-never-gets-shorter','Why your project list never gets shorter')
READ_CASE=article('what-a-business-case-must-prove','What a business case must prove')
READ_KPI=article('when-kpi-reporting-becomes-a-liability','When KPI reporting becomes a liability')
ALL=[]
def group(metrics,terms,*links):
 ALL.append((metrics.split(),terms.split(),links))
group('5s-audit-score lpa-compliance','5s 6s red-tagging shadow-boards floor-marking visual-controls layered-process-audit',T5,C5,G5,met('5s-audit-score','5S audit score'))
group('oee ooe teep equipment-availability performance-rate quality-rate equipment-utilization planned-downtime unplanned-downtime plant-availability','oee ooe teep six-big-losses downtime',OEE,OEE_L,READ_OEE,PM)
group('mtbf mttf mttr mtbur breakdown-frequency critical-asset-reliability asset-health-index maintenance-backlog pm-compliance corrective-maintenance-ratio maintenance-schedule-compliance planned-maintenance-percentage emergency-maintenance-percentage maintenance-cost-per-operating-hour maintenance-cost-per-tonne maintenance-cost-per-unit maintenance-cost-rav wrench-time inherent-availability operational-availability spare-parts-fill-rate spare-parts-readiness no-fault-found-rate','tpm autonomous-maintenance planned-maintenance breakdown-analysis mtbf mttr equipment-condition-monitoring predictive-maintenance maintenance-visual-management operational-availability-vs-operating-rate',TPM,REL,RW,DIFT,FMEA)
group('cycle-time takt-time line-balance-efficiency line-efficiency bottleneck-utilization throughput production-rate production-volume capacity-utilization labour-productivity','line-balancing yamazumi bottleneck-analysis toc drum-buffer-rope takt-time cycle-time production-capacity-analysis throughput',BAL,TOC,app('lean-factory-floor','Lean Factory Floor'),met('throughput','Throughput'))
group('lead-time process-cycle-efficiency wip order-cycle-time work-item-cycle-time','value-stream-mapping value-stream-improvement product-family one-piece-flow continuous-flow littles-law wip-control work-in-process lead-time pce batch-and-queue',VSM,FLOW_G,app('value-stream-map','Value Stream Map Builder'),met('wip','Work in process'))
group('changeover-time','smed internal-setup-analysis external-setup-analysis setup-conversion setup-standardization changeover-time',app('smed-changeover','SMED Changeover'),STD,met('changeover-time','Changeover time'))
group('epei plan-attainment build-to-schedule schedule-adherence order-fill-rate order-fulfilment-time on-time-delivery perfect-order-rate backorder-rate supplier-lead-time supplier-otd forecast-accuracy inventory-turnover inventory-accuracy inventory-shrinkage inventory-carrying-cost days-inventory-outstanding warehouse-space-utilization dock-to-stock-time picking-accuracy','kanban production-kanban withdrawal-kanban two-bin-kanban e-kanban supermarket sequential-pull conwip inventory-replenishment-systems reorder-point abc-analysis replenishment-loops buffer-stock pull-production finished-goods-inventory raw-material-inventory safety-stock replenishment-lead-time heijunka heijunka-box epei inventory-turnover inventory-reduction inventory on-time-delivery service-level',PULL,SUPPLY,app('heijunka-production-leveling','Heijunka Production Leveling'),met('inventory-turnover','Inventory turnover'))
group('first-pass-yield rolled-throughput-yield yield defect-rate dpmo ppm-defective defect-density defect-escape-rate rework-rate scrap-rate cost-of-poor-quality cost-of-quality nonconformance-rate internal-reject-rate customer-reject-rate','fpy defect-rate-analysis inspection jidoka poka-yoke built-in-quality quality-at-source source-inspection error-proofing-verification first-pass-yield scrap-rate rework-rate cost-of-poor-quality',JID,app('poka-yoke','Poka-Yoke Error-Proofing Factory'),SPC,met('first-pass-yield','First-pass yield'))
group('process-capability-cp process-capability-cpk process-performance-pp process-performance-ppk process-stability dimensional-compliance control-plan-compliance','process-control-plans run-charts histograms scatter-diagrams total-quality-control',six('green.iii-f.capability-and-performance','Process capability and performance'),SPC,STATS,CCTRL)
group('gauge-variation','quality-at-source self-inspection',six('green.iii-e.can-the-gauge-be-trusted','Can the measurement system be trusted?'),MSA,gl('six-sigma','Six Sigma'))
group('corrective-action-closure-rate capa-closure-rate action-item-closure-rate audit-finding-repeat-rate','root-cause-analysis root-cause-verification five-whys fishbone pareto is-is-not a3-problem-solving eight-step-problem-solving',RCA,RCA_T,A3,six('yellow.iv-b.finding-the-root-cause','Finding the root cause'))
group('standard-work-adherence process-adoption-rate process-execution-accuracy','standardized-work sops standardized-work-chart work-element-analysis job-instruction-breakdown-sheet twi-job-instruction',STD,KAI,T5)
group('sustainment-rate idea-implementation-rate improvement-project-completion benefits-sustainability-rate','kaizen kaizen-events kaizen-sustainability-audits daily-kaizen improvement-kata pdca sdca improvement-idea-boards improvement-governance',KAI,A3,READ_SUSTAIN,ASS)
group('improvement-portfolio-wip capital-project-completion-rate portfolio-capacity-utilization portfolio-resource-utilization portfolio-visibility stage-gate-compliance gate-approval-rate project-prioritization-score prioritization-compliance strategic-alignment-score decision-lead-time','lean-portfolio-management improvement-governance strategic-alignment hoshin-kanri',FUNNEL,GF,PUGH,READ_PORT)
group('npv irr roi payback-period portfolio-npv portfolio-roi capital-efficiency cost-savings-realization capex-budget-variance benefits-realization-rate','target-costing lean-management-accounting capital-linearity',PROFIT,PUGH,READ_CASE,RISK)
group('risk-exposure residual-risk-exposure high-priority-risks risk-closure-rate risk-assessment-compliance risk-mitigation-completion portfolio-risk-exposure','countermeasure-matrix a3-problem-solving',RISK,FMEA,GF)
group('leadership-accountability-compliance leadership-alignment-score leadership-participation-rate manager-coaching-completion change-adoption-rate change-readiness-index change-sustainability-index implementation-schedule-adherence','leader-standard-work tier-meetings daily-management-system daily-accountability lean-maturity-assessment gemba-coaching lean-leadership-development change-agent lean-transformation',ASS,article('why-strategy-execution-fails','Why strategy execution fails'),KAI,READ_KPI)
group('safety-audit-completion safety-observations safety-training-compliance safety-readiness near-miss-reporting-rate critical-control-verification process-safety-events','6s',RW,PM,FMEA)
# Complete only explicit, applicable matches; no guessed links for specialist industries.
TEMPLATES={
'5s-audit-workbook':('Use the included Assembly area example: the five category subtotals are 16, 16, 14, 14 and 16, giving 76 out of 100. That is four points below the illustrative target of 80. Address observed causes in Shine and Sweep first, then check the same area on a comparable audit. Do not interpret a high score as proof of safe operation.',C5,G5,met('5s-audit-score','5S audit score'),gl('5s','5S definition')),
'a3-problem-solving-report':('Illustrative example: a simulated line has 20 rejects in 1,000 pieces (2%). Set a goal of 10 or fewer rejects in 1,000 comparable pieces (1%). In Analysis, document a measured cause—not an assumption. In Countermeasures and Plan, test a single targeted change with an owner and time. Followup: another 1,000 pieces with 8 rejects gives 0.8%, but confirm under equivalent conditions before claiming improvement.',six('yellow.iv-b.finding-the-root-cause','Finding the root cause'),RCA,gl('a3-problem-solving','A3 problem-solving glossary'),met('defect-rate','Defect rate')),
'root-cause-analysis-workbook':('Illustrative chain: a line produces 12 rejects in a batch of 200 (6%). Fishbone candidates include material, setting and measurement. A five-why chain proposes a drifted setting, but check actual records and measurement reliability before accepting it. Track a verification action with owner and due date, then compare comparable batches; a completed tracker row is not proof that the cause was removed.',six('yellow.iv-b.finding-the-root-cause','Finding the root cause'),RCA,gl('root-cause-verification','Root-cause verification'),A3),
'fmea-template':('In the supplied simulated Example sheet, the winding roll jam has severity 8, occurrence 6 and detection 4. Criticality = 8 × 6 = 48; RPN = 8 × 6 × 4 = 192. Enter the mitigation and reassess the residual ratings only after testing the actual control. The example shows why a high-severity case can deserve priority even if another RPN is higher.',TPM,REL,RW,RCA_T),
'control-chart-template':('Illustrative p-chart: comparable subgroups contain 100 units each. Across ten subgroups, 20 of 1,000 units are defective, so the pooled centre line is 0.02. With n = 100, the three-sigma upper limit is 0.02 + 3√(0.02 × 0.98/100) = 0.062 (rounded); the negative lower limit becomes 0. A subgroup with 7 defectives (0.07) is above the upper limit; investigate it rather than confusing control limits with specifications. With varying subgroup sizes use a p chart with subgroup-specific limits, and retain the actual baseline.',six('green.vi-a.charts-for-counts-and-proportions','Control charts for defectives and defects'),SPC,STATS,met('process-stability','Process stability')),
'pugh-matrix':('Illustrative comparison using the supplied default weights totaling 100: option A scores 3 on all eight criteria, so its weighted total is 300. Option B has the same scores except 4 on the 20-weight NPV/payback criterion, making 320. The workbook ranks those numbers, but the choice depends on agreed criteria, full scoring, evidence, sensitivity to weights and any mandatory EHS or regulatory constraints.',GF,FUNNEL,PROFIT,READ_CASE),
'swot-analysis':('Illustrative training case: scope is one production line. Strength: a trained changeover crew (internal); weakness: long tool search (internal); opportunity: available supplier fixture (external); threat: a demand shift (external). Record evidence and priority for each; assign an action, owner and date to a high-priority weakness. SWOT is a conversation tool, not a quantitative rank.',('/consulting/strategy/','Industry Toolkits: strategy','Toolkit'),FUNNEL,GF,PUGH)
}
QA={
'g0':(GF,FUNNEL,PUGH,READ_CASE),
'g1':(C5,G5,T5,met('5s-audit-score','5S audit score')),
'g2':(VSM,PULL,FLOW_G,SUPPLY),
'g3':(BAL,app('smed-changeover','SMED Changeover'),STD,met('changeover-time','Changeover time')),
'g4':(TPM,REL,SPC,OEE_L),
'g5':(TOC,PM,met('bottleneck-utilization','Bottleneck utilization'),met('throughput','Throughput')),
'g6':(STD,KAI,A3,READ_SUSTAIN),
'g7':(RCA,RCA_T,A3,gl('root-cause-verification','Root-cause verification')),
'g8':(ASS,KAI,article('why-improvement-teams-lose-support','Why improvement teams lose support'),READ_KPI)
}
ASSESS=(CROSS,ASS,KAI,GF,('/library/industry-metrics/','Industry Metrics','Reference'),READ_KPI)
# Pull the published source dataset, not external/inferred data.
node="""global.window=global;global.document={currentScript:{src:'/'}};require('./praisekoobee-github-pages/library/industry-metrics/km/km-data.js');require('./praisekoobee-github-pages/library/glossary/ld/ld-index.js');process.stdout.write(JSON.stringify({metrics:KM.k,terms:LD.c}));"""
DATA=json.loads(subprocess.check_output(['node','-e',node],cwd=ROOT))
MET={x['id']:x for x in DATA['metrics']};TERM={x['id']:x for x in DATA['terms']}
def unique(seq):return list(dict.fromkeys(seq))
metric={};term={}
for ms,gs,links in ALL:
 for m in ms:
  assert m in MET,m
  metric[m]=unique(metric.get(m,[])+list(links))
 for g in gs:
  if g not in TERM:
   # Do not publish an unverified term; all other exact ids are mandatory.
   if g=='first-pass-yield': continue
   raise KeyError(g)
  term[g]=unique(term.get(g,[])+list(links))
# Existing metric glossary links are crosslinked where no explicit context exists.
for k in DATA['metrics']:
 for g in k.get('gl',[]):
  if g in TERM:term[g]=unique(term.get(g,[])+[met(k['id'],k['n'])])
for id in metric:
 for g in MET[id].get('gl',[]):
  if g in TERM:metric[id]=unique(metric[id]+[gl(g,TERM[g]['n'])])
LEAN={(r['course'],r['lesson_id']) for r in csv.DictReader((AUDIT/'lean-sensei-curriculum.csv').open())}
def validate(u):
 p=urlsplit(u); assert not p.netloc and p.path.startswith('/'),u
 d=SITE/p.path.lstrip('/')
 if d.is_dir():d=d/'index.html'
 assert d.is_file(),u
 if p.fragment.startswith('/term/'):assert p.fragment[6:] in TERM,u
 if p.fragment.startswith('/kpi/'):assert p.fragment[5:] in MET,u
 if p.fragment.startswith('/lesson/'):assert(p.path.split('/')[2],p.fragment.split('/')[-1]) in LEAN,u
 return d
def check_links(links):
 for u,t,k in links:validate(u)
for group in list(metric.values())+list(term.values())+list(QA.values())+[ASSESS]+[x[1:] for x in TEMPLATES.values()]:check_links(group)
def panel(links,heading='Connected learning and practice',note='These are related learning resources. A simulator may illustrate the concept without calculating this exact measure.',id='resource-links'):
 return f'<section class="lib-resource-panel" data-library-link-panel="{html.escape(id)}"><h2>{html.escape(heading)}</h2><p>{html.escape(note)}</p><ul>'+''.join(f'<li><span>{html.escape(k)}</span><a href="{html.escape(u,quote=True)}">{html.escape(t)}</a></li>' for u,t,k in links)+'</ul></section>'
def add_assets(s,js=False):
 if '/library/resource-links.css' not in s:s=s.replace('</head>','<link rel="stylesheet" href="/library/resource-links.css?v=1">\n</head>',1)
 if js and '/library/resource-links.js' not in s:s=s.replace('</body>','<script src="/library/resource-links.js?v=1" defer></script>\n</body>',1)
 return s
# Worked examples sit beside the original how-to instructions and download; no templates replaced.
for slug,items in TEMPLATES.items():
 p=SITE/'library/templates'/slug/'index.html';s=p.read_text()
 s=re.sub(r'<!-- lib-template:start -->.*?<!-- lib-template:end -->','',s,flags=re.S)
 body=f'<!-- lib-template:start --><div class="lib-resource-panel lib-worked"><h2>Worked example</h2><p>{html.escape(items[0])}</p></div>'+panel(items[1:])+'<!-- lib-template:end -->'
 # Place before footer, inside main; the page sometimes nests its main region within article.
 loc=s.find('</div></article>',s.find('id="view-template"'))
 if loc<0:raise AssertionError(p)
 s=s[:loc]+body+s[loc:]
 # Correct the visible chart selection contradiction; workbook and its formulas are untouched.
 if slug=='control-chart-template':
  s=s.replace('When the sample size (p, np, X-bar, X-bar and S) or the area of opportunity (u) changes, the limits step with it. That is correct, so do not replace them with an average.','When sample size changes on a p chart or X-bar and S chart, or the area of opportunity changes on a u chart, limits can step with it. Do not replace valid subgroup-specific limits with an average. Use an np chart only for constant sample size, and use equal-size subgroups for standard X-bar and R analysis.')
 p.write_text(add_assets(s))
# Templates landing: clarify starter bundle contents, link to actual directories.
p=SITE/'library/templates/index.html';s=p.read_text()
s=re.sub(r'<!-- lib-index:start -->.*?<!-- lib-index:end -->','',s,flags=re.S)
loc=s.find('</div>',s.find('lt-bundle'));loc=s.find('</div>',s.find('</article>',s.find('lt-bundle')));assert loc>=0;loc+=len('</div>')
body='<!-- lib-index:start -->'+panel([CROSS,('/lean-sensei/','Lean Sensei','Course library'),('/six-sigma-sensei/','Six Sigma Sensei','Course library'),('/library/glossary/','Glossary','Reference'),('/library/industry-metrics/','Industry Metrics','Reference'),('/library/qa/','Questions and Answers','Reference'),ASS],heading='Find the right template for your learning goal',note='The starter ZIP contains the 5S, A3, root-cause, Pugh and SWOT files. FMEA and the Control Chart workbook remain separate downloads on their existing pages.',id='template-index')+'<!-- lib-index:end -->'
p.write_text(add_assets(s[:loc]+body+s[loc:]))
# Mark the existing route views for dynamic metric/term insertion. Q&A group links placed after its original question disclosure list, dynamic so search remains authoritative.
for rel in ['library/industry-metrics/index.html','library/glossary/index.html','library/qa/index.html','assessment/index.html']:
 p=SITE/rel;s=p.read_text();p.write_text(add_assets(s,True))
out=SITE/'library/resource-links-data.json';out.write_text(json.dumps({'metrics':metric,'terms':term,'qa':QA,'assessment':[x for x in ASSESS if x!=ASS]},ensure_ascii=False,separators=(',',':'))+'\n')
# Detailed per-template inventory: exact existing files and categories, evidence references.
rows=[]
for slug,items in TEMPLATES.items():
 p=SITE/'library/templates'/slug/'index.html';d=lh.fromstring(p.read_bytes())
 downloads=[a.get('href') for a in d.xpath('//a[@download]')];assert len(downloads)>=1,slug
 for x in downloads:validate(x)
 rows.append([slug,'https://praisekoobee.com/library/templates/'+slug+'/', 'Existing intro and purpose','Existing How to use it','Existing and/or added worked example', '; '.join(downloads), '; '.join(x[0] for x in items[1:]),'Verified source and download existence; browser access tested separately'])
rows.append(['template-starter-set','https://praisekoobee.com/library/templates/','Bundle of 5 existing worksheets','Use individual template guidance','No standalone method; individual examples','/library/templates/files/template-starter-set.zip','/library/templates/','Contents verified with ZIP; no new file promised'])
with (AUDIT/'resource-template-register.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['template','route','purpose','how_to_complete','worked_example','download','related_resources','status']);w.writerows(rows)
print('Metrics with explicit contextual links',len(metric),'Glossary terms with contextual links',len(term),'Templates',len(TEMPLATES),'Q&A groups',len(QA))
