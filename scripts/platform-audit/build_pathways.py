"""Regenerate the Learning Hub's role pathways. Audit-backed routes, no runtime writes."""
import csv, html, re
from pathlib import Path
from urllib.parse import urlsplit

ROOT=Path(__file__).resolve().parents[2]
SITE=ROOT/'praisekoobee-github-pages'
HUB=SITE/'learning-hub/index.html'
AUDIT=ROOT/'docs/platform-audit'
def ct(slug):return f'/lean-sensei/{slug}/'
def lesson(slug,id):return f'{ct(slug)}#/lesson/{id}'
def app(slug):return f'/lean-games/{slug}/'
def tpl(slug):return f'/library/templates/{slug}/'
def art(slug):return f'/learning-hub/articles/{slug}/'
def fw(slug):return f'/frameworks/{slug}/'
LEAN_KEYS=dict(zip('5s-visual-management eight-wastes-and-flow jidoka line-balancing jishuken kaizen-and-sustainment pull-kanban-and-heijunka value-stream-mapping standard-work oee-ooe-and-teep total-productive-maintenance theory-of-constraints'.split(),'fs wf jd lb jk kz pk vm sw oee tpm toc'.split()))
LEAN={(r['course'],r['lesson_id']):r for r in csv.DictReader((AUDIT/'lean-sensei-curriculum.csv').open())}
SIX={r['lesson_id']:r for r in csv.DictReader((AUDIT/'six-sigma-lesson-audit.csv').open())}
def link(url,title):return (url,title)
def lean(slug,id):
 r=LEAN[slug,id]
 assert r['level']=='1',r
 return(r['route'],r['title'],'lean',LEAN_KEYS[slug]+'.progress.v1',id)
def six(id):
 r=SIX[id]
 return(r['route'],r['title'],'six','pk-ssl-v1',id)
def step(kind,url,title,note,*related):return(kind,(url,title),note,related)

