import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,setClock,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {enableTreasury,scheduleFinancing,cancelFinancing,treasuryProjection,treasuryCSV,treasuryPanel,corporateDebt,corporateEquity,modeledCash} from '../treasury.js'
import {plantStatement,corporateStatement,financeCSV,financePanel} from '../corporate-finance.js'
import {enableCareer,syncAuthority,careerMetrics} from '../executive.js'
import {setWorkforceEnabled} from '../workforce.js'
import {setQualityEnabled,scheduleVerification} from '../quality-inspection.js'
import {setManagedParts,partPurchase} from '../spare-parts.js'
import {bookPhysical,eligibleCoils} from '../physical-logistics.js'
import {partCatalog,countPart} from '../spare-catalog.js'
const fresh=()=>createCampaign('2028-02',{legacy:[],plans:[],fiscal:[]},'fresh'),stable=()=>.99,near=(a,b,tol=1e-5)=>assert(Math.abs(a-b)<tol,`${a} != ${b}`)
let c=fresh(),g=c.mills[0];const close=(random=stable)=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random);g=c.mills[0]}
const baseline=prepare(g,stable).log.at(-1);assert(!baseline.financing);assert(enableTreasury(g,0));assert(scheduleFinancing(c,0,'Loan',100000,1));assert(scheduleFinancing(c,0,'Equity',50000));assert(scheduleFinancing(c,0,'Equity',1000));assert(cancelFinancing(c,0,g.treasury.pending[2].id));assert.equal(g.treasury.cash,0);assert.equal(g.treasury.loans.length,0)
let r=prepare(g,stable).log.at(-1);assert.deepEqual(prepare(g,stable).log.at(-1).financing,r.financing);assert.equal(r.net,baseline.net);assert.equal(r.good,baseline.good);assert.equal(r.financing.draw,100000);assert.equal(r.financing.equity,50000);assert.equal(r.financing.interestExpense,11.64);assert.equal(r.financing.interestPaid,11.64);near(r.cashNet,r.net+150000-11.64);close();assert.equal(g.treasury.loans[0].balance,100000);assert.equal(g.treasury.equity,50000);assert.equal(c.mills[1].treasury,undefined);assert.equal(g.rows[0].net,baseline.net);near(g.rows[0].cashNet,r.cashNet)
let s=plantStatement(g);assert.equal(s.closing.debt,100000);assert.equal(s.closing.contributedEquity,50000);assert.equal(s.loanDraw,100000);assert.equal(s.equityContribution,50000);near(s.profit,s.operatingProfit-s.interestExpense);near(s.net,r.cashNet);near(s.reconcile,0);near(s.cashDifference,0);near(s.closing.balanceDifference,0);assert.equal(careerMetrics(c).net,c.mills.reduce((n,m)=>n+m.history[0].net,0));assert(financeCSV(c,'0','all').includes('Loan proceeds'));assert(treasuryCSV(g).includes('Equity contribution'));assert(treasuryPanel(c,0,prepare(g,stable).log.at(-1),false).includes('Loan register'));assert(financePanel(c,'corporate','all',false).includes('Loan principal outstanding'))
// Pure debt-service edge fixtures: accrue interest when unpaid, accrue debt principal
// as due instead of inventing cash; later funds settle interest then principal.
let t=structuredClone(g),loan=t.treasury.loans[0];t.treasury.cash=-100;t.index=loan.nextDue;let p=treasuryProjection(t,{net:-1000});assert.equal(p.record.interestPaid,0);assert(p.record.closingInterest>0);assert(p.record.arrears>8000);assert.equal(p.record.closingDebt,100000);assert.equal(t.treasury.loans[0].duePrincipal,0)
t.treasury=p.state;t.index++;p=treasuryProjection(t,{net:30000});assert(p.record.interestPaid>0);assert(p.record.principalPaid>8000);assert.equal(p.record.closingInterest,0);assert.equal(p.record.arrears,0);near(p.record.openingDebt-p.record.principalPaid,p.record.closingDebt)
// Queued voluntary repayment is capped by actual cash and outstanding balance.
g.treasury.cash=-1;assert(scheduleFinancing(c,0,'Repay',50000,g.treasury.loans[0].id));p=treasuryProjection(g,{net:100});assert(p.record.principalPaid<100);assert(p.record.transactions.some(x=>x.status==='Partially paid'));g.treasury.cash=modeledCash({...g,treasury:undefined});assert(cancelFinancing(c,0,g.treasury.pending[0].id))
// Actual cash-short shift posts interest payable as a liability, not imaginary interest payments.
c=fresh();g=c.mills[0];enableTreasury(g,0);assert(scheduleFinancing(c,0,'Loan',1000,0));close();s=plantStatement(g);assert(s.interestExpense>0);assert.equal(s.interestPaid,0);near(s.closing.interestPayable,s.interestExpense);assert(s.closing.funding>0);near(s.reconcile,0);near(s.closing.balanceDifference,0)
// Contractual final installment settles the residual principal when actual cash funds it.
let maturity=structuredClone(g);maturity.index=maturity.treasury.loans[0].opened+360;maturity.treasury.cash=10000;let final=treasuryProjection(maturity,{net:0});assert.equal(final.record.closingDebt,0);assert.equal(final.record.closingInterest,0);assert.equal(final.state.loans[0].remainingInstallments,0);assert.equal(final.state.loans[0].closed,maturity.index)
// Old campaigns preserve posted pre-financing results and opening deficits.
c=fresh();for(let i=0;i<4;i++)close();const old=plantStatement(g),archive=JSON.stringify(g.history);assert(enableTreasury(g,0));near(g.treasury.cash,old.closing.cash);assert.equal(JSON.stringify(g.history),archive);assert(scheduleFinancing(c,0,'Equity',250000));close();s=plantStatement(g);near(s.closing.balanceDifference,0);assert.equal(s.closing.contributedEquity,250000);assert(!g.history[0].financing)
// Only executives in graded mode can authorize and their delegated cap applies.
c=fresh();g=c.mills[0];enableTreasury(g,0);enableCareer(c);assert(!scheduleFinancing(c,0,'Loan',25000,0));c.profile.level=6;syncAuthority(c);assert(scheduleFinancing(c,0,'Loan',50000,0));assert(!scheduleFinancing(c,0,'Equity',50000));assert(!scheduleFinancing(c,0,'Loan',100000,1));c.profile.level=7;syncAuthority(c);assert(scheduleFinancing(c,0,'Equity',200000));assert(!scheduleFinancing(c,0,'Equity',1000));close();assert.equal(corporateDebt(c),50000);assert.equal(corporateEquity(c),200000)
// Actual campaigns with financing, managed QA/staffing/spares/logistics. Each month
// and whole campaign reconcile debt, interest liability, balance sheet and cash flow.
c=fresh();let seed=821,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),totalDraw=0,totalInterest=0,totalPaid=0,totalArrears=0
for(let i=0;i<732;i++){
 for(const [plant,m] of c.mills.entries()){
  if(i===4){enableTreasury(m,plant);setManagedParts(m,plant,true);setQualityEnabled(m,plant,true);setWorkforceEnabled(m,plant,true);scheduleFinancing(c,plant,'Loan',200000,plant);scheduleFinancing(c,plant,'Equity',200000)}
  m.quality=random()>.12;m.pace=Math.floor(random()*3);m.mill.eventResponse=random()>.42
  if(i>4){if(i%90===0)scheduleFinancing(c,plant,'Loan',50000,Math.floor(random()*3));if(i%100===0)scheduleFinancing(c,plant,'Equity',50000);if(i%31===0){const loan=m.treasury.loans.find(x=>x.balance>=1000);if(loan)scheduleFinancing(c,plant,'Repay',Math.min(10000,loan.balance),loan.id)}if(random()>.78){const part=partCatalog[Math.floor(random()*9)];if(countPart(m.parts.lots,part.id)<2)partPurchase(c,plant,part.id,0,2)}if(random()>.90){const coil=eligibleCoils(m)[0];if(coil)bookPhysical(c,plant,'coil',coil.id)}for(const h of m.qa.holds)scheduleVerification(m,h.batch)}
 }
 const before=c;c=advanceCampaign(c,c.mills.map(m=>prepare(m,random)),closeShift,random)
 for(const [j,m] of c.mills.entries()){const r=m.history.at(-1);if(i<4){assert(!r.financing);continue}const f=r.financing;assert(f);near(f.openingCash+f.cashDelta,f.closingCash);near(f.openingDebt+f.draw-f.principalPaid,f.closingDebt);near(f.openingInterest+f.interestExpense-f.interestPaid,f.closingInterest);near(r.cashNet,r.net+f.draw+f.equity-f.principalPaid-f.interestPaid);near(m.treasury.cash,f.closingCash);assert(f.closingDebt>=0&&f.closingInterest>=0);assert.equal(before.mills[j].history.length,i);totalDraw+=f.draw;totalInterest+=f.interestExpense;totalPaid+=f.principalPaid;totalArrears+=f.arrears}
 if(i===240)c=JSON.parse(JSON.stringify(c))
}
for(const m of c.mills)for(const month of ['all',...new Set(m.history.map(r=>r.date.slice(0,7)))]){s=plantStatement(m,month);near(s.reconcile,0);near(s.cashDifference,0);near(s.operatingDifference,0);near(s.closing.balanceDifference,0);if(month==='all')near(s.closing.cash,m.treasury.cash)}
const corp=corporateStatement(c);near(corp.reconcile,0);near(corp.cashDifference,0);near(corp.closing.balanceDifference,0);near(corp.closing.debt,corporateDebt(c));assert(totalDraw>0&&totalInterest>0&&totalPaid>0&&totalArrears>=0);console.log('PASS: exact treasury postings, funded/unfunded debt service, voluntary repayment, legacy migration, role limits, 732 paired shifts / monthly corporate finance reconciliation',Math.round(totalDraw),Math.round(totalInterest),Math.round(totalPaid))
