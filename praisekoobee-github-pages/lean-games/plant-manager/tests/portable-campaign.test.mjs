import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {validatePortable,previewPortable,decodePortable} from '../portable-campaign.js'
import {configureDisruptions} from '../disruptions.js'
const fresh=()=>createCampaign('2028-04',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99
let c=fresh();assert.equal(validatePortable(c),c)
configureDisruptions(c.mills[0],0,true)
for(let i=0;i<20;i++)c=advanceCampaign(c,c.mills.map(g=>prepare(g,stable)),closeShift,stable)
const raw=JSON.stringify(c),p=previewPortable(validatePortable(JSON.parse(raw)));assert.equal(p.index,20);assert.equal(p.mills[0].history,20)
assert.deepEqual(await decodePortable(new Blob([raw])),JSON.parse(raw))
const zipped=await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).blob();assert.deepEqual(await decodePortable(zipped),JSON.parse(raw))
for(const change of [c=>c.mills.pop(),c=>c.mills[1].index++,c=>c.mills[0].mill.orders.push(c.mills[0].mill.orders[0]),c=>c.mills[0].rows[1].date='2028-04-99',c=>c.mills[0].mill.stock=-10,c=>c.mills[0].history[0].net=Infinity,c=>c.mills[0].history[0].condition='<img src=x onerror=alert(1)>',c=>Object.defineProperty(c,'__proto__',{value:{},enumerable:true}),c=>c.limit=1]){
 const copy=structuredClone(c);change(copy);assert.throws(()=>validatePortable(copy))
}
await assert.rejects(decodePortable(new Blob(['not a JSON file'])))
console.log('PASS: complete two-mill JSON and compressed restore validation; malformed, inconsistent, unsafe and nonfinite backups rejected')
