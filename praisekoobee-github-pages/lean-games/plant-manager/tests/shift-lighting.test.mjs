import assert from 'node:assert/strict'
import {shiftLighting,lightingLabel} from '../shift-lighting.js'
for(let h=0;h<24;h+=1/60){
 const l=shiftLighting(h)
 assert(l.light>=0&&l.light<=1&&l.artificial>=0&&l.artificial<=1)
 assert(Math.abs(l.light+l.darkness-1)<1e-10)
 assert(l.sunIntensity>=0&&l.skyIntensity>0)
 assert(Math.abs(shiftLighting(h+24).light-l.light)<1e-10)
}
assert.equal(shiftLighting(7).light,1)
assert.equal(shiftLighting(19).light,0)
assert.equal(shiftLighting(0).light,0)
assert.equal(shiftLighting(3).artificial,1)
assert.equal(shiftLighting(12).artificial,0)
assert(shiftLighting(6).light>0&&shiftLighting(6).light<1)
assert(shiftLighting(18).light>0&&shiftLighting(18).light<1)
assert(shiftLighting(12,'Rain').sunIntensity<shiftLighting(12,'Clear').sunIntensity)
assert(shiftLighting(12,'Snow').light===1)
assert(shiftLighting(2).interiorFill>shiftLighting(12).interiorFill)
assert(shiftLighting(2).interiorSun<shiftLighting(12).interiorSun)
assert.equal(lightingLabel(shiftLighting(19)),'Night · 19:00')
assert.equal(lightingLabel(shiftLighting(31)),'Daylight · 07:00')
assert.equal(lightingLabel(shiftLighting(18.5)),'Dusk · 18:30')
console.log('PASS: shared clock wrap, bright day, dark night, smooth dawn/dusk, weather, interior work lights and labels')
