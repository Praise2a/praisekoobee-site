import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift,shiftVisual} from '../fiscal.js'
import {crewRoster,workforcePlan,setWorkforceEnabled,recordAbsence,endAbsence,assignRelief,releaseRelief,bookRelief,cancelRelief,workforceCSV,assignedWorker} from '../workforce.js'
import {planMaintenance,placePurchase,setManagedSupply} from '../enterprise.js'
import {scadaFrame} from '../scada.js'
import {livingState,radioMessages} from '../living-yard.js'
import {traceProjection} from '../material-trace.js'
const fresh=()=>createCampaign('2028-04',{legacy:[],plans:[],fiscal:[]},'fresh')
const stable=()=>.99
const forecast=g=>prepare(g,stable).log.at(-1)
let c=fresh(),g=c.mills[0]
g.auto=false;g.plan={delivery:240,slots:2};g.mill.event=0
const normal=forecast(g)
assert.equal(normal.workforce,undefined)
assert(setWorkforceEnabled(g,0,true));assert.equal(workforcePlan(g).filled,13);assert.equal(workforcePlan(g).rosterSize,15)
const full=forecast(g)
for(const field of ['gross','good','sales','net','labor','slitLimit','pace','run','repair','pm'])assert.equal(full[field],normal[field],field)
const roster=crewRoster(0,0),night=crewRoster(0,1),south=crewRoster(1,0)
assert.equal(new Set([...roster,...night,...south].map(x=>x.id)).size,45)
assert.equal(c.mills[1].workforce,undefined)
const id=(role,n=0)=>roster.filter(p=>p.role===role)[n].id
const relief=id('relief'),special=id('relief',1)
assert(recordAbsence(g,id('production'),'Sick leave',2));assert(!recordAbsence(g,id('production'),'Vacation',1))
assert.equal(forecast(g).pace,.88);assert.equal(workforcePlan(g).filled,12)
assert(!assignRelief(g,special,'production'));assert(assignRelief(g,relief,'production'));assert(!assignRelief(g,relief,'production'))
assert.equal(forecast(g).pace,normal.pace);assert.equal(assignedWorker(workforcePlan(g),'production',2).id,relief)
assert(recordAbsence(g,id('production',1),'Training assignment',1));assert(recordAbsence(g,id('production',2),'Vacation',1))
assert.equal(forecast(g).gross,0);assert(forecast(g).workforceHold)
assert(bookRelief(g,'production'));assert.equal(workforcePlan(g).premium,1250);assert.equal(forecast(g).labor,10250);assert(!forecast(g).workforceHold)
assert(bookRelief(g,'production'));assert.equal(forecast(g).pace,normal.pace);assert.equal(workforcePlan(g).premium,2500)
assert(!bookRelief(g,'production'));assert(!setWorkforceEnabled(g,0,false))
let before=JSON.stringify(c);let f=c.mills.map(m=>prepare(m,stable));before=JSON.stringify(c)
c=advanceCampaign(c,f,closeShift,stable);assert.equal(c.index,1);g=c.mills[0]
assert.equal(g.history[0].workforce.premium,2500);assert.equal(g.rows[0].labor,11500);assert.equal(g.workforce.external.length,0);assert.equal(g.workforce.assignments.length,0)
assert.equal(workforcePlan(g).crew,'Night crew');assert.equal(workforcePlan(g).filled,13);assert.equal(c.mills[1].workforce,undefined)
c=advanceCampaign(c,c.mills.map(m=>prepare(m,stable)),closeShift,stable);g=c.mills[0]
assert.equal(g.index,2);assert.equal(workforcePlan(g).people.find(p=>p.id===id('production')).status,'Absent');assert.equal(workforcePlan(g).filled,12);assert(workforceCSV(g).includes('Sick leave'))
assert(endAbsence(g,g.workforce.absences[0].id));assert.equal(workforcePlan(g).filled,13)
assert(recordAbsence(g,id('quality'),'Vacation'))
let q=forecast(g);assert(q.inspectionHold);assert.equal(q.shipped,0);assert.equal(q.checks,0);assert.equal(q.quality,false)
assert(assignRelief(g,special,'quality'));assert(!forecast(g).inspectionHold);assert.equal(forecast(g).checks,850)
assert(releaseRelief(g,special));assert(forecast(g).inspectionHold)
assert(recordAbsence(g,id('security'),'Training assignment'))
q=forecast(g);assert.equal(q.received,0);assert.equal(q.shipped,0);assert(q.workforceDispatchHold)
const after=prepare(g,stable);assert.equal(traceProjection(g,after.log.at(-1),after,0).record.hold,true)
const v=shiftVisual(g,q,120),state=livingState(g,q,v,false)
assert.equal(state.workers[2].present,false);assert.equal(state.workers[4].present,false)
assert(scadaFrame(g,q,v).alarms.some(x=>x.code==='workforce-dispatch'))
assert(radioMessages(state.all,g.index,0,q.workforce).every(x=>x.speaker!=='Jo · HR'))
assert(recordAbsence(g,id('safety'),'Sick leave'));q=forecast(g);assert(q.workforceHold);assert.equal(q.gross,0);assert.equal(q.received,0)
assert(scadaFrame(g,q,shiftVisual(g,q,120)).alarms.some(x=>x.code==='workforce-hold'))
assert(bookRelief(g,'security'));let booking=g.workforce.external[0].id;assert(cancelRelief(g,booking));assert.equal(workforcePlan(g).premium,0)
let maint=fresh(),m=maint.mills[0];setWorkforceEnabled(m,0,true);m.auto=false;m.plan={delivery:240,slots:2};m.mill.event=0
assert(recordAbsence(m,id('maintenance'),'Vacation'));assert(recordAbsence(m,id('maintenance',1),'Vacation'));assert(planMaintenance(m,1,0,0))
let mr=forecast(m);assert.equal(mr.pm,0);assert(mr.events.some(x=>x.includes('Planned service deferred')))
m.failureRoll=0;mr=prepare(m,()=>0).log[0];assert(mr.failures);assert(mr.workOrders[0].externalRepair);assert(mr.workOrders[0].cost>=7400)
assert(assignRelief(m,id('relief',1),'maintenance'));m.failureRoll=.99;mr=forecast(m);assert.equal(mr.pm,1.5);assert(mr.workOrders[0].reducedCrew)
let a=fresh(),x=a.mills[0];setWorkforceEnabled(x,0,true);x.auto=false;x.plan={delivery:240,slots:2};x.mill.event=0
assert(recordAbsence(x,id('slitting'),'Vacation'));assert.equal(forecast(x).slitLimit,160)
assert(recordAbsence(x,id('slitting',1),'Vacation'));assert.equal(forecast(x).gross,0);x.plan.second=true;assert.equal(forecast(x).slitLimit,160);assert(forecast(x).gross>0);x.plan.second=false
assert(recordAbsence(x,id('logistics'),'Vacation'));assert.equal(forecast(x).slots,1);assert(recordAbsence(x,id('logistics',1),'Vacation'));assert.equal(forecast(x).received,0)
assert(setManagedSupply(x,true));assert(placePurchase(x,0,120));x.index=1;x.mill.event=0
assert.equal(workforcePlan(x).crew,'Night crew')
// The existing industrial slitter-absence event maps to a roster employee and
// event-response relief is charged once as an event, not double-counted in labor.
let incident=fresh(),im=incident.mills[0];setWorkforceEnabled(im,0,true);im.auto=false;im.plan={delivery:240,slots:2};im.mill.event=4
assert.equal(workforcePlan(im).coverage.slitting,1);assert.equal(forecast(im).slitLimit,160)
assert(workforcePlan(im).people.some(p=>p.role==='slitting'&&p.absence.startsWith('Industrial event')))
assert(assignRelief(im,id('relief'),'slitting'));assert.equal(forecast(im).slitLimit,320);assert.equal(forecast(im).labor,9000)
assert(releaseRelief(im,id('relief')));im.mill.eventResponse=true
assert.equal(workforcePlan(im).coverage.slitting,2);assert.equal(forecast(im).eventCost,1400);assert.equal(forecast(im).labor,9000)
assert.equal(workforcePlan(im).external[0].source,'event')
// Stress the optional module with repeated gaps, qualified relief, event draws and
// actual two-mill closes. Verify the finance and genealogy ledgers continue to reconcile.
let multi=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh');for(let plant=0;plant<2;plant++)setWorkforceEnabled(multi.mills[plant],plant,true)
let seed=147;const draw=()=>{seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<732;i++){
 for(const m of multi.mills){
  if(draw()<.45){const p=workforcePlan(m).people.filter(x=>x.status!=='Absent'&&x.role!=='relief');if(p.length)recordAbsence(m,p[Math.floor(draw()*p.length)].id,'Sick leave',1)}
  for(const p of workforcePlan(m).people.filter(x=>x.status==='Standby')){const gap=workforcePlan(m).gaps.find(g=>p.skills.includes(g.role));if(gap&&draw()<.75)assignRelief(m,p.id,gap.role)}
  for(const gap of workforcePlan(m).gaps){if(draw()<.5)bookRelief(m,gap.role)}
 }
 multi=advanceCampaign(multi,multi.mills.map(m=>prepare(m,draw)),closeShift,draw)
 for(const m of multi.mills){const r=m.history.at(-1);assert.equal(r.trace.status,'Reconciled');assert(Number.isFinite(r.net));assert.equal(r.net,r.receipts-r.cost);assert.equal(r.labor,9000+r.workforce.premium);assert.equal(r.workforce.filled+r.workforce.gaps.reduce((a,g)=>a+g.missing,0),r.workforce.required);assert.equal(m.index,multi.index)}
}
assert.equal(multi.index,732);assert(multi.mills.every(m=>m.history.every(r=>r.workforce)))
console.log('PASS: 732 paired managed shifts with randomized attendance, cover, events, balanced material and cash records')
console.log('PASS: opt-in baseline, separate rosters, compatible relief, absences by crew, staffing holds, real production/finance effects, traceability, SCADA, emergency maintenance and attendance CSV')
