import {allocateLineStrip,runParallel} from './parallel-lines.js'
import {allocateOutbound} from './truck-scheduling.js'
import {evaluatePermissives} from './interlocks.js'
import {runFinishing,completeFinishing} from './finishing.js'
import {finalizeAuxiliary} from './auxiliary-scada.js'
import {stageFlow} from './production-flow.js'
import {metallurgyEffect} from './metallurgy.js'
import {utilityPlan,meters} from './utilities.js'
import {scenario,drills} from './safety.js'
import {componentOpening,componentFor,weakest,componentService,ageComponents,refreshAggregate} from './components.js'
import {beginParts,issueParts,finishParts,partFor} from './spare-catalog.js'
// Training assumptions. Tons are continuous and each order ships when complete.
export const machines=['Forming rolls','HF welder','Cutoff saw']
export const stations=['forming','welder','saw']
export const wearRateForPace=pace=>pace<=.88?.72:pace<=.96?.72+(pace-.88)*3.5:1.48
export const modeledFailureRisk=(wear,pace)=>Math.min(1,Math.max(0,(wear-60)/40)*wearRateForPace(pace))
export const pipe=[
 {name:'4″ Standard',rate:18,price:940},
 {name:'6″ Structural',rate:23,price:905},
 {name:'8″ Heavy wall',rate:30,price:875}
]
export const jobs=[
 ['Quick-change tooling',15000,'Size changes take 0.5 h instead of 1.25 h.'],
 ['Weld process trial',18000,'A validated setting cuts rejects by 1.4 percentage points.'],
 ['Condition monitoring',12000,'Predictive maintenance uses 0.5 h and costs $1,100 per asset.']
]
export const cases=[
 ['A cutoff saw is jammed. An operator requests access inside the guard.','Keep clear. Refer to authorized personnel for site lockout/tagout and verification before access.','Rely on the emergency stop.','Wait until the blade looks stationary.','A stopped blade can still have hazardous stored energy. Only authorized personnel may release the equipment under site procedures.',2],
 ['A forklift is approaching a blind crossing used by the inspection crew.','Stop traffic, separate pedestrians and restore controlled access.','Ask pedestrians to listen for the horn.','Rely on the driver to make eye contact.','Separate people and mobile equipment before clearing the crossing.',0],
 ['A damaged cable is visible at the welder cabinet.','Restrict access and call qualified electrical personnel for safe isolation and release.','Wait for a fault alarm.','Rely on the operator’s gloves.','An electrical hazard can exist before an alarm trips.',1],
 ['A pressurized hose is misting near the forming stand.','Keep everyone away and request authorized isolation and stored-energy verification.','Treat it as a housekeeping issue.','Only reduce the rolling speed.','Fluid injection injuries can occur even when a leak looks small.',0],
 ['A coil is suspended above the normal access route.','Close the route and coordinate a safe exclusion zone with the lift team.','Allow one person through at a time.','Count on hard hats.','Keep people clear of suspended loads and the potential drop zone.',0],
 ['A guard interlock on the saw failed its check.','Hold the equipment for authorized repair and validated guard testing.','Post a warning sign and continue.','Assign a dedicated observer instead.','Administrative controls cannot replace a required functioning guard.',2],
 ['Welding fumes are accumulating after extraction stops.','Stop the affected work and request ventilation assessment and clearance.','Rotate operators more often.','Open a door and assume the air is safe.','Exposure control needs verified ventilation and site clearance.',1],
 ['An alarm sounds during a smoke event at the drive cabinet.','Follow the emergency plan, evacuate and report to the muster point.','Finish the pipe first.','Wait at the cabinet for a supervisor.','Emergency response takes priority over production.',0]
]
export const events=[
 ['Normal operations','No additional disruption.'],
 ['Coil delivery delayed','Regular delivery cancelled.','Restore delivery · $1,500',1500],
 ['Carrier shortage','Lose one loading slot.','Replace carrier · $750',750],
 ['Peak electricity tariff','Power costs $0.24/kWh.','Secure $0.12/kWh · $950',950],
 ['Slitter crew absent','Base slitting capacity falls to 160 t.','Call relief crew · $1,400',1400],
 ['Unexpected customer demand','New 48 t order at $1,400/t due within two days. Normal late charges apply.','Add one dispatch slot · $600',600],
 ['Steel price increase','Pay an extra $68 per gross ton consumed.','Secure normal price · $6,000',6000],
 ['Power interruption','Two hours offline and $800 restart expense.','Backup power · 30 min offline · $2,400',2400],
 ['Welder deterioration','Welder wear rises 15 points before service.','Specialist adjustment · limit increase to 4 points · $1,250',1250],
 ['Customer complaint','Trace disputed pipe for 1 h and pay a $2,000 credit.','Parallel trace · 15 min and credit included · $2,800',2800],
 ['Regulatory inspection','Compliance review takes 1.5 h and costs $500.','Bring records team · 30 min · $1,200',1200],
 ['Weld quality failure','Reject rate rises 4 percentage points.','Extra seam checks · limit rise to 1 point · $1,100',1100],
 ['Corporate budget reduction','Freeze new capital projects for this shift.','Request funding exception · $500',500]
]
export const conditions=events.map(e=>e[0])
export function drawEvent(s,u){
 s.event=u<.52?0:Math.min(12,1+Math.floor((u*100-52+1e-10)/4))
 if(s.event===5&&s.day<=30){
  // Rush references have their own persistent sequence, separate from interplant transfers.
  let id=Math.max(800000000,s.nextRushId||800000000);while(s.orders.some(o=>o.id===id))id++;s.nextRushId=id+1
  s.orders.push({id,sku:0,release:s.day,due:Math.min(30,s.day+2),qty:48,left:48,price:1400,ship:0})
 }
}

