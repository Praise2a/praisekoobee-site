import {createFactory} from '../doe-lab/factory.js'
const $=id=>document.getElementById(id)
const names=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
const sets=[[6,24,16,12,100,90,3,4],[6,24,16,35,100,90,3,4],[5,16,5,3,100,98,1,1],[6,24,16,12,100,90,13,8],[6,24,22,6,100,90,3,4]]
const labels=['Scheduled days','Hours per day','Planned stops (h/wk)','Breakdowns (h/wk)','Ideal tubes / h','Running speed (%)','Running rejects (%)','Start-up scrap / day']
const ranges=[[1,7,1],[.5,24,.5],[0,168,.5],[0,168,.5],[1,100000,1],[1,100,.1],[0,100,.1],[0,100000,1]]
const fmt=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—'
const pct=v=>Number.isFinite(v)?fmt(v,2)+'%':'—'
const signed=v=>(v>0?'+':'')+fmt(v,2)
const metrics=['OEE','OOE','TEEP']
const basis=['Planned production','Operations','Calendar']
const colors=['#036b61','#165b92','#924a14']
function week(input){
 const [days,hours,planned,unplanned,ideal,speed,reject,start]=input
 const ops=days*hours
 if(planned>=ops||planned+unplanned>ops)throw Error('Leave positive planned production time and keep total stops within scheduled hours.')
 const run=ops-planned-unplanned
 const count=Math.floor(run*ideal*speed/100+1e-8)
 const daily=names.map((name,i)=>{
  if(i>=days)return [name,0,0,0,0,0,0,0]
  const made=Math.floor(count*(i+1)/days)-Math.floor(count*i/days)
  if(start>made&&run>0)throw Error('Start-up scrap exceeds daily production.')
  const scrap=Math.min(made,start)
  const rejected=Math.floor((made-scrap)*reject/100+1e-8)
  return [name,hours,planned/days,unplanned/days,run/days,made,scrap+rejected,made-scrap-rejected]
 })
 const totals=daily.reduce((a,row)=>a.map((x,j)=>x+row[j+1]),Array(7).fill(0))
 const m=JD.calc.bridge({cal:168,closure:168-ops,planned,unplanned,ideal,cast:count,crop:totals[5],down:0})
 return {...m,input,daily,totals,ideal,count,planned,unplanned,speed}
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
const headers=['Day','Scheduled h','Planned stops h','Breakdowns h','Run h','Made','Rejected','Good']
function table(head,rows){
 return '<div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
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
 const losses=[['Off schedule',168-m.ops],['Planned stops',m.planned],['Breakdowns',m.unplanned],['Speed loss',Math.max(0,m.ot-m.nop)],['Quality loss',m.nop-m.fpt],['Good output',m.fpt]]
 $('loss').innerHTML='<div class="bars">'+losses.map(([label,h],i)=>'<span>'+label+'</span><div><i style="width:'+h/168*100+'%;background:'+(i===5?'#036b61':i===2?'#ad4e26':'#196499')+'"></i></div><b>'+fmt(h,2)+' h</b>').join('')+'</div><p>Each bar uses the same 168-hour scale. Speed and quality losses are equivalent production hours at the ideal rate.</p>'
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
  for(const id of ['report','record','loss'])$(id).textContent='Check the weekly plan.'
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
 if(day===0&&row[3]>0){
  $('status').textContent='Monday · Breakdown · '+fmt(row[3],2)+' h'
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
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(v=>typeof v==='number'?Number(v.toFixed(6)):v).join(',')).join('\r\n')],{type:'text/csv'}))
 a.download='mill-week.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
load()
