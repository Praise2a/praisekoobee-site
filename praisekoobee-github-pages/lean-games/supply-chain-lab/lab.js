const $=id=>document.getElementById(id),f=n=>n.toLocaleString('en-CA',{maximumFractionDigits:1}),money=n=>'$'+f(Math.round(n)),pct=x=>f(x*100)+'%',gname=i=>grades[i].id
const table=(h,rows)=>'<div class="scroll"><table><thead><tr>'+h.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const cards=items=>'<div class="metrics">'+items.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div>'
const btn=(label,cmd)=>'<button onclick="'+cmd+'">'+label+'</button>',opts=(arr,i)=>arr.map((v,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+v+'</option>').join('')
const pick=(id,arr,i,fn='')=>'<select aria-label="'+id+'" id="'+id+'" onchange="'+fn+'">'+opts(arr,i)+'</select>'
const note=(msg,warning=false)=>'<div class="note '+(warning?'warn':'')+'">'+msg+'</div>'
const modes=['Daily reorder','Weekly review','Manual only'],priorities=['Oldest due first','Highest penalty first','Smallest balance first'],names=['Inventory','Purchasing','Customers','Forecast & EOQ','Policy optimizer','Cost & audit','Model guide']
let s,p=initialPolicy(),page=0,playing=false,timer,grade=0,level=95,ranking=[],manualLane=1,manualGrade=0,manualQty=40,baseline
function notify(t){$('message').textContent=t}
function graph(series,labels,colors){
 let n=series[0].length,max=Math.max(1,...series.flat()),x=i=>65+610*i/Math.max(1,n-1),y=v=>195-145*v/max
 return '<svg role="img" aria-label="'+labels.join(', ')+'" viewBox="0 0 710 230"><g font-family="system-ui" font-size="13" fill="#416071">'+seq(5,i=>'<path stroke="#dee7eb" d="M65 '+y(i*max/4)+'H675"/><text x="56" text-anchor="end" y="'+(y(i*max/4)+4)+'">'+f(i*max/4)+'</text>').join('')+series.map((v,j)=>'<text x="'+(65+j*200)+'" y="25" fill="'+colors[j]+'">● '+labels[j]+'</text><polyline fill="none" stroke="'+colors[j]+'" stroke-width="2.6" points="'+v.map((t,i)=>x(i)+','+y(t)).join(' ')+'"/>'+v.map((t,i)=>'<circle cx="'+x(i)+'" cy="'+y(t)+'" r="2.3" fill="'+colors[j]+'"><title>Period '+(i+1)+' · '+labels[j]+' · '+f(t)+'</title></circle>').join('')).join('')+seq(n,i=>i%Math.ceil(n/8)?'':'<text x="'+x(i)+'" y="216" text-anchor="middle">'+(i+1)+'</text>').join('')+'</g></svg>'
}
window.paint=(move=false)=>{
 if(move)window.plant?.focus($('camera').value)
 let out=s.log.at(-1)?.shipped||0
 window.plant?.update({call:s.log.length&&score(s).back?'stock':'',running:playing&&out>0,rate:Math.max(.4,out/55),unsafe:false,values:{},readingStation:$('camera').value,reading:out+' t',crossing:playing?crossing:0})
}
let crossing=0
function load(i,seed){
 stop();s=init(seed,i);ranking=[];baseline=trial(seed,i,initialPolicy());page=0
 $('scenario').value=i;$('seed').value=seed;$('goal').innerHTML='<b>'+cases[i][0]+'</b> · '+cases[i][1]
 notify('Choose a policy below or run the default plan.');render();paint(true)
}
function stop(){clearTimeout(timer);playing=false}
function move(n,auto=false){
 if(!auto)stop()
 let old=score(s).back
 for(let i=0;i<n&&s.day<N;i++)step(s,p)
 notify('')
 if(s.day===N){stop();notify('Quarter complete. Review Cost & audit or replay the same seed.')}
 else if(auto&&$('stop').checked&&!old&&score(s).back){stop();notify('Paused at a shortage. Check Purchasing for earlier deliveries or resume.')}
 render()
 if(playing)timer=setTimeout(()=>move(1,true),+$('speed').value)
}
function render(){
 let a=score(s),d=s.day,m=cases[s.scenario],last=s.log.at(-1),held=s.po.filter(o=>!o.received&&o.eta>o.due),inc=sum(s.po.filter(o=>!o.received).map(o=>o.qty))
 $('day').textContent='DAY '+String(d).padStart(2,'0')+' / 90   ·   '+(d===N?'CLOSED':playing?'RUNNING':d?'PAUSED':'READY')
 $('line').textContent=(last?.shipped||0)+' t shipped today'
 $('progress').value=d
 $('run').textContent=playing?'Ⅱ Pause':d&&d<N?'▶ Resume':'▶ Run mill'
 for(let id of ['run','week','step','end'])$(id).disabled=d===N
 $('headline').textContent=d===N?(a.fill>=m[2]&&a.capital<=m[3]?'Both targets met':'Targets missed'):a.back?a.back+' t overdue':held.length?held.length+' delayed deliveries':d?'Orders current':'Plan the next 90 days'
 $('coach').textContent='Target '+pct(m[2])+' same-day fill and average stock ≤ '+money(m[3])+'. '+(a.back?(last.shipped>=last.capacity?'Mill at capacity. Review overtime and order priority.':'Material shortage. Review overdue grades, then expedite or buy locally.'):held.length?'A carrier revised its arrival. Compare days of cover with the next receipt.':d?'Today’s demand was '+last.booked+' t. Received '+last.received+' t.':'Start with Run mill. Pause to change batch sizes, switch suppliers or expedite a shipment.')
 $('kpi').innerHTML=cards([['On hand',sum(s.stock)+' t'],['In transit',inc+' t'],['Same-day fill',d?pct(a.fill):'—'],['Orders OTIF',d?pct(a.otif):'—'],['Avg. stock value',d?money(a.capital):'—'],['Decision cost',money(a.cost)]])
 $('tabs').innerHTML=names.map((v,i)=>'<button aria-pressed="'+(page===i)+'" onclick="go('+i+')">'+v+'</button>').join('')
 $('work').innerHTML=[inventory,purchasing,customers,planning,optimizer,audit,guide][page]()
 paint()
}
function go(i){stop();page=i;render()}
function change(fn,msg='Plan updated. Changes apply to future decisions.'){
 stop()
 try{fn();notify(msg);ranking=[]}catch(e){notify(e.message);alert(e.message)}
 render()
}
function policy(i,key,value){
 change(()=>{
 if(typeof value==='string'&&!value.trim())throw Error('Enter a whole-tonne value before changing the policy.')
 let next={...p.items[i],[key]:+value},l=lanes[next.lane]
 if(key==='lane')next.qty=Math.min(l.max,Math.max(l.min,roundLot(next.qty,l.lot)))
 if(!Number.isInteger(next.rop)||next.rop<0||next.rop>2000||next.qty<l.min||next.qty>l.max||next.qty%l.lot)throw Error('Use a trigger of 0–2,000 whole tonnes and a lot of '+l.min+'–'+l.max+' t in multiples of '+l.lot+'.')
 p.items[i]=next;s.actions.push([s.day,gname(i),key,next[key]])
 })
}
function inventory(){
 let rows=grades.map((g,i)=>{
 let b=balance(s,i),v=p.items[i],l=lanes[v.lane]
 const input=key=>'<input aria-label="'+g.id+' '+key+'" type="number" value="'+v[key]+'" step="'+(key==='qty'?l.lot:1)+'" onchange="policy('+i+',\''+key+'\',this.value)">'
 return ['<b>'+g.id+'</b> · '+g.name,s.stock[i],b.inbound,b.back,b.pos,f(s.stock[i]/g.rate),pick('supplier'+i,lanes.map(l=>l.name),v.lane,'policy('+i+',\'lane\',this.value)'),input('rop'),input('qty')]
 })
 return '<small>01 &nbsp; / &nbsp; REPLENISHMENT</small><h2>Coil yard &amp; production plan</h2><div class="row">'+[['mode','Review rule',modes],['priority','Dispatch priority',priorities],['ot','Extra capacity',['None','+10 t/day','+20 t/day','+40 t/day incl. partner']]].map(([key,name,arr])=>'<label>'+name+pick(key,arr,key==='ot'?p.ot===40?3:p.ot/10:p[key],'setRule(\''+key+'\',this.value)')+'</label>').join('')+'</div><p>'+['At each day close, issue one batch per grade if its stock position is at or below the trigger.','Every seventh day, order up to trigger + batch, rounded to a legal supplier lot and capped at one shipment.','Automatic ordering is off. Release purchase orders in Purchasing.'][p.mode]+' Existing orders stay in transit.</p>'+table(['Grade','Stock t','Inbound','Late t','Position','Cover d','Source','Trigger t','Batch t'],rows)+'<p>Position = stock + inbound − backlog. Cover uses base daily demand. Rail lots 60–240 t in 20 t steps. Truck lots 10–80 t in 10 t steps. The first 20 extra tonnes cost $94/t in overtime. A nearby partner can convert up to 20 more at $180/t using your coils.</p>'+ (s.log.length?graph(['stock','booked','back'].map(k=>s.log.map(v=>v[k])),['Stock t','Demand t','Overdue t'],['#096962','#2265a2','#cd5b27']):note('Start with 585 t on hand. The mill can process 68 t/day. Check Forecast & EOQ to size your first order.'))
}
function setRule(k,v){change(()=>{p[k]=k==='ot'?[0,10,20,40][+v]:+v;s.actions.push([s.day,'Policy',k,p[k]])})}
function place(){let i=+$('buyGrade').value,l=+$('buyLane').value,q=+$('buyQty').value;change(()=>{buy(s,i,l,q,'Manual');manualGrade=i;manualLane=l;manualQty=q},'Purchase order released. See the register below.')}
function purchasing(){
 let open=s.po.filter(o=>!o.received)
 return '<h2>Procurement desk</h2>'+table(['Route','Transit','Delay risk','Min / max','Lot step','Freight','Premium / t'],lanes.map(l=>[l.name,l.days+' d',pct(l.delay)+' · +'+l.extra+' d',l.min+' / '+l.max,l.lot,money(l.fee),money(l.premium)]))+
 (s.day<N?'<div class="row"><label>Grade'+pick('buyGrade',grades.map(g=>g.id+' · '+money(g.price)+'/t'),manualGrade)+'</label><label>Route'+pick('buyLane',lanes.map(l=>l.name),manualLane)+'</label><label>Tonnes<input id="buyQty" type="number" value="'+manualQty+'"></label>'+btn('Release order','place()')+'</div>':'')+
 '<h3>Inbound shipments · '+open.length+'</h3><p>Emergency transfer buys next-day arrival. The fee includes handling and truck transport. Red dates indicate delays.</p>'+table(['PO','Grade','Route','Tonnes','Due','Arrival','Action'],open.map(o=>[o.id,gname(o.i),lanes[o.lane].name,o.qty,o.due,o.eta>o.due?'<b class="bad">'+o.eta+'</b>':o.eta,o.eta>s.day+1&&!o.rush&&s.day<N?btn('Expedite · '+money(900+85*o.qty),'change(()=>rush(s,s.po['+(o.id-1)+']))'):'—']))+
 '<h3>Supplier performance</h3>'+table(['Source','Delivered','On time','Avg. lead','Expedited','Overdue open'],lanes.map((l,i)=>{let v=s.po.filter(o=>o.lane===i),r=v.filter(o=>o.received);return [l.name,r.length,r.length?pct(r.filter(o=>o.received<=o.due).length/r.length):'—',r.length?f(avg(r.map(o=>o.received-o.day)))+' d':'—',v.filter(o=>o.rush).length,v.filter(o=>!o.received&&o.due<=s.day).length]}))+
 '<h3>Purchase order register</h3>'+table(poHead,poRows().reverse())+btn('Export POs','download(0)')
}
const poHead=['PO','Grade','Source','Released','Qty t','Due','ETA','Received','Reason','Rush CAD','Committed CAD']
function poRows(){return s.po.map(o=>[o.id,gname(o.i),lanes[o.lane].name,o.day,o.qty,o.due,o.eta,o.received||'Open',o.reason,o.rush,o.rush+lanes[o.lane].fee+o.qty*(grades[o.i].price+lanes[o.lane].premium)])}
const orderHead=['Due day','Customer','Grade','Ordered','On time','Balance','Completed','Delay d']
function orderRows(){return s.orders.map(o=>[o.d,grades[o.i].customer,gname(o.i),o.q,o.now,o.left,o.done||'Open',(o.done||s.day)-o.d])}
function customers(){
 return '<h2>Customer commitments</h2><p>Each customer places one order per day, due that day. Partial dispatches count toward fill. Only complete on-time orders count toward OTIF.</p>'+table(['Customer','Grade','Late CAD/t/day','Demand t','Fill','OTIF','Overdue t'],grades.map((g,i)=>{let r=s.orders.filter(o=>o.i===i),q=sum(r.map(o=>o.q));return [g.customer,g.id,g.late,q,q?pct(sum(r.map(o=>o.now))/q):'—',q?pct(r.filter(o=>o.done===o.d).length/r.length):'—',balance(s,i).back]}))+'<h3>Sales order register</h3>'+table(orderHead,orderRows().reverse())+btn('Export orders','download(1)')
}
function historyFor(i){return seq(56,j=>demand(s.seed,j-55,i,s.scenario)).concat(s.orders.filter(o=>o.i===i).map(o=>o.q)).slice(-56)}
function recommended(i,lane){return stats(historyFor(i),lane,level/100,i)}
function applyEOQ(i){
 let {qty,rop}=recommended(i,p.items[i].lane)
 change(()=>{Object.assign(p.items[i],{qty,rop});p.mode=0;s.actions.push([s.day,'EOQ',gname(i),rop+'/'+qty]);page=0})
}
function planning(){
 let x=historyFor(grade),v=forecast(x),a=recommended(grade,p.items[grade].lane)
 let spend=grades.map((g,i)=>({i,v:g.price*avg(historyFor(i))*365})).sort((a,b)=>b.v-a.v),total=sum(spend.map(o=>o.v)),c=0
 return '<h2>Demand planning</h2><div class="row"><label>Grade'+pick('forecastGrade',grades.map(g=>g.id),grade,'grade=+this.value;render()')+'</label><label>Cycle service target'+pick('level',[90,95,98,99].map(t=>t+'%'),[90,95,98,99].indexOf(level),'level=[90,95,98,99][this.value];render()')+'</label></div><p>Rolling 56 days of customer demand, including pre-quarter history. Forecasts use bookings, so shortages do not suppress demand.</p>'+graph([x],['Daily bookings · t'],['#096962'])+
 table(['Model','Next day t','Bias t','MAE t','WAPE'],v.map(t=>[t.name,f(t.next),f(t.bias),f(t.mae),pct(t.wape)]))+note('Lowest mean absolute error over 21 one-day forecasts · '+v[0].name+'. Positive bias means overforecasting. Known future disruptions are excluded.')+
 '<h3>Economic order quantity &amp; safety stock · '+lanes[p.items[grade].lane].name+'</h3>'+cards([['Mean t/day',f(a.m)],['Demand SD',f(a.sigma)],['Expected lead',f(a.lead)+' d'],['Safety stock',a.buffer+' t'],['Trigger',a.rop+' t'],['Raw EOQ',f(a.raw)+' t'],['Legal batch',a.qty+' t']])+btn('Apply to '+gname(grade)+' & use daily review','applyEOQ('+grade+')')+'<p>Cycle service estimates the chance of avoiding a stockout during lead time. It differs from the share of tonnes shipped on time. The EOQ assumes stable usage. Check the result in the optimizer.</p>'+
 '<h3>ABC inventory analysis</h3>'+table(['Grade','Annual usage value','Share','Cumulative','Class'],spend.map(o=>{let t=c<.8?'A':c<.95?'B':'C';c+=o.v/total;return [gname(o.i),money(o.v),pct(o.v/total),pct(c),t]}))+'<p>Items are ranked by annualized usage value. The item crossing 80% stays in A and the one crossing 95% stays in B. Some classes may be empty.</p>'
}
function optimize(){
 let sc=s.scenario,m=cases[sc],plans=[['Current',structuredClone(p)],['Default',initialPolicy()]]
 for(let lane of [0,1,2])for(let factor of [.82,1,1.18,1.4])for(let ot of [0,20,40]){
 let q=initialPolicy();q.ot=ot;q.priority=p.priority
 q.items.forEach((v,i)=>{
 let j=lane===2?+(i===1):lane,l=lanes[j],x=seq(56,t=>demand(s.seed,t-55,i,sc)),a=stats(x,j,.95,i)
 v.lane=j;v.rop=Math.ceil(a.rop*factor);v.qty=Math.min(l.max,Math.max(l.min,roundLot(a.qty*.67,l.lot)))
 })
 plans.push([['Rail','Truck','P52 truck'][lane]+' ×'+factor+' · OT '+ot,q])
 }
 ranking=plans.map(([name,q])=>{
 let runs=seq(12,i=>trial(s.seed+i,sc,q)),prices=runs.map(t=>t.cost),cost=avg(prices),fill=avg(runs.map(t=>t.fill)),capital=avg(runs.map(t=>t.capital)),passes=runs.filter(t=>t.fill>=m[2]&&t.capital<=m[3]).length
 return {name,q,cost,fill,capital,passes,high:prices.sort((a,b)=>a-b)[10],met:passes>=10}
 }).sort((a,b)=>b.met-a.met||(a.met?a.cost-b.cost:b.passes-a.passes||a.cost-b.cost))
 render()
}
function applyPlan(i){
 if(s.day||s.po.length){if(!confirm('Replay from day 0 with this plan? Current orders and records will be cleared.'))return}
 p=structuredClone(ranking[i].q);load(s.scenario,s.seed)
}
function optimizer(){
 let best=ranking[0]
 return '<h2>Compare replenishment plans</h2><p>Replay 38 plans across 12 paired quarters each, starting at seed '+s.seed+'. Each trial starts on day 0 with opening inventory and no manual interventions. Compare the current rules, baseline and daily policies with different triggers, freight routes and overtime limits.</p>'+btn('Run 456 simulated quarters','optimize()')+
 (best?note((best.met?'Lowest average decision cost among qualifying plans · ':'No plan met both targets in 10 of 12 runs. Best observed pass count · ')+best.name+' · '+best.passes+'/12. '+best.q.items.map((v,i)=>gname(i)+' trigger '+v.rop+' / lot '+v.qty+' t').join(' · '),!best.met)+
 table(['Rule','Mean cost','P90 cost','Mean fill','Mean stock','Passes','Replay'],ranking.map((v,i)=>[v.name,money(v.cost),money(v.high),pct(v.fill),money(v.capital),v.passes+'/12',btn('Use plan','applyPlan('+i+')')])):'')+
 '<p>Multipliers scale the estimated 95% reorder point from pre-quarter data. Candidate lots are two-thirds of the supplier-constrained EOQ rounded up to a legal lot. OT shows total extra tonnes per day including subcontracting above 20 t. P90 uses nearest rank. This finite search gives a comparison within the tested set. Test a new seed before adopting a policy.</p>'
}
const logHead=['Day','Inbound','Booked','Shipped','On time','Stock','Backlog','Stock CAD','Capacity','Peak t','Decision cost to date','H36','P52','G90']
function logRows(){return s.log.map(v=>[v.d,v.received,v.booked,v.shipped,v.onTime,v.stock,v.back,v.value,v.capacity,v.peak,v.cost.toFixed(2),...v.levels])}
function download(i){
 let [head,rows,title]=[[poHead,poRows(),'Purchases'],[orderHead,orderRows(),'Customers'],[logHead,logRows(),'Daily-ledger']][i],a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([[head,...rows].map(row=>row.join(',')).join('\r\n')],{type:'text/csv'}));a.download=title+'-'+s.seed+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function audit(){
 let a=score(s),labels=['Freight','Source premiums','Carrying cost','Overflow storage','Late orders','Overtime','Subcontracting','Emergency transfers']
 let recon=grades.map((g,i)=>{let receipts=sum(s.po.filter(o=>o.i===i&&o.received).map(o=>o.qty)),shipped=sum(s.orders.filter(o=>o.i===i).map(o=>o.q-o.left));return [g.id,g.stock,receipts,shipped,s.stock[i],g.stock+receipts-shipped-s.stock[i]]})
 return '<small>NORTHLINE · OPERATIONS REVIEW · SEED '+s.seed+' · DAY '+s.day+'</small><h2>'+cases[s.scenario][0]+'</h2>'+btn('Print operations report','window.print()')+btn('Daily CSV','download(2)')+
 (s.day===N?note('Against the same-seed default, decision cost is '+money(Math.abs(a.cost-baseline.cost))+(a.cost>baseline.cost?' higher':' lower or equal')+' and fill changed by '+f((a.fill-baseline.fill)*100)+' percentage points. Unshipped orders total '+a.back+' t. Check closing inventory and open commitments before claiming savings.'):note('Interim report. Finish the quarter for a comparison with the default policy.'))+
 '<div class="pair"><div><h3>Decision cost · CAD</h3>'+table(['Component','Amount'],Object.values(s.cost).map((v,i)=>[labels[i],money(v)]).concat([['Total',money(a.cost)]]))+'</div><div><h3>Procurement exposure</h3>'+table(['Measure','Value'],[['Base material ordered',money(s.spent)],['Open material at base',money(sum(s.po.filter(o=>!o.received).map(o=>o.qty*grades[o.i].price)))],['Closing stock',money(sum(s.stock.map((v,i)=>v*grades[i].price)))],['Overdue tonnes',a.back],['Mill utilization',s.day?pct(sum(s.log.map(l=>l.shipped))/sum(s.log.map(l=>l.capacity))):'—']])+'<p>Base purchases are commitments, separate from controllable costs. There is no terminal salvage credit. Backlog charges end on day 90.</p></div></div>'+
 '<h3>Stock reconciliation · tonnes</h3>'+table(['Grade','Opening','Received','Shipped','Closing','Variance'],recon)+
 '<h3>Closing policy · '+modes[p.mode]+' · '+priorities[p.priority]+' · OT '+p.ot+' t/day</h3>'+table(['Grade','Route','Trigger','Lot'],p.items.map((v,i)=>[gname(i),lanes[v.lane].name,v.rop,v.qty]))+
 '<h3>Interventions</h3>'+table(['Day','Area','Change','Value'],s.actions)+'<h3>Daily ledger</h3>'+table(logHead,logRows().reverse())
}
function guide(){
 return '<h2>Run your first quarter</h2><ol><li>Run seven days. Compare the inbound tonnes and stock position for each grade.</li><li>When an order is late, check whether production hit capacity. Add overtime only when material is available. For a stock shortage, compare emergency transfer with local purchasing.</li><li>Finish the quarter. Review service, decision costs and open obligations. Export the ledgers before restarting.</li><li>Use the optimizer to replay a stronger plan. Change the seed to test another set of conditions.</li></ol><h3>Operating assumptions</h3>'+table(['Grade','Opening t','Mean t/day','Noise SD','Base CAD/t','Late CAD/t/day'],grades.map(g=>[g.id,g.stock,g.rate,g.sd,g.price,g.late]))+
 '<p>Each calendar day starts with inbound receipts. Three customers book same-day demand. The mill converts one tonne of coil into one tonne shipped, subject to grade availability and shared capacity. Unfilled balances carry forward. Outbound transit, yield loss, setup time and finished goods are excluded. The mill view shows activity and daily throughput, not a physical routing model.</p><p>Demand is rounded normal noise around 78% of base on days 0 and 1 of each seven-day cycle and 108.8% otherwise, with a one-tonne floor. The pipeline contract adds 18 t/day. Delay draws are shared by orders on the same route, grade and release date. Suppliers confirm revised delivery dates at release. Automatic orders are placed after dispatch, through day 89. Manual purchases are available between days.</p><h3>Cost and service</h3><p>Holding = closing stock value × 24% / 365. Overflow = $12 per tonne above 850 at morning receipt. Unfilled tonnes incur daily grade penalties until shipped. Rail and truck charges post at release. Expedite costs $900 + $85/t. Same-day fill counts tonnes. OTIF counts complete order lines. Average stock value uses daily closing balances.</p><h3>Planning formulas</h3><p>EOQ = √(2 × annual demand × freight / annual holding cost per tonne). Safety stock = z × √(mean lead × daily variance + daily mean² × lead variance), rounded up. Trigger = expected lead demand plus safety stock, rounded up. This normal approximation assumes independent lead times and demand, with no closures. Forecast bias is forecast minus actual. WAPE divides total absolute error by total demand.</p>'+btn('Restore default rules and replay','defaults()')
}
function defaults(){if(confirm('Clear this run and restore default rules?')){p=initialPolicy();load(s.scenario,s.seed)}}
$('scenario').innerHTML=opts(cases.map(v=>v[0]),0)
$('scenario').onchange=()=>{let i=+$('scenario').value;stop();if((s.day||s.po.length)&&!confirm('Start a new scenario? Current orders and history will be cleared.')){$('scenario').value=s.scenario;render();return}load(i,s.seed)}
$('reset').onclick=()=>{if(!$('seed').value||!$('seed').checkValidity())return notify('Use an integer seed from 1 to 999999.');if((s.day||s.po.length)&&!confirm('Replay with the current rules and clear the ledger?'))return;load(s.scenario,+$('seed').value)}
$('run').onclick=()=>{if(playing){stop();notify('Paused. Change the plan or resume.');render()}else{playing=true;crossing=performance.now();move(1,true)}}
$('step').onclick=()=>move(1);$('week').onclick=()=>move(7);$('end').onclick=()=>move(N)
$('camera').onchange=()=>paint(true)
$('work').addEventListener('focusin',e=>{if(playing&&e.target.matches('input,select')){stop();$('run').textContent='▶ Resume';notify('Paused for editing.');paint()}})
load(0,42)
