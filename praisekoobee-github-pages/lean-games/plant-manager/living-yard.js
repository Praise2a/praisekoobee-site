// Deterministic visualization of an engine forecast. No independent clock or production writes.
import {machines,pipe,events} from './engine.js'
import {stamp} from './campaign.js'
import {gatePose} from './vehicle-flow.js'
import {assignedWorker} from './workforce.js'
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const fraction=(t,a,b)=>b>a?clamp((t-a)/(b-a)):0
const between=(t,a,b)=>t>=a&&t<b
export function routePosition(points,progress){
 const p=clamp(progress)*(points.length-1),i=Math.min(points.length-2,Math.floor(p)),f=p-i
 return points[i].map((v,j)=>v+(points[i+1][j]-v)*f)
}
// Gate-aware vehicle paths: timed approach, stop, yard loading and departure.
export function gateRoute(kind,progress){return gatePose(kind,progress).position}
export function weatherFor(day){
 const m=+day.slice(5,7),n=+day.slice(8,10),y=+day.slice(0,4),v=(y*31+m*17+n*13)%11
 if([12,1,2,3].includes(m))return v<4?'Snow':v<7?'Overcast':'Clear'
 return v<3?'Rain':v<6?'Overcast':'Clear'
}
export function activitySchedule(g,r){
 if(!r)return []
 const items=[],duration=r.hours||12,hold=Math.min(duration,r.stopAt||2),safety=r.safety||0
 const physical=h=>Math.min(duration,h+(h>=hold?safety:0))
 const add=(start,end,kind,title,detail='')=>{start=clamp(start,0,duration);end=clamp(end,start,duration);if(end>start)items.push({start,end,kind,title,detail})}
 add(0,.25,'handover','Shift handover','Operators receive the open work list')
 if(r.received+r.expedited+(r.transferInT||0)>0)add(0,1,'receiving',r.transferInT?'Inbound steel / interplant coil receipt':'Inbound steel delivery',(r.received+r.expedited+(r.transferInT||0)).toFixed(0)+' t scheduled at receiving')
 if(r.flow?.active&&r.flow.stagedNew.length)add(0,.8,'staging','Prepare traced coil strip buffer',r.flow.stagedNew.map(x=>x.id+' · '+x.qty.toFixed(1)+' t').join(', '))
 if(r.physical?.departures.length)add(0,.75,'transfer','Interplant carrier departure',r.physical.departures.map(s=>s.id+' · '+(s.kind==='coil'?s.material.id:'spare pack')).join(', '))
 if(r.physical?.arrivals.some(s=>s.kind==='spare'))add(0,.5,'transfer','Interplant spare packs arriving',r.physical.arrivals.filter(s=>s.kind==='spare').map(s=>s.id).join(', '))
 if(r.physical?.delayed.length)add(0,.25,'transfer','Interplant movement delayed',r.physical.delayed.map(s=>s.id+' · '+s.reason).join(', '))
 let cursor=0
 function process(h,kind,title,detail){if(!(h>0))return;const start=cursor,end=cursor+h;cursor=end
  // Split any working interval interrupted by the modeled safety exercise.
  if(safety&&start<hold&&end>hold){add(physical(start),hold,kind,title,detail);add(hold+safety,physical(end),kind,title,detail)}
  else add(physical(start),safety&&end===hold?hold:physical(end),kind,title,detail)
 }
 if(r.parts?.receipts?.length)add(0,.5,'stores','Spare parts receipt',r.parts.receipts.reduce((n,p)=>n+p.qty,0)+' component packs · workshop receiving')
 if(r.parts?.deferred?.length)add(0,.25,'stores','Maintenance parts shortage','Planned job deferred · required component packs unavailable')
 process(r.pm,'maintenance','Planned maintenance',`${(r.pm||0).toFixed(2)} h · scheduled assets`+(r.parts?' · specific service packs issued':''))
 process(r.repair,'repair',`${machines[r.station]||'Equipment'} breakdown`,`${(r.repair||0).toFixed(2)} h corrective repair`+(r.parts?.emergencyHours?' · '+r.parts.emergencyHours.toFixed(2)+' h emergency parts delay':''))
 process(r.eventHours,'disruption',r.condition||'Industrial disruption',`${(r.eventHours||0).toFixed(2)} h hold`)
 for(const lot of r.parallel?.primary?.lots||r.lots||[]){
  const order=g.mill.orders.find(o=>o.id===lot.id),name=pipe[order?.sku]?.name||'Pipe'
  process(lot.setup,'changeover',`Changeover · order #${lot.id}`,name)
  process(lot.hours,'rolling',`Rolling · order #${lot.id}`,`${name} · ${lot.good.toFixed(1)} prime t forecast`)
 }
 for(const line of r.parallel?.lines||[]){
  if(!line.active)continue
  let start=line.pm+line.repair+line.eventHours
  if(line.pm)add(0,line.pm,'maintenance','Line '+line.id+' planned service','Parallel asset work')
  if(line.repair)add(line.pm,line.pm+line.repair,'repair','Line '+line.id+' corrective repair','Parallel line fault')
  for(const lot of line.lots){start+=lot.setup;add(physical(start),physical(start+lot.hours),'rolling','Line '+line.id+' · order #'+lot.id,lot.good.toFixed(1)+' prime t forecast');start+=lot.hours}
 }
 if(r.hse?.holds.length)add(0,Math.min(duration,1),'hse','Managed safety restriction',r.hse.holds.map(x=>x.id+' · '+x.scope).join(', '))
 if(r.hse?.actions.length)add(0,.5,'hse','Safety corrective action team',r.hse.actions.map(x=>x.id+' · '+x.owner).join(', '))
 if(safety)add(hold,hold+safety,'safety','Safety exercise / controlled hold','Line stopped in the model; simulation clearance recorded separately')
 if(r.run>0&&r.workforce?.qualityAvailable!==false){const first=items.find(x=>x.kind==='rolling');if(first)add(first.start+Math.min(.15,(first.end-first.start)/3),Math.min(first.end,first.start+.5),'inspection','Quality sampling',`${(100*(r.defect||0)).toFixed(2)}% projected rejects`)}
 if(r.outbound){for(const m of r.outbound.movements)add(m.from,m.to,'dispatch','Scheduled customer convoy · '+m.dock,m.id+' · order #'+m.order+' · '+m.trailers+' trailer units')}else if(r.shipped>0)add(Math.max(0,duration-.75),duration,'dispatch','Load and dispatch finished orders',`${r.shipped.toFixed(1)} t · ${r.slots} available carrier slots`)
 add(Math.max(0,duration-.25),duration,'handover','Prepare next shift handover','Record completed work and remaining actions')
 return items.sort((a,b)=>a.start-b.start||a.kind.localeCompare(b.kind))
}
export function livingState(g,r,visual,paused){
 const t=clamp(visual.elapsed??0,0,r?.hours??12),length=r?.hours??12,items=activitySchedule(g,r)
 const inWindow=kind=>items.find(e=>e.kind===kind&&between(t,e.start,e.end))
 const receiving=inWindow('receiving'),dispatch=inWindow('dispatch'),staging=inWindow('staging'),production=inWindow('rolling'),inspection=inWindow('inspection')
 const maintenance=inWindow('maintenance')||inWindow('repair'),safety=inWindow('safety'),handover=inWindow('handover')
 const receiveP=receiving?fraction(t,receiving.start,receiving.end):0,dispatchP=dispatch?(r?.outbound?clamp(((t-dispatch.start)%.5)/.5):fraction(t,dispatch.start,dispatch.end)):0
 const inbound=gatePose('receiving',receiveP)
 const outbound=gatePose('dispatch',dispatchP)
 const craneP=receiving?clamp((receiveP-.40)/.27):0
 const crane={x:routePosition([[-24],[-24],[-17],[-17]],craneP)[0],lift:0.5+2.1*Math.sin(Math.PI*craneP),loaded:!!receiving&&receiveP>=.40&&receiveP<.67}
 const forklifting=!!receiving||!!production||!!dispatch||!!staging
 const cycle=receiving?receiveP:dispatch?dispatchP:staging?fraction(t,staging.start,staging.end):production?fraction(t,production.start,production.end):0
 const forkliftRoute=receiving?[[-20,7.3],[-17,7.3],[-7,7.3],[-20,7.3]]:dispatch?[[10,7.3],[18,7.3],[11,10],[10,7.3]]:staging?[[-17,7.3],[-12,7.3],[-5,7.3],[-17,7.3]]:[[-4,7.3],[3,7.3],[15,7.3],[-4,7.3]]
 const forklift=routePosition(forkliftRoute,cycle)
 const worker=(route,progress,walking,label)=>({position:routePosition(route,progress),walking:!!walking&&!paused,label})
 const handP=handover?fraction(t,handover.start,handover.end):0
 const work=maintenance?fraction(t,maintenance.start,maintenance.end):0
 const quality=inspection?fraction(t,inspection.start,inspection.end):0
 let workers=[
  handover?worker([[-22,8],[-10,5],[-4,5]],handP,true,'Operator handover'):worker([[-4,5],[0,5]],production?fraction(t,production.start,production.end):0,!!production,'Mill operator'),
  maintenance?worker([[5,-6],[5,5],[-3,5],[-3,5],[5,-6]],work,true,'Maintenance dispatched'):worker([[5,-6],[5,-6]],0,false,'Maintenance workshop'),
  inspection?worker([[13,5],[8,5],[8,5],[13,5]],quality,true,'Quality sample'):worker([[13,5],[13,5]],0,false,'Quality lab'),
  worker([[22,5],[14,5],[4,5]],fraction(t,0,length),!!production,'Supervisor walk'),
  worker([[-23,14],[-23,14]],0,false,'Security gate'),
  worker([[15,8],[11,8],[15,8]],dispatchP,!!dispatch,'Dispatch team')
 ]
 if(r?.workforce){
  const representativeRoles=['production','maintenance','quality','supervisor','security','logistics']
  workers=workers.map((worker,i)=>{const person=assignedWorker(r.workforce,representativeRoles[i]);return {...worker,present:!!person,walking:!!person&&worker.walking,label:person?.name||'Unstaffed '+representativeRoles[i],employee:person?.id||null}})
 }
 const presentCrew=workers.filter(w=>w.present!==false).length
 const muster=!!safety&&r.drill===1
 if(muster){const evacuationProgress=fraction(t,safety.start,Math.min(safety.end,safety.start+.4));workers=workers.map((w,i)=>({...w,...worker([w.position,[2.5,8.5],[2.5,14],[1.5+(i%3)*.8,15+Math.floor(i/3)*.85]],evacuationProgress,evacuationProgress<1&&w.present!==false,'Training muster')}))}
 const gross=visual.good/(1-(r?.defect||0)),coilStock=Math.max(0,(r?.opening||0)+(r?.received||0)+(r?.expedited||0)+(r?.transferInT||0)-(r?.transferOutT||0)-gross)
 const current=items.filter(e=>between(t,e.start,e.end)),upcoming=items.filter(e=>e.start>t).slice(0,4),completed=items.filter(e=>e.end<=t).slice(-3)
 return {weather:weatherFor(stamp(g,g.index)),receiving:!!receiving,staging:!!staging,shipping:!!dispatch,inbound:inbound.position,outbound:outbound.position,inboundHeading:inbound.heading,outboundHeading:outbound.heading,crane,forklift,forklifting,forkliftLoaded:forklifting&&cycle>=.2&&cycle<.75,forkliftPipe:!receiving&&!staging,workers,coilStock,dispatchLoaded:!!dispatch&&dispatchP>.48,lighting:visual.hour,paused,emergency:!!safety,muster,musterCount:muster&&t>=safety.start+.4?presentCrew:0,presentCrew,current,upcoming,completed,all:items}
}
export function clockLabel(index,h){const n=(index%2?1140:420)+Math.round(h*60);return String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
// The chronological radio log is derived from the forecast and shared elapsed time,
// rather than generating unrelated fictional incidents.
export function radioMessages(items,index,elapsed,workforce=null){
 const speakers={handover:'Jo · HR',receiving:'Priya · Logistics',stores:'Alex · Maintenance',transfer:'Priya · Logistics',staging:'Priya · Logistics',hse:'Ada · Safety',maintenance:'Alex · Maintenance',repair:'Alex · Maintenance',disruption:'Luis · Production',changeover:'Luis · Production',rolling:'Luis · Production',inspection:'Sam · Quality',safety:'Ada · Safety',dispatch:'Priya · Logistics'}
 const speakerRole={handover:'supervisor',receiving:'logistics',stores:'maintenance',transfer:'logistics',staging:'logistics',hse:'safety',maintenance:'maintenance',repair:'maintenance',disruption:'supervisor',changeover:'production',rolling:'production',inspection:'quality',safety:'safety',dispatch:'logistics'}
 return items.filter(e=>e.start<=elapsed).slice(-7).map(e=>({time:clockLabel(index,e.start),speaker:workforce?(assignedWorker(workforce,speakerRole[e.kind])?.name||'Control room'):(speakers[e.kind]||'Control'),message:e.title+(e.detail?' · '+e.detail:'')}))
}
export function departmentStatus(index,g,r){
 const money=v=>Number(v||0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
 const n=v=>Number(v||0).toFixed(1)
 const ready=g.mill.orders.filter(o=>!o.ship&&o.left<=1e-7).length
 const released=g.mill.orders.filter(o=>o.release<=g.mill.day&&!o.ship&&o.left>1e-7).length
 const entries=[['Site overview',`${released} open released orders · ${n(g.mill.stock)} t coils · ${ready} orders ready`,'Inspect the production plan.'],['Receiving & crane',`${n(r.opening)} t opening stock · ${n(r.received+r.expedited+(r.transferInT||0))} t planned inbound`,'Adjust normal or express coil deliveries before startup.'],['Forklift / material flow',`${n(r.gross)} t steel planned for consumption · ${n(r.yard)} t projected closing yard`,'Prioritize orders and adjust material flow.'],['Dispatch',`${r.slots} available slots · ${n(r.shipped)} t scheduled to ship · ${r.waiting} orders waiting`,'Adjust dispatch slots in Operations plan.'],['Slitting',`${r.slitLimit} t capacity · ${r.flow?.active?n(r.flow.stagedT)+' t new prepared · '+n(r.flow.availableT)+' t line-side buffer':n(r.gross)+' t allocated'} · ${r.blocked||'No forecast material stop'}`,'Adjust slitting relief before the shift.'],['Maintenance workshop',`${g.parts?.enabled?g.parts.lots.reduce((n,l)=>n+l.qty,0)+' component packs':g.mill.kits+' kits'} · ${machines[g.mill.wear.indexOf(Math.max(...g.mill.wear))]} highest wear (${n(Math.max(...g.mill.wear))}%)${r.parts?.deferred.length?' · PM deferred for parts':''}`,'Review CMMS and Maintenance stores.'],['Quality laboratory',`${(100*r.defect).toFixed(2)}% projected defects · ${n(r.scrap)} t projected scrap`,'Review the Quality Laboratory for simulated batch measurements and release decisions.'],['Utilities',`${n(r.kWh)} kWh · ${n(r.water)} m³ water · ${money(r.energy+r.waterCost)}`,'Adjust power, compressed air and cooling modes in Operations plan.'],['Security gate',`${r.received+r.expedited+(r.transferInT||0)>0?'Inbound delivery scheduled':'No inbound delivery'} · ${r.shipped>0||r.physical?.departures.length?'Outbound load scheduled':'No outbound load'} `,'Watch scheduled arrivals at the gate and illustrative visitor traffic. Vehicle and personnel registration remains a future addition.'],['Management office',`${money(r.cashNet??r.net)} projected net cash · ${n(r.good)} t projected prime output`,'Review the shared plant plan and handover actions.'],['Yard crew / walkway',`${r.safety?'A modeled safety exercise is scheduled':'Normal yard staffing'} · ${g.mill.kits} maintenance kits`,'Observe staff, vehicle separation and their current simulated roles.']]
 const [name,summary,help]=entries[index]||entries[0];const role=[null,'logistics','production','logistics','slitting','maintenance','quality',null,'security','supervisor','safety'][index],staffing=role&&r.workforce?' · '+r.workforce.coverage[role]+' rostered for role':'';return {name,summary:summary+staffing,help}
}
