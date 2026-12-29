import {sample,fit,center,levels,factors,codes,plan,tol,target,optimize,loss} from './model.js?v=doe3'
import {range} from './range.js?v=flight1'
const $=id=>document.getElementById(id),draw=range($('field')),names=['Distance','Lateral offset'],fmt=(v,k=3)=>Number.isFinite(v)?v.toFixed(k):'—'
const table=(headers,rows)=>'<div class="scroll"><table><thead><tr>'+headers.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
let settings=[...center],data=[],history=[],page='range',mode=1,spent=0,busy=false,side=false,status='',best=null
const challenges=[
 ['Beginner',[0,2],250,5,'full'],
 ['Intermediate',[0,2,3],400,6,'full'],
 ['Advanced',[0,1,2,3],700,7,'full'],
 ['Black Belt',[0,1,2,3,4,5],950,8,'half'],
 ['Master Black Belt',[0,1,2,3,4,5],1500,9,'full'],
 ['Optimization',[0,2,3],500,7,'surface'],
 ['Custom',[],1500,7,'full']
]
let level=1,active=challenges[1][1],budget=400,archive=[],phase=false,custom=[0,2,3]
$('level').innerHTML=challenges.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')
function configure(){
 const [name,ids,funds,distance,type]=challenges[level]
 if(!phase){active=level===6?custom:ids;budget=funds;target[0]=distance;target[1]=mode===1||active.includes(5)?0:.24}
 $('level').value=level
 $('metres').textContent=target[0]+' m'
 $('stage').textContent=(phase?'Response optimization':name)+' · '+active.length+' active factors · $'+budget+' budget'
 $('fixed').textContent='Active  '+active.map(i=>codes[i]+' '+factors[i][0]).join(' · ')+
  (active.length===6?'':'   |   Fixed  '+center.map((v,i)=>active.includes(i)?'':codes[i]+' = '+v+' '+factors[i][1]).filter(Boolean).join(' · '))
 center.forEach((_,i)=>{
  $('pin'+i).hidden=$('n'+i).parentElement.hidden=$('s'+i).hidden=!active.includes(i)
 })
 const corners=2**active.length
 $('design').innerHTML='<option value="full">Full factorial · '+corners+'</option>'+
 (active.length===6?'<option value="half">Half factorial · 32</option>':'')+
 '<option value="surface">Face-centered composite · '+((active.length===6?32:corners)+2*active.length+6)+'</option>'
 $('design').value=phase?'surface':type
 $('reps').value=1
 $('degree').value=phase||type==='surface'?3:active.length===2?1:2
 $('design').onchange()
}
$('choose').onclick=()=>{
 $('choices').innerHTML=table(['Use','Factor','Low','Center','High'],factors.map(([n,u],i)=>['<input type="checkbox" aria-label="'+n+'" value="'+i+'" '+(active.includes(i)?'checked':'')+'>',codes[i]+' · '+n+' ('+u+')',...levels[i]]))
 $('warning').textContent='Applying a custom selection starts a new challenge.'
 $('picker').showModal()
}
$('cancel').onclick=()=>$('picker').close()
$('accept').onclick=()=>{
 const selected=Array.from(document.querySelectorAll('#choices :checked'),e=>+e.value)
 if(selected.length<2){$('warning').textContent='Select at least two factors.';return}
 $('picker').close();reset(mode,6,selected)
}
$('level').onchange=()=>{
 const next=+$('level').value
 if(next===6){$('level').value=level;$('choose').click()}else reset(mode,next)
}
const say=v=>{$('status').textContent=status=v}
const cost=()=>budget-spent,remaining=()=>data.filter(r=>!r.y)
const hit=y=>y.slice(0,mode).every((v,i)=>Math.abs(v-target[i])<=tol[i])
const measure=x=>{spent+=10;return sample(x)}
function stats(){
 $('cash').textContent='$'+cost();$('shots').textContent=spent/10;$('score').textContent=history.length?Math.max(...history.map(h=>h.score))+'/100':'—'
 $('goal').textContent='Target  '+fmt(target[0],2)+' ± 0.35 m'+(mode===2?'   /   Offset  '+fmt(target[1],2)+' ± 0.12 m':'')
 $('offsetBox').hidden=mode===1
 $('fire').disabled=busy||cost()<60;$('confirmShots').disabled=cost()<50
}
function clearLanding(){
 $('landing').hidden=$('flight').hidden=true
 $('fire').textContent='Launch ball · $10'
}
function set(x){
 clearLanding()
 $('pins').hidden=side
 settings=[...x]
 settings.forEach((v,i)=>{$('n'+i).value=$('s'+i).value=v})
 if(!$('adjust').hidden)showDial(edited)
 $('camera').textContent=side?'Rig view':'Side view'
 draw(settings,null,0,side)
 $('distance').textContent=$('offset').textContent='—';$('result').textContent='Ready'
}
const valid=(v,i)=>Number.isInteger(v)&&v>=levels[i][0]&&v<=levels[i][2]
$('controls').innerHTML=factors.map(([name,u,lo,hi],i)=>'<label><div><span>'+codes[i]+'</span> &nbsp;'+name+' ('+u+')</div><input type="number" min="'+lo+'" max="'+hi+'" id="n'+i+'"></label><input type="range" aria-label="'+name+'" min="'+lo+'" max="'+hi+'" id="s'+i+'">').join('')
center.forEach((_,i)=>{
 const edit=e=>{
  const v=e.target.valueAsNumber
  if(!active.includes(i)||!valid(v,i)){e.target.value=settings[i];say('Enter a whole number between '+levels[i][0]+' and '+levels[i][2]+'.');return}
  settings[i]=v;set(settings)
 }
 $('s'+i).oninput=edit;$('n'+i).onchange=edit
})
let edited=0
function showDial(i){
 edited=i
 const [name,unit,min,max]=factors[i]
 $('factorName').textContent=codes[i]+' · '+name+'   '+settings[i]+' '+unit
 Object.assign($('dial'),{min,max,value:settings[i]})
 $('adjust').hidden=false
}
$('pins').innerHTML=center.map((_,i)=>'<button class="pin" id="pin'+i+'" aria-label="Adjust '+factors[i][0]+'">'+codes[i]+'</button>').join('')
center.forEach((_,i)=>$('pin'+i).onclick=()=>showDial(i))
$('done').onclick=()=>$('adjust').hidden=true
$('dial').oninput=()=>{settings[edited]=+$('dial').value;set(settings)}
$('camera').onclick=()=>{clearLanding();$('adjust').hidden=true;side=$('camera').textContent==='Side view';$('pins').hidden=side;$('camera').textContent=side?'Rig view':'Side view';draw(settings,null,0,side)}
$('zero').onclick=()=>set(center)
$('guide').onclick=()=>$('help').showModal()
function open(id){
 if(busy)return
 $('adjust').hidden=true;page=id;for(const s of ['range','sheet','report','verify'])$(s).hidden=s!==id
 document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===id))
 say('');stats()
 if(id==='sheet')grid()
 if(id==='range')set(settings)
 if(id==='report')report()
 if(id==='verify')verify()
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>open(b.dataset.page))
function reset(m,next=level,selection=custom){
 if((data.length||spent)&&!confirm('Start a new game? Export first to keep your data.')){$('mode').value=mode;$('level').value=level;return}
 level=next;custom=selection;mode=m;archive=[];phase=false;configure()
 spent=0;history=[];data=[];best=null;settings=[...center];side=false;$('camera').textContent='Side view';open('range')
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
function measureTape(d){
 const width=$('tape').clientWidth
 if(!width)return
 const px=Math.max(5,width/105),cm=d*100
 let ticks=''
 for(let n=Math.floor(cm-width/(2*px));n<=cm+width/(2*px);n++){
  ticks+='<i style="left:'+((n-cm)*px+width/2)+'px;height:'+(n%10===0?18:n%5===0?13:7)+'px">'+(n%10===0?'<span>'+(n/100).toFixed(1)+'</span>':'')+'</i>'
 }
 $('tape').innerHTML=ticks+'<strong></strong>'
}
let lastDistance
new ResizeObserver(()=>{if(!$('landing').hidden)measureTape(lastDistance)}).observe($('tape'))
$('repeat').onclick=()=>$('fire').click()
$('fire').onclick=()=>{
 if(busy||cost()<60)return
 clearLanding();$('pins').hidden=$('adjust').hidden=true
 $('flight').hidden=false
 $('distance').textContent=$('offset').textContent='—';$('result').textContent='Ready'
 const row={x:[...settings]},s=record(row);data.push(row)
 lock(true);say('Launch in progress…')
 const start=performance.now()
 function frame(now){
  const elapsed=Math.max(0,now-start),charge=Math.min(1,elapsed/1250)
  const t=Math.max(0,Math.min(s.time,(elapsed-1400)/1500))
  const zoom=Math.min(1,Math.max(0,(elapsed-1400-1500*s.time)/950))
  $('flight').textContent=elapsed<480?'Loading foam ball':elapsed<1250?'Charging · '+Math.round(charge*settings[0])+' kPa':elapsed<1550?'Pressure release':zoom?'Measuring landing':'In flight · '+fmt(s.at(t)[0],2)+' m'
  draw(settings,elapsed<1400?null:s,t,false,charge,zoom)
  if(zoom<1)return requestAnimationFrame(frame)
  $('flight').hidden=true;$('landing').hidden=false
  lastDistance=s.y[0];measureTape(lastDistance)
  $('landingData').textContent=fmt(lastDistance)+' m  ·  Offset '+(s.y[1]>0?'+':'')+fmt(s.y[1])+' m'
  $('fire').textContent='Fire again · $10'
  $('distance').textContent=fmt(s.y[0])+' m';$('offset').textContent=fmt(s.y[1])+' m'
  $('result').textContent=hit(s.y)?'Hit':'Miss';$('camera').textContent='Rig view'
  lock(false);$('repeat').disabled=cost()<60;say('Shot '+row.order+' recorded. '+(cost()<60?'Use the remaining budget for confirmation.':'Adjust a factor or build a design in Experiment grid.'))
 }
 requestAnimationFrame(frame)
}
function add(){data.push({x:[...settings]});open('sheet');$('grid').scrollTop=$('grid').scrollHeight}
$('add').onclick=$('addRow').onclick=add
$('design').onchange=()=>{
 const type=$('design').value,n=plan(type,+$('reps').value,active).length
 $('explain').textContent=({surface:'Face-centered central composite design · α = 1 · six centers per replicate.',half:'Resolution VI · I = ABCDEF. Higher-order interactions assumed negligible.',full:'All low and high combinations. Replicate to estimate pure error.'})[type]+' '+n+' runs · $'+10*n+' plus $50 for confirmation. Replacing the grid does not refund shots.'

}
$('reps').onchange=$('design').onchange
$('generate').onclick=()=>{
 const type=$('design').value,rows=plan(type,+$('reps').value,active)
 if(rows.length*10+50>cost())return say('Choose fewer replicates or a smaller design. Reserve $50 for confirmation.')
 if(data.length&&!confirm('Replace the entire grid? Export first to retain existing runs.'))return
 data=rows;$('degree').value=type==='surface'?3:active.length===2&&rows.length===4?1:2;grid();say('Randomized worksheet ready. Edit inputs before running.')
}
$('clear').onclick=()=>{data=data.filter(r=>r.y);grid()}
function grid(){
 const waiting=remaining().length
 $('count').textContent=(data.length-waiting)+' measured · '+waiting+' pending · $'+waiting*10+' to run. Paste active columns or all six into the first active cell. Fixed settings must match. $50 reserved for confirmation.'
 $('next').disabled=!waiting||cost()<60;$('batch').disabled=!waiting||cost()<waiting*10+50
 $('grid').innerHTML=table(['StdOrder','RunOrder','PtType','Blocks','Shot',...factors.map(([l,u],i)=>codes[i]+' · '+l+' ('+u+')'),...names.slice(0,mode).map(n=>n+' (m)'),'Actions'].map((h,i)=>i<11+mode?'<small>C'+(i+1)+'</small><br>'+h:h),data.map((r,i)=>[r.std??'—',i+1,r.pt??'—',1,r.order||'—',...r.x.map((v,j)=>r.y||!active.includes(j)?v:'<input type="number" value="'+v+'" min="'+levels[j][0]+'" max="'+levels[j][2]+'" data-i="'+i+'" data-j="'+j+'" aria-label="Row '+(i+1)+' '+codes[j]+'">'),...names.slice(0,mode).map((_,j)=>fmt(r.y?.[j])), '<button data-load="'+i+'">Load</button> <button data-del="'+i+'">Remove</button>']))
}
$('grid').onchange=e=>{
 const {i,j}=e.target.dataset,v=e.target.valueAsNumber
 if(!valid(v,j)){e.target.value=data[i].x[j];return say('Allowed range for '+codes[j]+' is '+levels[j][0]+' to '+levels[j][2]+' in whole units.')}
 delete data[i].std;delete data[i].pt;data[i].x[j]=v;say('Setting saved.')
}
$('grid').onpaste=e=>{
 if(+e.target.dataset.j!==active[0])return
 const raw=e.clipboardData.getData('text')
 if(!/[,\t\n]/.test(raw))return
 e.preventDefault()
 const first=+e.target.dataset.i,a=raw.trim().split(/\r?\n/).map(line=>line.split(/[,\t]/).map(s=>s.trim()?Number(s):NaN))
 a.forEach((row,i)=>{if(row.length===active.length)a[i]=center.map((v,j)=>active.includes(j)?row[active.indexOf(j)]:v)})
 if(a.length>300||a.some((x,i)=>x.length!==6||x.some((v,j)=>!valid(v,j)||(!active.includes(j)&&v!==center[j]))||data[first+i]?.y))return say('Paste up to 300 rows of valid settings in active or A–F order, with fixed factors at center. Measured rows cannot be replaced.')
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
 const lines=[['StdOrder','RunOrder','PtType','Blocks','Shot',...factors.map(([l,u])=>l+' ('+u+')'),...names.slice(0,mode).map(n=>n+' (m)'),'Study']]
 function line(tag,r,i){lines.push([r.std,i+1,r.pt,1,r.order,...r.x,...names.slice(0,mode).map((_,i)=>r.y?fmt(r.y[i],6):''),tag])}
 archive.forEach((r,i)=>line('Screening',r,i));data.forEach((r,i)=>line(phase?'Optimization':'Experiment',r,i));history.forEach((h,i)=>h.rows.forEach((r,j)=>line('Confirmation '+(i+1),r,j)))
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([lines.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));link.download='Precision-launch.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function verify(){
 const measured=data.filter(r=>r.y).sort((a,b)=>a.order-b.order)
 $('chosen').innerHTML='<label>Settings from experiment<select id="source"><option value="" disabled selected>Current settings</option>'+measured.map((r,i)=>'<option value="'+i+'">Shot '+r.order+' · '+r.y.slice(0,mode).map(v=>fmt(v)+' m').join(' / ')+'</option>').join('')+'</select></label><p>'+settings.map((v,i)=>codes[i]+' = '+v+' '+factors[i][1]).join(' &nbsp; · &nbsp; ')+'</p>'
 $('source').onchange=()=>{
  const id=$('source').value
  if(id==='')return
  settings=[...measured[id].x];verify();$('source').value=id
 }
 $('history').innerHTML=history.map((h,i)=>'<h3>Series '+(i+1)+' · '+h.score+'/100 · '+h.hits+' of 5 hits</h3><p>A–F &nbsp; '+h.rows[0].x.join(' / ')+'</p>'+h.summary+table(['Shot',...names.slice(0,mode),'Result'],h.rows.map(r=>[r.order,...r.y.slice(0,mode).map(v=>fmt(v)+' m'),hit(r.y)?'Hit':'Miss']))).reverse().join('')
}
$('confirmShots').onclick=()=>{
 const rows=Array.from({length:5},()=>{const r={x:[...settings]};record(r);return r}),hits=rows.filter(r=>hit(r.y)).length
 const summary=table(['Response (m)','Predicted','Observed mean','Mean − prediction','Sample SD'],names.slice(0,mode).map((name,i)=>{
  const prediction=fit(data.filter(r=>r.y),i,+$('degree').value,active)?.predict(settings)
  const mean=rows.reduce((a,r)=>a+r.y[i],0)/5
  const sd=Math.sqrt(rows.reduce((a,r)=>a+(r.y[i]-mean)**2,0)/4)
  return [name,fmt(prediction),fmt(mean),fmt(mean-prediction),fmt(sd)]
 }))
 history.push({rows,hits,summary,score:hits?Math.round(16*hits+20*cost()/budget):0})
 stats();verify();say(hits===5?'All five shots hit the target. Challenge complete!':'Review the misses and refine your settings.')
}
const pv=p=>p==null?'—':p<.001?'&lt;0.001':fmt(p)
function plots(m,index){
 const scale=Math.max(...m.terms.slice(1,1+active.length).map(t=>Math.abs(t.b)),1e-8)
 const effects=m.terms.slice(1,1+active.length).map((t,i)=>{
  const w=120*Math.abs(t.b)/scale,y=38+i*30
  return '<text x="12" y="'+(y+11)+'">'+t.name+'</text><rect x="'+(t.b<0?175-w:175)+'" y="'+y+'" width="'+w+'" height="15" fill="'+(t.b<0?'#c15927':'#00766d')+'"/><text x="348" y="'+(y+12)+'" text-anchor="end">'+fmt(2*t.b)+'</text>'
 }).join('')
 const max=Math.max(...m.res.map(Math.abs),1e-8)
 const res=m.res.map((v,i)=>'<circle fill="#146e9b" cx="'+(46+300*i/(m.res.length-1))+'" cy="'+(122-82*v/max)+'" r="3"><title>'+fmt(v,5)+'</title></circle>').join('')
 let map='',lo=Infinity,hi=-Infinity
 const [u,w]=active,[a0,,a1]=levels[u],[c0,,c1]=levels[w],dx=299/(a1-a0+1),dy=170/(c1-c0+1)
 for(let a=a0;a<=a1;a++)for(let c=c0;c<=c1;c++){
  const x=[...best.x];x[u]=a;x[w]=c
  const v=m.predict(x);lo=Math.min(lo,v);hi=Math.max(hi,v)
  const diff=(v-target[index])/tol[index]
  map+='<rect x="'+(41+(a-a0)*dx)+'" y="'+(34+(c1-c)*dy)+'" width="'+(dx+.25)+'" height="'+(dy+.25)+'" fill="'+(Math.abs(diff)<=1?'#06987d':diff<0?'#397bb5':'#df7e36')+'" opacity="'+Math.min(1,.4+Math.abs(diff)*.14)+'"><title>'+a+' '+factors[u][1]+' · '+c+' '+factors[w][1]+' · '+fmt(v)+' m</title></rect>'
 }
 const svg=(name,g)=>'<svg viewBox="0 0 360 245" role="img" aria-label="'+name+'"><text x="180" y="21" text-anchor="middle" font-weight="bold">'+name+'</text>'+g+'</svg>'
 return '<div class="plots">'+svg('Modeled high − low at center (m)','<path d="M175 30V212" stroke="#899"/>'+effects)+svg('Residuals vs run order (m)','<path d="M44 122H350" stroke="#899"/><text x="4" y="43">'+fmt(max)+'</text><text x="20" y="126">0</text><text x="2" y="207">−'+fmt(max)+'</text><text x="46" y="231">1</text><text x="327" y="231">'+m.res.length+'</text>'+res)+svg('Contour Plot · '+codes[w]+' vs '+codes[u]+'',map+'<text x="9" y="44">'+c1+'</text><text x="9" y="203">'+c0+'</text><text x="42" y="222">'+a0+'</text><text x="155" y="222">'+codes[u]+' ('+factors[u][1]+')</text><text x="320" y="222">'+a1+'</text><text x="180" y="240" text-anchor="middle">Blue below · Green in band · Orange above</text>')+'</div><p>Surface range '+fmt(lo)+' to '+fmt(hi)+' m. Other factors held at the suggested settings. Inspect residuals for trends or changing spread.</p>'
}
function report(){
 const rows=data.filter(r=>r.y).sort((a,b)=>a.order-b.order),d=+$('degree').value
 const models=names.slice(0,mode).map((_,i)=>fit(rows,i,d,active))
 $('analysis').innerHTML='<h3>Worksheet Inputs</h3><p>Responses · '+names.slice(0,mode).map((n,i)=>'C'+(12+i)+' '+n).join(' · ')+'</p><p>'+rows.length+' completed runs. '+active.map(i=>'C'+(6+i)+' '+codes[i]+' = '+factors[i][0]).join(' · ')+'</p>'
 if(rows.length)$('analysis').innerHTML+='<details><summary>View experiment inputs and measured responses</summary>'+table(['Shot',...active.map(i=>codes[i]),...names.slice(0,mode)],rows.map(r=>[r.order,...active.map(i=>r.x[i]),...r.y.slice(0,mode).map(v=>fmt(v,6))]))+'</details>'
 if(models.some(m=>!m)){
  $('analysis').innerHTML+='<div class="note">This model needs at least '+(2+active.length+(d>1?active.length*(active.length-1)/2:0)+(d===3?active.length:0))+' runs with independently estimable terms and a varying response. Use a composite design to estimate separate squared effects, or choose a simpler model.</div>'
  return
 }
 best=optimize(models,active)
 $('analysis').innerHTML+='<div class="note"><b>Suggested settings · A through F</b><p>'+best.x.map((v,i)=>codes[i]+' = '+v+' '+factors[i][1]).join(' · ')+'</p>'+models.map((m,i)=>'<p>'+names[i]+' prediction '+fmt(best.y[i])+' m · 95% prediction interval for one shot '+fmt(best.y[i]-m.interval(best.x))+' to '+fmt(best.y[i]+m.interval(best.x))+' m</p>').join('')+'<button class="primary" id="apply">Load settings for confirmation →</button></div><p>The search minimizes Σ[(ŷ − target) / tolerance]² across five settings per factor, rounded to whole units. Predictions between factorial corners depend on the model. Confirm with independent trials.</p>'+
 models.map((m,i)=>'<h2>Regression for '+names[i]+' (m)</h2><h3>Model Summary</h3>'+table(['S','R²','R² (adj)','R² (pred)'],[[fmt(Math.sqrt(m.ms),5),fmt(100*m.r2,2)+'%',fmt(100*m.adj,2)+'%',m.predicted==null?'—':fmt(100*m.predicted,2)+'%']])+'<h3>Analysis of Variance</h3>'+table(['Source','DF','Adj SS','Adj MS','F-Value','P-Value'],[['Regression',m.k,fmt(m.model,5),fmt(m.model/m.k,5),fmt(m.F,2),pv(m.p)],...m.terms.slice(1).map(t=>['  '+t.name,1,fmt(t.t**2*m.ms,5),fmt(t.t**2*m.ms,5),fmt(t.t**2,2),pv(t.p)]),['Error',m.df,fmt(m.sse,5),fmt(m.ms,5),'',''],...(m.pureDF&&m.lofDF?[['Lack-of-Fit',m.lofDF,fmt(m.lofSS,5),fmt(m.lofSS/m.lofDF,5),fmt(m.lofF,2),pv(m.lofP)],['Pure Error',m.pureDF,fmt(m.pureSS,5),fmt(m.pureSS/m.pureDF,5),'','']]:[]),['Total',rows.length-1,fmt(m.total,5),'','','']])+(m.lofP!=null&&m.lofP<.05?'<p class="note">Significant lack of fit at α = 0.05. Review curvature and interactions before accepting the recommendation.</p>':'')+'<h3>Factor and residual plots</h3>'+plots(m,i)+'<details><summary>Coded Coefficients · '+m.terms.length+' terms</summary><p>xᵢ = (Xᵢ − centerᵢ) / half-rangeᵢ. Multiply coded factors for interactions. The fitted response is the sum of each coefficient times its term.</p>'+table(['Term','Coef','SE Coef','T-Value','P-Value','VIF'],m.terms.map((t,j)=>[t.name,fmt(t.b,6),fmt(t.se,6),fmt(t.t,2),pv(t.p),fmt(m.vif[j],2)]))+'</details>').join('')
 screening(models,rows)
 $('apply').onclick=()=>{settings=[...best.x];open('verify')}
}
$('degree').onchange=report
configure()
open('range')
say('Start with one shot or create a randomized experiment in the grid.')

function screening(models,rows){
 const panel=$('analysis')
 const designSummary=table(['Factor','Low','Center','High','Observed min','Observed max'],active.map(i=>{
  const values=rows.map(r=>r.x[i])
  return [codes[i]+' · '+factors[i][0],...levels[i],Math.min(...values),Math.max(...values)]
 }))
 const interval=(y,r)=>'('+fmt(y-r)+', '+fmt(y+r)+')'
 panel.querySelector('.note').insertAdjacentHTML('afterend','<h3>Prediction for Suggested Settings</h3>'+table(['Response (m)','Fit','SE Fit','95% CI','95% PI'],models.map((m,i)=>[names[i],fmt(best.y[i]),fmt(m.seFit(best.x),5),interval(best.y[i],m.ci(best.x)),interval(best.y[i],m.interval(best.x))]))+'<p>CI estimates the mean response. PI covers an individual future shot under the fitted model.</p>')
 panel.insertAdjacentHTML('afterbegin','<h3>Design Summary</h3><p>Worksheet inputs · '+rows.length+' measured rows · '+remaining().length+' pending excluded · '+mode+' response(s)</p>'+designSummary)
 models.forEach((m,i)=>{
  const equation=m.terms.map((t,j)=>(j?(t.b<0?' − ':' + '):t.b<0?'−':'')+fmt(Math.abs(t.b),5)+(j?' '+t.name:'')).join('')
  panel.querySelectorAll('details')[i+1].insertAdjacentHTML('beforebegin','<h3>Regression Equation in Coded Units</h3><p>ŷ'+(i?'₂':'₁')+' = '+equation+'</p>')
 })
 if(phase||active.length<3||+$('degree').value===3)return
 const ranked=active.map((id,j)=>{
  const terms=models.map(m=>m.terms[j+1])
  return {id,terms,size:Math.max(...terms.map(t=>Math.abs(t.t??0)))}
 }).sort((a,b)=>b.size-a.size)
 const retainRotation=mode===2&&active.includes(5)
 if(retainRotation&&ranked.findIndex(r=>r.id===5)>2)ranked.splice(2,0,...ranked.splice(ranked.findIndex(r=>r.id===5),1))
 panel.insertAdjacentHTML('beforeend','<h2>Screening → Response Surface Design</h2><p>Ranked by the largest absolute main-effect T-value across responses. Review interactions and P-values before choosing three factors. Ranking alone does not establish significance.'+(retainRotation?' Rotation is retained for offset control.':'')+'</p>'+
 table(['Use','Factor',...names.slice(0,mode).flatMap(n=>[n+' T',n+' P'])],ranked.map(({id,terms},i)=>['<input type="checkbox" aria-label="Retain '+codes[id]+'" value="'+id+'" '+(i<3?'checked':'')+(retainRotation&&id===5?' disabled':'')+' class="retain">',codes[id]+' · '+factors[id][0],...terms.flatMap(t=>[fmt(t.t),pv(t.p)])]))+
 '<p>Hold other factors at center. Archive measured screening rows for CSV and replace pending rows. The target and budget carry over. Only fresh measurements enter the quadratic fit.</p><button id="follow" class="primary">Create 20-run optimization study</button><p id="followMsg"></p>')
 const note=$('followMsg')
 if(cost()<250){$('follow').disabled=true;note.textContent='This stage requires $200 for trials plus $50 for confirmation.'}
 $('follow').onclick=()=>{
  const ids=Array.from(panel.querySelectorAll('.retain:checked'),e=>+e.value).sort()
  if(ids.length!==3){note.textContent='Select exactly three factors.';return}
  if(remaining().length&&!confirm('Discard pending rows and continue?'))return
  archive=[...data.filter(r=>r.y)];phase=true;active=ids;settings=[...center];best=null
  configure();data=plan('surface',1,active);open('sheet')
  say('Screening archived. Run the 20 new trials and analyze the quadratic model.')
 }
}
