import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,stamp} from '../campaign.js'
import {prepare,closeShift,effectiveness,dateRange,quarterWindow} from '../fiscal.js'
let c=createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh')
let seed=123;const draw=()=>{seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<c.limit;i++){
 const f=c.mills.map(m=>prepare(m,draw));c=advanceCampaign(c,f,closeShift,draw)
 assert.ok(c.mills.every(m=>m.index===c.index&&m.rows.length===c.index))
}
assert.equal(c.index,732);assert.equal(stamp(c,731),'2028-12-31')
for(const m of c.mills){assert.equal(m.rows.at(-1).shift,'Night');assert.equal(dateRange(m.rows,'2028-02-01','2028-02-29').length,58);assert.equal(quarterWindow(m.rows).number,4);assert.ok(Number.isFinite(effectiveness(m.rows).OEE));assert.ok(m.history.every(r=>Number.isFinite(r.net)))}
console.log('PASS: both mills complete 366 calendar days / 732 shifts each; February 29, quarterly review, OEE and full cash history verified. Serialized size:',JSON.stringify(c).length,'characters')