PATHS=[
 dict(id='beginners',title='Beginners',purpose='New to Lean and operational excellence.',goal='Recognize the eight wastes, observe work, and explain why smaller batches and a well-organized workplace improve flow.',
      steps=[
        step('Learn',ct('eight-wastes-and-flow'),'Eight wastes and flow','Begin with waste, then learn to see inventory, transportation, motion and waiting at the gemba.',lean('eight-wastes-and-flow','1.3')),
        step('Learn',ct('5s-visual-management'),'5S and visual management','Understand the purpose of each pillar before sorting or redesigning a workplace.',lean('5s-visual-management','1.1')),
        step('Practise',app('lean-factory-floor'),'Lean Factory Floor','Run a baseline round, then apply an improvement and compare the reported performance.'),
        step('Experiment',app('one-piece-flow'),'One-piece flow vs batches','Try two production policies and compare elapsed time, WIP and throughput.'),
        step('Apply',tpl('5s-audit-workbook'),'5S audit workbook','Use a training or safe office example to document three observable waste sources.',link('/library/glossary/','Glossary'))],
      exercise='Compare a baseline and one improved simulation run. Record WIP, lead time and output where provided, and explain one trade-off.',
      next=link('/learning-hub/#path-ci','Move on to continuous improvement')),
 dict(id='ci',title='Continuous improvement practitioners',purpose='Running kaizen, audits and structured problem solving.',goal='Define a problem with evidence, identify a plausible cause, test a countermeasure and make the result repeatable.',
      steps=[
        step('Learn',ct('kaizen-and-sustainment'),'Kaizen and sustainment','Start with a charter and baseline that separate symptoms from the target condition.',lean('kaizen-and-sustainment','1.2')),
        step('Learn',ct('standard-work'),'Standardized work','Use the standard as a comparison point, not a substitute for observing the work.',lean('standard-work','1.4')),
        step('Practise',app('rca-lab'),'Root Cause Analysis & Structured Problem Solving Lab','Use evidence in a case to test explanations before proposing an action.',link(tpl('root-cause-analysis-workbook'),'Root cause analysis workbook')),
        step('Apply',tpl('a3-problem-solving-report'),'A3 problem-solving report','Build a one-page record with baseline, cause, countermeasure and check.',link(tpl('5s-audit-workbook'),'5S audit workbook')),
        step('Sustain',art('why-improvements-slip-back'),'Why improvements slip back','Translate the change into a verification routine and an owner.')],
      exercise='Use a simulator or non-sensitive example. Complete an A3 with one tested countermeasure and a plan to verify whether the result holds.',
      next=link('/learning-hub/#path-quality','Deepen measurement and quality skills')),
 dict(id='engineers',title='Engineers',purpose='Flow, equipment, constraints and design decisions.',goal='Measure process performance with valid denominators, identify a constraint, and evaluate a practical technical change.',
      steps=[
        step('Learn',ct('oee-ooe-and-teep'),'OEE, OOE and TEEP','Separate the time bases before interpreting loss or availability.',lean('oee-ooe-and-teep','1.2')),
        step('Learn',ct('line-balancing'),'Line balancing','Estimate loading and locate the bottleneck before changing capacity.',lean('line-balancing','1.4')),
        step('Experiment',app('smed-changeover'),'SMED changeover game','Compare changeover interventions against a budget.',link(ct('jidoka'),'Jidoka')),
        step('Analyse',ct('theory-of-constraints'),'Theory of Constraints','Check whether the local change improves system throughput.',lean('theory-of-constraints','1.6')),
        step('Reliability',ct('total-productive-maintenance'),'Total Productive Maintenance','Consider equipment losses and upkeep before approving the change.',link(fw('dift-index'),'DIFT Downtime Index')),
        step('Validate',app('oee-lab'),'Production Effectiveness Lab','Evaluate measured production losses and verify the chosen denominator.',link(art('when-a-good-oee-hides-a-bad-week'),'When a good OEE hides a bad week'))],
      exercise='Identify the limiting operation in a simulated line, change one variable, and report OEE denominators and throughput before and after.',
      next=link('/learning-hub/#path-industrial','Explore industrial engineering experiments')),
 dict(id='operations',title='Operations managers',purpose='Flow, pull, daily routines and operating trade-offs.',goal='Connect delivery, WIP, quality, equipment, workforce and cost in the same operating decision.',
      steps=[
        step('Learn',ct('value-stream-mapping'),'Value stream mapping','Start by observing product-family flow and information between processes.',lean('value-stream-mapping','1.4')),
        step('Learn',ct('pull-kanban-and-heijunka'),'Pull, kanban and heijunka','Relate replenishment and work-in-process limits to real demand.',lean('pull-kanban-and-heijunka','1.4')),
        step('Experiment',app('heijunka-production-leveling'),'Heijunka production leveling game','Observe delivery and inventory under a different release policy.'),
        step('Practise',app('plant-manager'),'Plant Manager Simulator','Run a shift, review constraints and compare operational and financial KPIs.'),
        step('Apply',tpl('5s-audit-workbook'),'5S audit workbook','Turn the daily routine into an observable check; identify process ownership.',link('/assessment/','Operational excellence self-assessment'),link(art('when-kpi-reporting-becomes-a-liability'),'When KPI reporting becomes a liability'))],
      exercise='Run two comparable simulated shifts. Record delivery, production, quality and cost measures available in the simulator; explain why a single KPI is not enough.',
      next=link('/learning-hub/#path-leaders','Connect operations to strategy and investment')),
 dict(id='leaders',title='Senior leaders',purpose='Portfolio, business cases and sustainable results.',goal='Prioritize work against strategy, use evidence at decision gates, and distinguish promised benefits from results.',
      steps=[
        step('Read','/frameworks/','The Koobee Method overview','See how portfolio governance, execution and performance fit together.'),
        step('Learn',fw('g-framework'),'Dual-Funnel Stage-Gate System (G-Framework)','Examine the evidence required to select and deploy improvement projects.'),
        step('Practise',app('run-the-funnel'),'Run the Funnel game','Allocate limited resources, sequence projects, and observe pipeline consequences.'),
        step('Reflect',art('why-your-project-list-never-gets-shorter'),'Why your project list never gets shorter','Assess the cost of launching more than the system can finish.'),
        step('Decide',art('what-a-business-case-must-prove'),'What a business case must prove','Check assumptions, cost, benefits, risk and evidence.',link(tpl('a3-problem-solving-report'),'A3 problem-solving report')),
        step('Review','/assessment/','Operational excellence self-assessment','Consider maturity and the operating system, not isolated projects.',link(art('why-strategy-execution-fails'),'Why strategy execution fails'))],
      exercise='Use three hypothetical projects. Rank them by contribution to strategy, assumptions, resource demand and evidence; identify what gate evidence would change the ranking.',
      next=link('/leadership-case-studies/','Review leadership case studies')),
 dict(id='quality',title='Quality engineers',purpose='Trust the data before approving a process change.',goal='Validate a measurement system, distinguish process stability from capability, and preserve an evidence trail.',
      steps=[
        step('Learn','/six-sigma-sensei/green-belt/','Measurement system analysis','Read the measurement lesson before interpreting variation.',six('green.iii-e.can-the-gauge-be-trusted')),
        step('Practise',app('msa-lab'),'Measurement System Analysis Lab','Compare repeatability and reproducibility; do not trust the gauge merely because readings are numeric.'),
        step('Analyse',app('spc-lab'),'SPC & Process Capability Lab','Separate control limits from specification limits.',six('green.iii-f.capability-and-performance')),
        step('Experiment',app('doe-lab'),'Design of Experiments Lab','Compare settings while considering variation and confirmation.',link(tpl('root-cause-analysis-workbook'),'Root cause analysis workbook')),
        step('Apply',tpl('control-chart-template'),'Control chart template','Record the selected chart, assumptions and follow-up rule.')],
      exercise='Use included training data: verify the measurement system, check stability, then interpret capability only when justified. Document one limitation.',
      next=link('/learning-hub/#path-sixsigma','Compare the wider DMAIC and belt pathway')),
 dict(id='reliability',title='Maintenance & reliability practitioners',purpose='From condition evidence to well-prioritized maintenance.',goal='Distinguish failure risk from routine deterioration, evaluate maintenance strategies, and trace downtime and financial consequences.',
      steps=[
        step('Learn',ct('total-productive-maintenance'),'Total Productive Maintenance','Start with TPM and the relationship between equipment lifecycle and daily upkeep.',lean('total-productive-maintenance','1.6')),
        step('Analyse',app('reliability-lab'),'Reliability Engineering Lab','Use failure data and examine maintenance strategy, uncertainty and reliability metrics.'),
        step('Practise','/reliabilityworks/','ReliabilityWorks','Review condition, work planning, risk and performance in an industrial scenario.'),
        step('Apply',tpl('fmea-template'),'FMEA template','Identify a failure mode, effect, current controls and a proposed follow-up without changing actual plant safety decisions.',link(fw('dift-index'),'DIFT Downtime Index')),
        step('Review',art('when-a-good-oee-hides-a-bad-week'),'When a good OEE hides a bad week','Compare a maintenance improvement with production losses and downtime evidence.')],
      exercise='Choose a simulated asset. Record observed failure evidence, the work decision, the consequence and a follow-up observation to test the choice.',
      next=link(app('oee-lab'),'Examine equipment losses in the Production Effectiveness Lab')),
 dict(id='supervisors',title='Manufacturing supervisors',purpose='Shift leadership, standards, problem response and safety.',goal='Use daily standards and abnormality response to run a shift; communicate unresolved risks rather than optimizing one KPI.',
      steps=[
        step('Learn',ct('standard-work'),'Standardized work','Understand the practical standard for routine work before reacting to deviations.',lean('standard-work','1.4')),
        step('Learn',ct('jidoka'),'Jidoka','Learn the elements of stopping and fixing abnormalities.',lean('jidoka','1.4')),
        step('Practise',app('jidoka-andon'),'Jidoka at the Andon','Observe the consequence of stop, investigation and restart decisions.'),
        step('Practise',app('plant-manager'),'Plant Manager Simulator','Review the scheduled shift and identify issues to hand over.'),
        step('Apply',tpl('5s-audit-workbook'),'5S audit workbook','Create a practical daily verification check. Follow site-specific safety procedures in real work.',link(tpl('a3-problem-solving-report'),'A3 problem-solving report'))],
      exercise='Write a short simulated shift handover with the condition, action, owner and unresolved risk for each outstanding issue.',
      next=link('/learning-hub/#path-operations','Explore operational trade-offs at manager level')),
 dict(id='industrial',title='Industrial engineering students',purpose='System design and quantitative practice.',goal='Compare design alternatives using flow, capacity, inventory and uncertainty rather than a single local efficiency target.',
      steps=[
        step('Learn',ct('value-stream-mapping'),'Value stream mapping','Choose a product family, identify flow and map information.',lean('value-stream-mapping','1.5')),
        step('Learn',ct('line-balancing'),'Line balancing','Understand cycle, takt and production constraint time concepts.',lean('line-balancing','1.3')),
        step('Experiment',app('supply-chain-lab'),'Supply Chain & Inventory Optimization Lab','Compare inventory and service-level consequences of a decision.'),
        step('Analyse',app('monte-carlo-lab'),'Monte Carlo Simulation & Risk Lab','Explore how uncertainty changes the distribution of outcomes.'),
        step('Report',tpl('pugh-matrix'),'Pugh matrix','Compare alternative designs against defined criteria; state uncertainty.',link('/library/industry-metrics/','Industry Metrics'))],
      exercise='Define two simulated system alternatives. Hold comparable assumptions, record output, inventory and risk results, and recommend one with caveats.',
      next=link('/simulators/','Browse the Industrial Simulation Center')),
 dict(id='sixsigma',title='Six Sigma professionals',purpose='DMAIC, statistics and controlled experiments.',goal='Choose an appropriate study, interpret its evidence with assumptions, and connect the result to a measurable improvement project.',
      steps=[
        step('Define','/six-sigma-sensei/','Six Sigma Sensei belt pathways','Choose the belt matching your preparation; use the existing lessons and assessment requirements.',six('yellow.ii-b.the-project-charter')),
        step('Measure',app('msa-lab'),'Measurement System Analysis Lab','Establish measurement evidence before further analysis.',six('green.iii-e.can-the-gauge-be-trusted')),
        step('Analyse',app('statistical-engineering-lab'),'Applied Statistics & Analytics Lab','Select a method and interpret output in context.',six('green.iv-b.hypothesis-testing-basics')),
        step('Improve',app('precision-launch'),'Precision Launch Lab','Plan and interpret designed experiments in the context of process launch.',link(app('doe-lab'),'Design of Experiments Lab')),
        step('Control',app('spc-lab'),'SPC & Process Capability Lab','Check the stability of a simulated process and document control decisions.',link(tpl('control-chart-template'),'Control chart template'),link(tpl('a3-problem-solving-report'),'A3 problem-solving report'))],
      exercise='Use one of the included training datasets. Write a DMAIC outline documenting study choice, assumptions, statistical result, decision and verification plan.',
      next=link('/six-sigma-sensei/','Continue your selected belt curriculum')),
 dict(id='instructors',title='Instructors & corporate trainers',purpose='Teach concepts through guided, hands-on practice.',goal='Pair technical concepts with comparable experiments, structured observation and reflection, using the existing learning materials.',
      steps=[
        step('Prepare','/lean-sensei/','Lean Sensei course library','Choose an introductory lesson and identify the observable learning objective.',lean('eight-wastes-and-flow','1.3')),
        step('Demonstrate',app('lean-factory-floor'),'Lean Factory Floor','Guide a shared baseline and a single-factor improvement experiment.',link('/lean-games/help.html','Lean Games Helper Guides')),
        step('Discuss',app('one-piece-flow'),'One-piece flow vs batches','Have learners compare outcomes and explain why a change worked.'),
        step('Extend','/simulators/','Industrial Simulation Center','Find an appropriate focused lab and related supporting resources.',link('/learning-hub/engineering-lab/help.html','Engineering Lab guide')),
        step('Reflect',tpl('a3-problem-solving-report'),'A3 problem-solving report','Ask learners to document their observation and reasoning, rather than just a score.',link('/six-sigma-sensei/','Six Sigma Sensei'))],
      exercise='Prepare one learning objective, a baseline scenario, a comparison, and three debrief questions. Assess the reasoning against the objective independently.',
      next=link('/learning-hub/articles/','Choose relevant articles for the debrief')),
]
esc=lambda x:html.escape(str(x),quote=True)
def check(url):
 p=urlsplit(url); assert not p.netloc and p.path.startswith('/'),url
 dest=SITE/p.path.lstrip('/')
 if dest.is_dir():dest=dest/'index.html'
 assert dest.is_file(),url
 if p.fragment.startswith('/lesson/'):
  slug=p.path.split('/')[2];assert (slug,p.fragment.split('/')[-1]) in LEAN,url
 return url
