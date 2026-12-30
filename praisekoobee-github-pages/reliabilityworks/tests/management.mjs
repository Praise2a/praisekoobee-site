import assert from 'node:assert/strict'
import {create,step,kpi,health,request,fault,log} from '../engine.mjs'
import {scorecard,ensureManagement,configureChallenge,challengeProgress,challengeSpecs,authorize,reviewApproval,commissionPlant,advancePortfolio,transferCapital,transferStock,careerRoles,interview,promotionRequirements,promote,setTargets} from '../management.mjs'
import {generateReport,reports} from '../reporting.mjs'
import {docx,xlsx,pptx,pdf,csv} from '../report-export.mjs'
import {validateCampaign} from '../management-ui.mjs'
let s=create();assert(validateCampaign(s));let m=ensureManagement(s);assert.equal(careerRoles.length,15)
let card=scorecard(s,kpi(s));assert.equal(card.categories.reduce((n,r)=>n+r.weight,0),100);assert.equal(card.objective.length,12);assert(card.provisional);assert(card.coverage<100)
s.orders.push({id:1,i:3,kind:'Repair',state:3,start:1,end:5,at:0,due:5,tech:0,part:0,cost:0})
card=scorecard(s,kpi(s));assert(card.serious>0);assert(card.score<60)
s=create();m=ensureManagement(s);m.mode='career';let a=authorize(s,'capital',4500,5);assert(!a.ok&&m.approvals.length===1);assert.equal(reviewApproval(s,1,true),'');assert(authorize(s,'capital',4500,5).ok);assert(!authorize(s,'capital',4500,5).ok)
assert.equal(setTargets(s,{safety:.90}),'Keep 100% safety compliance and zero overdue safety-critical work; enter valid ranges.')
for(const spec of challengeSpecs){let t=create();assert.equal(configureChallenge(t,spec.id,1,{fault,request,log,health}),'');let p=challengeProgress(t,scorecard(t,kpi(t)));assert(p.tests.length>=3);assert(p.total>=3);assert(Number.isFinite(p.score));assert(t.management.challenge.deadline>0)}
let t=create();configureChallenge(t,'breakdown',1,{fault,request,log,health});t.h=t.management.challenge.deadline;let p=challengeProgress(t,scorecard(t,kpi(t)));assert.equal(p.status,'Not met');assert.equal(challengeProgress(t,scorecard(t,kpi(t))).status,'Not met')
s=create();m=ensureManagement(s);assert.equal(commissionPlant(s,create,'Southline Steel'),'');advancePortfolio(s,step);assert.equal(m.portfolio[0].campaign.h,1)
const budgets=s.budget+m.portfolio[0].campaign.budget;assert.equal(transferCapital(s,0,1,10000),'');assert.equal(s.budget+m.portfolio[0].campaign.budget,budgets)
const units=s.stock[0]+m.portfolio[0].campaign.stock[0];assert.equal(transferStock(s,0,1,0,1),'');assert.equal(s.stock[0]+m.portfolio[0].campaign.stock[0],units)
for(let i=0;i<reports.length;i++){const r=generateReport(s,{kind:i,engine:kpi(s)});assert(r.title&&r.sections.length);assert(csv(r).length>50)}
let r=generateReport(s,{kind:23,engine:kpi(s)});for(const b of [docx(r),xlsx(r),pptx(r)])assert.equal(String.fromCharCode(...b.slice(0,2)),'PK');assert.equal(new TextDecoder().decode(pdf(r).slice(0,8)),'%PDF-1.4')
console.log('Management: 15 challenges, 15 roles, 12 objectives, approval, 24 reports, portfolio and native exports passed')
const {captureBaseline,baselineReplay}=await import('../management.mjs')
const {enterpriseKPIs,businessEvent}=await import('../enterprise.mjs')
const {startGuided,completeCheckpoint,checkpoints}=await import('../guided-shift.mjs')
const {inspect}=await import('../engine.mjs')
s=create();captureBaseline(s);for(let h=0;h<24;h++)step(s)
const comparison=await baselineReplay(s,step,enterpriseKPIs);assert.equal(comparison.duration,24);assert.equal(comparison.differences.good,0);assert.equal(comparison.differences.fail,0)
s=create();startGuided(s,{log});assert.equal(checkpoints.length,24);for(let h=0;h<24;h++)assert.equal(completeCheckpoint(s,'escalate',{fault,log,step,inspect,businessEvent}),'');assert.equal(s.management.guided.log.length,24);assert.equal(s.management.guided.status,'Finished');assert.equal(s.h,12)
console.log('Matched whole-campaign replay and all 24 guided checkpoints passed')
