import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,yearLimit} from '../campaign.js'
import {prepare,closeShift,operatingPlan} from '../fiscal.js'
import {enableCareer,pauseCareer,projectAllowed,actionAllowed,promotionStatus,answerInterview,careerMetrics,transferKit,transferOrder,eligibleOrders,submitCapital,reviewCapital,reconcileBoard,capitalPool,annualAppraisal,setObjective,saveTargets,syncAuthority,careerPanel} from '../executive.js'
let c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),a=c.mills[0],b=c.mills[1]
const original=eligibleOrders(a)[0],qty=original.qty,remaining=original.due-a.mill.day
assert.ok(transferOrder(c,0,original.id));assert.ok(!a.mill.orders.some(o=>o.id===original.id));assert.ok(b.mill.orders.some(o=>o.id===900000000&&o.qty===qty&&o.due-b.mill.day===remaining));assert.equal(c.transfers.length,1)
const total=a.mill.kits+b.mill.kits;assert.ok(transferKit(c,0));assert.equal(a.mill.kits+b.mill.kits,total)
assert.ok(enableCareer(c));assert.equal(projectAllowed(a,2),false);assert.equal(actionAllowed(c,1),false);assert.equal(transferKit(c,0),false);assert.equal(transferOrder(c,0,eligibleOrders(a)[0].id),false)
a.project=2;assert.equal(operatingPlan(a).project,-1);a.project=0
assert.ok(submitCapital(c,0,1,15000));assert.ok(submitCapital(c,1,0,12000));assert.match(reviewCapital(c,'CAP-0001'),/approval/);assert.equal(a.project,2);assert.equal(operatingPlan(a).project,1);assert.equal(capitalPool(c).available,12000);assert.match(reviewCapital(c,'CAP-0002'),/Deferred/);assert.equal(b.project,0)
assert.ok(setObjective(c,'oee'));assert.equal(setObjective(c,'oee'),false);assert.equal(saveTargets(c,{oee:80,reject:3,safety:0,cash:0,penaltyFree:90}),false)
const close=()=>{c=advanceCampaign(c,c.mills.map(g=>prepare(g,()=>.99)),closeShift,()=>.99);reconcileBoard(c);a=c.mills[0];b=c.mills[1]}
close();assert.equal(c.executive.requests[0].status,'Installed');assert.ok(a.mill.installed.includes(1));assert.equal(a.history[0].investment,18000);assert.equal(a.capitalAuthorization,undefined);close()
const m=careerMetrics(c);assert.equal(m.paired,2);assert.ok(m.score>=35);assert.equal(promotionStatus(c).eligible,true);assert.equal(answerInterview(c,0),false);assert.equal(promotionStatus(c).eligible,false);close();c.active=1;assert.equal(answerInterview(c,1),true);assert.equal(c.profile.awards[0].plant,1);assert.equal(c.profile.level,1);assert.equal(actionAllowed(c,1000),true);assert.equal(actionAllowed(c,1001),false)
assert.equal(annualAppraisal(c,1),false);c.profile.level=6;syncAuthority(c);assert.equal(transferKit(c,1),true);assert.equal(saveTargets(c,{oee:82,reject:2.5,safety:0,cash:100000,penaltyFree:96}),true);assert.equal(c.executive.targets.oee,.82)
while(c.index<yearLimit(c.start,1))close();assert.equal(annualAppraisal(c,1),true);assert.equal(annualAppraisal(c,1),false);assert.equal(c.executive.appraisals[0].count,1464)
assert.ok(careerPanel(c,0,false).includes('General Manager'));assert.equal(pauseCareer(c),true);assert.equal(enableCareer(c),true);assert.equal(c.profile.level,6);assert.equal(c.executive.appraisals.length,1)
console.log('PASS: whole-order and kit transfers, role authority, corporate allocation, real capex, interview gating and promotion, objectives, targets, annual appraisal')
