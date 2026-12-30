import assert from 'node:assert/strict'
import {create,step} from '../engine.mjs'
import {initializeEnterprise,enterpriseKPIs} from '../enterprise.mjs'
import * as U from '../utilities.mjs'
const s=create('2026-01-05',247),e=initializeEnterprise(s);e.eventEnabled=false
const u=U.ensureUtilities(s);assert.equal(u.systems.length,9)
assert.equal(U.utilityBlocks(s,1).length,0)
assert.equal(U.faultUtility(s,0),true);assert.deepEqual(U.utilityBlocks(s,1),[]);assert.deepEqual(U.utilityBlocks(s,4),[0])
assert.equal(u.jobs.at(-1).status,'Requested')
const j=u.jobs[0],before=s.down
step(s);assert.equal(s.run,3);assert.equal(s.down-before,7)
assert.equal(u.affectedLineHours,7);assert.equal(u.backup.hours,23)
assert.ok(U.startUtility(s,j.id));assert.ok(U.authorizeUtility(s,j.id,false,true,true))
assert.equal(U.authorizeUtility(s,j.id,true,true,true),'');assert.equal(U.startUtility(s,j.id),'')
assert.equal(s.cost[0],U.utilitySpecs[0].repairCost)
for(let i=0;i<j.duration;i++)step(s)
assert.equal(j.status,'Awaiting verification');assert.ok(U.verifyUtility(s,j.id,true,true,false));assert.equal(U.utilityLineOpen(s,4),false)
assert.equal(U.verifyUtility(s,j.id,true,true,true),'');assert.equal(U.utilityLineOpen(s,4),true)
assert.equal(U.refuelBackup(s),'');assert.equal(u.backup.hours,24);assert.ok(s.cost[5]>0)
assert.equal(U.requestUtility(s,1),'');const pm=u.jobs.at(-1);assert.equal(U.authorizeUtility(s,pm.id,true,true,true),'');assert.equal(U.startUtility(s,pm.id),'');assert.equal(U.utilityLineOpen(s,10),true);assert.equal(U.utilityLineOpen(s,1),false);
for(let i=0;i<pm.duration;i++)step(s)
assert.equal(U.verifyUtility(s,pm.id,true,true,true),'')
const k=enterpriseKPIs(s);assert.ok(k.utilityLostLineHours>0&&k.unplannedDowntime>=k.utilityLostLineHours-k.utilityPlannedLineHours)
assert.equal(s.run+s.down,s.h*10)
const backup=JSON.parse(JSON.stringify(s));assert.equal(U.ensureUtilities(backup).jobs.length,u.jobs.length)
console.log('9 utility systems, selective line stops, standby, PM/corrective authorization, costs, time, metrics and save passed.')
