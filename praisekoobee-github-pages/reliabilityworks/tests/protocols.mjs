import assert from 'node:assert/strict'
import {protocols,runProtocol} from '../protocols.mjs'
import {advancedTrace,fft,statistics,thermogram,oilReview,cleanlinessCode} from '../diagnostics.mjs'
for(const p of protocols){let input={protocol:p.id,values:[p.baseline,p.a,p.b],horizon:8760,replications:25,seed:247};let a=runProtocol(input),b=runProtocol(input);assert.deepEqual(a,b);assert.equal(a.rows.length,3);for(const r of a.rows){assert.equal(r.samples.length,25);assert.ok(r.metrics.availability>=0&&r.metrics.availability<=1);assert.ok(r.metrics.good>=0&&r.metrics.cost>=0);assert.ok(r.low<=r.high);assert.ok(Object.values(r.metrics).every(Number.isFinite))}assert.equal(a.rows[0].delta,0)}
for(let fs of [1024,4096,8192])for(let fault of [1,2,4,5]){let t=advancedTrace({rpm:1800,mode:fault,fs,n:fs});assert.equal(t.wave.length,fs);assert.equal(t.bpfo,90);assert.equal(t.bpfi,150);assert.ok(statistics(t.wave).rms>0);assert.ok(fft(t.envelope).every(Number.isFinite))}
let t=advancedTrace({rpm:1800,mode:4});let f=fft(t.envelope);let peak=f.slice(1,300).indexOf(Math.max(...f.slice(1,300)))+1;assert.equal(peak,90)
for(let i=0;i<8;i++){let t=thermogram([80,65,30,10,8],i,.3,.5,{emissivity:.9,assumed:.9});assert.ok(Math.abs(t.actual-t.apparent)<1e-6)}
assert.equal(cleanlinessCode(3000),19);assert.equal(oilReview(83,165,16,300,3300,1000,100).flags.length,5)
assert.throws(()=>advancedTrace({rpm:1800,mode:4,ratio:2}))
console.log('20 paired experimental protocols, digital signal calibration, geometry, thermal radiance and oil code regressions passed')
import {combinedDetectionStudy} from '../detection.mjs'
let options={pf:120,spread:20,lead:24,repair:2850,failure:14500,seed:247,methods:[{interval:24,sensitivity:90,falseAlarm:3,check:32},{interval:60,sensitivity:85,falseAlarm:2,check:18}]}
let detector=combinedDetectionStudy(options);assert.equal(detector.detected+detector.missed,detector.runs);assert.equal(detector.timely+detector.late,detector.detected);assert.deepEqual(detector,combinedDetectionStudy(options));assert.ok(detector.cost>0);assert.equal(detector.visits.reduce((a,b)=>a+b),detector.checks)
