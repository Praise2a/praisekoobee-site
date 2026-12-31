import assert from 'node:assert/strict';
import {instructionSummary,sheet,validPhoto,normalizePhoto,MAX_PHOTO_DATA,POINT_TYPES} from './instruction.mjs';
const pic='data:image/jpeg;base64,/9j/AA==';
const empty=instructionSummary({rows:[]});
assert.equal(empty.ready,false);
assert.equal(empty.steps,0);
const state={meta:{process:'Assembly',product:'Widget',part:'A',prepared:'Team',approved:'',revision:'A'},rows:[
 {id:'1',name:'Fit',keypoints:[{type:'Safety',text:'Keep fingers clear',reason:'Avoid pinch'}],photo:pic},
 {id:'2',name:'Check',keypoints:[{type:'Quality',text:'Use approved gauge',reason:''}]},
 {id:'3',name:'',keypoints:[{type:'Technique',text:'Not a named step',reason:'draft'}]}
]};
const x=instructionSummary(state);
assert.deepEqual(x,{steps:2,keypoints:2,completePoints:1,photos:1,stepsReady:1,safety:1,quality:0,ready:false});
state.rows[1].keypoints[0].reason='Confirm conformance';
assert.equal(instructionSummary(state).ready,true);
state.rows[1].keypoints.push({type:'Technique',text:'',reason:'A reason without a key point'});
assert.equal(instructionSummary(state).ready,false);
const rows=sheet(state);
assert(rows.some(r=>r.includes('Keep fingers clear')&&r.includes('Avoid pinch')));
assert(rows.some(r=>r.includes('Use approved gauge')&&r.includes('Confirm conformance')));
assert(rows.some(r=>r.includes('Yes — see printout')));
assert(rows.some(r=>String(r[0]).startsWith('4. Follow up')));
assert.equal(rows.some(r=>r.includes(pic)),false);
assert.equal(POINT_TYPES.includes('Safety'),true);
assert.equal(validPhoto(pic),true);
assert.equal(validPhoto('data:image/png;base64,AAAA'),true);
for(const bad of ['javascript:alert(1)','https://example.com/image.png','data:image/svg+xml;base64,AAAA','data:image/jpeg;hello,AAA','data:image/jpeg;base64,"><img src=x>','data:image/jpeg;base64,'+'A'.repeat(MAX_PHOTO_DATA)])assert.equal(validPhoto(bad),false,bad.slice(0,80));
await assert.rejects(normalizePhoto(new Blob(['<svg/>'],{type:'image/svg+xml'})),/JPEG or PNG/);
await assert.rejects(normalizePhoto(new Blob(['not an image'],{type:'image/jpeg'})),/valid JPEG or PNG/);
await assert.rejects(normalizePhoto(new Blob([],{type:'image/png'})),/smaller/);
console.log('PASS TWI summary, completion gating, sheet pairing/export, photo type/size/signature safeguards');
