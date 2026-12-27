import {series,rank,pareto} from './pareto.js?v=labqa1'
import {createFactory} from '../doe-lab/factory.js'
const $=id=>document.getElementById(id)
const names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
const sets=[[6,24,16,12,100,90,3,4],[6,24,16,35,100,90,3,4],[5,16,5,3,100,98,1,1],[6,24,16,12,100,90,13,8],[6,24,22,6,100,90,3,4]]
sets.forEach(a=>a.push(0,0))
sets.push([6,24,16,6,100,90,3,4,6,3])
const labels=['Scheduled days','Hours per day','Planned stops (h/wk)','Weld faults (h/wk)','Ideal tubes / h','Running speed (%)','Running rejects (%)','Start-up scrap / day','Roll changes (h/wk)','Minor stops (h/wk)']
const ranges=[[1,7,1],[.5,24,.5],[0,168,.5],[0,168,.5],[1,100000,1],[1,100,.1],[0,100,.1],[0,100000,1],[0,168,.5],[0,168,.5]]
const fmt=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—'
const pct=v=>Number.isFinite(v)?fmt(v,2)+'%':'—'
const signed=v=>Number.isFinite(v)?(v>0?'+':'')+fmt(v,2):'—'
const metrics=['OEE','OOE','TEEP','Utilization']
const basis=['Planned production','Operations','Calendar','Planned ÷ calendar']
const colors=['#036b61','#165b92','#924a14','#485687']
// Redistribute each weekly stop budget without exceeding any day's remaining hours.
function distribute(total,capacity){
 const shares=capacity.map(()=>0)
 let remaining=total
 for(let pass=0;pass<capacity.length&&remaining>1e-10;pass++){
  const weights=capacity.map((c,i)=>c>shares[i]?0.15+Math.random()**2:0)
  const sum=weights.reduce((a,b)=>a+b,0)
  if(!sum)break
  const amount=remaining
  weights.forEach((w,i)=>{
   const add=Math.min(capacity[i]-shares[i],amount*w/sum)
   shares[i]+=add
   remaining-=add
  })
 }
 return shares
}
function week(input,simulate=false){
 const [days,hours,planned,unplanned,ideal,speed,reject,start,setup,minor]=input
 const ops=days*hours
 if(planned>=ops||planned+unplanned+setup+minor>ops)throw Error('Leave positive planned production time and keep total stops within scheduled hours.')
 const run=ops-planned-unplanned-setup
 const forecast=Math.floor((run-minor)*ideal*speed/100+1e-8)
 if(start>Math.floor(forecast/days)&&run>minor)throw Error('Start-up scrap exceeds planned daily production.')
 const capacity=Array(days).fill((ops-planned)/days)
 function allocate(total){
  const amounts=simulate?distribute(total,capacity):capacity.map(()=>total/days)
  amounts.forEach((v,i)=>capacity[i]=Math.max(0,capacity[i]-v))
  return amounts
 }
 const rolls=allocate(setup),faults=allocate(unplanned),short=allocate(minor)
 const events=[]
 function vary(target,spread){
  return simulate?target+(2*Math.random()-1)*Math.min(target,100-target,spread):target
 }
 const daily=names.map((name,i)=>{
  if(i>=days){
   events.push({unplanned:0,setup:0,minor:0,startup:0,speed:0})
   return [name,0,0,0,0,0,0,0]
  }
  const lost=faults[i]+rolls[i],active=Math.max(0,hours-planned/days-lost)
  const rate=vary(speed,6),rejectRate=vary(reject,reject*.55)
  const made=simulate?Math.floor(capacity[i]*ideal*rate/100+1e-8):Math.floor(forecast*(i+1)/days)-Math.floor(forecast*i/days)
  const scrap=Math.min(made,simulate?Math.round(start*(.4+1.2*Math.random())):start)
  const rejected=Math.floor((made-scrap)*rejectRate/100+1e-8)
  events.push({unplanned:faults[i],setup:rolls[i],minor:short[i],startup:scrap,speed:capacity[i]>1e-8?rate:0})
  return [name,hours,planned/days,lost,active,made,scrap+rejected,made-scrap-rejected]
 })
 const totals=daily.reduce((a,row)=>a.map((x,j)=>x+row[j+1]),Array(7).fill(0))
 const count=totals[4]
 const m=JD.calc.bridge({cal:168,closure:168-ops,planned,unplanned:unplanned+setup,ideal,cast:count,crop:totals[5],down:0})
 return {...m,Utilization:m.ppt/1.68,input,daily,events,totals,ideal,count,planned,unplanned,speed,setup,minor,startup:events.reduce((n,e)=>n+e.startup,0)}
}
let baseline=week(sets[0]),model,timer,day=-1,completed=0,phase="Preview"
const plant=createFactory($('floor'),id=>{if([...$('camera').options].some(o=>o.value===id)){$('camera').value=id;plant.focus(id)}})
$('camera').onchange=()=>plant.focus($('camera').value)
$('camera').onchange()
$('inputs').innerHTML=labels.map((s,i)=>{
 const [min,max,step]=ranges[i]
 return '<label>'+s+'<input type="number" min="'+min+'" max="'+max+'" step="'+step+'" required></label>'
}).join('')
const controls=[...$('inputs').querySelectorAll('input')]
const headers=['Date','Scheduled h','Planned stops h','Faults + setup h','Run h','Made','Rejected','Good']
function table(head,rows){
 return '<div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function timeSteps(m){
 const stages=[['Calendar · TEEP',m.cal],['Operations · OOE',m.ops],['Planned · OEE',m.ppt],['Operating',m.ot],['Net operating',m.nop],['Fully productive',m.fpt]]
 const reasons=['','Off schedule','Planned stops','Availability','Performance','Quality']
 return {stages,reasons}
}
const weight=$('kg')
const tonHeaders=['Stage','Loss category','Lost h','Lost t','Remaining t']
function tonnage(m){
 const {stages,reasons}=timeSteps(m)
 const tph=m.ideal*weight.valueAsNumber/1000
 return stages.map(([stage,h],i)=>{
  const lost=i?Math.max(0,stages[i-1][1]-h):0
  return [stage,reasons[i]||'Starting capacity',lost,lost*tph,h*tph]
 })
}
function tonsPanel(m){
 if(!weight.validity.valid)return '<p role="alert">Enter a positive pipe weight of at least 0.001 kg to calculate metric tons.</p>'
 const rows=tonnage(m),good=rows[5][4]
 const loss=rows[0][4]-good
 return '<div class="tons"><h3>Capacity by stage</h3><p>At the ideal rate of '+fmt(m.ideal,0)+' tubes/h, each hour represents '+fmt(rows[0][4]/m.cal,3)+' t. The default 100 kg is an example. Use the average weight of one tube for this run.</p>'+
 stageCharts(rows.map(r=>[r[0],null,r[4]]),false,[2])+table(tonHeaders,rows.map(([stage,reason,h,t,left],i)=>[stage,reason,i?fmt(h,2):'—',i?'<b>'+fmt(t,2)+'</b>':'—',fmt(left,2)]))+
 '<p class="take"><b>'+fmt(rows[0][4],2)+' t calendar capacity − '+fmt(loss,2)+' t lost = '+fmt(good,2)+' t good output</b></p><p>Lost capacity includes hours the mill was off schedule. Only the quality row measures rejected pipe, including start-up scrap. Remaining tons show capacity after each deduction.</p></div>'
}
weight.oninput=()=>{
 if(model&&hasResults())render()
}
function waterfall(m){
 const {stages,reasons}=timeSteps(m)
 return '<div class="flow">'+stages.map(([name,h],i)=>{
  const loss=i?stages[i-1][1]-h:0
  return '<span>'+name+'</span><div title="'+fmt(loss,2)+' h removed"><i style="width:'+h/(m.cal/100)+'%"></i><em style="width:'+loss/(m.cal/100)+'%"></em></div><b>'+fmt(h,2)+' h</b>'
 }).join('')+horizontalScale(m.cal,'h')+'</div><p>Gold marks time removed at each step. Net and productive hours are ideal-rate equivalents.</p>'+tonsPanel(m)+'<details><summary>Time accounting and formula check</summary>'+
 table(['Stage','Hours','Tube equivalents','% calendar','Loss','Lost h'],stages.map(([key,h],i)=>[key,fmt(h,2),fmt(h*m.ideal,2),pct(h/(m.cal/100)),reasons[i],i?fmt(stages[i-1][1]-h,2):'—']))+
 '<p>Availability = run ÷ planned. Performance = ideal hours earned by all tubes ÷ run hours. Quality = first-pass good ÷ total made. For OOE and TEEP multiply the three factors by the planned share of the relevant time base.</p>'+
 table(['Metric','Planned share','A × P × Q × share','Good hours ÷ base'],[m.ppt,m.ops,m.cal].map((h,i)=>[metrics[i],pct(m.ppt/h*100),pct(m.A*m.P*m.Q/10000*m.ppt/h),pct(m.fpt/h*100)]))+'</details>'
}
const orders=[['A · Standard',60,240,52,1,2,11232,216],['B · Structural',89,180,32,1,2,5040,90],['C · API',114,120,22,2,1,2280,120],['D · Heavy wall',168,90,10,2,1,720,45]]
const orderHeaders=['Pipe','OD mm','Ideal tubes/h','Run h','Roll change h','Failure h','Made','Rejected','Good','Net h','Good h','OEE %','OOE %','TEEP %','OEE pp','OOE pp','TEEP pp']
let mixRows=[],mixExport=[]
$('mix').innerHTML=table([...orderHeaders.slice(0,6),"kg/tube"],orders.map((r,i)=>[...r.slice(0,3),'<input type="number" min="0.5" max="140" step=".5" aria-label="Run hours for '+r[0]+'" value="'+r[3]+'">',...r.slice(4,6),'<input type="number" required min=".001" max="100000" step="any" aria-label="kg per tube for '+r[0]+'" value="100">']))+'<div id="mixedReport"></div>'
function mixed(){
 const inputs=[...$('mix').querySelectorAll('input')]
 const h=orders.map((_,i)=>inputs[i*2].valueAsNumber),kg=orders.map((_,i)=>inputs[i*2+1].valueAsNumber)
 const planned=h.reduce((a,b)=>a+b,12),ops=planned+16
 const root=$('mixedReport')
 if(ops>168||inputs.some(e=>!e.validity.valid||!e.value)){
  mixRows=[];mixExport=[];root.textContent='Use half-hour increments and 0.5–140 hours per order. Total run time cannot exceed 140 hours. Enter a positive weight per tube.';return
 }
 mixRows=orders.map(([name,od,rate,base,s,b,made,bad],i)=>{
  const count=Math.floor(h[i]*made/base+1e-8),reject=Math.round(count*bad/made)
  const good=count-reject,earned=good/rate,share=h[i]+s+b
  return [name,od,rate,h[i],s,b,count,reject,good,count/rate,earned,earned/share*100,earned/share*planned/ops*100,earned/share*planned/168*100,earned/planned*100,earned/ops*100,earned/168*100]
 })
 const sum=i=>mixRows.reduce((a,r)=>a+r[i],0)
 const avg=mixRows.reduce((v,r)=>v+1/r[2],0)/4
 const weighted=mixRows.reduce((v,r)=>v+r[11]*r[6],0)/sum(6)
 const good=sum(10),run=sum(3)
 const rates=kg.map((w,i)=>w*mixRows[i][2]/1000)
 const potential=rates.reduce((v,t,i)=>v+t*h[i],0),tph=potential/run
 const mass=k=>mixRows.reduce((a,r,i)=>a+r[k]*kg[i]/1000,0)
 const stages=['Calendar · TEEP','Operations · OOE','Planned · OEE','Operating','Net operating','Fully productive']
 const hrs=[168,ops,planned,run,sum(9),good]
 const tons=[168*tph,ops*tph,planned*tph,potential,mass(6),mass(8)]
 const stageRows=hrs.map((v,i)=>[stages[i],['Start','Off schedule','Planned stops','Setup & faults','Speed','Quality'][i],i?hrs[i-1]-v:0,i?tons[i-1]-tons[i]:0,v,tons[i],v*tph])
 const stageCols=['Stage','Deduction','Lost h','Lost t','Remaining h','Remaining t','Equivalent t']
 const kpis=[['TEEP',good,168],['OEE',good,planned],['OOE',good,ops],['Utilization',planned,168]]
 const detailHead=['Pipe','kg/tube','Ideal t/h','Run h','Potential t','Gross t','Prime t','Speed loss h','Quality loss h']
 const detail=mixRows.map((r,i)=>[r[0],kg[i],rates[i],h[i],h[i]*rates[i],r[6]*kg[i]/1000,r[8]*kg[i]/1000,h[i]-r[9],r[9]-r[10]])
 detail.push(['Combined','—',tph,run,potential,mass(6),mass(8),run-sum(9),sum(9)-good])
 const printable=rows=>rows.map(row=>row.map(x=>typeof x==='number'?fmt(x,2):x))
 mixExport=[['Mixed orders','Numerator h','Base h','Result %'],...kpis.map(([k,n,d])=>[k,n,d,100*n/d]),[],stageCols,...stageRows,[],detailHead,...detail]
 root.innerHTML='<h3>Combined product mix</h3><div class="metrics">'+kpis.map(([k,n,d],i)=>'<div class="metric" style="--tone:'+colors[[2,0,1,3][i]]+'"><b>'+k+'</b><strong>'+pct(n/d*100)+'</strong><span>'+fmt(n,2)+'&nbsp;h ÷ '+fmt(d,2)+'&nbsp;h</span></div>').join('')+'</div>'+
 '<p class="take">Each order earns good tubes ÷ its own ideal tubes per hour. Together the four orders earn <b>'+fmt(good,2)+' productive hours</b> and produce <b>'+fmt(mass(8),2)+' prime t</b>.</p>'+
 stageCharts(stageRows.map(r=>[r[0],r[4],r[5]]))+table(stageCols,printable(stageRows))+
 '<p>Capacity through operating time uses the run-hour weighted ideal rate of '+fmt(tph,4)+' t/h. Remaining tons then use gross and good tube counts × each order’s weight. Equivalent tons use the blended rate at every stage for comparison.</p>'+
 '<h3>Output and losses by pipe</h3>'+table(detailHead,printable(detail))+
 '<p>16 h of planned stops and '+fmt(168-ops)+' h off schedule are allocated in proportion to each order’s planned production hours. Speed and yield follow the original order rates, rounded to whole tubes.</p>'+
 table(['Pipe','Made','Good','Net h','Good h','OEE','OOE','TEEP','OEE pp','OOE pp','TEEP pp'],mixRows.map(r=>[r[0],fmt(r[6],0),fmt(r[8],0),fmt(r[9],2),fmt(r[10],2),...r.slice(11,14).map(pct),...r.slice(14).map(v=>fmt(v,2))]).concat([['Line',fmt(sum(6),0),fmt(sum(8),0),fmt(sum(9),2),fmt(sum(10),2),pct(sum(10)/planned*100),pct(sum(10)/ops*100),pct(sum(10)/168*100),fmt(sum(14),2),fmt(sum(15),2),fmt(sum(16),2)]]))+
 '<p class="note">Earned performance = Σ (tubes ÷ product rate) ÷ run hours = '+fmt(sum(9),2)+' ÷ '+fmt(sum(3),2)+' = <b>'+pct(sum(9)/sum(3)*100)+'</b>. Using the simple average cycle time of '+fmt(avg*3600,2)+' s per tube gives '+pct(avg*sum(6)/sum(3)*100)+'. That overcredits fast orders and undercredits slow ones.</p>'+
 '<p>Volume-weighted OEE is '+pct(weighted)+'. Weighting by planned hours gives the line OEE of '+pct(sum(10)/planned*100)+'. The pp columns are contributions in percentage points.</p>'+
 pareto({key:'Good output by pipe size',good:true,items:mixRows.map(r=>[r[1]+' mm',r[10],r[8]])})
}
$('mix').oninput=mixed
mixed()
$('check').onclick=()=>{
 const expected=Math.ceil(10*(1.5+480/(120*.95*.96)))/10
 $('feedback').textContent=Math.abs($('challenge').valueAsNumber-expected)<1e-6?'Correct. Setup consumes time before production starts.':'Try 480 ÷ (120 × 0.95 × 0.96), then add setup and round up.'
}

