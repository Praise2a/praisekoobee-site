import assert from 'node:assert/strict'
import {create,request,fault,action,step,schedule,complete,inspect,fails} from '../engine.mjs'
import {assetMaster,importOEM,activateOEM,approvedOEM,adoptOEMService,importCalibration,activateCalibration,inspectionMeasure} from '../asset-core.mjs'
import {optimizeSchedule,emergencyReplan,duration,book,freeze,criticalPath} from '../planning.mjs'
import {registerWarehouseSKU,importWarehouseCatalog,registerSerial,transferSerial,serializeReserve,warehouseScan,warehouse,availableForJob,inspectCore,rebuildSerial,serializedAdjustment,ledger,master} from '../inventory.mjs'
import {labor} from '../crew.mjs'
import {approvePermit,permitGate} from '../risk-system.mjs'
// Independently enumerate two-job schedule to test exact optimizer objective.
const s=create(),j1=request(s,3),j2=request(s,4)
s.staff=s.staff.slice(0,3);for(const t of s.staff){t.trade=0;t.away=0;t.overtimeUntil=48}
for(const o of [j1,j2]){o.part=0;o.priority='Normal';o.due=5}
const before=JSON.stringify(s),r=optimizeSchedule(s,0,8)
assert.equal(r.exact,true);assert.equal(r.gap,0);assert.equal(JSON.stringify(s),before)
const w=3
const options=o=>[null,...Array.from({length:8},(_,h)=>s.staff.map((t,j)=>({h,j,d:duration(s,o,j)})).filter(x=>x.h+x.d<=8)).flat()]
let brute=Infinity
for(const a of options(j1))for(const b of options(j2)){
 if(a&&b&&a.j===b.j&&Math.min(a.h+a.d,b.h+b.d)>Math.max(a.h,b.h))continue
 let score=0,keys=new Set()
 for(const x of [a,b]){if(!x){score+=w*(8+100)*10;continue}
 score+=w*(Math.max(0,x.h+x.d-5)*8+x.h)+(labor(s,s.staff[x.j],x.h,x.d).charge+78)/1000
 for(let h=x.h;h<x.h+x.d;h++)keys.add(h)
 }
 brute=Math.min(brute,score+keys.size)
}
assert.ok(Math.abs(r.metrics.objective-brute)<1e-8,JSON.stringify({r,brute}))
assert.ok(optimizeSchedule(s,0,168).lowerBound<=optimizeSchedule(s,0,168).metrics.objective)
assert.equal(optimizeSchedule(s,0,8,{apply:true}).scheduled.length,2)
// Multi-predecessor CPM and cyclic guard.
const cp=criticalPath([{id:1,state:0,duration:5},{id:2,state:0,duration:3},{id:3,state:0,duration:7,after:1,predecessors:[2]}]);assert.equal(cp.finish,12);assert.equal(cp.rows.find(x=>x.id===2).slack,2)
const em=create(),p=request(em,3);assert.equal(book(em,p,{tech:0,when:0}),'');assert.equal(freeze(em,0),'')
const f=em.assets[4];fault(em,f);const job=em.orders.at(-1);job.part=0
const preEmergency=JSON.stringify(em),blocked=emergencyReplan(em,0,24);assert.equal(blocked.changes.length,0);assert.equal(JSON.stringify(em),preEmergency)
const openEmergency=emergencyReplan(em,0,24,{allowFrozen:true});assert.ok(openEmergency.changes.some(x=>x.id===p.id));assert.ok(openEmergency.scheduled.some(x=>x.id===job.id))
assert.ok(emergencyReplan(em,0,24,{allowFrozen:true,apply:true}).applied);assert.ok(em.exceptions?.length)
assert.equal(em.frozen[0][0].when,0)
// OEM provenance and training calibration integration.
const c=create(),a=c.assets[3],m=assetMaster(c,a)
const oem={schema:'rw-oem-1',manufacturer:m.manufacturer,model:m.model,serial:m.serial,documentTitle:'Acceptance reference sheet',documentReference:'LAB-RW-040',revision:'A1',issuedDate:'2025-11-02',source:'Learner-provided training reference',limits:[{measurement:'temperature',unit:'°C',direction:'max',value:55}],serviceRecommendation:{policy:5,interval:3,basis:4,threshold:32,lead:72,service:'replace',documentSection:'Training section 2'}}
assert.match(importOEM(c,a,{...oem,model:'Incorrect model'}),/mismatch/)
assert.equal(importOEM(c,a,oem,{fileName:'reference.json',sha256:'a'.repeat(64)}),'')
assert.equal(approvedOEM(c,a),null);assert.equal(activateOEM(c,a,1),'');assert.equal(approvedOEM(c,a).sha256,'a'.repeat(64))
assert.equal(adoptOEMService(c,a,1),'');assert.equal(a.servicePlan.source.reference,'LAB-RW-040')
const cal={schema:'rw-calibration-1',records:[{instrumentId:'TR-1',measurement:'temperature',unit:'°C',referenceValue:60,observedValue:62,tolerance:3,referenceStandard:'Local training reference bath',certificateReference:'CAL-0001',checkedHour:c.h,validHours:24,engineer:'Learner reference check'}]}
assert.equal(importCalibration(c,a,cal),'');assert.equal(activateCalibration(c,a,1),'');assert.equal(inspectionMeasure(c,a,0,56).value,54)
assert.equal(schedule(c,3,0,1,1,24,[0],0),'');step(c)
const reading=inspect(c,a),measured=inspectionMeasure(c,a,0,reading[1])
const pass=measured.value<=measured.limit
assert.equal(complete(c,3,[pass?1:2],'Training evidence; review if flagged'),'')
const rec=c.inspections.at(-1);assert.equal(rec.rawValues[1]-rec.values[1],2);assert.equal(rec.limitEvidence[0].source,'LAB-RW-040 rev A1')
c.h=25;assert.ok(inspectionMeasure(c,a,0,70).stale)
assert.ok(activateCalibration(c,a,1)===''||a.activeCalibrations?.temperature===undefined)
// OEM SKU catalog + compatible serialized issue + same-serial repairable return.
const z=create(),p2=request(z,3);p2.part=1
const model=assetMaster(z,z.assets[3]).model
assert.equal(registerWarehouseSKU(z,{sku:'A-DRIVE-1',part:1,name:'Drive assembly',manufacturer:'Learner reference vendor',model:'DRW-9',assetModel:model,price:500,lead:72,bin:'BIN-1',repairable:true,source:'Learner training catalog'}),'')
const qty=z.stock[1]
assert.equal(registerSerial(z,{sku:'A-DRIVE-1',serial:'SER-001',source:'Training cycle count'}),'')
assert.equal(z.stock[1],qty)
assert.equal(transferSerial(z,'SER-001','BIN-2'),'')
assert.equal(serializeReserve(z,p2,'SER-001'),'')
assert.equal(book(z,p2,{tech:8,when:0}),'')
assert.equal(action(z,p2,0,0,true),'')
assert.equal(action(z,p2),'');assert.equal(z.stock[1],qty-1)
assert.equal(p2.serials[0],'SER-001')
for(let n=0;n<p2.duration;n++)step(z)
assert.equal(action(z,p2,0,0,true),'')
assert.equal(warehouseScan(z,'SER-001').unit.status,'Installed')
const core=warehouse(z).units.find(u=>u.status==='Core awaiting inspection')
assert.ok(core)
assert.equal(inspectCore(z,core.serial,'repair','Modelled rebuild accepted.'),'')
assert.equal(rebuildSerial(z,core.serial,3,100),'')
for(let n=0;n<3;n++)step(z)
assert.equal(warehouseScan(z,core.serial).unit.status,'Available')
assert.equal(z.stock[1],qty)
assert.equal(serializedAdjustment(z,core.serial,'Reconciled simulated loss.'),'')
assert.equal(z.stock[1],qty-1)
console.log('Core acceptance: independently verified optimal schedule, emergency replan, OEM/calibration, serialized repairable lifecycle PASS')
const {catalogRequisition,decideCatalogPurchase,releaseCatalogReceipt,insuranceSpareStudy}=await import('../inventory.mjs')
const sk=create(),beforeQty=sk.stock[0]
assert.equal(registerWarehouseSKU(sk,{sku:'SK-001',part:0,name:'Reference bearing',manufacturer:'Learner source',model:'S-1',assetModel:'',price:150,lead:2,bin:'BIN-1',repairable:true,source:'Learner reference quote'}),'')
assert.equal(catalogRequisition(sk,'SK-001',3,'Stores planner'),'')
assert.equal(decideCatalogPurchase(sk,1,true),'');assert.equal(sk.cost[1],450)
step(sk);step(sk)
assert.equal(sk.deliveries.at(-1).state,'Catalog quarantine');assert.equal(sk.stock[0],beforeQty)
assert.equal(releaseCatalogReceipt(sk,1,2,'Two accepted, one rejected in training inspection.'),'')
assert.equal(sk.stock[0],beforeQty+2);assert.equal(warehouse(sk).units.filter(u=>u.sku==='SK-001'&&u.status==='Available').length,2)
assert.ok(warehouse(sk).units.filter(u=>u.sku==='SK-001').every(u=>u.generatedSerial))
assert.ok(releaseCatalogReceipt(sk,1,3,'Duplicate receipt blocked.'))
const ins=insuranceSpareStudy({price:1000,carryingPercent:20,annualFailures:1,leadHours:10,lossHour:100});assert.equal(ins.noSpare,1000);assert.equal(ins.holding,200);assert.equal(ins.breakEven,.2)
console.log('Custom SKU purchasing: budget approval, quarantine, partial receipt, serial IDs and insurance-spare economics PASS')
