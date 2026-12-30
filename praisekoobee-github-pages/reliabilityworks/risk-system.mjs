/* ReliabilityWorks safety, reliability improvement & turnaround studies.
   All ratings and authorizations are simulation records, never real-world approvals. */
import {tag,names,parts,health,bad,request,log,date,stages} from './engine.mjs?v=rw3'
const whole=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
const bounded=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
const sum=a=>a.reduce((x,y)=>x+y,0)
const limits={risk:['Safety','Environment','Production','Quality','Maintenance cost','Spare availability','Repair duration','Lack of redundancy','Regulatory'],consequence:['Hidden protective function','Safety / environmental','Operational','Non-operational economic']}
export const pillars=['Autonomous maintenance','Planned maintenance','Focused improvement','Quality maintenance','Early equipment management','Education and training','Safety, health and environment','Office TPM']
export const permitTypes=['Mechanical / guarding','Electrical / energy isolation','Stored energy','Confined space','Work at height','Hot work','Lifting operations','Contractor work','General maintenance']
const permitChecks=['Task-specific job safety analysis reviewed','Required PPE and competency reviewed','Energy isolation / stored-energy controls verified by authorized personnel','Applicable task-specific permit and emergency arrangements reviewed','Area, guarding and affected personnel reviewed']
const taskSpecific=[
 ['Mechanical guarding and unexpected movement reviewed'],
 ['Qualified electrical authorization and verification reviewed'],
 ['Stored-energy assessment and approved controls reviewed'],
 ['Confined-space authorization, monitoring and rescue plan reviewed'],
 ['Fall protection, access and rescue plan reviewed'],
 ['Hot-work controls, fire watch and emergency plan reviewed'],
 ['Approved lifting plan, exclusion zone and qualified personnel reviewed'],
 ['Contractor induction and authorization reviewed'],
 ['Task-specific site requirements reviewed']]
