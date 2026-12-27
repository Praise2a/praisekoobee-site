import fs from 'node:fs'
import assert from 'node:assert/strict'
import {corporateStatement,plantStatement} from '../corporate-finance.js'
import {validatePortable} from '../portable-campaign.js'
const c=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
validatePortable(c)
const months=[...new Set(c.mills.flatMap(m=>m.history.map(r=>r.date.slice(0,7))))]
let max=0,checks=0
for(const period of ['all',...months])for(const s of [...c.mills.map(m=>plantStatement(m,period)),corporateStatement(c,period)])for(const n of [s.reconcile,s.closing.balanceDifference,s.operatingDifference,s.cashDifference]){
 assert.ok(Number.isFinite(n)&&Math.abs(n)<.01,JSON.stringify([period,n]))
 max=Math.max(max,Math.abs(n));checks++
}
console.log('PASS: '+checks+' financial reconciliation checks over '+months.length+' complete months and campaign, largest numerical residual $'+max.toFixed(8))
