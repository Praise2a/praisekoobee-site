#!/usr/bin/env python3
"""Build the optional, read-only Lean Sensei practice links from audited lesson IDs.

No code from this generator is executed by the courses; the small generated JSON
is delivered as JS for local-file and offline-cache compatibility. Destination
IDs are verified against the existing glossary/metric datasets and local routes.
"""
import csv, json, re, subprocess
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
SITE=ROOT/'praisekoobee-github-pages'
AUDIT=ROOT/'docs/platform-audit'
SHARED=SITE/'lean-sensei/shared'

# Load the actual existing glossary and metric index (not guessed slugs).
js="""global.window=global;global.document={currentScript:{src:'/library/glossary/ld/ld-index.js'}};
require('./praisekoobee-github-pages/library/glossary/ld/ld-index.js');
require('./praisekoobee-github-pages/library/industry-metrics/km/km-data.js');
console.log(JSON.stringify({glossary:LD.c.map(({id,n})=>({id,n})),metrics:KM.k.map(({id,n})=>({id,n}))}));"""
source=json.loads(subprocess.check_output(['node','-e',js],cwd=ROOT,text=True))
glossary={x['id']:x['n'] for x in source['glossary']}
metrics={x['id']:x['n'] for x in source['metrics']}
resources={}
def add(id,kind,title,url,why):
    path=url.split('#')[0].split('?')[0].lstrip('/')
    dest=SITE/path
    assert (dest/'index.html').exists() if dest.is_dir() else dest.exists(), url
    resources[id]=dict(kind=kind,title=title,url=url,why=why)
def game(id,title,why):
    add(id,'Lean game',title,'/lean-games/'+id+'/',why)
def lab(id,title,why):
    add(id,'Engineering lab',title,'/lean-games/'+id+'/',why)
def course(id,title,why):
    add('course:'+id,'Related training',title,'/lean-sensei/'+id+'/',why)
def template(id,title,why):
    add('template:'+id,'Template',title,'/library/templates/'+id+'/',why)
def framework(id,title,why):
    add('framework:'+id,'Koobee Method',title,'/frameworks/'+id+'/',why)
def gl(id): return 'gl:'+id
def met(id): return 'metric:'+id
def c(id): return 'course:'+id
def t(id): return 'template:'+id
def f(id): return 'framework:'+id
def materialize(key):
    if key in resources: return
    typ,id=key.split(':',1)
    if typ=='gl':
        add(key,'Glossary',glossary[id],'/library/glossary/#/term/'+id,'Review the concept and related terms.')
    elif typ=='metric':
        add(key,'Industry metric',metrics[id],'/library/industry-metrics/#/kpi/'+id,'Review the published calculation, units and interpretation.')
    else: raise ValueError(key)

