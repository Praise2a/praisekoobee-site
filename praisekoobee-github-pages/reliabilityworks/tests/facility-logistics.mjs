import assert from 'node:assert/strict'
import {projectYard,truckRing,ringPositions,gateFor,routeLocation,inboundFork,dispatchFork,maintenanceFork} from '../facility-logistics.mjs'
import {readLocation,newPractice,advancePractice,suggestedAction,practiceFinding,requestDraft} from '../facility-practical.mjs'
const a={i:3,wear:[80,35,13,25,50],stop:false,master:{line:1}},s={h:100,load:90,assets:[null,null,null,a],deliveries:[
 {id:1,qty:4,part:0,eta:101},{id:2,qty:2,part:2,eta:200},{id:3,qty:5,part:1,eta:99,arrived:99},{id:4,qty:6,part:3,eta:98,arrived:98,received:true,accepted:5},{id:5,qty:10,part:3,eta:50,arrived:50,received:true}
],enterprise:{finished:[30,0,0],orders:[{id:1,product:0,tonnes:25,shipped:5,due:104},{id:2,product:0,tonnes:15,shipped:0,due:105}],shipments:[{id:1,h:99,tonnes:5,product:0},{id:3,h:40,tonnes:10,product:0}]},orders:[
 {id:10,i:3,part:0,state:1,reserved:true,materials:[{part:0,qty:2}]},{id:11,i:3,state:3,part:3,materials:[{part:3,qty:1}]},{id:12,i:3,state:2,serviceType:'inspect'}
]}
const before=JSON.stringify(s),p=projectYard(s)
assert.equal(p.inbound.length,1);assert.equal(p.quarantine.length,1);assert.equal(p.receipts.length,1);assert.equal(p.receipts[0].accepted,5)
assert.deepEqual(p.dispatch.map(o=>o.tonnes),[20,10]);assert.equal(p.shipments.length,1);assert.equal(p.work.length,2)
assert.deepEqual(p.work.map(o=>o.qty),[2,1]);assert.equal(JSON.stringify(s),before)
assert.equal(projectYard({...s,deliveries:[],enterprise:{},orders:[]}).transportCount,0)
assert.equal(gateFor([]),false);assert.equal(gateFor(ringPositions(p,0)),true)
for(let t=0;t<1000;t+=.2){
 const [x,y]=ringPositions(p,t);assert(Math.hypot(x.x-y.x,x.z-y.z)>50)
 assert(x.segment>=0&&x.segment<4);assert(y.segment>=0&&y.segment<4)
 assert(x.x===-47||x.x===47||x.z===-40||x.z===46)
}
for(const r of [truckRing,inboundFork,dispatchFork,maintenanceFork]){
 assert.deepEqual(routeLocation(r,0),routeLocation(r,r.length))
 assert(r.length>0)
}
let reading=readLocation(a,s,2,'Vibration analyzer',['Velocity',7.33,'mm/s',4.5],5)
assert(reading.reference<7.33);assert(Math.abs(reading.value-reading.reference*1.05)<1e-9)
assert.equal(readLocation(a,s,2,'Vibration analyzer',['Velocity',7.33,'mm/s',4.5],21),null)
assert.equal(suggestedAction(a,0),'replace')
let practice=newPractice(s,a,0);assert(advancePractice(practice,2,{confirm:true}));assert(advancePractice(practice,0,{reading:{h:99,location:0}}))
assert.equal(advancePractice(practice,0,{reading:{h:100,location:0,instrument:'Visual inspection',value:80,unit:'%'}}),'')
assert.equal(advancePractice(practice,1,{confirm:true}),'')
assert.equal(advancePractice(practice,2,{confirm:true}),'');assert.equal(practice.removed,true);assert.equal(practice.assembled,false)
assert(advancePractice(practice,3,{choice:'unsupported'}));assert.equal(advancePractice(practice,3,{choice:'replace'}),'')
assert.equal(advancePractice(practice,4,{confirm:true}),'');assert.equal(advancePractice(practice,5),'')
let draft=requestDraft(practice,'Stand','Bearing');assert.equal(draft.part,0);assert(draft.scope.includes(practice.id))
assert.equal(practiceFinding(s,practice),null);assert.equal(practiceFinding({...s,orders:[{i:3,id:17,state:5,scope:draft.scope,verifiedHealth:91,closed:108}]},practice).verifiedHealth,91)
assert.equal(JSON.stringify(s),before)
console.log('Facility projections, non-overlap ring/gate, calibration and read-only practical passed')
