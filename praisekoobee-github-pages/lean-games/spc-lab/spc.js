'use strict'
const $=id=>document.getElementById(id),mean=a=>a.reduce((s,v)=>s+v,0)/a.length
const sd=a=>{const m=mean(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1))}
const fmt=(v,k=3)=>Number.isFinite(v)?v.toFixed(k):'—'
const base=25,mid=5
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
const causeIndex=()=>active()?scenario:offset?4:3
const fixes=['Replace insert','Restore setup stop','Reset roll clearance','Resume unchanged','Restore original setting']
const clues=['The wear land is 0.46 mm. The replacement threshold is 0.30 mm. The setup stop and roll gap are correct.','The setup witness marks differ by 0.12 mm. Tool wear and roll clearance are in range.','Clearance changes by 0.18 mm under load. The maximum allowed change is 0.05 mm.','Gauge check, setup marks, tooling and clearance pass. No assignable cause found.','The operator log shows a manual offset. Tooling and setup checks pass.']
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
 if(t.pos>5||t.neg< -5)messages.push('CUSUM')
 if(Math.abs(t.w)>t.h)messages.push('EWMA')
 }
 return messages.join(' · ')
}
function ledger(){
 const parts=rows.slice(base).flatMap(r=>r.x)
 const failures=parts.filter(bad),scrap=failures.filter(x=>x<L-.035||x>U+.035).length
 return [['Scrap',scrap,120],['Rework',failures.length-scrap,45],['Investigation',holds,80],['Repairs',repairs,250],['Adjustments',tweaks,40],['Downtime · min',minutes,15]]
}
function financial(){
 return '<h2>Cost of poor quality</h2><p>Shift to date · '+shift()+' samples · '+minutes+' minutes lost. Estimates cover sampled tubes and interventions only.</p><table><tr><th>Loss</th><th>Qty</th><th>Rate</th><th>Total</th></tr>'+ledger().map(([key,q,p])=>'<tr><td>'+key+'</td><td>'+q+'</td><td>$'+p+'</td><td>$'+q*p+'</td></tr>').join('')+'</table><h3>Total · $'+money()+'</h3><p>Tubes more than 0.035 mm outside tolerance are scrapped. Other misses are reworked. Changing specifications reclassifies all shift samples. An inspection takes 4 minutes, a repair 12 and a manual adjustment 2. These are training assumptions.</p><h3>Shift history</h3>'+events.map(v=>'<p>'+v+'</p>').join('')
}
function guidance(){
 const r=rows.at(-1)
 const next=held?checked?'Apply the indicated action or release unchanged.':'Compare the evidence with the possible causes, then check your diagnosis.':shift()===30?'Review Costs and Sixpack. Export the final run sheet.':windowStart===rows.length?'Collect fresh samples to verify the intervention.':r.reason||r.x.some(bad)?'Hold and inspect. Check for a physical cause before adjusting.':!shift()?'Press Run shift. Sampling will pause at a signal.':'Continue sampling. Avoid chasing individual readings.'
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
 window.millState={running:!!timer,rate:1,inspect:scan,crossing,unsafe:held,reject:!held&&!!rows.at(-1).reason,reading:fmt(rows.at(-1).m),values:{speed:20}}
 window.syncMill?.(window.millState)
 $('machine').textContent+=(shift()?' · S'+shift():' · Baseline')+' · '+fmt(rows.at(-1).m)+' mm'
}
const bad=v=>v<L||v>U
const shift=()=>rows.length-base
function pause(){clearInterval(timer);timer=null}
function reset(){
 pause();checked=false;minutes=holds=repairs=tweaks=scan=0;crossing=null;plan=$('plan').selectedIndex;scenario=$('scenario').selectedIndex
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
function active(){return shift()>=7&&!repaired&&scenario!==3}
function step(){
 if(held||shift()>=30)return
 const i=shift()+1,on=i>=7&&!repaired
 const bias=on?[Math.min(.19,(i-6)*.012),.125,0,0][scenario]:0
 const r=group(mid+bias+offset,on&&scenario===2?.122:.035)
 Object.assign(r,lot(rows.length,on&&scenario!==3?(scenario===0?Math.min(1,(i-6)/10):1):0));scan=performance.now();if(windowStart===rows.length&&plan===2)r.v=null
 rows.push(r);r.reason=signal(rows.length-1)
 notice='Sample '+i+' recorded. Review both charts before intervening.'
 if(r.reason||r.x.some(bad)){
 pause();log((r.reason||'Sample outside specification')+'. Review the run sheet and inspect the line.')
 }
 if(i===30){pause();notice='Shift complete. '+(r.reason?r.reason+'. ':'')+'Review capability and export the run sheet.'}
 render()
}
function money(){return ledger().reduce((a,[,q,p])=>a+q*p,0)}
function chart(key,j,title){
 const a=rows.map(r=>r[key]),lim=limits[j],values=a.filter(v=>v!==null)
 const low=Math.min(...values,lim[0]),high=Math.max(...values,lim[2])
 const W=innerWidth<580?360:720,H=W===360?195:180
 const X=i=>12+i*(W-104)/(Math.max(30,a.length)-1),Y=v=>H-27-(H-49)*(v-low)/(high-low||1)
 const split=X(base-.5)
 let body='<rect x="5" y="6" width="'+(split-5)+'" height="'+(H-22)+'" fill="#eff3f6"/>'
 const label=(x,y,t,c='#425d70')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'">'+t+'</text>'
 lim.forEach((v,k)=>{
 const color=k===1?'#127469':'#ad4f31'
 body+='<path d="M6 '+Y(v)+'H'+(W-84)+'" stroke="'+color+'" stroke-dasharray="'+(k===1?'0':'5 4')+'"/>'+label(W-81,Y(v)+4,['LCL','CL','UCL'][k]+' '+fmt(v),color)
 })
 body+='<polyline fill="none" stroke="#175a87" stroke-width="1.65" points="'+a.map((v,i)=>v===null?'':X(i)+','+Y(v)).join(' ')+'"/>'
 a.forEach((v,i)=>{
 if(v===null)return
 const flag=j?rows[i].spreadRules.length:rows[i].rules.length
 body+='<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="'+(flag?4:2.7)+'" fill="'+(flag?'#c1441b':'#155d90')+'" stroke="white" stroke-width=".7"><title>'+code(i)+' · '+fmt(v,4)+' mm</title></circle>'
 })
 return '<h3>'+title+' · mm</h3><svg role="img" aria-label="'+title+'" viewBox="0 0 '+W+' '+H+'">'+body+label(8,H-2,'Baseline 1–25')+label(split+3,H-2,shift()?'Shift 1–'+shift():'Shift')+'</svg>'
}
const code=i=>i<base?'B'+(i+1):'S'+(i-base+1)
function indices(rr){
 const data=rr.flatMap(r=>r.x),m=mean(data),overall=sd(data)
 const within=calibrate(rr.map((r,i)=>plan===2&&!i?{...r,v:null}:r))[1][1]/spreadFactors()[0]
 const potential=s=>(U-L)/(6*s),actual=s=>Math.min(U-m,m-L)/(3*s)
 return {m,overall,within,data,values:[potential(within),actual(within),potential(overall),actual(overall),potential(Math.hypot(overall,m-target))]}
}
function histogram(a){
 const lo=Math.min(L,...a),hi=Math.max(U,...a),freq=Array(22).fill(0)
 const X=v=>45+450*(v-lo)/(hi-lo)
 a.forEach(v=>freq[Math.min(21,Math.floor(22*(v-lo)/(hi-lo)))]++)
 return '<svg role="img" aria-label="Wall thickness histogram" viewBox="0 0 540 177">'+freq.map((v,i)=>{
 const h=111*v/Math.max(...freq)
 return '<rect x="'+(45+i*450/22)+'" width="19" y="'+(145-h)+'" height="'+h+'" fill="#28847f"><title>'+v+' tubes</title></rect>'
 }).join('')+[L,target,U].map((v,i)=>'<path d="M'+X(v)+' 21v127" stroke="'+(i===1?'#135183':'#ad4f31')+'" stroke-dasharray="4 3"/><text x="'+X(v)+'" y="14" text-anchor="middle">'+['LSL','Target','USL'][i]+'</text>').join('')+'<text x="45" y="166">'+fmt(lo)+'</text><text x="495" text-anchor="end" y="166">'+fmt(hi)+' mm</text></svg>'
}
function capability(){
 const rr=rows.slice(windowStart),flag=rr.some(r=>r.reason)
 let body='<h2>Capability study</h2><button onclick="openSPC(&quot;capability&quot;)">Normality · Box–Cox &amp; Johnson</button><form class="row" id="spec">'+[L,target,U].map((v,i)=>'<label>'+['LSL','Target','USL'][i]+' · mm<input required type="number" step="any" value="'+v+'"></label>').join('')+'<button>Apply limits</button></form><p id="error" role="alert"></p><p>Using '+rr.length+' samples '+(windowStart?'since the last intervention':'including the baseline')+'. The control limits stay fixed when specifications change.</p>'
 if(rr.length<2)return body+'Collect at least two fresh samples after the intervention.'
 const {data,values,m,overall,within}=indices(rr)
 body+='<p class="'+(flag?'signal':'')+'">'+(flag?'Control signals detected. These figures describe the sample only. Investigate instability before making a capability claim.':rr.length<25?'Preliminary estimates. Collect at least 25 subgroups and review stability.':'No signals under the selected rules. Check independence and distribution shape before relying on the indices.')+'</p>'
 return body+histogram(data)+'<dl>'+values.map((v,i)=>'<div><dt>'+['Cp','Cpk','Pp','Ppk','Cpm'][i]+'</dt><dd>'+fmt(v,2)+'</dd></div>').join('')+'</dl><p>'+data.filter(bad).length+' of '+data.length+' measured tubes outside specification. Mean '+fmt(m,4)+' mm. Within σ '+fmt(within,4)+' mm. Overall s '+fmt(overall,4)+' mm.</p><p>Cp measures potential relative to the tolerance. Cpk accounts for centering. Pp and Ppk use overall sample variation. Cpm combines overall variation and distance from target. Normal capability assumes a stable, approximately normal process.</p>'
}
function records(){
 return [['Sample',...Array.from({length:n},(_,i)=>'Tube '+(i+1)),n===1?'I':'Mean',['R','S','MR'][plan],'Outside','Signal'],...rows.map((r,i)=>[code(i),...r.x,fmt(r.m,5),fmt(r.v,5),r.x.filter(bad).length,r.reason])]
}
function view(){
 const headings=[['Subgroup mean','Range'],['Subgroup mean','Sample standard deviation'],['Individual thickness','Moving range']][plan]
 const root=$('view')
 if(tab===3){root.innerHTML=attributes();$('kind').onchange=()=>{kind=$('kind').selectedIndex;view()}}
 if(tab===4)root.innerHTML=advancedView()
 if(tab===5)root.innerHTML=sixpack()
 if(tab===6)root.innerHTML=financial()
 if(tab===0)root.innerHTML='<h2>Wall thickness</h2><p>'+ (n===1?'One tube per sample. Moving range is the absolute difference between consecutive readings.':n+' tubes per subgroup. Each point shows the subgroup mean or '+(plan===1?'sample standard deviation.':'range.')) +'</p><p>Shaded area · reference period &nbsp; / &nbsp; Red points · control signals</p>'+chart('m',0,headings[0])+chart('v',1,headings[1])+'<details><summary>How to read the charts</summary><p>Check spread first. The location chart uses the enabled Nelson tests. The spread chart uses enabled tests 1–4. Using multiple tests increases false alarms. Location patterns restart at shift start and after intervention.<ol>'+descriptions.map((d,i)=>shiftTests[i]?'<li>'+d+'</li>':'<li>Off</li>').join('')+'</ol> Limits come from the 25 baseline samples. Within σ uses '+['average range / 2.326','average sample SD / 0.940','average moving range / 1.128'][plan]+'. Specifications apply to individual tubes.</p></details>'
 if(tab===1){
 root.innerHTML=capability()
 $('spec').onsubmit=e=>{
 e.preventDefault()
 const values=[...e.target.querySelectorAll('input')].map(el=>el.valueAsNumber)
 if(!(values[0]<values[1]&&values[1]<values[2])){$('error').textContent='Target must lie between the specification limits.';return}
 ;[L,target,U]=values;render()
 }
 }
 if(tab===2){
 const [head,...data]=records()
 root.innerHTML='<h2>Inspection record</h2><p>Most recent first. B marks the baseline and S marks shift production. Dimensions in millimetres.</p><div class="scroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+data.reverse().map(r=>'<tr class="'+(r.at(-1)?'signal':'')+'">'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 }
}
function render(){
 const r=rows.at(-1),done=shift()===30
 $('stats').innerHTML=[['Latest mean',fmt(r.m)+' mm'],['Shift signals',rows.slice(base).filter(q=>q.reason).length],['Tubes outside spec',rows.slice(base).flatMap(q=>q.x).filter(bad).length],['Shift cost','$'+money()]].map(([t,v])=>'<div><dt>'+t+'</dt><dd>'+v+'</dd></div>').join('')
 $('machine').textContent=done?'Shift complete':held?'Line held':timer?'● Inspecting':r.reason?'Check line':'Ready'
 plant();guidance();$('investigate').hidden=!held
 $('count').textContent=shift()+' / 30';document.querySelector('progress').value=shift()
 $('status').textContent=notice;$('status').className=r.reason&&!held?'alert':''
 $('run').textContent=timer?'Ⅱ Pause':'▶ Run shift'
 $('run').disabled=held||done;$('step').disabled=held||!!timer||done
 $('quick').textContent=$('run').textContent;$('quick').disabled=$('run').disabled
 $('ticker').hidden=!shift()&&!timer;$('ticker').textContent=notice
 $('hold').disabled=held||done||!shift()
 $('fix').disabled=!held||!checked||causeIndex()===3;$('fix').textContent=checked&&held&&causeIndex()!==3?fixes[causeIndex()]:'Correct cause'
 $('adjust').disabled=done||!shift()||!!timer||held
 $('release').disabled=!held
 $('log').innerHTML=events.slice(0,4).map(t=>'<p>'+t+'</p>').join('')
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-selected',i===tab))
 view()
}
$('run').onclick=()=>{if(timer){pause();notice='Paused. Review the last sample.'}else{crossing=performance.now();timer=setInterval(step,1200);if(![0,3,4,6].includes(tab))tab=0;notice='Monitoring the line. Sampling every 10 simulated minutes.'}render()}
$('step').onclick=step
$('hold').onclick=()=>{
 pause();held=true;holds++;minutes+=4;checked=false
 $('cause').selectedIndex=0;$('evidence').textContent=clues[causeIndex()]
 log('Line held for inspection. Review the evidence.')
 render()
}
$('fix').onclick=()=>{if(active())repaired=true;held=false;repairs++;minutes+=12;offset=0;windowStart=rows.length;log('Cause corrected. Collect fresh samples and verify recovery.');render()}
$('release').onclick=()=>{held=false;log('Line released without changes. Continue sampling.');render()}
$('adjust').onclick=()=>{offset+=target-rows.at(-1).m;tweaks++;minutes+=2;windowStart=rows.length;log('Adjusted using one sample. Chasing random noise can increase variation.');render()}
$('reset').onclick=$('scenario').onchange=$('plan').onchange=$('subgroup').onchange=reset
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{pause();tab=i;notice='Sampling paused. Select Run shift to continue.';render()})
$('csv').onclick=()=>{
 const a=document.createElement('a')
 const data=records().map((r,i)=>{const a=rows[i-1];return r.concat(i?[a.size,a.rejects,a.defects,a.fixed,i>base?a.track.pos:'',i>base?a.track.neg:'',i>base?a.track.w:'']:['Lot size','Rejected','Defects','C chart defects per 200','CUSUM+','CUSUM-','EWMA']).concat(i?[L,target,U,...limits.flat()]:['LSL','Target','USL','Location LCL','Location CL','Location UCL','Spread LCL','Spread CL','Spread UCL'])})
 a.href=URL.createObjectURL(new Blob([data.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download='Northline-SPC.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('level').onchange=()=>{lessonStep=0;guidance();$('lesson').open=true}
$('quick').onclick=()=>$('run').click()
$('focusActions').onclick=()=>{
 if($('stage').classList.contains('full'))$('expand').click()
 $('status').scrollIntoView({block:'center'})
}
$('diagnose').onclick=()=>{
 checked=$('cause').selectedIndex===causeIndex()+1
 notice=checked?'Evidence supports your diagnosis. '+fixes[causeIndex()]+'.':'Check the evidence again. Compare measured values with their limits.'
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
