import assert from 'node:assert/strict'
import {create,step,kpi} from '../engine.mjs'
import {initializeYear,annualReview} from '../management.mjs'
import {enterpriseKPIs,annualFinance,renewBudget,expense} from '../enterprise.mjs'
import {financialStatements,periodFinancialStatements} from '../modeled-finance.mjs'
import {validateCampaign} from '../management-ui.mjs'
import {periodMaintenance} from '../maintenance-period.mjs'
import fs from 'node:fs'
const years=Number(process.argv[2]||3),s=create('2026-01-01',247)
s.auto=process.argv.includes('--active');s.pause=false
initializeYear(s,enterpriseKPIs)
let lastCash=null
for(let i=0;i<years*8760;i++){
 if(s.auto&&s.h%720===0)assert.equal(expense(s,5,1250,'Independent multiyear simulated maintenance expense'), '')
 step(s)
 if(s.h%8760===0){
  const opening=s.management.yearBase.fields,review=annualReview(s,kpi,enterpriseKPIs),yr=s.h/8760,annual=annualFinance(s,yr),f=financialStatements(s),m=periodMaintenance(s,review.periodFrom,review.periodTo,{legacyBaseline:opening})
  assert(review&&review.measuredHours===8760);assert.equal(review.year,yr)
  assert.equal(review.actual.annualBudget,annual.budget)
  assert(Math.abs(review.actual.expenditure-annual.actual)<1e-7)
  assert.equal(review.actual.pm,m.pmCoverageComplete===false?null:m.pm)
  assert.equal(review.actual.planned,m.plannedMaintenance);assert.equal(review.actual.emergency,m.emergencyMaintenance)
  assert(Math.abs(f.balanceDifference)<1e-6 && Math.abs(f.cashDifference)<1e-6 && Math.abs(f.trialBalance)<1e-6)
  const p=periodFinancialStatements(s,(yr-1)*8760,yr*8760)
  assert(p.coverageComplete,JSON.stringify(p)); 
  const restored=JSON.parse(JSON.stringify(s));assert(validateCampaign(restored));assert.equal(annualFinance(restored,yr).budget,annual.budget)
  console.log('Year '+yr+': exact period appraisal and allocation $'+annual.budget+', actual $'+annual.actual.toFixed(2)+', ledger balances, save '+(JSON.stringify(s).length/1e6).toFixed(2)+' MB')
  if(yr<years)assert.equal(renewBudget(s,yr%2?900000:800000),'')
 }
}
if(process.argv[3]&&!process.argv[3].startsWith('--'))fs.writeFileSync(process.argv[3],JSON.stringify(s))
console.log('PASS '+years+' management years, actual simulation engine, annual vs cumulative reconciliation and campaign saves.')
