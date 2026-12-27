import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift,shiftVisual} from '../fiscal.js'
import {componentGroups,components,componentAt,maxCondition,componentOpening} from '../components.js'
import {planMaintenance,enterprisePanel} from '../enterprise.js'
import {scadaFrame,scadaClose} from '../scada.js'
import {labRecordsCSV} from '../engineering.js'
import {next,initial} from '../engine.js'
const stable=()=>.99,fresh=()=>createCampaign('2028-02',{legacy:[],plans:[],fiscal:[]},'fresh')
let c=fresh(),g=c.mills[0]
g.auto=false;g.plan={delivery:240,slots:2};g.mill.event=0;g.mill.wear=[32,70,35]
const baseline=componentOpening(g.mill)
assert.equal(baseline.baseline,true)
assert.equal(baseline.wear['weld-inductor'],70)
let f=prepare(g,stable),r=f.log[0]
assert.equal(r.componentCondition.baseline,true)
assert.equal(Object.keys(f.components).length,9)
assert.equal(g.mill.components,undefined)
assert.equal(r.componentCondition.open['weld-inductor'],70)
assert(r.run>0&&f.components['weld-inductor']>f.components['weld-cool'])
for(let i=0;i<3;i++)assert.equal(f.wear[i],maxCondition(f.components,i))
let frame=scadaFrame(g,r,shiftVisual(g,r,720))
assert.equal(frame.assets.find(a=>a.id==='welder').components.length,3)
assert.equal(frame.assets.find(a=>a.id==='welder').wear,f.wear[1])
assert.equal(frame.assets.find(a=>a.id==='accumulator').components.length,0)
assert.equal(frame.assets.find(a=>a.id==='squeeze').wear,f.components['weld-squeeze'])
assert.equal(frame.assets.find(a=>a.id==='finpass').wear,f.components['form-finish'])
assert(frame.alarms.some(a=>a.asset==='weld-inductor'&&a.code.startsWith('component-')))
assert.equal(g.componentModel,true)
g.elapsed=35;const resumed=prepare(g,stable);assert.deepEqual(resumed.log[0].componentCondition,r.componentCondition);g.elapsed=0
c=advanceCampaign(c,[f,prepare(c.mills[1],stable)],closeShift,stable);g=c.mills[0]
assert.equal(g.history[0].componentCondition.baseline,true)
assert.equal(c.mills[1].history[0].componentCondition.baseline,true)
g.mill.event=0;const before={...g.mill.components}
assert.equal(planMaintenance(g,0,0,1,'weld-inductor'),false)
assert.equal(planMaintenance(g,1,0,1,'weld-inductor'),true)
assert.equal(planMaintenance(g,1,0,1,'weld-inductor'),false)
assert.equal(planMaintenance(g,1,0,0),false)
f=prepare(g,stable);r=f.log[0]
const w=r.workOrders[0]
assert.equal(w.component,'weld-inductor');assert.equal(w.cost,2300);assert.equal(w.duration,.75);assert.equal(r.componentCondition.runStart['weld-inductor'],5)
assert.equal(r.componentCondition.runStart['weld-cool'],before['weld-cool'])
assert.equal(r.componentCondition.runStart['weld-squeeze'],before['weld-squeeze'])
assert.equal(componentAt(r,shiftVisual(g,r,10),1).find(a=>a.id==='weld-inductor').status,'SERVICE')
assert.equal(componentAt(r,shiftVisual(g,r,45),1).find(a=>a.id==='weld-inductor').wear,5)
assert.equal(enterprisePanel(g,r,false).includes('Induction power module'),true)
c=advanceCampaign(c,[f,prepare(c.mills[1],stable)],closeShift,stable);g=c.mills[0]
assert.equal(g.cmms.orders[0].status,'Complete')
assert.equal(g.history[1].workOrders[0].plannedId,'WO-00001')
assert.equal(g.history[1].componentCondition.baseline,false)
assert(labRecordsCSV(g,4).includes('componentCondition'))
// A forced breakdown identifies the actual most worn child, not an arbitrary label.
g.mill.event=0;g.mill.components={...g.mill.components,'weld-inductor':20,'weld-cool':92,'weld-squeeze':40}
g.mill.wear[1]=92;g.failureRoll=0;g.auto=false;g.plan.service=-1
f=prepare(g,()=>0);r=f.log[0]
assert.equal(r.failures,1);assert.equal(r.station,1);assert.equal(r.criticalComponent,'weld-cool')
const repair=r.workOrders.find(w=>w.id.startsWith('CM-'))
assert.equal(repair.component,'weld-cool');assert.equal(r.componentCondition.runStart['weld-cool'],5)
assert.equal(r.componentCondition.runStart['weld-squeeze'],40)
assert.equal(r.repair,repair.duration)
assert(scadaFrame(g,r,shiftVisual(g,r,15)).alarms.some(a=>a.asset==='weld-cool'&&a.code==='component-fault'))
assert(scadaClose(g,r,shiftVisual).alarms.some(a=>a.asset==='weld-cool'&&a.code==='component-fault'))
// Parent-level PM remains available and resets all three components.
g.failureRoll=.99;g.plan.service=1
f=prepare(g,stable);for(const part of componentGroups[1])assert.equal(f.log[0].componentCondition.runStart[part.id],5)
// Core engine legacy modes have no component fields, and a pre-upgrade paused shift
// does not silently change its in-progress plan. Only its next new shift starts tracking.
const legacy=next(initial(),{extra:0,pace:1,delivery:240,slots:2,tech:0,project:-1,service:-1,drill:-1},true)
assert.equal(legacy.components,undefined)
let old=fresh();old.elapsed=30;for(const m of old.mills)m.elapsed=30
let forecasts=old.mills.map(m=>prepare(m,stable))
assert(forecasts.every(x=>!x.components))
old=advanceCampaign(old,forecasts,closeShift,stable)
assert(old.mills.every(m=>!m.mill.components))
assert(old.mills.every(m=>prepare(m,stable).components))
console.log('PASS: legacy baseline and paused-shift migration; individual aging, component-specific PM and real costs, single named corrective failure, SCADA alarms, full parent service, plant isolation and reliability CSV')
