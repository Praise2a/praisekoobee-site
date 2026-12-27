import assert from 'node:assert/strict'
import {roles,awardIdentity,careerAward,promote,reportingManager} from '../career.js'
const expected=['Production Manager','Production Manager','Operations Manager','Operations Manager','Plant Manager','General Manager','Director of Operations','Chief Operating Officer']
for(let level=0;level<roles.length;level++){
 for(let plant of [0,1]){
  const a=careerAward(level,80,3,'2026-12-26',plant),i=awardIdentity(a)
  assert.equal(i.title,expected[level]);assert.equal(reportingManager(level),expected[level]);assert.ok(i.signer.length)
  assert.equal(i.site,level>=6?'Corporate Operations · North Mill & South Mill':plant===0?'North Mill':'South Mill')
  assert.deepEqual(awardIdentity(JSON.parse(JSON.stringify(a))),i)
 }
}
assert.match(awardIdentity({level:1}).site,/Plant Portfolio/)
const p={level:0,awards:[],moves:[]},r={shifts:3,score:80,steps:[[true],[true],[false]]};promote(p,r,1);assert.equal(p.awards[0].plant,1);assert.equal(p.awards[0].level,1)
console.log('PASS: all reporting managers, both mills, corporate roles, original award compatibility and persisted plant identity')
