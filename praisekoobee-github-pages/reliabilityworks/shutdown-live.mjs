/* The live turnaround is distinct from the optional standalone schedule exercise.
   It uses ordinary campaign work orders, personnel, permits, clock and ledger.
   All authorizations and inspections below refer to the fictional simulation. */
import {request,action,step,tag,bad,log} from './engine.mjs?v=rw7'
import {assetLine,assetMaster,operational,serviceCatalog,editWork,reviewRequest,requiredMaterials,workCrew,workTools} from './asset-core.mjs?v=rw7'
import {eligible,skilled,active,recruit,workday} from './crew.mjs?v=rw7'
import {book,conflicts,duration,finishOf,startOf,week,overlap} from './planning.mjs?v=rw7'
import {reserve} from './inventory.mjs?v=rw7'
import {bookExclusion} from './enterprise.mjs?v=rw7'
import {approvePermit,handback,documentedPermitGate,requiredPermitTypes} from './risk-system.mjs?v=rw7'
const sum=a=>a.reduce((x,y)=>x+y,0),valid=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
const cash=s=>sum(s.cost||[])
const linked=(s,live,id)=>s.orders.find(o=>o.id===live.links[id]?.wo)
const task=(sh,id)=>sh.rows.find(t=>t.id===id)
const done=o=>o?.state===5&&!o.cancelled&&o.closed!=null&&o.start!=null
const globalAssets={1:8,82:9,83:18,84:19,85:28}
const stageMap=['test','clean','condition','replace','overhaul','test','align','test']
const partMap=[2,3,0,0,1,2,4,2]
const liveFor=s=>s.rwRisk?.shutdown?.live
const addScope=(live,t,text)=>{(live.scopeChanges??=[]).push({activity:t.id,at:live.lastCheck??live.start,text})}
const scopeFor=(a,t)=>{const position=t.line?(t.id-2)%8:-1,failed=a.stop
 const serviceType=failed?'replace':position<0?'test':stageMap[position]
 const part=failed?bad(a):position<0?2:partMap[position]
 const materials=serviceCatalog[serviceType]?.materials?[{part,qty:1}]:[]
 const requiredTrades=position===5?[1,2]:position<0?[1,2]:[0]
 return {serviceType,part,materials,requiredTrades}
}
function linkOne(s,sh,t,assetOverride=null){
 const live=sh.live,i=assetOverride??t.asset??globalAssets[t.id],a=s.assets[i]
 if(linked(s,live,t.id)&&!linked(s,live,t.id).cancelled)return ''
 if(!a||!operational(a))return 'Select an active substitute asset for this activity.'
 if(Object.entries(live.links).some(([k,x])=>+k!==t.id&&x.asset===i&&linked(s,live,+k)&&!linked(s,live,+k).cancelled))return 'Another WBS activity already uses this asset. Select another.'
 if(t.line&&assetLine(a)!==t.line)return 'Use an active asset on the activity\'s production line.'
 if(s.orders.some(o=>o.i===i&&o.state<5))return 'Existing open WO on '+tag(i)+'. Complete or independently resolve it first; it will not be overwritten.'
 const o=request(s,i)
 if(!o||o.state!==0)return 'Unable to create a distinct unplanned work order.'
 const spec=scopeFor(a,t),description=t.name+(a.stop?' · simulated active failure requires restorative replacement before acceptance.':' · simulated turnaround task; verify scope and handback.')
 const error=editWork(s,o,{...spec,priority:a.stop?'Emergency':'High',due:Math.max(s.h,live.allowedEnd),requestedBy:'Turnaround WBS '+t.id,scope:description,failureCode:'Unknown',causeCode:'Unverified',remedyCode:spec.serviceType==='replace'?'Replace':spec.serviceType==='align'?'Align':spec.serviceType==='clean'?'Lubricate / clean':spec.serviceType==='overhaul'?'Repair':'Inspect / monitor',documentRef:'Training turnaround '+live.id+' / WBS '+t.id})
 if(error)return error
 Object.assign(o,{manual:true,shutdownId:live.id,shutdownActivity:t.id,shutdownHours:t.d,shutdownCrew:t.crew,shutdownContract:t.contract,shutdownCrane:t.crane,safetyHazards:[t.crane?6:spec.requiredTrades.includes(1)?1:0,7]})
 live.links[t.id]={wo:o.id,asset:i,at:s.h}
 if(a.stop)addScope(live,t,'Active breakdown mapped to corrective replacement, requiring separate scope approval.')
 if(assetOverride!=null)addScope(live,t,'Substitute asset '+tag(i)+' approved for task.')
 return ''
}
export function bindLiveShutdown(s,sh,start,commitExclusion){
 if(!sh||sh.live||sh.elapsed>0||sh.recommissioned||!valid(start,s.h,s.h+87600))return 'Bind a new unexecuted WBS to a future/current campaign hour.'
 if(commitExclusion){
  const error=bookExclusion(s,start,72,'Annual ReliabilityWorks turnaround')
  if(error)return error
 }
 const id=(s.rwRisk.liveSequence??0)+1;s.rwRisk.liveSequence=id
 const live=sh.live={id,start,targetEnd:start+72,allowedEnd:start+72,links:{},blocked:{},exclusion:!!commitExclusion,windows:{},ready:false,accepted:false,at:s.h,lastCheck:s.h,mobilizationCost:0,extra:0,events:[],disruptions:[],scopeChanges:[],decisions:[],startCash:cash(s),seed:(sh.seed^0x38cc29)>>>0,nextEvent:12}
 const list=s.windows??=[]
 for(let line=1;line<=10;line++){
  const windowId=Math.max(0,...list.map(x=>x.id||0))+1
  list.push({id:windowId,line,from:start,to:start+72,shutdownId:id})
  live.windows[line]=windowId
 }
 syncLiveLinks(s,sh);log(s,'Turnaround '+id+' linked to live campaign; '+Object.keys(live.links).length+' distinct WBS work requests created')
 return ''
}
export function syncLiveLinks(s,sh){
 if(!sh.live||sh.live.accepted)return
 const live=sh.live;live.lastCheck=s.h
 for(const t of sh.rows){
  const o=linked(s,live,t.id)
  if(o&&!o.cancelled){delete live.blocked[t.id];continue}
  const error=linkOne(s,sh,t)
  if(error)live.blocked[t.id]=error;else delete live.blocked[t.id]
 }
 for(const t of sh.rows){const o=linked(s,live,t.id);if(o?.state===0)o.predecessors=t.deps.map(id=>live.links[id]?.wo).filter(Boolean)}
}
export function substituteLiveAsset(s,sh,id,i){
 const live=sh?.live,t=task(sh,id)
 if(!live||!t||live.accepted||!valid(i,0,s.assets.length-1)||linked(s,live,id)&&!linked(s,live,id).cancelled)return 'Choose an unlinked activity and an eligible substitute asset.'
 const error=linkOne(s,sh,t,i)
 if(error)return error
 delete live.blocked[id];log(s,'Turnaround '+live.id+' WBS '+id+' linked to substitute '+tag(i));return ''
}
export function mobilizationNeed(s,live){
 const intern=s.staff.filter(t=>t.contractEnd==null).length,contract=s.staff.filter(t=>t.contractEnd!=null&&active(t,live.allowedEnd-1)).length
 const a=Math.max(0,24-intern),b=Math.max(0,35-contract)
 return {intern,contract,hire:a,contractHire:b,cost:a*3000+b*400,days:Math.ceil((live.allowedEnd-s.h+120)/24)}
}
export function mobilizeLive(s,sh){
 const live=sh?.live
 if(!live||live.accepted)return 'Create a live turnaround first.'
 const r=mobilizationNeed(s,live)
 if(r.days<1||r.days>365)return 'Start is outside the contractor booking horizon.'
 if(cash(s)+r.cost>s.budget||live.mobilizationCost+live.extra+r.cost>sh.budget)return 'The estimated recruitment cost exceeds available funding.'
 for(const [count,days] of [[r.hire,0],[r.contractHire,r.days]])for(let j=0;j<count;j++){
  const error=recruit(s,j%3,3,j%3,days)
  if(error)return error
  live.mobilizationCost+=days?400:3000
 }
 live.decisions.push({at:s.h,text:'Mobilized '+r.hire+' internal and '+r.contractHire+' external qualified staff for the simulation.'})
 return ''
}
export function authorizeLiveOvertime(s,sh){
 const live=sh?.live;if(!live||live.accepted)return 'Create an active turnaround.'
 // Explicit learner authorization, actual overtime charges calculated by the core engine.
 for(const t of s.staff)if(active(t,s.h))t.overtimeUntil=Math.max(t.overtimeUntil??0,s.h+168)
 live.decisions.push({at:s.h,text:'Authorized simulated overtime for active workforce through hour '+(s.h+168)})
 return ''
}
export function reviseChangedLiveRequests(s,sh){
 let revised=0,blocked=[]
 for(const t of sh.rows){
  const o=linked(s,sh.live,t.id),a=o&&s.assets[o.i]
  if(!o||o.state!==0||o.cancelled||o.documented)continue
  const spec=scopeFor(a,t)
  const error=editWork(s,o,{...spec,priority:'Emergency',due:Math.max(s.h,sh.live.allowedEnd),requestedBy:'Turnaround revised WBS '+t.id,scope:t.name+' · active equipment failure scope re-reviewed.',failureCode:'Wear / fatigue',causeCode:'Unverified',remedyCode:'Replace',documentRef:'Training revised scope WBS '+t.id})
  if(error)blocked.push(t.id+': '+error);else{invalidatePermit(s,o);revised++}
 }
 return {revised,blocked}
}
export function reviewLiveRequests(s,sh){
 let approved=0,blocked=[]
 for(const t of sh.rows){
  const o=linked(s,sh.live,t.id)
  if(o?.state===0&&o.approval==='Pending'){
   const e=reviewRequest(s,o,true,'Turnaround scope reviewer')
   if(e)blocked.push(t.id+': '+e);else approved++
  }
 }
 return {approved,blocked}
}
export function reserveLiveMaterials(s,sh){
 let reserved=0,blocked=[]
 for(const t of sh.rows){
  const o=linked(s,sh.live,t.id)
  if(!o||o.state>=3||o.cancelled||o.approval!=='Approved'||!requiredMaterials(o).length||o.reserved)continue
  const e=reserve(s,o)
  if(e)blocked.push(t.id+': '+e);else reserved++
 }
 return {reserved,blocked}
}
const preorders=(s,sh,t)=>t.deps.map(id=>linked(s,sh.live,id))
function bookingIndex(s,ignore){
 const by=s.staff.map(()=>[])
 for(const o of s.orders){
  if(o.id===ignore||o.state===0||o.cancelled)continue
  for(const j of workCrew(o))by[j]?.push({from:startOf(o),to:finishOf(o),booked:o.state<4})
 }
 for(const r of s.inspections||[])by[r.owner]?.push({from:r.at,to:r.at+(r.minutes||0)/60,booked:false})
 return by
}
function fatigueForecast(index,from,to){
 const intervals=index.filter(x=>overlap(from-24,to+24,x.from,x.to))
 // Check the complete 24-hour influence window, including already-booked later jobs.
 for(let h=from+1;h<to+24;h++){
  const own=overlap(h-24,h,from,to)
  if(!own)continue
  const used=own+intervals.reduce((n,x)=>n+overlap(h-24,h,x.from,x.to),0)
  if(used>12+1e-9)return false
 }
 return true
}
function plannerResourceIndex(s,sh,ignore){
 const rows=new Map(sh.rows.map(t=>[t.id,t])),usage=new Map()
 for(const o of s.orders){
  if(o.id===ignore||o.shutdownId!==sh.live.id||o.state<1||o.state===5||o.cancelled)continue
  const t=rows.get(o.shutdownActivity);if(!t)continue
  for(let h=Math.max(sh.live.start,startOf(o));h<Math.min(sh.live.allowedEnd,finishOf(o));h++){
   const r=usage.get(h)||{crew:0,contract:0,crane:0}
   r.crew+=t.crew;r.contract+=t.contract;r.crane+=t.crane;usage.set(h,r)
  }
 }
 return usage
}
function indexedCap(usage,t,from,to){
 for(let h=from;h<to;h++){const r=usage.get(h)||{crew:0,contract:0,crane:0};if(r.crew+t.crew>24||r.contract+t.contract>35||r.crane+t.crane>2)return false}
 return true
}
function resourceCap(s,sh,t,from,to,ignore){
 for(let h=from;h<to;h++){
  let intern=0,contract=0,crane=0
  for(const p of s.orders){
   if(p.id===ignore||p.shutdownId!==sh.live.id||p.state<1||p.state===5||!overlap(h,h+1,startOf(p),finishOf(p)))continue
   const q=task(sh,p.shutdownActivity)
   if(!q)continue
   intern+=q.crew;contract+=q.contract;crane+=q.crane
  }
  if(intern+t.crew>24||contract+t.contract>35||crane+t.crane>2)return false
 }
 return true
}
function availableCrew(s,o,t,when,days,slots){
 const d=days,arr=[],load=new Map()
 for(let j=0;j<s.staff.length;j++){
  const staff=s.staff[j]
  if(!staff||!active(staff,when+d-1)||(staff.away??0)>when||(staff.inspectionUntil??0)>when)continue
  if((staff.overtimeUntil??0)<when+d&&Array.from({length:d},(_,h)=>h+when).some(h=>!workday(s,staff,h)))continue
  const ix=slots[j]||[];if(ix.some(x=>x.booked&&overlap(when,when+d,x.from,x.to))||!fatigueForecast(ix,when,when+d))continue
  load.set(j,ix.reduce((n,x)=>n+overlap(when-24,when+48,x.from,x.to),0));arr.push(j)
 }
 arr.sort((a,b)=>s.staff[b].skill-s.staff[a].skill||load.get(a)-load.get(b)||a-b)
 const contractors=j=>s.staff[j].contractEnd!=null
 const intern=arr.filter(j=>!contractors(j)),external=arr.filter(contractors)
 if(intern.length<t.crew||external.length<t.contract)return null
 const need=[...new Set([o.part%3,...(o.requiredTrades||[])])]
 const selected=[],add=j=>{if(j==null)return false;if(!selected.includes(j))selected.push(j);return true}
 const canAdd=j=>!selected.includes(j)&&selected.filter(x=>contractors(x)===contractors(j)).length<(contractors(j)?t.contract:t.crew)
 const lead=arr.find(j=>skilled(s.staff[j],o.part%3)&&(!contractors(j)||t.contract>0))
 if(lead==null)return null;add(lead)
 for(const trade of need)if(!selected.some(j=>skilled(s.staff[j],trade))){
  if(!add(arr.find(j=>canAdd(j)&&skilled(s.staff[j],trade))))return null
 }
 for(const j of [...intern,...external])if(canAdd(j))add(j)
 if(selected.filter(contractors).length!==t.contract||selected.filter(j=>!contractors(j)).length!==t.crew)return null
 return {tech:lead,helpers:selected.filter(x=>x!==lead)}
}
export function planLiveSchedule(s,sh){
 const live=sh?.live;if(!live||live.accepted)return {planned:0,blocked:['No active live turnaround.']}
 let planned=0,blocked=[],rows=[...sh.schedule.rows].sort((a,b)=>a.start-b.start||a.id-b.id)
 for(const t of rows){
  const o=linked(s,live,t.id)
  if(!o||o.cancelled){blocked.push(t.id+': unlinked');continue}
  if(o.state!==0)continue
  if(o.approval!=='Approved'||!o.documented){blocked.push(t.id+': review request and scope');continue}
  if(requiredMaterials(o).length&&!o.reserved){blocked.push(t.id+': reserve materials');continue}
  const p=preorders(s,sh,t)
  if(p.some(x=>!x||x.cancelled||x.state===0)){blocked.push(t.id+': predecessor not planned');continue}
  const latest=p.sort((a,b)=>finishOf(b)-finishOf(a))[0]
  const first=Math.max(s.h,live.start,...p.map(x=>done(x)?x.closed:finishOf(x)))
  let proposal=null
  const slots=bookingIndex(s,o.id),resourceUsage=plannerResourceIndex(s,sh,o.id)
  // The plan uses actual eligible crew, trade coverage, booked tools and real fatigue constraints.
  for(let at=first;at<live.allowedEnd&&!proposal;at++){
   if(s.frozen?.[week(at)])continue
   const maxD=t.d+2
   if(at+t.d>live.allowedEnd)break
   for(let d=t.d;d<=maxD&&!proposal;d++){
    if(at+d>live.allowedEnd||!indexedCap(resourceUsage,t,at,at+d))continue
    const crew=availableCrew(s,o,t,at,d,slots);if(!crew)continue
    if(duration(s,o,crew.tech)>d)continue
    for(const tool of t.crane?[1,5]:[0]){
     const candidate={...crew,when:at,tool,tools:[],after:latest?.id||0,window:live.windows[assetLine(s.assets[o.i])]}
     const result=conflicts(s,o,candidate)
     if(!result.critical.length&&!result.warnings.some(x=>x.startsWith('Check material shortage'))&&result.end<=live.allowedEnd){proposal=candidate;break}
    }
   }
  }
  if(!proposal){blocked.push(t.id+': no crew/tool/fatigue/window slot');continue}
  o.predecessors=t.deps.map(id=>live.links[id]?.wo).filter(Boolean)
  const e=book(s,o,proposal)
  if(e)blocked.push(t.id+': '+e);else{planned++;o.manual=true}
 }
 live.planBlockers=blocked.slice();return {planned,blocked}
}
function invalidatePermit(s,o){for(const p of s.rwRisk.permits||[])if(p.wo===o.id&&['Approved','Handback verified'].includes(p.status))p.status='Reassess required';delete o.clearance}
export function reviseDisruptedPlans(s,sh){
 const live=sh.live,changed=[],block=[]
 for(const t of sh.rows){
  const o=linked(s,live,t.id)
  if(!o||o.state<1||o.state>=3||o.cancelled)continue
  if(s.frozen?.[week(o.when)]){block.push(t.id+': frozen week requires Planner exception');continue}
  o.state=0;o.tech=-1;o.helpers=[];o.tool=0;o.tools=[];o.after=0;o.window=0;o.when=s.h;delete o.duration;invalidatePermit(s,o)
  changed.push(t.id)
 }
 live.ready=false;live.decisions.push({at:s.h,text:'Reopened '+changed.length+' unstarted activities for resource/dependency re-leveling; permits require reassessment.'})
 return {changed,blocked:block}
}
export function extendLiveWindow(s,sh,hours){
 const live=sh?.live
 if(!live||live.accepted||!valid(hours,1,168)||live.allowedEnd+hours>live.start+720)return 'Authorize an extension of 1–168 hours (maximum 720 elapsed hours).'
 live.allowedEnd+=hours
 for(const w of s.windows||[])if(w.shutdownId===live.id)w.to=live.allowedEnd
 live.decisions.push({at:s.h,text:'Work window extended '+hours+' h. The original 72 h planned exclusion and budget baseline remain unchanged.'})
 return ''
}
export function liveReadiness(s,sh){
 const live=sh.live,issues=[]
 if(Object.keys(live.links).length!==85)issues.push('All 85 distinct activities must be linked.')
 for(const t of sh.rows){
  const o=linked(s,live,t.id)
  if(!o||o.cancelled||o.shutdownId!==live.id||o.shutdownActivity!==t.id){issues.push('WBS '+t.id+' has no valid linked work order.');continue}
  if(o.approval!=='Approved'&&o.state<3)issues.push('WBS '+t.id+' request is not approved.')
  if(o.state===0)issues.push('WBS '+t.id+' remains unplanned.')
  if(o.state===1)issues.push('WBS '+t.id+' requires documented permit and authorization.')
  if(o.state>=2&&o.state<5){const gate=documentedPermitGate(s,o,false,true);if(gate)issues.push('WBS '+t.id+': '+gate)}
  if(o.state<3&&requiredMaterials(o).length&&!o.reserved)issues.push('WBS '+t.id+' materials not reserved.')
 }
 return issues
}
export function approveLiveReadiness(s,sh,checks){
 if(!sh?.live||sh.live.accepted||checks.length!==5||checks.some(x=>!x))return 'Confirm all five simulated readiness checks.'
 const issues=liveReadiness(s,sh)
 if(issues.length)return issues.slice(0,6).join(' ')+' ('+issues.length+' outstanding.)'
 sh.live.ready=true;sh.live.readyAt=s.h;return ''
}
const permitTypeFor=t=>t.crane?6:t.line&&(t.id-2)%8===5?1:0
export function authorizeLivePermits(s,sh,owner,checks,evidence){
 const live=sh?.live
 if(!live||!s.staff[owner]||checks.length!==7||checks.some(x=>!x)||!String(evidence).trim())return {authorized:0,blocked:['Confirm each simulated review and provide reviewer/evidence.']}
 let authorized=0,blocked=[]
 for(const t of sh.rows){
  const o=linked(s,live,t.id)
  if(!o||o.state!==1||o.cancelled)continue
  const type=requiredPermitTypes(s,o)[0]??permitTypeFor(t),extras=requiredPermitTypes(s,o).filter(x=>x!==type);if(extras.some(x=>x!==7)){blocked.push(t.id+': extra declared hazard requires individual Safety desk approval');continue}
  const e=approvePermit(s,{wo:o.id,type,extraTypes:extras,owner,jsa:'Training job review · '+t.name+' · '+String(evidence).slice(0,300),hazards:'Task-specific simulator controls reviewed; no real-world authorization.',checks:checks.slice(0,6+extras.length)})
  if(e){blocked.push(t.id+': '+e);continue}
  const err=action(s,o,o.tech,o.when,true)
  if(err)blocked.push(t.id+': '+err);else authorized++
 }
 return {authorized,blocked}
}
function currentDisruption(sh,t,h,verify=false){
 return sh.live.disruptions.find(x=>x.until>h&&(x.scope==='plant'||x.scope==='crane'&&t.crane>0||x.scope==='contract'&&t.contract>0||x.scope==='activity'&&x.activity===t.id||verify&&x.scope==='test'&&x.activity===t.id))
}
export function liveGate(s,o){
 if(!o?.shutdownId||![2,4].includes(o.state))return ''
 const sh=s.rwRisk?.shutdown,live=sh?.live
 if(!live||live.id!==o.shutdownId)return 'Turnaround link is missing; restore the original campaign record.'
 const t=task(sh,o.shutdownActivity)
 if(!t||live.links[t.id]?.wo!==o.id)return 'Activity is not linked to this WBS order.'
 if(live.pending&&(live.pending.scope==='plant'||live.pending.scope==='contract'&&t.contract||live.pending.scope==='crane'&&t.crane||live.pending.activity===t.id))return 'Resolve the pending simulated turnaround issue first.'
 const disruption=currentDisruption(sh,t,s.h,o.state===4);if(disruption)return 'Turnaround disruption: '+disruption.name+' until hour '+disruption.until+'.'
 if(o.state===4)return ''
 if(!live.ready||s.h<live.start||s.h>=live.allowedEnd||s.h+o.duration>live.allowedEnd)return 'Live turnaround is not ready or outside its authorized work window.'
 if(t.deps.some(x=>!done(linked(s,live,x))))return 'All WBS predecessor orders must be verified closed before this activity starts.'
 const crew=workCrew(o),intern=crew.filter(j=>s.staff[j]?.contractEnd==null).length,external=crew.length-intern
 if(intern<t.crew||external<t.contract)return 'Actual internal and external crew assignments do not cover the WBS task.'
 if(t.crane&&!workTools(o).some(x=>x===1||x===5))return 'A scheduled crane is required for this handling activity.'
 if(!resourceCap(s,sh,t,s.h,s.h+o.duration,o.id))return 'The live turnaround crew/crane resource cap would be exceeded.'
 return ''
}
export function shutdownLineHeld(s){
 const live=liveFor(s)
 return !!(live?.exclusion&&!live.accepted&&s.h>=live.targetEnd)
}
export function startLiveReady(s,sh){
 const live=sh?.live
 if(!live?.ready||live.accepted)return {started:0,blocked:['Approve live readiness first.']}
 let started=0,blocked=[]
 for(const t of sh.rows){
  const o=linked(s,live,t.id)
  if(!o||o.state!==2||o.when>s.h)continue
  const e=action(s,o)
  if(e)blocked.push(t.id+': '+e);else started++
 }
 live.executionBlockers=blocked.slice();return {started,blocked}
}
export function verifyLiveJobs(s,sh,checks,evidence){
 const live=sh?.live
 if(!live||checks.length!==4||checks.some(x=>!x)||!String(evidence).trim())return {verified:0,blocked:['Review simulated acceptance checks and document findings before closure.']}
 let verified=0,blocked=[]
 for(const t of sh.rows){
  const o=linked(s,live,t.id)
  if(!o||o.state!==4)continue
  const permit=s.rwRisk.permits.filter(x=>x.wo===o.id).at(-1)
  if(!permit){blocked.push(t.id+': missing approved permit');continue}
  const err=permit.status==='Handback verified'?'':handback(s,permit.id,checks,String(evidence).slice(0,400)+' · '+t.name)
  if(err){blocked.push(t.id+': '+err);continue}
  o.completionReport=String(evidence).slice(0,400)+' · WBS '+t.id
  const e=action(s,o,o.tech,o.when,true)
  if(e)blocked.push(t.id+': '+e);else verified++
 }
 live.verificationBlockers=blocked.slice();return {verified,blocked}
}
const events=[
 {name:'Unexpected component damage',scope:'activity',delay:5,cost:9800,revision:true},
 {name:'Additional inspection finding',scope:'activity',delay:3,cost:3800,revision:true},
 {name:'Missing replacement parts',scope:'activity',delay:4,cost:6500},
 {name:'Contractor mobilization delay',scope:'contract',delay:3,cost:4800},
 {name:'Failed post-maintenance testing',scope:'test',delay:4,cost:7200},
 {name:'Unavailable lifting equipment',scope:'crane',delay:3,cost:4300},
 {name:'Severe weather interruption',scope:'plant',delay:3,cost:3400},
 {name:'Emergency scope change',scope:'activity',delay:5,cost:9200,revision:true}
]
function maybeEvent(s,sh){
 const live=sh.live,elapsed=s.h-live.start
 if(live.pending||elapsed<live.nextEvent||live.accepted)return
 live.nextEvent+=12
 live.seed=(Math.imul(live.seed,1664525)+1013904223)>>>0
 if(live.seed/4294967296>=.7)return
 const e=events[Math.floor(live.seed/4294967296*events.length/.7)%events.length]
 const candidates=sh.rows.filter(t=>{const o=linked(s,live,t.id);return o&&!o.cancelled&&(e.scope==='test'?o.state===4:e.revision?o.state<3:o.state<5)})
 if(['activity','test'].includes(e.scope)&&!candidates.length)return
 const selected=candidates[Math.floor(live.seed/32003)%Math.max(1,candidates.length)]
 live.pending={...e,activity:selected?.id,at:s.h};log(s,'Turnaround event · '+e.name)
}
export function liveTick(s){
 const sh=s.rwRisk?.shutdown,live=sh?.live
 if(!live?.ready||live.accepted||s.h<live.start||sh.rows.every(t=>done(linked(s,live,t.id))))return false
 live.lastCheck=s.h;maybeEvent(s,sh)
 return !!live.pending
}
export function advanceLiveShutdown(s,sh,hours){
 const live=sh?.live
 if(!live?.ready||live.accepted||live.pending||!valid(hours,1,24))return 'Approve readiness, resolve pending disruptions and choose 1–24 h.'
 let advanced=0
 for(let j=0;j<hours;j++){
  const alert=step(s);advanced++
  live.lastCheck=s.h
  if(alert||live.pending||sh.rows.some(t=>linked(s,live,t.id)?.state===4))break
 }
 return {advanced}
}
export function resolveLiveDisruption(s,sh,choice){
 const live=sh?.live,e=live?.pending
 if(!e||!['wait','expedite'].includes(choice))return 'Resolve the pending issue by selecting a response.'
 const delay=choice==='wait'?e.delay:Math.ceil(e.delay/2),cost=choice==='wait'?e.cost:Math.round(e.cost*1.65)
 if(cash(s)+cost>s.budget)return 'Insufficient campaign budget for this simulated response.'
 s.cost[0]+=cost;live.extra+=cost
 const item={...e,choice,delay,cost,at:s.h,until:s.h+delay}
 live.events.push(item);live.disruptions.push(item);live.pending=null
 if(e.revision){
  const o=linked(s,live,e.activity),t=task(sh,e.activity)
  if(o&&o.state<3&&!s.frozen?.[week(o.when)]){
   o.state=0;o.approval='Pending';o.shutdownHours=Math.min(24,(o.shutdownHours||t.d)+2);o.scope=(o.scope||t.name)+' · '+e.name+'; scope revised for review.'
   o.tech=-1;o.helpers=[];o.after=0;o.tool=0;o.tools=[];o.window=0;delete o.duration;invalidatePermit(s,o)
   live.ready=false;addScope(live,t,'Added two work hours and reopened request after '+e.name+'.')
  }
 }
 log(s,'Turnaround '+e.name+' response · '+choice+' '+delay+' h · $'+cost);return ''
}
// Lower-bound forecast from actual progress, booked dates, known holds and dependencies.
 // Future shared-resource releveling or new disruptions may lengthen this estimate.
