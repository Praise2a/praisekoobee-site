import assert from 'node:assert/strict'
import {create,request,action,step,due,health,kpi,tag,fault,open} from '../engine.mjs'
import {assetMaster,saveMaster,retireMaster,assetType,assetLine,operational,componentBOM,strategies,configureStrategy,strategyDue,editWork,reviewRequest,healthBand,deterioration,workCrew} from '../asset-core.mjs'
import {book,conflicts,capacity,criticalPath,levelSchedule} from '../planning.mjs'
import {ledger,reserve} from '../inventory.mjs'
assert.equal(strategies.length,16)
assert.deepEqual([100,89,74,59,39,19,0].map(healthBand),['Excellent','Good','Degrading','Poor','Critical','Severe deterioration','Failed'])
const s=create(),base=s.assets[3],m=assetMaster(s,base)
assert.equal(saveMaster(s,3,{...m,temperature:99}), 'Check the temperature training environment value.')
assert.equal(saveMaster(s,3,{...m,manufacturer:'Training vendor',temperature:45,dust:2,lubrication:65}),'')
assert.ok(deterioration(base,0,100,.5)>deterioration({...base,master:undefined},0,100,.5))
assert.ok(retireMaster(s,base))
assert.ok(saveMaster(s,3,{...m,serial:assetMaster(s,s.assets[4]).serial}))
assert.equal(saveMaster(s,3,{...m,name:'Replacement forming machine',serial:'RW-AUX-100',installed:s.start},{register:true}),'')
const aux=s.assets.at(-1);assert.equal(aux.i,100);assert.equal(assetType(aux),3);assert.equal(assetLine(aux),1);assert.equal(tag(aux.i),'AUX-001');assert.equal(componentBOM(aux).length,5)
assert.equal(retireMaster(s,base),'');assert.equal(operational(base),false);assert.equal(request(s,3),null)
assert.equal(retireMaster(s,base,true,10000),'');assert.equal(base.master.salvage,10000)
step(s);assert.equal(aux.hours,1);assert.equal(base.hours,0);assert.ok(Number.isFinite(kpi(s)[0]))
const cfg={policy:5,interval:24,basis:0,threshold:32,lead:72,service:'lubricate'}
assert.equal(configureStrategy(s,aux,cfg),'')
assert.equal(due(aux),false)
aux.calendarHours+=24;assert.equal(due(aux),true)
assert.ok(configureStrategy(s,s.assets[0],{...cfg,policy:2}))
const c=create(),o=request(c,3)
const data={serviceType:'replace',part:0,priority:'High',due:24,requestedBy:'Supervisor',scope:'Inspect and renew worn assembly; verify condition.',failureCode:'Wear / fatigue',causeCode:'Age / cycles',remedyCode:'Replace',documentRef:'RW manual',materials:[{part:0,qty:2},{part:1,qty:1}],requiredTrades:[0,1]}
assert.equal(editWork(c,o,data),'');assert.match(book(c,o,{tech:0,helpers:[8],when:0}),/approved/)
assert.equal(reviewRequest(c,o,true),'')
assert.equal(reserve(c,o),'');assert.equal(ledger(c,0).reserved,2);assert.equal(ledger(c,1).reserved,1)
assert.match(book(c,o,{tech:0,when:0}),/coverage/)
assert.equal(book(c,o,{tech:0,helpers:[8],when:0,tool:1,tools:[2]}),'')
assert.deepEqual(workCrew(o),[0,8])
const o2=request(c,4);o2.part=0
assert.match(conflicts(c,o2,{tech:8,when:0,tool:2}).critical.join(' '),/Technician conflict/)
assert.match(conflicts(c,o2,{tech:1,when:0,tool:2}).critical.join(' '),/tool conflict/)
assert.equal(capacity(c,0,168)[8].load,o.duration)
assert.equal(action(c,o,0,0,true),'')
const stocks=c.stock.slice()
assert.equal(action(c,o),'');assert.equal(c.stock[0],stocks[0]-2);assert.equal(c.stock[1],stocks[1]-1)
for(let j=0;j<o.duration;j++)step(c)
assert.match(action(c,o,0,0,true),/completion findings/)
o.completionReport='Inspected and accepted the simulated result.'
assert.equal(action(c,o,0,0,true),'')
assert.ok(o.actualLabor>o.duration&&o.actualCost>=o.cost)
assert.equal(o.state,5)
const rejected=request(c,9);assert.equal(editWork(c,rejected,{...data,due:c.h+24}),'');assert.equal(reviewRequest(c,rejected,false),'');assert.equal(open(c,9),undefined);assert.equal(rejected.cancelled,true)
const level=create();const j1=request(level,3),j2=request(level,4);j2.part=j1.part;j2.after=j1.id
const before=JSON.stringify(level)
const result=levelSchedule(level,0,168,false)
assert.ok(result.scheduled.length>=1);assert.equal(JSON.stringify(level),before)
assert.equal(levelSchedule(level,0,168,true).scheduled.length,result.scheduled.length)
const cp=criticalPath([{id:1,state:0,duration:4},{id:2,state:0,duration:8,after:1},{id:3,state:0,duration:3}]);assert.equal(cp.finish,12);assert.equal(cp.rows.find(r=>r.id===3).slack,9)
const shortage=create();const j=request(shortage,3);assert.equal(editWork(shortage,j,data),'');assert.equal(reviewRequest(shortage,j,true),'');assert.equal(book(shortage,j,{tech:0,helpers:[8],when:0}),'');assert.equal(action(shortage,j,0,0,true),'');shortage.stock[1]=0;const b=shortage.stock.slice();assert.match(action(shortage,j),/unavailable/);assert.deepEqual(shortage.stock,b)
const cyc=create();for(const a of cyc.assets)if(a.i===3){assert.equal(configureStrategy(cyc,a,{...cfg,policy:11}),'');assert.equal(a.servicePlan.service,'lubricate')}
console.log('ReliabilityWorks core asset, strategy, CMMS and scheduling checks PASS')
const reservePlant=create(),pump=reservePlant.assets[9],beforeHours=pump.hours
pump.standbyInstalled=true;fault(reservePlant,pump);step(reservePlant)
assert.equal(pump.hours,beforeHours);assert.equal(pump.standbyHours,1);assert.equal(reservePlant.down,0)
reservePlant.h=pump.standbyUntil;step(reservePlant);assert.ok(reservePlant.down>0)
const march=create('2028-01-31'),ma=march.assets[9]
ma.calendarHours=0
assert.equal(configureStrategy(march,ma,{...cfg,basis:4,interval:1}),'')
assert.equal(ma.servicePlan.calendarDeadline,696)
ma.calendarHours=695;assert.equal(due(ma),false);ma.calendarHours=696;assert.equal(due(ma),true)
const combo=create(),ca=combo.assets[0]
assert.equal(configureStrategy(combo,ca,{...cfg,policy:0,basis:5,interval:72,operatingLimit:36}),'')
ca.hours=35;ca.calendarHours=71;assert.equal(due(ca),false);ca.hours=36;assert.equal(due(ca),true)
const {attachTrainingDocument,archiveTrainingDocument,lifeCycle,trainingManual}=await import('../asset-core.mjs')
assert.equal(attachTrainingDocument(s,aux,{name:'notes.md',text:'Measured 4.5 mm/s & reviewed trend.'}),'')
assert.equal(aux.documents[0].text,'Measured 4.5 mm/s & reviewed trend.')
assert.ok(attachTrainingDocument(s,aux,{name:'bad.exe',text:'x'}))
assert.equal(archiveTrainingDocument(aux,1),'');assert.ok(aux.documents[0].archived)
assert.ok(lifeCycle(s,aux).total>0)
assert.ok(trainingManual(aux).verification.includes('vibration'))
