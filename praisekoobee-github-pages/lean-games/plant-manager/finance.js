import {jobs} from './engine.js'
import {outlook} from './planning.js'

const cash=x=>x==null?'—':x.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const count=x=>x.toLocaleString('en-US',{maximumFractionDigits:1})
const pct=x=>x==null?'—':count(x*100)+'%'
const line=(label,value)=>'<div class="line"><span>'+label+'</span><b>'+value+'</b></div>'
const card=(name,value)=>'<div><small>'+name+'</small><strong>'+value+'</strong></div>'
const sum=(rows,k)=>rows.reduce((v,r)=>v+r[k],0)

export function totals(rows){
 const total=k=>sum(rows,k)
 const sales=total('sales'),good=total('good'),tons=total('shipped'),capex=total('investment')
 const inventory=(rows.at(-1)?.yard||0)*680,receivable=rows.at(-1)?.receivable||0
 const working=inventory+receivable,ebitda=total('ebitda')
 const depreciation=rows.reduce((v,r,i)=>v+r.investment*(rows.length-i)/(365*5),0)
 const profit=ebitda-depreciation
 const madeCost=total('steel')+total('energy')+rows.reduce((v,r)=>v+(r.waterCost||0),0)+total('labor')+total('maintenance')+total('checks')+(rows.reduce((v,r)=>v+(r.finishingCost||0),0))
 const contribution=sales-680*tons
 const overhead=contribution-ebitda
 return {sales,good,tons,inventory,receivable,working,capex,ebitda,profit,depreciation,net:total('net'),
  margin:sales?profit/sales:null,unit:good?madeCost/good:null,contribution,
  breakEven:contribution>0?(overhead+depreciation)*tons/contribution:null}
}

export function valuation(price,annual,years,rate){
 let npv=-price
 const flows=[]
 for(let y=1;y<=years;y++){
  const present=annual/(1+rate)**y
  npv+=present
  flows.push({y,present,npv})
 }
 return {npv,flows,roi:(annual*years-price)/price,payback:annual>0&&annual*years>=price?price/annual:null}
}

function history(rows){
 if(!rows.length)return '<p>Close a shift to start the cash and profit chart.</p>'
 const series=rows.map((r,i)=>totals(rows.slice(0,i+1)))
 const values=series.flatMap(d=>[d.net,d.profit])
 const hi=Math.max(0,...values),lo=Math.min(0,...values),span=hi-lo||1
 const x=i=>110+515*(i+1)/rows.length,y=v=>148-128*(v-lo)/span
 const grid=[hi,0,lo].filter((v,i,a)=>a.indexOf(v)===i).map(v=>'<path d="M110 '+y(v)+'H625" stroke="#bacbd2"/><text x="102" y="'+(y(v)+4)+'" text-anchor="end">'+cash(v)+'</text>').join('')
 const lines=['profit','net'].map((key,i)=>{
  const color=i?'#ad4b12':'#00766b'
  return '<polyline fill="none" stroke="'+color+'" stroke-width="3" points="110,'+y(0)+' '+series.map((d,j)=>x(j)+','+y(d[key])).join(' ')+'"/>'+series.map((d,j)=>'<circle cx="'+x(j)+'" cy="'+y(d[key])+'" r="3" fill="'+color+'"><title>Day '+(j+1)+' · '+cash(d[key])+'</title></circle>').join('')
 }).join('')
 return '<h3>Cumulative results · USD</h3><b style="color:#00766b">● Operating profit</b> &nbsp; <b style="color:#ad4b12">● Net cash flow</b><div class="scroll"><svg role="img" aria-label="Operating profit and cash flow by day" viewBox="0 0 650 180" style="min-width:490px;width:100%;font-size:13px">'+grid+lines+'<text x="110" y="171">Start</text>'+series.map((_,i)=>(i+1)%Math.ceil(rows.length/6)===0||i===rows.length-1?'<text x="'+x(i)+'" y="171" text-anchor="middle">D'+(i+1)+'</text>':'').join('')+'</svg></div>'
}

