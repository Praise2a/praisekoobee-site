const assert=require('node:assert/strict'), OF=require('../of/of-engine');
let n=0;
for(const batch of [1,2,4,8,24])for(const lot of [0,1,2,4,8])for(const time of [6,10,15])for(const changeover of [0,10,30,60])for(const defectAt of [0,4,8,14])for(const slow of [false,true]){
  const l=OF.createLine({batch,lot,time,changeover,defectAt,slow});
  while(!l.done) l.step();
  const s=l.stats(), parts=l.shipped.map(i=>l.parts[i]);
  assert.equal(s.shipped,24); assert.equal(s.wip,0);
  assert.equal(l.parts.length,24+s.scrap);
  assert.equal(new Set(l.shipped).size,24);
  assert.equal(s.end,Math.max(...parts.map(p=>p.tShip)));
  assert.equal(s.first,Math.min(...parts.map(p=>p.tShip)));
  assert.equal(l.hist.ship[s.end],24); assert.equal(l.hist.wip[s.end],0);
  assert.equal(l.hist.ship.length,s.end+1);
  for(const p of parts) { assert(!p.bad); assert(p.tShip>p.tStart); }
  const counts=a=>a.reduce((r,v)=>(r[v]=(r[v]||0)+1,r),{});
  assert.deepEqual(counts(parts.map(p=>p.v)),counts(OF.sequence(batch)));
  for(let k=0;k<4;k++) assert.equal(l.work[k]+l.setup[k]+l.wait[k]+l.stopped[k],l.t);
  assert.equal(l.stopped[0],defectAt?90:0);
  assert(Math.abs(s.work+s.setup+s.wait+s.stopped-1)<1e-10);
  n++;
}
console.log(n+' configurations passed (shipment dates, conservation, product mix, and station-time totals)');
