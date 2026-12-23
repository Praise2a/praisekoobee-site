const g=globalThis; g.window=undefined;
for (const f of ['ls-core','pk-calc','pk-model','pk-trace']) require(''+process.argv[2]+'/lean-sensei/pull-kanban-and-heijunka/ls/'+f+'.js');
const P=g.JD.pk; let n=0,bad=0;
for (const K of [1,3,6,10,14,20]) for (const C of [6,12,24]) for (const v of [0,0.2,0.4,0.8]) for (const L of [1,2,4,6]) for (const cap of [1,2,3]) for (const seed of [1,7,99]) {
  const o={K,C,v,L,cap,seed}; const c=P.compare(o); if(!c.ok) continue;
  for (const m of ['push','pull']) { const t=P.trace(o,m), r=c[m]; n++;
    const ok=t.result.wip.length===r.wip.length && t.result.wip.every((w,i)=>Math.abs(w-r.wip[i])<1e-9) && Math.abs(t.result.delivered-r.delivered)<1e-9 && Math.abs(t.result.short-r.short)<1e-9 && Math.abs(t.result.fill-r.fill)<1e-9 && (m==='push'||t.result.starved===r.starved);
    if(!ok){bad++; if(bad<4) console.log('bad',o,m)} } }
console.log('combos',n,'mismatch',bad); console.log(P.fewestCards(P.DEFAULTS,98), P.compare({}).pull.fill, P.compare({}).push.fill);