function projects(s,plan){
 const i=s.caseId??0,[name,cost,description]=jobs[i]
 const select=(key,label,options,value)=>'<label>'+label+'<select data-fin="'+key+'">'+options.map(([v,text])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+text+'</option>').join('')+'</select></label>'
 const annual=s.savings?.[i]??6000,years=s.years??5,discount=s.discount??10
 const v=valuation(cost,annual,years,discount/100)
 let impact='<p>Installed · purchase already included in capital spending.</p>'
 if(!s.installed.includes(i)){
  const base=outlook(s,{...plan,project:-1}).days
  const test=outlook(s,{...plan,project:i}).days
  const diff=k=>sum(test,k)-sum(base,k)
  impact='<div class="note"><b>Incremental impact · day '+s.day+' through '+test.at(-1).day+'</b>'+
   line('Prime output',count(diff('good'))+' t')+line('Operating earnings before depreciation',cash(diff('ebitda')))+line('Cash after purchase',cash(diff('net')))+'</div>'+
   '<p>Compared with no new purchase under the scheduling forecast. No new breakdowns or disruptions. Approval replaces any pending project and takes effect when the shift runs.</p>'+
   '<button class="primary" data-action="project'+i+'">'+(plan.project===i?'Withdraw approval':'Approve '+name+' · '+cash(cost))+'</button>'
 }
 return '<h3>Capital investment review</h3>'+select('caseId','Project',jobs.map((j,k)=>[k,j[0]]),i)+'<p>'+description+' Purchase price '+cash(cost)+'.</p>'+impact+
 '<h3>Long-term investment scenario</h3><p>Enter an assumed annual net cash benefit. This separate scenario uses equal year-end payments, no salvage and no tax. It does not change the campaign cash balance.</p>'+
 '<div class="fininputs"><label>Annual benefit ($)<input type="number" min="-1000000" max="1000000" step="1" data-fin="annual" value="'+annual+'"></label>'+
 select('years','Life (years)',[1,2,3,4,5,7,10].map(x=>[x,x]),years)+select('discount','Discount rate',[0,5,8,10,12,15,20].map(x=>[x,x+'%']),discount)+'</div>'+
 '<div class="finboxes">'+card('Net present value',cash(v.npv))+card('Lifetime ROI',pct(v.roi))+card('Simple payback',v.payback===null?'Beyond life':count(v.payback)+' yr')+'</div>'+
 '<p>Return on investment uses undiscounted net gain divided by purchase price. Simple payback assumes benefits accrue evenly during the year.</p>'+
 '<details><summary>Discounted cash flows</summary>'+line('Year 0',cash(-cost))+v.flows.map(f=>line('Year '+f.y+' · '+cash(f.present)+' present value','NPV '+cash(f.npv))).join('')+'</details>'
}
export function finance(s,plan){
 const rows=s.log,d=totals(rows)
 const forecast=s.day<=30?outlook(s,plan).days:[]
 return '<h2>Finance · '+rows.length+' shifts closed</h2>'+
 '<p>Industrial event expenses · '+cash(rows.reduce((v,r)=>v+(r.eventCost||0),0))+' included in outflow</p>'+
 '<p>Meeting actions paid · '+cash(rows.reduce((a,r)=>a+(r.actionSpend||0),0))+' · Overdue coordination · '+cash(rows.reduce((a,r)=>a+(r.escalationCost||0),0))+' · Included in outflow</p>'+
 '<div class="finboxes">'+card('Operating profit',cash(d.profit))+card('Operating margin',pct(d.margin))+card('Net cash flow',cash(d.net))+card('Working capital',cash(d.working))+'</div>'+
 (forecast.length?'<div class="note"><b>Forecast · D'+s.day+'–D'+forecast.at(-1).day+'</b>'+line('Additional sales',cash(sum(forecast,'sales')))+line('Additional net cash flow',cash(sum(forecast,'net')))+line('Lowest cumulative cash at shift close',cash(Math.min(...forecast.map((_,i)=>d.net+sum(forecast.slice(0,i+1),'net')))))+'<small>Uses the current schedule and approved purchase, assuming no new disruptions or failures.</small></div>':'')+
 history(rows)+'<h3>Profit to cash reconciliation</h3>'+line('Operating profit',cash(d.profit))+line('Add back depreciation',cash(d.depreciation))+line('Less unpaid invoices',cash(-d.receivable))+line('Less finished stock at steel cost',cash(-d.inventory))+line('Less capital purchases',cash(-d.capex))+line('Net cash flow',cash(d.net))+
 '<p>Working capital includes unpaid invoices and yard stock. Coils are consigned and expenses are paid immediately. Projects depreciate over five years from purchase using a 365-day year. Taxes and financing are excluded.</p>'+
 '<h3>Unit economics · closed shifts</h3>'+line('Manufacturing cost per prime ton',cash(d.unit))+line('Scrap steel loss · already included',cash(sum(rows,'scrapCost')))+line('Steel contribution',cash(d.contribution))+line('Contribution margin',pct(d.sales?d.contribution/d.sales:null))+line('Shipped',count(d.tons)+' t')+line('Break-even shipments',d.breakEven===null?'Awaiting sales':count(d.breakEven)+' t')+
 '<p>Manufacturing cost includes steel, labor, power, maintenance, finishing and checks. For short-term break-even, only the $680 of steel per shipped ton varies with dispatch volume. Hold scrap, conversion costs and other period expenses constant at the observed mix. This estimates the shipments needed to cover costs, without testing capacity.</p>'+
 (forecast.length?projects(s,plan):'')
}
