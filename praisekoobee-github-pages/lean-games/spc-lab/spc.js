'use strict'
const $=id=>document.getElementById(id),mean=a=>a.reduce((s,v)=>s+v,0)/a.length
const sd=a=>{const m=mean(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1))}
const fmt=(v,k=3)=>Number.isFinite(v)?v.toFixed(k):'—'
const base=25,mid=5
const shiftLength=()=>Number($('duration').value)
let plan,scenario,rows,limits,timer,n,seed,offset,repaired,held,events,tab=0,L=4.85,U=5.15,target=5,notice,windowStart
function uniform(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296}
function normal(){return Math.sqrt(-2*Math.log(uniform()))*Math.cos(2*Math.PI*uniform())}
function group(center,sigma){
 const x=Array.from({length:n},()=>+fmt(center+sigma*normal()))
 const m=mean(x)
 const v=plan===2?(rows.length?Math.abs(m-rows.at(-1).m):null):plan===1?sd(x):Math.max(...x)-Math.min(...x)
 return {x,m,v,reason:''}
}
function spreadFactors(){
 // Expected value and SD of the range or sample SD for unit normal data.
 if(plan!==1){
  const k=plan===2?2:n
  return [[0,0,1.128379,1.692569,2.058751,2.325929,2.534413,2.704357,2.847201,2.970026][k],
          [0,0,.852502,.888368,.879808,.864082,.84804,.8332,.8198,.8078][k]]
 }
 let c=n%2?Math.sqrt(Math.PI)/2:Math.sqrt(2/Math.PI)
 for(let j=n%2?3:2;j<n;j+=2)c*=j/Math.sqrt(j*j-1)
 return [c,Math.sqrt(1-c*c)]
}
function calibrate(a){
 const c=mean(a.map(r=>r.m)),r=mean(a.map(q=>q.v).filter(v=>v!==null))
 const [factor,spread]=spreadFactors(),sigma=r/factor,K=shiftTests[0]||3,half=K*sigma/Math.sqrt(n)
 const delta=K*sigma*spread
 return [[c-half,c,c+half],[Math.max(0,r-delta),r,r+delta]]
}
let lessonStep=0,checked=false,minutes=0,repairs=0,holds=0,tweaks=0,scan=0,crossing=null
const causeIndex=()=>active()?(scenario>=4?scenario+1:scenario):offset?4:3
const fixes=['Replace insert','Restore setup stop','Reset roll clearance','Resume unchanged','Restore original setting',
 'Replace damaged bearing','Balance drive coupling','Isolate coil and change stock','Service pressure regulator','Restore roll preload','Replace damaged drive shaft']
