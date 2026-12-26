import {utilityPlan,meters} from './utilities.js'
import {scenario,drills} from './safety.js'
// Training assumptions. Tons are continuous and each order ships when complete.
export const machines=['Forming rolls','HF welder','Cutoff saw']
export const stations=['forming','welder','saw']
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
export const conditions=['Normal operations','Supplier delayed · no inbound coils','Carrier shortage · one fewer loading slot','Peak tariff · electricity doubles','Slitter crew absent · capacity falls to 160 t']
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
 const event=t.event||0
 row.condition=conditions[event]
 row.opening=t.stock??350
 row.received=event===1?0:(plan.delivery??240)
 row.expedited=plan.rush?120:0
 row.slitLimit=(event===4?160:320)+(plan.second?160:0)
 const supply=row.opening+row.received+row.expedited
 let strip=Math.min(row.slitLimit,supply)
 row.openYard=inventory(t)
 row.contracts=(t.contracts||[]).filter(c=>c.day===d)
 for(const c of row.contracts)row.events.push('Rush #'+c.id+(c.choice==='decline'?' declined':' accepted'))
 row.labDecisions=(t.reviews||[]).filter(v=>v.day===d)
 row.inspectionHold=!!t.inspectionHold
 if(row.inspectionHold)row.events.push('Inspection hold · dispatch blocked')
 row.slots=row.inspectionHold?0:Math.max(0,(plan.slots??1)-(event===2?1:0))
 row.freight=(row.received?550:0)+(plan.rush?3200:0)+(plan.second?1800:0)+Math.max(0,(plan.slots??1)-1)*900
 if(event)row.events.push(row.condition)
 if(plan.project>=0&&!t.installed.includes(plan.project)){
  t.installed.push(plan.project)
  row.investment=jobs[plan.project][1]
  row.events.push(jobs[plan.project][0])
 }
 if(plan.buy&&t.kits<4){t.kits++;row.maintenance+=1200}
 const used=t.installed.includes(2)
 const u=row.utilities=utilityPlan(plan,event),pace=u.pace
 const wearRate=pace<=.88?.72:pace<=.96?.72+(pace-.88)*3.5:1.48
 row.workOrders=[]
 row.openKits=s.kits
 if(t.calendar)delete t.calendar[d]
 const service=(i,failed)=>{
  const tech=plan.tech===1?1:0
  const stocked=t.kits>0
  if(stocked)t.kits--
  const duration=(failed?3:used?.5:1)+(stocked?0:1.5)-(tech?(failed?1:.25):0)
  const cost=(failed?5200:used?1100:1650)+(stocked?0:2600)+tech*650
  row.workOrders.push({id:(failed?'CM':'PM')+'-'+d,asset:i,tech,duration,cost,stocked,wear:t.wear[i]})
  row[failed?'repair':'pm']+=duration
  row.maintenance+=cost
  t.wear[i]=5
  row.events.push(machines[i]+(failed?' failure':' service')+(stocked?'':' · expedited kit'))
  if(failed){row.failures++;row.station=i}
 }
 if(plan.service>=0)service(plan.service,false)
 // Only the most exposed asset can fail in one shift.
 const critical=t.wear.indexOf(Math.max(...t.wear))
 const risk=Math.min(1,Math.max(0,(t.wear[critical]-60)/40)*wearRate)
 row.risk=risk;row.critical=critical
 if(forecast?modelFailure&&risk>0:Math.random()<risk)service(critical,true)
 row.drill=scenario(d,plan.drill)
 row.safety=drills[row.drill]?.[10]||0
 row.stage=0;row.misses=0
 row.stopAt=row.pm+row.repair+2
 if(row.safety)row.events.push(drills[row.drill][0]+" drill · "+row.safety+" h hold")
 let available=row.hours-row.pm-row.repair-row.safety
 const defect=Math.max(.005,.012+Math.max(0,t.wear[1]-40)*.00065+(pace===1?.024:0)-(plan.quality?.012:0)-(t.installed.includes(1)?.014:0))
 row.defect=defect
 for(const order of queue(t)){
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
   row.events.push('#'+order.id+' bundled')
  }
 }
 row.stock=t.stock=Math.max(0,supply-row.gross)
 row.blocked=strip<1e-7&&queue(t).length>0&&available>0?(supply<=row.slitLimit?'Coil shortage':'Slitting limit'):''
 if(row.blocked)row.events.push(row.blocked)
 row.shipped=0
 const ready=t.orders.filter(o=>!o.ship&&!o.left).sort((a,b)=>a.due-b.due)
 for(const order of ready.slice(0,row.slots)){
  order.ship=d;row.sales+=order.qty*(order.price??pipe[order.sku].price)
  row.shipped+=order.qty
  row.events.push('#'+order.id+' dispatched')
 }
 row.waiting=ready.filter(o=>!o.ship).length
 row.yard=inventory(t)
 row.receipts=t.receivable||0
 row.receivable=t.receivable=row.sales
 Object.assign(row,meters(u,row.hours,row.run))
 if(u.constraint!=='None')row.events.push(u.constraint+' speed limit · '+Math.round(pace*100)+'%')
 row.labor=9000+plan.extra*850
 row.checks=plan.quality?850:0
 row.steel=row.gross*680
 row.scrapCost=(row.gross-row.good)*680
 row.idle=Math.max(0,available)
 t.wear=t.wear.map((v,i)=>Math.min(100,v+[7,10*u.wearFactor,8][i]*wearRate*row.run/12))
 row.closeKits=t.kits
 row.endWear=t.wear.slice()
 row.scrap=row.gross-row.good
 row.late=t.orders.filter(o=>!o.ship&&o.due<=d).length*3000
 row.actionSpend=(t.tasks||[]).reduce((v,a)=>v+(a.done===d?(a.budget||0):0),0)
 row.escalationCost=250*(t.tasks||[]).filter(a=>a.created&&!a.done&&a.due<d).length
 row.cost=row.maintenance+row.investment+row.steel+row.labor+row.late+row.checks+row.freight+row.energy+row.waterCost+row.actionSpend+row.escalationCost
 row.net=row.receipts-row.cost
 row.ebitda=row.sales-row.cost+row.investment+(row.yard-row.openYard)*680
 if(!forecast){
  const draw=Math.random()
  t.event=draw<.6?0:Math.min(4,1+Math.floor((draw-.6)*10))
 }
 row.pace=pace;row.quality=plan.quality
 t.log.push(row);t.day++;t.cleared=false
 return t
}
export function stats(s){
 const sum=k=>s.log.reduce((a,r)=>a+r[k],0),h=sum('hours'),fail=sum('failures')
 const due=s.orders.filter(o=>o.due<s.day)
 return {h,good:sum('good'),cash:sum('net'),pm:sum('maintenance'),repair:sum('repair'),fail,run:sum('run'),scrap:sum('scrap'),setup:sum('setup'),idle:sum('idle'),service:sum('pm'),
 oee:h?sum('earned')/h:null,availability:h?sum('run')/h:null,delivery:due.length?due.filter(o=>o.ship&&o.ship<=o.due).length/due.length:null}
}
