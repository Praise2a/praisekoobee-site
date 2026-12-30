import {availableForJob} from './inventory.mjs?v=rw6'
import {eligible,skilled,workday,active,labor} from './crew.mjs?v=rw6'
import {assetLine,assetMaster,workCrew,workTools,requiredMaterials,serviceCatalog,priorities,operational} from './asset-core.mjs?v=rw6'
export const windows=[24,168,720,8760]
export const spans=['Day','Week','30 days','365 days']
export const duration=(s,o,tech=o.tech)=>o.shutdownId&&Number.isInteger(o.shutdownHours)&&o.shutdownHours>=1&&o.shutdownHours<=24?o.shutdownHours+3-(s.staff[tech]?.skill??1):o.serviceType?Math.max(1,Math.min(12,(serviceCatalog[o.serviceType]?.hours??4)+2-(s.staff[tech]?.skill??1))):(o.kind==='Repair'?8:4)+3-(s.staff[tech]?.skill??1)
export const startOf=o=>o.start??o.when
export const finishOf=o=>o.end??o.when+o.duration
export const overlap=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c))
export const week=h=>Math.floor(h/168)*168
export const predecessors=o=>[...new Set([o.after,...(o.predecessors||[])].filter(x=>Number.isInteger(x)&&x>0))]
export function conflicts(s,o,p,executing=false){
 const {tech,when,tool=0,after=0,window=0}=p
 const crew=workCrew({...o,...p}),kit=workTools({...o,...p})
 const t=s.staff[tech],critical=[],warnings=[]
 if(!skilled(t,o.part%3))critical.push('Select a qualified technician.')
 if(!operational(s.assets[o.i]))critical.push('Asset is retired.')
 if(o.approval==='Pending'||o.approval==='Rejected')critical.push('Work request must be approved before planning.')
 if((p.helpers||[]).includes(tech)||new Set(p.helpers||[]).size!==(p.helpers||[]).length||crew.some(j=>!s.staff[j]))critical.push('Choose distinct available crew members.')
 if((o.requiredTrades||[]).some(k=>!crew.some(j=>skilled(s.staff[j],k))))critical.push('Required trade coverage is incomplete.')
 if(!Number.isInteger(when)||when<s.h)critical.push('Start must be a future or current whole hour.')
 const end=when+(executing?o.duration:duration(s,o,tech))
 for(const j of crew.length?crew:[tech]){const reason=eligible(s,j,when,end-when);if(reason)critical.push(reason)}
 const deps=predecessors({...o,...p})
 for(const dep of deps){
  const seen=new Set([o.id]),checking=new Set()
  function cycle(id){
   if(seen.has(id)||checking.has(id))return true
   const pre=s.orders.find(x=>x.id===id);if(!pre)return false
   checking.add(id);const result=predecessors(pre).some(cycle);checking.delete(id);return result
  }
  if(cycle(dep)){critical.push('Circular dependency.');break}
  const pre=s.orders.find(x=>x.id===dep)
  if(!pre||!pre.state||pre.cancelled||finishOf(pre)>when||executing&&pre.state!==5)critical.push('Predecessor WO '+dep+' must finish and be verified before start.')
 }
 if(window){
  const w=s.windows?.find(w=>w.id===window)
  if(!w||w.line!==assetLine(s.assets[o.i])||w.from>when||w.to<end)critical.push('Job falls outside its shutdown window.')
 }else if(o.kind!=='Repair')warnings.push('No production window assigned.')
 for(const next of s.orders){
  if(predecessors(next).includes(o.id)&&next.state>0&&next.state<3&&next.when<end){
   if(executing)warnings.push('Reschedule dependent WO '+next.id+'.')
   else critical.push('Would delay dependent WO '+next.id+'.')
  }
 }
 const booked=s.orders.filter(x=>x.id!==o.id&&x.state>0&&x.state<4)
 // Include assigned future jobs in the rolling-24-hour exposure, not only
 // elapsed labor. Existing eligibility separately covers actual/inspection hours.
 for(const j of crew){
  const periods=s.orders.filter(x=>x.id!==o.id&&!x.cancelled&&workCrew(x).includes(j)&&((x.state>0&&x.state<4)||x.start!=null)).map(x=>[startOf(x),finishOf(x)]).filter(([a,b])=>Number.isFinite(a)&&Number.isFinite(b)&&overlap(a,b,when-24,end+24))
  for(let at=when+1;at<=end+24;at++){
   const candidate=overlap(when,end,at-24,at),assigned=periods.reduce((n,[a,b])=>n+overlap(a,b,at-24,at),0)
   if(candidate&&assigned+candidate>12){critical.push('Projected crew fatigue exceeds 12 hours in rolling 24 h.');break}
  }
 }
 for(const other of booked){
  if(!overlap(when,end,startOf(other),finishOf(other)))continue
  if(workCrew(other).some(j=>crew.includes(j)))critical.push('Technician conflict with WO '+other.id+'.')
  if(workTools(other).some(j=>kit.includes(j)))critical.push('Shared tool conflict: booked on WO '+other.id+'.')
 }
 for(const m of requiredMaterials(o)){
  const commitments=s.orders.filter(x=>x.id!==o.id&&x.state<3&&(x.reserved||x.state>0&&(x.when<when||x.when===when&&x.id<o.id))).reduce((n,x)=>n+requiredMaterials(x).filter(y=>y.part===m.part).reduce((t,y)=>t+y.qty,0),0)
  if(s.stock[m.part]-commitments<m.qty)warnings.push('Check material shortage (part '+(m.part+1)+').')
 }
 if(end>o.due)warnings.push('Expected finish beyond deadline.')
 if(o.state<2)warnings.push('Clearance pending.')
 if(s.frozen?.[week(when)]&&!s.frozen[week(when)].some(x=>x.id===o.id))warnings.push('Addition to frozen schedule.')
 return {critical,warnings,end}
}
export function book(s,o,p,override=false,simulation=false){
 if(!o||o.state>2)return 'Select a pending order.'
 const r=conflicts(s,o,p)
 if(r.critical.length)return r.critical.join(' ')
 const changed=s.frozen?.[week(p.when)]||Object.values(s.frozen||{}).some(arr=>arr.some(x=>x.id===o.id))
 if(changed&&!override)return 'Frozen week. Confirm the change to retain the baseline and record an exception.'
 if(changed)(s.exceptions??=[]).push({at:s.h,id:o.id,from:o.when,to:p.when})
 if(!simulation&&o.state>0&&(o.when!==p.when||o.tech!==p.tech||JSON.stringify(o.helpers||[])!==JSON.stringify(p.helpers||[])||JSON.stringify(workTools(o))!==JSON.stringify(workTools(p))||o.window!==(p.window||0)||JSON.stringify(predecessors(o))!==JSON.stringify(predecessors({...o,...p}))))invalidateWorkPermit(s,o.id)
 Object.assign(o,{tech:p.tech,helpers:[...(p.helpers||[])],when:p.when,after:p.after||0,predecessors:predecessors({...o,...p}).filter(id=>id!==(p.after||0)),tool:p.tool||0,tools:[...(p.tools||[])],window:p.window||0,state:1,duration:r.end-p.when})
 const scope=serviceCatalog[o.serviceType],fee=scope?(o.serviceType==='equipment'?assetMaster(s,s.assets[o.i]).replacement:scope.fee):0
 o.estimatedLabor=workCrew(o).length*o.duration;o.estimatedCost=workCrew(o).reduce((n,j)=>n+labor(s,s.staff[j],p.when,o.duration).charge,0)+requiredMaterials(o).reduce((n,m)=>n+m.qty*[78,410,105,48,150][m.part],0)+fee
 delete o.clearance
 return ''
}
export function invalidateWorkPermit(s,id){const permit=s.rwRisk?.permits?.filter(p=>p.wo===id).at(-1);if(permit&&['Approved','Handback verified'].includes(permit.status)){permit.status='Superseded by reschedule';permit.supersededAt=s.h}}
export function freeze(s,h){
 const w=week(h)
 if(w+168<=s.h||s.frozen?.[w])return 'Choose an open, unfrozen week.'
 const baseline=s.orders.filter(o=>o.state>0&&week(o.when)===w)
 if(!baseline.length)return 'Schedule work before freezing this week.'
 ;(s.frozen??={})[w]=baseline.map(o=>({id:o.id,tech:o.tech,when:o.when,duration:o.duration}))
 return ''
}
export function compliance(s,w){
 const rows=s.frozen?.[w]||[]
 const done=rows.filter(r=>{
 const o=s.orders[r.id-1]
 return o.state===5&&o.closed<=w+168&&o.start>=w
 }).length
 return [done,rows.length]
}
export function capacity(s,from,to){
 const c=s.capacity??{shift:8,days:5,utilization:75}
 const scheduled=s.orders.filter(o=>o.state>0)
 return s.staff.map((t,j)=>{
 let hours=0
 for(let h=Math.max(from,s.h,t.away,t.inspectionUntil??0);h<to;h++){
  if(active(t,h)&&workday(s,t,h))hours++
 }
 const jobs=scheduled.filter(x=>workCrew(x).includes(j)&&x.state<4)
 const load=jobs.reduce((v,o)=>v+overlap(startOf(o),finishOf(o),Math.max(from,s.h),to),0)
 return {hours,net:hours*c.utilization/100,load,jobs:jobs.length}
 })
}

