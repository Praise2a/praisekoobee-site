// Management statements derived only from closed simulation records.
// This explicitly models a zero opening cash baseline, consigned coil inventory,
// immediate expense payments, one-shift receivables, and five-year project depreciation.
import {names} from './career.js'
import {stamp} from './campaign.js'
import {validFinanceRecord} from './treasury.js'
const finite=v=>Number.isFinite(v),sum=(rows,k)=>rows.reduce((a,r)=>a+(finite(r[k])?r[k]:0),0)
export const budgetGroups=[
 ['operations','Production & steel',['steel','labor']],
 ['maintenance','Maintenance',['maintenance']],
 ['utilities','Electricity & water',['energy','waterCost']],
 ['qualityLogistics','Quality & logistics',['checks','freight']],
 ['other','Disruptions & coordination',['late','eventCost','actionSpend','escalationCost']],
 ['capital','Capital projects',['investment']]
]
const records=g=>(g.history||[]).filter(validFinanceRecord).slice().sort((a,b)=>a.index-b.index)
const money=v=>finite(v)?(Math.abs(v)<.5?0:v).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}):'—'
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sumFin=(rows,k)=>rows.reduce((n,r)=>n+(finite(r.financing?.[k])?r.financing[k]:0),0)
const depThrough=(rows,index)=>rows.reduce((a,r)=>a+r.investment*Math.max(0,Math.min(1,(index-r.index+1)/(365*2*5))),0)
const snapshot=(all,through)=>{
 const start=all[0]
 const end=through.at(-1)
 const openingAR=start?.receipts||0,openingYard=(start?.openYard||0)*680
 const cash=sum(through,'net')+sumFin(through,'draw')+sumFin(through,'equity')-sumFin(through,'principalPaid')-sumFin(through,'interestPaid'),capex=sum(through,'investment'),depreciation=end?depThrough(through,end.index):0
 const ar=end?end.receivable:openingAR,inventory=end?end.yard*680:openingYard,netBook=capex-depreciation
 const debt=sumFin(through,'draw')-sumFin(through,'principalPaid'),interestPayable=sumFin(through,'interestExpense')-sumFin(through,'interestPaid'),contributedEquity=sumFin(through,'equity'),profit=sum(through,'ebitda')-depreciation-sumFin(through,'interestExpense'),equity=openingAR+openingYard+contributedEquity+profit
 // A negative cumulative cash position is a funding requirement, not an actual loan.
 const liquid=Math.max(0,cash),funding=Math.max(0,-cash),assets=liquid+ar+inventory+netBook,liabilitiesEquity=funding+debt+interestPayable+equity
 return {cash,liquid,funding,ar,inventory,capex,depreciation,netBook,debt,interestPayable,contributedEquity,openingEquity:openingAR+openingYard,retained:profit,equity,assets,liabilitiesEquity,balanceDifference:assets-liabilitiesEquity}
}
export function plantStatement(g,period='all'){
 const all=records(g),before=period==='all'?[]:all.filter(r=>r.date.slice(0,7)<period),rows=period==='all'?all:all.filter(r=>r.date.slice(0,7)===period),through=period==='all'?all:all.filter(r=>r.date.slice(0,7)<=period)
 const opening=snapshot(all,before),closing=snapshot(all,through)
 const revenue=sum(rows,'sales'),receipts=sum(rows,'receipts'),capex=sum(rows,'investment'),cost=sum(rows,'cost'),rawSteel=sum(rows,'steel')
 const inventoryChange=closing.inventory-opening.inventory,arChange=closing.ar-opening.ar,opex=cost-capex,expense=opex-inventoryChange
 const ebitda=sum(rows,'ebitda'),depreciation=closing.depreciation-opening.depreciation,operatingProfit=ebitda-depreciation,interestExpense=sumFin(rows,'interestExpense'),interestPaid=sumFin(rows,'interestPaid'),loanDraw=sumFin(rows,'draw'),equityContribution=sumFin(rows,'equity'),principalPaid=sumFin(rows,'principalPaid'),interestPayableChange=closing.interestPayable-opening.interestPayable,profit=operatingProfit-interestExpense,cfo=receipts-opex-interestPaid,cff=loanDraw+equityContribution-principalPaid,net=sum(rows,'net')+cff-interestPaid,indirect=profit+depreciation-arChange-inventoryChange+interestPayableChange
 const safetyCorrectiveSpend=rows.reduce((n,r)=>n+(r.hse?.actionSpend||0),0)
 const groups=Object.fromEntries(budgetGroups.map(([id,,keys])=>[id,keys.reduce((a,k)=>a+sum(rows,k),0)]))
 const contiguous=all.every((r,i)=>!i||r.index===all[i-1].index+1)
 return {count:rows.length,recorded:all.length,expected:g.rows?.length??all.length,partial:all.length!==(g.rows?.length??all.length)||!contiguous,begin:all[0]?.date??null,end:through.at(-1)?.date??null,revenue,receipts,capex,cost,rawSteel,opex,expense,inventoryChange,arChange,ebitda,depreciation,operatingProfit,interestExpense,interestPaid,loanDraw,equityContribution,principalPaid,interestPayableChange,profit,cfo,cff,net,indirect,reconcile:cfo-indirect,safetyCorrectiveSpend,operatingDifference:revenue-expense-ebitda,cashDifference:cfo-capex+cff-net,groups,opening,closing}
}
const aggregate=(items,keys)=>Object.fromEntries(keys.map(k=>[k,items.reduce((a,x)=>a+(x[k]||0),0)]))
export function corporateStatement(c,period='all'){
 const plants=c.mills.map(g=>plantStatement(g,period)),first=plants[0]
 const scalar=Object.keys(first).filter(k=>typeof first[k]==='number')
 return {...aggregate(plants,scalar),partial:plants.some(p=>p.partial),begin:plants.map(p=>p.begin).filter(Boolean).sort()[0]??null,end:plants.map(p=>p.end).filter(Boolean).sort().at(-1)??null,groups:aggregate(plants.map(p=>p.groups),Object.keys(first.groups)),opening:aggregate(plants.map(p=>p.opening),Object.keys(first.opening)),closing:aggregate(plants.map(p=>p.closing),Object.keys(first.closing)),plants}
}
export function saveFinanceBudget(g,period,values){
 if(!/^20\d\d-(0[1-9]|1[0-2])$/.test(period))return false
 const budget={}
 for(const [id] of budgetGroups){const v=values[id];if(v===''||v==null)continue;const a=Number(v);if(!Number.isFinite(a)||a<0||a>1e9)return false;budget[id]=Math.round(a)}
 g.financeBudgets??={};g.financeBudgets[period]=budget;return true
}
function budgetValue(c,scope,period,id){
 if(period==='all')return null
 if(scope!=='corporate')return c.mills[Number(scope)].financeBudgets?.[period]?.[id]??null
 const b=c.mills.map(m=>m.financeBudgets?.[period]?.[id]);return b.every(finite)?b.reduce((a,x)=>a+x,0):null
}
export function financeCSV(c,scope,period){
 const d=scope==='corporate'?corporateStatement(c,period):plantStatement(c.mills[Number(scope)],period)
 const rows=[['Scope',scope==='corporate'?'Corporate consolidated':names[Number(scope)]],['Period',period],['Currency','USD'],['Recorded plant-shifts',d.count],['Partial history',d.partial?'Yes':'No'],['Statement','Line item','Value'],['Income statement','Revenue',d.revenue],['Income statement','Operating cash expenses',-d.opex],['Expense detail','Safety corrective spend (included)',d.safetyCorrectiveSpend],['Income statement','Change in finished inventory',d.inventoryChange],['Income statement','EBITDA',d.ebitda],['Income statement','Depreciation',-d.depreciation],['Income statement','Operating profit',d.operatingProfit],['Income statement','Interest expense',-d.interestExpense],['Income statement','Profit before tax',d.profit],['Cash flow','Receipts',d.receipts],['Cash flow','Operating payments',-d.opex],['Cash flow','Interest paid',-d.interestPaid],['Cash flow','Cash from operations',d.cfo],['Cash flow','Capital purchases',-d.capex],['Cash flow','Loan proceeds',d.loanDraw],['Cash flow','Owner contributions',d.equityContribution],['Cash flow','Principal repayment',-d.principalPaid],['Cash flow','Cash from financing',d.cff],['Cash flow','Net cash change',d.net],...Object.entries(d.closing).map(([k,v])=>['Ending balance sheet',k,v]),['Reconciliation','Cash from operations difference',d.reconcile],['Budget','Department','Target','Actual','Remaining'],...budgetGroups.map(([id,label])=>{const v=budgetValue(c,scope,period,id);return ['Budget',label,v??'',d.groups[id],finite(v)?v-d.groups[id]:'']})]
 const cell=v=>'"'+String(typeof v==='number'?Math.round(v*100)/100:v??'').replaceAll('"','""')+'"'
 return rows.map(r=>r.map(cell).join(',')).join('\r\n')
}
const row=(name,value,cls='')=>'<div class="fyStatementRow '+cls+'"><span>'+esc(name)+'</span><b>'+money(value)+'</b></div>'
const card=(name,value)=>'<div><small>'+esc(name)+'</small><b class="'+(value<0?'fyNegative':'')+'">'+money(value)+'</b></div>'
const panel=(title,content)=>'<section class="fyStatement"><h3>'+title+'</h3>'+content+'</section>'
export function financePanel(c,scope,period,locked,feedback=''){
 const d=scope==='corporate'?corporateStatement(c,period):plantStatement(c.mills[Number(scope)],period),b=d.closing
 const current=stamp(c.mills[0]).slice(0,7),months=[...new Set([current,...c.mills.flatMap(g=>(g.history||[]).filter(r=>typeof r.date==='string').map(r=>r.date.slice(0,7)))])].sort().reverse()
 const opts=(values,selected)=>values.map(([v,l])=>'<option value="'+v+'" '+(String(v)===String(selected)?'selected':'')+'>'+esc(l)+'</option>').join('')
 const coverage=d.partial?'Partial historical coverage: some imported shifts lack raw financial fields. Statements include only available records; do not treat reconciliation as complete.':d.recorded?('Recorded coverage begins '+d.begin+'; ending position '+(d.end||'before selected period')+'.'):'No closed financial records yet.'
 const p=scope==='corporate'?d.plants:[]
 const enabled=scope!=='corporate'&&period!=='all'&&!locked
 return '<details id="fyFinance" class="fyCorporateFinance"><summary>Enterprise finance · Statements and budgets</summary><div class="fyFinanceTitle"><div><small>FINANCIAL MANAGEMENT</small><h3>'+esc(scope==='corporate'?'Consolidated company':names[Number(scope)])+'</h3></div><b>USD · Simulation accounting</b></div><div class="row fyFinanceFilters"><label>Reporting scope <select id="fyFinanceScope">'+opts([['corporate','Corporate consolidated'],['0',names[0]],['1',names[1]]],scope)+'</select></label><label>Period <select id="fyFinancePeriod">'+opts([['all','Campaign to date'],...months.map(x=>[x,x])],period)+'</select></label><button id="fyFinanceExport">Export statements CSV ↓</button></div><p class="'+(d.partial?'alert':'muted')+'">'+esc(coverage)+' '+d.count+' closed plant-shifts in this reporting period.</p>'+
 '<div class="fyFinanceKPIs">'+card('Revenue',d.revenue)+card('Profit before tax',d.profit)+card('Net cash flow',d.net)+card('Ending cash position',b.cash)+'</div>'+
 '<div class="fyStatements">'+panel('Income statement · selected period',row('Invoiced revenue',d.revenue)+row('Steel, labor and operating cash expenses',-d.opex)+row('Change in finished inventory',d.inventoryChange)+row('EBITDA',d.ebitda,'total')+row('Project depreciation',-d.depreciation)+row('Operating profit',d.operatingProfit,'total')+row('Interest expense',-d.interestExpense)+row('Profit before tax',d.profit,'total'))+
 panel('Cash flow · selected period',row('Customer receipts',d.receipts)+row('Operating payments',-d.opex)+row('Interest paid',-d.interestPaid)+row('Cash from operations',d.cfo,'total')+row('Capital purchases',-d.capex)+row('Loan proceeds',d.loanDraw)+row('Owner contributions',d.equityContribution)+row('Principal repayments',-d.principalPaid)+row('Cash from financing',d.cff,'total')+row('Net cash change',d.net,'total')+row('Opening net cash position',d.opening.cash)+row('Closing net cash position',b.cash,'total'))+
 panel('Balance sheet · ending position',row(scope==='corporate'?'Cash available (plant sum)':'Cash available',b.liquid)+row('Accounts receivable',b.ar)+row('Finished inventory (steel cost)',b.inventory)+row('Net recorded capital assets',b.netBook)+row('Total modeled assets',b.assets,'total')+row(scope==='corporate'?'Unfunded requirements (plant sum)':'Unfunded cash requirement',b.funding)+row('Loan principal outstanding',b.debt)+row('Interest payable',b.interestPayable)+row('Opening equity (derived)',b.openingEquity)+row('Contributed equity',b.contributedEquity)+row('Cumulative retained profit',b.retained)+row('Total liabilities + equity',b.liabilitiesEquity,'total'))+'</div>'+
 '<section class="fyStatement fyReconciliation"><h3>Profit-to-cash reconciliation</h3>'+row('Profit before tax',d.profit)+row('Add depreciation',d.depreciation)+row('Change in receivables',-d.arChange)+row('Change in finished inventory',-d.inventoryChange)+row('Change in interest payable',d.interestPayableChange)+row('Calculated operating cash flow',d.indirect,'total')+row('Actual operating cash flow',d.cfo)+row('Cash reconciliation difference',d.reconcile)+row('Balance sheet difference',b.balanceDifference)+'<p>Unfunded cash requirement is a modeled funding gap, not a loan. Opening cash is zero relative to the simulation start. Coil stock and managed component packs are consigned; consumed steel and issued parts are charged, plus supplier freight on receipt. Project depreciation is straight-line over five years. Treasury transactions post actual simulated debt, equity, interest expense and interest payable; unfunded deficits are distinguished from loan balances. No tax, payroll liabilities or unsupported physical asset values are invented. '+(d.partial?'Imported coverage may produce a nonzero difference.':'A zero difference indicates the available records reconcile.')+'</p></section>'+
 (scope==='corporate'?'<section class="fyStatement"><h3>Plant contributions · selected period</h3><div class="scroll"><table><tr><th>Plant</th><th>Revenue</th><th>EBITDA</th><th>Profit before tax</th><th>Net cash change</th><th>Debt outstanding</th><th>Ending funding gap</th></tr>'+p.map((v,i)=>'<tr><td>'+esc(names[i])+'</td><td>'+money(v.revenue)+'</td><td>'+money(v.ebitda)+'</td><td>'+money(v.profit)+'</td><td>'+money(v.net)+'</td><td>'+money(v.closing.debt)+'</td><td>'+money(v.closing.funding)+'</td></tr>').join('')+'</table></div><p>Both mills share the same calendar. Consolidation sums both plants; cash balances and funding gaps remain separately visible because no cash sweep is modeled. Physical transfers of consigned coils and spare packs incur origin freight only; no intercompany sales or invoices are created.</p></section>':'')+
 '<section class="fyStatement"><h3>Recorded safety corrective spend</h3>'+row('Included in operating expenses',d.safetyCorrectiveSpend)+'<p>The modeled safety budget posts when the assigned corrective work is completed.</p></section><section class="fyStatement"><h3>Financing expense · selected period</h3>'+row('Accrued interest expense',d.interestExpense)+row('Interest paid',d.interestPaid)+row('Principal repayments',d.principalPaid)+'<p>Treasury financing is distinguished from operating and capital department budgets.</p></section>'+
 '<section class="fyStatement"><h3>Department budget vs actual</h3><p>'+(scope==='corporate'?'Consolidated budget appears once both plants have set a category budget.':period==='all'?'Choose a month to set departmental budgets.':'Enter the monthly spending target for this plant. Blank means unset; budgets are monitoring targets, not hard spending controls.')+'</p>'+(feedback?'<p class="note" role="status">'+esc(feedback)+'</p>':'')+'<div class="scroll"><table><tr><th>Department</th><th>Budget</th><th>Actual spending</th><th>Remaining / (over)</th></tr>'+budgetGroups.map(([id,label])=>{const v=budgetValue(c,scope,period,id),actual=d.groups[id];return '<tr><td>'+esc(label)+'</td><td>'+(enabled?'<input aria-label="'+esc(label)+' budget" data-finbudget="'+id+'" type="number" min="0" max="1000000000" step="1" value="'+(v??'')+'" placeholder="Unset">':money(v))+'</td><td>'+money(actual)+'</td><td class="'+(finite(v)&&actual>v?'fyNegative':'')+'">'+money(finite(v)?v-actual:null)+'</td></tr>'}).join('')+'</table></div>'+(enabled?'<button id="fySaveBudget" class="primary">Save monthly budgets</button>':'')+'</section></details>'
}
