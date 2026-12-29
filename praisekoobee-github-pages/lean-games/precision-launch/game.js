import {sample,fit,center,levels,factors,codes,plan,tol,target,optimize,loss} from './model.js'
import {range} from './range.js?v=arena1'
const $=id=>document.getElementById(id),draw=range($('field')),names=['Distance','Lateral offset'],fmt=(v,k=3)=>Number.isFinite(v)?v.toFixed(k):'—'
const table=(headers,rows)=>'<div class="scroll"><table><thead><tr>'+headers.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
let settings=[...center],data=[],history=[],page='range',mode=2,spent=0,busy=false,side=false,status='',best=null
const say=v=>{$('status').textContent=status=v}
const cost=()=>1500-spent,remaining=()=>data.filter(r=>!r.y)
const hit=y=>y.slice(0,mode).every((v,i)=>Math.abs(v-target[i])<=tol[i])
const measure=x=>{spent+=10;return sample(x)}
function stats(){
 $('cash').textContent='$'+cost();$('shots').textContent=spent/10;$('score').textContent=history.length?Math.max(...history.map(h=>h.score))+'/100':'—'
 $('goal').textContent='Target  7.00 ± 0.35 m'+(mode===2?'   /   Offset  0 ± 0.12 m':'')
 $('offsetBox').hidden=mode===1
 $('fire').disabled=busy||cost()<60;$('confirmShots').disabled=cost()<50
}
function set(x){
 settings=[...x]
 settings.forEach((v,i)=>{$('n'+i).value=$('s'+i).value=v})
 $('camera').textContent=side?'Rig view':'Side view'
 draw(settings,null,0,side)
 $('distance').textContent=$('offset').textContent='—';$('result').textContent='Ready'
}
const valid=(v,i)=>Number.isInteger(v)&&v>=levels[i][0]&&v<=levels[i][2]
$('controls').innerHTML=factors.map(([name,u,lo,hi],i)=>'<label><div><span>'+codes[i]+'</span> &nbsp;'+name+' ('+u+')</div><input type="number" min="'+lo+'" max="'+hi+'" id="n'+i+'"></label><input type="range" aria-label="'+name+'" min="'+lo+'" max="'+hi+'" id="s'+i+'">').join('')
center.forEach((_,i)=>{
 const edit=e=>{
  const v=e.target.valueAsNumber
  if(!valid(v,i)){e.target.value=settings[i];say('Enter a whole number between '+levels[i][0]+' and '+levels[i][2]+'.');return}
  settings[i]=v;set(settings)
 }
 $('s'+i).oninput=edit;$('n'+i).onchange=edit
})
$('camera').onclick=()=>{side=$('camera').textContent==='Side view';$('camera').textContent=side?'Rig view':'Side view';draw(settings,null,0,side)}
$('zero').onclick=()=>set(center)
$('guide').onclick=()=>$('help').showModal()
function open(id){
 if(busy)return
 page=id;for(const s of ['range','sheet','report','verify'])$(s).hidden=s!==id
 document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===id))
 say('');stats()
 if(id==='sheet')grid()
 if(id==='range')set(settings)
 if(id==='report')report()
 if(id==='verify')verify()
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>open(b.dataset.page))
function reset(m){
 if((data.length||spent)&&!confirm('Start a new game? Export first to keep your data.')){$('mode').value=mode;return}
 mode=m;spent=0;history=[];data=[];best=null;settings=[...center];side=false;$('camera').textContent='Side view';open('range')
}
$('mode').onchange=()=>reset(+$('mode').value)
$('reset').onclick=()=>reset(mode)
function lock(flag){
 busy=flag
 document.querySelectorAll('main button,main input,main select').forEach(b=>b.disabled=flag)
 stats()
}
function record(row){
 const s=measure(row.x)
 row.y=s.y;row.order=spent/10
 return s
}
$('fire').onclick=()=>{
 const row={x:[...settings]},s=record(row);data.push(row)
 lock(true);say('Launch in progress…')
 const start=performance.now()
 function frame(now){
  const t=Math.min(s.time,Math.max(0,now-start)/1500)
  draw(settings,s,t,side)
  if(t<s.time)return requestAnimationFrame(frame)
  $('distance').textContent=fmt(s.y[0])+' m';$('offset').textContent=fmt(s.y[1])+' m'
  $('result').textContent=hit(s.y)?'Hit':'Miss';$('camera').textContent='Rig view'
  lock(false);say('Shot '+row.order+' recorded. '+(cost()<60?'Use the remaining budget for confirmation.':'Adjust a factor or build a design in Experiment grid.'))
 }
 requestAnimationFrame(frame)
}
function add(){data.push({x:[...settings]});open('sheet');$('grid').scrollTop=$('grid').scrollHeight}
$('add').onclick=$('addRow').onclick=add
$('design').onchange=()=>{
 $('explain').textContent=({surface:'32 fractional corners + 12 axial points + 6 centers. Estimate interactions and curvature.',half:'Resolution VI · F = ABCDE. Estimate main effects and two-way interactions assuming higher orders are negligible.',full:'All 64 low/high settings. Separate two-factor interactions without aliasing.'})[$('design').value]+' Planned cost $'+({surface:500,half:320,full:640})[$('design').value]*Number($('reps').value)+'. Creating a design replaces the grid. Spent funds stay spent.'
}
$('reps').onchange=$('design').onchange
$('generate').onclick=()=>{
 const type=$('design').value,rows=plan(type,+$('reps').value)
 if(rows.length*10+50>cost())return say('Choose fewer replicates or a smaller design. Reserve $50 for confirmation.')
 if(data.length&&!confirm('Replace the entire grid? Export first to retain existing runs.'))return
 data=rows;$('degree').value=type==='surface'?3:2;grid();say('Randomized worksheet ready. Edit inputs before running.')
}
$('clear').onclick=()=>{data=data.filter(r=>r.y);grid()}
function grid(){
 const waiting=remaining().length
 $('count').textContent=(data.length-waiting)+' measured · '+waiting+' pending · $'+waiting*10+' to run. Paste six columns into any pending A cell. $50 reserved for confirmation.'
 $('next').disabled=!waiting||cost()<60;$('batch').disabled=!waiting||cost()<waiting*10+50
 $('grid').innerHTML=table(['Row','Shot',...factors.map(([l,u],i)=>codes[i]+' · '+l+' ('+u+')'),...names.slice(0,mode).map(n=>n+' (m)'),'Actions'],data.map((r,i)=>[i+1,r.order||'—',...r.x.map((v,j)=>r.y?v:'<input type="number" value="'+v+'" min="'+levels[j][0]+'" max="'+levels[j][2]+'" data-i="'+i+'" data-j="'+j+'" aria-label="Row '+(i+1)+' '+codes[j]+'">'),...names.slice(0,mode).map((_,j)=>fmt(r.y?.[j])), '<button data-load="'+i+'">Load</button> <button data-del="'+i+'">Remove</button>']))
}
$('grid').onchange=e=>{
 const {i,j}=e.target.dataset,v=e.target.valueAsNumber
 if(!valid(v,j)){e.target.value=data[i].x[j];return say('Allowed range for '+codes[j]+' is '+levels[j][0]+' to '+levels[j][2]+' in whole units.')}
 data[i].x[j]=v;say('Setting saved.')
}
$('grid').onpaste=e=>{
 if(e.target.dataset.j!=='0')return
 const raw=e.clipboardData.getData('text')
 if(!/[,\t\n]/.test(raw))return
 e.preventDefault()
 const first=+e.target.dataset.i,a=raw.trim().split(/\r?\n/).map(line=>line.split(/[,\t]/).map(s=>s.trim()?Number(s):NaN))
 if(a.length>300||a.some((x,i)=>x.length!==6||x.some((v,j)=>!valid(v,j))||data[first+i]?.y))return say('Paste up to 300 rows of six valid integers without headers. Measured rows cannot be replaced.')
 a.forEach((x,i)=>data[first+i]={x});grid();say(a.length+' settings pasted.')
}
$('grid').onclick=e=>{
 const {load,del}=e.target.dataset
 if(load!=null){settings=[...data[load].x];open('range')}
 if(del!=null&&(!data[del].y||confirm('Exclude this measurement? The shot cost stays charged.'))){data.splice(del,1);grid()}
}
function run(all){
 const queue=remaining().slice(0,all?undefined:1)
 queue.forEach(record);stats();grid();say(queue.length+' shots recorded. Analyze the completed rows.')
}
$('next').onclick=()=>run(false);$('batch').onclick=()=>run(true)
$('export').onclick=()=>{
 const lines=[['Study','Shot',...factors.map(([l,u])=>l+' ('+u+')'),...names.slice(0,mode).map(n=>n+' (m)')]]
 function line(tag,r){lines.push([tag,r.order,...r.x,...names.slice(0,mode).map((_,i)=>r.y?fmt(r.y[i],6):'')])}
 data.forEach(r=>line('Experiment',r));history.forEach((h,i)=>h.rows.forEach(r=>line('Confirmation '+(i+1),r)))
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([lines.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));link.download='Precision-launch.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function verify(){
 $('chosen').innerHTML='<p>'+settings.map((v,i)=>codes[i]+' = '+v+' '+factors[i][1]).join(' &nbsp; · &nbsp; ')+'</p>'
 $('history').innerHTML=history.map((h,i)=>'<h3>Series '+(i+1)+' · '+h.score+'/100 · '+h.hits+' of 5 hits</h3><p>A–F &nbsp; '+h.rows[0].x.join(' / ')+'</p>'+h.summary+table(['Shot',...names.slice(0,mode),'Result'],h.rows.map(r=>[r.order,...r.y.slice(0,mode).map(v=>fmt(v)+' m'),hit(r.y)?'Hit':'Miss']))).reverse().join('')
}
$('confirmShots').onclick=()=>{
 const rows=Array.from({length:5},()=>{const r={x:[...settings]};record(r);return r}),hits=rows.filter(r=>hit(r.y)).length
 const summary=table(['Response (m)','Predicted','Observed mean','Mean − prediction','Sample SD'],names.slice(0,mode).map((name,i)=>{
  const prediction=fit(data.filter(r=>r.y),i,+$('degree').value)?.predict(settings)
  const mean=rows.reduce((a,r)=>a+r.y[i],0)/5
  const sd=Math.sqrt(rows.reduce((a,r)=>a+(r.y[i]-mean)**2,0)/4)
  return [name,fmt(prediction),fmt(mean),fmt(mean-prediction),fmt(sd)]
 }))
 history.push({rows,hits,summary,score:hits?Math.round(16*hits+20*cost()/1500):0})
 stats();verify();say(hits===5?'All five shots hit the target. Challenge complete!':'Review the misses and refine your settings.')
}
const pv=p=>p==null?'—':p<.001?'&lt;0.001':fmt(p)
function plots(m,index){
 const scale=Math.max(...m.terms.slice(1,7).map(t=>Math.abs(t.b)),1e-8)
 const effects=m.terms.slice(1,7).map((t,i)=>{
  const w=120*Math.abs(t.b)/scale,y=38+i*30
  return '<text x="12" y="'+(y+11)+'">'+t.name+'</text><rect x="'+(t.b<0?175-w:175)+'" y="'+y+'" width="'+w+'" height="15" fill="'+(t.b<0?'#c15927':'#00766d')+'"/><text x="348" y="'+(y+12)+'" text-anchor="end">'+fmt(2*t.b)+'</text>'
 }).join('')
 const max=Math.max(...m.res.map(Math.abs),1e-8)
 const res=m.res.map((v,i)=>'<circle fill="#146e9b" cx="'+(46+300*i/(m.res.length-1))+'" cy="'+(122-82*v/max)+'" r="3"><title>'+fmt(v,5)+'</title></circle>').join('')
 let map='',lo=Infinity,hi=-Infinity
 for(let a=12;a<=24;a++)for(let c=25;c<=55;c++){
  const x=[...best.x];x[0]=a;x[2]=c
  const v=m.predict(x);lo=Math.min(lo,v);hi=Math.max(hi,v)
  const diff=(v-target[index])/tol[index]
  map+='<rect x="'+(41+(a-12)*23)+'" y="'+(34+(55-c)*5.5)+'" width="23.2" height="5.8" fill="'+(Math.abs(diff)<=1?'#06987d':diff<0?'#397bb5':'#df7e36')+'" opacity="'+Math.min(1,.4+Math.abs(diff)*.14)+'"><title>'+a+' kPa · '+c+'° · '+fmt(v)+' m</title></rect>'
 }
 const svg=(name,g)=>'<svg viewBox="0 0 360 245" role="img" aria-label="'+name+'"><text x="180" y="21" text-anchor="middle" font-weight="bold">'+name+'</text>'+g+'</svg>'
 return '<div class="plots">'+svg('Modeled high − low at center (m)','<path d="M175 30V212" stroke="#899"/>'+effects)+svg('Residuals vs run order (m)','<path d="M44 122H350" stroke="#899"/><text x="4" y="43">'+fmt(max)+'</text><text x="20" y="126">0</text><text x="2" y="207">−'+fmt(max)+'</text><text x="46" y="231">1</text><text x="327" y="231">'+m.res.length+'</text>'+res)+svg('Response surface · elevation vs pressure',map+'<text x="9" y="44">55°</text><text x="9" y="203">25°</text><text x="42" y="222">12</text><text x="155" y="222">kPa</text><text x="320" y="222">24</text><text x="180" y="240" text-anchor="middle">Blue below · Green in band · Orange above</text>')+'</div><p>Surface range '+fmt(lo)+' to '+fmt(hi)+' m. Other factors held at the suggested settings. Inspect residuals for trends or changing spread.</p>'
}
function report(){
 const rows=data.filter(r=>r.y).sort((a,b)=>a.order-b.order),d=+$('degree').value
 const models=names.slice(0,mode).map((_,i)=>fit(rows,i,d))
 $('analysis').innerHTML='<p>'+rows.length+' completed runs. '+factors.map(([l],i)=>codes[i]+' = '+l).join(' · ')+'</p>'
 if(models.some(m=>!m)){
  $('analysis').innerHTML+='<div class="note">This model needs at least '+[0,8,23,29][d]+' runs with independently estimable terms and a varying response. Use a composite design to estimate separate squared effects, or choose a simpler model.</div>'
  return
 }
 best=optimize(models)
 $('analysis').innerHTML+='<div class="note"><b>Suggested settings · A through F</b><p>'+best.x.map((v,i)=>codes[i]+' = '+v+' '+factors[i][1]).join(' · ')+'</p>'+models.map((m,i)=>'<p>'+names[i]+' prediction '+fmt(best.y[i])+' m · 95% prediction interval for one shot '+fmt(best.y[i]-m.interval(best.x))+' to '+fmt(best.y[i]+m.interval(best.x))+' m</p>').join('')+'<button class="primary" id="apply">Load settings for confirmation →</button></div><p>The search minimizes Σ[(ŷ − target) / tolerance]² across five settings per factor, rounded to whole units. Predictions between factorial corners depend on the model. Confirm with independent trials.</p>'+
 models.map((m,i)=>'<h2>Regression for '+names[i]+' (m)</h2><h3>Model Summary</h3>'+table(['S','R²','R² (adj)'],[[fmt(Math.sqrt(m.ms),5),fmt(100*m.r2,2)+'%',fmt(100*m.adj,2)+'%']])+'<h3>Analysis of Variance</h3>'+table(['Source','DF','Adj SS','Adj MS','F-Value','P-Value'],[['Regression',m.k,fmt(m.model,5),fmt(m.model/m.k,5),fmt(m.F,2),pv(m.p)],['Error',m.df,fmt(m.sse,5),fmt(m.ms,5),'',''],['Total',rows.length-1,fmt(m.total,5),'','','']])+'<h3>Factor and residual plots</h3>'+plots(m,i)+'<details><summary>Coded Coefficients · '+m.terms.length+' terms</summary><p>xᵢ = (Xᵢ − centerᵢ) / half-rangeᵢ. Multiply coded factors for interactions. The fitted response is the sum of each coefficient times its term.</p>'+table(['Term','Coef','SE Coef','T-Value','P-Value'],m.terms.map(t=>[t.name,fmt(t.b,6),fmt(t.se,6),fmt(t.t,2),pv(t.p)]))+'</details>').join('')
 $('apply').onclick=()=>{settings=[...best.x];open('verify')}
}
$('degree').onchange=report
$('design').onchange()
open('range')
say('Start with one shot or create a randomized experiment in the grid.')