const clues=['The wear land is 0.46 mm. The replacement threshold is 0.30 mm. The setup stop and roll gap are correct.','The setup witness marks differ by 0.12 mm. Tool wear and roll clearance are in range.','Clearance changes by 0.18 mm under load. The maximum allowed change is 0.05 mm.','Gauge check, setup marks, tooling and clearance pass. No assignable cause found.','The operator log shows a manual offset. Tooling and setup checks pass.']
clues.push(
 'The bearing housing is heating up. Vibration at the outer race frequency has grown steadily. The roll gap remains within tolerance.',
 'Short vibration bursts coincide with drive speed changes. The coupling has lost a balance weight. Bearing temperature is normal.',
 'The incoming strip gauge shows thickness steps at coil transitions. Stand settings and hydraulic pressure are steady.',
 'Cylinder pressure cycles above and below the setpoint in time with the thickness changes. Incoming strip gauge is steady.',
 'Clearance under load has grown over several checks. The locknut witness mark has moved. Bearing temperatures are normal.',
 'The drive shaft runout exceeds the service limit. The motor current and wall spread rose abruptly together.'
)
// Training assumptions in mm. Each profile sets the location shift, within-subgroup
// standard deviation and severity for the independent surface inspection lot.
const onset=()=>[7,7,7,Infinity,9,6,8,5,11,8][scenario]
function profile(i){
 const t=i-onset()
 if(t<0||repaired)return [0,.035,0]
 const ramp=Math.min(1,(t+1)/18)
 switch(scenario){
  case 0:return [Math.min(.19,(t+1)*.012),.035,Math.min(1,(t+1)/10)]
  case 1:return [.125,.035,1]
  case 2:return [.035*Math.sin(t),.122,1]
  case 4:return [0,.035+.085*ramp,.8*ramp]
  case 5:return [0,1,5].includes(t%11)?[0,.145,.9]:[0,.035,0]
  case 6:return [[.095,-.075,.055,-.105][Math.floor(t/6)%4],.035,.35]
  case 7:{
   const cycle=Math.sin((t+1)*Math.PI/5)
   return [.105*cycle,.045+.043*Math.abs(cycle),.75*Math.abs(cycle)]
  }
  case 9:return [.17,.14,1]
  case 8:return [-.115*ramp,.035+.075*ramp,ramp]
  default:return [0,.035,0]
 }
}
function signal(i){
 const r=rows[i],start=r.testStart??(i<base?0:Math.max(base,windowStart))
 r.testStart=start
 const z=rows.slice(start,i+1).map(q=>(q.m-limits[0][1])*(shiftTests[0]||3)/(limits[0][2]-limits[0][1]))
 r.rules=nelson(z)
 r.track=monitor(z).at(-1)
 const t=r.track
 const messages=r.rules.map(k=>'N'+k+' · '+descriptions[k-1])
 const spread=rows.slice(start,i+1).map(q=>q.v).filter(v=>v!==null)
 const center=limits[1][1],sigma=(limits[1][2]-center)/(shiftTests[0]||3)
 r.spreadRules=r.v===null?[]:nelson(spread.map(v=>(v-center)/sigma),shiftTests,4)
 for(const k of r.spreadRules)messages.push('Spread N'+k+' · '+descriptions[k-1])
 if(i>=base){
 if(t.pos>decisionH||t.neg< -decisionH)messages.push('CUSUM')
 if(Math.abs(t.w)>t.h)messages.push('EWMA')
 }
 return messages.join(' · ')
}
function ledger(){
 const parts=rows.slice(base).flatMap(r=>r.x)
 const failures=parts.filter(bad),scrap=failures.filter(x=>x<L-.035||x>U+.035).length
 return [['Scrap',scrap,120],['Rework',failures.length-scrap,45],['Investigation',holds,80],['Repairs',repairs,250],['Adjustments',tweaks,40],['Incorrect diagnosis',errorsMade,50],['Downtime · min',minutes,15]]
}
function financial(){
 return '<h2>Cost of poor quality</h2><p>Shift to date · '+shift()+' samples · '+minutes+' minutes lost. Estimates cover sampled tubes and interventions only.</p><table><tr><th>Loss</th><th>Qty</th><th>Rate</th><th>Total</th></tr>'+ledger().map(([key,q,p])=>'<tr><td>'+key+'</td><td>'+q+'</td><td>$'+p+'</td><td>$'+q*p+'</td></tr>').join('')+'</table><h3>Total · $'+money()+'</h3><p>Tubes more than 0.035 mm outside tolerance are scrapped. Other misses are reworked. Changing specifications reclassifies all shift samples. An inspection takes 4 minutes, a repair 12 and a manual adjustment 2. These are training assumptions.</p><h3>Shift history</h3>'+events.map(v=>'<p>'+v+'</p>').join('')
}
function guidance(){
 const r=rows.at(-1)
 const next=held?checked?'Apply the indicated action or release unchanged.':'Compare the evidence with the possible causes, then check your diagnosis.':shift()===shiftLength()?'Review Costs and Sixpack. Export the final run sheet.':windowStart===rows.length?'Collect fresh samples to verify the intervention.':r.reason||r.x.some(bad)?'Hold and inspect. Check for a physical cause before adjusting.':!shift()?'Press Run shift. Watch for red signals and check the shift history.':'Continue sampling. Avoid chasing individual readings.'
 const lessons=[
 [['Start a shift','Run shift and watch the first 25 baseline points stay fixed.'],['Read the signal','Check spread first. A red range point suggests a change in variation.'],['Check the equipment','Hold and inspect. Match the measured condition to a cause.'],['Verify','After correction, collect fresh readings. Check the Sixpack before concluding.']],
 [['Estimate variation','Compare X̄–R with X̄–S by replaying the same shift.'],['Separate limits','Open Capability. Tighten the specifications and check that control limits stay fixed.'],['Explain the gap','Compare within and overall variation. Review Cpk and Ppk after drift.'],['Quantify the result','Use Costs to compare early intervention with a late hold.']],
 [['Choose a detector','Run gradual wear. Check when the CUSUM and EWMA first leave their limits.'],['Evaluate evidence','Compare Nelson signals with observed tolerances. Explain a signal with zero rejects.'],['Test assumptions','Inspect the Sixpack Q–Q plot and Anderson–Darling result. Discuss dependence and sample size.'],['Confirm stability','Investigate, correct, and compare the post-intervention sample with baseline.']],
 [['Challenge the rules','Use common variation and I–MR. Determine if any alerts reflect a physical cause.'],['Compare dispersion','Inspect P versus Laney P′. Use σZ to explain any change in the width of the limits.'],['Review the sampling plan','Compare defect counts and rejected tubes. Explain why these require different charts.'],['Coach a decision','Export the data and justify a reaction plan based on stability, customer risk and cost.']]
 ]
 const [heading,text]=lessons[$('level').selectedIndex][lessonStep]
 $('exercise').innerHTML='<b>'+ (lessonStep+1)+' / 4 · '+heading+'</b><p>'+text+'</p><button id="previous" '+(lessonStep?'':'disabled')+'>Back</button> <button id="nextLesson">'+(lessonStep===3?'Start over':'Next')+'</button>'
 $('previous').onclick=()=>{lessonStep--;guidance()}
 $('nextLesson').onclick=()=>{lessonStep=(lessonStep+1)%4;guidance()}
 $('walk').textContent=next+' '+['Read the lower chart for changes in spread first.','Compare Cpk and Ppk on the Capability tab. Explain any gap.','Compare EWMA with the first Nelson signal. Check the Q–Q plot for tail departures.','Assess false alarms across correlated tests. Compare P with Laney P′ and justify the dispersion correction.'][$('level').selectedIndex]
}
function plant(){
 const latest=rows.at(-1)
 const issue=shift()&&windowStart<rows.length?(latest.reason?'signal':latest.x.some(bad)?'quality':''):''
 window.millState={call:held?'hold':issue,running:!!timer,rate:1,inspect:scan,crossing,unsafe:held,reject:!held&&!!rows.at(-1).reason,reading:fmt(rows.at(-1).m)+' mm',values:{speed:20}}
 window.syncMill?.(window.millState)
 $('machine').textContent+=(shift()?' · S'+shift():' · Baseline')+' · '+fmt(rows.at(-1).m)+' mm'
}
const bad=v=>v<L||v>U
const shift=()=>rows.length-base
function pause(){clearInterval(timer);timer=null}
function reset(){
 pause();reportScope='shift';checked=false;minutes=holds=repairs=tweaks=scan=0;crossing=null;plan=$('plan').selectedIndex;scenario=$('scenario').selectedIndex;beginTraining()
 const size=$('subgroup')
 if(size.dataset.chart!==String(plan)){
  const [min,max,initial]=[[2,9,5],[9,25,10],[1,1,1]][plan]
  size.replaceChildren()
  for(let i=min;i<=max;i++)size.add(new Option(i+(i===1?' tube':' tubes'),i))
  size.value=initial
  size.disabled=plan===2
  size.dataset.chart=plan
 }
 n=Number(size.value);seed=283;rows=[];events=[];offset=0;held=repaired=false;windowStart=0
 for(let i=0;i<base;i++)rows.push(group(mid,.035))
 limits=calibrate(rows)
 rows.forEach((r,i)=>{Object.assign(r,lot(i,0));r.reason=signal(i)})
 notice=base+' baseline samples · '+(base*n)+' tubes. Select Run shift to monitor production or Next sample to advance once.'
 tab=0;render()
}
function log(message){events.unshift('Sample '+shift()+' · '+message);notice=message}
function active(){return shift()>=onset()&&!repaired}
function step(){
 if(held||shift()>=shiftLength())return
 const i=shift()+1,[bias,spread,severity]=faultResponse(i)
 const r=group(mid+bias+offset,spread)
 Object.assign(r,lot(rows.length,severity));scan=performance.now()
 rows.push(r);r.reason=signal(rows.length-1)
 notice='Sample '+i+' recorded. Review both charts before intervening.'
 if(r.reason||r.x.some(bad)){
 const mode=$('pauses').value
 const miss=r.x.some(bad)
 const newMiss=miss&&(i===1||windowStart===rows.length-1||!rows.at(-2).x.some(bad))
 const stopped=!!timer&&(mode==='all'||(mode==='spec'&&newMiss))
 if(stopped)pause()
 log([r.reason,miss?'Sample outside specification':''].filter(Boolean).join(' · ')+
     (stopped?'. Paused for review.':timer?'. Sampling continues.':'. Review the run sheet.'))
 }
 if(i===shiftLength()){pause();notice='Shift complete. '+(r.reason?r.reason+'. ':'')+'Export the run sheet before starting a new shift with Run shift or Next sample.'}
 render()
}
function money(){return ledger().reduce((a,[,q,p])=>a+q*p,0)}
let detailScale=false,showGates=true,byStage=false
function wallStages(){
 const stages=[]
 rows.forEach((r,i)=>{
  if(!i||i===base||i>base&&r.testStart===i)stages.push({start:i,samples:[]})
  const a=stages.at(-1).samples
  a.push(byStage&&plan===2&&!a.length?{...r,v:null}:r)
 })
 for(const stage of stages){
  const a=stage.samples
  stage.pending=byStage&&plan===2&&a.length<2
  stage.bounds=byStage&&!stage.pending?calibrate(a):limits
 }
 return stages
}
function wallControls(stages){
 const note=byStage?'Each stage uses its own observations. Estimates and chart signals update as samples arrive. Short stages are preliminary. Live alarms and the inspection record still use '+refName()+'.':refName()+' · Lines connect across stage dividers. Tests restart at shift start and after each intervention.'
 const summary=byStage?'<details><summary>Stage estimates · mm</summary><div class="scroll" tabindex="0" role="region" aria-label="Scrollable stage estimates table"><table><thead><tr><th>Samples</th><th>Count</th><th>Location CL</th><th>Spread CL</th></tr></thead><tbody>'+stages.map(({start,samples,bounds,pending})=>'<tr><td>'+code(start)+'–'+code(start+samples.length-1)+'</td><td>'+samples.length+'</td>'+bounds.map(b=>'<td>'+(pending?'Pending':fmt(b[1],5))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>':''
 return '<div class="wallSettings"><label><input id="showGates" type="checkbox" '+(showGates?'checked':'')+'> Show stage dividers</label><label>Center line and limits <select id="wallLimits">'+referenceControls()+'</select></label></div><div id="refEditor"></div><p>'+note+(stages.at(-1).pending?' I–MR estimates need a second observation in this stage.':'')+'</p>'+summary
}
function chart(key,j,title,stages,series){
 const points=stages.flatMap(({start,samples,bounds,pending})=>{
  const [l,c,u]=bounds[j],z=[],sigma=(u-c)/(shiftTests[0]||3)
  return samples.map((r,k)=>{
   const i=start+k,v=r[key]
   let tests=j?r.spreadRules:r.rules
   if(byStage){
    tests=[]
    if(!pending&&v!=null&&sigma>0){
     z.push((v-c)/sigma)
     tests=nelson(z,shiftTests,j?4:8)
    }
   }
   return {id:code(i),v,l:pending?null:l,c:pending?null:c,u:pending?null:u,tests,restart:i>0&&!k}
  })
 })
 series.push(points)
 return controlOutput(['X̄','X̄','I','R','S','MR'][plan+j*3]+' Chart of Wall Thickness',title+' (mm)',points,'variable')+wallMath(points,j)
}
const code=i=>i<base?'B'+(i+1):'S'+(i-base+1)
function indices(rr){
 const data=rr.flatMap(r=>r.x),m=mean(data),overall=sd(data)
 const within=calibrate(rr.map((r,i)=>plan===2&&!i?{...r,v:null}:r))[1][1]/spreadFactors()[0]
 const potential=s=>(U-L)/(6*s),actual=s=>Math.min(U-m,m-L)/(3*s)
 return {m,overall,within,data,values:[potential(within),actual(within),potential(overall),actual(overall),Math.min(target-L,U-target)/(3*Math.sqrt(mean(data.map(v=>(v-target)**2))))]}
}
function histogram(a,fit){
 const m=mean(a),curves=fit?[[fit.overall,'#bc2929','Overall'],[fit.within,'#164e91','Within']]:[]
 const lo=Math.min(L,...a,m-3.5*sd(a)),hi=Math.max(U,...a,m+3.5*sd(a))
 const bins=18,dx=(hi-lo)/bins,freq=Array(bins).fill(0)
 const X=v=>42+518*(v-lo)/(hi-lo),density=(x,s)=>a.length*dx*Math.exp(-.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI))
 a.forEach(v=>freq[Math.min(bins-1,Math.floor((v-lo)/dx))]++)
 const peak=Math.max(...freq,...curves.map(([s])=>s?density(m,s):0)),Y=v=>222-156*v/peak
 const text=(x,y,t,c='#242c35')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'">'+t+'</text>'
 let g='<rect x="42" y="48" width="518" height="174" fill="#fff" stroke="#979fa8"/>'
 freq.forEach((v,i)=>g+='<rect x="'+X(lo+i*dx)+'" y="'+Y(v)+'" width="'+518/bins+'" height="'+(222-Y(v))+'" fill="#7eb1dd" stroke="#30567e" stroke-width=".8"><title>'+v+' tubes</title></rect>')
 curves.forEach(([s,c,t],j)=>{
  if(!s)return
  const coords=Array.from({length:301},(_,i)=>{const x=lo+i*(hi-lo)/300;return X(x)+','+Y(density(x,s))})
  const style=' fill="none" stroke="'+c+'" stroke-width="2" '+(j?'stroke-dasharray="6 4"':'')
  g+='<polyline points="'+coords.join(' ')+'"'+style+'/><path d="M'+(175+j*135)+' 12h40"'+style+'/>'+text(251+j*135,16,t)
 })
 ;[L,target,U].forEach((v,i)=>{
  const x=X(v),c=i===1?'#167444':'#b82222'
  g+='<path d="M'+x+' 48V222" stroke="'+c+'" stroke-dasharray="6 3" stroke-width="1.7"/>'+text(i===1?x:i===0?Math.min(x,X(target)-50):Math.max(x,X(target)+50),39,['LSL','Target','USL'][i],c)
 })
 for(let i=0;i<=6;i++)g+=text(42+i*518/6,242,fmt(lo+i*(hi-lo)/6))
 return '<div class="statFrame" tabindex="0" role="region" aria-label="Scrollable histogram"><svg viewBox="0 0 602 280" role="img" aria-label="Wall thickness histogram and specification limits">'+g+text(301,268,'Wall thickness (mm)')+'</svg></div>'
}
function capabilityReport(f){
 const {data,m,within,overall,values:[cp,cpk,pp,ppk,cpm]}=f
 const table=(title,rows)=>'<table><caption>'+title+'</caption>'+rows.map(([k,v])=>'<tr><th>'+k+'</th><td>'+v+'</td></tr>').join('')+'</table>'
 const scores=(s,p,k,t)=>[[t+'p',p],[t+'PL',(m-L)/(3*s)],[t+'PU',(U-m)/(3*s)],[t+'pk',k]].map(([name,v])=>[name,fmt(v,2)])
 const tails=s=>s?[normalCDF((L-m)/s)*1e6,normalCDF((m-U)/s)*1e6]:[NaN,NaN]
 const ppm=[[data.filter(v=>v<L).length*1e6/data.length,data.filter(v=>v>U).length*1e6/data.length],tails(within),tails(overall)]
 return '<section class="capReport"><h3>Process Capability Report for Wall Thickness</h3><div class="capStats">'+
 table('Process Data',[['LSL',L],['Target',target],['USL',U],['Sample Mean',fmt(m,5)],['Sample N',data.length],['StDev (Overall)',fmt(overall,6)],['StDev (Within)',fmt(within,6)]])+
 table('Overall Capability',[...scores(overall,pp,ppk,'P'),['Cpm',fmt(cpm,2)]])+table('Potential (Within)',scores(within,cp,cpk,'C'))+'</div>'+
 histogram(data,f)+'<div style="overflow:auto"><table><caption>Performance</caption><tr><th></th><th>Observed</th><th>Exp. Within</th><th>Exp. Overall</th></tr>'+
 ['PPM &lt; LSL','PPM &gt; USL','PPM Total'].map((label,i)=>'<tr><th>'+label+'</th>'+ppm.map(a=>'<td>'+fmt(i===2?a[0]+a[1]:a[i],2)+'</td>').join('')+'</tr>').join('')+
 '</table></div><p>'+data.filter(bad).length+' of '+data.length+' tubes outside specifications. Expected parts per million assume a stable, normal process.</p></section>'
}
let reportScope='shift'
function reportStart(){
 if(!shift()||reportScope==='all')return 0
 return reportScope==='after'?Math.max(base,windowStart):base
}
function reportSummary(){
 const start=reportStart(),a=rows.slice(start)
 const hits=group=>group.filter(r=>r.reason).length
 const misses=group=>group.flatMap(r=>r.x).filter(bad).length
 const counts=group=>hits(group)+' flagged samples · '+misses(group)+' tubes outside specs'
 const span=a.length?code(start)+'–'+code(rows.length-1):'Awaiting fresh samples'
 return '<section id="scopeInfo"><label>Capability and Sixpack samples<select id="scope">'+
 [['shift','Full production shift'],['after','Since last intervention'],['all','Baseline and shift']].map(([key,label])=>'<option value="'+key+'" '+(key===reportScope?'selected':'')+'>'+label+'</option>').join('')+
 '</select></label><p><b>'+(shift()?span:'Baseline preview · B1–B25')+'</b> · '+a.length+' samples · '+a.length*n+' tubes · '+counts(a)+'</p>'+
 (start!==base?'<p>Full production shift · '+counts(rows.slice(base))+'</p>':'')+
 '<p>'+refName()+' alarms · Location '+a.filter(r=>r.rules.length).length+' · Spread '+a.filter(r=>r.spreadRules.length).length+' · CUSUM '+a.filter(r=>r.reason.includes('CUSUM')).length+' · EWMA '+a.filter(r=>r.reason.includes('EWMA')).length+'. A sample can trigger multiple tests and counts once. Surface inspection is separate.</p></section>'
}
function capability(){
 const rr=rows.slice(reportStart()),flag=rr.some(r=>r.reason)
 let body='<h2>Capability study</h2>'+reportSummary()+'<button '+(rr.length<2?'disabled':'')+' onclick="openSPC(&quot;capability&quot;)">Normality · Box–Cox &amp; Johnson</button><form class="row" id="spec">'+[L,target,U].map((v,i)=>'<label>'+['LSL','Target','USL'][i]+' · mm<input required type="number" step="any" value="'+v+'"></label>').join('')+'<button>Apply limits</button></form><p id="error" role="alert"></p><p>Specifications apply to individual tubes. Changing them leaves control limits fixed.</p>'
 if(rr.length<2)return body+'Collect at least two fresh samples in this selection.'
 const fit=indices(rr)
 body+='<p class="'+(flag?'signal':'')+'">'+(flag?'Control signals detected. These figures describe the sample only. Investigate instability before making a capability claim.':rr.length<25?'Preliminary estimates. Collect at least 25 subgroups and review stability.':'No control signals in the selected samples. Check independence and distribution shape before relying on the indices.')+'</p>'
 return body+capabilityReport(fit)+capMath(fit)
}
function records(){
 return [['Sample',...Array.from({length:n},(_,i)=>'Tube '+(i+1)),n===1?'I':'Mean',['R','S','MR'][plan],'Outside','Signal'],...rows.map((r,i)=>[code(i),...r.x,fmt(r.m,5),r.v==null?'':fmt(r.v,5),r.x.filter(bad).length,r.reason])]
}
function view(){
 const headings=[['Subgroup mean','Range'],['Subgroup mean','Sample standard deviation'],['Individual thickness','Moving range']][plan]
 const root=$('view')
 const expanded=[...root.querySelectorAll('details[open][data-math]')].map(el=>el.dataset.math)
 if(tab===3){root.innerHTML=attributes();$('kind').onchange=()=>{kind=$('kind').selectedIndex;view()}}
 if(tab===4)root.innerHTML=advancedView()
 if(tab===5)root.innerHTML=sixpack()
 if(tab===6)root.innerHTML=financial()
 if(tab===0){
 const stages=wallStages(),series=[]
 root.innerHTML='<h2>Wall thickness</h2><p>'+ (n===1?'One tube per sample. Moving range is the absolute difference between consecutive readings.':n+' tubes per subgroup. Each point shows the subgroup mean or '+(plan===1?'sample standard deviation.':'range.')) +'</p>'+wallControls(stages)+'<p>Red squares indicate failed tests. Shift totals count samples flagged by location, spread, CUSUM or EWMA against '+refName()+'. Each sample counts once.</p>'+chart('m',0,headings[0],stages,series)+chart('v',1,headings[1],stages,series)+chartPair(series)+'<details><summary>How to read the charts</summary><p>Check spread first. The location chart uses the enabled Nelson tests. The spread chart uses enabled tests 1–4. Using multiple tests increases false alarms. Location patterns restart at shift start and after intervention.<ol>'+descriptions.map((d,i)=>shiftTests[i]?'<li>'+d+'</li>':'<li>Off</li>').join('')+'</ol> Fixed limits use 25 baseline samples. Stage estimates use only samples in that stage. Within σ uses '+['average range','average sample SD','average moving range'][plan]+' / '+fmt(spreadFactors()[0])+'. Specifications apply to individual tubes.</p></details>'
 $('showGates').onchange=e=>{showGates=e.target.checked;view();$('showGates').focus({preventScroll:true})}
 bindReference()
 }
 if(tab===1){
 root.innerHTML=capability()
 const spec=$('spec')
 if(blind)spec.querySelectorAll('input,button').forEach(el=>el.disabled=true)
 spec.oninput=()=>{
  const output=root.querySelector('.capReport')
  if(output)output.hidden=true
  $('error').textContent='Apply limits to update all reports and costs.'
 }
 spec.onsubmit=e=>{
 e.preventDefault()
 const values=[...e.target.querySelectorAll('input')].map(el=>el.valueAsNumber)
 if(blind){$('error').textContent='Specifications stay fixed during a blind challenge.';return}
 if(!(values[0]<values[1]&&values[1]<values[2])){$('error').textContent='Target must lie between the specification limits.';return}
 ;[L,target,U]=values;render()
 }
 }
 if([0,3,4].includes(tab)&&rows.length>43){
  const first=root.querySelector('.statFrame')
  if(first){
   first.insertAdjacentHTML('beforebegin','<button id="scaleChart" aria-pressed="'+detailScale+'">'+(detailScale?'Fit full chart':'Expand point spacing and test labels')+'</button>')
   $('scaleChart').onclick=()=>{detailScale=!detailScale;view();$('scaleChart').focus({preventScroll:true})}
   if(detailScale)root.querySelectorAll('.statFrame').forEach(frame=>{frame.scrollLeft=frame.scrollWidth})
  }
 }
 root.querySelectorAll('details[data-math]').forEach(el=>el.open=expanded.includes(el.dataset.math))
 if(tab===1||tab===5)$('scope').onchange=e=>{reportScope=e.target.value;view()}
 if(tab===2){
 const [head,...data]=records()
 root.innerHTML='<h2>Inspection record</h2><p>Most recent first. B marks the baseline and S marks shift production. Dimensions in millimetres.</p><div class="scroll" tabindex="0" role="region" aria-label="Scrollable inspection record"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+data.reverse().map(r=>'<tr class="'+(r.at(-1)?'signal':'')+'">'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 }
}
function render(){
 const r=rows.at(-1),done=shift()===shiftLength()
 challengePanel(done)
 if(done)window.dispatchEvent(new CustomEvent('mill-evidence',{detail:rows.slice(base).filter(q=>q.reason).length}))
 $('stats').innerHTML=[['Latest mean',fmt(r.m)+' mm'],['Shift samples flagged',rows.slice(base).filter(q=>q.reason).length],['Tubes outside spec',rows.slice(base).flatMap(q=>q.x).filter(bad).length],['Shift cost','$'+money()]].map(([t,v])=>'<div><dt>'+t+'</dt><dd>'+v+'</dd></div>').join('')
 $('machine').textContent=done?'Shift complete':held?'Line held':timer?'● Inspecting':r.reason?'Check line':'Ready'
 plant();guidance();$('investigate').hidden=!held
 $('count').textContent=shift()+' / '+shiftLength()
 $('duration').disabled=!!timer||held||(!done&&shift()>0)
 document.querySelector('progress').max=shiftLength()
 document.querySelector('progress').value=shift()
 $('status').textContent=notice;$('status').className=r.reason&&!held?'alert':''
 $('run').textContent=timer?'Ⅱ Pause':'▶ Run shift'
 $('run').disabled=held;$('step').disabled=held||!!timer
 $('quick').textContent=$('run').textContent;$('quick').disabled=$('run').disabled
 $('ticker').hidden=!shift()&&!timer;$('ticker').textContent=notice
 $('hold').disabled=held||done||!shift()
 $('fix').disabled=!held||!checked||causeIndex()===3;$('fix').textContent=checked&&held&&causeIndex()!==3?fixes[causeIndex()]:'Correct cause'
 $('adjust').disabled=done||!shift()||!!timer||held
 $('release').disabled=!held
 $('log').innerHTML=events.slice(0,4).map(t=>'<p>'+t+'</p>').join('')
 document.querySelectorAll('nav:not(.nav) button').forEach((b,i)=>b.setAttribute('aria-pressed',i===tab))
 view()
}
$('run').onclick=()=>{if(timer){pause();notice='Paused. Review the last sample.'}else{if(shift()===shiftLength())reset();crossing=performance.now();timer=setInterval(step,1200);if(![0,3,4,6].includes(tab))tab=0;notice='Monitoring the line. Sampling every 10 simulated minutes.'}render()}
$('step').onclick=()=>{if(shift()===shiftLength())reset();step()}
$('hold').onclick=()=>{
 pause();held=true;holds++;minutes+=4;checked=false
 $('cause').selectedIndex=0;$('evidence').textContent=clues[causeIndex()]
 log('Line held for inspection. Review the evidence.')
 render()
}
$('fix').onclick=()=>{const causeIndexBefore=causeIndex();if(active()){repaired=true;repairAt=shift()}lastTune=-20;held=false;repairs++;minutes+=12;offset=0;windowStart=rows.length;log(fixes[causeIndexBefore]+'. Cause corrected. Collect fresh samples and verify recovery.');render()}
$('release').onclick=()=>{held=false;log('Line released without changes. Continue sampling.');render()}
$('adjust').onclick=()=>{lastTune=shift();offset+=(target-rows.at(-1).m)*(tweaks?1.2:1);offset=Math.max(-.35,Math.min(.35,offset));tweaks++;minutes+=2;windowStart=rows.length;log('Adjusted using one sample. Chasing random noise can increase variation.');render()}
$('modeSelect').onchange=$('duration').onchange=$('reset').onclick=$('scenario').onchange=$('plan').onchange=$('subgroup').onchange=reset
document.querySelectorAll('nav:not(.nav) button').forEach((b,i)=>b.onclick=()=>{pause();tab=i;if(shift()<shiftLength()&&!held)notice='Sampling paused. Select Run shift to continue.';render()})
$('csv').onclick=()=>{
 const a=document.createElement('a')
 const data=records().map((r,i)=>{const a=rows[i-1];return r.concat(i?[blind&&shift()<shiftLength()?'Blind challenge':$('scenario').options[scenario].textContent,refName(),code(a.testStart),a.size,a.rejects,a.defects,a.fixed,i>base?a.track.pos:'',i>base?a.track.neg:'',i>base?a.track.w:'',i>base?limits[0][1]+a.track.w*(limits[0][2]-limits[0][1])/(shiftTests[0]||3):'']:['Scenario','Reference','Test sequence start','Lot size','Rejected','Defects','C chart defects per 200','CUSUM+','CUSUM-','EWMA (SE)','EWMA (mm)']).concat(i?[L,target,U,...limits.flat()]:['LSL','Target','USL','Location LCL','Location CL','Location UCL','Spread LCL','Spread CL','Spread UCL'])})
 a.href=URL.createObjectURL(new Blob([data.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download='Northline-SPC.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('level').onchange=()=>{lessonStep=0;guidance();$('lesson').open=true}
$('quick').onclick=()=>$('run').click()
$('focusActions').onclick=()=>{
 if($('stage').classList.contains('full'))$('expand').click()
 $('status').scrollIntoView({block:'center'})
}
$('cause').onchange=()=>{checked=false;render()}
$('diagnose').onclick=()=>{
 if(!$('cause').selectedIndex||checked)return
 attempts++
 checked=$('cause').selectedIndex===causeIndex()+1
 if(!checked){errorsMade++;minutes+=2;log('Incorrect diagnosis. Two minutes lost and $50 investigation cost.')}
 if(checked&&active()&&diagnosedAt===null)diagnosedAt=shift()
 notice=checked?'Evidence supports your diagnosis. '+fixes[causeIndex()]+'.':'Incorrect diagnosis. Two minutes and $50 added. Compare the evidence with the limits.'
 render()
}
$('expand').onclick=()=>{
 const full=$('stage').classList.toggle('full')
 $('expand').textContent=full?'Exit full view':'Expand'
 $('floor').hidden=false;$('toggle').textContent='Hide floor'
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('stage').classList.contains('full'))$('expand').click()})
$('toggle').onclick=()=>{
 if($('stage').classList.contains('full'))$('expand').click()
 $('floor').hidden=!$('floor').hidden;$('toggle').textContent=$('floor').hidden?'Show floor':'Hide floor'
}
reset()