def a(item):
 url,title,*meta=item; check(url)
 attrs=''
 if meta:
  kind,key,ident=meta
  attrs=f' data-pathway-kind="{esc(kind)}" data-pathway-key="{esc(key)}" data-pathway-lesson="{esc(ident)}"'
 return f'<a href="{esc(url)}"{attrs}>{esc(title)}</a>'
def card(p):
 i=p['id'];n=len(p['steps']); labels=''.join(f'<li><span class="path-step-kind">{esc(k)}</span><div>{a(main)}<p>{esc(note)}</p>'+(' <div class="path-related">Related: '+ ' <span aria-hidden="true">·</span> '.join(map(a,related))+'</div>' if related else '')+'</div></li>' for k,main,note,related in p['steps'])
 return f'''<article class="path-card" id="path-{i}" aria-labelledby="path-title-{i}">
 <p class="path-badge">{n} suggested steps</p>
 <h3 id="path-title-{i}">{esc(p['title'])}</h3>
 <p class="path-purpose">{esc(p['purpose'])}</p>
 <p class="path-goal"><strong>Learning objective</strong><br>{esc(p['goal'])}</p>
 <div class="path-start"><span>Recommended starting point</span>{a(p['steps'][0][1])}</div>
 <p class="path-progress" hidden aria-live="polite"></p>
 <details class="path-details"><summary>View the sequence and exercise</summary><ol class="path-sequence">{labels}</ol>
 <div class="path-exercise"><h4>Practical exercise</h4><p>{esc(p['exercise'])}</p></div>
 <div class="path-next"><strong>Suggested next step</strong>{a(p['next'])}</div></details>
</article>'''
def main():
 # Keep declared section and id, headings and all former links; never touch other HTML.
 s=HUB.read_text()
 orig=re.search(r'<section class="pk-sec" id="pathways".*?</section>',s,re.S).group()
 new=f'''<section class="pk-sec" id="pathways" aria-labelledby="h-paths"><div class="wrap">
  <p class="eyebrow">Learning pathways</p>
  <h2 id="h-paths" style="margin-top:10px">Where to start, by role</h2>
  <p class="lede path-intro">Choose a suggested sequence that matches your role or your next learning goal. Each combines learning, an experiment, reflection and practical resources. Start at any point; these are recommendations, not new prerequisites or courses.</p>
  <nav class="path-selector" aria-label="Choose a learning pathway">{''.join(f'<a href="#path-{p["id"]}">{esc(p["title"])}</a>' for p in PATHS)}</nav>
  <p class="path-disclaimer">Resources are free to access. Existing lesson progression and certificate rules still apply. Saved lesson marks, when available, reflect only your browser’s recorded progress for the specific linked lessons—not assessment mastery, project completion or credentials.</p>
  <div class="path-grid">{''.join(map(card,PATHS[:5]))}</div>
  <div class="path-special"><p class="eyebrow">Focused practice</p><h3>Specialist learning pathways</h3><p>Explore the responsibilities and technical decisions specific to your work.</p>
    <div class="path-grid">{''.join(map(card,PATHS[5:]))}</div>
  </div>
</div></section>'''
 oldlinks=set(re.findall(r'href="([^"]+)"',orig))
 newlinks=set(re.findall(r'href="([^"]+)"',new))
 assert oldlinks<=newlinks,oldlinks-newlinks
 s=s.replace(orig,new)
 if '/learning-hub/pathways.css' not in s: s=s.replace('</head>','<link rel="stylesheet" href="/learning-hub/pathways.css?v=1">\n</head>',1)
 if '/learning-hub/pathways.js' not in s:s=s.replace('</body>','<script src="/learning-hub/pathways.js?v=1" defer></script>\n</body>',1)
 HUB.write_text(s)
 print(f'Generated {len(PATHS)} pathways, {sum(len(p["steps"]) for p in PATHS)} sequence steps; preserved {len(oldlinks)} existing destinations.')
if __name__=='__main__':main()
