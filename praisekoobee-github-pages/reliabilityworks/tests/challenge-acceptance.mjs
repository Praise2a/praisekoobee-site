import assert from 'node:assert/strict'
import {create,step,fault,request,log,health,kpi} from '../engine.mjs'
import {enterpriseKPIs} from '../enterprise.mjs'
import {challengeSpecs,configureChallenge,scorecard,challengeProgress} from '../management.mjs'
const tools={fault,request,log,health}
let runs=0
for(const def of challengeSpecs)for(let difficulty=0;difficulty<3;difficulty++){
 const s=create('2026-01-05',247+difficulty),t=create('2026-01-05',247+difficulty)
 assert.equal(configureChallenge(s,def.id,difficulty,tools),'');assert.equal(configureChallenge(t,def.id,difficulty,tools),'')
 assert.deepEqual(s,t)
 const c=s.management.challenge
 assert(c.deadline>0&&s.budget>0&&c.affected.every(i=>i>=0&&i<s.assets.length))
 let init=challengeProgress(s,scorecard(s,kpi(s),enterpriseKPIs(s)))
 assert(init.tests.length>=3&&Number.isFinite(init.score)&&init.score>=0&&init.score<=100)
 for(let i=0;i<Math.min(12,c.deadline);i++)step(s)
 const live=challengeProgress(s,scorecard(s,kpi(s),enterpriseKPIs(s)))
 assert(Number.isFinite(live.score))
 // Explicit deadline adjudication with a budget breach must terminate and never pass.
 if(c.status==='Active'){s.cost[0]+=s.budget+1;const done=challengeProgress(s,scorecard(s,kpi(s),enterpriseKPIs(s)));assert.equal(done.status,'Not met');assert.equal(challengeProgress(s,scorecard(s,kpi(s),enterpriseKPIs(s))).status,'Not met')}
 runs++
}
console.log('PASS: all '+runs+' challenge x difficulty configurations deterministic, advance actual engine 12 hours, valid scoring and budget-failure terminal adjudication.')
