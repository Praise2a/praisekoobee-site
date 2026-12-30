import assert from 'node:assert/strict'
import {assetVisual,scheduledVisual,warehouseVisual,audioVisual} from '../facility-state.mjs'
let a={i:3,wear:[10,20,15,25,35],stop:false}
assert.equal(assetVisual(a).label,'AVAILABLE')
const low=assetVisual(a)
a.wear=[83,20,15,80,70]
const high=assetVisual(a)
assert(high.wearTint>low.wearTint&&high.oilRisk>0&&high.vibration>0)
a.stop=true;assert.equal(assetVisual(a).label,'FAILED');assert.equal(assetVisual(a).vibration,0)
assert.equal(assetVisual(a,{state:3}).label,'MAINTENANCE');assert.equal(assetVisual(a,{state:4}).label,'VERIFY')
a.master={retired:true};assert.equal(assetVisual(a,{state:3}).label,'RETIRED')
const s={stock:[22,10],enterprise:{finished:[50,32],orders:[{id:1}],production:{enabled:true,setupHours:2,lines:[{product:0}],slots:[{line:1,start:1,end:8,order:1,target:10,good:0,product:1,setup:1,setupDone:1}]}},h:2}
const before=JSON.stringify(s);assert.equal(scheduledVisual(s,1).reason,'Changeover');assert.deepEqual(warehouseVisual(s).finishedSlots,4);assert.equal(JSON.stringify(s),before)
assert.equal(scheduledVisual({...s,h:9},1).reason,'No booked demand')
assert.equal(audioVisual({scene:'line',running:true,blocked:false}).motor,.28)
assert.equal(audioVisual({scene:'line',running:true,blocked:true,failed:1}).alarm,.17)
assert.equal(audioVisual({scene:'campus',running:true,trucks:1,transfer:1,weather:'Light rain'}).truck,.26)
assert.equal(audioVisual({scene:'campus',running:true,weather:'Light rain'}).weather,.12)
assert(Object.values(audioVisual({scene:'line',running:true,failed:1,visible:false})).every(n=>n===0))
console.log('PASS facility condition, scheduled hold, warehouse stock and synthetic sound projection')
