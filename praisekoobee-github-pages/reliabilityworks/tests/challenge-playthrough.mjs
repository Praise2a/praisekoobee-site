import assert from 'node:assert/strict'
import {create,step,fault,request,log,health,kpi,action,buy,inspect} from '../engine.mjs'
import {enterpriseKPIs} from '../enterprise.mjs'
import {challengeSpecs,configureChallenge,scorecard,challengeProgress,careerRoles,ensureManagement,authorize,reviewApproval,interview,promote,promotionRequirements,commissionPlant,transferCapital} from '../management.mjs'
import {approvePermit,handback,permitChecklist} from '../risk-system.mjs'
import {configureStrategy} from '../asset-core.mjs'
import {requisition,decide,release} from '../purchasing.mjs'
import {recordConditionSurvey} from '../diagnostics.mjs'
import {recruit} from '../crew.mjs'
const deps={fault,request,log,health},evidence='Simulated trainer review, verified task and handback.',snap=s=>challengeProgress(s,scorecard(s,kpi(s),enterpriseKPIs(s)))
const advance=s=>{step(s);snap(s)};const tick=(s,n)=>{for(let k=0;k<n;k++)advance(s)}
function executeJob(s,i,{overhaul=false}={}){
 let o=s.orders.find(o=>o.i===i&&o.state<5)||request(s,i)
 if(!o)return false
 if(overhaul)o.serviceType='overhaul'
 // Select an available, eligible technician through the actual planner.
 for(let n=0;n<48&&o.state===0;n++){
  for(let t=0;t<s.staff.length&&o.state===0;t++)action(s,o,t,s.h)
  if(o.state===0)advance(s)
 }
 if(o.state!==1)return false
 if(o.safetyHazards?.length){const [type,...extraTypes]=o.safetyHazards;assert.equal(approvePermit(s,{wo:o.id,type,extraTypes,owner:o.tech,jsa:evidence,hazards:evidence,checks:Array(permitChecklist(type).length+extraTypes.length).fill(true)}),'')}
 if(action(s,o,o.tech,s.h,true))return false
 for(let n=0;n<48&&o.state===2;n++){if(action(s,o))advance(s)}
 if(o.state!==3)return false
 while(o.state===3)advance(s)
 if(o.safetyHazards?.length){const p=s.rwRisk.permits.findLast(p=>p.wo===o.id);assert.equal(handback(s,p.id,Array(4).fill(true),evidence),'')}
 if(o.documented)o.completionReport=evidence
 const verified=action(s,o,o.tech,s.h,true)==='';snap(s);return verified
}
const results=[]
for(const spec of challengeSpecs){
 const s=create('2026-01-05',247)
 assert.equal(configureChallenge(s,spec.id,0,deps),'');const c=s.management.challenge
 const initial=snap(s)
 assert.notEqual(initial.status,'Passed')
 switch(spec.id){
 case 'breakdown':case 'pm':case 'safety':case 'bottleneck':case 'turnaround':
  for(const i of c.affected)executeJob(s,i)
  if(spec.id==='bottleneck')tick(s,96)
  if(spec.id==='turnaround'){s.auto=true;tick(s,168)}
  break
 case 'spare':{const o=s.orders.find(o=>o.i===c.asset);buy(s,o.part,6,true);tick(s,25);executeJob(s,c.asset);break}
 case 'supplier':assert.equal(requisition(s,0,10,2),'');assert.equal(decide(s,s.requests.at(-1),true),'');while(s.deliveries.at(-1).arrived==null&&s.h<160)step(s);assert.equal(release(s,s.deliveries.at(-1)),'');break
 case 'aging':for(const i of c.affected.slice(0,5))executeJob(s,i,{overhaul:true});break
 case 'understaffed':assert.equal(recruit(s,0,3,0,0),'');assert.equal(recruit(s,1,3,1,0),'');assert.equal(recruit(s,2,3,2,0),'');break
 case 'predictive':assert.equal(configureStrategy(s,s.assets[c.asset],{policy:1,interval:96,basis:0,threshold:35,lead:24,service:'replace'}),'');executeJob(s,c.asset);inspect(s,s.assets[c.asset]);recordConditionSurvey(s,s.assets[c.asset]);break
 case 'vibration':inspect(s,s.assets[c.asset]);recordConditionSurvey(s,s.assets[c.asset]);executeJob(s,c.asset);break
 case 'recurring':executeJob(s,c.asset);break
 case 'budget':case 'annual':s.auto=true;for(let h=0;h<c.deadline;h++)step(s);break
 case 'shutdown':tick(s,72);break
 }
 const end=snap(s)
 assert(end.tests.every(t=>t.actual===null||typeof t.actual!=='number'||Number.isFinite(t.actual)))
 if(end.status==='Passed')assert(end.tests.every(t=>t.met))
 results.push({challenge:spec.id,h:s.h,status:end.status,met:end.met,total:end.total,verifiedJobs:s.orders.filter(o=>o.state===5&&!o.cancelled).length,unmet:end.tests.filter(x=>!x.met).map(t=>t.name)})
}
console.table(results.map(({unmet,...r})=>r));console.log(JSON.stringify(results,null,2))
// Exercise every role's actual interview and authorization functions using explicit
// controlled progression fixtures, not a fabricated claim of 15 earned promotions.
for(let rank=0;rank<15;rank++){
 const s=create(),m=ensureManagement(s);m.mode='career';m.rank=rank;const role=careerRoles[rank]
 assert(authorize(s,'within',role.limit,rank).ok)
 assert.equal(authorize(s,'above',role.limit+1,rank).ok,false)
 if(rank<14){const next=careerRoles[rank+1];assert(!interview(s,(next.correct+1)%3));assert(interview(s,next.correct));assert(promotionRequirements(s,scorecard(s,kpi(s),enterpriseKPIs(s))).some(r=>!r.met));assert.match(promote(s,scorecard(s,kpi(s),enterpriseKPIs(s))),/requirement/)}
 else assert.match(promote(s,scorecard(s,kpi(s),enterpriseKPIs(s))),/director/)
}
const s=create(),m=ensureManagement(s);assert.equal(commissionPlant(s,create,'Southline'),'');m.mode='career';m.rank=0;assert.match(transferCapital(s,0,1,1000),/authority|authorization/);m.rank=13;assert.equal(transferCapital(s,0,1,1000),'')
console.log('PASS actual 15 challenge interventions and all 15 role authority/interview boundaries; outcomes are measured, not all passed.')
