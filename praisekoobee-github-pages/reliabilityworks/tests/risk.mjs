import assert from 'node:assert/strict'
import {create,request,action,step,health} from '../engine.mjs'
import {riskBook,defaults,classFor,riskValue,saveCriticality,rpn,priority,fmeaSave,rcmDecision,saveRCM,permitGate,approvePermit,handback,faultTree,pareto,recurringRate,shutdownScope,cpm,levelSchedule,newShutdown,advanceShutdown,resolveShutdown,shutdownMetrics,scheduleRisk} from '../risk-system.mjs'
const s=create(),a=s.assets[3],r=defaults(a)
assert.equal(riskValue(4,[1,5,2]),20)
assert.equal(classFor(1,[1,1,1,1,1,1,1,1,5]),'A')
assert.equal(classFor(1,[2,2,2,2,2,2,2,2,2]),'C')
assert.equal(saveCriticality(s,3,{...r,p:1,c:Array(9).fill(2),rp:1,rc:Array(9).fill(1),override:false,owner:0,deadline:24,budget:80,mitigation:'',verified:true}).includes('evidence'),true)
assert.equal(saveCriticality(s,3,{...r,p:1,c:Array(9).fill(2),rp:1,rc:Array(9).fill(1),override:false,owner:0,deadline:24,budget:80,mitigation:'confirmed test',verified:true}),'')
assert.equal(a.riskClass,'C')
assert.equal(riskBook(s).criticality[3].review.length,1)
assert.equal(rpn([10,5,2]),100);assert.equal(priority([10,1,1]),'High')
const f={part:0,function:'f',functional:'ff',mode:'m',effect:'e',cause:'c',prevent:'p',detect:'d',action:'a',x:[8,5,4],rx:[8,2,2],owner:0,deadline:24,budget:150,verified:false,evidence:''}
assert.equal(fmeaSave(s,3,f),'')
assert.equal(fmeaSave(s,3,{...f,id:1,verified:true}).includes('verified'),true)
assert.equal(fmeaSave(s,3,{...f,id:1,verified:true,evidence:'verified by reading'}),'')
assert.equal(riskBook(s).fmea.length,1)
assert.equal(rcmDecision({detectable:true,feasible:true,consequence:2,taskCost:20,frequency:12,failCost:1000,failProb:.5}).policy,1)
assert.equal(rcmDecision({detectable:false,ageRelated:false,feasible:false,consequence:1,taskCost:1,frequency:1,failCost:200,failProb:.9}).policy,null)
const q={function:'required',functional:'loss',cause:'wear',effect:'stop',consequences:'production',proactive:'monitor',fallback:'design review',consequence:2,detectable:true,ageRelated:false,feasible:true,restore:false,taskCost:20,frequency:12,failCost:1000,failProb:.5,interval:144}
assert.equal(saveRCM(s,3,q,true),'');assert.equal(a.policy,1);assert.equal(a.interval,144)
let o=request(s,3);o.state=1
assert.equal(permitGate(s,o),'')
riskBook(s).safetyStrict=true
assert.match(permitGate(s,o),/document/i)
assert.match(action(s,o,o.tech,o.when,true),/document/i)
assert.equal(approvePermit(s,{wo:o.id,type:1,owner:0,jsa:'reviewed',hazards:'reviewed',checks:Array(6).fill(true)}),'')
assert.equal(permitGate(s,o),'')
assert.equal(action(s,o,o.tech,o.when,true),'')
o.state=4
assert.match(permitGate(s,o),/handback/i)
assert.equal(handback(s,1,Array(4).fill(true),'tested'),'')
assert.equal(permitGate(s,o),'')
assert.equal(faultTree(.2,.3,'AND'),.06);assert.ok(Math.abs(faultTree(.2,.3,'OR')-.44)<1e-9)
assert.equal(recurringRate(10,1000),10)
const tasks=shutdownScope();assert.equal(tasks.length,85);const cp=cpm(tasks),plan=levelSchedule(tasks)
assert.ok(plan.finish>=cp.finish)
for(const t of plan.rows){for(const dep of t.deps)assert.ok(plan.rows.find(x=>x.id===dep).end<=t.start)}
assert.ok(plan.usage.every(x=>x.crew<=24&&x.contract<=35&&x.crane<=2))
const sh=newShutdown(s);assert.equal(sh.budget,350000);assert.equal(sh.window,72)
assert.match(advanceShutdown(sh),/readiness/i);sh.ready=true
for(let n=0;n<200&&!sh.finished;n++){assert.equal(advanceShutdown(sh,8),'');if(sh.pending)assert.equal(resolveShutdown(sh,'expedite'),'')}
assert.equal(sh.finished,true);const m=shutdownMetrics(sh);assert.equal(m.completed,85);assert.equal(m.ev,sh.plannedCost);assert.equal(m.ac,sh.plannedCost+sh.extra)
const risk=scheduleRisk(sh,30);assert.ok(risk.p90>=risk.p50);assert.ok(risk.onTime>=0&&risk.onTime<=1)
assert.doesNotThrow(()=>JSON.stringify(s))
console.log('Risk, FMEA, RCM, permit gate, fault tree, CPM/resource scheduling, EVM and PERT passed', {cpm:cp.finish,leveled:plan.finish,cost:sh.plannedCost,actual:sh.elapsed,risk})
