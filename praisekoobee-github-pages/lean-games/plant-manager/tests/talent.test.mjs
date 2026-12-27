import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,yearLimit} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {setWorkforceEnabled,recordAbsence,assignRelief,bookRelief,workforcePlan,crewRoster} from '../workforce.js'
import {scheduleTraining,cancelTraining,skillsFor,employeeEvidence,setEmployeeObjective,objectiveEvidence,reviewEmployee,leadershipDecision,capitalComparison,competitiveReview,talentCSV,tuition} from '../talent.js'
import {enableCareer,submitCapital,reconcileBoard} from '../executive.js'
import {corporateStatement} from '../corporate-finance.js'
const fresh=()=>createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99
let c=fresh(),g=c.mills[0],id='N-D-14',target='quality'
const close=()=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,stable)),closeShift,stable);reconcileBoard(c);g=c.mills[0]}
assert(setWorkforceEnabled(g,0,true));assert(!skillsFor(g,crewRoster(0,0)[13]).includes(target));assert(setEmployeeObjective(g,id,'cross'))
assert(scheduleTraining(c,0,id,target));assert(!scheduleTraining(c,0,id,target));assert.equal(workforcePlan(g).people.find(p=>p.id===id).status,'Training')
assert.equal(prepare(g,stable).log.at(-1).labor,9000+tuition)
assert(recordAbsence(g,'N-D-08','Vacation',2));assert(!assignRelief(g,id,target));assert(bookRelief(g,target))
assert.equal(workforcePlan(g).training.completed,false);assert.equal(workforcePlan(g).training.fee,0)
close();assert.equal(g.talent.training[0].status,'Deferred');assert(!g.talent.qualifications.length);close()
assert(scheduleTraining(c,0,id,target)); // scheduled, but quality mentor absent again
close();assert.equal(g.talent.training.at(-1).status,'Deferred');close()
assert(scheduleTraining(c,0,id,target));assert.equal(workforcePlan(g).training.fee,tuition);close();assert.equal(g.talent.training.at(-1).status,'Complete');assert.equal(g.history.at(-1).labor,9000+tuition);assert.equal(objectiveEvidence(g,g.talent.objectives[0]).met,true);assert(skillsFor(g,crewRoster(0,0)[13]).includes(target));close()
assert(recordAbsence(g,'N-D-08','Vacation',1));assert(assignRelief(g,id,target));assert.equal(workforcePlan(g).coverage.quality,1);assert.equal(workforcePlan(g).premium,0);close();assert.equal(employeeEvidence(g,id).cover,1)
assert(talentCSV(g).includes('Qualification'));assert(leadershipDecision(g,'N-N-14',1,0));assert(!leadershipDecision(g,'N-N-14',1,0))
console.log('PASS: actual qualified mentor, foregone cover, deferral, labor charge, verified skill, relief and objectives')
c=fresh();g=c.mills[0];for(const [i,m] of c.mills.entries())setWorkforceEnabled(m,i,true);enableCareer(c);assert(!scheduleTraining(c,0,id,target));c.profile.level=5
for(let i=0;i<6;i++)close()
assert(submitCapital(c,0,0,10000));assert(submitCapital(c,1,1,15000))
for(const m of c.mills)m.mill.event=0;const cases=capitalComparison(c);assert(cases.every(x=>x.base.shifts===6));assert(competitiveReview(c,cases[1].id).startsWith('Review eligible'));assert(competitiveReview(c,cases[0].id).includes('approval'));close()
assert(capitalComparison(c).some(x=>x.status==='Installed'))
for(let i=7;i<732;i++){if(i%30===2){const p=crewRoster(0,i)[13];scheduleTraining(c,0,p.id,'quality')}close()}
assert.equal(c.index,yearLimit(c.start,1));assert(reviewEmployee(g,id,1));assert(g.talent.reviews[0].evidence.observed>300);assert(!reviewEmployee(g,id,1));const fs=corporateStatement(c);assert(Math.abs(fs.cashDifference)<.005);assert(Math.abs(fs.closing.balanceDifference)<.005)
console.log('PASS: authority, competing capital evidence and actual installed cost, full-year individual appraisal, cash reconciliation')