function delayMath(ops,plan,run,net,good,cal=168){
 const h=n=>fmt(n,2)+' h'
 const bases=[['TEEP',(cal/24)+' × 24 h',cal],['OOE',h(cal)+' − '+h(cal-ops)+' off schedule',ops],['OEE',h(ops)+' − '+h(ops-plan)+' staffed stops',plan]]
 return '<h4>Selected period · calculation by measure</h4>'+table(['Measure','Time base calculation','Base','Productive hours ÷ base'],bases.map(([key,calc,d])=>[key,calc,h(d),h(good)+' ÷ '+h(d)+' = '+pct(100*good/d)]))+
 '<p class="take"><strong>Fully productive time</strong> = '+h(plan)+' planned − '+h(plan-run)+' availability loss − '+h(run-net)+' performance loss − '+h(net-good)+' quality loss = <strong>'+h(good)+'</strong>.</p>'+
 '<p>Utilization = planned ÷ calendar = '+h(plan)+' ÷ '+h(cal)+' = <strong>'+pct(100*plan/cal)+'</strong>. Multiply OEE by utilization to check TEEP. Multiply OEE by planned hours ÷ operations hours to check OOE.</p>'
}
const startDate=$('startDate'),period=$('period')
const today=new Date()
today.setMinutes(today.getMinutes()-today.getTimezoneOffset())
today.setUTCDate(today.getUTCDate()-(today.getUTCDay()+6)%7)
startDate.value=today.toISOString().slice(0,10)
startDate.onchange=refresh
let printing=false
function stamp(i){
 const d=new Date(startDate.value+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()+i)
 return d.toISOString().slice(0,10)
}
function hasResults(){return phase==='Preview'||completed>0}
function periodOptions(){
 const prior=period.value
 period.replaceChildren(new Option(phase==='Preview'?'Full week forecast':'All completed days','all'))
 if(startDate.validity.valid)for(let i=0;i<completed;i++)period.add(new Option(stamp(i),String(i)))
 if(prior&&prior!=='all'&&+prior<completed)period.value=prior
 period.disabled=!completed
}
function windowReport(plan,first,end){
 const daily=plan.daily.slice(first,end).map((row,i)=>[stamp(first+i),...row.slice(1)])
 const totals=daily.reduce((a,row)=>a.map((x,j)=>x+row[j+1]),Array(7).fill(0))
 const events=plan.events.slice(first,end)
 const cal=daily.length*24
 const data=JD.calc.bridge({cal,closure:cal-totals[0],planned:totals[1],unplanned:totals[2],ideal:plan.ideal,cast:totals[4],crop:totals[5],down:0})
 const result={...plan,...data,first,daily,totals,planned:totals[1],Utilization:data.util,count:totals[4]}
 for(const key of ['unplanned','setup','minor','startup'])result[key]=events.reduce((n,e)=>n+e[key],0)
 return result
}
function view(){
 const all=period.value==='all',i=all?0:+period.value
 return [model,baseline].map(plan=>windowReport(plan,i,all?completed||7:i+1))
}
function periodLabel(){
 if(period.value!=='all')return 'Daily report · '+stamp(+period.value)
 return ({Preview:'Weekly forecast',Running:'Run to date',Stopped:'Partial run summary',Complete:'Weekly summary'})[phase]+' · '+stamp(0)+(completed===1?'':' – '+stamp((completed||7)-1))
}
const factorHead=['Date','Availability','Performance','Quality','OEE']
const eventHead=['Date','Weld faults h','Setup h','Minor stops h','Speed','Start-up scrap','Running rejects']
function factors(m){
 return m.daily.map((r,i)=>{
  const d=windowReport(model,m.first+i,m.first+i+1)
  return [r[0],...['A','P','Q','OEE'].map(k=>pct(d[k]))]
 })
}
function eventLog(m){
 return m.daily.map((r,i)=>{
  const e=m.events[m.first+i]
  return [r[0],fmt(e.unplanned,2),fmt(e.setup,2),fmt(e.minor,2),e.speed?pct(e.speed):'—',e.startup,r[6]-e.startup]
 })
}
const kpiHead=['Date','Good','Prime t','OEE','OOE','TEEP','Utilization']
function historyRows(m){
 return m.daily.map((r,i)=>{
  const d=windowReport(model,m.first+i,m.first+i+1)
  return [r[0],r[7],weight.validity.valid?fmt(r[7]*weight.valueAsNumber/1000,2):'—',...metrics.map(k=>pct(d[k]))]
 })
}
function lock(on){
 for(const c of [...controls,$('variation'),startDate,$('chooseDate'),$('scenario'),$('reset'),$('study'),$('save')])c.disabled=on
}
period.onchange=render
$('forecast').onclick=refresh

