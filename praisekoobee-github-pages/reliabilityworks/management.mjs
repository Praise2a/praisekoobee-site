import {initializeEnterprise,syncFinance,annualFinance} from './enterprise.mjs?v=rw7'
import {periodMaintenance} from './maintenance-period.mjs?v=rw7'
import {accountInterplantStock,accountInterplantFinished} from './modeled-finance.mjs?v=rw7'
import {trackedOnHand} from './inventory.mjs?v=rw7'
import {liveMetrics} from './shutdown-live.mjs?v=rw7'
// Management and teaching modes are kept separate from the simulation's seeded equipment RNG.
export const modes=[
 {id:'academy',name:'Academy',desc:'Learn and practice 70 maintenance topics, with recorded assessments.',target:'Pass the lessons and applied assessments.',pages:['Academy','Equipment lab','Lifetime data','Statistics','Experiments']},
 {id:'equipment',name:'Equipment Laboratory',desc:'Inspect machinery, collect condition readings, diagnose and verify repairs.',target:'Complete an inspection, diagnosis and verified maintenance intervention.',pages:['Equipment lab','Condition monitoring','Diagnostic lab','Failure analysis','Work orders']},
 {id:'planner',name:'Maintenance Planner',desc:'Plan jobs, reserve material, level labor and freeze a weekly schedule.',target:'Complete planned work without missed schedules or unsafe release.',pages:['Planner','PM plans','Inspections','Work orders','Stores','Workforce','Shutdown']},
 {id:'open',name:'Open Simulator',desc:'Manage the whole facility and make operating, reliability and investment decisions.',target:'Meet the twelve annual management objectives.',pages:['Plant overview','Production','Asset register','Finance','Scorecard','Reports']},
 {id:'challenge',name:'Challenge Mode',desc:'Solve time-limited industrial cases with different resources and budgets.',target:'Meet the selected challenge objectives within the deadline.',pages:['Challenges','Plant overview','Work orders','Scorecard','Reports']},
 {id:'career',name:'Career Mode',desc:'Progress from maintenance trainee to corporate maintenance director.',target:'Earn verified practical competence, interviews, appraisals and promotion.',pages:['Career','Academy','Work orders','Scorecard','Corporate portfolio']}
]
const rows=[
 ['Maintenance trainee',0,'Observe equipment, report abnormalities and complete supervised tasks.','Which action is appropriate when you discover an abnormal machine condition?','Report and verify it under supervision','Ignore it until failure','Bypass the guard',0],
 ['Maintenance technician',500,'Perform authorized inspections and standard maintenance work.','What evidence closes a maintenance work order?','A spoken promise','Verified task, test and handback record','A scheduled date',1],
 ['Senior technician',1500,'Lead complex troubleshooting and coach technicians.','A replacement fails twice. What should you do?','Replace it repeatedly','Increase speed','Investigate the cause with evidence before choosing a remedy',2],
 ['Maintenance planner',3000,'Create job plans and verify tools, material, labor and hazards.','What should a ready job plan include?','Scope, qualified labor, parts, tools, hazards and acceptance criteria','Only a duration','Only the vendor name',0],
 ['Maintenance scheduler',5000,'Balance load and establish realistic frozen schedules.','How should emergency work affect a frozen schedule?','Hide the change','Record an approved exception and reschedule the displaced work','Assign every job at once',1],
 ['Maintenance supervisor',10000,'Authorize routine work, ensure permits and coach teams.','An isolation verification has not been completed. What do you do?','Start to meet the target','Accept a verbal shortcut','Hold the job until required authorization is verified',2],
 ['Predictive maintenance specialist',15000,'Select monitoring methods and interpret P–F evidence.','What is a useful condition monitoring interval?','A suitable interval shorter than the detectable warning window, validated by risk','Any annual interval','Only check after failure',0],
 ['Reliability engineer',25000,'Analyze lifetime evidence and improve maintenance policies.','How do you handle a surviving lifetime observation?','Discard it','Record as right-censored and include appropriately in analysis','Treat it as failed',1],
 ['Senior reliability engineer',40000,'Lead RCM, design-out and improvement projects.','What is the first step in choosing reliability actions?','Buy new technology','Use a single interval for all assets','Assess functions, failure consequences and applicable feasible tasks',2],
 ['Maintenance superintendent',75000,'Coordinate outages, capacity and departmental execution.','What makes a shutdown schedule feasible?','Dependencies, resources, materials, permits and realistic windows','Only the due date','A list without responsible persons',0],
 ['Maintenance manager',150000,'Own the site maintenance program, budget and annual performance.','A low-cost proposal increases safety risk. What should you do?','Approve for savings','Reject or mitigate the unacceptable risk before financial comparison','Ignore hazard review',1],
 ['Engineering manager',250000,'Manage capital projects, lifecycle performance and engineering standards.','How do you compare two investments of different lifetimes?','Use purchase price only','Use undiscounted savings only','Use lifecycle cash flows, discounting and comparable annual cost',2],
 ['Plant reliability manager',500000,'Set lifecycle strategy, risk priorities and plant reliability objectives.','Which evidence supports a sustainable reliability improvement?','A controlled baseline and sustained post-change results','An isolated good shift','Only a vendor claim',0],
 ['Regional maintenance manager',1000000,'Coordinate several plants, investment priorities and workforce development.','How should regional investment be prioritized?','By the loudest request','Risk-adjusted value and site constraints, with comparable evidence','Equal spending regardless of need',1],
 ['Corporate maintenance director',2500000,'Set enterprise policy, capital allocation, assurance and corporate performance.','What must an enterprise reliability strategy balance?','Only maintenance cost','Only output','Safety, reliability, production, finance, people and long-term asset value',2]
]
export const careerRoles=rows.map(([name,limit,duty,question,...choices],i)=>({rank:i,name,limit,duty,question,answers:choices.slice(0,3),correct:choices[3]}))
export const tiers=['Guided','Professional','Expert']
export const classifications=[[95,'Outstanding'],[90,'Excellent'],[80,'Very good'],[70,'Competent'],[60,'Developing'],[0,'Improvement required']]
const sum=a=>a.reduce((n,v)=>n+(Number.isFinite(v)?v:0),0),div=(a,b)=>b>0?a/b:null,clamp=v=>Math.max(0,Math.min(1,v)),closed=s=>s.orders.filter(o=>o.state===5&&!o.cancelled&&o.closed!=null)
const finite=v=>typeof v==='number'&&Number.isFinite(v)
const copy=v=>structuredClone(v)
export function ensureManagement(s){
 const previousRank=Math.max(0,Math.min(14,Math.floor((s.done?.length||0)/5),closed(s).length))
 const m=s.management??={mode:'open',rank:previousRank,rankHistory:[{h:s.h,rank:previousRank,reason:'Existing training and work record'}],reviews:[],approvals:[],interviews:[],development:[],portfolio:[],challengeHistory:[],experiments:[],decisionLog:[],targets:{},baseline:{availability:.86,oee:.68,pm:.62,backlogWeeks:8,emergency:.35,breakdownHours:null}}
 for(const [key,value] of Object.entries({mode:'open',rank:previousRank,rankHistory:[],reviews:[],approvals:[],interviews:[],development:[],portfolio:[],challengeHistory:[],experiments:[],decisionLog:[],targets:{},baseline:{availability:.86,oee:.68,pm:.62,backlogWeeks:8,emergency:.35,breakdownHours:null}}))if(m[key]==null)m[key]=value
 return m
}
export function modeProgress(s){
 const m=ensureManagement(s),done=closed(s),ins=(s.inspections||[]).length,diag=s.assets.reduce((n,a)=>n+(a.surveys?.length||0),0)
 switch(m.mode){
 case 'academy':return {label:'Lessons passed',value:(s.done||[]).length,target:70}
 case 'equipment':return {label:'Inspection, survey, verified work',value:Number(ins>0)+Number(diag>0)+Number(done.length>0),target:3}
 case 'planner':return {label:'Planned work completed',value:done.filter(o=>o.kind!=='Repair').length,target:10}
 case 'career':return {label:'Career level',value:m.rank+1,target:15}
 case 'challenge':return {label:'Challenge objectives met',value:m.challenge?.last?.met||0,target:m.challenge?.last?.total||1}
 default:return {label:'Simulated annual progress (hours)',value:Math.min(s.h,8760),target:8760}
 }
}
function riskSafety(s){
 // Derive compliance from observed work authorizations; optional safety module supplies incidents.
 const eligible=s.orders.filter(o=>o.state>=3&&o.start!=null)
 const missing=eligible.filter(o=>o.clearance==null||o.clearance>o.start).length
 const overdue=s.orders.filter(o=>o.state<5&&s.assets[o.i]?.critical&&o.due<s.h).length+s.assets.filter(a=>a.critical&&a.dueAt!=null&&a.dueAt+24<s.h&&!s.orders.some(o=>o.i===a.i&&o.state<5)).length
 const safetyRecords=s.rwRisk?.incidents||s.safety?.incidents||s.safetyIncidents||s.rwSafety?.incidents||[]
 const serious=missing+safetyRecords.filter(x=>x.serious===true||/serious|critical/i.test(String(x.severity))).length
 return {compliance:div(eligible.length-missing,eligible.length),overdue,serious}
}
const defaultTargets={availability:.95,oee:.85,pm:.95,schedule:.90,planned:.80,emergency:.10,backlogMin:2,backlogMax:4,breakdownReduction:.40,annualTonnes:120000,overdueSafety:0,safety:1}
export function indicators(s,engineKpi=[],enterprise={}){
 const m=ensureManagement(s),target={...defaultTargets,...m.targets},done=closed(s),started=s.orders.filter(o=>o.start!=null)
 const sf=riskSafety(s),totalCost=sum(s.cost),annualBudget=Object.hasOwn(enterprise,'assessmentBudget')?enterprise.assessmentBudget:s.budget,availableCapacity=(s.capacity?.shift??8)*(s.capacity?.days??5)*(s.capacity?.utilization??75)/100*s.staff.filter(t=>t.contractEnd==null&&t.trade<3&&!t.resigned).length
 const backlogHours=sum(s.orders.filter(o=>o.state<5).map(o=>o.duration??(o.kind==='Repair'?8:4)))
 let onSchedule=0,scheduleTotal=0
 for(const [w,entries] of Object.entries(s.frozen||{}))if(Number(w)+168<=s.h)for(const entry of entries){scheduleTotal++;const o=s.orders.find(o=>o.id===entry.id);if(o?.state===5&&o.closed<=Number(w)+168&&o.start>=Number(w))onSchedule++}
 const shortage=(s.stock||[]).filter(x=>x<=0).length,stockAvailability=div((s.stock||[]).length-shortage,(s.stock||[]).length)
 const skills=s.staff.filter(t=>t.contractEnd==null&&!t.resigned)
 const baseline=m.baseline.breakdownHours;const breakdown=enterprise.unplannedDowntime??null
 const measure=(key,fallback)=>Object.hasOwn(enterprise,key)?enterprise[key]:fallback
 const av=measure('availability',engineKpi[0]??div(s.run,10*s.h)),oee=measure('oee',engineKpi[3]??div(s.good,18*s.h))
 const maintenance=Object.hasOwn(enterprise,'pm')&&Object.hasOwn(enterprise,'plannedMaintenance')&&Object.hasOwn(enterprise,'emergencyMaintenance')?null:periodMaintenance(s,0,s.h)
 const actual={
  availability:av,oee,pm:measure('pm',maintenance?.pm??null),schedule:measure('schedule',div(onSchedule,scheduleTotal)),
  planned:measure('plannedMaintenance',maintenance?.plannedMaintenance??null),emergency:measure('emergencyMaintenance',maintenance?.emergencyMaintenance??null),
  backlog:measure('backlogWeeks',div(backlogHours,availableCapacity)),breakdownReduction:s.h>0&&finite(baseline)&&baseline>0&&finite(breakdown)?1-breakdown/(baseline*Math.min(1,s.h/8760)):null,
  expenditure:measure('assessmentExpenditure',s.h>0||totalCost>0?totalCost:null),production:s.h>0?s.good:null,overdueSafety:measure('overdueSafety',sf.overdue),safety:measure('safety',sf.compliance),
  stockAvailability,skillDevelopment:div(skills.filter(t=>t.skill>=3).length,skills.length),lessonProgress:div((s.done||[]).length,70),
  firstTimeFix:enterprise.firstTimeFix??null,meanDowntime:enterprise.meanDowntime??null,activeOrders:s.orders.filter(o=>o.state<5).length,
  serious:measure('serious',sf.serious),annualBudget,backlogHours,completedOrders:done.length,startedOrders:started.length
 }
 const prorated=target.annualTonnes*(s.h/8760)
 const objective=[
  ['Operational availability',actual.availability,target.availability,'min','%'],
  ['Overall equipment effectiveness',actual.oee,target.oee,'min','%'],
  ['PM compliance',actual.pm,target.pm,'min','%'],
  ['Schedule compliance',actual.schedule,target.schedule,'min','%'],
  ['Planned maintenance',actual.planned,target.planned,'min','%'],
  ['Emergency maintenance share',actual.emergency,target.emergency,'max','%'],
  ['Backlog (weeks)',actual.backlog,[target.backlogMin,target.backlogMax],'range','weeks'],
  ['Breakdown hours reduction',actual.breakdownReduction,target.breakdownReduction,'min','%'],
  ['Maintenance expenditure',actual.expenditure,annualBudget,'max','$'],
  ['Good production to date',actual.production,prorated,'min','t'],
  ['Overdue critical maintenance',actual.overdueSafety,target.overdueSafety,'max','count'],
  ['Mandatory safety compliance',actual.safety,target.safety,'min','%']
 ].map(([label,a,t,direction,unit])=>({label,actual:a,target:t,direction,unit,score:targetScore(a,t,direction)}))
 return {actual,objective,target}
}
export function targetScore(actual,target,direction){
 if(!finite(actual)||actual<0&&direction!=='min')return null
 if(direction==='range'){
  const [min,max]=target
  return actual>=min&&actual<=max?1:actual<min?clamp(actual/min):clamp(max/actual)
 }
 if(!finite(target))return null
 if(direction==='max')return actual<=target?1:target===0?0:clamp(target/actual)
 if(target===0)return actual>=0?1:0
 return clamp(actual/target)
}
export function scorecard(s,engineKpi=[],enterprise={}){
 const {actual,objective,target}=indicators(s,engineKpi,enterprise)
 const O=i=>objective[i].score
 const categories=[
 ['Equipment reliability',20,[O(0),O(7)]],
 ['Safety & regulatory compliance',20,[O(10),O(11)]],
 ['Maintenance effectiveness',15,[O(2),O(4),O(5),targetScore(actual.firstTimeFix,.95,'min')]],
 ['Financial performance',15,[O(8)]],
 ['Production support',10,[O(1),O(9)]],
 ['Planning & scheduling',10,[O(3),O(6)]],
 ['Inventory management',5,[targetScore(actual.stockAvailability,1,'min')]],
 ['Workforce development',5,[targetScore(actual.skillDevelopment,.85,'min'),targetScore(actual.lessonProgress,1,'min')]]
 ].map(([name,weight,criteria])=>{const present=criteria.filter(finite),score=present.length?sum(present)/present.length:null;return {name,weight,criteria:criteria.length,evidence:present.length,score,points:score==null?null:score*weight}})
 const possible=sum(categories.filter(c=>c.score!=null).map(c=>c.weight)),coverage=sum(categories.map(c=>c.weight*c.evidence/c.criteria)),points=sum(categories.map(c=>c.points))
 let score=possible?100*points/possible:null
 if(actual.serious&&score!=null)score=Math.min(score,59.99)
 const grade=score==null?'Not yet assessed':classifications.find(([n])=>score>=n)?.[1]
 return {score,grade,coverage,provisional:coverage<99.999||s.h<8760,actual,objective,categories,serious:actual.serious,targets:target}
}
export function setTargets(s,t){
 const m=ensureManagement(s)
 if(!Object.entries(t).every(([k,v])=>Object.hasOwn(defaultTargets,k)&&finite(v)&&v>=0))return 'Invalid target.'
 if(Object.entries(t).some(([k,v])=>['availability','oee','pm','schedule','planned','emergency','breakdownReduction','safety'].includes(k)&&v>1))return 'Percentage targets must be 0–100%.'
 const result={...defaultTargets,...m.targets,...t}
 if(result.backlogMin>result.backlogMax||result.annualTonnes<=0||result.safety!==1||result.overdueSafety!==0)return 'Keep 100% safety compliance and zero overdue safety-critical work; enter valid ranges.'
 m.targets={...m.targets,...t};return ''
}
export function recordAppraisal(s,card,reason='Management review'){
 const m=ensureManagement(s);m.reviews.push({h:s.h,rank:m.rank,reason,calculationVersion:2,scope:card.scope||'campaign-to-date',score:card.score,coverage:card.coverage,grade:card.grade,serious:card.serious,actual:card.actual,categories:card.categories,provisional:card.provisional,year:card.year,periodFrom:card.periodFrom,periodTo:card.periodTo,measuredHours:card.measuredHours,periodMetrics:card.periodMetrics,objective:card.objective.map(o=>({label:o.label,actual:o.actual,target:o.target,unit:o.unit,direction:o.direction,score:o.score}))});return m.reviews.at(-1)
}
export function promotionRequirements(s,card){
 const m=ensureManagement(s),next=m.rank+1,passed=(s.done||[]).length,work=closed(s).length
 if(next>=careerRoles.length)return []
 const r=[['Passed distinct lessons',passed,next*5,passed>=next*5],['Verified closed work orders',work,next,work>=next],['Passed role interview',m.interviews.some(i=>i.rank===next&&i.passed)?1:0,1,m.interviews.some(i=>i.rank===next&&i.passed)]]
 if(next>=5)r.push(['Simulated serious safety breaches',riskSafety(s).serious,0,!riskSafety(s).serious],['Performance review score',card.score,70,card.score>=70&&card.coverage>=40])
 if(next>=9)r.push(['Verified development objectives',m.development.filter(d=>d.done).length,1,m.development.some(d=>d.done)])
 if(next>=13)r.push(['Management appraisals recorded',m.reviews.filter(r=>r.calculationVersion>=2).length,2,m.reviews.filter(r=>r.calculationVersion>=2).length>=2])
 // Role portfolio, based on the relevant live records, in addition to lesson passes.
 const risk=s.rwRisk||{},practice=Object.values(s.academyPracticum||{}).filter(p=>p.attempts?.some(x=>x.score>=80)).length
 const req=(name,actual,target=1)=>r.push([name,actual,target,actual>=target])
 const surveys=s.assets.reduce((n,a)=>n+(a.surveys?.length||0),0)
 switch(next){
 case 2:req('Recorded equipment condition survey',surveys);break
 case 3:req('Verified planned work with documented scope',closed(s).filter(o=>o.scope&&o.kind!=='Repair').length);break
 case 4:req('Frozen maintenance schedule',Object.keys(s.frozen||{}).length);break
 case 5:req('Confirmed simulated task handback',(risk.permits||[]).filter(p=>p.status==='Handback verified').length);break
 case 6:req('Independent condition surveys',surveys,2);req('Recorded P–F study',(s.academyRuns||[]).filter(x=>x.kind==='pf').length);break
 case 7:req('Statistical study and lifetime evidence',(s.academyRuns||[]).filter(x=>x.kind==='statistics').length,2);req('Graded live practical evidence',practice);break
 case 8:req('RCM decision record',risk.rcm?.length||0);req('Closed root cause or verified corrective action',(risk.investigations||[]).filter(x=>x.closed).length+(s.tasks||[]).filter(x=>x.closed).length);break
 case 9:req('Turnaround handback or published maintenance schedule',Number(!!risk.shutdown?.recommissioned)+Object.keys(s.frozen||{}).length);req('Verified departmental jobs',work,10);break
 case 10:req('Management appraisal',m.reviews.length);r.push(['Expenditure within approved budget',sum(s.cost),s.budget,sum(s.cost)<=s.budget]);break
 case 11:req('Approved capital or life-cycle investment decision',s.enterprise?.capitalProjects?.length||0);break
 case 12:req('Controlled baseline comparison',Number(!!m.baselineScenario?.result));req('Graded live practical evidence',practice,3);break
 case 13:req('Confirmed improvement experiment',(s.experimentRecords||[]).filter(x=>x.confirmation||x.adopted).length);req('Verified development objectives',m.development.filter(d=>d.done).length,2);break
 case 14:req('Regional manufacturing sites commissioned',m.portfolio.length);req('Recorded interplant resource allocation',m.decisionLog.filter(x=>/transfer/i.test(x.type)).length);break
 }

 return r.map(([label,actual,target,met])=>({label,actual,target,met}))
}
export function interview(s,index){
 const m=ensureManagement(s),rank=m.rank+1,role=careerRoles[rank];if(!role)return false
 const passed=index===role.correct;m.interviews.push({h:s.h,rank,index,passed});return passed
}
export function promote(s,card){
 const m=ensureManagement(s)
 if(m.rank>=14)return 'You have reached corporate director.'
 if(!promotionRequirements(s,card).every(r=>r.met))return 'Complete every promotion requirement first.'
 m.rank++;m.rankHistory.push({h:s.h,rank:m.rank,reason:'Verified training, work, interview and performance review',signedBy:careerRoles[m.rank+1]?.name||'Chief Operating Officer'});recordAppraisal(s,card,'Promotion appraisal');return ''
}
export function addDevelopment(s,text,due,lesson){
 const m=ensureManagement(s)
 if(typeof text!=='string'||!text.trim()||text.length>160||!Number.isInteger(due)||due<s.h||!Number.isInteger(lesson)||lesson<0||lesson>=70)return 'Enter an objective, future hour and linked lesson.'
 m.development.push({id:m.development.length+1,text:text.trim(),due,lesson,assigned:s.h,done:false});return ''
}
export function completeDevelopment(s,id){
 const m=ensureManagement(s),d=m.development.find(d=>d.id===id)
 if(!d||d.done)return 'Select an open objective.'
 if(!(s.done||[]).includes(d.lesson))return 'Complete the linked competency lesson first.'
 d.done=true;d.closed=s.h;return ''
}
export function authorize(s,key,amount,requiredRank=0){
 const m=ensureManagement(s)
 if(m.mode!=='career')return {ok:true}
 if(!finite(amount)||amount<0||!Number.isInteger(requiredRank)||requiredRank<0||requiredRank>=careerRoles.length)return {ok:false,reason:'Invalid requested amount.'}
 const role=careerRoles[m.rank]
 if(m.rank>=requiredRank&&amount<=role.limit)return {ok:true,approver:role.name}
 const found=m.approvals.findLast(x=>x.key===key&&x.amount===amount&&(x.requiredRank??requiredRank)===requiredRank&&x.used==null&&x.status!=='Rejected')
 if(found?.status==='Approved'){found.used=s.h;return {ok:true,approver:found.approver}}
 if(found?.status==='Pending')return {ok:false,reason:'Approval is pending. Review it in Career.'}
 const next=careerRoles.find(r=>r.rank>m.rank&&r.rank>=requiredRank&&r.limit>=amount)
 if(!next)return {ok:false,reason:'Request exceeds corporate authority.'}
 m.approvals.push({id:m.approvals.length+1,key,amount,requiredRank,requested:s.h,requester:role.name,approver:next.name,status:'Pending',used:null})
 return {ok:false,reason:'Escalated to '+next.name+'. Review the approval in Career, then retry the decision.'}
}
export function reviewApproval(s,id,approve){
 const m=ensureManagement(s),r=m.approvals.find(x=>x.id===id)
 if(!r||r.status!=='Pending')return 'Choose a pending request.'
 if(approve&&r.amount>s.budget-sum(s.cost))return 'Simulated approver cannot authorize expenditure beyond the available budget.'
 r.status=approve?'Approved':'Rejected';r.reviewed=s.h;return ''
}
export const challengeSpecs=[
 ['breakdown','The breakdown crisis',96,250000,'Restore three faulted assets without releasing unsafe work.'],
 ['pm','The overdue PM backlog',168,250000,'Recover the overdue PM backlog; complete at least eight overdue jobs.'],
 ['spare','The missing spare',96,120000,'Restore the faulted machine after replenishing the missing component.'],
 ['vibration','The mysterious vibration',96,150000,'Gather diagnostic evidence and complete a verified intervention.'],
 ['recurring','The recurring failure',168,180000,'Investigate repeated breakdown evidence and complete a corrective action.'],
 ['budget','The maintenance budget cut',720,100000,'Maintain plant operation within a sharply reduced budget.'],
 ['supplier','The unreliable supplier',168,150000,'Replace suspect supply with a verified received lot and usable stock.'],
 ['shutdown','The 72-hour shutdown',72,350000,'Plan and execute the dedicated shutdown safely within its constraints.'],
 ['aging','The aging production line',336,250000,'Improve the selected line’s health by verified maintenance and replacement.'],
 ['predictive','The predictive maintenance investment',336,200000,'Apply a predictive monitoring plan and measure its outcomes.'],
 ['understaffed','The understaffed department',336,140000,'Restore active staffing capacity and develop the workforce.'],
 ['bottleneck','The production bottleneck',168,150000,'Restore the constrained line and recover lost production.'],
 ['safety','The safety audit',168,150000,'Clear critical overdue work with documented safety authorization.'],
 ['turnaround','The reliability turnaround',720,300000,'Improve operational availability while controlling reactive maintenance.'],
 ['annual','The annual maintenance challenge',8760,1500000,'Achieve all twelve management objectives within the annual budget.']
].map(([id,name,duration,budget,desc])=>({id,name,duration,budget,desc}))
export const challengeCoaching={
 breakdown:'Prioritize stopped assets by line impact and consequence, reserve parts, schedule qualified crew and verify restoration.',
 pm:'Plan the oldest and critical obligations first. Monitor the actual verified backlog rather than requests alone.',
 spare:'Identify the failed component, order or locate available stock, then document actual issue and verified restoration.',
 vibration:'Capture a condition survey before intervention; confirm the repair in the CMMS and compare condition trends.',
 recurring:'Open a live RCA, record the physical evidence, link corrective work and collect post-intervention operating exposure before closure.',
 budget:'Use the actual availability and spending measures together. Protect critical tasks, correct interruptions promptly and review resources before spending.',
 supplier:'Use an alternate qualified bearing supplier, release only inspected accepted quantities and preserve lot traceability.',
 shutdown:'Use the live 85-activity WBS, mobilize trades, confirm materials and permits, resolve dependency and schedule conflicts. A safe late handback is distinct from achieving 72 hours.',
 aging:'Use condition evidence and restorative scopes on the affected line; confirm verified work and compare average health.',
 predictive:'Configure a monitoring plan, document the survey and verify the condition intervention. Compare before/after readings.',
 understaffed:'Recruit qualified people and review active availability and trade coverage, not only nominal head count.',
 bottleneck:'Recover actual good tonnes on the affected line; inspect other stoppages and allocate operating time after verified restoration.',
 safety:'Every declared hazard needs a task permit and verified handback; recover critical overdue work without shortcuts.',
 turnaround:'Restore stopped equipment promptly, prevent recurrence, and sustain operating availability through actual operating hours.',
 annual:'Use the annual scorecard and dated transactions to track each objective; review budget, backlog, availability and workforce throughout the campaign.'
}
export function configureChallenge(s,id,difficulty,{fault,request,log,health}){
 const c=challengeSpecs.find(x=>x.id===id)
 if(!c||!Number.isInteger(difficulty)||difficulty<0||difficulty>2)return 'Invalid challenge.'
 const m=ensureManagement(s);m.mode='challenge'
 const multiplier=[1.5,1,.8][difficulty],budgetFactor=[1.2,1,.85][difficulty]
 // Documented scenario conditions; seeded variation chooses different assets within each scenario.
 const rng=()=>{s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/2**32}
 const pick=()=>Math.floor(rng()*100),asset=pick(),line=Math.floor(asset/10),group=s.assets.slice(line*10,line*10+10)
 s.budget=Math.round(c.budget*budgetFactor)
 const affected=[]
 const mark=a=>{if(!affected.includes(a.i)){affected.push(a.i);fault(s,a)}}
 const makeDue=a=>{a.dueAt=s.h-48;a.age=Math.max(a.age,a.interval+48);const o=request(s,a.i);affected.push(a.i);return o}
 if(id==='breakdown'){for(let i=0;i<3+difficulty;i++)mark(s.assets[(asset+i*13)%100])}
 if(id==='pm'){for(let k=0;k<12+4*difficulty;k++)makeDue(s.assets[(asset+k)%100])}
 if(id==='spare'){mark(s.assets[asset]);const o=s.orders.find(o=>o.i===asset&&o.state<5);s.stock[o.part]=0}
 if(id==='vibration'){s.assets[asset].wear[0]=88;makeDue(s.assets[asset])}
 if(id==='recurring'){const a=s.assets[asset];mark(a);a.lives.push(250,230,210);a.fail+=2;s.fail+=2;log(s,'Scenario history: two earlier failures require investigation.')}
 if(id==='supplier'){s.suspended={0:true};s.stock[0]=0;mark(s.assets[asset])}
 if(id==='shutdown'){for(const a of group)affected.push(a.i)} // the 85-activity turnaround creates its own linked work orders
 if(id==='aging'){for(const a of group){a.wear=a.wear.map((_,j)=>72+j+Math.round(rng()*8));a.age=a.interval;makeDue(a)}}
 if(id==='predictive'){s.assets[asset].wear[0]=78;makeDue(s.assets[asset])}
 if(id==='understaffed'){for(let j=0;j<4+difficulty;j++)s.staff[j].away=s.h+120;for(const a of group.slice(0,3))makeDue(a)}
 if(id==='bottleneck'){mark(s.assets[asset])}
 if(id==='safety'){for(const a of s.assets.filter(a=>a.critical).slice(0,4+difficulty)){const o=makeDue(a);o.safetyHazards=a.i%10===4?[0,1,2]:[0,2];o.manual=true;o.hazardEvidence='Challenge audit: guarding and stored-energy controls; electrical verification for welders.'}}
 if(id==='turnaround'){for(let k=0;k<3+difficulty;k++)mark(s.assets[(asset+k*11)%100])}
 m.challenge={id,difficulty,start:s.h,deadline:s.h+Math.round(c.duration*(id==='annual'||id==='shutdown'?1:multiplier)),budget:s.budget,asset,line,affected,initialHealth:group.reduce((n,a)=>n+health(a),0)/group.length,initialCost:sum(s.cost),initialStaff:s.staff.length,initialFixed:s.fixed,initialPM:s.pm,initialGood:s.good,initialLineGood:s.enterprise?.production?.lines?.[line]?.good||0,initialFail:s.fail,status:'Active'}
 log(s,'Challenge opened · '+c.name+' · '+tiers[difficulty])
 return ''
}
export function challengeProgress(s,card){
 const m=ensureManagement(s),c=m.challenge;if(!c)return null
 if(c.status!=='Active'&&c.last?.status===c.status)return c.last
 const same=s.assets.slice(c.line*10,c.line*10+10),done=closed(s).filter(o=>o.closed>=c.start),good=s.good-c.initialGood,spent=sum(s.cost)-c.initialCost
 const ok=(name,actual,target,met)=>({name,actual,target,met:!!met}),affected=c.affected.map(i=>s.assets[i]),cleared=affected.filter(a=>!a.stop&&a.dueAt==null&&done.some(o=>o.i===a.i&&o.closed>=c.start)).length
 const verified=a=>done.some(o=>o.i===a.i&&o.closed>=c.start),health=a=>Math.max(0,100-Math.max(...a.wear)),av=card.actual.availability??0,hrs=Math.max(1,s.h-c.start)
 let tests=[ok('Expenditure within challenge budget',spent,c.budget,spent<=c.budget),ok('No serious simulated safety breach',card.serious,0,card.serious===0)]
 switch(c.id){
 case 'breakdown':tests.push(ok('Faulted assets returned to service',affected.filter(a=>!a.stop).length,affected.length,affected.every(a=>!a.stop)));break
 case 'pm':tests.push(ok('Backlog assets cleared',cleared,Math.ceil(c.affected.length*.75),cleared>=Math.ceil(c.affected.length*.75)),ok('Completed PM jobs',s.pm-c.initialPM,8,s.pm-c.initialPM>=8));break
 case 'spare':tests.push(ok('Verified restoration',Number(!s.assets[c.asset].stop),1,!s.assets[c.asset].stop),ok('Replacement material consumed',done.filter(o=>o.i===c.asset&&o.actualMaterials?.some(m=>m.qty>0)).length,1,done.some(o=>o.i===c.asset&&o.actualMaterials?.some(m=>m.qty>0))));break
 case 'vibration':tests.push(ok('Condition surveys',s.assets[c.asset].surveys?.length||0,1,(s.assets[c.asset].surveys?.length||0)>0),ok('Verified work',done.filter(o=>o.i===c.asset).length,1,done.some(o=>o.i===c.asset)));break
 case 'recurring':tests.push(ok('Corrective action verified',(s.rwRisk?.investigations||[]).filter(t=>t.i===c.asset&&!t.trainingScenario&&t.verified&&t.closed).length,1,!!s.rwRisk?.investigations?.some(t=>t.i===c.asset&&!t.trainingScenario&&t.verified&&t.closed)),ok('Asset restored',Number(!s.assets[c.asset].stop),1,!s.assets[c.asset].stop));break
 case 'budget':tests.push(ok('Availability',av,.90,av>=.90),ok('Completed simulated period',hrs,c.deadline-c.start,s.h>=c.deadline));break
 case 'supplier':{const lots=(s.deliveries||[]).filter(d=>d.part===0&&d.v!=null&&d.v!==0&&d.received&&d.accepted>0&&d.arrived>=c.start);tests.push(ok('Inspected bearing lot from an alternative supplier',lots.length,1,lots.length>0),ok('Usable bearing stock',s.stock[0],1,s.stock[0]>0));break}
 case 'shutdown':{const sh=s.rwRisk?.shutdown,x=sh?.live?liveMetrics(s,sh):null;tests.push(ok('Live verified CMMS activities',x?.completed??0,85,x?.completed===85),ok('Live shutdown handback verified',Number(!!x?.accepted),1,!!x?.accepted),ok('Live shutdown within window (h)',x?.elapsed??null,72,x!=null&&x.elapsed<=72),ok('Live shutdown direct cost within budget',x?.ac??null,c.budget,x!=null&&x.ac<=c.budget));break}
 case 'aging':{const h=same.reduce((n,a)=>n+health(a),0)/same.length;tests.push(ok('Average line health improvement',h-c.initialHealth,15,h-c.initialHealth>=15),ok('Verified line jobs',done.filter(o=>same.some(a=>a.i===o.i)).length,4,done.filter(o=>same.some(a=>a.i===o.i)).length>=4));break}
 case 'predictive':{const a=s.assets[c.asset],plan=!!a.plan||a.policy===1,surveys=a.surveys?.length||0;tests.push(ok('Monitoring plan in service',Number(plan),1,plan),ok('Diagnostic survey',surveys,1,surveys>0),ok('Condition intervention verified',Number(verified(a)),1,verified(a)));break}
 case 'understaffed':tests.push(ok('Staff recruitment',s.staff.length-c.initialStaff,2,s.staff.length>=c.initialStaff+2),ok('Qualified skilled staff',s.staff.filter(t=>t.skill>=3&&!t.resigned&&t.away<=s.h&&(t.contractEnd==null||t.contractEnd>s.h)).length,6,s.staff.filter(t=>t.skill>=3&&!t.resigned&&t.away<=s.h&&(t.contractEnd==null||t.contractEnd>s.h)).length>=6));break
 case 'bottleneck':tests.push(ok('Constrained machine restored',Number(!s.assets[c.asset].stop),1,!s.assets[c.asset].stop),ok('Good output recovered on affected line (tonnes)',(s.enterprise?.production?.lines?.[c.line]?.good||0)-(c.initialLineGood||0),100,(s.enterprise?.production?.lines?.[c.line]?.good||0)-(c.initialLineGood||0)>=100));break
 case 'safety':tests.push(ok('Critical outstanding work',card.actual.overdueSafety,0,card.actual.overdueSafety===0),ok('Critical work with documented permit handback',affected.filter(a=>!a.stop&&done.some(o=>o.i===a.i&&(s.rwRisk?.permits||[]).some(p=>p.wo===o.id&&p.status==='Handback verified'))).length,affected.length,affected.every(a=>!a.stop&&done.some(o=>o.i===a.i&&(s.rwRisk?.permits||[]).some(p=>p.wo===o.id&&p.status==='Handback verified')))),ok('Recorded safety compliance',card.actual.safety,1,card.actual.safety===1));break
 case 'turnaround':tests.push(ok('Operational availability',av,.95,av>=.95),ok('Stopped assets cleared',affected.filter(a=>!a.stop).length,affected.length,affected.every(a=>!a.stop)),ok('Elapsed operating period',hrs,168,hrs>=168));break
 case 'annual':tests.push(...card.objective.map(o=>ok(o.label,o.actual,o.target,o.score===1)),ok('One simulated year',s.h-c.start,8760,s.h-c.start>=8760));break
 }
 const met=tests.filter(t=>t.met).length,all=met===tests.length,expired=s.h>=c.deadline
 if(c.status==='Active'&&(all||expired||card.serious||spent>c.budget)){
  c.status=all&&s.h<=c.deadline?'Passed':'Not met';c.finished=s.h
  m.challengeHistory.push({id:c.id,difficulty:c.difficulty,at:s.h,status:c.status,met,total:tests.length,score:100*met/tests.length})
 }
 const result={status:c.status,met,total:tests.length,score:100*met/tests.length,tests,remaining:Math.max(0,c.deadline-s.h),spent,coaching:challengeCoaching[c.id]}
 c.last=result;return result
}
export function managementTick(s,card){
 const m=ensureManagement(s)
 if(m.challenge?.status==='Active')challengeProgress(s,card)
 // Annual appraisals are issued only by annualReview using measured year-boundary snapshots.
}
export function commissionPlant(s,create,name){
 const m=ensureManagement(s)
 if(m.portfolio.length>=4)return 'Maximum four additional regional sites in this browser campaign.'
 if(m.mode==='career'&&m.rank<13)return 'Regional director authorization is required.'
 const title=String(name).trim()
 if(!title||title.length>60||m.portfolio.some(p=>p.name===title))return 'Enter a unique plant name.'
 const plant=create(new Date(Date.parse(s.start+'T00:00Z')+Math.floor(s.h/24)*86400000).toISOString().slice(0,10),(s.initial+7919*(m.portfolio.length+1))>>>0)
 delete plant.management;plant.auto=true;plant.pause=false;plant.minute=s.minute||0
 m.portfolio.push({id:m.portfolio.length+1,name:title,commissioned:s.h,campaign:plant});return ''
}
export function advancePortfolio(s,step){
 const m=s.management;if(!m?.portfolio?.length)return
 for(const p of m.portfolio)step(p.campaign)
}
export function transferCapital(s,from,to,amount){
 const m=ensureManagement(s),get=i=>i===0?s:m.portfolio.find(p=>p.id===i)?.campaign,a=get(from),b=get(to)
 if(m.mode==='career'&&m.rank<13)return 'Regional or corporate authorization is required.'
 if(!a||!b||a===b||!finite(amount)||amount<=0||amount>a.budget-sum(a.cost))return 'Select different sites and an amount within available budget.'
 if(m.mode==='career'&&amount>careerRoles[m.rank].limit)return 'Transfer exceeds this role’s delegated authority.';initializeEnterprise(a);initializeEnterprise(b);syncFinance(a);syncFinance(b);const donor=annualFinance(a);if(donor.budget==null||donor.actual==null||amount>Math.max(0,donor.budget-donor.actual))return 'Transfer only funds remaining in the measured current-year appropriation.';a.budget-=amount;b.budget+=amount;syncFinance(a);syncFinance(b);m.decisionLog.push({h:s.h,type:'Capital transfer',from,to,amount});return ''
}
export function transferStock(s,from,to,part,qty){
 const m=ensureManagement(s),get=i=>i===0?s:m.portfolio.find(p=>p.id===i)?.campaign,a=get(from),b=get(to),reserved=a?.orders.filter(o=>o.part===part&&o.reserved&&o.state<3).length||0
 if(m.mode==='career'&&m.rank<13)return 'Regional or corporate authorization is required.'
 if(!a||!b||a===b||!Number.isInteger(part)||part<0||part>=a.stock.length||!Number.isInteger(qty)||qty<1||a.stock[part]-reserved<qty)return 'Insufficient unreserved stock or invalid transfer.'
 if(a.stock[part]-reserved-trackedOnHand(a,part).length<qty)return 'Transfer only untagged, unreserved family stock. Serialized stock must retain its traceability.'
 initializeEnterprise(a);initializeEnterprise(b);accountInterplantStock(a,b,part,qty)
 a.stock[part]-=qty;b.stock[part]+=qty;m.decisionLog.push({h:s.h,type:'Interplant material transfer',from,to,part,qty});return ''
}
export function transferFinished(s,from,to,product,qty){
 const m=ensureManagement(s),get=i=>i===0?s:m.portfolio.find(p=>p.id===i)?.campaign,a=get(from),b=get(to)
 if(m.mode==='career'&&m.rank<13)return 'Regional or corporate authorization is required.'
 if(!a||!b||a===b||!Number.isInteger(product)||product<0||product>2||!Number.isFinite(qty)||qty<=0)return 'Select different plants, valid product and positive tonnes.'
 const ea=initializeEnterprise(a),eb=initializeEnterprise(b),reserved=sum(ea.orders.filter(o=>o.product===product).map(o=>o.reserved||0))
 if(ea.finished[product]-reserved+1e-10<qty)return 'Insufficient unreserved finished stock.'
 accountInterplantFinished(a,b,product,qty);ea.finished[product]-=qty;eb.finished[product]+=qty
 m.decisionLog.push({h:s.h,type:'Interplant finished goods transfer',from,to,product,qty});return ''
}
export function capitalRequest(s,site,{title,amount,annualSavings,years,risk}){
 const m=ensureManagement(s),p=site===0?s:m.portfolio.find(p=>p.id===site)?.campaign
 if(!p||typeof title!=='string'||!title.trim()||title.trim().length>100||![amount,annualSavings,years,risk].every(Number.isFinite)||amount<=0||annualSavings<0||!Number.isInteger(years)||years<1||years>20||risk<1||risk>5)return 'Choose a site, proposal, positive amount, years 1–20 and risk rating 1–5.'
 const npv=annualSavings*(1-1.1**(-years))/.1-amount,requests=m.capitalRequests??=[]
 requests.push({id:requests.length?requests.at(-1).id+1:1,site,title:title.trim().replace(/[<>]/g,''),amount,annualSavings,years,risk,npv,requestedAt:s.h,status:'Pending'});return ''
}
export function resolveCapitalRequest(s,id,approve){
 const m=ensureManagement(s),r=m.capitalRequests?.find(x=>x.id===id)
 if(!r||r.status!=='Pending')return 'Choose a pending proposal.'
 if(approve&&m.mode==='career'&&(m.rank<13||r.amount>careerRoles[m.rank].limit))return 'Regional or corporate authority required.'
 if(approve&&r.site===0){r.status='Approved within primary budget';if(r.amount>s.budget-sum(s.cost)){r.status='Pending';return 'Primary plant budget is insufficient.'}}
 else if(approve){const err=transferCapital(s,0,r.site,r.amount);if(err)return err;r.status='Approved and apportioned'}
 else r.status='Rejected'
 r.reviewedAt=s.h;m.decisionLog.push({h:s.h,type:'Corporate capital proposal '+r.status,to:r.site,amount:r.amount});return ''
}
// Controlled saved-state comparison against an independent continuation. Same starting case
// and RNG, without subsequent manual decisions in baseline; not a randomized significance test.
export function captureBaseline(s){
 const m=ensureManagement(s)
 const frozen=structuredClone(s)
 delete frozen.management
 m.baselineScenario={hour:s.h,seed:s.seed,initial:s.initial,state:frozen,recordedAt:s.h,result:null}
 return ''
}
export async function baselineReplay(s,step,enterprise){
 const m=ensureManagement(s),b=m.baselineScenario
 if(!b||b.initial!==s.initial)return {error:'Capture a baseline from the same campaign first.'}
 const duration=s.h-b.hour
 if(duration<1||duration>8760)return {error:'Advance the campaign by 1–8,760 hours after capturing the baseline.'}
 const observedState=structuredClone(s),replica=structuredClone(b.state);replica.pause=false
 // Pauses are UI-only; baseline engine executes the identical number of elapsed hours.
 for(let h=0;h<duration;h++){step(replica);if(h%168===167)await new Promise(resolve=>setTimeout(resolve,0))}
 const base=b.state,get=t=>({good:t.good-base.good,run:t.run-base.run,down:t.down-base.down,fail:t.fail-base.fail,cost:sum(t.cost)-sum(base.cost),pm:t.pm-base.pm,margin:(enterprise(t).lostContribution??0)-(enterprise(base).lostContribution??0)})
 const observed=get(observedState),counterfactual=get(replica)
 b.result={duration,h:observedState.h,observed,counterfactual,differences:Object.fromEntries(Object.keys(observed).map(k=>[k,observed[k]-counterfactual[k]]))}
 return b.result
}
// Capture exact year-boundary counters so an appraisal reflects the measured period,
// not an accumulated multi-year total. Older saves start recording from the migration point.
const yearCounters=['run','good','total','down','fail','repair','fixed','pm','ontime','missedPM']
function yearSnapshot(s,e){
 return {h:s.h,fields:Object.fromEntries(yearCounters.map(k=>[k,s[k]||0])),cost:(s.cost||[]).slice(),calendar:e.calendarHours??s.h*10,planned:e.plannedHours??s.h*10,operations:e.operationsHours??s.h*10,unplanned:e.unplannedDowntime||0,plannedDown:e.plannedDowntime||0,budget:s.enterprise?.annualBudget??s.budget}
}
export function initializeYear(s,enterprise){
 const m=ensureManagement(s)
 if(!m.yearBase){m.yearBase=yearSnapshot(s,enterprise(s));m.lastReviewYear=Math.max(m.lastReviewYear||0,Math.floor(s.h/8760))}
 return m.yearBase
}
const assessedBetween=(h,from,to)=>finite(h)&&(from===0?h>=0:h>from)&&h<=to
function periodSchedule(s,from,to){
 const rows=Object.entries(s.frozen||{}).flatMap(([w,r])=>(Array.isArray(r)?r:r?.jobs||[]).map(x=>({...x,week:+w}))).filter(x=>assessedBetween(x.week+168,from,to))
 if(rows.length)return div(rows.filter(x=>{const o=s.orders.find(o=>o.id===x.id);return o?.state===5&&!o.cancelled&&o.closed<=x.week+168&&o.start>=x.week}).length,rows.length)
 const closed=s.orders.filter(o=>o.state===5&&!o.cancelled&&assessedBetween(o.closed,from,to)&&finite(o.when))
 return div(closed.filter(o=>finite(o.start)&&o.start<=o.when).length,closed.length)
}
function periodFix(s,from,to){
 const repairs=s.orders.filter(o=>o.state===5&&!o.cancelled&&o.kind==='Repair'&&assessedBetween(o.closed,from,to))
 const repeat=repairs.filter(o=>s.orders.some(p=>p!==o&&p.kind==='Repair'&&p.i===o.i&&p.part===o.part&&p.at>=o.closed&&p.at<o.closed+48&&p.at<=to))
 return div(repairs.length-repeat.length,repairs.length)
}
function periodSafety(s,from,to){
 const eligible=s.orders.filter(o=>o.start!=null&&o.start>=from&&o.start<to&&!o.cancelled)
 const missing=eligible.filter(o=>o.clearance==null||o.clearance>o.start).length
 const incidents=(s.rwRisk?.incidents||s.safety?.incidents||s.safetyIncidents||s.rwSafety?.incidents||[]).filter(x=>assessedBetween(x.at,from,to))
 const ser=missing+incidents.filter(x=>x.serious===true||/serious|critical/i.test(String(x.severity))).length
 return {safety:div(eligible.length-missing,eligible.length),serious:ser,overdueSafety:riskSafety(s).overdue}
}
export function yearPeriodCard(s,kpi,enterprise,{completed=false}={}){
 const m=ensureManagement(s),b=initializeYear(s,enterprise),e=enterprise(s),end=yearSnapshot(s,e),hours=Math.max(0,end.h-b.h)
 const year=completed?Math.floor(s.h/8760):1+Math.floor(s.h/8760)
 const finance=annualFinance(s,year)
 const maintenance=periodMaintenance(s,b.h,s.h,{legacyBaseline:b.fields})
 const relative=v=>finite(v)?v-b.h:v
 const orders=s.orders.filter(o=>o.at>=b.h||o.start>=b.h||o.closed>=b.h||o.state<5||(o.start!=null&&(o.end??s.h)>b.h)).map(o=>({...o,at:relative(o.at),when:relative(o.when),due:relative(o.due),start:relative(o.start),end:relative(o.end),closed:relative(o.closed),clearance:relative(o.clearance)}))
 const cost=end.cost.map((x,i)=>(x||0)-(b.cost[i]||0))
 // Current-year allocation must come from the effective approval and adjustment record,
 // while the measured period expenditure is the exact difference between immutable counters.
 const expense=sum(cost)
 const period={...s,h:hours,budget:finance.budget,orders,assets:s.assets.map(a=>({...a,dueAt:relative(a.dueAt)})),cost,rwRisk:{...s.rwRisk,incidents:(s.rwRisk?.incidents||[]).filter(r=>assessedBetween(r.at,b.h,s.h))},management:{...m,portfolio:[],reviews:[],targets:{...m.targets},baseline:{...m.baseline}}}
 for(const key of yearCounters)period[key]=finite(b.fields[key])?end.fields[key]-b.fields[key]:0
 const planned=end.planned-b.planned,ops=end.operations-b.operations,calendar=end.calendar-b.calendar
 const rate=s.nominalRate??1.8,ep={availability:div(period.run,planned),performance:div(period.total,rate*period.run),quality:div(period.good,period.total),oee:div(period.good,rate*planned),ooe:div(period.good,rate*ops),teep:div(period.good,rate*calendar),
  pm:maintenance.pmCoverageComplete===false?null:maintenance.pm,plannedMaintenance:maintenance.plannedMaintenance,emergencyMaintenance:maintenance.emergencyMaintenance,schedule:periodSchedule(s,b.h,s.h),firstTimeFix:periodFix(s,b.h,s.h),backlogWeeks:e.backlogWeeks,unplannedDowntime:end.unplanned-b.unplanned,plannedDowntime:end.plannedDown-b.plannedDown,
  assessmentBudget:finance.budget,assessmentExpenditure:hours>0||expense>0?expense:null,...periodSafety(s,b.h,s.h)}
 const c=scorecard(period,[],ep)
 c.scope='management-year';c.year=year;c.periodFrom=b.h;c.periodTo=s.h;c.measuredHours=hours;c.periodMetrics={...ep,maintenance,finance:{...finance,fullYearActual:finance.actual,actual:expense,variance:finance.budget==null?null:finance.budget-expense,variancePct:finance.budget>0?(finance.budget-expense)/finance.budget:null,overrun:finance.budget==null?null:Math.max(0,expense-finance.budget),overrunPct:finance.budget>0?Math.max(0,(expense-finance.budget)/finance.budget):null}}
 return c
}
export function annualReview(s,kpi,enterprise){
 const m=ensureManagement(s),b=initializeYear(s,enterprise)
 if(!s.h||s.h%8760||s.h<=b.h||Math.floor(s.h/8760)<=(m.lastReviewYear||0))return null
 syncFinance(s,s.h-1) // The closing hour is part of the completed management year.
 const c=yearPeriodCard(s,kpi,enterprise,{completed:true}),hours=c.measuredHours
 const review=recordAppraisal(s,c,'Annual performance appraisal · year '+c.year+(hours<8760?' (partial from migration)':''))
 review.periodFrom=c.periodFrom;review.periodTo=c.periodTo;review.signedBy=careerRoles[m.rank+1]?.name||'Chief Operating Officer';review.measuredHours=hours;review.year=c.year;review.periodMetrics=c.periodMetrics
 m.yearBase=yearSnapshot(s,enterprise(s));m.lastReviewYear=c.year;return review
}
// Historical erroneous reviews are retained as original records, rather than silently
// editing evidence or guessing historic inputs. Exact new cohorts and approvals are shown separately.
export function legacyAnnualCorrection(s,review){
 if(review.calculationVersion>=2||!finite(review.periodFrom)||!finite(review.periodTo)||!String(review.reason).startsWith('Annual performance appraisal'))return null
 const maintenance=periodMaintenance(s,review.periodFrom,review.periodTo),year=Math.max(1,Math.ceil(review.periodTo/8760)),finance=annualFinance(s,year)
 const values={
  'PM compliance':maintenance.pmCoverageComplete===false?null:maintenance.pm,
  'Planned maintenance':maintenance.plannedMaintenance,
  'Emergency maintenance share':maintenance.emergencyMaintenance,
  'Maintenance expenditure':review.objective?.find(x=>x.label==='Maintenance expenditure')?.actual??finance.actual
 }
 return {year,from:review.periodFrom,to:review.periodTo,maintenance,finance,values,note:'Original pre-correction appraisal retained for audit. Recomputed supported measures shown separately; no full historical grade is asserted where period evidence is missing.'}
}

export function benchmarkBacklog(s,{request,log}){
 if(s.h!==0||s.orders.length||s.assets.length<84)return 'Opening workload can only be initialized in a fresh campaign.'
 // 84 four-person ten-hour jobs = 3,360 estimated person-hours, 8 weeks at 14 × 8 × 5 × 75% productive capacity.
 const unitHours=10,crew=4
 for(const a of s.assets.slice(0,84)){
  a.dueAt??=s.h
  const o=request(s,a.i)
  if(o){o.kind='PM';o.serviceType='overhaul';o.approval='Pending';o.scope='Opening benchmark maintenance backlog: estimated four-person overhaul; review actual condition and scope before approving.';o.estimatedCrew=crew;o.duration=unitHours;o.estimatedCost=1800;o.due=s.h+168}
 }
 ensureManagement(s).baseline.openingBacklogHours=3360
 log(s,'Opening workload benchmark · 84 pending maintenance plans · 3,360 estimated person-hours (8 weeks). Historical availability and OEE are reference benchmarks, not measured outcomes.')
 return ''
}
