const table=(h,rows)=>'<div class="scroll"><table><thead><tr>'+h.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const cards=items=>'<div class="metrics">'+items.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div>'
const btn=(label,cmd)=>'<button onclick="'+cmd+'">'+label+'</button>',opts=(arr,i)=>arr.map((v,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+v+'</option>').join('')
const $=id=>document.getElementById(id),money=v=>v.toLocaleString('en-CA',{style:'currency',currency:'CAD',maximumFractionDigits:0}),pct=x=>(100*x).toFixed(2)+'%',num=v=>v.toLocaleString('en-CA',{maximumFractionDigits:2})
const tabs=['Decision','Distribution','Sensitivity','Stress tests','Convergence','Trial ledger','Model guide'],types=['Triangular','Uniform','Fixed','Beta-PERT'],colors=['#1764a1','#00796b']
let data,active=0,busy=false,wide=false,token=0,started=0
const mission=()=>missions[+$('case').value]
window.paint=(focus=false)=>{
 if(focus)window.plant?.focus(wide?'plant':mission().cam)
 window.plant?.update({call:!busy&&data&&data.b.p>data.cfg.risk?'risk':'',running:busy,values:{},readingStation:mission().cam,rate:1.25,unsafe:false,reading:busy?Math.round($('progress').value*100)+'%':data?'COMPLETE':'READY',crossing:started})
}
function variable(i){
 let t=+$('type'+i).value
 for(let j=1;j<=3;j++)$('v'+i+j).disabled=t===2?j!==2:t===1&&j===2
}
function load(){
 // A case change must cancel the old generation before starting the new run.
 invalidate();refreshTimer=null
 let m=mission()
 $('tag').textContent='RISK CASE 0'+(1+ +$('case').value)+'   /   '+m.plan.toUpperCase()
 for(let key of ['title','brief','lever','event'])$(key).textContent=m[key]
 for(let key of ['limit','fee','effect','chance'])$(key).value=m[key]
 $('formula').textContent=m.rule
 $('rho').value=0;$('risk').value=15;wide=false;$('view').textContent='Full facility'
 $('inputs').innerHTML=m.inputs.map(([name,...v],i)=>'<div class="variable"><b>'+(i+1)+' · '+name+'</b><select aria-label="'+name+' distribution" id="type'+i+'" onchange="variable('+i+')">'+opts(types,0)+'</select><div class="row">'+v.map((n,j)=>'<label>'+['Low','Mode / fixed','High'][j]+'<input id="v'+i+(j+1)+'" type="number" min="0" step="any" value="'+n+'"></label>').join('')+'</div></div>').join('')
 active=0;paint(true);run()
}
function value(id,min=-1e9,max=1e9){
 let v=$(id).valueAsNumber
 if(!Number.isFinite(v)||v<min||v>max){$(id).focus();throw Error('Enter '+min+' to '+max+' for '+$(id).parentElement.textContent.trim()+'.')}
 return v
}
function config(){
 let params=mission().inputs.map(([name],i)=>{
 let t=+$('type'+i).value,max=name.includes('%')?100:1e8
 let b=t===1?0:value('v'+i+2,0,max),a=t===2?b:value('v'+i+1,0,max),c=t===2?b:value('v'+i+3,0,max)
 if(t!==2&&(a>=c||t!==1&&(b<a||b>c)))throw Error(name+' needs low < high with the mode inside the range. Use Fixed for a constant.')
 return [t,a,t===1?(a+c)/2:b,c]
 })
 let seed=value('seed',1,999999999)
 if(!Number.isInteger(seed))throw Error('Use a whole number for the seed.')
 return {id:+$('case').value,n:+$('n').value,seed,limit:value('limit'),risk:value('risk',0,100)/100,fee:value('fee',0),effect:value('effect',0,100),chance:value('chance',0,100),rho:+$('rho').value,params}
}
function state(running,msg){
 busy=running;$('run').textContent=busy?'Cancel run':'▶ Run simulation'
 $('rerun').disabled=busy;$('line').textContent=busy?'Sampling':'Standby';$('status').textContent=msg;paint()
}
let refreshTimer
function invalidate(){
 clearTimeout(refreshTimer)
 token++;$('results').hidden=true;data=null;$('progress').value=0;state(false,'Inputs changed. Run again to update results.')
}
function run(scroll=false){
 clearTimeout(refreshTimer)
 if(busy){invalidate();$('status').textContent='Run cancelled.';return}
 let id=++token,cfg,sim
 $('results').hidden=true;data=null
 try{cfg=config();sim=simulator(cfg)}catch(e){$('setup').open=true;state(false,e.message);return}
 started=performance.now();state(true,'Sampling the same conditions for both options…')
 function batch(){
 if(id!==token)return
 try{
 let end=Math.min(cfg.n,sim.rows.length+Math.max(500,Math.ceil(cfg.n/20)))
 while(sim.rows.length<end)sim.next()
 $('progress').value=end/cfg.n;paint();$('line').textContent=num(end)+' trials'
 if(end<cfg.n)return requestAnimationFrame(batch)
 data=analyze(cfg,sim.rows);state(false,num(end)+' paired trials complete · seed '+cfg.seed)
 $('line').textContent='Complete';$('results').hidden=false
 $('kpi').innerHTML=cards([['Base breach',pct(data.a.p)],['Plan breach',pct(data.b.p)],['Mean net saving',money(data.delta.m)],['Plan P95',money(data.b.q[3])],['Plan worst 5% avg.',money(data.b.tail)]])
 show(active)
 if(scroll)$('tabs').scrollIntoView({behavior:'smooth'})
 }catch(e){state(false,e.message)}
 }
 requestAnimationFrame(batch)
}
const note=(s,w=false)=>'<div class="note '+(w?'warn':'')+'">'+s+'</div>'
const legend=()=>'<div class="key"><b class="base">● Base case</b><b class="planB">● '+mission().plan+'</b><span>┊ Limit '+money(data.cfg.limit)+'</span></div>'
function comparison(){
 let {a,b,cfg,delta}=data
 const band=v=>pct(v.lo)+' – '+pct(v.hi)
 return table(['Risk measure','Base',mission().plan],[['Average cost / loss',money(a.m),money(b.m)],['Standard deviation',money(a.sd),money(b.sd)],...['P05','Median','P90','P95','P99'].map((t,i)=>[t,money(a.q[i]),money(b.q[i])]),['Worst 5% average',money(a.tail),money(b.tail)],['Above '+money(cfg.limit),pct(a.p),pct(b.p)],['95% interval for breach',band(a),band(b)],['Reserve to P95',money(Math.max(0,a.q[3]-cfg.limit)),money(Math.max(0,b.q[3]-cfg.limit))]])
}
function decision(){
 let {a,b,cfg:c,delta:d}=data
 let headline=b.p>c.risk?(a.p>c.risk?'Neither option meets the risk target':'Only the base case meets the target'):a.p>c.risk?'Only the proposed plan meets the target':d.m>d.merr?'The plan meets the target at lower average cost':d.m<-d.merr?'Both qualify. The base case costs less on average.':'Both qualify. The cost difference is uncertain.'
 let diff=(a.p-b.p)*100
 let extra=(a.lo<=c.risk&&a.hi>=c.risk||b.lo<=c.risk&&b.hi>=c.risk)?' A 95% interval overlaps the target. Increase the trial count and review assumptions before deciding.':''
 return '<small>DECISION REVIEW · '+mission().name.toUpperCase()+'</small><h2>'+headline+'</h2>'+note('The target allows up to '+pct(c.risk)+' of trials above '+money(c.limit)+'. The plan '+(diff>=0?'reduces':'increases')+' breach risk by '+num(Math.abs(diff))+' percentage points and costs less in '+pct(d.p)+' of paired trials.'+extra,b.p>c.risk)+
 '<div class="pair"><div><h3>Chance of exceeding the limit</h3>'+[a,b].map((v,i)=>'<div class="meter"><span>'+(i?mission().plan:'Base case')+'</span><div><i style="width:'+v.p*100+'%;background:'+colors[i]+'"></i></div><b>'+pct(v.p)+'</b></div>').join('')+
 '<h3>Is the fee justified?</h3><p>At the selected effectiveness, the estimated break-even fee is <b>'+money(d.m+c.fee)+'</b>. The fee you entered is '+money(c.fee)+'. The 95% simulation interval for average net savings runs from '+money(d.m-d.merr)+' to '+money(d.m+d.merr)+'.</p><p>'+mission().rule+'</p><p>Check the largest drivers in Sensitivity. Then test a disruption before committing funds.</p></div><div>'+comparison()+'</div></div>'
}
function short(v){return Math.abs(v)>=1e6?num(v/1e6)+'M':Math.abs(v)>=1e3?num(v/1e3)+'k':num(v)}
function plot(kind){
 const {a,b,cfg,rows}=data,series=[a.x,b.x],n=cfg.n
 let low=Math.min(a.x[0],b.x[0]),high=Math.max(a.x[n-1],b.x[n-1]),max=1
 if(low===high){low-=1;high+=1}
 let curves=[],bins=32
 if(kind===0){
 curves=series.map(v=>{let r=Array(bins).fill(0);for(let t of v)r[Math.min(bins-1,Math.floor((t-low)/(high-low)*bins))]++;return r.map(t=>t/n)})
 max=Math.max(...curves.flat())*1.1
 }else if(kind===1){
 curves=series.map(v=>{let i=0;return seq(201,j=>{while(i<n&&v[i]<=low+(high-low)*j/200)i++;return i/n})})
 }else{
 low=0;high=n
 curves=[5,6].map(k=>{let hit=0;return rows.map(r=>{hit+=+(r[k]>cfg.limit);return hit}).filter((_,i)=>(i+1)%(n/100)===0).map((v,i)=>v/((i+1)*n/100))})
 max=Math.min(1,Math.max(.01,...curves.flat())*1.12)
 }
 let x=t=>80+640*(t-low)/(high-low),y=t=>245-210*t/max
 let body=seq(6,j=>'<path d="M80 '+y(j*max/5)+'H720" stroke="#d7e3e7"/><text text-anchor="end" x="72" y="'+(y(j*max/5)+5)+'">'+num(j*max*20)+'%</text><text x="'+(80+j*128)+'" y="270" text-anchor="middle">'+short(low+(high-low)*j/5)+'</text>').join('')
 body+=curves.map((v,i)=>kind===0?v.map((h,j)=>'<rect x="'+(80+20*j+i*9)+'" y="'+y(h)+'" width="9" height="'+(245-y(h))+'" fill="'+colors[i]+'"><title>'+money(low+(high-low)*j/bins)+' to '+money(low+(high-low)*(j+1)/bins)+' · '+pct(h)+'</title></rect>').join(''):'<polyline fill="none" stroke="'+colors[i]+'" stroke-width="2.6" points="'+v.map((h,j)=>(80+640*(kind===2?(j+1)/100:j/200))+','+y(h)).join(' ')+'"/>').join('')
 if(kind!==2&&cfg.limit>=low&&cfg.limit<=high)body+='<path stroke="#b75c15" stroke-width="2" stroke-dasharray="6 4" d="M'+x(cfg.limit)+' 24V245"/>'
 return '<svg viewBox="0 0 790 310" role="img" aria-label="'+['Cost histogram','Cumulative probability','Breach probability by trial count'][kind]+'"><g fill="#284760" font-size="14">'+body+'<text x="400" text-anchor="middle" y="301">'+(kind===2?'Completed trials':'Cost / loss · CAD')+'</text></g></svg>'
}
function sensitivity(){
 let m=mission(),name=i=>i===4?m.event:m.inputs[i][0]
 let bar=(v,i)=>v===null?'Constant':'<div style="min-width:110px;background:linear-gradient(to right,'+colors[i]+'33 '+Math.abs(v)*100+'%,transparent 0)">'+v.toFixed(3)+'</div>'
 return '<h2>What drives the downside?</h2><p>Spearman rank correlations with total cost. Values near +1 rise with loss. Negative values indicate protection. A shared driver can affect multiple inputs, so these associations do not establish causation.</p>'+table(['Driver','Base',m.plan],data.drivers.map(([id,a,b])=>[name(id),bar(a,0),bar(b,1)]))+
 '<h3>When the disruption occurs</h3>'+table(['Condition','Trials','Base mean','Plan mean','Mean saving'],[0,1].map(e=>{let v=data.rows.filter(r=>r[4]===e);return [e?m.event:'No disruption',v.length,...[5,6,7].map(k=>v.length?money(mean(v.map(r=>r[k]))):'—')]}))
}
function stress(){
 let {rows,cfg:c}=data,m=mission()
 return '<h2>Stress the decision</h2><p>Replay all '+num(c.n)+' draws while changing one assumption. The last row combines a guaranteed disruption, half the mitigation effect and a 25% fee overrun.</p>'+
 table(['Stress case','Base breach','Plan breach','Plan P95','Mean saving'],[['As entered',null,1,1],['No disruption',0,1,1],['Disruption certain',1,1,1],['Half effect',null,.5,1],['Fee +25%',null,1,1.25],['Combined shock',1,.5,1.25]].map(([label,e,k,f])=>{
 let a=0,b=0,d=0,v=rows.map(r=>{let x=m.fn(r,e??r[4],0),y=m.fn(r,e??r[4],c.effect*k/100)+c.fee*f;a+=+(x>c.limit);b+=+(y>c.limit);d+=x-y;return y}).sort((x,y)=>x-y)
 return [label,pct(a/c.n),pct(b/c.n),money(quant(v,.95)),money(d/c.n)]
 }))+note('Stress cases are deliberate what-if tests. Their probabilities are not estimates of how often the combined shock will happen.')
}
function guide(){
 let c=data.cfg,m=mission()
 return '<h2>Model record</h2><p>'+m.brief+' '+m.rule+'</p>'+table(['Input','Distribution','Low','Mode / fixed','High'],c.params.map(([t,a,b,d],i)=>[m.inputs[i][0],types[t],t===2?'—':num(a),t===1?'—':num(b),t===2?'—':num(d)]))+
 '<p>'+m.event+' · '+c.chance+'% independent probability per trial. Latent normal correlation for inputs 1 and 2 is '+c.rho+'. Fee '+money(c.fee)+' · '+m.lever+' '+c.effect+'% · seed '+c.seed+' · '+num(c.n)+' trials.</p>'+
 '<h3>How to use the lab</h3><ol><li>Choose a case and set the maximum cost you can absorb. A breach means cost strictly exceeds that limit.</li><li>Use Edit inputs to replace assumptions. Triangular uses minimum, most likely and maximum. Uniform weights the interval equally. Beta-PERT concentrates more weight near the mode using shape weight 4. Fixed removes uncertainty.</li><li>Run the model, compare average savings with tail loss, then check Stress tests. Repeat with a different seed to assess sampling noise.</li></ol>'+
 '<h3>Calculation notes</h3><p>Each trial draws four quantities and one event using a seeded pseudorandom stream. A Gaussian copula links the first two if selected. Actual input correlation can differ after transformation. Other draws are independent. Both strategies receive the same draw. Positive savings mean the plan costs less after fees.</p><p>P95 is the interpolated 95th percentile of loss. The worst 5% average uses the largest 5% of trial losses, including ties. Reserve is the amount above the limit needed to reach P95. Breach intervals use Wilson scores. Average savings use a normal approximation to the paired mean. Intervals reflect simulation noise only. The model omits unlisted costs and interactions. Validate estimates with site records before using them for a real decision.</p>'
}
function header(){return ['Trial',...mission().inputs.map(v=>v[0]),mission().event,'Base CAD','Plan CAD','Saving CAD']}
function ledger(){
 let rows=data.rows.map((r,i)=>[i+1,...r])
 return '<h2>Trial ledger</h2><p>Each row is one matched trial. Event 1 means the disruption occurred. The CSV contains every trial.</p><h3>Five largest base losses</h3>'+table(header(),rows.slice().sort((a,b)=>b[6]-a[6]).slice(0,5).map(r=>r.map(num)))+'<h3>First 100 trials</h3>'+table(header(),rows.slice(0,100).map(r=>r.map(num)))
}
function show(i){
 active=i
 $('tabs').innerHTML=tabs.map((t,j)=>'<button aria-pressed="'+(i===j)+'" onclick="show('+j+')">'+t+'</button>').join('')
 $('work').innerHTML=[decision,()=>'<h2>Cost distribution</h2>'+legend()+plot(0)+'<h3>Probability at or below each cost</h3>'+plot(1)+'<p>The orange line marks the limit when it lies inside the simulated range. Negative losses represent gains.</p>',sensitivity,stress,()=>'<h2>Running breach probability</h2>'+legend()+plot(2)+'<p>Each point adds 1% of the trials. Stable estimates can still reflect poor assumptions. Try another seed and compare the 95% intervals.</p>'+comparison(),ledger,guide][i]()
}
$('case').innerHTML=opts(missions.map(m=>m.name),0)
$('case').onchange=load
$('restore').onclick=()=>{invalidate();load()}
$('run').onclick=()=>run()
$('rerun').onclick=()=>run(true)
$('edit').onclick=()=>{$('setup').open=true;$('setup').scrollIntoView({behavior:'smooth'})}
$('view').onclick=()=>{wide=!wide;$('view').textContent=wide?'Station':'Full facility';paint(true)}
document.querySelector('main').oninput=e=>{if(e.target.matches('input,select')&&e.target.id!=='case'){
 invalidate()
 $('status').textContent='Updating simulation…'
 refreshTimer=setTimeout(()=>{refreshTimer=null;run()},500)
 }}
$('csv').onclick=()=>{
 let a=document.createElement('a'),rows=[header(),...data.rows.map((r,i)=>[i+1,...r])]
 a.download='Northline-case-'+(data.cfg.id+1)+'-seed-'+data.cfg.seed+'.csv'
 a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
$('report').onclick=()=>{
 let el=document.createElement('article');el.id='paper'
 el.innerHTML='<small>NORTHLINE · SIMULATION REPORT · '+new Date().toISOString().slice(0,10)+'</small><h1>'+mission().title+'</h1>'+decision()+legend()+plot(0)+sensitivity()+stress()+guide()
 document.body.append(el);try{window.print()}finally{el.remove()}
}
load()
