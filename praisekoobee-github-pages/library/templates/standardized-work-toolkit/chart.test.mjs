import assert from 'node:assert/strict';
import {chartModel, normalizeCoordinate, connector, sheet} from './chart.mjs';
const row=(id,name,x,y,wip=0,kp=[])=>({id,name,machine:'Machine '+id,x,y,wip,keypoints:kp,walk:0});
const s={meta:{process:'Assembly',shiftMinutes:460,demand:600,wip:5},rows:[
  {...row('a','Fit bearing',0,20,2,[{type:'safety',text:'Keep clear',reason:'Pinch point'}]),walk:3},
  {...row('b','Press shaft',50,20,1,[{type:'Quality',text:'Verify insertion depth',reason:'Fit'},{type:'Quality',text:'',reason:''}]),walk:2},
  {...row('c','Inspect',100,80,2,[{type:'Technique',text:'Use both hands',reason:'Control'}]),walk:4},
]};
const model=chartModel(s);
assert.equal(model.stations.length,3);
assert.equal(model.takt,46);
assert.equal(model.positionedWip,5);
assert.equal(model.targetWip,5);
assert.equal(model.safetyCount,1);
assert.equal(model.qualityCount,1);
assert.equal(model.walkingTime,9);
assert.deepEqual(model.edges.map(e=>[e.from.id,e.to.id,e.returning]),[['a','b',false],['b','c',false],['c','a',true]]);
assert.equal(model.warnings.length,0);
assert.match(connector(model.edges[0]).d,/^M.* L /);
assert.match(connector(model.edges[2]).d,/^M.* Q /);
assert.ok(connector(model.edges[0]).start[0]>90 && connector(model.edges[0]).end[0]<470);
assert.equal(connector({from:{x:20,y:20},to:{x:20,y:20},returning:false}),null);
assert.equal(normalizeCoordinate(-30),0);
assert.equal(normalizeCoordinate(122),100);
assert.equal(normalizeCoordinate(''),50);
assert.equal(normalizeCoordinate(null,25),25);
assert.equal(normalizeCoordinate('42.18'),42.2);
let m=chartModel({meta:{wip:2,demand:0,shiftMinutes:460},rows:[row('x','A',0,0,1),row('y','B',0,0,1)]});
assert.equal(m.takt,null);
assert.ok(m.warnings.some(w=>w.includes('overlap')));
m=chartModel({meta:{wip:3},rows:[row('x','A',50,50,1)]});
assert.ok(m.warnings.some(w=>w.includes('differs')));
assert.equal(m.edges.length,0);
assert.equal(chartModel({meta:{},rows:[]}).stations.length,0);
// A missing layout still gets usable, deterministic positions; negative WIP is rejected.
m=chartModel({meta:{},rows:[row('1','A',undefined,undefined,-2),row('2','B',undefined,undefined,1)]});
assert.notEqual(m.stations[0].x,m.stations[1].x);
assert.equal(m.positionedWip,1);
const exported=sheet(s);
assert.deepEqual(exported[7], [1,'Fit bearing','Machine a',0,20,2,1,0,3,2]);
assert.equal(exported[9][9],'Return to 1');
assert.equal(exported.at(-1)[5],5);
// Chart model is non-mutating.
const original=JSON.stringify(s);chartModel(s);sheet(s);assert.equal(JSON.stringify(s),original);
console.log('Standardized Work Chart: sequence, closing route, coordinates, WIP, checks, exports validated.');
