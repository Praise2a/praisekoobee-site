import {lineDecision,recordLineResult} from './production-plan.mjs?v=rw7'
import {archiveReading,archiveEvents} from './history.mjs?v=rw7'
import {initializeEnterprise,enterpriseSnapshot,productionOpen,enterpriseHour,utilityLineOpen} from './enterprise.mjs?v=rw7'
import {permitGate,shutdownLineHeld,liveTick,safetyLineHeld,safetyWorkHeld} from './risk-system.mjs?v=rw7'
import {receive,assignLot,failureNotice} from './purchasing.mjs?v=rw7'
import {issue,carry,movement,settings,traceIssue,availableForJob,verifyIssuedSerials,receiveRepairable,arriveCatalogDelivery} from './inventory.mjs?v=rw7'
import {labor,eligible,skilled,active} from './crew.mjs?v=rw7'
import {conflicts,book,week} from "./planning.mjs?v=rw7"
import {taskCost,taskMinutes} from './pm.mjs?v=rw7'
import {periodMaintenance,missedService} from './maintenance-period.mjs?v=rw7'
import {assetType,assetLine,assetTag,assetMaster,operational,strategies as strategySpecs,strategyDue,plannedTask,resetService,deterioration,idleDeterioration,equipmentAgeYears,effectiveComponentAges,restorationEffect,failureHazard,workCrew,requiredMaterials,serviceCatalog,inspectionMeasure} from './asset-core.mjs?v=rw7'
export {assetType,assetLine,assetMaster,operational,healthBand} from './asset-core.mjs?v=rw7'
export const names=['Coil handler','Slitter','Straightener','Forming stand','HF welder','Sizing mill','Flying saw','Hydrotester','Bundler','Cooling pump']
export const trades=['Mechanical','Electrical','Instrumentation']
export const parts=['Bearing','Drive','Sensor','Seal','Coupling']
export const strategies=strategySpecs.map(x=>x.name)
export const sum=a=>a.reduce((x,y)=>x+y,0)
export const mean=a=>sum(a)/a.length
export const random=s=>(s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296
export const date=(s,h=s.h)=>new Date(Date.parse(s.start+'T07:00Z')+h*3600000).toISOString().slice(0,16).replace('T',' ')
export const line=i=>1+Math.floor(i/10)
export const health=a=>Math.max(0,100-Math.max(...a.wear))
export const bad=a=>a.wear.indexOf(Math.max(...a.wear))
export const tag=i=>assetTag({i})
export const log=(s,msg)=>{s.events.unshift([s.h,msg]);archiveEvents(s)}
export function create(start='2026-01-05',seed=247){
 const s={v:1,start,seed,initial:seed,h:0,budget:1500000,load:100,auto:false,pause:true,orders:[],tasks:[],events:[],deliveries:[],cost:[0,0,0,0,0,0,0,0],done:[],risks:[],history:[],notes:[],stock:[24,15,18,15,20],staff:Array.from({length:14},(_,i)=>({name:'Technician '+(i+1),trade:i<8?0:i<12?1:2,skill:i%3+1,away:0})),run:0,good:0,total:0,down:0,fail:0,repair:0,fixed:0,pm:0,ontime:0}
 s.assets=Array.from({length:100},(_,i)=>({i,wear:parts.map(()=>random(s)*49),hours:0,age:Math.floor(random(s)*330),interval:500,policy:0,critical:[0,4,7,9].includes(i%10),fail:0,stop:false,readings:[],life:0,lives:[],cost:0,down:0}))
 s.assets[3].dueAt=0;s.assets[3].wear[0]=83;s.assets[3].age=502
 log(s,'Morning handover · High vibration on L01-04. Review the inspection and plan service.')
 initializeEnterprise(s,true)
 return s
}
export const open=(s,i)=>s.orders.find(o=>o.i===i&&o.state<5)
export const due=strategyDue
export function inspect(s,a){
 const w=Math.min(100,Math.max(...a.wear)),m=a.master||{},ambient=(m.temperature??22)-22,stress=(m.mechanicalLoad??100)/100,contamination=Math.max(0,(m.dust??1)-1),r=[s.h,+(34+w*.54*s.load/100*stress+ambient*.35).toFixed(1),+(.8+w*w/980*stress+Math.max(0,95-(m.alignment??95))*.018).toFixed(2),Math.round(28+1.65*a.wear[0]+contamination*12),Math.round(100-w),
 +(50+a.wear[0]*.35).toFixed(1),+(a.wear[2]*.04).toFixed(2),+(a.wear[3]*.055).toFixed(2),+(a.wear[4]*.09).toFixed(1),Math.max(0,Math.round((a.master?.lubrication??95)-a.wear[0]*.35)),+(a.wear[4]*.06+(100-(a.master?.alignment??95))*.04).toFixed(2),+(a.wear[1]*.045).toFixed(2),+(34+a.wear[3]*.5+s.load/100*5*stress+ambient*.35).toFixed(1)]
 if(a.readings.at(-1)?.[0]!==s.h)a.readings.push(r);else a.readings[a.readings.length-1]=r;if(a.readings.length>365)archiveReading(a,a.readings.shift())
 return r
}
export const stages=['Requested','Planned','Authorized','In progress','Verify','Closed']
export function request(s,i){
 const a=s.assets[i],old=open(s,i)
 if(!a||!operational(a))return null
 if(old)return old
 if(due(a))a.dueAt??=s.h
 const o={i,initialHealth:health(a),id:s.orders.length+1,at:s.h,when:s.h,part:bad(a),state:0,tech:-1,kind:a.stop?'Repair':'PM',due:a.stop?s.h+8:(a.dueAt??(s.h+(a.policy===0?Math.max(0,a.interval-a.age):0)))+24,priority:a.critical?'High':'Normal'}
 if(!a.stop&&(a.servicePlan||a.policy>2)){
  o.serviceType=plannedTask(a);o.approval='Approved';o.requestedBy='Approved PM program';o.scope='Execute approved strategy revision '+(a.servicePlan?.revision??1)+'; confirm post-service condition.';o.tool=a.servicePlan?.tool||0;o.preferredTech=a.servicePlan?.owner??null;o.documentRef=assetMaster(s,a).manual
 }
 if(a.stop)o.priority='Emergency'
 s.orders.push(o);log(s,'WO '+o.id+' · '+tag(i)+' '+o.kind+' requested');return o
}
export function action(s,o,tech,when,permit=false){
 const a=s.assets[o.i],t=s.staff[tech]
 if(!a||!operational(a))return 'Asset is retired or unavailable.'
 const gate=permitGate(s,o);if(gate)return gate
 if(o.state===0){
  const reason=book(s,o,{tech,helpers:o.helpers||[],when,tool:o.tool||0,tools:o.tools||[],after:o.after||0,window:o.window||0})
  if(reason)return reason.startsWith('Frozen')?'Use Planner to approve a frozen schedule exception.':reason
  log(s,'WO '+o.id+' · '+tag(o.i)+' planned')
  return ''
 }else if(o.state===1){
  if(!permit)return 'Confirm simulated safety clearance first.'
  o.clearance=s.h
 }else if(o.state===2){
  if(!Number.isFinite(o.clearance)||o.clearance>s.h)return 'Confirm simulated safety clearance before starting work.'
  if(s.h<o.when)return 'Wait for the scheduled hour.'
  const conflict=conflicts(s,o,{...o,when:s.h},true).critical
  if(conflict.length)return conflict.join(' ')
  if(workCrew(o).some(j=>(s.staff[j].inspectionUntil??0)>s.h||s.staff[j].away>s.h||s.orders.some(p=>p.id!==o.id&&workCrew(p).includes(j)&&p.state===3)))return 'Technician unavailable.'
  const scope=serviceCatalog[o.serviceType],materials=requiredMaterials(o)
  const extraSpend=scope?(scope.name==='Complete equipment replacement'?assetMaster(s,a).replacement:scope.fee):0
  const crew=workCrew(o),wages=crew.map(j=>labor(s,s.staff[j],s.h,o.duration))
  const jobWage=wages.reduce((n,v)=>n+v.charge,0)
  if(sum(s.cost)+jobWage+extraSpend>s.budget)return 'Insufficient maintenance budget for this service scope.'
  // Legacy jobs retain the original reservation/lot behavior. Detailed plans
  // allocate their complete BOM atomically; no materials are consumed on a shortage.
  if(!scope&&!o.materials){const error=issue(s,o);if(error)return error;assignLot(s,o)}
  else{
   const short=materials.find(m=>availableForJob(s,o,m.part)<m.qty||s.stock[m.part]-s.orders.filter(p=>p.id!==o.id&&p.state<3&&p.reserved).reduce((n,p)=>n+requiredMaterials(p).filter(x=>x.part===m.part).reduce((t,x)=>t+x.qty,0),0)<m.qty)
   if(short){if(o.blockedAt==null){o.blockedAt=s.h;s.stockouts=(s.stockouts||0)+1};(o.blockedParts??=[]);if(!o.blockedParts.includes(short.part))o.blockedParts.push(short.part);return parts[short.part]+' unavailable for the complete planned material requirement.'}
   o.installLots={}
   for(const m of materials){
    for(let j=0;j<m.qty;j++){const item={part:m.part};assignLot(s,item);if(j===0)o.installLots[m.part]=item}
    movement(s,m.part,-m.qty,'Issue WO '+o.id);const returned=traceIssue(s,o,m.part,m.qty)
    if(returned)s.cores={...s.cores,[m.part]:(s.cores?.[m.part]||0)+returned}
   }
   if(o.installLots[o.part])Object.assign(o,o.installLots[o.part])
   o.reserved=false;if(o.blockedAt!=null)o.waited=s.h-o.blockedAt
  }
  o.start=s.h;o.end=s.h+o.duration;o.startedCrew=crew.slice();o.startedEmergency=o.kind==='Repair'||!!o.emergency
  o.cost=jobWage;o.extra=wages.reduce((n,v)=>n+v.extra,0);o.crewCosts=crew.map((j,i)=>({tech:j,cost:wages[i].charge,extra:wages[i].extra}))
  o.actualMaterials=materials.map(m=>({...m}));o.materialCost=materials.reduce((n,m)=>n+m.qty*[78,410,105,48,150][m.part],0)
  a.materialUsageCost=(a.materialUsageCost||0)+o.materialCost
  o.scopeCost=extraSpend;o.estimatedCost??=o.cost+o.materialCost+extraSpend
  o.skill=.6*s.staff[o.tech].skill+.4*crew.reduce((n,j)=>n+s.staff[j].skill,0)/crew.length
  o.effect=restorationEffect(a,o);o.restoration=o.effect.restoration
  s.cost[0]+=o.cost+(scope&&['equipment','design'].includes(o.serviceType)?0:extraSpend);a.cost+=o.cost+extraSpend
  if(scope&&['equipment','design'].includes(o.serviceType))s.cost[3]=(s.cost[3]||0)+extraSpend
 }else if(o.state===4){
  if(!permit)return 'Confirm return-to-service verification.'
  if(o.documented&&!String(o.completionReport||'').trim())return 'Record technician completion findings before handback.'
  a.installed??={}
  const quality=a.quality??=[1,1,1,1,1],scope=serviceCatalog[o.serviceType],ages=effectiveComponentAges(a),effect=o.effect??restorationEffect(a,o),part=scope?.component??o.part
  if(a.stop&&scope&&!scope.restoration)return 'Non-restorative inspection cannot return a failed asset to service.'
  if(!scope){
   if(o.vendor!=null)a.installed[o.part]={vendor:o.vendor,po:o.po,expires:o.expires,installed:s.h}
   else delete a.installed[o.part]
   quality[o.part]=o.life||1
   a.wear[o.part]=0;a.wear=a.wear.map((w,j)=>j===o.part?0:w*(1-effect.restoration*.18));ages[o.part]=0;a.stop=false
  }else{
   const factor=effect.restoration
   if(o.serviceType==='equipment'){
    a.wear=a.wear.map(()=>0);a.componentAges=[0,0,0,0,0];a.physicalAgeYears=0;a.life=0;a.stop=false;a.upgraded=false;delete a.capitalWear;a.installed={};a.quality=[1,1,1,1,1]
    a.master={...assetMaster(s,a),installed:date(s).slice(0,10),previousInstallations:[...(a.master?.previousInstallations||[]),assetMaster(s,a).installed]}
   }else if(o.serviceType==='replace'){
    // Replace the selected component, preserve age of the remaining machine.
    a.wear[part]=0;a.wear=a.wear.map((w,j)=>j===part?0:w*(1-factor*.08));ages[part]=0;a.stop=false
   }else if(o.serviceType==='overhaul'){
    a.wear=a.wear.map(w=>w*(1-factor));a.componentAges=ages.map(x=>Math.round(x*(1-factor)));a.stop=false
   }else if(factor>0){
    a.wear[part]*=1-factor; a.wear=a.wear.map((w,j)=>j===part?w:w*(1-factor*.18));ages[part]*=1-factor*.55
    if(o.serviceType==='design')a.upgraded=true
    if(o.kind==='Repair')a.stop=false
   }
   if(scope.materials)for(const m of requiredMaterials(o)){
    const lot=o.installLots?.[m.part]
    if(lot?.vendor!=null)a.installed[m.part]={vendor:lot.vendor,po:lot.po,expires:lot.expires,installed:s.h}
    else delete a.installed[m.part]
    quality[m.part]=lot?.life||1
   }
   if(o.serviceType==='lubricate'||o.serviceType==='align'||o.serviceType==='clean'){
    const m=a.master??=assetMaster(s,a)
    if(o.serviceType==='lubricate')m.lubrication=Math.min(100,m.lubrication+30*factor)
    if(o.serviceType==='align')m.alignment=Math.min(100,m.alignment+50*factor)
    if(o.serviceType==='clean')m.dust=Math.max(.1,m.dust*.75)
   }
  }
  if(!scope||scope.restoration>0){
   // Only work on the affected component, overhaul, or complete replacement
   // removes a previously observed latent maintenance defect.
   if(a.inducedDefect&&(a.inducedDefect.component===part||['overhaul','equipment'].includes(o.serviceType)))delete a.inducedDefect
   if(random(s)<effect.inducedRisk){
    a.wear[part]=Math.min(99.5,a.wear[part]+28);a.conditionAlert=true;o.induced=true
    const defect={at:s.h,wo:o.id,component:part,remaining:12}
    a.inducedDefect={...defect};(a.maintenanceInduced??=[]).push(defect)
    log(s,tag(a.i)+' maintenance quality warning · latent defect may cause failure after 12 operating hours unless corrected')
   }
  }
  a.age=0
  verifyIssuedSerials(s,o);resetService(a,s,{clearCondition:!scope||scope.restoration>0});if(!a.stop)delete a.standbyUntil;if(a.inducedDefect)a.conditionAlert=true;o.actualLabor=workCrew(o).length*o.duration;o.actualCost=o.cost+(o.materialCost||0)+(o.scopeCost||0);o.costVariance=o.actualCost-(o.estimatedCost??o.actualCost)
  o.verifiedHealth=health(a)
  if(o.kind==='Corrective'&&a.dueAt!=null){o.pmDeadline=a.dueAt+24;s.pm++;if(s.h<=o.pmDeadline)s.ontime++}
  if(o.kind==='Repair'){s.fixed++;s.repair+=o.duration}else if(o.kind==='PM'){o.pmDeadline=Math.min(o.due??Infinity,a.dueAt!=null?a.dueAt+24:Infinity);if(!Number.isFinite(o.pmDeadline))o.pmDeadline=s.h;s.pm++;if(s.h<=o.pmDeadline)s.ontime++}
  delete a.dueAt
  o.closed=s.h
 }else return 'Order is not actionable.'
 o.state++;log(s,'WO '+o.id+' · '+tag(o.i)+' '+stages[o.state]);return ''
}
export function buy(s,part,qty,fast){
 if(!Number.isInteger(qty)||qty<1||qty>200)return
 const amount=qty*[78,410,105,48,150][part]*(fast?1.4:1)
 if(!Number.isFinite(amount)||sum(s.cost)+amount>s.budget)return 'Insufficient purchasing budget.'
 s.cost[1]+=amount;s.deliveries.push({part,qty,eta:s.h+(fast?24:168),amount})
 log(s,'Purchase · '+qty+' × '+parts[part])
}
export function fault(s,a,{induced=false}={}){
 if(!operational(a)||a.stop||open(s,a.i)?.state>=3)return
 const defect=induced?a.inducedDefect:null,failedPart=defect?.component??bad(a)
 failureNotice(s,a,failedPart)
 if(defect){(a.maintenanceInducedFailures??=[]).push({at:s.h,wo:defect.wo,component:failedPart});delete a.inducedDefect;log(s,tag(a.i)+' maintenance-induced failure traced to WO '+defect.wo)}
 if(a.dueAt!=null){missedService(s,a,'Failure before verified preventive service');delete a.dueAt}
 a.fail++;a.stop=true;s.fail++;a.lives.push(a.life);a.life=0
 if(a.standbyInstalled){a.standbyUntil=s.h+24;log(s,tag(a.i)+' simulated standby supplying line for up to 24 h')}
 const o=request(s,a.i)
 if(o.kind!=='Repair'){
  delete o.clearance;o.reserved=false
  if(s.frozen?.[week(o.when)])(s.exceptions??=[]).push({at:s.h,id:o.id,from:o.when,to:s.h})
  Object.assign(o,{part:bad(a),state:0,kind:'Repair',tech:-1,when:s.h,tool:0,after:0,window:0,due:s.h+8,priority:'Emergency',approval:undefined})
  delete o.serviceType;delete o.materials;delete o.helpers;delete o.tools;delete o.documented
 }
 if(defect){o.part=failedPart;o.inducedFailureSource=defect.wo}
 log(s,tag(a.i)+' failed · '+parts[o.part]+' · review WO '+o.id)
}
export function step(s){
 const enterpriseBefore=enterpriseSnapshot(s)
 let alert=false
 const before=s.good,oldDown=s.down
 for(const a of s.assets)if(operational(a)){a.calendarHours??=s.h;a.physicalAgeYears??=equipmentAgeYears(s,a);effectiveComponentAges(a);if(!a.stop&&due(a))a.dueAt??=s.h;a.opportunity=false;a.runningLastHour=a.runningLastHour??null}

 const jobs=new Map(s.orders.filter(o=>o.state<5).map(o=>[o.i,o]))
 if(s.auto){
  for(const a of s.assets){
   if(!operational(a))continue
   let o=jobs.get(a.i)
   if(!o&&due(a)&&!a.stop){o=request(s,a.i);jobs.set(a.i,o)}
   if(!o||o.review||o.kind==='Repair'||a.critical||o.manual||o.approval==='Pending')continue
   if(!o.state){
    const tech=s.staff.findIndex((t,j)=>skilled(t,o.part%3)&&!eligible(s,j,s.h,7-t.skill)&&!s.orders.some(p=>workCrew(p).includes(j)&&p.state>0&&p.state<4))
    if(tech>=0)action(s,o,tech,s.h)
   }
   if(o.state===1)action(s,o,0,0,true)
   if(o.state===2)action(s,o)
   if(o.state===4)action(s,o,0,0,true)
  }
 }
 const groups=Array.from({length:10},()=>[])
 for(const a of s.assets)if(operational(a))groups[assetLine(a)-1]?.push(a)
 if(productionOpen(s))for(let l=0;l<10;l++){
  const group=groups[l],decision=lineDecision(s,l+1)
  if(!utilityLineOpen(s,l+1)||shutdownLineHeld(s)||safetyLineHeld(s,l+1)){s.down++;recordLineResult(enterpriseBefore,l+1,decision,0,0,true);for(const a of group){a.runningLastHour=false;a.opportunity=true}continue}
  if(!decision.allow&&!decision.setup){s.down++;recordLineResult(enterpriseBefore,l+1,decision);for(const a of group){a.runningLastHour=false;a.opportunity=true}continue}
  const covered=a=>a.stop&&a.standbyInstalled&&a.standbyUntil>s.h
  if(group.some(a=>!covered(a)&&(a.stop||jobs.get(a.i)?.state>=3&&jobs.get(a.i)?.state<5))){
   s.down++;recordLineResult(enterpriseBefore,l+1,decision,0,0,true);for(const a of group){
    a.opportunity=true;a.runningLastHour=false
    if(a.stop||[3,4].includes(jobs.get(a.i)?.state))a.down++
    else if(due(a))a.dueAt??=s.h
   }
   continue
  }
  if(!decision.allow){s.down++;recordLineResult(enterpriseBefore,l+1,decision);for(const a of group){a.runningLastHour=false;a.opportunity=true}continue}
  s.run++
  let worst=0
  for(const a of group){
   if(covered(a)){a.down++;a.runningLastHour=false;a.standbyHours=(a.standbyHours||0)+1;continue}
   const speed=s.load*decision.factor
   a.cycles=(a.cycles??0)+Math.round(60*speed/100);a.hours++;a.age++;a.life++;a.componentAges=a.componentAges.map(x=>x+1)
   if(a.runningLastHour===false){a.starts=(a.starts??0)+1;a.wear[1]+=.03;a.wear[4]+=.02}
   a.runningLastHour=true
   for(let j=0;j<5;j++)a.wear[j]=Math.min(100,a.wear[j]+deterioration(a,j,speed,random(s)))
   const w=100-health(a);worst=Math.max(worst,w)
   if(a.inducedDefect)a.inducedDefect.remaining--
   const induced=a.inducedDefect?.remaining<=0
   if(w>=100||induced||random(s)<failureHazard(a)){
    fault(s,a,{induced});alert=true
   }
  }
  const gross=(s.nominalRate??1.8)*s.load/100*(1-Math.max(0,worst-65)*.003)*decision.factor
  for(const a of group)if(!covered(a))a.tonnes=(a.tonnes??0)+gross; s.total+=gross;const prime=gross*(.992-Math.max(0,worst-65)*.001);s.good+=prime;recordLineResult(enterpriseBefore,l+1,decision,gross,prime)
 }else for(const a of s.assets)if(operational(a)){a.opportunity=true;a.runningLastHour=false}
 carry(s)
 s.h++
 for(const d of s.deliveries)if(!d.received&&!d.cancelled&&d.arrived==null&&d.eta<=s.h){if(!d.catalogSku){receive(s,d);receiveRepairable(s,d)}else arriveCatalogDelivery(s,d);log(s,parts[d.part]+(d.received?' received':' awaiting inspection'))}
 for(const a of s.assets){
  if(!operational(a))continue
  a.calendarHours=(a.calendarHours??s.h-1)+1;a.physicalAgeYears+=1/(365.2425*24)
  if(a.runningLastHour===false)a.wear=a.wear.map((w,j)=>w<100?Math.min(99.9,w+idleDeterioration(a,j)):w)
  if(!a.stop&&due(a)&&a.dueAt==null){
   a.dueAt=s.h
   const o=jobs.get(a.i)
   if(o?.kind==='PM'&&o.state!==5)o.due=Math.min(o.due,s.h+24)
  }
  if(a.plan&&inspectDue(s,a))alert=true
 }
 for(const o of jobs.values())if(o.state===3&&safetyWorkHeld(s,o)){o.end++;(o.workPauses??=[]).push([s.h-1,s.h]);o.pausedHours=(o.pausedHours||0)+1}else if(o.state===3&&o.end<=s.h){o.state=4;log(s,'WO '+o.id+' ready for verification');if(o.review||!s.auto||o.kind==='Repair'||s.assets[o.i].critical)alert=true}
 if(s.h%24===0){
  for(const a of s.assets)inspect(s,a)
  const e=random(s)
  if(e<.12){const pool=s.staff.filter(t=>active(t,s.h));const t=pool[Math.floor(random(s)*pool.length)];if(t){t.away=Math.max(t.away,s.h+24);log(s,t.name+' unavailable for new work for 24 h')}}
  else if(e<.22){const d=s.deliveries.find(d=>!d.received&&d.arrived==null&&d.v==null);if(d){d.eta+=24;log(s,'Delivery delayed one day')}}
  else if(e<.34){const a=s.assets[Math.floor(random(s)*s.assets.length)];if(operational(a)){a.wear[bad(a)]=Math.min(100,a.wear[bad(a)]+7);a.conditionAlert=true;log(s,tag(a.i)+' contamination warning')}}
 }
 if((s.h-1)%24===0)s.history.push({day:s.h-1,good:0,down:0})
 const day=s.history.at(-1);day.good+=s.good-before;day.down+=s.down-oldDown;day.cost=sum(s.cost)
 const turnaroundAlert=liveTick(s);alert=enterpriseHour(s,enterpriseBefore)||turnaroundAlert||alert;archiveEvents(s)
 return alert&&s.pause
}
export function kpi(s){
 const div=(a,b)=>b?a/b:null
 const planned=s.enterprise?.plannedHours??10*s.h
 return [div(s.run,planned),div(s.total,(s.nominalRate??1.8)*s.run),div(s.good,s.total),div(s.good,(s.nominalRate??1.8)*planned),div(s.run,s.fail),div(s.repair,s.fixed),periodMaintenance(s).pm]
}
export function renewal(beta,eta,cp,cf,T){
 let area=0
 for(let i=0;i<600;i++)area+=Math.exp(-(((i+.5)*T/600/eta)**beta))*T/600
 const r=Math.exp(-((T/eta)**beta))
 return [T,r,(cp*r+cf*(1-r))/area,area]
}

// Inspection deadlines are independent of service intervals and work order closure.
export const bases=['Calendar hours','Operating hours','Gross tonnes','Calendar or operating hours','Calendar months','Production cycles','Condition threshold']
export const checks=[
 ['Temperature','°C',80,'below'],
 ['Vibration','mm/s',4.5,'below'],
 ['Oil particles','ppm',150,'below'],
 ['Health','%',35,'above'],
 ['Noise','dBA',75,'below'],['Reference error','%',2,'below'],
 ['Leakage','mL/min',3,'below'],['Speed deviation','%',5,'below'],['Lubricant level / condition','%',65,'above'],['Mounting / alignment deviation','mm',3.5,'below'],['Electrical imbalance','%',4,'below'],['Cooling return temperature','°C',78,'below']
]
export const fails=(r,j,a=null,s=null)=>{if(a&&s){const m=inspectionMeasure(s,a,j,r[j+1]);return m.direction==='min'?m.value<m.limit-1e-9:m.value>m.limit+1e-9}return checks[j][3]==='above'?r[j+1]<checks[j][2]:r[j+1]>checks[j][2]}
function meters(s,a){return [s.h,a.hours,a.tonnes??0,0,s.h,a.cycles??0,health(a)]}
export function schedule(s,i,basis,interval,limit,grace,items,owner){
 if(!s.assets[i]||!operational(s.assets[i])||!bases[basis]||![interval,grace,limit].every(Number.isInteger)||interval<1||interval>87600||limit<1||limit>87600||grace<0||grace>168||!items.length||new Set(items).size!==items.length||items.some(j=>!checks[j])||!s.staff[owner])return 'Choose tasks, an interval of 1–87,600 and a grace period of 0–168 hours.'
 if(basis===4&&interval>120)return 'Choose 1 to 120 calendar months.'
 if(basis===6&&interval>100)return 'Use a health threshold from 1 to 100 percent.'
 const a=s.assets[i]
 if(taskMinutes(items)>60)return 'Split the inspection into a round of 60 minutes or less.'
 if(a.plan?.trigger!=null)return 'Complete the due inspection before changing its schedule.'
 const revision=(a.pmRevision||0)+1
 a.pmRevision=revision
 a.plan={basis,interval,limit,grace,items,owner,revision,start:meters(s,a)}
 ;(a.plans??=[]).push({...a.plan,at:s.h})
 inspectDue(s,a)
 log(s,tag(i)+' inspection scheduled · '+bases[basis])
 return ''
}
export function distances(s,a){
 const p=a.plan,m=meters(s,a)
 if(p.basis===6)return [[6,health(a)-p.interval]]
 if(p.basis===4){
  const start=new Date(Date.parse(s.start+'T07:00Z')+p.start[0]*3600000)
  const next=new Date(start)
  next.setUTCDate(1);next.setUTCMonth(next.getUTCMonth()+p.interval)
  const end=new Date(next);end.setUTCMonth(end.getUTCMonth()+1,0)
  next.setUTCDate(Math.min(end.getUTCDate(),start.getUTCDate()))
  return [[0,(next-start)/3600000+p.start[0]-s.h]]
 }
 return (p.basis===3?[0,1]:[p.basis]).map(j=>[j,p.start[j]+(j===1&&p.basis===3?p.limit:p.interval)-m[j]])
}
export function inspectDue(s,a){
 const p=a.plan
 if(!p||p.trigger!=null)return false
 if(p.latched){
  if(health(a)>p.interval)p.latched=false
  return false
 }
 const hit=distances(s,a).find(([,left])=>left<=1e-8)
 if(!hit)return false
 p.trigger=s.h;p.deadline=s.h+p.grace;p.meter=hit[0]
 log(s,tag(a.i)+' checklist due · '+bases[p.meter])
 return true
}
export function complete(s,i,answers,memo){
 const a=s.assets[i],p=a.plan
 if(!p||p.trigger==null)return 'No open inspection.'
 const minutes=taskMinutes(p.items),cost=taskCost(p.items,labor(s,s.staff[p.owner],s.h,1).charge)
 const unavailable=eligible(s,p.owner,s.h,minutes/60)
 if(unavailable)return unavailable
 if((s.staff[p.owner].inspectionUntil??0)>s.h)return 'Inspector booked this hour. Reassign or advance the clock.'
 if(s.staff[p.owner].away>s.h||s.orders.some(o=>workCrew(o).includes(p.owner)&&o.state===3))return 'Inspector unavailable. Reassign the inspection.'
 const r=inspect(s,a),measurements=p.items.map(j=>inspectionMeasure(s,a,j,r[j+1]))
 if(measurements.some(m=>m.blocked))return measurements.find(m=>m.blocked).blocked
 if(answers.length!==p.items.length||answers.some(x=>![1,2].includes(x)))return 'Record Pass or Fail for every task.'
 if(p.items.some((j,n)=>answers[n]!==1+Number(fails(r,j,a,s))))return 'Review your decisions against the displayed limits. Equality passes.'
 const defects=p.items.filter(j=>fails(r,j,a,s))
 if(defects.length&&!memo.trim())return 'Document the abnormal reading and proposed follow-up.'
 if(defects.length&&[3,4].includes(open(s,i)?.state))return 'Verify the ongoing maintenance first, then reassess.'
 const o=defects.length?request(s,i):null
 if(o){
  if(o.kind==='PM'&&a.dueAt==null)o.kind='Corrective'
  o.review=true;o.priority='High';o.due=Math.min(o.due,s.h+24)
  if(o.state>0){o.state=0;o.tech=-1;delete o.clearance}
 }
 s.staff[p.owner].inspectionUntil=s.h+Math.ceil(minutes/60)
 s.cost[0]+=cost;a.inspectionCost=(a.inspectionCost||0)+cost
 const values=r.slice();p.items.forEach((j,k)=>{values[j+1]=measurements[k].value})
 const record={i,cost,minutes,revision:p.revision,at:s.h,trigger:p.trigger,deadline:p.deadline,owner:p.owner,meter:p.meter,items:p.items,values,rawValues:r,limitEvidence:p.items.map((j,k)=>({j,...measurements[k]})),defects,memo:memo.trim().slice(0,240),wo:o?.id}
 ;(s.inspections??=[]).push(record)
 log(s,tag(i)+' inspection '+(o?'flagged · WO '+o.id:'passed'))
 p.start=meters(s,a);p.latched=p.basis===6&&health(a)<=p.interval;delete p.deadline;delete p.trigger;delete p.meter
 return ''
}
export function audit(s){
 const records=s.inspections||[],pending=s.assets.filter(a=>a.plan?.trigger!=null)
 const late=pending.filter(a=>s.h>a.plan.deadline)
 const timely=records.filter(r=>r.at<=r.deadline).length
 const compliance=periodMaintenance(s)
 return {records,pending,late,timely,rate:compliance.inspection,assessed:compliance.inspectionDue,missed:compliance.inspectionDetail.missed}
}