export function riskBook(s){return s.rwRisk??={criticality:{},fmea:[],rcm:[],investigations:[],tpm:[],skills:{},tags:[],permits:[],incidents:[],audits:[],safetyStrict:false,shutdown:null}}
const safeText=s=>String(s??'').replace(/[<>&]/g,'').trim().slice(0,1200)
export const riskValue=(p,c)=>p*Math.max(...c)
export const classFor=(p,c,override=false)=>override||c[0]===5||c[8]===5||riskValue(p,c)>=15?'A':riskValue(p,c)>=6?'B':'C'
export function defaults(a){
 const p=health(a)<20?4:health(a)<45?3:2
 const c=[a.critical?4:2,2,a.critical?4:3,3,3,2,3,2,a.critical?4:1]
 return {p,c,override:!!a.critical,mitigation:'',review:[],rp:p,rc:c.slice(),owner:0,deadline:0,budget:0,verified:false}
}
export function saveCriticality(s,i,record){
 const {p,c,rp,rc,owner,deadline,budget}=record
 if(!whole(i,0,s.assets.length-1)||!whole(p,1,5)||!whole(rp,1,5)||c.length!==9||rc.length!==9||![...c,...rc].every(x=>whole(x,1,5))||!whole(owner,0,s.staff.length-1)||!bounded(deadline,s.h,1e8)||!bounded(budget,0,1e8))return 'Check ratings, owner, deadline and budget.'
 if(record.verified&&!safeText(record.mitigation))return 'Describe and verify the mitigation evidence first.'
 const book=riskBook(s),old=book.criticality[i]
 const r={...record,mitigation:safeText(record.mitigation),review:[...(old?.review||[]),{h:s.h,p,c:c.slice(),rp,rc:rc.slice(),verified:!!record.verified}].slice(-50)}
 book.criticality[i]=r
 const klass=classFor(record.verified?rp:p,record.verified?rc:c,record.override)
 s.assets[i].riskClass=klass;s.assets[i].critical=klass==='A'
 if(klass==='A'&&s.assets[i].policy===2)s.assets[i].policy=0
 log(s,tag(i)+' criticality reviewed · class '+klass)
 return ''
}
export const rpn=x=>x[0]*x[1]*x[2]
// Illustrative priority screening (not a reproduction of proprietary AIAG-VDA AP tables).
export const priority=x=>x[0]>=9||x[0]>=7&&x[1]>=5||rpn(x)>=200?'High':x[0]>=6||rpn(x)>=80?'Medium':'Low'
export function fmeaSave(s,i,r){
 if(!whole(r.part,0,parts.length-1)||!r.x.every(x=>whole(x,1,10))||!r.rx.every(x=>whole(x,1,10))||!whole(r.owner,0,s.staff.length-1)||!bounded(r.deadline,s.h,1e8)||!bounded(r.budget,0,1e8))return 'Rate each dimension 1–10; set a valid owner, deadline and budget.'
 const required=['function','functional','mode','effect','cause','prevent','detect','action']
 if(required.some(k=>!safeText(r[k])))return 'Complete all worksheet descriptions.'
 if(r.verified&&!safeText(r.evidence))return 'Record how the completed action was verified before claiming residual risk.'
 const b=riskBook(s),id=r.id??b.fmea.length+1,old=b.fmea.find(x=>x.id===id)
 const out={...r,id,i,...Object.fromEntries([...required,'evidence'].map(k=>[k,safeText(r[k])])),at:s.h}
 if(old)Object.assign(old,out);else b.fmea.push(out)
 log(s,tag(i)+' FMEA '+id+' saved · '+priority(r.x)+' initial priority')
 return ''
}
export function rcmDecision(r){
 const cost=r.taskCost*r.frequency,benefit=r.failCost*r.failProb
 if(r.detectable&&r.feasible&&(r.consequence===1||cost<=benefit))return {decision:'Condition monitoring',policy:1,cost,benefit,reason:'Detectable deterioration with a feasible intervention before functional failure.'}
 if(r.ageRelated&&r.feasible&&(r.consequence===1||cost<=benefit))return {decision:r.restore?'Scheduled restoration':'Scheduled replacement',policy:0,cost,benefit,reason:'Age-related wear justifies a feasible proactive task.'}
 if(r.consequence===0&&r.feasible)return {decision:'Failure-finding inspection',policy:0,cost,benefit,reason:'Hidden protective failure requires a validated proof-test interval.'}
 if(r.consequence<=1)return {decision:'Design modification / additional protective measures',policy:null,cost,benefit,reason:'Unacceptable safety, environmental or hidden risk cannot be accepted by economics alone.'}
 if(r.consequence===2)return {decision:'Operational modification / design review',policy:null,cost,benefit,reason:'Operational consequence remains; review alternatives and exposure.'}
 return {decision:'Run-to-failure',policy:2,cost,benefit,reason:'Lower economic consequence and no effective justified proactive task.'}
}
export function saveRCM(s,i,r,apply=false){
 const keys=['function','functional','cause','effect','consequences','proactive','fallback']
 if(keys.some(k=>!safeText(r[k]))||!whole(r.consequence,0,3)||!bounded(r.taskCost,0,1e8)||!bounded(r.frequency,0,8760)||!bounded(r.failCost,0,1e8)||!bounded(r.failProb,0,1)||!whole(r.interval,24,5000))return 'Complete all seven answers and validate cost, probability and interval.'
 const d=rcmDecision(r)
 if(apply&&(d.policy==null||d.policy===2&&s.assets[i].critical))return 'This decision requires engineering/protective review before it can be applied as a policy.'
 const b=riskBook(s),rec={...r,...Object.fromEntries(keys.map(k=>[k,safeText(r[k])])),i,at:s.h,...d}
 b.rcm.push(rec)
 if(apply){s.assets[i].policy=d.policy;s.assets[i].interval=r.interval}
 log(s,tag(i)+' RCM decision · '+d.decision+(apply?' · policy applied':''))
 return ''
}
export function permitGate(s,o){
 const b=s.rwRisk
 if(!b||!o||o.state===0||o.state===5)return ''
 const p=b.permits.filter(x=>x.wo===o.id).at(-1)
 if(!p&&!b.safetyStrict)return ''
 if(!p)return 'Document a simulated task permit on the Safety desk before proceeding.'
 if(p.kind!==undefined&&(p.kind!==o.kind||p.part!==o.part||p.asset!==o.i))return 'The documented permit scope changed. Reassess and approve before proceeding.'
 if(p.status!=='Approved'&&p.status!=='Handback verified')return 'The documented permit is not approved. Review it at Safety.'
 if(o.state===4&&p.status!=='Handback verified')return 'Confirm documented return-to-service handback on the Safety desk.'
 return ''
}
export function approvePermit(s,r){
 const b=riskBook(s),o=s.orders.find(x=>x.id===r.wo)
 if(!o||o.state>2||!whole(r.type,0,permitTypes.length-1)||!whole(r.owner,0,s.staff.length-1)||!safeText(r.jsa)||!safeText(r.hazards))return 'Select pending work, permit type, reviewer, JSA and task-specific hazards.'
 const required=permitChecks.length+taskSpecific[r.type].length
 if(r.checks.length!==required||!r.checks.every(Boolean))return 'All simulated review checkpoints must be confirmed.'
 const p={...r,asset:o.i,kind:o.kind,part:o.part,jsa:safeText(r.jsa),hazards:safeText(r.hazards),status:'Approved',at:s.h,id:b.permits.length+1}
 b.permits.push(p);o.manual=true;log(s,'WO '+o.id+' task-specific permit approved in simulator')
 return ''
}
export function handback(s,id,checks,evidence){
 const p=riskBook(s).permits.find(x=>x.id===id),o=s.orders.find(o=>o.id===p?.wo)
 if(!p||p.status!=='Approved'||o?.state!==4||checks.length!==4||!checks.every(Boolean)||!safeText(evidence))return 'Technician must reach Verify; confirm all four simulated checks and record evidence.'
 p.status='Handback verified';p.handback=s.h;p.evidence=safeText(evidence);log(s,'WO '+o.id+' simulated handback recorded')
 return ''
}
export const faultTree=(a,b,gate)=>gate==='AND'?a*b:1-(1-a)*(1-b)
export function pareto(s,i){
 const counts=parts.map((p,j)=>({name:p,count:s.orders.filter(o=>o.i===i&&o.kind==='Repair'&&o.part===j).length})).sort((a,b)=>b.count-a.count)
 const total=sum(counts.map(x=>x.count));let running=0;return counts.map(x=>({...x,cumulative:total?(running+=x.count)/total:0}))
}
export function recurringRate(f,h){return h>0?f/h*1000:null}
export function shutdownScope(){
 const rows=[],add=(name,line,d,crew,contract,crane,cost,deps=[],asset=null)=>{const id=rows.length+1;rows.push({id,name,line,d,optimistic:Math.max(1,d-1),pessimistic:d+2,crew,contract,crane,cost,deps,asset});return id}
 add('Turnaround mobilization and readiness',0,2,4,6,0,13000)
 const tests=[]
 for(let l=1;l<=10;l++){
  const a=add('Scope confirmation and simulated isolation',l,2,2,2,0,1300,[1],(l-1)*10)
  const b=add('Cleaning and access preparation',l,3,2,4,0,2100,[a],(l-1)*10+1)
  const c=add('Inspect critical mechanical components',l,4,3,3,0,2500,[b],(l-1)*10+2)
  const d=add('Service bearings and drives',l,6,3,5,0,4100,[c],(l-1)*10+3)
  const e=add('Major component handling and fit-up',l,6,2,4,1,5400,[c],(l-1)*10+4)
  const f=add('Electrical and instrumentation checks',l,4,2,3,0,2700,[d,e],(l-1)*10+5)
  const g=add('Alignment and clearance review',l,4,2,3,0,2900,[d,e],(l-1)*10+6)
  const h=add('Functional test and line acceptance',l,3,3,3,0,2200,[f,g],(l-1)*10+7);tests.push(h)
 }
 const a=add('Integrated protection verification',0,3,6,5,0,4800,tests)
 const b=add('Recommissioning readiness',0,3,5,4,0,3800,[a])
 const c=add('Trial production and quality review',0,4,6,3,0,5500,[b])
 add('Handover and final acceptance',0,2,4,2,0,3500,[c])
 return rows
}
export function cpm(rows){
 const forward={},back={}
 for(const t of rows){const es=Math.max(0,...t.deps.map(id=>forward[id]?.ef??0));forward[t.id]={es,ef:es+t.d}}
 const finish=Math.max(...Object.values(forward).map(x=>x.ef))
 for(const t of [...rows].reverse()){const next=rows.filter(x=>x.deps.includes(t.id)),lf=next.length?Math.min(...next.map(x=>back[x.id].ls)):finish;back[t.id]={lf,ls:lf-t.d}}
 return {finish,rows:rows.map(t=>({...t,...forward[t.id],...back[t.id],slack:back[t.id].ls-forward[t.id].es,critical:back[t.id].ls===forward[t.id].es,pert:(t.optimistic+4*t.d+t.pessimistic)/6,variance:((t.pessimistic-t.optimistic)/6)**2}))}
}
// Renewable resource leveling using an earliest-feasible-hours list schedule.
export function levelSchedule(rows,cap={crew:24,contract:35,crane:2}){
 const usage=[],by={},critical=cpm(rows).rows,remaining=[...critical],order=[]
 if(rows.some(t=>['crew','contract','crane'].some(k=>t[k]>cap[k])))throw Error('Activity exceeds a resource limit')
 while(remaining.length){
  const possible=remaining.filter(t=>t.deps.every(id=>by[id])).sort((a,b)=>a.slack-b.slack||a.id-b.id)
  if(!possible.length)throw Error('Cyclic dependency')
  const t=possible[0];remaining.splice(remaining.indexOf(t),1)
  let start=Math.max(0,...t.deps.map(id=>by[id].end))
  for(;start<10000;start++){
   let ok=true
   for(let h=start;h<start+t.d;h++)if(['crew','contract','crane'].some(k=>(usage[h]?.[k]??0)+t[k]>cap[k])){ok=false;break}
   if(ok)break
  }
  if(start>=10000)throw Error('No feasible resource slot')
  const end=start+t.d
  for(let h=start;h<end;h++){usage[h]??={crew:0,contract:0,crane:0};for(const k of ['crew','contract','crane'])usage[h][k]+=t[k]}
  const out={...t,start,end};by[t.id]=out;order.push(out)
 }
 return {rows:order.sort((a,b)=>a.id-b.id),finish:Math.max(...order.map(t=>t.end)),usage}
}
const shEvents=[
 {name:'Unexpected equipment damage',delay:5,cost:9800},
 {name:'Additional inspection finding',delay:3,cost:3800},
 {name:'Missing replacement parts',delay:4,cost:6500},
 {name:'Contractor delay',delay:3,cost:4800},
 {name:'Failed post-maintenance testing',delay:4,cost:7200},
 {name:'Unavailable lifting equipment',delay:3,cost:4300},
 {name:'Weather interruption',delay:3,cost:3400},
 {name:'Emergency scope change',delay:5,cost:9200}]
