// Shift references are separate from the optional descriptive stage estimates.
let referenceMode=0,referenceMean=5,referenceSD=.035,approved=null
let blind=false,errorsMade=0,attempts=0,diagnosedAt=null,repairAt=null,lastTune=-20
function beginTraining(){
 blind=$('modeSelect').value==='blind'
 $('scenario').parentElement.hidden=blind
 $('scenario').disabled=blind
 if(blind){
  L=4.85;target=5;U=5.15
  shiftTests=defaultsSPC.slice();descriptions=ruleLabels(shiftTests)
  scenario=[0,1,2,4,5,6,7,8,9][Math.floor(Math.random()*9)]
 }
 referenceMode=0;approved=null;byStage=false
 errorsMade=attempts=0;diagnosedAt=repairAt=null;lastTune=-20
}
function refName(){
 return referenceMode===2?'Historical parameters':referenceMode===3?'Approved '+approved.label:'Baseline B1–B25'
}
function referenceLimits(){
 if(referenceMode===0)return calibrate(rows.slice(0,base))
 const [factor,spread]=spreadFactors(),k=shiftTests[0]||3
 const [mu,s]=referenceMode===2?[referenceMean,referenceSD]:[approved.mu,approved.s]
 const h=k*s/Math.sqrt(n),r=s*factor,d=k*s*spread
 return [[mu-h,mu,mu+h],[Math.max(0,r-d),r,r+d]]
}
function reviewReference(mode){
 referenceMode=mode
 limits=referenceLimits()
 rows.forEach((r,i)=>r.reason=signal(i))
}
function candidate(){
 const start=Math.max(base,windowStart,rows.length-25)
 const a=rows.slice(start)
 if(a.length<25)return {error:'Collect 25 consecutive production samples after the latest intervention.'}
 if(referenceMode===2)return {error:'Return to the fixed B1–B25 baseline before qualifying a new reference.'}
 if(shiftTests.some((k,i)=>k!==defaultsSPC[i]))return {error:'Restore default Nelson tests before reviewing stability.'}
 if(active()||a.some(r=>r.reason||r.x.some(bad)))return {error:'Resolve the fault and collect 25 samples without alarms or specification misses.'}
 const data=a.map((r,i)=>!i&&plan===2?{...r,v:null}:r)
 const [[,mu],[,v]]=calibrate(data),[factor,spread]=spreadFactors(),s=v/factor
 if(!(s>0))return {error:'No estimable variation.'}
 const z=[],ranges=[]
 for(const r of data){
  z.push((r.m-mu)*Math.sqrt(n)/s)
  if(r.v!=null)ranges.push((r.v-v)/(s*spread))
  if(nelson(z).length||nelson(ranges,shiftTests,4).length)return {error:'The candidate reference fails a location or spread test. Investigate first.'}
 }
 return {mu,s,start,label:code(start)+'–'+code(rows.length-1)}
}
function referenceControls(){
 const mode=byStage?1:referenceMode
 const opts=['Fixed baseline','Estimate by stage','Historical parameters','Approved rebaseline']
 return opts.map((v,i)=>'<option '+(i===mode?'selected':'')+' '+(blind&&i>1?'disabled':'')+'>'+v+'</option>').join('')
}
function bindReference(){
 const select=$('wallLimits')
 select.onchange=()=>{
  const mode=select.selectedIndex
  pause()
  if(mode<2){
   byStage=mode===1
   if(!byStage)reviewReference(0)
   notice='Monitoring reference · '+refName()
   render()
   return
  }
  render()
  const box=$('refEditor'),a=candidate()
  box.innerHTML='<p>Applying a reference recalculates the displayed history, alarms and export. Original observations and event logs stay intact. Surface lots retain their own baseline.</p>'+
   (mode===2?'<label>Historical mean (mm)<input id="refMu" type="number" step="any" value="'+referenceMean+'"></label> <label>Within-process σ (mm)<input id="refSD" type="number" step="any" value="'+referenceSD+'"></label>':a.error?'<p>'+a.error+'</p>':'<p>'+a.label+' passed both stability checks. Mean '+fmt(a.mu,5)+' mm · σ̂ '+fmt(a.s,5)+' mm</p>')+
   (mode===2||!a.error?'<button id="applyRef">'+(mode===2?'Apply historical limits':'Approve new baseline')+'</button>':'')+' <button id="cancelRef">Cancel</button><p role="alert" id="refMsg"></p>'
  $('cancelRef').onclick=view
  if($('applyRef'))$('applyRef').onclick=()=>{
   if(mode===2){
    const m=$('refMu').valueAsNumber,s=$('refSD').valueAsNumber
    if(!(m>0&&s>0&&Number.isFinite(m+s)&&m+s>m&&Number.isFinite(s*100))){$('refMsg').textContent='Enter a positive mean and a positive, measurable standard deviation.';return}
    referenceMean=m;referenceSD=s
   }else approved=a
   byStage=false;reviewReference(mode);log('Applied '+refName()+'. Earlier events retain their original alarms.');render()
  }
 }
}
function faultResponse(i){
 let [bias,sigma,severity]=profile(i)
 const elapsed=i-lastTune
 if(elapsed<=6){
  const amplitude=tweaks>1?.065:.012
  bias+=amplitude*(elapsed%2?1:-1)*(7-elapsed)/6
  sigma+=amplitude*(7-elapsed)/9
 }
 if(repairAt!==null&&i-repairAt<=3)sigma+=.004*(4-i+repairAt)
 return [bias,sigma,severity]
}
function recovery(){
 const fresh=repairAt==null?[]:rows.slice(Math.max(base+repairAt,windowStart,rows.length-25))
 const stable=fresh.length===25&&fresh.every(r=>!r.reason)
 const cpk=stable?indices(fresh).values[1]:null
 return {stable,cpk,ok:stable&&Number.isFinite(cpk)&&cpk>=1.33&&!fresh.some(r=>r.x.some(bad))}
}
function challengePanel(done){
 const el=$('challenge')
 el.hidden=!blind
 if(!blind)return
 const {stable,cpk,ok}=recovery()
 const delay=diagnosedAt===null?null:diagnosedAt-onset()
 const scrap=ledger()[0][1]
 const score=(diagnosedAt===null?0:Math.max(0,25-errorsMade*5))+
  (delay===null?0:Math.max(0,15-delay))+
  Math.max(0,10-3*tweaks)+Math.max(0,10-2*scrap)+Math.max(0,10-Math.floor(minutes/4))+
  Math.max(0,10-Math.floor(money()/200))+(stable?10:0)+(ok?10:0)
 el.innerHTML='<b>Blind challenge · '+(done?'Final':'Provisional')+' score '+score+'/100</b><p>'+
  (done?'Fault revealed · '+$('scenario').options[scenario].textContent:'Identify the fault from the charts and inspection evidence. Verify 25 fresh samples after correction.')+
  '</p><p>Diagnosis attempts '+attempts+' · Incorrect '+errorsMade+' · Response '+(delay===null?'pending':delay*10+' simulated min')+' · Adjustments '+tweaks+' · Scrap '+scrap+' tubes · Downtime '+minutes+' min · Cost $'+money()+'</p><p>'+
  (stable?'Recovery window clear · Cpk '+fmt(cpk,3)+(ok?' · Training goal met':' · Capability goal not met'):'Recovery pending · need 25 consecutive samples without control alarms.')+'</p>'+
  '<small>Diagnosis 25 · Response 15 · Adjustment restraint 10 · Scrap 10 · Downtime 10 · Cost 10 · Stability 10 · Cpk ≥ 1.33 with zero misses 10</small>'
}
function diagnostics(points,spread){
 const last=points.at(-1),a=points.slice(base),hits=a.filter(p=>p.tests.length)
 const rules=shiftTests.slice(0,spread?4:8).flatMap((v,i)=>v?[i+1]:[])
 return '<tr><th>'+['X̄','X̄','I','R','S','MR'][plan+spread*3]+'</th>'+
 [last.v,last.l,last.c,last.u].map(v=>'<td>'+fmt(v,5)+'</td>').join('')+
 '<td>'+(rules.join(', ')||'Off')+'</td><td>'+(last.c==null?'Pending':last.tests.length?'Test '+last.tests.join(', '):'No signal')+'</td><td>'+hits.length+' / '+a.length+'<br>'+(hits.length?'Signal history':a.length?'No shift signal':'Awaiting shift')+'</td></tr>'
}
function chartPair(series){
 const [loc,spread]=series
 const x=loc.at(-1),r=spread.at(-1)
 const message=r.c==null?'Collect another reading.':r.tests.length?(x.tests.length?'Both location and spread signal. Investigate dispersion first.':'Spread signals independently. Check tooling, material and vibration.') :x.tests.length?'Location signals while spread has no current signal. Check for a shift affecting all tubes together.':'Neither chart signals on the latest sample. Review earlier signals before declaring stability.'
 return '<section class="labGuide"><h3>Live diagnostics · '+x.id+' · mm</h3><div class="scroll" tabindex="0" role="region" aria-label="Scrollable diagnostics table"><table><thead><tr><th>Chart</th><th>Latest</th><th>LCL</th><th>CL</th><th>UCL</th><th>Tests on</th><th>Current</th><th>Flagged / shift</th></tr></thead><tbody>'+diagnostics(loc,0)+diagnostics(spread,1)+'</tbody></table></div><p>'+message+'</p></section>'
}
function mathPanel(title,content){
 return '<details class="labGuide" data-math="'+title+'"><summary>Show calculations · '+title+'</summary>'+content+'</details>'
}
function wallMath(points,j){
 const p=points.at(-1),[d,b]=spreadFactors(),K=shiftTests[0]||3
 if(p.c==null)return '<p>Awaiting enough data to estimate limits.</p>'
 const s=(p.u-p.c)/K*(j?1/b:Math.sqrt(n)),f=v=>fmt(v,6)
 const name=['R̄','S̄','MR̅'][plan],factor=plan===1?'c₄':'d₂',constant=plan===1?'B':'D'
 const h=K*s/Math.sqrt(n)
 const r=rows.at(-1)
 const from=byStage?r.testStart:referenceMode===3?approved.start:0
 const refRows=rows.slice(from,byStage?rows.length:from+base)
 const ranges=refRows.slice(plan===2?1:0)
 const estimate=referenceMode===2&&!byStage?'':'<p>Reference center = Σx̄ᵢ / m = '+f(refRows.reduce((a,q)=>a+q.m,0))+' / '+refRows.length+' = '+f(mean(refRows.map(q=>q.m)))+' mm<br>'+name+' = '+f(ranges.reduce((a,q)=>a+q.v,0))+' / '+ranges.length+' = '+f(d*s)+' mm</p>'
 const v=j?[ 'R = max − min = '+f(Math.max(...r.x))+' − '+f(Math.min(...r.x)), 'S = √[Σ(xᵢ − x̄)² / (n − 1)]', 'MR = |xᵢ − xᵢ₋₁|' ][plan]:plan===2?'Individual reading':'x̄ = Σxᵢ / n = '+f(r.x.reduce((a,x)=>a+x,0))+' / '+n
 return mathPanel(j?'Spread':'Location',estimate+'<p>'+p.id+' · '+v+' = '+f(p.v)+' mm</p><p>'+
 (byStage?'Latest stage':refName())+' · n = '+n+' · '+factor+' = '+f(d)+' · K = '+K+'</p><p>'+
 (referenceMode===2&&!byStage?'Historical σ = '+f(s):name+' = '+f(d*s)+' mm · σ̂ = '+name+' / '+factor+' = '+f(d*s)+' / '+f(d)+' = '+f(s))+' mm</p><p>'+
 (j?constant+'₃ = max(0, 1 − K × '+f(b)+' / '+f(d)+') = '+f(Math.max(0,1-K*b/d))+' · '+constant+'₄ = 1 + K × '+f(b)+' / '+f(d)+' = '+f(1+K*b/d)+'<br>LCL = '+constant+'₃ × '+name+' · UCL = '+constant+'₄ × '+name:
 (plan===2?'':'A'+(plan===1?'₃':'₂')+' = K / ('+factor+'√n) = '+f(K/d/Math.sqrt(n))+' · ')+ 'CL ± Kσ / √n = '+f(p.c)+' ± '+f(h))+'</p><p>LCL '+f(p.l)+' · CL '+f(p.c)+' · UCL '+f(p.u)+' mm</p>')
}
function capMath(f){
 const x=f.m,s=f.within,o=f.overall,v=f.values
 return mathPanel('Capability','<p>LSL '+L+' · USL '+U+' · x̄ '+fmt(x,6)+' · σ̂ within '+fmt(s,6)+' · s overall '+fmt(o,6)+'</p>'+
  '<p>Cp = (USL − LSL) / (6σ̂) = '+fmt(U-L,5)+' / '+fmt(6*s,6)+' = '+fmt(v[0])+'<br>Cpk = min(USL − x̄, x̄ − LSL) / (3σ̂) = '+fmt(Math.min(U-x,x-L),6)+' / '+fmt(3*s,6)+' = '+fmt(v[1])+'</p><p>Using overall s gives Pp = '+fmt(v[2])+' and Ppk = '+fmt(v[3])+'. Cpm uses root mean square deviation from target '+target+' and equals '+fmt(v[4])+'. Review stability before interpreting these estimates.</p>')
}
function lotMath(p){
 const bin=[0,1,4].includes(kind),count=[1,2].includes(kind)
 const a=rows.slice(0,base),total=a.reduce((s,r)=>s+(kind===2?r.fixed:bin?r.rejects:r.defects),0)
 const exposure=a.reduce((s,r)=>s+(kind===2?200:r.size),0)
 return mathPanel('Surface lots','<p>B1–B25 pooled rate q = '+total+' / '+exposure+' = '+fmt(total/exposure,6)+'. Latest n = '+p.n+'.</p><p>CL = '+(count?'nq':'q')+' = '+fmt(p.c,6)+' · SE = '+(count?'n × ':'')+'√('+ (bin?'q(1 − q)':'q')+' / n)'+(kind>=4?' × σZ ('+fmt(p.sz,5)+')':'')+' = '+fmt(p.s,6)+'</p><p>CL ± '+(shiftTests[0]||3)+' × SE, restricted to feasible values. LCL '+fmt(p.l,6)+' · UCL '+fmt(p.u,6)+' · Latest '+fmt(p.v,6)+'</p>')
}
function timeMath(cu){
 const r=rows.at(-1),t=r.track,mu=limits[0][1],se=(limits[0][2]-mu)/(shiftTests[0]||3)
 return mathPanel(cu?'CUSUM':'EWMA','<p>z = ('+fmt(r.m,6)+' − '+fmt(mu,6)+') / '+fmt(se,6)+' = '+fmt((r.m-mu)/se,4)+'</p><p>'+(cu?'C⁺ = max(0, previous C⁺ + z − 0.5) = '+fmt(t.pos,5)+'<br>C⁻ = min(0, previous C⁻ + z + 0.5) = '+fmt(t.neg,5)+' · Decision limits ±4':'Zₜ = 0.2x̄ₜ + 0.8Zₜ₋₁ = '+fmt(mu+se*t.w,6)+' mm<br>Limits = μ ± 3 SE √[(0.2 / 1.8)(1 − 0.8²ᵗ)] = '+fmt(mu,6)+' ± '+fmt(se*t.h,6)+' mm')+'</p>')
}
function studioMath(charts,name){
 const a=charts.at(-1),p=a.points.filter(q=>Number.isFinite(q.v)).at(-1)
 if(!p)return '<p>Awaiting a calculable observation.</p>'
 return mathPanel('Latest point','<p>'+name+' · Latest value '+fmt(p.v,6)+' · LCL '+fmt(p.l,6)+' · CL '+fmt(p.c,6)+' · UCL '+fmt(p.u,6)+'</p><p>'+(p.s>0?'z = ('+fmt(p.v,6)+' − '+fmt(p.c,6)+') / '+fmt(p.s,6)+' = '+fmt((p.v-p.c)/p.s,5):'Distance to upper limit = '+fmt(p.u,6)+' − '+fmt(p.v,6)+' = '+fmt(p.u-p.v,6))+' · Signals '+(p.hits.join(', ')||'None')+'</p>')
}