game('5s-workplace','5S Workplace Transformation','Compare workplace organization, movement and search losses.')
game('lean-factory-floor','Lean Factory Floor','Test changes to line balance, material flow and workplace methods.')
game('one-piece-flow','One-Piece Flow','Compare batch and single-piece production, WIP and lead time.')
game('value-stream-map','Value Stream Map Builder','Map flow and compare the current and future state.')
game('heijunka-production-leveling','Heijunka Production Leveling','Test production leveling, mix and changeover constraints.')
game('smed-changeover','SMED Changeover','Separate internal and external work and evaluate changeover improvements.')
game('jidoka-andon','Jidoka and Andon','Practice abnormality detection, stopping and response decisions.')
game('poka-yoke','Poka-Yoke Error-Proofing','Test mistake prevention and detection on manufacturing stations.')
game('run-the-funnel','Run the Funnel','Explore project selection, gates, resource limits and returns.')
lab('plant-manager','Plant Manager Simulator','Explore production, maintenance, quality and resource decisions together.')
lab('oee-lab','Production Effectiveness Lab','Analyze equipment and calendar time losses, OEE, OOE and TEEP.')
lab('rca-lab','Root Cause Analysis Lab','Practice documenting the problem, testing causes and following corrective actions.')
lab('reliability-lab','Reliability Engineering Lab','Investigate equipment condition, failure evidence and maintenance decisions.')
lab('supply-chain-lab','Supply Chain & Inventory Optimization Lab','Test inventory policies, demand, service and ordering decisions.')
lab('msa-lab','Measurement System Analysis Lab','Explore measurement repeatability, reproducibility and measurement error.')
lab('spc-lab','SPC & Process Capability Lab','Investigate stability, control charts and capability.')
lab('doe-lab','Design of Experiments Lab','Plan and analyze industrial experiments and factor effects.')
lab('monte-carlo-lab','Monte Carlo Simulation & Risk Lab','Explore uncertainty and outcome distributions.')
lab('inference-lab','Hypothesis Testing & Regression Lab','Test evidence and quantify relationships using statistical methods.')
lab('statistical-engineering-lab','Applied Statistics & Analytics Lab','Work with data and compare statistical methods and results.')
add('reliabilityworks','Industrial simulator','ReliabilityWorks','/reliabilityworks/','Explore reliability, maintenance planning, spare parts and cost decisions.')
add('simulators','Simulation Center','Industrial Simulation Center','/simulators/','Find other verified industrial practice applications, organized by learning topic.')
add('assessment','Self-assessment','Operational Excellence Maturity Self-Assessment','/assessment/','Reflect on organizational maturity separately from this course’s graded assessment.')
course('5s-visual-management','5S and visual management','Review workplace organization and visual controls in the companion course.')
course('eight-wastes-and-flow','The eight wastes and flow','Review waste, work in process, flow and variability.')
course('jidoka','Jidoka','Study abnormality response and quality at the source.')
course('jishuken','Jishuken','Practice observation, experimentation and teaching.')
course('kaizen-and-sustainment','Kaizen and sustainment','Review structured events, setup reduction and sustainment.')
course('line-balancing','Line balancing','Review takt, capacity, workload and balancing methods.')
course('oee-ooe-and-teep','OEE, OOE and TEEP','Review equipment effectiveness, losses and distinct time denominators.')
course('pull-kanban-and-heijunka','Pull, kanban and heijunka','Review replenishment signals, sizing and leveling.')
course('standard-work','Standardized work','Review time studies, work content and standardized work documents.')
course('theory-of-constraints','Theory of Constraints','Review bottlenecks, constraint logic and prioritization.')
course('total-productive-maintenance','Total productive maintenance','Review maintenance strategy, equipment losses and reliability.')
course('value-stream-mapping','Value stream mapping','Review current-state and future-state flow mapping.')
template('5s-audit-workbook','5S audit workbook','Capture an audit and record improvement actions.')
template('a3-problem-solving-report','A3 problem-solving report','Record evidence, countermeasures and follow-up in a structured report.')
template('root-cause-analysis-workbook','Root cause analysis workbook','Organize cause analysis and corrective action evidence.')
template('fmea-template','FMEA template','Document failure modes, effects, controls and risk.')
template('control-chart-template','Control chart template','Review the existing control-chart worksheets and worked examples.')
template('pugh-matrix','Pugh decision matrix','Compare candidate alternatives using explicit criteria.')
framework('g-framework','Dual-Funnel Stage-Gate System (G-Framework)','Review structured opportunity selection, delivery and governance.')
framework('dift-index','DIFT Downtime Index','Review prioritization of unscheduled downtime beyond a duration Pareto.')
framework('profit','One-Page Gate Case (PROFIT)','Review the published framework for evaluating opportunity value.')
framework('post-at-lab','Actionable KPI Architecture (POST AT LAB)','Review the published KPI architecture and scorecard design.')
framework('petrol','G2 Readiness Filter (PETROL)','Review the published six-dimension feasibility check before capital commitment.')
framework('higher-sid','Connected-Plant Maturity Model (HIGHER SID)','Review systems thinking across departmental boundaries, rather than isolated optimization.')
framework('4d-approach','4D Capital Revalidation Protocol','Review decision gates when capital program requirements change.')
framework('scale','SCALE','Review product-mix yield target setting separately from cause investigation.')
# Exact descriptions above for method/framework remain deliberately conservative.
# Course context supplies a single relevant anchor, not a universal link dump.
defaults={
'5s-visual-management': [gl('5s'),'5s-workplace'],
'eight-wastes-and-flow': [gl('eight-wastes'),'one-piece-flow'],
'jidoka': [gl('jidoka'),'jidoka-andon'],
'jishuken': [gl('jishuken'),t('a3-problem-solving-report')],
'kaizen-and-sustainment': [gl('kaizen-events'),'smed-changeover'],
'line-balancing': [gl('line-balancing'),'lean-factory-floor'],
'oee-ooe-and-teep': [gl('oee'),'oee-lab'],
'pull-kanban-and-heijunka': [gl('pull-production'),'heijunka-production-leveling'],
'standard-work': [gl('standardized-work'),c('line-balancing')],
'theory-of-constraints': [gl('toc'),'plant-manager'],
'total-productive-maintenance': [gl('tpm'),'reliabilityworks'],
'value-stream-mapping': [gl('value-stream-mapping'),'value-stream-map'],
}
dash={
'5s-visual-management':['5s-workplace',t('5s-audit-workbook'),gl('visual-management')],
'eight-wastes-and-flow':['one-piece-flow','lean-factory-floor',met('wip')],
'jidoka':['jidoka-andon','poka-yoke','rca-lab'],
'jishuken':['rca-lab',t('a3-problem-solving-report'),'doe-lab'],
'kaizen-and-sustainment':['smed-changeover',t('a3-problem-solving-report'),'run-the-funnel'],
'line-balancing':['lean-factory-floor',met('line-balance-efficiency'),c('standard-work')],
'oee-ooe-and-teep':['oee-lab',met('oee'),c('total-productive-maintenance')],
'pull-kanban-and-heijunka':['heijunka-production-leveling','supply-chain-lab',gl('kanban')],
'standard-work':[c('line-balancing'),gl('standardized-work-chart'),'5s-workplace'],
'theory-of-constraints':['plant-manager',met('bottleneck-utilization'),c('value-stream-mapping')],
'total-productive-maintenance':['reliabilityworks','reliability-lab','oee-lab'],
'value-stream-mapping':['value-stream-map','one-piece-flow',met('lead-time')],
}
# Specific rules apply to the audited title, highest specificity first. Use
# multiple matches to connect concepts, practical environments, and methods.
rules=[
(r'\b(fmea|failure modes and effects)\b',[t('fmea-template'),'reliability-lab',gl('root-cause-analysis')]),
(r'\b(root[- ]cause|rcfa|fishbone|5 whys|five whys|cause and effect|repeat failure)\b',['rca-lab',t('root-cause-analysis-workbook'),gl('root-cause-analysis')]),
(r'\b(a3)\b',[t('a3-problem-solving-report'),gl('a3-problem-solving'),'rca-lab']),
(r'\b(poka[- ]yoke|error[- ]proofing)\b',['poka-yoke',gl('poka-yoke')]),
(r'\b(spc|statistical monitoring|process capability|control chart)\b',['spc-lab',t('control-chart-template')]),
(r'\b(measurement system|measurement error|measurement systems|ideal rate|audit consistency)\b',['msa-lab']),
(r'\b(experiment design|scientific thinking|experimenting|experimentation|countermeasure validation)\b',['doe-lab',gl('pdca')]),
(r'\b(variability|statistical fluctuations|randomness|uncertainty|risk)\b',['monte-carlo-lab','inference-lab']),
(r'\b(mtbf|mean time between failures)\b',[met('mtbf'),gl('mtbf'),'reliability-lab']),
(r'\b(mttr|mean time to repair)\b',[met('mttr'),gl('mttr'),'reliability-lab']),
(r'\b(oee|overall equipment effectiveness|oee figure)\b',[met('oee'),'oee-lab',gl('oee')]),
(r'\b(ooe|overall operations effectiveness)\b',[met('ooe'),'oee-lab']),
(r'\b(teep|effective equipment performance)\b',[met('teep'),'oee-lab']),
(r'\b(availability|availability lift)\b',[met('equipment-availability'),'oee-lab']),
(r'\b(first[- ]pass|defect[- ]free|fpy)\b',[met('first-pass-yield'),gl('fpy'),'spc-lab']),
(r'\b(cost of poor quality|copq)\b',[met('cost-of-poor-quality'),'rca-lab']),
(r'\b(quality loss|scrap|quality abnormality|defect)\b',[met('scrap-rate'),'spc-lab']),
(r'\b(six big losses|time waterfall|loss data|quality loss|minor stops|speed loss|equipment losses|loss analysis|ranking losses)\b',['oee-lab',gl('six-big-losses')]),
(r'\b(failure rate|gearbox failures|reliability|failure analysis)\b',['reliability-lab','reliabilityworks']),
(r'\b(predictive maintenance|condition[- ]based maintenance|condition monitoring|equipment inspection|inspection standards)\b',['reliability-lab',gl('equipment-condition-monitoring')]),
(r'\b(planned maintenance|preventive maintenance|maintenance planning|maintenance scheduling|maintenance strategy|maintenance resource|spare parts|calendar maintenance)\b',['reliabilityworks',met('maintenance-schedule-compliance')]),
(r'\b(autonomous maintenance|cilt|cleaning as inspection|abnormality tagging)\b',[gl('autonomous-maintenance'),'reliabilityworks',c('5s-visual-management')]),
(r'\b(corrective maintenance|run to failure|criticality|rcm|reliability[- ]centred|bad actor)\b',['reliabilityworks','reliability-lab']),
(r'\b(tpm|total productive maintenance|equipment lifecycle)\b',[gl('tpm'),'reliabilityworks']),
(r'\b(takt time|takt[- ]based|takt,|producing to takt)\b',[met('takt-time'),gl('takt-time'),c('line-balancing')]),
(r'\b(process cycle efficiency|value.added ratio)\b',[met('process-cycle-efficiency'),gl('pce'),'value-stream-map']),
(r'\b(cycle time|processing time)\b',[met('cycle-time'),gl('cycle-time'),c('standard-work')]),
(r'\b(little.s law|little check|wip cap|river and rocks|work.in.process|wip)\b',[gl('littles-law'),met('wip'),'one-piece-flow']),
(r'\b(lead time|lead-time|leadtime|inventory days|days of cover)\b',[met('lead-time'),'one-piece-flow','supply-chain-lab']),
(r'\b(throughput|capacity constraints|throughput per constraint|constraint minute)\b',[met('throughput'),c('theory-of-constraints'),'plant-manager']),
(r'\b(bottleneck|constraint migration|focusing steps|subordinate|constraint versus)\b',[gl('bottleneck-analysis'),met('bottleneck-utilization'),'plant-manager']),
(r'\b(drum[- ]buffer[- ]rope|\bdbr\b|buffer design|rope mechanism|drum scheduling)\b',[gl('drum-buffer-rope'),c('pull-kanban-and-heijunka')]),
(r'\b(line efficiency|balance delay|idle time|smoothness index|line balancing|workload balancing|workload imbalance|operator balance)\b',[met('line-balance-efficiency'),gl('line-balancing'),'lean-factory-floor']),
(r'\b(workstation|work content|work elements|time study|standard time|manual time|operator work|machine and manual)\b',[gl('time-studies'),c('standard-work'),c('line-balancing')]),
(r'\b(capacity sheet)\b',[gl('production-capacity-sheet'),met('capacity-utilization')]),
(r'\b(combination table)\b',[gl('combination-table'),c('standard-work')]),
(r'\b(work chart)\b',[gl('standardized-work-chart'),c('standard-work')]),
(r'\b(job instruction|\btwi\b)\b',[gl('twi-job-instruction'),c('standard-work')]),
(r'\b(standard wip|standard work-in-process)\b',[gl('standard-wip'),met('wip')]),
(r'\b(standardized work|standard work|standardisation|standardization|standardising|standardizing|standards)\b',[gl('standardized-work'),c('standard-work')]),
(r'\b(workstation utilization|capacity utilization|production capacity|capacity versus demand|capacity gained)\b',[met('capacity-utilization'),'plant-manager']),
(r'\b(kanban|two[- ]bin|cards out|sizing formula|replenishment loops|supermarket|water spider|milk run|tighten the loop)\b',[gl('kanban'),'supply-chain-lab','heijunka-production-leveling']),
(r'\b(fifo)\b',[gl('fifo-lanes'),'one-piece-flow']),
(r'\b(conwip)\b',[gl('conwip'),c('pull-kanban-and-heijunka')]),
(r'\b(heijunka|production levelling|production leveling|levell?ed sequence|\bEPEI\b|mixed-model|multi-model|product mix)\b',['heijunka-production-leveling',gl('heijunka')]),
(r'\b(pitch|pacemaker)\b',[gl('pitch'),gl('pacemaker-process'),'heijunka-production-leveling']),
(r'\b(push and pull|push against pull|pull systems?|deploying pull|pull does not)\b',[gl('pull-production'),c('pull-kanban-and-heijunka'),'heijunka-production-leveling']),
(r'\b(smed|changeover|setup conversion|internal and external|internal to external|what remains internal|die change|roll change|size change|format change|arbor and knife)\b',['smed-changeover',met('changeover-time'),gl('smed')]),
(r'\b(inventory|warehouse|spare parts|stock|logistics|supply chain|supply chains|material handling)\b',['supply-chain-lab',met('inventory-turnover')]),
(r'\b(value stream|\bvsm\b|current.state map|future.state|process data boxes|timeline|mapping material|mapping information)\b',['value-stream-map',gl('value-stream-mapping'),c('value-stream-mapping')]),
(r'\b(continuous flow|one.piece|batch(es)?|growing pile)\b',['one-piece-flow',gl('continuous-flow')]),
(r'\b(visual management|visual controls|visual performance|visual work|normal versus abnormal)\b',[gl('visual-management'),'5s-workplace']),
(r'\b(5s|seiri|seiton|seiso|seiketsu|shitsuke|five pillars|housekeeping|sort and set|shine|workplace efficiency)\b',['5s-workplace',t('5s-audit-workbook'),met('5s-audit-score')]),
(r'\b(audit tool|audit consistency|audits|audit)\b',[gl('kaizen-sustainability-audits'),met('audit-finding-repeat-rate')]),
(r'\b(jidoka|andon|abnormality|stop.the.line|quality at the source|detection at the source)\b',['jidoka-andon',gl('jidoka')]),
(r'\b(eight wastes|three ms|muda|mura|muri|overproduction|gemba|waste walk|misclassified waste)\b',[gl('eight-wastes'),'lean-factory-floor']),
(r'\b(kaizen event|kaizen bursts|kaizen and|trystorming|sustainment|sustaining|continuous improvement|countermeasure evaluation|pdca)\b',[gl('kaizen-events'),t('a3-problem-solving-report')]),
(r'\b(roi|return on investment|capital investment|payback|economic|economics|net profit|capital question)\b',[met('roi'),f('profit'),'run-the-funnel']),
(r'\b(portfolios?|program|governance|strategy and leadership|strategy and portfolio|organizational learning|organizational capability|organizational maturity|maturity|deployment, leadership)\b',[f('g-framework'),'run-the-funnel','assessment']),
(r'\b(daily management|scoreboard|escalation|daily accountability|leadership, alignment and measures)\b',[gl('daily-management-system'),f('post-at-lab')]),
(r'\b(toyota kata|coaching kata|improvement kata|reflection|hansei|coaching)\b',[gl('toyota-kata'),gl('hansei')]),
(r'\b(jishuken)\b',[gl('jishuken'),c('jishuken')]),
(r'\b(tps|toyota production system|just.in.time)\b',[gl('toyota-production-system'),gl('jit')]),
(r'\b(transportation and motion|crane|gemba challenge|production control)\b',['lean-factory-floor',gl('material-flow')]),
(r'\b(production scheduling|production schedule|dispatch|scheduling stability|production decisions)\b',['plant-manager','heijunka-production-leveling']),
(r'\b(productivity|labour|labor)\b',[met('labour-productivity'),c('line-balancing')]),
(r'\b(data collection|data boxes|capturing loss|measurement|measured values|baseline)\b',['statistical-engineering-lab',gl('check-sheets')]),
]
# Source-reviewed exceptional titles where a broad rule would be misleading,
# or where several named concepts should be shown rather than a generic default.
overrides={
    ('jidoka','6.4'):['spc-lab','poka-yoke',t('control-chart-template')],
    ('5s-visual-management','6.2'):[t('5s-audit-workbook'),met('5s-audit-score'),gl('kaizen-sustainability-audits')],
    ('jishuken','8.5'):[gl('coaching-kata'),'doe-lab',gl('root-cause-verification')],
    ('jishuken','9.10'):[gl('organizational-learning'),'assessment',gl('lean-maturity-assessment')],
    ('jishuken','8.9'):[gl('gemba-coaching'),gl('organizational-learning'),c('kaizen-and-sustainment')],
    ('jishuken','4.7'):['doe-lab','inference-lab',gl('pdca')],
    ('value-stream-mapping','2.8'):[met('process-cycle-efficiency'),gl('pce'),'value-stream-map'],
    ('pull-kanban-and-heijunka','3.6'):[gl('epei'),gl('fifo-lanes'),'supply-chain-lab'],
    ('theory-of-constraints','4.8'):[gl('drum-buffer-rope'),gl('conwip'),c('pull-kanban-and-heijunka')],
    ('total-productive-maintenance','10.4'):[gl('kaizen-sustainability-audits'),met('maintenance-schedule-compliance'),'reliabilityworks'],
    ('oee-ooe-and-teep','1.1'):[met('oee'),met('ooe'),met('teep')],
    ('oee-ooe-and-teep','2.5'):[met('ooe'),met('teep'),'oee-lab'],
    ('oee-ooe-and-teep','2.7'):[met('mtbf'),met('mttr'),met('inherent-availability')],
    ('total-productive-maintenance','2.4'):[met('oee'),met('ooe'),met('teep')],
    ('total-productive-maintenance','2.10'):[met('mtbf'),met('mttr'),'oee-lab'],
    ('standard-work','6.4'):[c('jidoka'),c('oee-ooe-and-teep'),c('line-balancing')],
    ('standard-work','6.5'):[c('5s-visual-management'),c('kaizen-and-sustainment'),c('total-productive-maintenance')],
    ('line-balancing','6.9'):[c('oee-ooe-and-teep'),c('standard-work'),met('schedule-adherence')],
    ('total-productive-maintenance','6.8'):['reliabilityworks',f('dift-index'),'rca-lab'],
    ('total-productive-maintenance','9.3'):['reliabilityworks',f('higher-sid'),f('post-at-lab')],
    ('jishuken','9.1'):[f('higher-sid'),gl('cross-functional-teams'),gl('organizational-learning')],
    ('theory-of-constraints','1.6'):[f('higher-sid'),gl('toc'),'plant-manager'],
    ('theory-of-constraints','5.6'):[f('profit'),f('petrol'),f('4d-approach')],
    ('kaizen-and-sustainment','3.4'):[met('payback-period'),met('roi'),f('profit')],
}
compiled=[(re.compile(p,re.I),links) for p,links in rules]
rows=list(csv.DictReader((AUDIT/'lean-sensei-curriculum.csv').open()))
course_data={}
evidence=[]
for row in rows:
    slug=row['course']; id=row['lesson_id']; title=row['title']
    selected=[]
    matching=[]
    # Cases/review sections can use their exact course context if title has
    # no specific keyword. Never infer a mandatory sequence or gate.
    for regex,links in compiled:
        if regex.search(title):
            matching.append(regex.pattern)
            for key in links:
                if key==c(slug) or key in selected: continue
                selected.append(key)
    if len(selected)==0:
        selected=list(defaults[slug])
        basis='course-context recommendation (no specific title rule)'
    else:
        basis='lesson title matched curated topic rule'
        # Avoid irrelevant link piles; a single reference or practice and up
        # to two more topic matches. Default is added only if one link exists.
        if len(selected)==1:
            selected += [x for x in defaults[slug] if x not in selected][:1]
    if (slug,id) in overrides:
        selected=overrides[slug,id]
        basis='source-reviewed lesson-specific mapping'
    selected=selected[:3]
    # For high-level historical/ethics/leadership content without direct
    # simulation relationship, use the conceptual reference rather than a game.
    if not matching and re.search(r'\b(history|reflection|what is documented|what.*cannot tell|ethics|safety|respect|leadership|responsibilities|mindset|culture)\b',title,re.I):
        selected=selected[:1]
    for key in selected: materialize(key)
    course_data.setdefault(slug,{'lessons':{},'overview':dash[slug]+['simulators']})
    assert id not in course_data[slug]['lessons']
    course_data[slug]['lessons'][id]={'title':title,'links':selected}
    evidence.append(dict(course=slug,lesson_id=id,title=title,basis=basis,resource_titles=' | '.join(resources[x]['title'] for x in selected),urls=' | '.join(resources[x]['url'] for x in selected),source_route=row['route']))
for slug, data in course_data.items():
    for key in data['overview']: materialize(key)
    # The exact current course dashboard and free simulator are not duplicated.
    assert len(data['lessons'])>0
resources={id:x for id,x in resources.items() if id in set(k for d in course_data.values() for r in [d['overview']]+[l['links'] for l in d['lessons'].values()] for k in r)}
payload={'version':1,'resources':resources,'courses':course_data}
(SHARED/'practice-links-data.js').write_text('/* Generated by scripts/platform-audit/build_lean_practice.py; do not edit by hand. */\nwindow.PKLeanPracticeData='+json.dumps(payload,ensure_ascii=False,separators=(',',':'))+';\n')
with (AUDIT/'lean-practice-link-evidence.csv').open('w',newline='') as out:
    writer=csv.DictWriter(out,fieldnames=evidence[0],lineterminator="\n");writer.writeheader();writer.writerows(evidence)
print(f'{len(course_data)} active courses, {len(evidence)} audited original lesson IDs, {len(resources)} verified resource destinations.')
print('Topic-specific:',sum(not x['basis'].startswith('course') for x in evidence),'Course context:',sum(x['basis'].startswith('course') for x in evidence))
