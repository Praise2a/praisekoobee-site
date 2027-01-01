/* Exact-ref supplemental checks for three labs not covered by an existing standalone numerical suite.
   Run against committed blobs only, with no user browser state. */
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..');
const ref=process.argv[2]||'b8490657298b0174f9fd9cfd6817f9141a334520';
const blob=lab=>execFileSync('git',['show',ref+':praisekoobee-github-pages/lean-games/'+lab+'/engine.js'],{cwd:root,encoding:'utf8'});
const near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),String(a)+' versus '+String(b));
const tests=[];
const mc=vm.createContext({});
vm.runInContext(blob('monte-carlo-lab')+'\nglobalThis.api={simulator,summary,analyze,missions,sample,ranks,corr};',mc);
const cases=[
 {x:[2,100,3,40],expect:540,shock:2140}, // 5 hours × 100 + 40; +16 hours for specialist outage
 {x:[4,30,100,20],expect:400,shock:4600}, // 20 uncovered tonnes; 230 after extra seven days
 {x:[100,2,20,1000],expect:664,shock:1328}, // two affected tonnes; weighted rework and claim
 {x:[1000,100,50,70],expect:5000,shock:8750}, // 100 MWh at spot price
 {x:[5,8,4,1000],expect:182000,shock:185000}, // 12 days versus 10, then +3
 {x:[100000,100,100,1000],expect:100000-9000*(1/1.1+1/1.1**2+1/1.1**3+1/1.1**4+1/1.1**5),shock:100000-9000*(1/1.1+1/1.1**2+1/1.1**3+1/1.1**4+1/1.1**5)+5000/1.1}
];
for(let id=0;id<cases.length;id++){
 for(const event of [0,1]){
  const {x,expect,shock}=cases[id],cfg={id,seed:123,rho:0,params:x.map(v=>[2,v,v,v]),chance:100*event,fee:50,effect:0,limit:999999};
  const a=mc.api.simulator(cfg),b=mc.api.simulator(cfg);for(let k=0;k<24;k++){a.next();b.next();}
  assert.equal(JSON.stringify(a.rows),JSON.stringify(b.rows));
  for(const r of a.rows){near(r[5],event?shock:expect);near(r[6],r[5]+50);near(r[7],-50);}
  tests.push('Monte Carlo mission '+id+' binary event '+event+' / 24 exact paired fixed-input trials');
 }
}
const s=mc.api.summary([1,2,3,4,5],3);near(s.m,3);near(s.sd,Math.sqrt(2.5));near(s.p,.4);near(s.q[1],3);near(s.q[3],4.8);near(s.tail,5);assert.ok(s.lo<=s.p&&s.hi>=s.p);
tests.push('Monte Carlo independent sample mean/SD, tail, exceedance, percentile and interval boundary');
const rc=vm.createContext({module:{exports:{}}});vm.runInContext(blob('reliability-lab'),rc);const rel=rc.module.exports;
const weib=rel.distribution(0,Math.log(100),.5);near(weib.S(100),1/Math.E);near(weib.S(200),Math.exp(-4));near(weib.q(1-1/Math.E),100);
const expo=rel.distribution(1,Math.log(100),1);near(expo.S(100),Math.exp(-1));near(expo.q(.5),Math.log(2)*100);
const ln=rel.distribution(2,Math.log(100),.4);near(ln.S(100),.5);near(ln.q(.5),100);
const m=rel.fit([[100,100,1],[200,200,1],[300,null,1]],1);near(m.parameters[0],600/2,1e-3);
const km=rel.km([[1,1,2],[1,null,1],[2,2,1],[3,null,1]]);assert.equal(km[0].n,5);near(km[0].s,3/5);assert.equal(km[1].n,2);near(km[1].s,3/10);near(km[2].s,3/10);
assert.equal(rel.demonstrate(.9,0,1),Math.ceil(Math.log(.05)/Math.log(.9)));
tests.push('Reliability Weibull and exponential survival/quantiles, lognormal median, censored exposure MLE, tied failures Kaplan–Meier, exact zero-failure sample size');
const rca=vm.createContext({});vm.runInContext(blob('rca-lab')+'\nglobalThis.api={cases,stages,methods,forms,fresh};',rca);
const a=rca.api;assert.equal(a.stages.length,8);assert.equal(a.methods.join(','),'8D,A3');assert.equal(a.forms['8D'].length,9);assert.equal(a.forms.A3.length,8);assert.ok(a.forms.CAPA.some(x=>x.includes('Effectiveness')));assert.ok(a.forms['Control plan'].some(x=>x.includes('Restart authority')));assert.ok(a.forms.Benefits[0].some(x=>x.includes('Finance reviewer')));
assert.equal(new Set(a.cases.map(c=>c.id)).size,a.cases.length);
for(const c of a.cases){const st=a.fresh(c);for(const f of ['hold','proven','fixed','verified','closed'])assert.equal(st[f],false);assert.equal(st.meta['Document number'],c.id);assert.equal(st.meta['Process / product'],c.name);assert.equal(st.spent,0);assert.equal(st.runs.length,0);}
tests.push('RCA method/8D and A3 schema, CAPA effectiveness, control-plan restart authority, Finance reviewer, distinct case IDs and clean evidence state');
console.log(JSON.stringify({ref,cases:tests,checks:tests.length,status:'PASS'},null,2));
