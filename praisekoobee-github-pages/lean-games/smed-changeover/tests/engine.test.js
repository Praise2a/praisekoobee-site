const assert=require('node:assert/strict'), SD=require('../sd/sd-engine.js');
for(const sc of SD.SCEN){
 const base=SD.build([],sc);
 assert.equal(base.stopSec,SD.ELS.reduce((a,e)=>a+e.t*60,0));
 for(let mask=0;mask<1<<SD.INV.length;mask++){
  const sel=SD.INV.filter((_,i)=> mask & (1<<i)).map(x=>x.id);
  if(SD.check(sel,sc.budget)) continue;
  const b=SD.build(sel,sc), e=SD.econ(b,base,sc);
  assert.ok(b.extSec<=sc.window*60);
  assert.equal(b.segs.length,16);
  assert.equal(b.stopSec+b.extSec,b.segs.reduce((a,s)=>a+s.to-s.from,0));
  for(const x of SD.ELS.filter(x=>x.safe)){assert.equal(b.per[x.id].t,x.t*60);assert.equal(b.per[x.id].ext,false)}
  assert.equal(e.usdWeek,(base.stopSec-b.stopSec)/60*sc.per*sc.value);
  assert.equal(e.year,e.usdWeek*52-b.cost);
  assert.equal(SD.at(b,b.tEnd).stoppedFor,b.stopSec);
 }
 for(const goal of ['stop','year']) assert.equal(SD.check(SD.best(sc,goal).sel,sc.budget),'');
}
console.log('PASS all valid SMED combinations in four scenarios: time, safety, external window, economics and optimizers');