function render(){
 const [m,b]=view()
 const title=periodLabel()
 $('periodTitle').textContent=title
 $('progressText').textContent=phase==='Preview'?'Full-week projection · Start the mill to record daily results.':completed+' of 7 days completed · '+(phase==='Running'?'Updates at day close':'Run stopped')+' · All linked reports use the selected dates.'
 $('dailyWord').disabled=!weight.validity.valid||printing
 $('export').disabled=!weight.validity.valid
 $('single').querySelector('.wordGuide').disabled=false
 $('mix').closest('section').hidden=phase!=='Preview'
 $('history').innerHTML='<h3>Daily KPI history</h3>'+table(kpiHead,historyRows(m))+'<h3>Daily delay and quality log</h3>'+table(eventHead,eventLog(m))
 document.querySelector("#single .liveBases").innerHTML=delayMath(m.ops,m.ppt,m.ot,m.nop,m.fpt,m.cal)
 document.querySelector('#single .liveBases h4').textContent=title
 const denom=[m.ppt,m.ops,m.cal,m.cal]
 const diff=m.good-b.good
 const same=Math.abs(m.ot-b.ot)<1e-6&&m.ops===b.ops&&m.ideal===b.ideal&&m.good===b.good&&m.planned!==b.planned
 const explain=phase!=='Preview'?'Saved plan compared over the same dates. '+fmt(m.count,0)+' made · '+fmt(m.totals[5],0)+' rejected · '+fmt(m.good,0)+' good · '+(weight.validity.valid?fmt(m.good*weight.valueAsNumber/1000,2)+' prime t':'Enter a valid weight'):m.input.every((v,i)=>v===b.input[i])?'The forecast matches the saved baseline. Run the mill to see simulated results.':same?'Only the stop classification changed. Running hours and good output stayed the same. OEE changed because its planned time changed. OOE and TEEP stayed the same.':
 'Compared with '+fmt(b.good,0)+' baseline good tubes, this plan produces '+fmt(Math.abs(diff),0)+(diff<0?' fewer.':diff>0?' more.':' additional tubes.')
 $('report').innerHTML='<p><b>'+fmt(m.good,0)+' good tubes</b> ÷ '+fmt(m.ideal,0)+' tubes/h = <b>'+fmt(m.fpt,2)+' fully productive hours</b></p><div class="metrics">'+metrics.map((key,i)=>
 '<div class="metric" style="--tone:'+colors[i]+'"><b>'+key+'</b><strong>'+pct(m[key])+'</strong><span>'+basis[i]+' · '+(i===3?fmt(m.ppt)+' ÷ ':'')+fmt(denom[i])+'&nbsp;h</span><div class="track"><i style="width:'+(Number.isFinite(m[key])?m[key]:0)+'%"></i></div><span>'+signed(m[key]-b[key])+' pp vs baseline</span></div>').join('')+'</div><p class="note">'+explain+'</p>'+
 table(['OEE factors','Baseline','Current'],['Availability','Performance','Quality'].map((v,i)=>[v,pct(b['APQ'[i]]),pct(m['APQ'[i]])]))+
 '<h3>Daily OEE factors</h3>'+(phase!=='Preview'&&$('variation').checked?'<p>Daily delays vary. For this period, '+fmt(m.ot,2)+' run hours ÷ '+fmt(m.ppt,2)+' planned hours gives '+pct(m.A)+' availability. Weekly availability stays at the forecast when total downtime stays the same.</p>':'')+table(factorHead,factors(m))+
 '<p>Availability × performance × quality gives OEE when the factors are defined. A dash indicates a zero denominator. Changes are in percentage points (pp).</p>'
 $('waterfall').innerHTML=waterfall(m)
 $('loss').innerHTML=series(m).map(pareto).join('')
 $('record').innerHTML=table(headers,[...m.daily,['Total',...m.totals]].map(row=>row.map((v,i)=>i?fmt(v,i<5?2:0):v)))
}
function stop(message){
 clearTimeout(timer);timer=null;day=-1
 $('play').textContent='▶ Run week'
 $('status').textContent=message
 plant.update({running:false,unsafe:false,call:'',reading:'READY',values:{}})
 $('record').querySelector('.active')?.classList.remove('active')
}
function refresh(){
 $('forecast').hidden=true;$('docStatus').textContent=''
 phase='Preview';completed=0;lock(false);periodOptions()
 stop('Week ready')
 try{
  if(!$("startDate").validity.valid)throw Error("Choose a valid start date.")
  controls.forEach((c,i)=>{if(!c.validity.valid)throw Error(labels[i]+' must be between '+c.min+' and '+c.max+' in steps of '+c.step+'.')})
  model=week(controls.map(c=>c.valueAsNumber))
  $('error').textContent=''
  render()
 }catch(e){
  document.querySelector("#single .liveBases").textContent="Correct the weekly plan to see the calculations."
  $('periodTitle').textContent='Production report';$('progressText').textContent=''
  model=null;$('dailyWord').disabled=true;$('error').textContent=e.message
  for(const id of ['report','record','loss','waterfall','history'])$(id).textContent='Check the weekly plan.'
 }
 for(const id of ['play','save'])$(id).disabled=!model
 $('export').disabled=!model||!weight.validity.valid
}
function load(){
 controls.forEach((c,i)=>c.value=sets[$('scenario').selectedIndex][i])
 refresh()
}
function finish(){
 phase=completed===7?'Complete':'Stopped'
 stop(completed?'Stopped · '+completed+' days · '+fmt(windowReport(model,0,completed).good,0)+' good tubes':'Stopped before first day closed')
 lock(false);$('forecast').hidden=false
 periodOptions();period.value='all'
 if(completed)render()
 else emptyRun('No completed days. Run again or return to the plan.')
}
function emptyRun(msg){
 $('periodTitle').textContent='Production report'
 $('progressText').textContent=msg
 for(const id of ['report','waterfall','loss','record','history'])$(id).textContent=msg
 document.querySelector('#single .liveBases').textContent=msg
 $('mix').closest('section').hidden=true
 $('dailyWord').disabled=$('export').disabled=$('save').disabled=true
 $('single').querySelector('.wordGuide').disabled=true
}
let pendingReplay
function scheduleReplay(callback,remaining){
 const rate=Number($('replaySpeed').value)
 pendingReplay={callback,remaining,rate,start:performance.now()}
 timer=setTimeout(callback,remaining/rate)
}
$('replaySpeed').onchange=()=>{
 if(!timer)return
 clearTimeout(timer)
 const {callback,remaining,rate,start}=pendingReplay
 scheduleReplay(callback,Math.max(0,remaining-(performance.now()-start)*rate))
}
function play(){
 day=completed
 const row=model.daily[day],running=row[4]>0
 const produce=()=>{
  $('status').textContent=stamp(day)+' · '+(running?'Rolling pipe':row[1]?'No production':'Off schedule')
  plant.update({running,unsafe:false,call:'',values:{speed:running?model.events[day].speed*.2:0},reading:running?'RUN':'IDLE'})
  scheduleReplay(()=>{
   completed++
   if(completed===7)return finish()
   periodOptions()
   render()
   play()
  },2800)
 }
 if(day===0&&model.events[day].unplanned>1e-8){
  $('status').textContent=stamp(0)+' · Breakdown · '+fmt(model.events[day].unplanned,2)+' h'
  plant.update({unsafe:true,running:false,call:'fault-welder',reading:'STOP'})
  scheduleReplay(produce,6000)
 }else produce()
}
$('play').onclick=()=>{
 if(timer)return finish()
 $('forecast').hidden=true;$('docStatus').textContent=''
 model=week(model.input,$('variation').checked)
 phase='Running';completed=0;periodOptions();lock(true)
 emptyRun('Waiting for the first day to close.')
 $('play').textContent='Stop & summarize'
 play()
}
$('save').onclick=()=>{baseline=week(model.input);render()}
$('variation').onchange=refresh
$('reset').onclick=()=>{baseline=week(sets[0]);$('scenario').selectedIndex=0;load()}
$('scenario').onchange=load
$('inputs').oninput=refresh
$('export').onclick=()=>{
 if($('study').selectedIndex)return exportRows(campaignRows,'pipe-mix.csv')
 const [current,base]=view()
 const rows=[['Report',periodLabel()],headers,...current.daily,['Total',...current.totals],[],kpiHead,...historyRows(current),[],factorHead,...factors(current),[],eventHead,...eventLog(current),[],['Metric','Baseline %','Current %'],...metrics.map(k=>[k,base[k],current[k]]),[],['Weekly plan setting','Baseline','Current'],...labels.map((v,i)=>[v,baseline.input[i],model.input[i]])]
 if(!weight.reportValidity())return
 rows.push([],['kg per tube',weight.valueAsNumber],tonHeaders,...tonnage(current))
 rows.push([],['Pareto','Category','Hours','Tubes','Share %','Cumulative %'])
 for(const s of series(current))for(const row of rank(s))rows.push([s.key,...row])
 if(phase==="Preview"&&mixRows.length)rows.push([],orderHeaders,...mixRows,[],...mixExport)
 exportRows(rows,'mill-'+current.daily[0][0]+'.csv')
}
function exportRows(rows,file){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(v=>typeof v==='number'?(Number.isFinite(v)?Number(v.toFixed(6)):''):/[",\r\n]/.test(v)?'"'+String(v).replaceAll('"','""')+'"':v).join(',')).join('\r\n')],{type:'text/csv'}))
 a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
load()

function horizontalScale(max,unit){
 const format=new Intl.NumberFormat('en-US',max>=10000||max<1?{notation:max<1?'scientific':'compact',maximumSignificantDigits:4}:{maximumFractionDigits:2})
 const ticks=Array.from({length:9},(_,i)=>'<span style="left:'+i*12.5+'%">'+format.format(max*i/8)+'</span>')
 return '<section class="stageAxis" aria-label="'+(unit==='h'?'Hours':'Metric tons')+'">'+ticks.join('')+'</section>'
}
function stageCharts(rows,mixed=false,columns=[1,2]){
 return '<div class="paired">'+columns.map(k=>{
  const unit=k===1?' h':' t'
  const title=k===1?'Remaining hours':mixed?'Remaining equivalent tons':'Remaining metric tons'
  const bars=rows.map((r,i)=>{
   const loss=i?Math.max(0,rows[i-1][k]-r[k]):0
   const tip=fmt(loss,2)+unit+' lost at this stage'
   return '<div class="lossbar"><span>'+r[0]+'</span><div title="'+tip+'"><i style="width:'+100*r[k]/rows[0][k]+'%"></i><em style="width:'+100*loss/rows[0][k]+'%"></em></div><b>'+fmt(r[k],2)+unit+'</b></div>'
  }).join('')
  return '<div><h3>'+title+'</h3><div class="stagegrid">'+bars+horizontalScale(rows[0][k],unit.trim())+'</div><small class="losskey">Gold shows '+(k===1?'hours':'tons')+' lost at each stage.</small></div>'
 }).join('')+'</div>'
}
function bridgePlot(rows){
 let g=''
 const y=h=>242-h*1.2
 for(let h=0;h<=180;h+=30)g+='<path d="M42 '+y(h)+'H918" stroke="#dce5ec"/><text x="34" y="'+(y(h)+5)+'" text-anchor="end">'+h+'</text>'
 const bars=[]
 rows.forEach(([stage,reason,loss,,left],i)=>{
  if(i)bars.push([reason,left,loss,true])
  bars.push([stage,left,0,false])
 })
 bars.forEach(([name,h,l,drop],i)=>{
  const x=53+i*79,top=y(h+l),height=(drop?l:h)*1.2
  g+='<rect x="'+x+'" y="'+top+'" width="64" height="'+height+'" fill="'+(drop?'#c35612':'#16669b')+'"/><text x="'+(x+32)+'" y="'+(top-7)+'" text-anchor="middle">'+(drop?'−':'')+fmt(drop?l:h,2)+'</text><text transform="translate('+(x+55)+' 262) rotate(-32)" text-anchor="end">'+name+'</text>'
  if(i<10)g+='<path stroke="#698090" stroke-dasharray="3 2" d="M'+(x+64)+' '+y(h)+'h15"/>'
 })
 return '<div class="scroll"><svg role="img" aria-label="Pipe mill waterfall in hours" style="min-width:910px" viewBox="0 0 930 360" font-size="14" fill="#17364e">'+g+'</svg></div>'
}
const eventNames=['No demand','Roll & welder PM','Meals & huddles','Trial runs','Roll change','Guide setup','HF fault','Hydraulic leak','Saw jam']
const eventTypes=['Schedule','Staffed stops','Staffed stops','Staffed stops','Setup','Setup','Breakdown','Breakdown','Breakdown']
const logHeaders=['Pipe','Ideal t/h','Run h','Gross t','Crop t','Seam rejects t','Downgrade t']
const cases=[
 [[24,6,4,0,14,0,6,0,2],[['8″ heavy wall',30,60,1680,20,30,10],['4″ standard',18,52,864,18,24,12]]],
 [[24,7.5,3,1.5,7.5,2.5,5,2,1],[['8″ heavy wall',30,42,1200,18,12,15],['6″ structural',24,32,735,11,9,11],['4″ standard',18,20,340,8,9,8],['5″ line pipe',21,20,400,9,7,9]]]
]
let campaignRows=[]
const campaign=$('campaign')
function field(name,v){
 return '<input type="number" min="0" step="any" required aria-label="'+name+'" value="'+v+'">'
}
$('study').onchange=()=>{
 const idx=$('study').selectedIndex
 lock(false);stop(idx?'ERW · Campaign study':'Week ready')
 $('single').hidden=$('weekNote').hidden=$('play').hidden=$('replaySpeed').hidden=!!idx
 campaign.hidden=!idx
 if(!idx){refresh();return}
 const [delays,products]=cases[idx-1]
 campaign.innerHTML='<section class="box"><div class="row"><h2>ERW pipe mill · 168-hour campaign</h2><button id="restore">Restore example</button></div><div id="scores"></div></section>'+
 '<section class="box"><h2>Delay log · hours per week</h2><p>Sunday closure reduces staffed hours. Maintenance, meetings and trials reduce planned time. Size changes and breakdowns reduce availability inside planned production.</p><div class="delays">'+
 [[0,4,'Schedule & staffed stops'],[4,6,'Setup & adjustments'],[6,9,'Equipment failures']].map(([a,b,title])=>'<div><b>'+title+'</b>'+eventNames.slice(a,b).map((name,i)=>'<label>'+name+field(name,delays[a+i])+'</label>').join('')+'</div>').join('')+'</div><p>Example allocations split equipment faults and quality losses by cause. Replace them with your event log. Count each delay once.</p></section>'+
 '<section class="box"><h2>Pipe production log · metric tons</h2><p>Enter run hours and output by size. When delays change, fit the log to available time to project output at the same product mix, speed and yield.</p>'+
 table(logHeaders,products.map(([name,...vals])=>[name,...vals.map((v,i)=>field(name+' '+logHeaders[i+1],v))]))+
 '<div class="row"><p id="balance"></p><button id="fit">Fit log to available time</button></div><div id="issue" role="alert"></div></section><div id="analysis"></div>'
 $('restore').onclick=()=>$('study').onchange()
 campaign.oninput=()=>calculate(false)
 $('fit').onclick=()=>calculate(true)
 function calculate(fit){
  const fields=[...campaign.querySelectorAll('input')]
  const values=fields.map(f=>f.valueAsNumber)
  const [off,pm,meal,trial,roll,guide,hf,leak,saw]=values
  const ops=168-off,plan=ops-pm-meal-trial,run=plan-roll-guide-hf-leak-saw
  const log=products.map(([name],i)=>[name,...values.slice(9+i*6,15+i*6)])
  const sum=k=>log.reduce((a,r)=>a+r[k],0)
  const logged=sum(2)
  $('balance').textContent=fmt(run,3)+' h available · '+fmt(logged,3)+' h logged'
  $('export').disabled=true
  $('scores').innerHTML=$('analysis').innerHTML=$('issue').textContent=''
  function error(msg){$('issue').textContent=msg}
  if(fields.some(f=>!f.validity.valid)||!(run>0&&logged>0))return error('Enter nonnegative values and allow positive active and logged hours.')
  if(fit){
   fields.slice(9).forEach((f,i)=>{if(i%6)f.value=+(f.valueAsNumber*run/logged).toFixed(9)})
   return calculate(false)
  }
  if(Math.abs(run-logged)>1e-6)return error('Adjust logged hours or fit the log to the new schedule.')
  let potential=0
  for(const row of log){
   const [name,rate,h,g,c,s,d]=row,prime=g-c-s-d
   if(!rate||g>rate*h+1e-6||prime< -1e-7)return error(name+' needs a positive ideal rate, gross tons within capacity and losses within gross tons.')
   potential+=rate*h
   row.push(Math.max(0,prime),g/rate,Math.max(0,prime)/rate,rate*h)
  }
  const net=sum(8),good=sum(9),avg=potential/run
  const A=run/plan,P=net/run,Q=good/net,U=plan/168
  const results={OEE:good/plan,OOE:good/ops,TEEP:good/168,Utilization:U,Availability:A,Performance:P,Quality:Q,'Operational availability':run/ops}
  $('scores').innerHTML='<div class="metrics">'+Object.entries(results).map(([k,v],i)=>'<div class="metric" style="--tone:'+colors[i%4]+'"><b>'+k+'</b><strong>'+pct(100*v)+'</strong></div>').join('')+'</div><p class="take"><b>'+fmt(sum(7),2)+' prime t</b> from '+fmt(sum(3),2)+' gross t · '+fmt(good,2)+' productive hours · Utilization = '+fmt(plan,2)+' planned h ÷ 168 calendar h</p>'
  const steps=[168,ops,plan,run,net,good].map((v,i,arr)=>{
   const loss=i?Math.max(0,arr[i-1]-v):0
   return [['Calendar','Staffed','Planned','Active run','Net run','Productive'][i],['Starting capacity','Off schedule','Staffed stops','Availability','Performance','Quality'][i],loss,loss*avg,v,v*avg]
  })
  const print=rows=>rows.map(row=>row.map(v=>typeof v==='number'?fmt(v,2):v))
  const stageHead=['Stage','Loss','Lost h','Lost equiv. t','Remaining h','Remaining equiv. t']
  const reportHead=['Pipe','Potential t','Gross t','Prime t','Net h','Productive h','Actual t/h','Speed loss t','Quality loss t']
  const report=log.map(([name,,h,g,,,,prime,n,f,pot])=>[name,pot,g,prime,n,f,h?g/h:'—',pot-g,g-prime])
  report.push(['Line',potential,sum(3),sum(7),net,good,sum(3)/run,potential-sum(3),sum(3)-sum(7)])
  const losses=eventNames.map((name,i)=>[name,values[i],values[i]*avg])
  losses.push(['Slow running',run-net,(run-net)*avg])
  ;['Crop ends','Seam rejects','Downgrades'].forEach((name,i)=>{
   const h=log.reduce((a,r)=>a+r[4+i]/r[1],0)
   losses.push([name,h,h*avg])
  })
  const charts=metrics.slice(0,3).map((key,i)=>({key,base:['Planned','Staffed','Calendar'][i],den:[plan,ops,168][i],eff:results[key]*100,tons:true,items:losses.slice([4,1,0][i])}))
  charts.push({key:'Prime output',good:true,tons:true,items:log.map(r=>[r[0].split(' ')[0],r[9],r[7]])})
  const checks=[['OEE','A × P × Q',A*P*Q,plan],['OOE','Run ÷ staffed × P × Q',run/ops*P*Q,ops],['TEEP','OEE × utilization',results.OEE*U,168]]
  $('analysis').innerHTML='<section class="box"><h2>Time waterfall · hours</h2><p>Blue bars show remaining hours. Orange bars show the time removed at each step.</p>'+bridgePlot(steps)+stageCharts(steps.map(r=>[r[0],r[4],r[5]]),true)+
   '<p>Equivalent tons use the run-time weighted ideal rate of '+fmt(avg,4)+' t/h (potential tons ÷ active hours). This estimates capacity across the mix. Actual output below uses each pipe size’s own rate.</p>'+table(stageHead,print(steps))+'</section>'+
   '<section class="box"><h2>Production by pipe size · actual metric tons</h2>'+table(reportHead,print(report))+
   '<p>Speed losses include coil-end weld slowdowns and strip camber. Quality losses include crops, rejected welds and downgrades. Each pipe size earns gross tons ÷ ideal t/h in net hours and prime tons ÷ ideal t/h in productive hours.</p>'+
   '<h3>Effectiveness check</h3><p>Availability = active ÷ planned. Performance = net ÷ active. Quality = productive ÷ net. For one size, performance also equals actual rate ÷ ideal rate and quality equals prime ÷ gross. Across sizes, calculate both using earned hours.</p>'+
   table(['Metric','Factor method','Product','Direct method','Ratio'],checks.map(([key,formula,v,base])=>[key,formula,pct(v*100),fmt(good,2)+' ÷ '+fmt(base,2),pct(100*good/base)]))+
   '<p>In A × P × Q, active hours and net hours cancel, leaving productive ÷ planned. Multiplying by planned ÷ staffed gives OOE. Multiplying OEE by planned ÷ calendar gives TEEP. A dash indicates an undefined ratio.</p></section>'+
   '<section class="box"><h2>Pipe mill Pareto charts</h2>'+charts.map(pareto).join('')+'</section>'
  const delaySection=document.querySelector('#single .delayGuide').cloneNode(true)
  delaySection.querySelector('.liveBases').innerHTML=delayMath(ops,plan,run,net,good)
  delaySection.classList.add('box')
  $('analysis').append(delaySection)
  campaignRows=[['Metric','Percent'],...Object.entries(results).map(([k,v])=>[k,Number.isFinite(v)?v*100:'']),[],['Type','Event','Hours'],...eventNames.map((name,i)=>[eventTypes[i],name,values[i]]),[],[...logHeaders,'Prime t','Net h','Productive h','Potential t'],...log,[],reportHead,...report,[],stageHead,...steps,[],['Pareto','Cause','Hours','Metric tons','Share %','Cumulative %']]
  for(const chart of charts)for(const row of rank(chart))campaignRows.push([chart.key,...row])
  $('export').disabled=false
 }
 calculate(false)
}

document.addEventListener('click',async event=>{
 const button=event.target.closest('.wordGuide')
 if(!button)return
 const guide=button.closest('.delayGuide'),status=guide.querySelector('.wordStatus')
 if(!guide.querySelector('.liveBases table')){
  status.textContent='Correct the plan before exporting the current calculations.'
  return
 }
 const study=$('study').selectedIndex?$('study').selectedOptions[0].textContent:periodLabel()+' · '+$('scenario').selectedOptions[0].textContent
 const snapshot=guide.cloneNode(true)
 button.disabled=true
 status.textContent='Preparing Word document…'
 try{
  const {downloadGuide}=await import('./word.js')
  await downloadGuide(snapshot,study)
  status.textContent='Open Pipe-Mill-Shift-Review.docx and select File → Print.'
 }catch(error){
  console.error(error)
  status.textContent='Could not create the Word file. Reload the lab and try again.'
 }finally{button.disabled=false}
})

$('dailyWord').onclick=async()=>{
 if(printing||!model||!hasResults()||!weight.reportValidity())return
 const [m,b]=view()
 const rows=tonnage(m)
 const snap={title:periodLabel(),date:m.daily[0][0],scenario:$('scenario').selectedOptions[0].textContent,kg:weight.valueAsNumber,
  summary:$('report').querySelector('p').textContent,
  kpis:[...metrics,'Availability','Performance','Quality'].map((name,i)=>{
   const key=i<4?name:'APQ'[i-4]
   return [name,pct(m[key]),pct(b[key]),signed(m[key]-b[key])]
  }),
  daily:[kpiHead,...historyRows(m)],factors:[factorHead,...factors(m)],events:[eventHead,...eventLog(m)],
  log:[headers,...m.daily,['Total',...m.totals]].map(row=>row.map((v,i)=>i?fmt(v,i<5?2:0):v)),
  stages:timeSteps(m).stages.map(([name,h],i)=>[name,h,rows[i][2],rows[i][4],rows[i][3]]),
  charts:series(m).map(s=>({name:s.key,good:s.good,rows:rank(s)}))}
 printing=true;$('dailyWord').disabled=true
 $('docStatus').textContent='Preparing '+snap.title
 try{
  const {downloadKpis}=await import('./word.js')
  await downloadKpis(snap)
  $('docStatus').textContent='Downloaded '+snap.title+'. Open in Word and choose File → Print.'
 }catch(err){console.error(err);$('docStatus').textContent='Report download failed. Please try again.'}
 finally{printing=false;$('dailyWord').disabled=!model||!hasResults()||!weight.validity.valid}
}

const picker=$('datePicker'),month=$('month'),year=$('year')
const dateName=d=>d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
const localToday=()=>{
 const d=new Date()
 return new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))
}
for(let i=0;i<12;i++)month.add(new Option(new Date(2020,i,1).toLocaleString('en-US',{month:'long'}),i))
function selectDate(d){
 const value=d.toISOString().slice(0,10)
 picker.close()
 if(startDate.value===value)return
 startDate.value=value
 $('dateText').textContent=dateName(d)
 refresh()
}
function drawMonth(d){
 const y=d.getUTCFullYear(),m=d.getUTCMonth()
 year.value=y;month.value=m
 $('prevMonth').disabled=y===1900&&m===0
 $('nextMonth').disabled=y===9999&&m===11
 const grid=$('monthDays')
 grid.innerHTML=['Mo','Tu','We','Th','Fr','Sa','Su'].map(v=>'<span>'+v+'</span>').join('')
 const now=localToday().getTime()
 for(let n=1;n<=new Date(Date.UTC(y,m+1,0)).getUTCDate();n++){
  const date=new Date(Date.UTC(y,m,n)),b=document.createElement('button')
  b.textContent=n;b.setAttribute('aria-label',dateName(date))
  if(n===1)b.style.gridColumnStart=(date.getUTCDay()+6)%7+1
  b.setAttribute('aria-pressed',date.getTime()===startDate.valueAsNumber)
  if(date.getTime()===now)b.setAttribute('aria-current','date')
  b.disabled=date.toISOString().slice(0,10)>startDate.max
  b.onclick=()=>selectDate(date)
  grid.append(b)
 }
}
$('dateText').textContent=dateName(startDate.valueAsDate)
$('chooseDate').onclick=()=>{
 drawMonth(startDate.valueAsDate)
 picker.showModal()
 picker.querySelector('[aria-pressed=true]').focus()
}
function moveMonth(delta){
 if(year.reportValidity())drawMonth(new Date(Date.UTC(year.valueAsNumber,+month.value+delta,1)))
}
year.onchange=month.onchange=()=>moveMonth(0)
$('prevMonth').onclick=()=>moveMonth(-1)
$('nextMonth').onclick=()=>moveMonth(1)
$('cancelDate').onclick=()=>picker.close()
$('pickToday').onclick=()=>selectDate(localToday())
