import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign,setClock} from '../campaign.js'
import {prepare,closeShift,shiftVisual} from '../fiscal.js'
import {bookPhysical,cancelPhysical,eligibleCoils,eligibleSpareLots,physicalCSV,physicalPanel,physicalPlan} from '../physical-logistics.js'
import {setManagedParts,partPurchase,spareCSV} from '../spare-parts.js'
import {countPart,partCatalog} from '../spare-catalog.js'
import {traceCSV,traceProjection,traceSearch} from '../material-trace.js'
import {setManagedSupply,placePurchase} from '../enterprise.js'
import {setWorkforceEnabled,recordAbsence,crewRoster} from '../workforce.js'
import {enableCareer,syncAuthority} from '../executive.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {corporateStatement} from '../corporate-finance.js'
import {scadaFrame} from '../scada.js'
import {livingState} from '../living-yard.js'
const fresh=()=>createCampaign('2028-02',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99,near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} != ${b}`)
let c=fresh(),g=c.mills[0];assert(!bookPhysical(c,0,'coil','N-C0000001'));for(const [i,m] of c.mills.entries())assert(setManagedParts(m,i,true))
const close=(random=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random);g=c.mills[0]}
close();const coil=eligibleCoils(g)[0],part=eligibleSpareLots(g)[0];assert(coil&&part);const opening=g.mill.stock,peerOpening=c.mills[1].mill.stock
assert(bookPhysical(c,0,'coil',coil.id));assert(!bookPhysical(c,0,'coil',coil.id));assert(bookPhysical(c,0,'spare',part.id,1));assert(!bookPhysical(c,0,'spare',part.id,1));assert(!setManagedParts(g,0,false));assert(!setManagedParts(c.mills[1],1,false));assert.equal(g.mill.stock,opening);assert.equal(c.mills[1].mill.stock,peerOpening);assert.equal(eligibleCoils(g).some(x=>x.id===coil.id),false);assert.equal(eligibleSpareLots(g).some(x=>x.id===part.id),false)
const extra=eligibleCoils(g)[0];assert(bookPhysical(c,0,'coil',extra.id));assert(cancelPhysical(c,c.physical.shipments[2].id));assert(eligibleCoils(g).some(x=>x.id===extra.id))
// Carrier shortage defers whole loads; reserved materials cannot be consumed.
g.mill.event=2;g.mill.eventResponse=false;g.failureRoll=.99;let a=prepare(g,stable),r=a.log.at(-1),t=traceProjection(g,r,a,0);assert.equal(r.transferOutT,0);assert.equal(r.reservedCoilT,coil.remaining);assert.equal(r.physical.freight,0);assert(t.record);assert(!t.record.batches.flatMap(b=>b.inputs).some(i=>i.coil===coil.id));assert(t.ledger.raw.some(x=>x.id===coil.id));assert.equal(r.parts.transferOut.length,0);assert(!r.parts.issues.some(x=>x.lot===part.id));assert(scadaFrame(g,r,shiftVisual(g,r,100)).alarms.some(x=>x.code==='transfer-delay'));close();assert.equal(c.physical.shipments[0].status,'Booked');assert.equal(c.physical.shipments[0].delays.length,1)
// Actual departure charges origin only, and arrival cannot occur in the same shift.
g.mill.event=0;g.failureRoll=.99;a=prepare(g,stable);r=a.log.at(-1);assert.equal(r.transferOutT,coil.qty);assert.equal(r.physical.freight,830);assert(r.parts.transferOut.some(x=>x.lot===part.id));assert(!c.mills[1].logistics.inbound.some(s=>s.status==='In transit'));const before=JSON.stringify(c);close();assert.equal(c.physical.shipments[0].status,'In transit');assert.equal(c.physical.shipments[0].due,c.index);assert(!g.trace.raw.some(x=>x.id===coil.id));assert(!g.parts.lots.some(x=>x.id===part.id));assert.equal(c.mills[1].history.at(-1).transferInT,undefined);assert.equal(JSON.parse(before).physical.shipments[0].status,'Booked');assert.equal(g.history.at(-1).trace.transfersOut[0].coil.id,coil.id);assert.equal(g.history.at(-1).trace.transfersOut[0].qty,coil.qty)
// Receiving disruption delays both movements; then correct receipt retains identity.
let peer=c.mills[1];assert(setWorkforceEnabled(peer,1,true));const sec=crewRoster(1,c.index).find(x=>x.role==='security');assert(recordAbsence(peer,sec.id,'Sick leave'));r=prepare(peer,stable).log.at(-1);assert.equal(r.transferInT,0);assert(r.physical.delayed.some(d=>d.direction==='Arrival'));close();assert.equal(c.physical.shipments[0].status,'In transit');peer=c.mills[1];peer.mill.event=0;peer.failureRoll=.99;r=prepare(peer,stable).log.at(-1);assert.equal(r.transferInT,coil.qty);assert(r.parts.transferIn.some(x=>x.lot===part.id));assert.equal(r.physical.freight,0);assert.equal(livingState(peer,r,shiftVisual(peer,r,20),false).receiving,true);close();peer=c.mills[1];assert.equal(c.physical.shipments[0].status,'Received');assert.equal(c.physical.shipments[1].status,'Received');const tr=peer.history.at(-1).trace.transfersIn[0];assert.equal(tr.coil.id,coil.id);assert.equal(tr.coil.heat,coil.heat);assert.equal(tr.coil.remaining,coil.qty);assert(traceSearch(peer,coil.id).some(e=>e.kind==='Transfer receipt'));assert(traceCSV(peer).includes(c.physical.shipments[0].id));assert(spareCSV(peer).includes(c.physical.shipments[1].id));assert(physicalCSV(c).includes('XFER-000001'));assert(physicalPanel(c,1,prepare(peer,stable).log.at(-1),false).includes('Completed transfer register'))
// Verify career authority and spending. Director can book; lower roles may not.
enableCareer(c);const candidate=eligibleCoils(peer)[0];assert(!bookPhysical(c,1,'coil',candidate.id));c.profile.level=4;syncAuthority(c);assert(bookPhysical(c,1,'coil',candidate.id));assert(cancelPhysical(c,c.physical.shipments.at(-1).id))
// External ERP receipts remain separate from the transferred coil and original heat.
c=fresh();close();let erpPeer=c.mills[1];assert(setManagedSupply(erpPeer,true));assert(placePurchase(erpPeer,0,120));const erpCoil=eligibleCoils(g)[0];assert(bookPhysical(c,0,'coil',erpCoil.id));g.mill.event=0;close();erpPeer=c.mills[1];erpPeer.mill.event=0;close();const erpRow=c.mills[1].history.at(-1);assert.equal(erpRow.received,120);assert.equal(erpRow.transferInT,erpCoil.qty);assert.equal(erpRow.purchaseReceipts[0].qty,120);assert.equal(erpRow.trace.transfersIn[0].coil.id,erpCoil.id);assert(!erpRow.trace.receipts.flatMap(r=>r.coils).some(co=>co.id===erpCoil.id));near(erpRow.trace.balance.inbound,120)

// A delayed departure at year end remains booked until the next year is opened.
c=fresh();close();setClock(c,{index:c.limit-2});g=c.mills[0];const boundaryCoil=eligibleCoils(g)[0];assert(bookPhysical(c,0,'coil',boundaryCoil.id));g.mill.event=2;g.mill.eventResponse=false;close();g.mill.event=0;const endRow=prepare(g,stable).log.at(-1);assert(endRow.physical.delayed.some(d=>d.reason==='Awaiting next campaign year'));close();assert.equal(c.index,c.limit);assert.equal(c.physical.shipments[0].status,'Booked');extendCampaign(c);g=c.mills[0];g.mill.event=0;close();assert.equal(c.physical.shipments[0].status,'In transit');c.mills[1].mill.event=0;close();assert.equal(c.physical.shipments[0].status,'Received')

// Stress two mills including QA, managed steel/parts and workforce over a full year.
c=fresh();let seed=741,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),departures=0,arrivals=0,delay=0,coilMove=0,spareMove=0
for(let i=0;i<732;i++){
 for(const [plant,m] of c.mills.entries()){
  if(i===1){setManagedParts(m,plant,true);setQualityEnabled(m,plant,true);setWorkforceEnabled(m,plant,true)}
  m.quality=random()>.1;m.pace=Math.floor(random()*3);m.mill.eventResponse=random()>.45
  if(i>2){if(random()>.90){const p=crewRoster(plant,i).find(x=>x.role==='security');recordAbsence(m,p.id,'Sick leave')}if(random()>.72){const co=eligibleCoils(m)[0];if(co)bookPhysical(c,plant,'coil',co.id)}if(random()>.85){const p=eligibleSpareLots(m)[0];if(p)bookPhysical(c,plant,'spare',p.id,1)}if(random()>.76){const p=partCatalog[Math.floor(random()*9)];if(countPart(m.parts.lots,p.id)<2)partPurchase(c,plant,p.id,0,2)}for(const h of m.qa.holds)scheduleVerification(m,h.batch)}
 }
 const old=c,openingStock=old.mills.reduce((n,m)=>n+m.mill.stock,0),inTransit=old.physical?.shipments.filter(x=>x.status==='In transit'&&x.kind==='coil').reduce((n,s)=>n+s.qty,0)||0
 c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random)
 const r=c.mills.map(m=>m.history.at(-1)),afterStock=c.mills.reduce((n,m)=>n+m.mill.stock,0),nextTransit=c.physical?.shipments.filter(x=>x.status==='In transit'&&x.kind==='coil').reduce((n,s)=>n+s.qty,0)||0
 near(openingStock+inTransit+r.reduce((n,x)=>n+x.received+x.expedited-x.gross,0),afterStock+nextTransit)
 if(i>1)for(const part of partCatalog){const transitQty=cam=>(cam.physical?.shipments||[]).filter(s=>s.status==='In transit'&&s.kind==='spare'&&s.material.part===part.id).reduce((n,s)=>n+s.qty,0),stockQty=cam=>cam.mills.reduce((n,m)=>n+countPart(m.parts.lots,part.id),0),supplier=r.reduce((n,x)=>n+(x.parts?.receipts||[]).filter(v=>v.part===part.id).reduce((a,v)=>a+v.qty,0),0),issued=r.reduce((n,x)=>n+(x.parts?.issues||[]).filter(v=>v.part===part.id&&!v.emergency).length,0);assert.equal(stockQty(old)+transitQty(old)+supplier-issued,stockQty(c)+transitQty(c))}

 for(const [j,m] of c.mills.entries()){const row=r[j];assert.equal(row.trace.status,'Reconciled');near(row.trace.balance.openingRaw+row.trace.balance.inbound+(row.transferInT||0)-(row.transferOutT||0)-row.gross,row.stock);assert.equal(old.mills[j].history.length,i);if(row.physical){departures+=row.physical.departures.length;arrivals+=row.physical.arrivals.length;delay+=row.physical.delayed.length;coilMove+=row.physical.arrivals.filter(s=>s.kind==='coil').length;spareMove+=row.physical.arrivals.filter(s=>s.kind==='spare').length;for(const s of row.physical.reservations.filter(x=>x.kind==='coil'))assert(!row.trace.batches.flatMap(b=>b.inputs).some(x=>x.coil===s.material.id))}}
 const liveCoils=c.mills.flatMap(m=>m.trace.raw.map(x=>x.id)).concat((c.physical?.shipments||[]).filter(s=>s.status==='In transit'&&s.kind==='coil').map(s=>s.material.id));assert.equal(new Set(liveCoils).size,liveCoils.length)
 if(i===200)c=JSON.parse(JSON.stringify(c))
}
const finance=corporateStatement(c);near(finance.reconcile,0);near(finance.closing.balanceDifference,0);near(finance.cashDifference,0);assert(departures&&arrivals&&delay&&coilMove&&spareMove);console.log('PASS: 732 paired shifts, '+departures+' departures, '+arrivals+' arrivals, '+delay+' delays, '+coilMove+' coil and '+spareMove+' spare receipts; stock, unique coil IDs, genealogy and consolidated finance reconcile')
