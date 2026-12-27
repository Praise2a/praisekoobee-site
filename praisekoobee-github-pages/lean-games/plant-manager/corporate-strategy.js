// Fictional enterprise strategy. All posted investments, meters, order
// dispatches and cash are part of the existing plant operating ledger.
// No real market prices, loan offers or engineering performance are asserted.
import {pipe,jobs} from './engine.js'
import {names} from './career.js'
import {stamp} from './campaign.js'
import {capitalPool,roleAuthority} from './executive.js'
import {modeledCash} from './treasury.js'

export const expansionCatalog=[
 {id:'power',title:'Electrical recovery & efficient drives expansion',cost:24000,lead:4,rate:.12,description:'Adds a permanent modeled electrical efficiency asset. Reduces actual metered electrical consumption and electricity expense by 12% after commissioning.'},
 {id:'water',title:'Closed-loop cooling water recovery expansion',cost:18000,lead:6,rate:.35,description:'Adds a permanent modeled water recovery asset. Reduces makeup water and related expense by 35% after commissioning; existing cooling capacity and safety restrictions remain unchanged.'}
]
const spec=id=>expansionCatalog.find(x=>x.id===id)
const sum=(xs,f)=>xs.reduce((n,x)=>n+f(x),0)
const money=v=>Number(v??0).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const num=v=>Number(v??0).toLocaleString('en-US',{maximumFractionDigits:2})
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const valid=g=>g&&g.index<g.limit&&!g.elapsed
export const strategyAllowed=c=>!c.executive?.enabled||(c.profile?.level||0)>=6
const capAuthority=c=>c.executive?.enabled?roleAuthority[Math.min(7,c.profile?.level||0)]?.cap||0:Infinity
const state=g=>g?.strategy?.enabled?g.strategy:null
const pending=g=>(state(g)?.projects||[]).find(x=>x.status==='Approved'&&x.approved===g.index)
const netFunding=g=>Math.max(0,modeledCash(g)+sum((g.treasury?.pending||[]).filter(p=>p.type==='Loan'||p.type==='Equity'),p=>p.amount)-sum((g.treasury?.pending||[]).filter(p=>p.type==='Repay'),p=>p.amount))
export function configureStrategy(c,plant){
 const g=c.mills[plant];if(!valid(g)||!strategyAllowed(c)||state(g))return false
 g.strategy={version:1,enabled:true,plant,started:g.index,projects:[],bids:[]};return true
}
// The normal board's monthly pool includes strategy requests and other
// committed capital. Reserve the actual amount, not an invented credit.
export function scheduleExpansion(c,plant,id){
 const g=c.mills[plant],s=state(g),x=spec(id)
 if(!valid(g)||!s||!x||!strategyAllowed(c)||x.cost>capAuthority(c)||pending(g)||g.project||g.mill.event===12||netFunding(g)<x.cost||s.projects.some(p=>p.id===id&&['Approved','Commissioning','Operational'].includes(p.status)))return false
 // The existing direct (unapproved) project control is not included in the
 // board pool. Reserve its forecast cost when the peer has scheduled one.
 const direct=sum(c.mills,m=>m.project&&!m.capitalAuthorization?(jobs[m.project-1]?.[1]||0):0)
 if(x.cost>capitalPool(c).available-direct)return false
 g.strategy={...s,projects:[...s.projects,{id,request:'CAP-STRAT-'+(plant?'S':'N')+'-'+String(s.projects.length+1).padStart(3,'0'),status:'Approved',approved:g.index,cost:x.cost}]}
 return true
}
export function strategyDirectAllowed(c,plant,project){
 if(!project||!c.mills.some(pending))return true
 const g=c.mills[plant],x=jobs[project-1]
 if(!x||pending(g))return false
 return x[1]+sum(c.mills.filter(m=>m!==g),m=>m.project&&!m.capitalAuthorization?(jobs[m.project-1]?.[1]||0):0)<=capitalPool(c).available
}
export function cancelExpansion(c,plant,request){
 const g=c.mills[plant],s=state(g),p=pending(g)
 if(!valid(g)||!s||!strategyAllowed(c)||p?.request!==request)return false
 g.strategy={...s,projects:s.projects.map(x=>x===p?{...x,status:'Cancelled',closed:g.index}:x)};return true
}
// A real commercial decision on one fictional regional market tender every
// 28 shifts. Both plants compete for the same exclusive corporate opportunity.
const epoch=g=>Math.floor(g.index/28)
const tenderOf=g=>{
 const round=epoch(g),season=Number(stamp(g).slice(5,7)),high=season>=4&&season<=9,sku=round%pipe.length,base=pipe[sku].price
 const qty=high?96:season<=2||season===12?60:78
 const rivalPrice=Math.round(base*(.95+((round*7)%5)*.01)),rivalService=.78+((round*3)%4)*.04
 return {id:'TENDER-'+String(round+1).padStart(6,'0'),round,sku,qty,base,rivalPrice,rivalService,open:round*28,deadline:round*28+6}
}
const resolved=(c,id)=>c.mills.flatMap(g=>state(g)?.bids||[]).find(b=>b.tender===id)
export const marketTender=(c,plant)=>{
 const g=c.mills[plant],t=tenderOf(g);return {...t,resolved:resolved(c,t.id)||null,available:g.index<=t.deadline&&!resolved(c,t.id)}
}
const serviceEvidence=g=>{
 const rows=(g.history||[]).slice(-28)
 return {shifts:rows.length,service:rows.length?rows.filter(r=>!(r.late>0)).length/rows.length:.70}
}
const quoteScore=(price,base,service)=>price/base+.18*(1-service)
export function quoteTender(c,plant,rate){
 const g=c.mills[plant],t=marketTender(c,plant)
 if(![85,98,104].includes(rate))return null
 const price=Math.round(t.base*rate/100),e=serviceEvidence(g),ourScore=quoteScore(price,t.base,e.service),rivalScore=quoteScore(t.rivalPrice,t.base,t.rivalService)
 return {...t,price,rate,service:e.service,evidence:e.shifts,ourScore,rivalScore,win:ourScore<=rivalScore}
}
function nextMarketOrder(c){
 // Transfer/rush references can be higher than legacy IDs. Allocate above all
 // existing closed/open order IDs and transfer history in this separate range.
 let max=2099999999;const observe=id=>{if(Number.isSafeInteger(id))max=Math.max(max,id)}
 for(const g of c.mills){for(const o of g.mill.orders)observe(o.id);for(const v of g.closedCycles||[])for(const o of v.orders||[])observe(o.id);for(const b of state(g)?.bids||[])observe(b.order)}
 for(const t of c.transfers||[]){observe(t.source);observe(t.destination)}
 if(max>=Number.MAX_SAFE_INTEGER-1)throw Error('Order reference range exhausted')
 return max+1
}
export function submitTender(c,plant,rate){
 const g=c.mills[plant],s=state(g),q=quoteTender(c,plant,rate)
 if(!valid(g)||!s||!strategyAllowed(c)||!q?.available)return false
 const bid={tender:q.id,index:g.index,sku:q.sku,qty:q.qty,price:q.price,rate:q.rate,service:q.service,evidence:q.evidence,rivalPrice:q.rivalPrice,rivalService:q.rivalService,ourScore:q.ourScore,rivalScore:q.rivalScore,status:q.win?'Won':'Lost',due:g.index+10}
 if(q.win){
  bid.order=nextMarketOrder(c)
  // The accepted obligation uses the real order/dispatch ledger, including
  // existing trace, quality, due dates, invoices, stock and late fees.
  g.mill={...g.mill,orders:[...g.mill.orders,{id:bid.order,sku:q.sku,qty:q.qty,left:q.qty,price:q.price,release:g.mill.day,due:g.mill.day+10,ship:0,marketTender:q.id,marketDue:bid.due}]}
 }
 g.strategy={...s,bids:[...s.bids,bid]};return true
}
const activeAt=(s,id,index)=>(s?.projects||[]).some(x=>x.id===id&&(x.status==='Operational'||x.status==='Commissioning'&&index>=x.online))
// Pure forecast, invoked exactly once on the final actual forecast row, after
// all modeled line/utility costs and before credit and treasury projections.
export function markStrategy(g,row,after){
 const s=state(g),old=new Set(g.mill.orders.filter(o=>!o.ship&&o.marketTender).map(o=>o.id))
 const deliveries=after.orders.filter(o=>o.marketTender&&o.ship===g.mill.day&&old.has(o.id)).map(o=>({tender:o.marketTender,order:o.id,qty:o.qty,value:o.qty*(o.price??pipe[o.sku].price),due:o.marketDue,onTime:g.index<=o.marketDue}))
 if(!s&&!deliveries.length)return
 const request=pending(g),assets=expansionCatalog.filter(x=>activeAt(s,x.id,g.index)).map(x=>x.id)
 const power=assets.includes('power')?spec('power').rate:0,water=assets.includes('water')?spec('water').rate:0
 const energyBefore=row.energy,waterBefore=row.waterCost,kWhBefore=row.kWh,waterVolumeBefore=row.water
 const savedEnergy=energyBefore*power,savedWater=waterBefore*water,saved=savedEnergy+savedWater
 row.energy-=savedEnergy;row.waterCost-=savedWater;row.kWh*=1-power;row.water*=1-water
 // Allocate the same observed modeled efficiency factor to each staffed
 // line's recorded utility expenses; the summed lines equal plant meters.
 if(row.parallel){
  for(const l of [row.parallel.primary,...row.parallel.lines]){
   l.energy*=1-power;l.kWh*=1-power;l.waterCost*=1-water;l.water*=1-water
  }
  for(const k of ['energy','kWh'])row.parallel[k]*=1-power
  for(const k of ['waterCost','water'])row.parallel[k]*=1-water
 }

 // Keep live SCADA/utility estimates consistent with reduced demand. The
 // expansion does not bypass any process/quality constraints.
 if(row.utilities){
  row.utilities={...row.utilities}
  for(const k of ['baseKW','driveKW','airKW','pumpKW','loadKW'])row.utilities[k]*=1-power
  row.utilities.waterRate*=1-water
 }
 row.cost-=saved;row.net+=saved;row.ebitda+=saved
 let capex=0,capital=null
 if(request){
  const reason=row.investment>0?'Other capital already posted this shift':row.incident===12?'Capital freeze':g.hse?.enabled&&row.hse?.siteHold?'Site restriction':netFunding(g)<request.cost?'Insufficient opening funds':''
  capital={id:request.id,request:request.request,status:reason?'Deferred':'Commissioning',reason}
  if(!reason){capex=request.cost;capital.online=g.index+spec(request.id).lead;row.investment+=capex;row.cost+=capex;row.net-=capex;row.events.push(request.request+' · '+spec(request.id).title+' capex posted · '+money(capex))}
  else row.events.push(request.request+' deferred · '+reason)
 }
 if(saved)row.events.push('Commissioned utility expansion · '+money(saved)+' modeled meter savings')
 for(const d of deliveries)row.events.push(d.tender+' dispatched · '+num(d.qty)+' t actual')
 row.strategy={version:1,index:g.index,assets,capital,capex,savings:{energy:savedEnergy,water:savedWater,total:saved,baselineEnergy:energyBefore,baselineWater:waterBefore,baselineKWh:kWhBefore,baselineWaterVolume:waterVolumeBefore},deliveries}
}
export function closeStrategy(g,row){
 if(!state(g))return
 const s=g.strategy,c=row.strategy?.capital
 g.strategy={...s,projects:s.projects.map(x=>{
  if(x.request===c?.request&&x.status==='Approved')return {...x,status:c.status,closed:g.index,posted:row.strategy.capex,reason:c.reason,...(c.online!=null?{online:c.online}:{})}
  if(x.status==='Commissioning'&&g.index>=x.online)return {...x,status:'Operational'}
  return x
 })}
}
const allDeliveries=c=>!c.mills.some(state)?[]:c.mills.flatMap(g=>g.history.flatMap(r=>(r.strategy?.deliveries||[]).map(d=>({...d,index:r.index,plant:g.strategy?.plant??c.mills.indexOf(g)}))))
const allBids=c=>c.mills.flatMap((g,i)=>(state(g)?.bids||[]).map(b=>({...b,plant:i})))
export function marketScore(c){
 const b=allBids(c),d=allDeliveries(c)
 return {bid:b.length,won:b.filter(x=>x.status==='Won').length,lost:b.filter(x=>x.status==='Lost').length,shipped:sum(d,x=>x.qty),revenue:sum(d,x=>x.value),onTime:d.filter(x=>x.onTime).length,delivered:d.length}
}
const table=(head,rows,empty='No records yet.')=>'<div class="scroll studyTable" tabindex="0"><table><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+head.length+'">'+esc(empty)+'</td></tr>')+'</tbody></table></div>'
const card=(title,value,detail)=>'<article><small>'+esc(title)+'</small><b>'+esc(value)+'</b><span>'+esc(detail)+'</span></article>'
export function strategyPanel(c,plant,row,locked,feedback='',opened=false){
 const g=c.mills[plant],s=state(g),all=allBids(c),deliveries=allDeliveries(c),score=marketScore(c),pool=capitalPool(c),t=marketTender(c,plant),guard=locked||!valid(g)||!strategyAllowed(c),hist=g.history.filter(r=>r.strategy),saving=sum(hist,r=>r.strategy.savings.total),spent=sum(hist,r=>r.strategy.capex)
 const p=pending(g),quotes=[85,98,104].map(rate=>quoteTender(c,plant,rate)),recent=g.history.slice(-60),estimate=x=>recent.length?730*x.rate*sum(recent,r=>r.strategy?.savings?.[x.id==='power'?'baselineEnergy':'baselineWater']??r[x.id==='power'?'energy':'waterCost']??0)/recent.length:null
 return '<details id="fyStrategy" class="fyEnterprise fyStudies" '+(opened?'open':'')+'><summary>Corporate strategy &amp; market competition</summary><section class="fyEnterpriseBlock"><div class="studyHero"><div><small>EXECUTIVE STRATEGY / CAPITAL &amp; REGIONAL MARKET</small><h3>'+esc(names[plant])+' · Growth and market portfolio</h3><p>Choose funded expansion projects and compete for actual additional orders against a fictional rival. Capex, shipment sales and expenses are recorded once in the same operating statements.</p></div></div>'+(feedback?'<p class="note" role="status">'+esc(feedback)+'</p>':'')+
 (!strategyAllowed(c)?'<p>General Manager or Director authority required in graded career mode.</p>':'')+
 (!s?'<button id="fyEnableStrategy" '+(guard?'disabled':'')+'>Activate corporate strategy for this mill</button>':'<p class="note">Corporate strategy active for this mill. Existing awarded obligations and installed assets remain in the campaign.</p>')+
 '<div class="studyCards">'+card('MARKET TENDERS',score.won+' / '+score.bid+' won',score.lost+' lost to simulated competitor')+card('POSTED MARKET SHIPMENTS',num(score.shipped)+' t',money(score.revenue)+' actual sales already recorded')+card('CORPORATE CAPITAL POOL',money(pool.available),money(pool.committed)+' committed · shared monthly pool')+card('THIS MILL EXPANSION',money(spent),money(saving)+' metered savings recorded')+'</div></section>'+
 '<section class="fyEnterpriseBlock"><h3>Funded plant expansion portfolio</h3><p>Reserve capital from the shared monthly board allocation; existing treasury debt/equity and opening cash determine whether the purchase is funded. Estimated and realized savings are separate. The installed asset starts saving only after its commissioning lead time.</p><p>Available simulated opening funds: '+money(netFunding(g))+'</p>'+
 expansionCatalog.map(x=>{const record=s?.projects.findLast(q=>q.id===x.id&&['Approved','Commissioning','Operational'].includes(q.status)),display=record?.status==='Commissioning'&&g.index>=record.online?'Operational':record?.status,can=!guard&&s&&!record&&!p&&pool.available>=x.cost&&netFunding(g)>=x.cost&&x.cost<=capAuthority(c)&&!g.project&&g.mill.event!==12;return '<article class="workforceRecord"><div><b>'+esc(x.title)+'</b><p>'+esc(x.description)+'</p><small>'+money(x.cost)+' capital · '+x.lead+' shift commissioning'+(estimate(x)==null?' · annual benefit unavailable until recorded shifts exist':' · estimated annual meter benefit '+money(estimate(x))+(estimate(x)>0?' · simple payback '+num(x.cost/estimate(x))+' yr':''))+(display?' · '+esc(display):'')+'</small></div><button data-strategy-expand="'+x.id+'" '+(can?'':'disabled')+'>Authorize funded expansion</button></article>'}).join('')+
 (p?'<button data-strategy-cancel="'+esc(p.request)+'" '+(guard?'disabled':'')+'>Cancel pending capital request</button>':'')+
 (row?.strategy?.capital?'<p>Current shift capital forecast: '+esc(row.strategy.capital.status)+' · '+money(row.strategy.capex)+(row.strategy.capital.reason?' · '+esc(row.strategy.capital.reason):'')+'</p>':'')+
 table(['Request','Project','Approved shift','Status','Recorded capital','Online shift'],(s?.projects||[]).slice(-15).reverse().map(x=>[x.request,spec(x.id)?.title,x.approved+1,x.status,money(x.posted),x.online==null?'—':x.online+1]))+'</section>'+
 '<section class="fyEnterpriseBlock"><h3>Exclusive regional customer tender</h3><p>Each tender is available for both mills during the first seven shifts of its 28-shift cycle. One submission uses the opportunity. A lower modeled price/service score wins. Service evidence is the last 28 recorded shifts without late fees; new sites begin with a disclosed 70% assumed rating.</p><p><b>'+esc(t.id)+'</b> · '+num(t.qty)+' t of '+esc(pipe[t.sku].name)+' · rival '+money(t.rivalPrice)+'/t at '+num(t.rivalService*100)+'% service · deadline shift '+(t.deadline+1)+'</p>'+
 (t.available?table(['Offer','Quoted price/t','Order value if awarded','Price/service score','Compared with rival'],quotes.map(q=>[q.rate+'% of list',money(q.price),money(q.price*q.qty),q.ourScore.toFixed(3),q.win?'Competitive at current evidence':'Not competitive at current evidence'])):'')+(t.available&&s?'<div class="row"><label>Bid pricing <select id="fyTenderRate"><option value="85">Aggressive (85% of list)</option><option value="98" selected>Balanced (98% of list)</option><option value="104">Premium (104% of list)</option></select></label><button id="fySubmitTender" '+(guard?'disabled':'')+'>Submit binding simulated tender</button></div>':'<p>'+ (t.resolved?'Corporate submission resolved: '+esc(t.resolved.status):'No active tender available at this shift.')+'</p>')+
 table(['Tender','Plant offering','Bid price / rival','Service evidence','Result','Order','Shipment'],all.slice(-25).reverse().map(b=>{const d=deliveries.find(x=>x.tender===b.tender);return [b.tender,names[b.plant],money(b.price)+' / '+money(b.rivalPrice),num(b.service*100)+'% · '+b.evidence+' shifts',b.status,b.order||'—',d?names[d.plant]+' · '+(d.onTime?'On time':'Late')+' · '+money(d.value):b.status==='Won'?(g.index>b.due?'Open · overdue':'Open'):'—']}))+
 '<button id="fyStrategyCSV">Export corporate strategy and market register</button> <button data-jump="fyFinance">Open financial statements</button> <button data-jump="fyTreasury">Open treasury and funding</button></section></details>'
}
export function strategyCSV(c){const rows=[['Type','Plant','Reference','Shift','Outcome','Quantity t','Capital or revenue USD','Savings USD','Evidence']];for(const [i,g] of c.mills.entries()){for(const p of state(g)?.projects||[])rows.push(['Expansion',names[i],p.request,p.approved+1,p.status,'',p.posted||0,'',spec(p.id)?.title]);for(const b of state(g)?.bids||[])rows.push(['Tender',names[i],b.tender,b.index+1,b.status,b.qty,'','',b.price+' / rival '+b.rivalPrice]);for(const r of g.history){if(r.strategy?.savings.total)rows.push(['Meter saving',names[i],'',r.index+1,'Operational','',0,r.strategy.savings.total,'Actual recorded consumption baseline']);for(const d of r.strategy?.deliveries||[])rows.push(['Dispatch',names[i],d.tender,r.index+1,d.onTime?'On time':'Late',d.qty,d.value,'',d.order])}}return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n')}
