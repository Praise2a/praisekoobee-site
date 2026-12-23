const JD=require('./load')(['ls-core.js','tc-core.js','tc-sim.js']);const T=JD.toc;
const F=T.factory();
const pl=T.plan(F);console.log(pl.stations.map(s=>s.name.slice(0,6)+' cap '+s.cap.toFixed(1)+' rel '+s.relCap.toFixed(1)).join(' | '));console.log('constraint',pl.constraint,'goodMax',pl.goodMax.toFixed(1),'maxRel',pl.maxRelease.toFixed(1));
function show(label,cfg){const t0=Date.now();const r=T.simulate(cfg).res;console.log(label.padEnd(10),'TH',r.throughput.toFixed(1),'WIP',r.wip.toFixed(1),'LT d',r.leadDays.toFixed(2),'OTD',r.onTimePct.toFixed(0),'scrap/d',r.scrapPerDay.toFixed(1),'util',r.stations.map(s=>s.busyShare.toFixed(0)).join('/'),'little',r.littleCheck&&r.littleCheck.toFixed(3),(Date.now()-t0)+'ms');return r;}
show('free120',F);
let c=T.clone(F);c.release.mode='rate';c.release.rate=88;show('rate88',c);
c=T.clone(F);c.release.mode='dbr';show('dbr',c);
c=T.clone(F);c.release.mode='conwip';c.release.wipCap=25;show('conwip',c);
c=T.clone(F);c.release.mode='sdbr';show('sdbr',c);
