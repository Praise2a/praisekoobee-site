const JD=require('./load')(['ls-core.js','tc-core.js','tc-sim.js']);const T=JD.toc;
function run(label,ids,mode,extra){let a=T.applyActions(T.factory(),ids);let c=a.cfg;c.release.mode=mode||'free';if(extra)Object.assign(c.release,extra);const r=T.simulate(c).res;const p=T.plan(c);
console.log(label.padEnd(22),mode.padEnd(5),'TH',r.throughput.toFixed(1),'WIP',r.wip.toFixed(1),'LT',r.leadDays.toFixed(2),'fill',r.onTimePct.toFixed(0),'net/d',Math.round(r.netDay),'| plan C:',p.stations[p.constraint].name.slice(0,5),'goodMax',p.goodMax.toFixed(1),'| ev',r.stations[r.evidenceConstraint].name.slice(0,5), 'util',r.stations.map(s=>s.busyShare.toFixed(0)).join('/'));}
run('baseline',[], 'free');
run('baseline dbr',[], 'dbr');
run('nonconstraint fixes',['n1','n2','n3','n4'],'free');
run('exploit',['x1','x2','x3','x4'],'free');
run('exploit+dbr',['x1','x2','x3','x4'],'dbr');
run('exploit+e2',['x1','x2','x3','x4','e2'],'dbr');
run('elev cell3',[ 'e1'],'dbr');
run('elev cell3+exploit',['x1','x2','x3','x4','e1'],'dbr');
run('...+press',['x1','x2','x3','x4','e1','e4'],'dbr');
run('robot',['x1','x2','x3','x4','e3'],'dbr');
