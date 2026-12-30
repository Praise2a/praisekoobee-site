import assert from 'node:assert/strict'
import {create} from '../engine.mjs'
import {failureHazard} from '../asset-core.mjs'
const s=create(),a=s.assets[0];a.life=120;a.trainingHazard={shape:2,scale:500}
const expected=1-Math.exp(-((120/500)**2-(119/500)**2))
assert(Math.abs(expected-failureHazard(a))<1e-14)
a.trainingHazard={shape:1,scale:600};assert(Math.abs(failureHazard(a)-(1-Math.exp(-1/600)))<1e-14)
delete a.trainingHazard;assert(failureHazard(a)>=0&&failureHazard(a)<1)
console.log('PASS: conditional Weibull stochastic scenario hazard and default restoration')
