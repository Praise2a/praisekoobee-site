import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign,yearLimit} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {enableCareer,careerMetrics,promotionStatus,answerInterview,annualAppraisal,saveTargets,roleAuthority,projectAllowed,actionAllowed,setObjective,reconcileBoard} from '../executive.js'
import {corporateStatement,plantStatement} from '../corporate-finance.js'
import {roles} from '../career.js'
let c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh')
enableCareer(c)
setObjective(c,'oee');setObjective(c,'quality');setObjective(c,'safety')
const answers=[1,0,2,0,1,2,0],timeline=[]
const check=()=>{
 assert.ok(c.mills.every(m=>m.index===c.index&&m.rows.length===c.index&&m.history.length===c.index))
 for(const s of [...c.mills.map(m=>plantStatement(m)),corporateStatement(c)]){
  for(const n of [s.reconcile,s.closing.balanceDifference,s.operatingDifference,s.cashDifference])assert.ok(Math.abs(n)<.001,JSON.stringify([c.index,n]))
 }
}
while(c.index<yearLimit(c.start,2)){
 if(c.index===c.limit){assert.ok(annualAppraisal(c,c.years));check();extendCampaign(c)}
 c=advanceCampaign(c,c.mills.map(m=>prepare(m,()=>.99)),closeShift,()=>.99)
 reconcileBoard(c)
 const p=promotionStatus(c)
 if(p.eligible&&p.level<7){
  const role=p.level
  assert.ok(answerInterview(c,answers[role]))
  assert.equal(c.profile.level,role+1)
  assert.equal(c.mills[0].capitalAuthority,roleAuthority[role+1].cap)
  assert.equal(actionAllowed(c,roleAuthority[role+1].action+1),false)
  timeline.push([roles[role+1],c.index,careerMetrics(c).score])
  if(c.profile.level===6)assert.ok(saveTargets(c,{oee:80,reject:2.5,safety:0,cash:0,penaltyFree:95}))
 }
 if(c.index%60===0)check()
}
assert.ok(annualAppraisal(c,2));check()
assert.equal(c.profile.level,7)
assert.equal(c.profile.awards.length,7)
assert.equal(c.executive.appraisals.length,2)
assert.equal(c.executive.appraisals[0].count,1464)
assert.equal(c.executive.appraisals[1].count,1460)
assert.ok(c.profile.awards.every((a,i)=>a.level===i+1))
console.log('PASS all seven promotions in two-year playthrough:',JSON.stringify(timeline),'appraisals',c.executive.appraisals.map(a=>[a.year,a.score,a.count]),'plant and corporate reconciliations')