export function newShutdown(s){
 const rows=shutdownScope(),schedule=levelSchedule(rows)
 return riskBook(s).shutdown={at:s.h,seed:(s.initial||1)>>>0,elapsed:0,productive:0,delay:0,extra:0,cap:{crew:24,contract:35,crane:2},rows,schedule,events:[],pending:null,ready:false,recommissioned:false,finished:false,budget:350000,window:72,lossRate:8000,plannedCost:sum(rows.map(t=>t.cost))}
}
export function advanceShutdown(sh,hours=8){
 if(!sh.ready||sh.finished||sh.pending)return 'Approve readiness and resolve any event before advancing.'
 if(!whole(hours,1,24))return 'Advance between one and 24 hours.'
 for(let j=0;j<hours&&!sh.finished;j++){
  sh.elapsed++
  if(sh.delay>0)sh.delay--;else sh.productive++
  if(sh.productive>=sh.schedule.finish){sh.finished=true;break}
  // An event every twelve work-hours with deterministic probability and no global RNG side effects.
  if(sh.productive%12===0&&sh.delay===0&&!sh.events.some(e=>e.atWork===sh.productive)){
   sh.seed=(Math.imul(sh.seed,1664525)+1013904223)>>>0
   if(sh.seed/4294967296<.7){const e=shEvents[Math.floor(sh.seed/4294967296*shEvents.length/.7)%shEvents.length];sh.pending={...e,at:sh.elapsed,atWork:sh.productive};break}
  }
 }
 return ''
}
export function resolveShutdown(sh,choice){
 if(!sh.pending||!['expedite','wait'].includes(choice))return 'Select a response to the pending event.'
 const e=sh.pending,delay=choice==='wait'?e.delay:Math.ceil(e.delay/2),cost=choice==='wait'?e.cost:Math.round(e.cost*1.65)
 sh.delay+=delay;sh.extra+=cost;sh.events.push({...e,choice,delay,cost});sh.pending=null;return ''
}
export function shutdownMetrics(sh){
 const plan=sh.schedule.rows
 const fraction=(t,h)=>Math.max(0,Math.min(1,(h-t.start)/t.d))
 const ev=sum(plan.map(t=>t.cost*fraction(t,sh.productive))),pv=sum(plan.map(t=>t.cost*fraction(t,sh.elapsed))),ac=ev+sh.extra
 const remaining=Math.max(0,sh.schedule.finish-sh.productive)+sh.delay
 return {ev,pv,ac,spi:pv?ev/pv:null,cpi:ac?ev/ac:null,forecast:sh.elapsed+remaining,predictedCost:sh.plannedCost+sh.extra,late:Math.max(0,sh.elapsed+remaining-sh.window),completed:plan.filter(t=>t.end<=sh.productive).length}
}
export function scheduleRisk(sh,n=200){
 let seed=(sh.seed^0xa51f7)>>>0
 function u(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 // Triangular activity duration sampling from the scenario's independent estimates.
 const finishes=[]
 for(let k=0;k<n;k++){
  const rows=sh.rows.map(t=>{const r=u(),a=t.optimistic,b=t.d,c=t.pessimistic,p=(b-a)/(c-a),x=r<p?a+Math.sqrt(r*(b-a)*(c-a)):c-Math.sqrt((1-r)*(c-b)*(c-a));return {...t,d:Math.max(1,Math.round(x))}})
  finishes.push(levelSchedule(rows,sh.cap).finish)
 }
 finishes.sort((a,b)=>a-b)
 return {n,p50:finishes[Math.floor(.5*(n-1))],p90:finishes[Math.floor(.9*(n-1))],onTime:finishes.filter(x=>x<=sh.window).length/n}
}
