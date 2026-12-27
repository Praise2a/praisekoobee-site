import assert from 'node:assert/strict'
import {createCampaign,advanceCampaign,extendCampaign} from '../campaign.js'
import {prepare,closeShift} from '../fiscal.js'
import {requestLine,setLine,bookLineService,parallelCSV} from '../parallel-lines.js'
import {enableCareer} from '../executive.js'
import {corporateStatement} from '../corporate-finance.js'
import {configureFlow} from '../production-flow.js'
import {setQualityEnabled} from '../quality-inspection.js'
import {configureFinishing} from '../finishing.js'
import {configureCredit} from '../working-capital.js'
import {configureProcurement} from '../procurement.js'
import {setManagedSupply,placePurchase} from '../enterprise.js'
import {enableSafetyManagement} from '../safety-management.js'
import {validatePortable} from '../portable-campaign.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} vs ${b}`)
const fresh=()=>createCampaign('2028-01',{legacy:[],plans:[],fiscal:[]},'fresh'),draw=()=>.99
let c=fresh()
const run=()=>{c=advanceCampaign(c,c.mills.map(m=>prepare(m,draw)),closeShift,draw)}
assert.equal(requestLine(c,0,'B'),true);assert.equal(requestLine(c,0,'B'),false)
const forecast=prepare(c.mills[0],draw).log.at(-1);assert.equal(forecast.investment,24000);assert.equal(c.mills[0].mill.parallel.lines[0].installed,false)
run();let g=c.mills[0];assert.equal(g.mill.parallel.lines[0].installed,true);assert.equal(g.history[0].investment,24000);assert.equal(c.mills[1].mill.parallel,undefined)
assert.ok(requestLine(c,0,'C'))
assert.ok(setLine(g,'B',{active:true,pace:1,sku:-1,allocation:125}))
g.plan.second=true;g.mill.event=0
run();g=c.mills[0];const r=g.history.at(-1)
assert.ok(r.parallel.primary.good>0&&r.parallel.lines[0].good>0)
assert.equal(r.parallel.combined.hours,24)
near(r.good,r.parallel.combined.good);near(r.gross,r.parallel.combined.gross);near(r.gross,r.trace.batches.reduce((n,b)=>n+b.gross,0))
assert.ok(r.trace.batches.some(b=>b.line==='B'));near(g.rows.at(-1).staffedHours,24);near(g.rows.at(-1).earned,r.parallel.combined.earned)
assert.equal(g.history[1].investment,42000)
assert.ok(setLine(g,'C',{active:true,pace:0,sku:-1,allocation:70}));assert.ok(bookLineService(c,0,'B'))
g.scadaHold=true;run();g=c.mills[0];assert.equal(g.history.at(-1).gross,0);assert.equal(g.history.at(-1).parallel.lines[0].maintenance,1850);assert.equal(g.mill.parallel.lines[0].service,false);g.scadaHold=false
assert.ok(setLine(g,'B',{active:false,pace:2,sku:0,allocation:100}));run();assert.equal(c.mills[0].history.at(-1).parallel.lines[0].gross,0)
let locked=fresh();enableCareer(locked);assert.equal(requestLine(locked,0,'B'),false)
assert.ok(parallelCSV(c.mills[0]).includes('"B"'));assert.equal(validatePortable(JSON.parse(JSON.stringify(c))).index,c.index)
console.log('PASS independent commissioned lines, two simultaneous runs, shared lot/steel accounting, line-only standby, shared hold and one-time maintenance/capital, role authority, legacy peer')
c=fresh()
for(const [plant,m] of c.mills.entries()){setManagedSupply(m,true);configureProcurement(m,plant,true);configureFlow(m,plant,true,300,true);setQualityEnabled(m,plant,true);configureFinishing(m,plant,true);configureCredit(m,plant,15,30,25);enableSafetyManagement(m,plant);requestLine(c,plant,'B');requestLine(c,plant,'C')}
let simultaneous=0,three=0,gross=0,commissioned=0,serviced=0
for(let i=0;i<750;i++){
 if(c.index===c.limit)extendCampaign(c)
 for(const [plant,m] of c.mills.entries()){
  if(i===1){setLine(m,'B',{active:true,pace:1,sku:-1,allocation:90});setLine(m,'C',{active:true,pace:0,sku:-1,allocation:60})}
  if(i%20===2){bookLineService(c,plant,'B');bookLineService(c,plant,'C')}
  if(m.mill.stock<600&&m.erp.orders.filter(o=>['Open','Delayed','Partial'].includes(o.status)).length<2)placePurchase(m,plant,360)
  if(i%32===0)m.scadaHold=true;else m.scadaHold=false
  m.mill.event=0
  m.plan.second=true
 }
 run()
 for(const m of c.mills){const r=m.history.at(-1),p=r.parallel;assert.ok(r.trace.status==='Reconciled');near(p.combined.good,r.good);near(p.combined.gross,r.gross);assert.ok(p.combined.earned<=p.combined.hours+1e-6);near(r.flow.openingT+r.flow.stagedT-r.gross,r.flow.closingT)
  assert.ok(p.lines.every(l=>l.run+l.setup+l.repair+l.pm+l.safety+l.eventHours<=l.hours+1e-6||!l.active))
  assert.ok(m.mill.stock>=0);assert.ok(r.good<=r.gross+1e-8)
  near(p.combined.hours,m.rows.at(-1).staffedHours)
  assert.equal(r.hse.scorecard.additionalLineCrew,p.crew)
  simultaneous+=p.primary.good>0&&p.lines.some(l=>l.good>0)?1:0;three+=p.primary.good>0&&p.lines.every(l=>l.good>0)&&p.lines.length===2?1:0;gross+=p.lines.reduce((n,l)=>n+l.gross,0);commissioned+=p.installed.length;serviced+=p.lines.filter(l=>l.maintenance>0).length
 }
}
assert.ok(simultaneous>0&&three>0&&gross>0&&serviced>0);assert.equal(commissioned,4)
const f=corporateStatement(c);near(f.closing.balanceDifference,0);near(f.reconcile,0);assert.equal(validatePortable(JSON.parse(JSON.stringify(c))).index,750)
console.log('PASS 750 paired shifts all managed flow, quality, finishing, credit, procurement and safety; '+simultaneous+' simultaneous two-line shifts, '+three+' three-line shifts, '+gross.toFixed(1)+' t additional gross, 4 installations, '+serviced+' service/repair records; finance reconciles')