function forecastFinish(records,asof,live){
 const ends={}
 for(const {t,o} of records){
  const deps=Math.max(0,...t.deps.map(id=>ends[id]??asof))
  const holds=live.disruptions.filter(x=>x.until>asof&&(x.scope==='plant'||x.scope==='crane'&&t.crane||x.scope==='contract'&&t.contract||x.activity===t.id))
  const until=Math.max(asof,...holds.map(x=>x.until))
  ends[t.id]=done(o)?o.closed:o.state===4?until:o.state===3?Math.max(until,o.end):Math.max(until,deps,startOf(o))+(o.duration??t.d)
 }
 return Object.values(ends)
}
export function liveMetrics(s,sh){
 const live=sh.live,asof=live.acceptedAt??s.h,elapsed=Math.max(0,asof-live.start),records=sh.rows.map(t=>({t,o:linked(s,live,t.id)}))
 const completed=records.filter(x=>done(x.o)),planned=sh.schedule.rows,
 ev=sum(completed.map(x=>x.t.cost)),pv=sum(planned.map(t=>t.cost*Math.max(0,Math.min(1,(elapsed-t.start)/t.d))))
 const ac=live.mobilizationCost+live.extra+sum(records.map(({o})=>o?.start!=null?(o.cost||0)+(o.materialCost||0)+(o.scopeCost||0):0))
 const scheduled=records.filter(x=>x.o&&x.o.state>0&&!x.o.cancelled),forecast=scheduled.length===85?Math.max(elapsed,...forecastFinish(records,asof,live).map(end=>end-live.start)):null
 return {elapsed,completed:completed.length,linked:records.filter(x=>x.o&&!x.o.cancelled).length,approved:records.filter(x=>x.o?.approval==='Approved'&&!x.o.cancelled).length,planned:scheduled.length,ev,pv,ac,spi:pv?ev/pv:null,cpi:ac?ev/ac:null,forecast,late:Math.max(0,elapsed-72),predictedLate:forecast==null?null:Math.max(0,forecast-72),cashDelta:(live.acceptedCash??cash(s))-live.startCash,accepted:!!live.accepted}
}
export function acceptLiveShutdown(s,sh,checks,evidence){
 const live=sh?.live
 if(!live||live.accepted||checks.length!==4||checks.some(x=>!x)||!String(evidence).trim())return 'Confirm final simulated handback and document evidence.'
 if(live.pending||live.disruptions.some(x=>x.until>s.h))return 'Resolve facility-wide disruptions before final handback.'
 if(liveMetrics(s,sh).completed!==85)return 'Every linked WBS activity must have an actual completed and verified CMMS order.'
 if(s.orders.some(o=>o.shutdownId===live.id&&o.induced&&s.assets[o.i]?.conditionAlert))return 'Review maintenance-induced condition warnings before final release.'
 live.accepted=true;live.acceptedAt=s.h;live.acceptedCash=cash(s);live.evidence=String(evidence).trim().slice(0,500)
 log(s,'Live turnaround '+live.id+' accepted after 85 verified WBS jobs');return ''
}
