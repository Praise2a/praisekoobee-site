import assert from 'node:assert/strict'
import {instrumentsFor,assessInstrument,advancedTrace,thermogram,motorCurrentSignature} from '../diagnostics.mjs'
import {remainingLifeTrend} from '../detection.mjs'
const s={load:90},get=(i,w=[50,50,20,60,50])=>instrumentsFor(s,{i,wear:w})
assert.notEqual(get(0)[0][4],get(9)[0][4])
const cat=get(9)
assert.equal(assessInstrument({catalog:cat,assetType:9,index:2,location:0}).valid,false)
assert.match(assessInstrument({catalog:cat,assetType:9,index:2,location:2,sigmaCalibration:20,sigmaRepeatability:20}).review,/overlaps/)
assert.throws(()=>assessInstrument({catalog:cat,assetType:9,index:2,location:2,resolution:0}))
assert.throws(()=>advancedTrace({rpm:1800,mode:4,fs:1024,elements:40,ratio:.5}))
assert.throws(()=>thermogram([10,10,10],1,1.1,.5))
assert.throws(()=>motorCurrentSignature({slip:0}))
assert.throws(()=>remainingLifeTrend([[0,80],[10,75],[10,70],[20,60]]))
assert.equal(remainingLifeTrend([[0,70],[10,72],[20,77],[30,80]]).estimate,null)
assert.equal(remainingLifeTrend([[0,80],[10,70],[20,40],[30,19]]).estimate,0)
console.log('PASS: equipment-specific threshold, invalid probe suppression, uncertainty overlap, sample geometry bounds, pulse/thermal and motor signature settings, no degrading and already-crossed RUL boundaries.')