export function inventory(s){
 return s.orders.reduce((v,o)=>v+(o.ship?0:o.qty-o.left),0)
}
export const crews=['Alex · Mill crew','Ben · Specialist']
export function booking(s){
 const job=s.calendar?.[s.day]
 return {service:job?.service??-1,tech:job?.tech??0}
}
export function initial(){
 const orders=[]
 for(let k=0;k<6;k++)for(let i=0;i<3;i++){
  const sku=(k+i)%3, qty=pipe[sku].rate*[17,19,16][i]
  orders.push({id:101+orders.length,sku,qty,left:qty,release:k*5+1,due:k*5+[2,4,5][i],ship:0})
 }
 return {stock:350,event:0,day:1,orders,wear:[49,75,32],kits:2,installed:[],last:0,log:[],strikes:0,cleared:false}
}
export function queue(s){return s.orders.filter(o=>o.release<=s.day&&!o.ship&&o.left>1e-7)}
export function next(s,plan,forecast=false,modelFailure=false){
 const t=structuredClone(s)
 const d=t.day
 if(d>30||(!forecast&&!t.cleared))throw Error('Safety clearance required')
 const row={day:d,hours:12+plan.extra,setup:0,repair:0,pm:0,run:0,gross:0,good:0,earned:0,sales:0,maintenance:0,investment:0,late:0,failures:0,station:null,events:[],lots:[],scrap:0}
 const disruption=plan.disruption||null,aux=plan.auxiliary||null,weather=plan.weather||null,workforce=plan.workforce||null,crewHold=!!workforce?.lineHold,hse=plan.hse||null,interlocks=evaluatePermissives(plan.interlocks,s,plan),rollingHold=!!plan.scadaHold||crewHold||!!hse?.lineHold||!!interlocks?.rollingHold
 if(interlocks){row.interlocks=interlocks;for(const e of interlocks.checks)row.events.push(e.id+' · '+e.status);for(const e of interlocks.held)row.events.push(e.id+' · '+e.scope+' interlock held')}
 if(plan.predictive)row.predictive=structuredClone(plan.predictive)
 if(aux){row.auxiliary=structuredClone(aux);row.maintenance+=aux.cost;for(const w of aux.work)row.events.push(w.id+' · '+w.asset+' · '+(w.type==='CM'?'auxiliary fault / repair':'auxiliary service')+' · '+w.cost+' USD')}
 if(hse){row.hse=structuredClone(hse);if(hse.lineHold)row.events.push('Safety management rolling restriction');if(hse.logisticsHold)row.events.push('Safety management logistics restriction');if(hse.siteHold)row.events.push('Safety management site restriction');for(const a of hse.actions)row.events.push(a.id+' · corrective action scheduled');for(const d of hse.deferred)row.events.push(d.id+' · corrective action deferred')}
 if(workforce){row.workforce=structuredClone(workforce);row.workforceHold=crewHold;row.workforceDispatchHold=workforce.dispatchHold}
 const incident=t.event||0,respond=!!incident&&!!t.eventResponse
 t.eventResponse=false
 const event=respond?0:incident
 row.incident=incident
 row.response=respond?events[incident][2]:'Standard'
 row.eventCost=respond?events[incident][3]:({7:800,9:2000,10:500}[incident]||0)
 row.eventHours=({7:respond?.5:2,9:respond?.25:1,10:respond?.5:1.5}[incident]||0)
 const eventBase=row.eventHours;if(aux)row.eventHours+=aux.delay;if(disruption){row.disruption=structuredClone(disruption);row.eventCost+=disruption.fee;row.eventHours+=disruption.delay;for(const x of disruption.entries)row.events.push(x.id+' · '+x.title+(x.pending?' · response authorized':x.mitigated?' · mitigation active':''));for(const x of disruption.newOrders)row.events.push('Seasonal order #'+x.id+' · '+x.qty+' t accepted')}
 const modeled=!!plan.parts||!!plan.componentModel||!!t.components
 if(modeled){const opening=componentOpening(t);t.components=opening.wear;refreshAggregate(t);row.componentCondition={baseline:opening.baseline,opening:{...t.components}}}
 if(incident===8){
  if(modeled){t.components['weld-inductor']=Math.min(100,t.components['weld-inductor']+(respond?4:15));refreshAggregate(t)}
  else t.wear[1]=Math.min(100,t.wear[1]+(respond?4:15))
 }
 if(modeled)row.componentCondition.open={...t.components}
 row.condition=conditions[incident]
 if(weather){row.weatherOps=structuredClone(weather);row.eventCost+=weather.extraCost;if(weather.weather==='Rain'||weather.weather==='Snow')row.events.push(weather.reason+' · '+weather.extraCost+' USD yard preparation')}
 row.opening=t.stock??350
 row.received=event===1||workforce?.receivingHold||hse?.logisticsHold||weather?.closed?0:(plan.delivery??240)*(weather?.deliveryFactor??1)*(disruption?.inboundFactor??1)
 row.expedited=plan.rush&&!workforce?.receivingHold&&!hse?.logisticsHold&&!weather?.closed?120*(weather?.deliveryFactor??1)*(disruption?.inboundFactor??1):0
 row.slitLimit=(event===4&&!workforce?160:320)+(plan.second?160:0)
 if(workforce?.slitLimit!=null)row.slitLimit=Math.min(row.slitLimit,workforce.slitLimit+(plan.second?160:0))
 if(aux)row.slitLimit*=aux.slitFactor
 if(workforce){
  if(crewHold)row.events.push('Workforce rolling hold · '+workforce.holdReasons.join('; '))
  if(workforce.receivingHold)row.events.push('Receiving deferred · workforce coverage')
  if(workforce.dispatchHold)row.events.push('Dispatch held · workforce coverage')
  if(workforce.premium)row.events.push('Qualified shift relief · $'+workforce.premium)
  if(workforce.slitLimit!=null)row.events.push('Staffed slitting capacity · '+row.slitLimit+' t')
 }
 if(plan.physical){row.physical=structuredClone(plan.physical);const coil=s=>s.kind==='coil';row.transferOutT=row.physical.departures.filter(coil).reduce((n,s)=>n+s.qty,0);row.transferInT=row.physical.arrivals.filter(coil).reduce((n,s)=>n+s.qty,0);row.reservedCoilT=row.physical.reservations.filter(coil).reduce((n,s)=>n+s.qty,0);for(const s of row.physical.departures)row.events.push(s.id+' departed · interplant '+s.kind);for(const s of row.physical.arrivals)row.events.push(s.id+' received · interplant '+s.kind);for(const d of row.physical.delayed)row.events.push(d.id+' '+d.direction+' deferred · '+d.reason)}
 const supply=row.opening+row.received+row.expedited+(row.transferInT||0)-(row.transferOutT||0),usableSupply=Math.max(0,supply-(row.reservedCoilT||0))
 if(plan.flow)row.flow=stageFlow(plan.flow,row)
 let strip=row.flow?.active?row.flow.availableT:Math.min(row.slitLimit,usableSupply)
 if(strip>usableSupply+1e-5)throw Error('Prepared material exceeds available raw stock')
 const fullStrip=strip,lineAllocation=allocateLineStrip(t,strip,plan.parallel);strip=lineAllocation.primary
 row.openYard=inventory(t)
 row.contracts=(t.contracts||[]).filter(c=>c.day===d)
 for(const c of row.contracts)row.events.push('Rush #'+c.id+(c.choice==='decline'?' declined':' accepted'))
 row.labDecisions=(t.reviews||[]).filter(v=>v.day===d)
 row.inspectionHold=!!t.inspectionHold||workforce?.qualityAvailable===false||!!aux?.inspectHold||!!interlocks?.dispatchHold
 if(aux?.inspectHold)row.events.push('Auxiliary inspection restriction · no dispatch or release verification')
 if(t.inspectionHold)row.events.push('Inspection hold · dispatch blocked')
 if(workforce?.qualityAvailable===false)row.events.push('Quality staffing gap · inspections and dispatch restricted')
 row.slots=row.inspectionHold||workforce?.dispatchHold||hse?.logisticsHold||plan.qaGlobalHold||weather?.closed?0:Math.max(0,Math.min(workforce?.maxSlots??Infinity,(plan.slots??1)-(event===2?1:0)+(incident===5&&respond?1:0))-(aux?.slotReduction||0)-(weather?.slotReduction||0)-(disruption?.slotReduction||0))
 row.freight=(row.received?550:0)+(row.expedited?3200:0)+(plan.second?1800:0)+(plan.outbound?0:Math.max(0,(plan.slots??1)-1)*900)+(row.physical?.freight||0)
 if(incident)row.events.push(row.condition+" · "+row.response)
 if(event!==12&&plan.project>=0&&!t.installed.includes(plan.project)){
  t.installed.push(plan.project)
  row.investment=jobs[plan.project][1]
  row.events.push(jobs[plan.project][0])
 }
 if(!plan.parts&&plan.buy&&t.kits<4){t.kits++;row.maintenance+=1200}
 const used=t.installed.includes(2)
 const u=row.utilities=utilityPlan(plan,event),pace=u.pace
 const wearRate=wearRateForPace(pace)
 row.workOrders=[]
 row.openKits=s.kits
 if(plan.parts){row.parts=beginParts(plan.parts);row.maintenance+=row.parts.freight;for(const p of row.parts.receipts)row.events.push(p.id+' · '+p.qty+' '+partFor(p.part).sku+' received');for(const p of row.parts.delayed)row.events.push(p.id+' delayed · '+p.reason)}
 if(t.calendar)delete t.calendar[d]
 const service=(i,failed,target=null)=>{
  const component=modeled?(failed?weakest(t.components,i):componentFor(target)?.asset===i?target:null):null
  const part=componentFor(component)

  const tech=plan.tech===1?1:0
  const reference=(!failed&&plan.maintenanceReference)||('S'+((plan.parts?.index??d-1)+1)+'-'+(failed?'CM':'PM')+'-'+d)
  const issue=row.parts?issueParts(row.parts,i,component,failed,reference):null
  if(issue?.deferred){row.events.push('Planned service deferred · missing '+issue.missing.map(id=>partFor(id).sku).join(', '));return}
  const stocked=issue?issue.stocked:t.kits>0
  if(!issue&&stocked)t.kits--
  const emergency=!!workforce&&workforce.maintenance===0&&failed,thin=!!workforce&&workforce.maintenance===1
  const duration=(failed?3:used?.5:1)+(issue?issue.delay:stocked?0:1.5)-(tech?(failed?1:.25):0)+(emergency?1.5:thin?.5:0)
  const cost=(failed?5200:used?1100:1650)+(issue?issue.cost:stocked?0:2600)+tech*650+(emergency?2200:0)
  row.workOrders.push({id:(failed?'CM':'PM')+'-'+d,asset:i,tech,duration,cost,stocked,wear:part?t.components[component]:t.wear[i],...(part?{component}:{} ),...(emergency?{externalRepair:true}:thin?{reducedCrew:true}:{}),...(issue?{partIssues:issue.issues,partCost:issue.cost,partDelay:issue.delay,managedParts:true}:{})})
  row[failed?'repair':'pm']+=duration
  row.maintenance+=cost
  if(modeled)componentService(t,i,component)
  else t.wear[i]=5
  row.events.push(machines[i]+(part?' · '+part.name:'')+(failed?' failure':' service')+(stocked?'':issue?' · expedited component pack':' · expedited kit'))
  if(issue?.delay)row.events.push('Emergency spare sourcing · '+issue.delay.toFixed(2)+' h delay · $'+issue.cost.toFixed(0)+' parts')
  if(emergency)row.events.push('Qualified emergency maintenance callout · additional $2,200 and 1.5 h');if(thin)row.events.push('Reduced maintenance crew · additional 0.5 h');if(failed){row.failures++;row.station=i}
 }
 if(plan.service>=0){if(hse?.siteHold)row.events.push('Planned service deferred · managed site safety restriction');else if(workforce?.maintenance===0||workforce?.maintenanceHold)row.events.push('Planned service deferred · required workforce coverage unavailable');else service(plan.service,false,plan.component)}
 // Only the most exposed asset can fail in one shift.
 const critical=t.wear.indexOf(Math.max(...t.wear))
 const risk=modeledFailureRisk(t.wear[critical],pace)
 row.risk=risk;row.critical=critical;if(modeled)row.criticalComponent=weakest(t.components,critical)
 if(!rollingHold&&(forecast?modelFailure&&risk>0:Math.random()<risk))service(critical,true)
 if(modeled)row.componentCondition.runStart={...t.components}
 row.drill=scenario(d,plan.drill)
 row.safety=drills[row.drill]?.[10]||0
 row.stage=0;row.misses=0
 row.stopAt=row.pm+row.repair+2
 if(row.safety)row.events.push(drills[row.drill][0]+" drill · "+row.safety+" h hold")
 const eventLimit=Math.max(0,row.hours-row.pm-row.repair-row.safety)
 row.eventHours=Math.min(row.eventHours,eventLimit)
 if(row.auxiliary)row.auxiliary.appliedDelay=Math.max(0,Math.min(row.auxiliary.delay,row.eventHours-Math.min(eventBase,eventLimit)))
 if(row.disruption)row.disruption.appliedDelay=Math.max(0,Math.min(disruption.delay,row.eventHours-Math.min(eventBase+(aux?.delay||0),eventLimit)))
 let available=Math.max(0,row.hours-row.pm-row.repair-row.safety-row.eventHours)
 const checks=!!plan.quality&&workforce?.qualityAvailable!==false
 const metal=metallurgyEffect(plan.metallurgy,row)
 if(metal)row.metallurgy=metal
 const defect=Math.max(.005,.012+(metal?.rejectAdd||0)+(disruption?.rejectAdd||0)+(incident===11?(respond?.01:.04):0)+Math.max(0,t.wear[1]-40)*.00065+(pace===1?.024:0)-(checks?.012:0)-(t.installed.includes(1)?.014:0))
 row.defect=defect
 if(plan.scadaHold){row.scadaHold=true;row.events.push('Manager-directed production hold')}
 if(!rollingHold)for(const order of queue(t)){
  const product=pipe[order.sku]
  const setup=Math.abs(t.last-order.sku)*(t.installed.includes(0)?.5:1.25)
  if(strip<1e-7||available<=setup+1e-7)break
  t.last=order.sku
  const rate=product.rate*pace
  const hours=Math.min(strip/rate,available-setup,order.left/(rate*(1-defect)))
  const gross=hours*rate, good=Math.min(order.left,gross*(1-defect))
  strip=Math.max(0,strip-gross);order.left-=good
  row.setup+=setup;row.run+=hours;row.good+=good;row.gross+=gross;row.earned+=good/product.rate
  row.lots.push({id:order.id,good,hours,setup})
  available-=hours+setup
  if(order.left<1e-7){
   order.left=0
   row.events.push('#'+order.id+(plan.finishing?' rolling completed':' bundled'))
  }
 }
 const parallel=runParallel(t,row,plan,lineAllocation,fullStrip-row.gross,{pipe,queue,held:rollingHold,checks,event,incident,pace});if(parallel)row.parallel=parallel
 row.stock=t.stock=Math.max(0,supply-row.gross)
 row.blocked=hse?.lineHold?'Safety management hold':plan.scadaHold?'Manager line hold':crewHold?'Workforce line hold':interlocks?.rollingHold?'Latched rolling interlock':strip<1e-7&&queue(t).length>0&&available>0?(row.flow?.active?'Prepared strip buffer depleted':usableSupply<=row.slitLimit?(row.reservedCoilT?'Interplant reserved coils':'Coil shortage'):'Slitting limit'):''
 if(row.blocked)row.events.push(row.blocked)
 row.shipped=0
 if(plan.finishing)row.finishing=runFinishing(plan.finishing,s.orders,t.orders,row)
 const ready=t.orders.filter(o=>!o.ship&&!o.left).sort((a,b)=>a.due-b.due)
 const qaBlocked=new Set(plan.qaBlockedOrders||[])
 if(qaBlocked.size||plan.qaGlobalHold){row.qaBlockedOrders=[...qaBlocked];row.qaGlobalHold=!!plan.qaGlobalHold;row.events.push(plan.qaGlobalHold?'Quality genealogy exception · all dispatch held':'Lot quality quarantine · ' +qaBlocked.size+' order(s) held')}
 const dispatchEligible=ready.filter(o=>!qaBlocked.has(o.id)&&(!row.finishing||row.finishing.ready.includes(o.id)))
 if(plan.outbound){row.outbound=allocateOutbound(plan.outbound,row,dispatchEligible,t.orders);row.freight+=row.outbound.fee;for(const o of row.outbound.outcomes)row.events.push(o.id+' · '+o.status+' · '+o.reason)}
 const dispatchOrders=row.outbound?row.outbound.selected.map(id=>dispatchEligible.find(o=>o.id===id)):dispatchEligible.slice(0,row.slots)
 for(const order of dispatchOrders){
  order.ship=d;row.sales+=order.qty*(order.price??pipe[order.sku].price)
  row.shipped+=order.qty
  row.events.push('#'+order.id+' dispatched')
 }
 row.waiting=ready.filter(o=>!o.ship).length
 row.yard=inventory(t)
 if(row.finishing)completeFinishing(row,t.orders)
 row.receipts=t.receivable||0
 row.receivable=t.receivable=row.sales
 Object.assign(row,meters(u,row.hours,row.run))
 if(parallel)for(const k of ['energy','waterCost','kWh','water','airVolume'])row[k]+=parallel[k]
 if(u.constraint!=='None')row.events.push(u.constraint+' speed limit · '+Math.round(pace*100)+'%')
 row.labor=9000+plan.extra*850+(workforce?.premium||0)+(workforce?.training?.fee||0)+(parallel?.labor||0)
 if(metal&&row.gross>0&&metal.knownT>0){metal.fee=metal.plannedFee;if(metal.fee)row.events.push('Modeled process assurance · '+metal.recipe+' · '+metal.fee+' USD')}
 row.checks=(checks?850:0)+(plan.qaVerificationCost||0)+(interlocks?.fee||0)+(parallel?.checks||0)+(metal?.fee||0)
 row.steel=row.gross*680
 row.scrapCost=(row.gross-row.good)*680
 if(hse)row.safetyManagementHours=hse.lineHold?Math.max(0,available):0
 row.idle=Math.max(0,available-(row.safetyManagementHours||0))
 const increases=[7,10*u.wearFactor,8].map(rate=>rate*wearRate*row.run/12)
 if(modeled){ageComponents(t,increases);row.componentCondition.close={...t.components}}
 else t.wear=t.wear.map((v,i)=>Math.min(100,v+increases[i]))
 row.closeKits=t.kits
 if(row.parts)finishParts(row.parts)
 row.endWear=t.wear.slice()
 row.scrap=row.gross-row.good
 row.late=t.orders.filter(o=>!o.ship&&o.due<=d).length*3000
 row.actionSpend=(t.tasks||[]).reduce((v,a)=>v+(a.done===d?(a.budget||0):0),0)+(hse?.actionSpend||0)
 row.escalationCost=250*(t.tasks||[]).filter(a=>a.created&&!a.done&&a.due<d).length
 if(event===6)row.eventCost+=68*row.gross
 if(row.finishing)row.finishingCost=row.finishing.cost
 row.cost=(row.finishingCost||0)+row.eventCost+row.maintenance+row.investment+row.steel+row.labor+row.late+row.checks+row.freight+row.energy+row.waterCost+row.actionSpend+row.escalationCost
 if(parallel){
  const p=parallel.primary
  Object.assign(p,{labor:row.labor-parallel.labor,maintenance:row.maintenance-parallel.lines.reduce((n,l)=>n+l.maintenance,0),checks:row.checks-parallel.checks,energy:row.energy-parallel.energy,waterCost:row.waterCost-parallel.waterCost,kWh:row.kWh-parallel.kWh,water:row.water-parallel.water,airVolume:row.airVolume-parallel.airVolume})
 }
 row.net=row.receipts-row.cost
 row.ebitda=row.sales-row.cost+row.investment+(row.yard-row.openYard)*680
 if(!forecast){
  if(d<30)drawEvent(t,Math.random())
 }
 row.pace=pace;row.quality=workforce?checks:plan.quality
 finalizeAuxiliary(row)
 t.log.push(row);t.day++;t.cleared=false
 return t
}
export function stats(s){
 const sum=k=>s.log.reduce((a,r)=>a+r[k],0),h=sum('hours'),fail=sum('failures')
 const due=s.orders.filter(o=>o.due<s.day)
 return {h,good:sum('good'),cash:sum('net'),pm:sum('maintenance'),repair:sum('repair'),fail,run:sum('run'),scrap:sum('scrap'),setup:sum('setup'),idle:sum('idle'),service:sum('pm'),
 oee:h?sum('earned')/h:null,availability:h?sum('run')/h:null,delivery:due.length?due.filter(o=>o.ship&&o.ship<=o.due).length/due.length:null}
}
