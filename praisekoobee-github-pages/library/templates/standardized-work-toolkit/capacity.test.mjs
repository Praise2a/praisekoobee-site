import assert from 'node:assert/strict';
import {calculateCapacity, sheet} from './capacity.mjs';

const row = (id, name, machine, manual, auto, lot = 0, change = 0) => ({id, name, machine, manual, auto, lot, change});
const sample = {
  meta: {shiftMinutes:460, partsPerUnit:1, demand:700},
  rows:[
    row('a','Cut','C100',6,32,500,120),
    row('b','Rough Grind','GR100',7,12,1000,300),
    row('c','Fine Grind','GR200',7,30,200,300),
    row('d','Measure Diameter','TS100',8,4)
  ]
};
let r = calculateCapacity(sample);
assert.equal(r.availableSeconds, 27600);
assert.deepEqual(r.rows.map(x=>x.completion), [38,19,37,12]);
assert.deepEqual(r.rows.map(x=>x.capacityParts), [721,1430,716,2300]);
assert.deepEqual(r.resources.map(x=>x.partCapacity),[721,1430,716,2300]);
assert.equal(r.manualPerPart,28);
assert.equal(r.highestCapacity,2300);
assert.equal(r.lineCapacity,716);
assert.deepEqual(r.bottlenecks.map(x=>x.machine),['GR200']);
assert.equal(r.gap,16);
assert.equal(sample.rows[0].manual,6);
assert.ok(sheet(sample).some(x=>x[0]==='GR200' && x[4]===716 && x[5]==='Bottleneck'));

const twoParts={...sample,meta:{...sample.meta,partsPerUnit:2,demand:400}};
r=calculateCapacity(twoParts);
assert.equal(r.lineCapacity,358);
assert.equal(r.gap,-42);
assert.equal(r.rows[2].capacityParts,716);

r=calculateCapacity({
  meta:{shiftMinutes:10,partsPerUnit:2,demand:30},
  rows:[row('a','A','M1',2,8),row('b','B','m1 ',1,9),row('c','C','M2',1,9)]
});
assert.equal(r.resources.length,2);
assert.deepEqual(r.resources.map(x=>x.partCapacity),[30,60]);
assert.equal(r.lineCapacity,15);
assert.equal(r.gap,-15);
assert.equal(r.bottlenecks[0].steps.length,2);
assert.equal(r.rows[0].capacityParts,60);

r=calculateCapacity({meta:{shiftMinutes:10,partsPerUnit:1,demand:1},rows:[row('a','A','M1',1,59),row('b','B','M2',5,55)]});
assert.equal(r.lineCapacity,10);
assert.equal(r.bottlenecks.length,2);

for(const change of [
  {manual:-1},{auto:NaN},{manual:0,auto:0},{lot:0,change:1},{lot:1.5,change:1},{change:-1},{auto:Infinity}
]){
  r=calculateCapacity({...sample,rows:[{...sample.rows[0],...change},...sample.rows.slice(1)]});
  assert.ok(r.rows[0].error,JSON.stringify(change));
  assert.equal(r.lineCapacity,null);
}
for(const meta of [{shiftMinutes:0},{shiftMinutes:Infinity},{partsPerUnit:0},{partsPerUnit:1.5}]){
  r=calculateCapacity({...sample,meta:{...sample.meta,...meta}});
  assert.equal(r.lineCapacity,null);
}
r=calculateCapacity({...sample,meta:{...sample.meta,demand:-1}});
assert.equal(r.lineCapacity,716);
assert.equal(r.gap,null);
r=calculateCapacity({...sample,rows:[...sample.rows,row('e','','',0,0)]});
assert.equal(r.lineCapacity,716);
assert.equal(r.activeRows,4);
r=calculateCapacity({...sample,rows:[row('a','','',0,0)]});
assert.equal(r.lineCapacity,null);
assert.equal(r.activeRows,0);

// Boundary/conservation checks: the estimated throughput is never above
// the available shift seconds after amortized setup, and one more is beyond.
let checked=0;
for (const mins of [1,60,460,480]) for(const manual of [.25,1,6,45]) for(const auto of [0,.125,10,37]) for(const lot of [0,1,10,200,500]) for(const setup of [0,15,120,300]) {
  if (!lot && setup) continue;
  const state={meta:{shiftMinutes:mins,partsPerUnit:1,demand:0},rows:[row('a','A','M1',manual,auto,lot,setup)]};
  const a=calculateCapacity(state), resource=a.resources[0], cap=resource.partCapacity, sec=resource.secondsPerPart;
  assert.ok(cap*sec<=mins*60+1e-7);
  assert.ok((cap+1)*sec>mins*60-1e-7);
  checked++;
}
console.log('PASS exact screenshot arithmetic, grouped machine, unit conversion, ties, incomplete/invalid entry, zero-lot and '+checked+' capacity boundary cases.');
