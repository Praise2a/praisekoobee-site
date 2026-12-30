import assert from 'node:assert/strict'
import {protocols,runProtocol} from '../protocols.mjs'
import {runCampaignExperiment,experimentRubric} from '../experiment-records.mjs'
import {create} from '../engine.mjs'
const s=create(),a=s.assets[3]
for(const p of protocols){
 const input={protocol:p.id,values:[p.baseline,p.a,p.b],horizon:8760,replications:16,seed:247}
 const {record,result}=runCampaignExperiment(s,a,input)
 assert.equal(result.audit.changed.length,1,p.name)
 assert.ok(result.audit.controlled.length>=15,p.name)
 assert.equal(result.audit.orders.length,16)
 assert.ok(new Set(result.audit.orders.map(o=>o.join(''))).size>=4,p.name)
 assert.ok(result.audit.orders.every(o=>[...o].sort().join('')==='012'),p.name)
 assert.ok(result.audit.financialReconciled&&result.audit.intervalsValid,p.name)
 assert.deepEqual(result,runProtocol(input))
 assert.deepEqual(result.rows[0].samples,runProtocol({...input,values:[p.baseline,p.baseline,p.baseline]}).rows[1].samples)
 assert.throws(()=>runCampaignExperiment(s,a,input,true,record.id),/seed/)
 assert.throws(()=>runCampaignExperiment(s,a,{...input,horizon:10000,seed:777},true,record.id),/design/)
 assert.equal(experimentRubric(record,'unconfirmed').score,90)
 const {result:confirmed}=runCampaignExperiment(s,a,{...input,seed:777},true,record.id)
 assert.notDeepEqual(confirmed.audit.orders,result.audit.orders)
 assert.notDeepEqual(confirmed.rows[0].samples,result.rows[0].samples,p.name)
 const expected=record.result.recommendation===record.confirmation.result.recommendation&&record.result.recommendation!==0&&record.result.rows[record.result.recommendation].high<0&&record.confirmation.result.rows[record.result.recommendation].high<0?'supported':'inconclusive'
 const score=experimentRubric(record,expected);assert.equal(score.score,100,p.name);assert.ok(score.correct)
 assert.equal(experimentRubric(record,'unconfirmed').score,90)
 assert.throws(()=>runCampaignExperiment(s,a,{...input,seed:888},true,record.id),/already recorded/)
 console.log('PASS',p.id+1,p.name,'randomized paired replication | one changed factor | costs reconciled | independent non-overwritten confirmation | interpretation scoring')
}
