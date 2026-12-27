import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift,shiftVisual} from '../fiscal.js'
import {traceProjection,traceSearch,traceCSV,tracePanel,traceLive} from '../material-trace.js'
import {transferOrder,eligibleOrders,transferKit} from '../executive.js'
import {setManagedSupply,placePurchase} from '../enterprise.js'
let c=createCampaign('2028-02',{legacy:[],plans:[],fiscal:[]},'fresh')
let g=c.mills[0];g.mill.event=0;g.auto=false;g.plan={delivery:120,slots:2};g.quality=true
let f=prepare(g,()=>.99),r=f.log.at(-1),before=JSON.stringify(g),p=traceProjection(g,r,f,0)
assert.equal(JSON.stringify(g),before);assert.equal(p.record.status,'Reconciled');assert.ok(p.record.openingReceipts[0].coils.length>1);assert.ok(p.record.batches.length>0);assert.match(p.record.batches[0].inputs[0].coil,/^N-C/)
assert.equal(p.record.balance.inbound,120);assert.equal(p.record.balance.closingRaw,r.stock);assert.equal(p.record.balance.invoice,r.sales)
assert.match(tracePanel(g,0,p),/Current shift plan/);assert.ok(traceLive(p,r,shiftVisual(g,r,30),{receiving:true}).yard.includes('Crane unloads') || traceLive(p,r,shiftVisual(g,r,30),{receiving:true}).yard.includes('crane unloads'))
let c2=advanceCampaign(c,[f,prepare(c.mills[1],()=>.99)],closeShift,()=>.99)
assert.equal(c.mills[0].trace,undefined);assert.equal(c2.mills[0].history[0].trace.status,'Reconciled');assert.equal(c2.mills[1].trace.prefix,'S')
const first=c2.mills[0].history[0].trace.batches[0];assert.equal(first.id,p.record.batches[0].id);assert.ok(traceSearch(c2.mills[0],first.inputs[0].coil).some(x=>x.id===first.id));assert.ok(traceCSV(c2.mills[0]).includes(first.id))
// A quality hold prevents dispatch even for a completed order, and opening yard material stays marked untracked.
const held=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh');held.mills[0].mill.orders[0].left=0;held.mills[0].manualQualityHold=true;held.mills[0].mill.event=0
const holdAfter=prepare(held.mills[0],()=>.99),hh=traceProjection(held.mills[0],holdAfter.log.at(-1),holdAfter,0)
assert.equal(hh.record.shipments.length,0);assert.ok(hh.record.openingBatches[0].opening);assert.equal(hh.record.hold,true)
// Managed purchase orders retain actual receiving reference and no receipts are invented when delayed.
g=c2.mills[0];setManagedSupply(g,true);placePurchase(g,0,120);g.mill.event=1;const r1=prepare(g,()=>.99);assert.equal(traceProjection(g,r1.log.at(-1),r1,0).record.receipts.length,0)
c2=advanceCampaign(c2,[r1,prepare(c2.mills[1],()=>.99)],closeShift,()=>.99);g=c2.mills[0];g.mill.event=0;const f2=prepare(g,()=>.99);const projected=traceProjection(g,f2.log.at(-1),f2,0);assert.ok(projected.record.receipts.some(p=>p.ref==='PO-00001'))
c2=advanceCampaign(c2,[f2,prepare(c2.mills[1],()=>.99)],closeShift,()=>.99);assert.ok(c2.mills[0].history.at(-1).trace.receipts.some(p=>p.ref==='PO-00001'))
// Exercise a full leap year, all actual closed shifts, renewal, and carryover without mass-balance exceptions.
c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh');let shifts=0,shipped=0,coils=new Set(),batches=new Set()
while(c.index<c.limit){
 const old=c;c=advanceCampaign(c,c.mills.map(m=>prepare(m,()=>.99)),closeShift,()=>.99);shifts++
 for(let i=0;i<2;i++){
  const m=c.mills[i],t=m.history.at(-1).trace;assert.equal(t.status,'Reconciled',t.error)
  assert.ok(Math.abs(m.trace.raw.reduce((s,x)=>s+x.remaining,0)-m.mill.stock)<1e-5)
  assert.ok(Math.abs(m.trace.finished.reduce((s,x)=>s+x.prime,0)-m.history.at(-1).yard)<1e-5)
  for(const r of [...t.openingReceipts,...t.receipts])for(const x of r.coils){assert.ok(!coils.has(x.id));coils.add(x.id)}
  for(const b of [...t.openingBatches,...t.batches]){assert.ok(!batches.has(b.id));batches.add(b.id)}
  for(const s of t.shipments){assert.ok(s.batches.every(b=>batches.has(b.id)));assert.ok(s.batches.every(b=>b.coils.every(x=>coils.has(x))));shipped+=s.qty}
  assert.notEqual(m.trace,old.mills[i].trace)
 }
}
assert.equal(shifts,732);assert.ok(shipped>0);extendCampaign(c);c=advanceCampaign(c,c.mills.map(m=>prepare(m,()=>.99)),closeShift,()=>.99);assert.ok(c.mills.every(m=>m.history.at(-1).trace.status==='Reconciled'))
console.log('PASS: pure shift projection, stable IDs, hold rules, opening-stock honesty, managed receipts, 732 paired shifts of reconciled coil and pipe ancestry, shipment lineage, year rollover')

// Randomized long campaign with recurring urgent orders, interplant reassignment,
// delivery disruptions and quality holds must preserve unique order IDs and genealogy.
let seed=74;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh');let checked=0
for(let year=0;year<3;year++){
 while(c.index<c.limit){
  if(c.index%11===0){const o=eligibleOrders(c.mills[0])[0];if(o)transferOrder(c,0,o.id)}
  if(c.index%41===0)transferKit(c,0)
  if(c.index%13===0){setManagedSupply(c.mills[0],true);placePurchase(c.mills[0],1,240)}
  c.mills[0].manualQualityHold=c.index%23===0
  for(const m of c.mills)assert.equal(new Set(m.mill.orders.map(o=>o.id)).size,m.mill.orders.length)
  c=advanceCampaign(c,c.mills.map(m=>prepare(m,rand)),closeShift,rand);checked++
  for(const m of c.mills)assert.equal(m.history.at(-1).trace.status,'Reconciled',m.history.at(-1).trace.error)
 }
 if(year<2)extendCampaign(c)
}
console.log('PASS: randomized',checked,'paired shifts across three years with rush orders, transfers, supply delays and inspection holds')
