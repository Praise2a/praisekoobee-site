// Minute-specific educational checkpoints around the existing whole-hour production engine.
// No physical safety authorization or unrecorded work is inferred.
import {ensureManagement} from './management.mjs?v=rw7'
const def=[
 ['06:45','Shift handover','Shift meeting','Review the previous shift’s open work and carry-over actions.'],
 ['07:00','Morning maintenance meeting','Shift meeting','Review departmental status and priorities.'],
 ['07:15','Overnight failures','Plant overview','Locate the affected asset and inspect open breakdown records.'],
 ['07:30','Today’s schedule','Planner','Plan or freeze a maintenance work order with resources.'],
 ['08:00','Scheduled inspections','Inspections','Record an inspection with a real simulated result.'],
 ['08:30','Critical spare shortage','Stores','Review stock, material readiness and reservations.'],
 ['09:00','Gearbox vibration increases','Condition monitoring','Review health and trend readings for equipment.'],
 ['09:15','Vibration analysis','Diagnostic lab','Record a condition survey or measurement.'],
 ['09:45','Corrective work request','Work orders','Prepare a corrective job request, scope and due date.'],
 ['10:00','Production postponement request','Production','Review the production conflict and record the decision.'],
 ['10:30','Evaluate failure risk','FMEA & RCM','Document consequence, risk and mitigation.'],
 ['11:00','Controlled intervention','Work orders','Approve and schedule the intervention with qualified personnel.'],
 ['11:15','Safety authorization','Safety','Verify simulated task permit and required controls.'],
 ['11:30','Repair begins','Work orders','Start the authorized work only when materials, labor and time are available.'],
 ['12:30','Unexpected component damage','Failure analysis','Record the new finding and evaluate change to scope.'],
 ['13:00','Additional spare parts','Purchasing','Create a requisition or reserve the correct material.'],
 ['14:00','Repair completion','Work orders','Review completed work; if not finished, retain the exception.'],
 ['14:30','Post-maintenance testing','Safety','Check simulated acceptance and return-to-service evidence.'],
 ['15:00','Return to production','Work orders','Authorize return only after verification and handback.'],
 ['15:30','Maintenance records and cost','Finance','Review actual job and financial records.'],
 ['16:00','Root-cause investigation','Failure analysis','Document evidence, possible causes, corrective action and owner.'],
 ['17:00','Daily performance review','Scorecard','Review measured KPI outcomes and unresolved risks.'],
 ['18:30','Action transfer','Shift meeting','Assign responsibility and deadline to any open action.'],
 ['19:00','Night shift takeover','Shift meeting','Close the day with verified work and open exceptions.']
].map(([time,title,page,task],i)=>({i,time,title,page,task,minute:+time.slice(0,2)*60+ +time.slice(3)}))
export const checkpoints=def
export function startGuided(s,tools){
 const m=ensureManagement(s)
 m.guided={index:0,origin:s.h,asset:3,started:s.h,log:[],injected:[],initial:{good:s.good,down:s.down,cost:s.cost.reduce((n,v)=>n+(v||0),0),orders:s.orders.length,inspections:(s.inspections||[]).length},status:'Active'}
 const a=s.assets[3];a.wear[0]=Math.max(a.wear[0],83);a.dueAt=s.h;tools.log(s,'Guided day · forming stand condition warning at handover.')
 return m.guided
}
const relevant=(s,g)=>s.orders.filter(o=>o.i===g.asset)
export function evidence(s,index){
 const g=s.management?.guided;if(!g)return false
 const a=s.assets[g.asset],orders=relevant(s,g),now=s.h,rb=s.rwRisk||{},e=s.enterprise||{},done=orders.some(o=>o.state===5&&!o.cancelled&&o.closed>=g.origin),active=orders.find(o=>o.state<5)
 switch(index){
 case 0:case 1:case 2:case 7:case 9:case 19:case 21:case 23:return null // review/decision recorded explicitly, not automatic proof
 case 3:return orders.some(o=>o.state>=1&&!o.cancelled)
 case 4:return (s.inspections||[]).length>g.initial.inspections
 case 5:return s.orders.some(o=>o.reserved)||s.deliveries.some(o=>o.eta>=g.origin)
 case 6:return a.readings.some(r=>r[0]>=g.origin)
 case 8:return orders.length>0
 case 10:return Boolean(rb.criticality?.[g.asset]||rb.fmea?.some(x=>x.i===g.asset))
 case 11:return orders.some(o=>o.state>=1&&!o.cancelled)
 case 12:return orders.some(o=>o.clearance!=null&&o.clearance>=g.origin)
 case 13:return orders.some(o=>o.start!=null&&o.start>=g.origin)
 case 14:case 20:return Boolean(rb.investigations?.some(x=>x.i===g.asset)||s.tasks.some(x=>x.id===g.asset))
 case 15:return s.deliveries.some(o=>o.eta>=g.origin)||orders.some(o=>o.reserved||o.start!=null)
 case 16:return orders.some(o=>o.state===4||o.state===5&&!o.cancelled)
 case 17:return rb.permits?.some(p=>p.status==='Handback verified'&&orders.some(o=>o.id===p.wo))||done
 case 18:return done&&!a.stop
 case 22:return s.tasks.some(t=>!t.closed&&t.deadline>=now)||orders.every(o=>o.state===5)
 default:return false
 }
}
export function injectCheckpoint(s,index,tools){
 const g=s.management.guided;if(g.injected.includes(index))return
 const a=s.assets[g.asset]
 if(index===5){s.stock[0]=0;tools.log(s,'Guided event · bearing stock unavailable. Check purchasing and reservations.')}
 if(index===6){a.wear[0]=Math.min(96,a.wear[0]+7);a.conditionAlert=true;tools.inspect(s,a);tools.log(s,'Guided event · vibration increased at forming stand.')}
 if(index===9){tools.businessEvent?.(s,3);tools.log(s,'Guided event · production requests maintenance postponement.')}
 if(index===14){a.wear[3]=Math.min(100,a.wear[3]+8);tools.log(s,'Guided event · additional seal deterioration identified. Reassess work scope; do not bypass approval.')}
 g.injected.push(index)
}
export function completeCheckpoint(s,choice,tools){
 const g=s.management?.guided;if(!g||g.status!=='Active')return 'Open a guided shift first.'
 if(!['review','escalate'].includes(choice))return 'Record a review or exception.'
 const index=g.index,c=def[index],has=evidence(s,index)
 if(choice==='review'&&has===false)return 'The required simulated evidence is not recorded. Complete the linked action or carry the exception forward.'
 g.log.push({index,time:c.time,h:s.h,result:choice==='escalate'?'Exception carried forward':has===true?'Verified evidence':'Review recorded'})
 tools.log(s,'Guided shift '+c.time+' · '+c.title+' · '+g.log.at(-1).result)
 if(index===def.length-1){g.status='Finished';g.finished=s.h;return ''}
 const next=def[index+1]
 // Engine remains whole-hour; do not fabricate partial-hour production.
 const target=g.origin+Math.max(0,Math.floor((next.minute-420)/60))
 while(s.h<target){tools.step(s);tools.advancePortfolio?.(s)}
 g.index++;injectCheckpoint(s,g.index,tools)
 return ''
}
