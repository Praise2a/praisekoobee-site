import {review,aliases,planPower} from './review.js'
import {studies,standard,optimal,features,run,models,score,search} from './studies.js'
import {map,trace,fmt} from './maps.js'
import {shuffle} from './missions.js'
import {qr,avg} from './stats.js'
import {saveFile} from './ui.js'

const table=(head,rows)=>'<div class="ax-table"><table><thead><tr>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const template={binary:'2³ · logistic main effects',spread:'2³ · log standard deviation',pairs:'2³ · two-way interactions',mix:'Simplex lattice · quadratic blend',quadratic:'Box–Behnken · full quadratic',robust:'L9 · additive level effects'}
const btn=(name,title,primary=false)=>'<button type="button" id="ax-'+name+'" class="'+(primary?'ax-primary':'')+'">'+title+'</button>'
const pause=ms=>new Promise(r=>setTimeout(r,ms))
export function advanced(animate){
 const panel=document.createElement('dialog')
 panel.className='ax';panel.setAttribute('aria-label','Advanced statistical workspace')
 document.body.append(panel)
 const $=id=>panel.querySelector('#ax-'+id)
 let s,points,rows=[],history=[],fits,goals,selection,mode,busy=false,level=0
 const physical=(i,v)=>{const [l,h]=s.ranges[i];return fmt(s.type==='mix'?v*100:l+(v+1)*(h-l)/2)}
 const settings=x=>x.map((v,i)=>physical(i,v))
 const names=()=>goals.map(g=>g[0])
 const action=(id,fn)=>$(id).onclick=async()=>{
 if(busy)return
 $('error').textContent=''
 try{await fn()}catch(e){$('error').textContent=e.message;$('error').scrollIntoView({block:'nearest'})}
 }
 const close=()=>{if(!busy)panel.close()}
 panel.oncancel=e=>{if(busy)e.preventDefault()}
 panel.onclose=()=>panel.remove()
 function setup(i){
 s=studies[i];goals=s.goals.map(g=>g.slice());level=0
 const families=[...new Set(studies.map(t=>t.family))]
 panel.innerHTML='<header><div><small>DOE LAB &nbsp; / &nbsp; SIMULATION</small><h2>Advanced statistical workspace</h2></div>'+btn('close','Close ×')+'</header>'+
 '<nav>'+families.map(f=>'<button aria-pressed="'+(s.family===f)+'">'+f+'</button>').join('')+'</nav>'+
 '<div class="ax-row"><label>Manufacturing study<select id="ax-study">'+studies.map((t,j)=>t.family===s.family?'<option value="'+j+'" '+(i===j?'selected':'')+'>'+t.title+'</option>':'').join('')+'</select></label><b>'+template[s.type]+'</b></div><p>'+s.task+'</p>'+
 '<section><h3>1 &nbsp; Plan the experiment</h3><div class="ax-row"><label>Design<select id="ax-type"><option value="standard">Standard design</option><option value="custom">Custom settings</option><option value="optimal">D-optimal search</option></select></label>'+
 '<label id="ax-countlabel">Distinct settings<input id="ax-count" type="number" min="1" value="'+({binary:6,pairs:7,quadratic:13,spread:7,mix:8,robust:8}[s.type])+'"></label>'+
 '<label>Replicates<input id="ax-reps" type="number" min="1" max="10" value="2"></label>'+btn('create','Create design')+'</div>'+
 '<div id="ax-custom"><p>One row per setting in physical units, separated by commas. '+(s.type==='mix'?'Percentages must sum to 100.':s.type==='quadratic'?'Use values inside the stated ranges.':s.type==='robust'?'Use low, middle or high levels.':'Use only the two endpoints.')+'</p><textarea aria-label="Custom settings" rows="6"></textarea></div>'+
 '<p>'+s.names.map((n,j)=>'ABC'[j]+' · '+n+' ('+s.ranges[j].join(' – ')+')').join(' &nbsp; / &nbsp; ')+'</p><div id="ax-plan"></div></section>'+
 '<p role="alert" id="ax-error"></p><div id="ax-results"></div><p><small>Simulated studies use separate data from scored missions. Download results before changing the plan, switching studies or closing this window.</small></p>'
 action('close',close)
 panel.querySelectorAll('nav button').forEach((el,j)=>el.onclick=()=>{if(!busy&&families[j]!==s.family)setup(studies.findIndex(t=>t.family===families[j]))})
 $('study').onchange=()=>setup(+$('study').value)
 panel.querySelector('textarea').value=standard(s.type).map(x=>settings(x).join(', ')).join('\n')
 $('type').value=s.type==='pairs'?'optimal':'standard'
 const reset=()=>{
 $('countlabel').hidden=$('type').value!=='optimal';$('custom').hidden=$('type').value!=='custom'
 $('results').innerHTML='';$('plan').innerHTML='';$('error').textContent=''
 }
 for(const el of panel.querySelectorAll('section input,section select,textarea'))el.oninput=reset
 action('create',create);reset();create();panel.scrollTop=0
 }
 function create(){
 $('results').innerHTML=''
 mode=$('type').value
 const reps=+$('reps').value
 if(!Number.isInteger(reps)||reps<1||reps>10)throw Error('Use 1 to 10 independent replicates.')
 let detail=''
 points=standard(s.type)
 if(mode==='optimal'){
 const result=optimal(s.type,+$('count').value);points=result.points
 detail='Approximate D-optimal selection · log det(XᵀX) '+fmt(result.score)+' before replication. Single-point exchanges over a fixed candidate set. Binary selection assumes equal working weights. '
 }
 if(mode==='custom'){
 points=panel.querySelector('textarea').value.trim().split(/\n/).map((line,i)=>{
 const vals=line.split(',').map(v=>v.trim()?Number(v):NaN)
 const fail=()=>{throw Error('Check the three physical settings on row '+(i+1)+'.')}
 if(vals.length!==3||!vals.every(Number.isFinite))fail()
 if(s.type==='mix'&&Math.abs(vals.reduce((a,b)=>a+b)-100)>.001)fail()
 return vals.map((v,j)=>{
 const [lo,hi]=s.ranges[j]
 if(v<lo||v>hi)fail()
 if(s.type==='mix')return v/vals.reduce((a,b)=>a+b)
 const z=2*(v-lo)/(hi-lo)-1
 if(s.type==='robust'?!Number.isInteger(z):s.type!=='quadratic'&&Math.abs(z)!==1)fail()
 return z
 })
 })
 }
 if(points.length*reps>300)throw Error('Limit the study to 300 runs.')
 level=0;goals=s.goals.map(g=>g.slice())
 const X=points.map(x=>features(s.type,x))
 if(X.length<X[0].length||!qr(X,X.map(()=>1)))throw Error('These settings cannot separate the model terms. Add distinct settings or restore the standard design.')
 const plan=shuffle(Array.from({length:reps},(_,rep)=>points.map(x=>({x,rep:rep+1}))).flat(),Date.now()>>>0)
 const sheet=[['Order','Replicate',...s.names],...plan.map(({x,rep},i)=>[i+1,rep,...settings(x)])]
 $('plan').innerHTML='<div class="ax-band">'+plan.length+' randomized runs · '+reps+' replicate(s) · '+X[0].length+' coefficients'+(s.type==='pairs'?' · $'+(500*plan.length).toLocaleString()+' trial cost':'')+'</div><p>'+detail+'</p>'+aliases(points,X,s.type)+'<details><summary>Inspect run order</summary>'+table(sheet[0],sheet.slice(1))+'</details><div class="ax-row">'+btn('run','▷ Run mill · all trials',true)+btn('csv','Design CSV')+'</div>'
 planPower($('plan'),X,s.type,reps)
 action('csv',()=>saveFile('DOE-design',sheet))
 action('run',async()=>{
 $('results').innerHTML='';history=[];rows=[];level=0;goals=s.goals.map(g=>g.slice())
 await cycle(plan.map(p=>p.x),x=>rows.push(run(s,x)))
 $('results').innerHTML='<section><h3>2 &nbsp; Trial worksheet</h3>'+worksheet()+btn('export','Download results CSV')+'</section><div id="ax-model"></div>'
 action('export',exportData)
 fits=models(s,rows);selection=points[0];results();$('results').scrollIntoView({block:'start'})
 })
 }
 async function cycle(xs,measure){
 busy=true
 const inputs=panel.querySelectorAll('button,select,input,textarea')
 inputs.forEach(el=>el.disabled=true)
 document.body.classList.add('ax-trial');panel.classList.add('ax-running')
 const status=document.createElement('div');status.className='ax-status';panel.append(status)
 try{
 for(const [i,x] of xs.entries()){
 status.textContent=s.title+' · Run '+(i+1)+' / '+xs.length+' · '+settings(x).join(' / ')
 animate(s,settings(x),i===0);await pause(xs.length<=5?480:Math.max(22,2300/xs.length));measure(x)
 }
 }finally{document.body.classList.remove('ax-trial');animate(null);status.remove();panel.classList.remove('ax-running');inputs.forEach(el=>el.disabled=false);busy=false}
 }
 function worksheet(){
 return table(['Run',...s.names,...names(),...s.type==='binary'?['Rejects / 50']:s.type==='spread'?['ln SD']:s.type==='robust'?['Mean vibration']:[]],rows.map(({x,y,raw},i)=>[i+1,...settings(x),...y.map(fmt),...s.type==='binary'?[Math.round(y[0]/2)]:s.type==='spread'?[fmt(Math.log(y[0]))]:s.type==='robust'?[fmt(avg(raw))]:[]]))
 }
 function exportData(){
 const rawNames=rows[0].raw.map((_,i)=>'Reading '+(i+1))
 saveFile('DOE-'+s.type,[['Phase','Run',...s.names,...names(),...rawNames,...names().map(n=>'Predicted '+n)],...[...rows,...history].map((r,i)=>[i<rows.length?'Design':'Confirmation',i+1,...settings(r.x),...r.y,...r.raw,...(r.pred||[])])])
 }
 const predict=x=>fits.map(f=>f.predict(x))
 function results(){
 const full=fits.slice(),options=fits.map(()=>({}))
 const binary=s.type==='binary'
 $('model').innerHTML='<section><h3>3 &nbsp; Interpret the model</h3><label>Plot response<select id="ax-response">'+names().map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></label><div id="ax-fit"></div><div id="ax-chart"></div><div id="ax-trace"></div></section>'+
 '<section><h3>4 &nbsp; Optimize and confirm</h3><p>Set the unacceptable end and ideal end of each response. The green region requires every response to do better than its unacceptable end. Composite desirability is the geometric mean of the individual scores.</p>'+
 goals.map(([n,u,v],i)=>'<div class="ax-row"><b>'+n+'</b><label>Unacceptable<input type="number" step="any" id="ax-u'+i+'" value="'+u+'"></label><label>Ideal<input type="number" step="any" id="ax-v'+i+'" value="'+v+'"></label></div>').join('')+
 '<div class="ax-row">'+btn('best','Find best settings',true)+btn('repeat','Run 3 confirmation trials')+'</div><p id="ax-feedback" role="alert"></p><div id="ax-choice"></div><div id="ax-history"></div></section>'
 function chart(){
 const f=fits[level],label=names()[level]
 const exact=s.type==='mix'&&level===1
 const lead=exact?null:f.terms.filter(t=>t[0]!=='Constant'&&t[2]>0).sort((a,b)=>Math.abs(b[1]/b[2])-Math.abs(a[1]/a[2]))[0]
 $('fit').innerHTML='<p>'+({binary:'Grouped binomial logistic regression. Odds ratios compare high with low at fixed settings. Check independence and sparse events before interpreting Wald tests.',spread:'Model fitted to the natural log of within-run sample SD. Back-transformed values estimate typical spread. Keep subgroup sizes equal and check independence.',robust:'Each run uses −10 log₁₀ of mean squared vibration. Higher S/N is better. The additive model assumes negligible interactions.',mix:'Quadratic Scheffé model without an intercept. Component estimates describe pure blends. Cost is deterministic.',quadratic:'Check curvature and interactions before changing one factor. The continuous grid stays inside the Box–Behnken region.',pairs:'Two-way terms estimate how one setting changes the effect of another. Seven corners leave no check on the omitted three-way interaction.'}[s.type])+'</p>'+
 '<div class="ax-band">'+(exact?'Fixed ingredient prices · deterministic cost':binary?'Residual deviance '+fmt(f.fit.deviance):'Residual S '+(f.df?fmt(Math.sqrt(f.fit.sse/f.df)):'unavailable'))+' · '+f.df+' residual df'+(lead?' · Largest absolute test statistic among nonconstant terms · '+lead[0]:'')+'</div>'+
 '<div id="ax-review"></div>'
 review($('review'),s,f,full[level],options[level],table,(config,backward)=>{
 const next=options.slice();next[level]=config
 let updated=models(s,rows,next)
 if(backward){
 if(!updated[level].variance)throw Error('Add independent replicates to estimate the error variance.')
 while(true){
 const remove=updated[level].terms.filter(([name,,,p])=>name.length===2&&p>.05).sort((a,b)=>b[3]-a[3])[0]
 if(!remove)break
 config.omit.push(remove[0])
 updated=models(s,rows,next)
 }
 }
 fits=updated;options[level]=config
 $('history').innerHTML=''
 chart();choosePoint(selection)
 $('feedback').textContent=(config.omit.length?'Removed '+config.omit.join(', ')+'. ':'All terms retained. ')+'Model refitted. Run the optimizer again before confirming a new setting.'
 })
 const tested=mode!=='standard'
 const inside=x=>s.type!=='quadratic'||x.reduce((v,z)=>v+Math.abs(z),0)<=2.00001
 $('chart').innerHTML='<h3>'+(s.type==='mix'?'Simplex design and contour':'Response map')+'</h3><div></div>'
 map($('chart').querySelector('div'),{names:s.names,points,onlyPoints:tested,predict:f.predict,label,physical,pass:x=>score(predict(x),goals).D>0,choose:choosePoint,mix:s.type==='mix',continuous:s.type==='quadratic',allowed:x=>tested?points.some(p=>p.every((z,i)=>Math.abs(z-x[i])<1e-6)):inside})
 if(s.type==='mix'&&!tested)trace($('trace'),x=>f.predict(x),s.names,label)
 if(tested)$('trace').innerHTML='<p>Search and selection are restricted to the submitted settings. Use the standard design to explore the full model region.</p>'
 }
 $('response').onchange=()=>{level=+$('response').value;chart()}
 function choosePoint(x){
 selection=x
 const y=predict(x),{parts,D}=score(y,goals)
 $('choice').innerHTML='<div class="ax-band">'+settings(x).map((v,i)=>s.names[i]+' '+v).join(' · ')+'<br>Composite desirability '+fmt(D)+'</div>'+
 table(['Response','Prediction','95% fitted interval','95% new run','Desirability'],fits.map((f,i)=>[names()[i],fmt(y[i]),f.interval(x).map(fmt).join(' – ')||'—',f.interval(x,true).map(fmt).join(' – ')||'—',fmt(parts[i])]))+
 '<p>Intervals describe uncertainty in the fitted response under the model assumptions. Fresh trials also include process variation. Confirm the candidate before changing production.</p>'
 }
 action('best',()=>{
 const next=goals.map(([n],i)=>[n,$('u'+i).valueAsNumber,$('v'+i).valueAsNumber])
 if(next.some(([,a,b])=>!Number.isFinite(a+b)||a===b)){$('feedback').textContent='Enter two different finite values for each response.';return}
 goals=next;$('repeat').disabled=false
 const best=search(mode==='custom'||mode==='optimal'?{...s,type:'tested'}:s,fits,goals,points)
 chart();choosePoint(best.x)
 $('feedback').textContent=best.D?'Best on the search grid. Check nearby settings and confirm.':'No candidate clears every limit. Review the limits or redesign the experiment.'
 })
 let refreshTimer
 const bestButton=$('best')
 for(const el of $('model').querySelectorAll('input[type=number]'))el.oninput=()=>{
 clearTimeout(refreshTimer)
 $('chart').replaceChildren();$('choice').replaceChildren();$('trace').replaceChildren()
 $('feedback').textContent='Updating response map…'
 refreshTimer=setTimeout(()=>{if(bestButton.isConnected)bestButton.click()},350)
 $('repeat').disabled=true
 }
 action('repeat',async()=>{
 const pred=predict(selection),fresh=[]
 if(!pred.every(Number.isFinite)){$('feedback').textContent='Choose settings with valid inverse predictions for every response.';return}
 await cycle([selection,selection,selection],x=>{const r={...run(s,x),pred};history.push(r);fresh.push(r)})
 $('history').innerHTML='<h3>Latest independent confirmation</h3>'+table(['Response','Predicted','Three trials','Average','Average − predicted'],names().map((n,j)=>{
 const values=fresh.map(r=>r.y[j]),mean=avg(values)
 return [n,fmt(pred[j]),values.map(fmt).join(' · '),fmt(mean),fmt(mean-pred[j])]
 }))+'<p>Settings · '+settings(selection).join(' / ')+' · '+fresh.filter(r=>score(r.y,goals).D>0).length+' of 3 cleared all limits. These trials stay outside the fit. Investigate persistent prediction errors before release.</p>'+btn('download','Download all trials')
 action('download',exportData);$('history').scrollIntoView({block:'nearest'})
 })
 chart();choosePoint(points[0])
 }
 setup(0);panel.showModal()
}
