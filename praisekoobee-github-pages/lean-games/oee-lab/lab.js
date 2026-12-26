import {series,rank,pareto} from './pareto.js'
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
const signed=v=>(v>0?'+':'')+fmt(v,2)
const metrics=['OEE','OOE','TEEP']
const basis=['Planned production','Operations','Calendar']
const colors=['#036b61','#165b92','#924a14']
function week(input){
 const [days,hours,planned,unplanned,ideal,speed,reject,start,setup,minor]=input
 const ops=days*hours
 if(planned>=ops||planned+unplanned+setup+minor>ops)throw Error('Leave positive planned production time and keep total stops within scheduled hours.')
 const run=ops-planned-unplanned-setup
 const count=Math.floor((run-minor)*ideal*speed/100+1e-8)
 const daily=names.map((name,i)=>{
  if(i>=days)return [name,0,0,0,0,0,0,0]
  const made=Math.floor(count*(i+1)/days)-Math.floor(count*i/days)
  if(start>made&&run>minor)throw Error('Start-up scrap exceeds daily production.')
  const scrap=Math.min(made,start)
  const rejected=Math.floor((made-scrap)*reject/100+1e-8)
  return [name,hours,planned/days,(unplanned+setup)/days,run/days,made,scrap+rejected,made-scrap-rejected]
 })
 const totals=daily.reduce((a,row)=>a.map((x,j)=>x+row[j+1]),Array(7).fill(0))
 const m=JD.calc.bridge({cal:168,closure:168-ops,planned,unplanned:unplanned+setup,ideal,cast:count,crop:totals[5],down:0})
 return {...m,input,daily,totals,ideal,count,planned,unplanned,speed,setup,minor,startup:run>minor?days*start:0}
}
let baseline=week(sets[0]),model,timer,day=-1
const plant=createFactory($('floor'),id=>{if([...$('camera').options].some(o=>o.value===id)){$('camera').value=id;plant.focus(id)}})
$('camera').onchange=()=>plant.focus($('camera').value)
$('camera').onchange()
$('inputs').innerHTML=labels.map((s,i)=>{
 const [min,max,step]=ranges[i]
 return '<label>'+s+'<input type="number" min="'+min+'" max="'+max+'" step="'+step+'" required></label>'
}).join('')
const controls=[...$('inputs').querySelectorAll('input')]
const headers=['Day','Scheduled h','Planned stops h','Faults + setup h','Run h','Made','Rejected','Good']
function table(head,rows){
 return '<div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function timeSteps(m){
 const stages=[['Calendar · TEEP',168],['Operations · OOE',m.ops],['Planned · OEE',m.ppt],['Operating',m.ot],['Net operating',m.nop],['Fully productive',m.fpt]]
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
 return '<div class="tons"><h3>Weekly losses in metric tons</h3><p>At the ideal rate of '+fmt(m.ideal,0)+' tubes/h, each hour represents '+fmt(rows[0][4]/168,3)+' t. The default 100 kg is an example. Use the average weight of one tube for this run.</p>'+
 table(tonHeaders,rows.map(([stage,reason,h,t,left],i)=>[stage,reason,i?fmt(h,2):'—',i?'<b>'+fmt(t,2)+'</b>':'—',fmt(left,2)]))+
 '<p class="take"><b>'+fmt(rows[0][4],2)+' t calendar capacity − '+fmt(loss,2)+' t lost = '+fmt(good,2)+' t good output</b></p><p>Lost capacity includes hours the mill was off schedule. Only the quality row measures rejected pipe, including start-up scrap. Remaining tons show capacity after each deduction.</p></div>'
}
weight.oninput=()=>{
 if(model)$('waterfall').innerHTML=waterfall(model)
}
function waterfall(m){
 const {stages,reasons}=timeSteps(m)
 return '<div class="flow">'+stages.map(([name,h],i)=>{
  const loss=i?stages[i-1][1]-h:0
  return '<span>'+name+'</span><div title="'+fmt(loss,2)+' h removed"><i style="width:'+h/1.68+'%"></i><em style="width:'+loss/1.68+'%"></em></div><b>'+fmt(h,2)+' h</b>'
 }).join('')+'</div><p>Gold marks time removed at each step. Net and productive hours are ideal-rate equivalents.</p>'+tonsPanel(m)+'<details><summary>Time accounting and formula check</summary>'+
 table(['Stage','Hours','Tube equivalents','% calendar','Loss','Lost h'],stages.map(([key,h],i)=>[key,fmt(h,2),fmt(h*m.ideal,2),pct(h/1.68),reasons[i],i?fmt(stages[i-1][1]-h,2):'—']))+
 '<p>Availability = run ÷ planned. Performance = ideal hours earned by all tubes ÷ run hours. Quality = first-pass good ÷ total made. For OOE and TEEP multiply the three factors by the planned share of the relevant time base.</p>'+
 table(['Metric','Planned share','A × P × Q × share','Good hours ÷ base'],[m.ppt,m.ops,168].map((h,i)=>[metrics[i],pct(m.ppt/h*100),pct(m.A*m.P*m.Q/10000*m.ppt/h),pct(m.fpt/h*100)]))+'</details>'
}
const orders=[['A · Standard',60,240,52,1,2,11232,216],['B · Structural',89,180,32,1,2,5040,90],['C · API',114,120,22,2,1,2280,120],['D · Heavy wall',168,90,10,2,1,720,45]]
const orderHeaders=['Pipe','OD mm','Ideal tubes/h','Run h','Roll change h','Failure h','Made','Rejected','Good','Net h','Good h','OEE %','OOE %','TEEP %','OEE pp','TEEP pp']
let mixRows=[]
$('mix').innerHTML=table(orderHeaders.slice(0,6),orders.map((r,i)=>[...r.slice(0,3),'<input type="number" min="0.5" max="140" step=".5" aria-label="Run hours for '+r[0]+'" value="'+r[3]+'">',...r.slice(4,6)]))+'<div id="mixedReport"></div>'
function mixed(){
 const inputs=[...$('mix').querySelectorAll('input')]
 const h=inputs.map(e=>e.valueAsNumber)
 const planned=h.reduce((a,b)=>a+b,12),ops=planned+16
 const root=$('mixedReport')
 if(ops>168||inputs.some(e=>!e.validity.valid||!e.value)){
  mixRows=[];root.textContent='Use half-hour increments and 0.5–140 hours per order. Total run time cannot exceed 140 hours.';return
 }
 mixRows=orders.map(([name,od,rate,base,s,b,made,bad],i)=>{
  const count=Math.floor(h[i]*made/base+1e-8),reject=Math.round(count*bad/made)
  const good=count-reject,earned=good/rate,share=h[i]+s+b
  return [name,od,rate,h[i],s,b,count,reject,good,count/rate,earned,earned/share*100,earned/share*planned/ops*100,earned/share*planned/168*100,earned/planned*100,earned/168*100]
 })
 const sum=i=>mixRows.reduce((a,r)=>a+r[i],0)
 const avg=mixRows.reduce((v,r)=>v+1/r[2],0)/4
 const weighted=mixRows.reduce((v,r)=>v+r[11]*r[6],0)/sum(6)
 root.innerHTML='<p>16 h of planned stops and '+fmt(168-ops)+' h off schedule are allocated in proportion to each order’s planned production hours. Speed and yield follow the original order rates, rounded to whole tubes.</p>'+
 table(['Pipe','Made','Good','Net h','Good h','OEE','OOE','TEEP','OEE pp','TEEP pp'],mixRows.map(r=>[r[0],fmt(r[6],0),fmt(r[8],0),fmt(r[9],2),fmt(r[10],2),...r.slice(11,14).map(pct),...r.slice(14).map(v=>fmt(v,2))]).concat([['Line',fmt(sum(6),0),fmt(sum(8),0),fmt(sum(9),2),fmt(sum(10),2),pct(sum(10)/planned*100),pct(sum(10)/ops*100),pct(sum(10)/168*100),fmt(sum(14),2),fmt(sum(15),2)]]))+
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

function render(){
 const m=model,b=baseline
 const denom=[m.ppt,m.ops,m.cal]
 const diff=m.good-b.good
 const same=Math.abs(m.ot-b.ot)<1e-6&&m.ops===b.ops&&m.ideal===b.ideal&&m.good===b.good&&m.planned!==b.planned
 const explain=m.input.every((v,i)=>v===b.input[i])?'Baseline saved. Change one setting to compare its effect on good output and all three measures.':same?'Only the stop classification changed. Running hours and good output stayed the same. OEE changed because its planned time changed. OOE and TEEP stayed the same.':
 'Compared with '+fmt(b.good,0)+' baseline good tubes, this plan produces '+fmt(Math.abs(diff),0)+(diff<0?' fewer.':diff>0?' more.':' additional tubes.')
 $('report').innerHTML='<p><b>'+fmt(m.good,0)+' good tubes</b> ÷ '+fmt(m.ideal,0)+' tubes/h = <b>'+fmt(m.fpt,2)+' fully productive hours</b></p><div class="metrics">'+metrics.map((key,i)=>
 '<div class="metric" style="--tone:'+colors[i]+'"><b>'+key+'</b><strong>'+pct(m[key])+'</strong><span>'+basis[i]+' · '+fmt(denom[i])+' h</span><div class="track"><i style="width:'+m[key]+'%"></i></div><span>'+signed(m[key]-b[key])+' pp vs baseline</span></div>').join('')+'</div><p class="note">'+explain+'</p>'+
 table(['OEE factors','Baseline','Current'],['Availability','Performance','Quality'].map((v,i)=>[v,pct(b['APQ'[i]]),pct(m['APQ'[i]])]))+
 '<p>Availability × performance × quality gives OEE when the factors are defined. A dash indicates a zero denominator. Changes are in percentage points (pp).</p>'
 $('waterfall').innerHTML=waterfall(m)
 $('loss').innerHTML=series(m).map(pareto).join('')
 $('record').innerHTML=table(headers,[...m.daily,['Week',...m.totals]].map(row=>row.map((v,i)=>i?fmt(v,i<5?2:0):v)))
}
function stop(message){
 clearTimeout(timer);timer=null;day=-1
 $('play').textContent='▶ Run week'
 $('status').textContent=message
 plant.update({running:false,unsafe:false,call:'',reading:'READY',values:{}})
 $('record').querySelector('.active')?.classList.remove('active')
}
function refresh(){
 stop('Week ready')
 try{
  controls.forEach((c,i)=>{if(!c.validity.valid)throw Error(labels[i]+' must be between '+c.min+' and '+c.max+' in steps of '+c.step+'.')})
  model=week(controls.map(c=>c.valueAsNumber))
  $('error').textContent=''
  render()
 }catch(e){
  model=null;$('error').textContent=e.message
  for(const id of ['report','record','loss','waterfall'])$(id).textContent='Check the weekly plan.'
 }
 for(const id of ['play','export','save'])$(id).disabled=!model
}
function load(){
 controls.forEach((c,i)=>c.value=sets[$('scenario').selectedIndex][i])
 refresh()
}
function play(){
 if(++day===7)return stop('Week complete · '+fmt(model.good,0)+' good tubes')
 const row=model.daily[day]
 const mark=$('record').querySelectorAll('tbody tr')
 mark.forEach((tr,i)=>tr.classList.toggle('active',i===day))
 const running=row[4]>0
 const cumulative=model.daily.slice(0,day+1).reduce((sum,r)=>sum+r[7],0)
 const produce=()=>{
  $('status').textContent=row[0]+' · '+(running?fmt(row[7],0)+' good · '+fmt(cumulative,0)+' this week':row[1]?'No production':'Off schedule')
  plant.update({running,unsafe:false,call:'',values:{speed:running?model.speed*.2:0},reading:row[7]+' good'})
  timer=setTimeout(play,1600)
 }
 if(day===0&&model.unplanned>0){
  $('status').textContent='Monday · Breakdown · '+fmt(model.unplanned/model.input[0],2)+' h'
  plant.update({unsafe:true,running:false,call:'fault-welder',reading:'STOP'})
  timer=setTimeout(produce,6000)
 }else produce()
}
$('play').onclick=()=>{if(timer)return stop('Replay stopped');$('play').textContent='Stop replay';play()}
$('save').onclick=()=>{baseline=model;render()}
$('reset').onclick=()=>{baseline=week(sets[0]);$('scenario').selectedIndex=0;load()}
$('scenario').onchange=load
$('inputs').oninput=refresh
$('export').onclick=()=>{
 const rows=[headers,...model.daily,['Week',...model.totals],[],['Metric','Baseline %','Current %'],...metrics.map(k=>[k,baseline[k],model[k]]),[],['Setting','Baseline','Current'],...labels.map((v,i)=>[v,baseline.input[i],model.input[i]])]
 if(!weight.reportValidity())return
 rows.push([],['kg per tube',weight.valueAsNumber],tonHeaders,...tonnage(model))
 rows.push([],['Pareto','Category','Hours','Tubes','Share %','Cumulative %'])
 for(const s of series(model))for(const row of rank(s))rows.push([s.key,...row])
 if(mixRows.length)rows.push([],orderHeaders,...mixRows)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(v=>typeof v==='number'?Number(v.toFixed(6)):v).join(',')).join('\r\n')],{type:'text/csv'}))
 a.download='mill-week.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
load()
