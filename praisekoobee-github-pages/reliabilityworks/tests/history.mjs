import assert from 'node:assert/strict'
import {create,inspect,step,log,request,fault,health,kpi} from '../engine.mjs'
import {allReadings,allEvents} from '../history.mjs'
import {openingBenchmark,enterpriseKPIs} from '../enterprise.mjs'
import {benchmarkBacklog,initializeYear,annualReview} from '../management.mjs'
const s=create(),a=s.assets[3],expected=[]
for(let h=0;h<460;h++){s.h=h;expected.push([...inspect(s,a)])}
assert.equal(a.readings.length,365);assert.equal(a.readingArchive.count,95)
assert.deepEqual(allReadings(a),expected);assert.deepEqual(allReadings(JSON.parse(JSON.stringify(a))),expected)
for(let i=0;i<850;i++){s.h=i;log(s,'Test event '+i)}
assert.equal(s.events.length,800);assert.equal(allEvents(s).length,851)
const t=create();assert.equal(openingBenchmark(t),'');assert.equal(benchmarkBacklog(t,{request,log}),'');assert.equal(t.orders.length,84)
const k=enterpriseKPIs(t);assert.equal(k.backlogHours,3360);assert.equal(k.backlogWeeks,8);assert.equal(k.stockValue,450000);assert(Math.abs(t.nominalRate*10*8760-150000)<1e-6)
const y=create();initializeYear(y,enterpriseKPIs);y.h=8760;y.enterprise.plannedHours=87600;y.enterprise.operationsHours=87600;y.enterprise.calendarHours=87600;y.run=80000;y.good=125000;y.total=130000
let review=annualReview(y,kpi,enterpriseKPIs);assert.equal(review.periodFrom,0);assert.equal(review.periodTo,8760);assert.equal(review.measuredHours,8760)
y.h=17520;y.enterprise.plannedHours=175200;y.enterprise.operationsHours=175200;y.enterprise.calendarHours=175200;y.run=160000;y.good=250000;y.total=260000
review=annualReview(y,kpi,enterpriseKPIs);assert.equal(review.periodFrom,8760);assert.equal(review.periodTo,17520);assert.equal(review.measuredHours,8760);assert.equal(review.objective.find(o=>o.label==='Good production to date').actual,125000)
console.log('Full reading round trip, event archive, exact opening benchmark and noncumulative annual appraisals passed')
