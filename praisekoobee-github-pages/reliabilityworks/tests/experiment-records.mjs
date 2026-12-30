import assert from 'node:assert/strict'
import {create,step,schedule,log} from '../engine.mjs'
import {experimentEvidence,runCampaignExperiment,recommendation,adoptionProposal,adoptExperiment,observationDifference,recheckEvidence} from '../experiment-records.mjs'
import {protocols} from '../protocols.mjs'
import {fit,km} from '../life.mjs'
import {lifetimeReportCSV} from '../analytical-ui.mjs'
const s=create(),a=s.assets[1]
for(const p of protocols){const e=experimentEvidence(s,a,p.id);assert.equal(e.asset,a.i);assert.equal(e.rows.find(r=>r[0]==='Availability')[1],null);assert.ok(e.note)}
let input={protocol:2,values:[5000,1200,800],horizon:8760,replications:150,seed:88}
let old=JSON.stringify(a),r=runCampaignExperiment(s,a,input).record
assert.equal(JSON.stringify(a),old)
assert.throws(()=>runCampaignExperiment(s,a,{...input,values:[5000,400,700],seed:89},true,r.id))
assert.throws(()=>runCampaignExperiment(s,a,input,true,r.id))
assert.ok(!recommendation(r).eligible)
runCampaignExperiment(s,a,{...input,seed:89},true,r.id)
let rec=recommendation(r);console.log('paired recommendation',rec)
assert.ok(rec.eligible)
assert.ok(adoptExperiment(s,a,r.id,false,{schedule,log}))
assert.equal(JSON.stringify(a),old)
assert.equal(adoptExperiment(s,a,r.id,true,{schedule,log}),'')
assert.equal(a.interval,rec.setting);assert.ok(!adoptionProposal(s,a,r).eligible)
assert.ok(adoptExperiment(s,a,r.id,true,{schedule,log}))
step(s);let difference=observationDifference(r,recheckEvidence(s,r))
assert.equal(difference.find(x=>x[0]==='Campaign elapsed h')[3],1)
let wrong=create('2026-02-01',247);assert.ok(!adoptionProposal(wrong,wrong.assets[1],r).eligible)
let censored=[[12,0],[24,0]],csv=lifetimeReportCSV(fit(censored),censored,km(censored),12)
assert.ok(csv.includes('No observed failure'));assert.ok(!csv.includes('NaN'))
let single=[[12,1]],fits=fit(single);assert.equal(fits.length,1);assert.ok(lifetimeReportCSV(fits,single,km(single),15).includes('Exponential'))
let data=[[10,1],[20,1],[30,0],[45,1]];assert.ok(lifetimeReportCSV(fit(data),data,km(data),25).includes('Observed SE'))
console.log('Campaign linking all twenty protocols, paired confirmation integrity, explicit adoption, measured difference, repeat/stale guards and fitted lifetime CSV passed')
