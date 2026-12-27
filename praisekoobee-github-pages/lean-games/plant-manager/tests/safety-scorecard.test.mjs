import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,setClock,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {enableSafetyManagement,reportObservation,investigateSafety,scheduleSafetyAction,completeSafetyTraining,verifySafetyAction,reviewSafetyEffectiveness,safetyCases,trainingModules} from '../safety-management.js'
import {safetyScorecard,setSafetyTargets,safetyScorecardCSV,postedSafetyMetrics} from '../safety-scorecard.js'
import {setWorkforceEnabled,crewRoster,recordAbsence,bookRelief} from '../workforce.js'
const stable=()=>.99,fresh=()=>createCampaign('2028-04',{legacy:[],plans:[],fiscal:[]},'fresh')
let c=fresh(),n=c.mills[0],s=c.mills[1]
const close=()=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,stable)),closeShift,stable);[n,s]=c.mills}
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} vs ${b}`)
assert.equal(safetyScorecard(c).corporate.ytd.rifr,null)
close();assert(enableSafetyManagement(n,0));assert(enableSafetyManagement(s,1))
assert(reportObservation(n,'traffic','potential-sif'));assert(reportObservation(n,'guard','recordable'));assert(reportObservation(n,'housekeeping','observation'));assert(!reportObservation(n,'traffic','potential-sif'));assert(!reportObservation(n,'accountability','invalid'))
assert(reportObservation(s,'accountability','sif'));assert(reportObservation(s,'housekeeping','near-miss'))
assert.equal(safetyScorecard(c).corporate.pending,4);assert.equal(safetyScorecard(c).corporate.ytd.recordable,0)
assert(setWorkforceEnabled(s,1,true));const absent=crewRoster(1,c.index).find(x=>x.role==='production');assert(recordAbsence(s,absent.id,'Sick leave'));assert(bookRelief(s,'production'))
assert(prepare(s,stable).log.at(-1).hse.siteHold)
close();let d=safetyScorecard(c)
assert.equal(d.corporate.pending,0);assert.equal(d.sites[0].ytd.hours,13*12);assert.equal(d.sites[1].ytd.hours,15*12)
assert.equal(d.corporate.ytd.recordable,2);assert.equal(d.corporate.ytd.sif,1);assert.equal(d.corporate.ytd.nearMiss,2);assert.equal(d.corporate.ytd.potentialSif,1);assert.equal(d.corporate.ytd.excluded,2);near(d.corporate.ytd.rifr,2*200000/(28*12));near(d.corporate.ytd.nearMissTarget,4/60)
assert.equal(d.corporate.ytd.actionTotal,5);assert.equal(d.corporate.ytd.actionRate,0);assert.equal(d.corporate.ytd.actionOutstanding,5);assert.equal(d.corporate.ytd.actionOverdue,0);assert.equal(n.history[1].hse.scorecard.incidents.length,2);assert.equal(s.history[1].hse.scorecard.incidents.length,2)
assert(setSafetyTargets(c,.75,4));assert(!setSafetyTargets(c,-1,4));assert(!setSafetyTargets(c,1,2.5));assert.equal(safetyScorecard(c).targets.rifr,.75)
const a=n.hse.cases.find(x=>x.type==='guard'),b=s.hse.cases.find(x=>x.type==='accountability')
assert(investigateSafety(n,a.id,1));assert(scheduleSafetyAction(c,0,a.id));assert(investigateSafety(s,b.id,2));assert(scheduleSafetyAction(c,1,b.id));assert.equal(safetyScorecard(c).corporate.ytd.actionCompleted,0)
close();d=safetyScorecard(c);assert.equal(d.corporate.ytd.actionCompleted,2);assert.equal(d.corporate.ytd.actionRate,40);assert.equal(d.corporate.ytd.actionOutstanding,3);assert.equal(d.sites[0].ytd.actionRate,100/3);assert.equal(d.sites[1].ytd.actionRate,50);assert.equal(d.corporate.ytd.recordable,2);assert.equal(d.corporate.ytd.nearMiss,2)
assert(n.history[2].hse.scorecard.incidents.length===0);assert(safetyScorecardCSV(c).includes('"Combined company"'))
// Old HSE records lack outcome evidence and person-hours: never backfill.
delete n.history[1].hse.scorecard;d=safetyScorecard(c);assert.equal(d.sites[0].ytd.rifr,0);assert.equal(d.sites[0].ytd.excluded,2);assert.equal(d.corporate.ytd.recordable,1);assert.equal(d.corporate.ytd.actionCompleted,2);close();d=safetyScorecard(c);assert.equal(d.corporate.ytd.actionOverdue,1)
c=JSON.parse(JSON.stringify(c));assert.equal(safetyScorecard(c).targets.nearMiss,4)
setClock(c,{index:c.limit,elapsed:0});extendCampaign(c);[n,s]=c.mills;close();d=safetyScorecard(c);assert.equal(d.first,'2029-04');assert.equal(d.corporate.ytd.recordable,0);assert.equal(d.corporate.ytd.shifts,2);assert.equal(d.corporate.all.recordable,1);assert.equal(d.corporate.ytd.actionRate,null);assert.equal(d.corporate.all.actionCompleted,2)
const g={index:4,hse:{cases:[{id:'drill',reported:4,outcome:'sif',exercise:true},{id:'prior',reported:3,outcome:'sif'},{id:'obs',reported:4,outcome:'observation'}]}}
assert.equal(postedSafetyMetrics(g,{incident:4,response:'Standard',hours:12}).workedHours,144)
assert.equal(postedSafetyMetrics(g,{incident:4,response:'Relief',hours:12}).workedHours,156)
assert.equal(postedSafetyMetrics(g,{incident:0,hours:12}).incidents.length,0)
console.log('PASS: actual classified cases, exposure, corporate weighted RIFR, SIF subset, near miss/pSIF, pending, exclusion, targets, fiscal rollover and CSV')
// Long campaign with mixed incident outcomes, multiple real holds, and independent crews.
c=fresh();let seed=8721;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
let posted=0,recordables=0,sifs=0,misses=0,potential=0,hours=0,unique=new Set()
for(let i=0;i<732;i++){
 if(c.index===c.limit)extendCampaign(c)
 for(const [plant,m] of c.mills.entries()){
  if(i===5){enableSafetyManagement(m,plant);if(plant===1)setWorkforceEnabled(m,plant,true)}
  if(!m.hse)continue
  if(random()<.12){const type=safetyCases[Math.floor(random()*4)],outcome=['observation','near-miss','potential-sif','recordable','sif'][Math.floor(random()*5)];reportObservation(m,type.id,outcome)}
  for(const x of [...m.hse.cases]){
   const sp=safetyCases.find(v=>v.id===x.type)
   if(x.status==='Reported')investigateSafety(m,x.id,sp.correct)
   if(x.status==='Investigated')scheduleSafetyAction(c,plant,x.id)
   if(x.status==='Awaiting verification'){completeSafetyTraining(m,x.module,trainingModules.find(v=>v.id===x.module).correct);verifySafetyAction(m,x.id,1)}
   if(x.status==='Monitoring')reviewSafetyEffectiveness(m,x.id)
  }
 }
 c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random)
 for(const m of c.mills){const sc=m.history.at(-1).hse?.scorecard;if(!sc)continue;hours+=sc.workedHours;posted++;for(const x of sc.incidents){assert(!unique.has(x.id));unique.add(x.id);recordables+=['recordable','sif'].includes(x.outcome);sifs+=x.outcome==='sif';misses+=['near-miss','potential-sif'].includes(x.outcome);potential+=x.outcome==='potential-sif'}}
 if(i===250)c=JSON.parse(JSON.stringify(c))
}
d=safetyScorecard(c);assert.equal(d.corporate.all.shifts,posted);assert.equal(d.corporate.all.recordable,recordables);assert.equal(d.corporate.all.sif,sifs);assert.equal(d.corporate.all.nearMiss,misses);assert.equal(d.corporate.all.potentialSif,potential);near(d.corporate.all.hours,hours);near(d.corporate.all.rifr,200000*recordables/hours);assert(recordables>0&&sifs>0&&misses>0&&potential>0);const allCases=c.mills.flatMap(m=>m.hse.cases);assert.equal(d.corporate.all.actionTotal,allCases.length);assert.equal(d.corporate.all.actionCompleted,allCases.filter(x=>Number.isInteger(x.completed)&&Number.isFinite(x.actualFee)).length);assert.equal(d.corporate.all.actionOutstanding,d.corporate.all.actionTotal-d.corporate.all.actionCompleted);assert(d.corporate.all.actionCompleted>0);assert(d.corporate.all.actionRate>0&&d.corporate.all.actionRate<=100)
console.log('PASS: 732 paired shifts:',recordables,'recordables,',sifs,'SIF,',misses,'near misses,',potential,'pSIF,',hours,'person-hours, no duplicate incidents')

const historical=fresh();setClock(historical,{index:70,elapsed:0});enableSafetyManagement(historical.mills[0],0);historical.mills[0].hse.cases=[
{id:'old',reported:58,due:60,completed:61,actualFee:250},
{id:'new',reported:62,due:66,completed:65,actualFee:450},
{id:'late',reported:63,due:65}
];const ht=safetyScorecard(historical);assert.equal(ht.sites[0].months['2028-04'].actionRate,0);assert.equal(ht.sites[0].months['2028-05'].actionRate,50);assert.equal(ht.sites[0].months['2028-05'].actionOverdue,1);assert.equal(ht.sites[0].ytd.actionCompleted,2);near(ht.sites[0].ytd.actionRate,200/3);console.log('PASS: corrective completion by actual posted work, monthly historical cohort, overdue and corporate weighted percentage')