export function forecast(s,from,to){
 const horizon=to-from, buckets=horizon<=24?8:horizon<=168?7:horizon<=720?10:12
 const rows=[]
 for(let i=0;i<buckets;i++){
  const start=from+Math.floor(horizon*i/buckets),end=from+Math.floor(horizon*(i+1)/buckets)
  const load=capacity(s,start,end)
  const net=load.reduce((n,v)=>n+v.net,0)
  const demand=load.reduce((n,v)=>n+v.load,0)
  const shortfall=load.reduce((n,v)=>n+Math.max(0,v.load-v.net),0)
  const downtime=new Set()
  for(const o of s.orders){
   if(!o.state||o.state>3)continue
   for(let h=Math.max(s.h,start,startOf(o));h<Math.min(end,finishOf(o));h++)
    downtime.add(assetLine(s.assets[o.i])+'/'+h)
  }
  rows.push({start,end,net,demand,shortfall,lost:(s.nominalRate??1.8)*downtime.size})
 }
 return rows
}


// Resource-constrained planning objective, in transparent training points.
// Lower is better: priority-weighted unscheduled, tardiness and wait; estimated
// direct cost / $1000; distinct scheduled-production outage line-hours.
// Exact search is bounded to small instances; otherwise use a feasible heuristic
// and explicitly report the (admissible, often loose) lower bound.
const weight=o=>[1,3,8,20][Math.max(0,priorities.indexOf(o.kind==='Repair'?'Emergency':o.priority))]
const miss=(o,horizon)=>weight(o)*(horizon+100)*10
const laborEstimate=(s,o,p,d)=>workCrew({...o,...p}).reduce((n,j)=>n+labor(s,s.staff[j],p.when,d).charge,0)+requiredMaterials(o).reduce((n,m)=>n+m.qty*[78,410,105,48,150][m.part],0)+(serviceCatalog[o.serviceType]?(o.serviceType==='equipment'?assetMaster(s,s.assets[o.i]).replacement:serviceCatalog[o.serviceType].fee):0)
function plannedProduction(s,h){
 const c=s.enterprise?.calendar
 if(!c)return true
 const d=new Date(Date.parse(s.start+'T07:00Z')+h*3600000),day=new Date(d-7*3600000),dow=(day.getUTCDay()+6)%7,shift=(d.getUTCHours()+17)%24
 return dow<(c.operationDays??7)&&shift<(c.operationHours??24)&&dow<(c.plannedDays??7)&&shift<(c.plannedHours??24)&&!(c.holidays||[]).includes(day.toISOString().slice(0,10))&&!(c.exclusions||[]).some(x=>!x.cancelled&&h>=x.from&&h<x.to)
}
function outageKeys(s,o,p,d,base){
 const result=[]
 for(let h=p.when;h<p.when+d;h++)if(plannedProduction(s,h)){
  const k=assetLine(s.assets[o.i])+'/'+h
  if(!base.has(k))result.push(k)
 }
 return result
}
function fixedOutages(s){const set=new Set();for(const o of s.orders)if(o.state>0&&o.state<4&&Number.isFinite(startOf(o))&&Number.isFinite(finishOf(o)))for(let h=startOf(o);h<finishOf(o);h++)if(plannedProduction(s,h))set.add(assetLine(s.assets[o.i])+'/'+h);return set}
const directPoints=(o,p,d,cost,from)=>weight(o)*(Math.max(0,p.when+d-o.due)*8+Math.max(0,p.when-from))+cost/1000
function materialsFit(s,o){
 return requiredMaterials(o).every(m=>availableForJob(s,o,m.part)>=m.qty&&m.qty+s.orders.filter(x=>x.id!==o.id&&x.state<3&&(x.reserved||x.state>0)).reduce((n,x)=>n+requiredMaterials(x).filter(y=>y.part===m.part).reduce((t,y)=>t+y.qty,0),0)<=s.stock[m.part])
}
function crewOptions(s,o,tech,when,d,exact){
 const fixed=[...(o.helpers||[])];if(fixed.includes(tech))return []
 if(new Set(fixed).size!==fixed.length||fixed.some(j=>!s.staff[j]||eligible(s,j,when,d)))return []
 let result=[fixed]
 for(const trade of o.requiredTrades||[]){
  const next=[]
  for(const helpers of result){
   if([tech,...helpers].some(j=>skilled(s.staff[j],trade))){next.push(helpers);continue}
   const choices=s.staff.map((t,j)=>j).filter(j=>j!==tech&&!helpers.includes(j)&&skilled(s.staff[j],trade)&&!eligible(s,j,when,d))
   for(const j of exact?choices:choices.slice(0,3))next.push([...helpers,j])
  }
  result=next
 }
 const seen=new Set();return result.filter(x=>{const k=x.slice().sort((a,b)=>a-b).join();if(seen.has(k))return false;seen.add(k);return true})
}
function topology(queue){
 const waiting=queue.slice().sort((a,b)=>weight(b)-weight(a)||a.due-b.due||a.id-b.id),out=[]
 const ids=new Set(waiting.map(o=>o.id)),done=new Set()
 while(waiting.length){const n=waiting.findIndex(o=>predecessors(o).every(id=>!ids.has(id)||done.has(id)));if(n<0){out.push(...waiting);break}const o=waiting.splice(n,1)[0];out.push(o);done.add(o.id)}
 return out
}
function candidates(s,o,from,to,{exact=false,allowFrozen=false,strictWindows=false,base=new Set(),limit=()=>false}={}){
 if(!materialsFit(s,o)||!allowFrozen&&Object.values(s.frozen||{}).some(arr=>arr.some(x=>x.id===o.id)))return []
 const deps=predecessors(o).map(id=>s.orders.find(p=>p.id===id))
 if(deps.some(p=>!p||!p.state||p.cancelled))return []
 const start=Math.max(from,...deps.map(finishOf)),result=[]
 let examined=0
 for(let h=start;h<to;h++){
  if(!allowFrozen&&s.frozen?.[week(h)])continue
  for(let tech=0;tech<s.staff.length;tech++){
   const d=duration(s,o,tech)
   if(h+d>to||!skilled(s.staff[tech],o.part%3)||eligible(s,tech,h,d))continue
   for(const helpers of crewOptions(s,o,tech,h,d,exact)){
    if(limit())return result
    const windows=(s.windows||[]).filter(w=>w.line===assetLine(s.assets[o.i])&&w.from<=h&&w.to>=h+d).map(w=>w.id)
    const slots=o.window?[o.window]:strictWindows&&o.kind!=='Repair'?windows:[windows[0]||0]
    for(const window of slots){
     examined++
     const p={tech,helpers,when:h,tool:o.tool||0,tools:o.tools||[],after:o.after||0,predecessors:o.predecessors||[],window}
     const r=conflicts(s,o,p)
     if(r.critical.length||r.end>to||r.warnings.some(x=>x.startsWith('Check material shortage')))continue
     const cost=laborEstimate(s,o,p,d),outages=outageKeys(s,o,p,d,base)
     result.push({...p,id:o.id,duration:d,cost,points:directPoints(o,p,d,cost,from)+outages.length,outages})
    }
   }
  }
  // Greedy search looks through an initial feasible band to find cheaper/faster
  // alternatives, but never calls itself exact when truncating candidates.
  if(!exact&&result.length&&h>=result[0].when+6)break
 }
 return result.sort((a,b)=>a.points-b.points||a.when-b.when||a.tech-b.tech||a.helpers.join().localeCompare(b.helpers.join()))
}
function scheduleMetrics(s,queue,scheduled,from,horizon,fixed){
 const by=new Map(queue.map(o=>[o.id,o])),seen=new Set(scheduled.map(o=>o.id)),keys=new Set(),unplanned=queue.filter(o=>!seen.has(o.id))
 let unscheduledPenalty=0,weightedTardiness=0,weightedWait=0,cost=0
 for(const o of unplanned)unscheduledPenalty+=miss(o,horizon)
 for(const row of scheduled){const o=by.get(row.id),end=row.when+row.duration;weightedTardiness+=weight(o)*Math.max(0,end-o.due);weightedWait+=weight(o)*Math.max(0,row.when-from);cost+=row.cost
  for(const k of outageKeys(s,o,row,row.duration,fixed))keys.add(k)
 }
 return {objective:unscheduledPenalty+8*weightedTardiness+weightedWait+cost/1000+keys.size,unscheduledPenalty,weightedTardiness,weightedWait,cost,lostLineHours:keys.size,scheduled:scheduled.length}
}
function relaxedBound(s,o,from,horizon){
 const possible=s.staff.map((t,j)=>j).filter(j=>skilled(s.staff[j],o.part%3))
 if(!possible.length)return miss(o,horizon)
 const d=Math.min(...possible.map(j=>duration(s,o,j))),rate=Math.min(...possible.map(j=>[42,48,55][s.staff[j].trade]*(s.staff[j].contractEnd!=null?1.6:1)))
 // Ignores shifts, helpers, overlapping resources, predecessor and lost
 // production; thus no optimistic claim on a real schedule's optimum.
 return Math.min(miss(o,horizon),weight(o)*Math.max(0,from+d-o.due)*8+(d*rate+requiredMaterials(o).reduce((n,m)=>n+m.qty*[78,410,105,48,150][m.part],0))/1000)
}
function prepared(s,from,horizon,options){
 const copy=structuredClone(s),released=[]
 if(options.emergency){
  const emerg=copy.orders.filter(o=>o.state<3&&!o.cancelled&&o.approval!=='Pending'&&(o.kind==='Repair'||o.priority==='Emergency'))
  if(!emerg.length)return {error:'No approved emergency request is waiting.'}
  for(const o of copy.orders){
   if(o.cancelled||o.state<1||o.state>2||o.kind==='Repair'||o.priority==='Emergency'||o.when+o.duration<=from||o.when>=from+horizon)continue
   if(o.state===2&&!options.includeAuthorized)continue
   const frozen=Object.values(copy.frozen||{}).some(arr=>arr.some(x=>x.id===o.id))||copy.frozen?.[week(o.when)]
   if(frozen&&!options.allowFrozen)continue
   released.push({id:o.id,when:o.when,tech:o.tech,state:o.state,clearance:o.clearance,window:o.window,helpers:o.helpers||[],duration:o.duration})
   o.state=0;delete o.clearance
  }
 }
 const queue=topology(copy.orders.filter(o=>o.state===0&&o.approval!=='Pending'&&o.approval!=='Rejected'&&!o.cancelled))
 return {copy,queue,released}
}
export function optimizeSchedule(s,from=s.h,horizon=168,options={}){
 if(!Number.isInteger(from)||from<s.h||!Number.isInteger(horizon)||horizon<1||horizon>8760)return {scheduled:[],unplanned:[],error:'Choose a future whole-hour start and 1–8,760 hour horizon.'}
 const prep=prepared(s,from,horizon,options);if(prep.error)return {...prep,scheduled:[],unplanned:[]}
 const {copy,queue,released}=prep,to=from+horizon,base=fixedOutages(copy),opts={allowFrozen:!!options.allowFrozen,strictWindows:!!options.strictWindows}
 const initial=structuredClone(copy),scheduled=[]
 // Deterministic heuristic supplies a feasible incumbent for both modes.
 const added=new Set(base)
 for(const o of queue){
  const plan=candidates(copy,o,from,to,{...opts,base:added})[0]
  if(!plan)continue
  if(book(copy,o,plan,opts.allowFrozen))continue
  plan.outages.forEach(k=>added.add(k));scheduled.push(plan)
 }
 let best=scheduled.map(x=>({...x})),bestObj=scheduleMetrics(initial,queue,best,from,horizon,base).objective
 const bounds=queue.map(o=>relaxedBound(initial,o,from,horizon)),lower=bounds.reduce((x,y)=>x+y,0),suffix=Array(bounds.length+1).fill(0)
 for(let j=bounds.length-1;j>=0;j--)suffix[j]=suffix[j+1]+bounds[j]
 const eligibleExact=options.exact!==false&&queue.length<=4&&horizon<=48&&initial.staff.length<=24
 let visits=0,evaluations=0,cutoff=false
 if(eligibleExact&&queue.length){
  const branch=structuredClone(initial),orders=queue.map(o=>branch.orders.find(x=>x.id===o.id)),chosen=[],outages=new Set(base)
  const maxNodes=Math.max(100,Math.min(40000,options.maxNodes??12000)),maxEvaluations=Math.max(100,Math.min(160000,options.maxEvaluations??48000))
  function dfs(k,score){
   if(cutoff)return
   if(++visits>maxNodes){cutoff=true;return}
   if(score+suffix[k]>=bestObj-1e-9)return
   if(k===orders.length){
    if(score<bestObj){bestObj=score;best=chosen.map(x=>({...x}))}
    return
   }
   const o=orders[k],candidateList=candidates(branch,o,from,to,{...opts,exact:true,base:outages,limit:()=>{if(++evaluations>maxEvaluations)cutoff=true;return cutoff}})
   for(const p of candidateList){
    if(cutoff||score+p.points+suffix[k+1]>=bestObj-1e-9)continue
    const snapshot=structuredClone(o),exceptions=branch.exceptions?.length??0
    if(book(branch,o,p,opts.allowFrozen,true))continue
    const keys=p.outages.filter(key=>!outages.has(key));keys.forEach(key=>outages.add(key));chosen.push(p)
    dfs(k+1,score+directPoints(o,p,p.duration,p.cost,from)+keys.length)
    chosen.pop();keys.forEach(key=>outages.delete(key))
    for(const key of Object.keys(o))delete o[key]
    Object.assign(o,snapshot)
    if(branch.exceptions)branch.exceptions.length=exceptions
   }
   dfs(k+1,score+miss(o,horizon))
  }
  dfs(0,0)
 }
 const metrics=scheduleMetrics(initial,queue,best,from,horizon,base),exact=queue.length===0||eligibleExact&&!cutoff
 const lowerBound=exact?metrics.objective:Math.min(metrics.objective,lower),gap=metrics.objective?100*Math.max(0,metrics.objective-lowerBound)/metrics.objective:0
 const by=new Map(best.map(p=>[p.id,p])),unplanned=queue.filter(o=>!by.has(o.id)).map(o=>({id:o.id,reason:'No selected feasible assignment in this horizon under resource and priority constraints.'}))
 const changes=released.map(o=>({id:o.id,oldStart:o.when,newStart:by.get(o.id)?.when??null,oldCrew:o.tech,newCrew:by.get(o.id)?.tech??null,reauthorize:o.state===2,window:by.get(o.id)?.window??0}))
 if(options.apply){
  const updated=structuredClone(initial)
  for(const row of best){const o=updated.orders.find(o=>o.id===row.id),err=book(updated,o,row,opts.allowFrozen);if(err)return {error:'Schedule not applied: '+err,scheduled:[],unplanned:[]};o.manual=true}
  // Preserve object identity for consumers holding current work-order references.
  for(const o of updated.orders){const old=s.orders.find(x=>x.id===o.id)
   if(old&&(by.has(o.id)||released.some(r=>r.id===o.id))){for(const key of Object.keys(old))delete old[key];Object.assign(old,o)}
  }
  if(updated.exceptions)s.exceptions=updated.exceptions
  for(const change of changes){if(change.oldStart!==change.newStart||change.oldCrew!==change.newCrew||change.reauthorize)invalidateWorkPermit(s,change.id);if(change.newStart==null&&opts.allowFrozen&&(s.frozen?.[week(change.oldStart)]||Object.values(s.frozen||{}).some(arr=>arr.some(x=>x.id===change.id))))(s.exceptions??=[]).push({at:s.h,id:change.id,from:change.oldStart,to:from+horizon,deferred:true})}
  ;(s.optimizerHistory??=[]).push({at:s.h,from,horizon,emergency:!!options.emergency,exact,gap,objective:metrics.objective,scheduled:best.map(x=>({id:x.id,when:x.when,tech:x.tech,duration:x.duration})),changes})
 }
 return {scheduled:best,unplanned,changes,metrics,lowerBound,gap,exact,solver:exact?'Bounded exhaustive search — optimum proven':eligibleExact?'Branch-and-bound stopped at evaluation limit':'Feasible priority/resource heuristic',visits,evaluations,eligibleExact,cutoff,applied:!!options.apply}
}
export function levelSchedule(s,from=s.h,horizon=168,apply=false){return optimizeSchedule(s,from,horizon,{apply})}
export function emergencyReplan(s,from=s.h,horizon=168,options={}){return optimizeSchedule(s,from,horizon,{...options,emergency:true})}
export function criticalPath(orders){
 const rows=orders.filter(o=>o.state<5),by=new Map(rows.map(o=>[o.id,o])),memo=new Map(),visiting=new Set()
 function earliest(o){
  if(memo.has(o.id))return memo.get(o.id)
  if(visiting.has(o.id))throw Error('Circular work dependency.')
  visiting.add(o.id);const pred=predecessors(o).map(id=>by.get(id)).filter(Boolean),es=Math.max(0,...pred.map(x=>earliest(x).ef)),d=Math.max(1,o.duration||4),row={id:o.id,es,ef:es+d,d}
  visiting.delete(o.id);memo.set(o.id,row);return row
 }
 for(const o of rows)earliest(o)
 const finish=Math.max(0,...[...memo.values()].map(x=>x.ef))
 for(const row of [...memo.values()].sort((a,b)=>b.es-a.es)){
  const followers=rows.filter(o=>predecessors(o).includes(row.id)).map(o=>memo.get(o.id))
  row.lf=followers.length?Math.min(...followers.map(r=>r.ls)):finish;row.ls=row.lf-row.d;row.slack=row.ls-row.es
 }
 return {finish,rows:[...memo.values()].sort((a,b)=>a.id-b.id)}
}
