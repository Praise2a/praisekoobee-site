import assert from 'node:assert/strict'
import {yardTask,yardTaskPose,stationTask} from '../visual-task.js'
const crew=Array.from({length:6},()=>({present:true,walking:false}))
const a={workers:crew,receiving:true,current:[{kind:'handover',start:0,end:.25},{kind:'receiving',start:0,end:1}]}
assert.equal(yardTask(a,4,0),'radio-check')
assert.equal(yardTask(a,0,0),'handover')
assert.equal(yardTask(a,5,0),'ready')
assert.equal(yardTaskPose('radio-check',0,1).radio,true)
assert.equal(yardTaskPose('handover',0,0).tablet,true)
const maintenance={workers:crew.map((w,i)=>({...w,walking:i===1})),current:[{kind:'maintenance',start:2,end:4}]}
assert.equal(yardTask(maintenance,1,2.6),'walk')
assert.equal(yardTask(maintenance,1,3.1),'work-order')
assert.equal(yardTask(maintenance,1,3.9),'walk')
const sample={workers:crew.map((w,i)=>({...w,walking:i===2})),current:[{kind:'inspection',start:2,end:5}]}
assert.equal(yardTask(sample,2,2.5),'walk')
assert.equal(yardTask(sample,2,3.5),'sample-record')
assert.equal(yardTask({...a,muster:true},0),'muster')
assert.equal(yardTask({...a,workers:crew.map(()=>({present:false}))},0),'absent')
assert.equal(yardTask({...a,emergency:true},0),'stand-clear')
assert.equal(stationTask('forming',{running:true,crewChecks:true},null,0,0),'hmi-check')
assert.equal(stationTask('inspection',{running:true,inspecting:true},null,0,0),'sample-record')
assert.equal(stationTask('forming',{running:true,unsafe:true,crewChecks:true},null,0,0),'hold')
assert.equal(stationTask('uncoiler',{materialReceiving:true},null,0,0),'receiving-check')
assert.equal(stationTask('dispatch',{finishActivity:{moving:true}},null,0,0),'dispatch-check')
assert.equal(stationTask('forming',{unsafe:true},{id:'David'},0,0),'stand-clear')
console.log('PASS: operational task gestures, station attendance, safety standing poses and real schedule plateaus')
