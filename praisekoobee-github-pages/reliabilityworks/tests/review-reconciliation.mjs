import assert from 'node:assert/strict'
import {create,kpi} from '../engine.mjs'
import {initializeYear,annualReview,yearPeriodCard,scorecard,legacyAnnualCorrection} from '../management.mjs'
import {enterpriseKPIs,syncFinance,annualFinance,renewBudget} from '../enterprise.mjs'
import {periodMaintenance} from '../maintenance-period.mjs'
import {generateReport} from '../reporting.mjs'
const s=create('2026-01-01',247);s.assets.forEach(a=>delete a.dueAt);s.budget=1500000;syncFinance(s);initializeYear(s,enterpriseKPIs)
function job(id,kind,start,end,crew,closed,due){return {id,i:id-1,kind,at:start,when:start,start,end,duration:end-start,tech:crew[0],helpers:crew.slice(1),startedCrew:crew,state:5,closed,clearance:start,due,part:0,cost:0}}
s.orders.push(job(1,'PM',10,14,[0,1,2,3],14,15),job(2,'Repair',20,24,[4],24,20))
s.pm=1;s.ontime=1;s.assets[9].dueAt=30;s.h=8759
s.cost[0]=100000;syncFinance(s)
let m=periodMaintenance(s)
assert.equal(m.pm,.5);assert.equal(m.plannedMaintenance,.8);assert.equal(m.emergencyMaintenance,.2)
let live=enterpriseKPIs(s)
assert.equal(kpi(s)[6],.5);assert.equal(live.pm,.5);assert.equal(live.plannedMaintenance,.8);assert.equal(live.emergencyMaintenance,.2)
let current=yearPeriodCard(s,kpi,enterpriseKPIs)
assert.equal(current.actual.pm,.5);assert.equal(current.actual.planned,.8);assert.equal(current.actual.emergency,.2)
assert.equal(current.actual.annualBudget,1500000);assert.equal(current.actual.expenditure,100000)
s.h=8760
let review=annualReview(s,kpi,enterpriseKPIs)
assert.equal(review.actual.pm,.5);assert.equal(review.actual.planned,.8);assert.equal(review.actual.emergency,.2)
assert.equal(review.periodMetrics.maintenance.pmTimely,1);assert.equal(review.periodMetrics.maintenance.pmDue,2)
assert.equal(review.periodMetrics.maintenance.plannedLabor,16);assert.equal(review.periodMetrics.maintenance.emergencyLabor,4)
assert.equal(review.periodMetrics.finance.actual,100000);assert.equal(review.periodMetrics.finance.budget,1500000)
assert.equal(annualReview(s,kpi,enterpriseKPIs),null)
assert.equal(renewBudget(s,900000),'')
s.h=8761;s.cost[0]+=1000000;syncFinance(s)
current=yearPeriodCard(s,kpi,enterpriseKPIs)
assert.equal(current.actual.annualBudget,900000);assert.equal(current.actual.expenditure,1000000)
assert.equal(current.periodMetrics.finance.variance,-100000)
assert(Math.abs(current.periodMetrics.finance.overrunPct-1/9)<1e-12)
assert.equal(current.objective.find(o=>o.label==='Maintenance expenditure').score,.9)
assert.equal(current.actual.pm,null) // previous-year miss must not be counted again
s.h=17520
review=annualReview(s,kpi,enterpriseKPIs)
assert.equal(review.actual.annualBudget,900000);assert.equal(review.actual.expenditure,1000000);assert.equal(review.objective.find(o=>o.label==='Maintenance expenditure').score,.9)
assert.equal(review.periodMetrics.finance.variance,-100000);assert(Math.abs(review.periodMetrics.finance.overrunPct-1/9)<1e-12)
assert.equal(annualFinance(s,2).actual,review.actual.expenditure)
let report=generateReport(s,{kind:5,from:8760,to:17520,engine:kpi(s),enterprise:enterpriseKPIs(s)})
let rows=report.sections.find(x=>x.title==='Management year budget reconciliation').rows[0]
assert.deepEqual(rows,['$900,000','$1,000,000','$-100,000','$100,000','11.11%'])
const r1=generateReport(s,{kind:5,from:0,to:8760,engine:kpi(s),enterprise:enterpriseKPIs(s)})
rows=r1.sections.find(x=>x.title==='Selected period maintenance reconciliation').rows
assert.deepEqual(rows[0],['PM compliance',1,2,'50.0%']);assert.deepEqual(rows[1],['Planned maintenance',16,20,'80.0%']);assert.deepEqual(rows[2],['Emergency maintenance',4,20,'20.0%'])
const old={reason:'Annual performance appraisal · year 1',periodFrom:0,periodTo:8760,objective:[{label:'Maintenance expenditure',actual:100000,target:1500000,score:1}]}
assert.equal(legacyAnnualCorrection(s,old).values['PM compliance'],.5)
const q=scorecard(s,kpi(s),{...enterpriseKPIs(s),pm:null,plannedMaintenance:null,emergencyMaintenance:null})
assert.equal(q.actual.pm,null);assert.equal(q.actual.planned,null);assert.equal(q.actual.emergency,null)
console.log('Codex correction fixtures: live dashboard, current-year scorecard, annual appraisal, prior-year carry, annual budget and selected period reports agree: PM 50%, planned 80%, emergency 20%, overrun $100,000 / 11.11%; no duplicate appraisal, no fallback from explicit null.')
