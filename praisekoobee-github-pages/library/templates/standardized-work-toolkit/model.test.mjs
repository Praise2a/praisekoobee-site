import assert from 'node:assert/strict';
import {example,blank,normalize,blankRow} from './model.mjs';
import {workbook} from './export.mjs';
for(const key of ['machining','assembly','service','blank']){const s=example(key);assert.deepEqual(normalize(s),s);assert.equal(new Set(s.rows.map(r=>r.id)).size,s.rows.length)}
const s=blank();s.rows[0].id='duplicate';s.rows[0].photo='data:image/svg+xml;base64,PHN2Zz4=';s.rows[0].manual=-50;s.rows[0].auto='NaN';s.rows[0].wip=3.8;s.rows.push({...blankRow(),id:'duplicate'});s.meta.partsPerUnit=0;s.meta.wip=4.5;
const a=normalize(s);assert.equal(a.rows[0].photo,'');assert.equal(a.rows[0].manual,0);assert.equal(a.rows[0].auto,0);assert.equal(a.rows[0].wip,3);assert.equal(a.meta.partsPerUnit,1);assert.equal(a.meta.wip,4);assert.notEqual(a.rows[0].id,a.rows[1].id);
assert.throws(()=>normalize({version:2,meta:{},rows:[]}));assert.throws(()=>normalize({version:1,meta:{},rows:Array.from({length:81},blankRow)}));
const wb=workbook([['Example',[['Name','Number'],['=not a formula',12]]]]);assert.equal(new DataView(wb.buffer).getUint32(0,true),0x04034b50);assert.ok(new TextDecoder().decode(wb).includes('t="inlineStr"><is><t xml:space="preserve">=not a formula'));
console.log('PASS shared examples, input normalization, invalid import and inline-string XLSX safety');
