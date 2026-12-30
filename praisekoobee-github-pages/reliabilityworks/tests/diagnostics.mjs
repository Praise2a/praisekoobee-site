import {fft,statistics,trace} from '../diagnostics.mjs'
import assert from 'node:assert/strict'
const x=Array.from({length:4096},(_,j)=>3*Math.sin(2*Math.PI*j*30/4096))
assert.ok(Math.abs(fft(x)[30]-3)<1e-8)
assert.ok(Math.abs(statistics(x).rms-3/Math.sqrt(2))<1e-8)
assert.ok(Math.abs(statistics(x).kurtosis-1.5)<1e-8)
assert.equal(statistics([0,0]).crest,null)
const maxBin=a=>a.indexOf(Math.max(...a))
assert.equal(maxBin(fft(trace(1800,2).wave)),60)
for(const mode of [4,5]){
 const env=fft(trace(1800,mode).envelope)
 assert.ok(env[mode===4?90:150]>.2)
}
assert.ok(fft(trace(1800,6).wave)[30]>fft(trace(1200,6).wave)[20])
