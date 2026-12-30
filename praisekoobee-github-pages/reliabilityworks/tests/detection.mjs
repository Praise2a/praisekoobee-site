import assert from 'node:assert/strict'
import {detectionStudy} from '../detection.mjs'
const p={seed:23,pf:100,spread:0,sensitivity:100,falseAlarm:0,lead:50,check:1,repair:50,failure:100,intervals:[10,100,200]}
const [a,b,c]=detectionStudy(p)
assert.equal(a.timely,500);assert.equal(b.detected,500);assert.ok(c.missed>0)
const [d]=detectionStudy({...p,sensitivity:0,falseAlarm:100})
assert.equal(d.missed,500);assert.ok(d.alarms>0)
assert.equal(d.cost,100+(d.checks+d.alarms)/500)
assert.deepEqual([a,b,c],detectionStudy(p))
assert.throws(()=>detectionStudy({...p,intervals:[0]}))
