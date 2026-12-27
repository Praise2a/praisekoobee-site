import assert from 'node:assert/strict'
import {createCampaign} from '../campaign.js'
import {prepare,shiftVisual,operatingPlan} from '../fiscal.js'
import {activitySchedule,livingState,clockLabel,routePosition,gateRoute,weatherFor,radioMessages,departmentStatus} from '../living-yard.js'
const c=createCampaign('2028-02',{legacy:[],plans:[],fiscal:[]},'fresh');const g=c.mills[0];g.auto=false;g.plan={delivery:240,slots:2,service:0};const r=prepare(g,()=>.99).log.at(-1)
const timeline=activitySchedule(g,r);assert(timeline.some(e=>e.kind==='receiving'));assert(timeline.some(e=>e.kind==='maintenance'));assert(timeline.some(e=>e.kind==='rolling'));assert(timeline.some(e=>e.kind==='safety'))
assert(timeline.every(e=>e.start>=0&&e.end<=r.hours&&e.end>e.start));const hold=timeline.find(e=>e.kind==='safety');assert(timeline.filter(e=>['maintenance','repair','rolling','changeover','disruption'].includes(e.kind)).every(e=>e.end<=hold.start||e.start>=hold.end))
const before=JSON.stringify(g),v=shiftVisual(g,r,30),state=livingState(g,r,v,false);assert.equal(JSON.stringify(g),before);assert(state.receiving);assert(radioMessages(state.all,g.index,.5).some(m=>m.speaker.includes('Logistics')));assert(departmentStatus(6,g,r).summary.includes('%'));assert(state.current.length>0);assert(state.forklifting);assert.equal(state.workers.length,6)
const atHold=livingState(g,r,shiftVisual(g,r,(hold.start+.01)*60),false);assert(atHold.emergency);assert(atHold.current.some(e=>e.kind==='safety'))
const fire={...r,drill:1};const fireScene=livingState(g,fire,shiftVisual(g,fire,(hold.start+.5)*60),false);assert(fireScene.muster);assert(fireScene.workers.every(w=>w.label==='Training muster'));
const end=livingState(g,r,shiftVisual(g,r,r.hours*60),true);assert.equal(end.current.length,0);assert(end.completed.length);assert(end.workers.every(w=>!w.walking))
assert.deepEqual(gateRoute('receiving',0),[-45,22.5]);assert.deepEqual(gateRoute('receiving',.39),[-17,11]);assert.deepEqual(gateRoute('dispatch',.67),[11,11]);assert.deepEqual(gateRoute('dispatch',1),[-45,25.5]);assert.equal(clockLabel(1,5),'00:00');assert.deepEqual(routePosition([[0,0],[10,5],[20,0]],.5),[10,5]);assert(['Clear','Snow','Overcast'].includes(weatherFor('2028-02-05')))
g.plan.slots=0;g.plan.rush=true;assert.equal(operatingPlan(g).slots,0);assert(operatingPlan(g).rush)
console.log('PASS: yard routes, simultaneous role tasks, modeled safety timing, weather, production clock, manual logistics, non-mutating visual state')
