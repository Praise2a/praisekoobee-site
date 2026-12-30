import assert from 'node:assert/strict'
import {create,step,request,action} from '../engine.mjs?v=rw3'
import * as E from '../enterprise.mjs?v=rw3'
import * as P from '../production-plan.mjs?v=rw3'
import * as F from '../modeled-finance.mjs?v=rw3'
import * as G from '../governance-operations.mjs?v=rw3'
import * as U from '../utilities.mjs?v=rw3'
import {reviewSupplier} from '../purchasing.mjs?v=rw3'
const s=create('2026-01-05',247),e=E.initializeEnterprise(s);e.eventEnabled=false
assert.equal(P.setProductionRules(s,true,2,2),'')
assert.equal(E.createCustomerOrder(s,{customer:'Precision order',product:2,tonnes:4,due:20,price:1000,penalty:80}),'')
const o=e.orders.at(-1)
assert.equal(P.scheduleSlot(s,{line:1,order:o.id,start:0,end:10,target:4},E.calendarStatus),'')
assert.match(P.scheduleSlot(s,{line:1,order:o.id,start:1,end:6,target:1},E.calendarStatus),/overlap/)
assert.equal(P.scheduleSlot(s,{line:2,order:e.orders[0].id,start:0,end:1,target:100},E.calendarStatus),'Target exceeds finite booked capacity after setup, calendar and known maintenance.')
const b0=e.finished.slice()
step(s);step(s)
assert.equal(P.productionState(s).lines[0].setup,2)
assert.equal(s.good,0)
step(s);step(s);step(s);step(s);step(s)
assert.ok(e.finished[2]>b0[2])
assert.equal(e.finished[0],b0[0])
assert.equal(s.run+s.down,s.h*10)
assert.ok(E.enterpriseKPIs(s).plannedIdleDowntime>0)
assert.ok(o.reserved>0)
const qty=Math.min(2,P.availableToShip(s,o))
assert.equal(E.shipOrder(s,o.id,qty),'')
assert.ok(E.shipOrder(s,o.id,1),'Dispatch limit / demand should prevent extra shipment')
const a=F.syncAccounting(s),f=F.financialStatements(s)
assert.equal(f.trialBalance,0);assert.ok(Math.abs(f.balanceDifference)<1e-6);assert.ok(Math.abs(f.cashDifference)<1e-6)
assert.ok(f.revenue>0&&f.tradeReceivables>0);assert.ok(a.journal.some(x=>x.reference.startsWith('Customer invoice')))
const draft=P.proposeSchedule(s,48,E.calendarStatus);assert.ok(draft.created>0)
for(const slot of P.productionState(s).slots){
 for(const x of P.productionState(s).slots)if(x.id!==slot.id&&x.line===slot.line&&!slot.cancelled&&!x.cancelled&&slot.completed==null&&x.completed==null&&x.start<slot.end&&slot.start<x.end)assert.fail('Overlapping bookings')
}
const m=E.latestMeeting(s)
assert.ok(G.closeDepartmentMeeting(s,m.h,'Premature closure'))
for(const [i,row] of m.data.entries())assert.equal(G.reviewDepartment(s,m.h,row[0],i===0?'Escalate':'Reviewed',i===0?'Output exception':'Reviewed',0,s.h+24),'')
assert.equal(G.closeDepartmentMeeting(s,m.h,'Actions assigned'),'');assert.ok(s.tasks.some(t=>t.department==='Production'))
assert.equal(reviewSupplier(s,0,'Suspend','Evidence of delivery failure'),'');assert.equal(s.suspended[0],true)
assert.equal(reviewSupplier(s,0,'Reinstate','Supplier reviewed'),'')
const t=create('2026-01-05',211);E.initializeEnterprise(t).eventEnabled=false
assert.equal(G.assignSupportTask(t,0,'Scope / capacity review','WO 1',2),'')
assert.ok(G.assignSupportTask(t,0,'Scope / capacity review','WO 2',2))
step(t);step(t);assert.equal(G.verifySupportTask(t,1,'Capacity verified'),'')
assert.ok(F.syncAccounting(t).journal.some(x=>x.reference.includes('Support specialist assignment')))
const u=U.ensureUtilities(t);u.systems[0].kits=0
U.faultUtility(t,0);const j=u.jobs[0]
assert.equal(U.authorizeUtility(t,j.id,true,true,true),'')
assert.match(U.startUtility(t,j.id),/kit/)
assert.equal(U.orderUtilityKits(t,0,1,true),'')
for(let i=0;i<6;i++)step(t)
assert.equal(u.systems[0].kits,1);assert.equal(U.startUtility(t,j.id),'')
assert.equal(U.inspectUtility(t,0,'Simulated review'),'')
assert.ok(F.financialStatements(t).trialBalance===0)
const inject=F.financialStatements(t)
assert.ok(Math.abs(inject.balanceDifference)<1e-6&&Math.abs(inject.cashDifference)<1e-6)
console.log('Finite schedule, product routing, setup, reservation/dispatch cap, balanced accounts, departmental review, specialist duty, supplier decision, utility kit recovery all passed.')
