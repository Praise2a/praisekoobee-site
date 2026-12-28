const $=id=>document.getElementById(id)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const table=(h,rows)=>'<div class="scroll"><table><thead><tr>'+h.map(t=>'<th>'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const cards=a=>'<div class="metrics">'+a.map(([k,v])=>'<div>'+esc(k)+'<b>'+esc(v)+'</b></div>').join('')+'</div>'
const cases=[
['Yield','Did the new setup improve yield?','forming','pair','Match each coil grade and order size. Measure saleable tonnes as a percentage of input before and after the setup change.','After %, Before %','A positive difference favors the new setup. Check the lower confidence limit against a one-point gain before scaling up.'],
['Shifts','Do shifts differ in output?','plant','anova','Compare independent production windows on three shifts in tonnes per hour. Use Tukey comparisons to identify which shifts differ.','Day, Evening, Night','Check grade mix and staffing before attributing differences to a crew.'],
['Suppliers','Does the new supplier reduce defects?','coil','twoP','Inspect one specimen from each independent lot per supplier. Record 1 for a defect and 0 for a pass. Use at least 100 lots per supplier.','New supplier, Incumbent','A negative difference favors the new supplier. Confirm with incoming inspection over several heats.'],
['Energy','What drives furnace consumption?','annealer','multiple','Measure energy per tonne alongside line speed and furnace temperature for independent batches. Compare conditional slopes.','kWh/t, Speed m/min, Temperature °C','Review coefficient signs and residual patterns. Validate the model on new batches before changing settings.'],
['Maintenance','Did downtime fall after servicing?','saw','signed','Match operating windows on the same machines at similar loads. Measure downtime in minutes before and after the intervention.','After min, Before min','Check the direction of the matched changes and compare minutes saved with service cost.'],
['Scrap','Has scrap fallen below 3%?','welder','one','Sample independent lots after the weld adjustment. Compare average scrap percentage against the historical benchmark of 3%.','Scrap %','A mean below target needs a follow-up control chart to establish sustained performance.']
]
const methods={
 desc:['Descriptive statistics','Summary by column. Confidence interval for the mean of A.'],
 normal:['Anderson–Darling normality','Column A. Approximate test with fitted normal parameters. Inspect the probability plot for curvature.'],
 fit:['Distribution comparison','Column A. Lower AIC ranks candidates higher. Lognormal parameters use log units. Check fit separately.'],
 one:['One-sample t','Column A. Independent observations with an approximately normal mean.','Reference mean'],
 known:['One-sample Z','Column A. Use only when the population standard deviation is known.','Reference mean'],
 pair:['Paired t','A and B must match by row. Independent pairs with approximately normal differences.','Reference A − B'],
 welch:['Welch two-sample t','Independent groups A and B with approximately normal means. Unequal variances allowed.','Reference A − B'],
 oneP:['One proportion','One binary column. Score test and Wilson interval.','Reference rate'],
 twoP:['Two proportions','Independent binary columns. Pooled Z test and Newcombe interval for A − B.'],
 variance:['One variance · χ²','Column A. Independent normal data required.','Reference SD'],
 ratio:['Two variances · F','Independent normal groups. Tests equal variances.'],
 levene:['Levene · median centered','Independent groups by column. Compares absolute deviations from group medians.'],
 anova:['One-way ANOVA + Tukey','One group per column. Independent normal errors with common variance. Tests equality of means.'],
 twoWay:['Two-way ANOVA · 2 × 2','Response, B, C. Balanced factorial with replication and interaction. Term p-values test individual effects.'],
 mw:['Mann–Whitney','Independent A and B. Tests distributional differences. Similar shapes required for a location interpretation.'],
 signed:['Wilcoxon signed-rank','Paired A and B. Symmetric differences centered at zero under the null. Zero differences excluded.'],
 kw:['Kruskal–Wallis','Independent groups by column. Tests identical distributions.'],
 friedman:['Friedman','Matched treatments by column with independent blocks by row.'],
 pearson:['Pearson correlation','Paired continuous columns. Tests zero linear correlation under bivariate normality.'],
 spearman:['Spearman correlation','Paired columns. Approximate test of zero rank correlation. Covariance uses original units.'],
 linear:['Simple linear regression','Response, X. Test for a nonzero slope.'],
 multiple:['Multiple linear regression','Response followed by numeric predictors. Tests all slopes jointly.'],
 poly:['Quadratic regression','Response, X. Fits linear and squared terms.'],
 logit:['Binary logistic regression','Binary response followed by predictors. Likelihood ratio test and Wald coefficient intervals.']
}
let which=0,busy=false,wide=false,source='',timer,stash={}
const current=()=>cases[which],method=()=>$('method').value
const fmt=x=>typeof x!=='number'?x:Math.abs(x)>0&&Math.abs(x)<.0001?x.toExponential(2):+x.toFixed(4)
function generate(n,seed){
 let u=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)+.5)/4294967296
 let g=()=>Math.sqrt(-2*Math.log(u()))*Math.cos(6.2831853*u())
 return seq(n,()=>{
 let b=94+g(),v=17+6*u(),t=825+50*u(),l=12+12*u()
 return [()=>[b+.89+1.12*g(),b],()=>[52+3*g(),51+3*g(),49+3*g()],()=>[+(u()<.052),+(u()<.116)],()=>[145-2.2*(v-20)+.35*(t-850)+3*g(),v,t],()=>[Math.max(0,l-3+5*g()),l],()=>[Math.max(0,2.87+.54*g())]][which]().map(x=>+x.toFixed(3))
 }).map(r=>r.join(', ')).join('\n')
}
let sampleStart=0
window.paint=(move=false)=>{
 if(move)window.plant?.focus(wide?'plant':current()[2])
 window.plant?.update({running:busy,unsafe:false,rate:1.3,values:{},readingStation:current()[2],reading:busy?$('bar').value+' / '+$('bar').max:$('line').textContent,crossing:sampleStart})
}
let refreshTimer
function scheduleAnalysis(){
 invalidate()
 if(busy)return
 $('report').textContent='Updating analysis…'
 refreshTimer=setTimeout(analyze,300)
}
function invalidate(){
 window.plant?.update({call:''})
 clearTimeout(refreshTimer)
 $('report').innerHTML='<small>ANALYSIS</small><h2>Ready for your decision</h2><p>Review the worksheet and assumptions, then press Analyze. Run the mill to collect a new sample.</p>'
 $('print').disabled=true
}
function guide(resetReference=true){
 const [name,info,target]=methods[method()]
 $('targetLabel').hidden=!target;$('targetName').textContent=target||''
 if(resetReference)$('target').value=method()==='oneP'?.1:method()==='variance'?1:method()==='one'&&which===5?3:0
 $('sigmaLabel').hidden=method()!=='known'
 $('guide').textContent=info+' '+(source!=='Edited worksheet'&&method()===current()[3]?'Recommended for this mission.':'Exploration mode. Check column meanings before testing.')
 invalidate()
}
function choose(i){
 if(busy)return
 if(source)stash[which]=['data','count','seed','method','alpha','target','sigma'].map(id=>$(id).value).concat(source, {question:$('question').value,layout:$('layout').value,trend:$('trend').selectedIndex,known:$('knownSD').checked,open:$('configure').open})
 which=i;wide=false;$('view').textContent='Full facility'
 let [name,title,cam,id,brief,labels]=current()
 $('title').textContent=title;$('brief').textContent=brief
 $('number').textContent='MISSION 0'+(i+1)+'   /   '+name.toUpperCase()
 $('columns').textContent=labels+' · paste CSV or tab-separated rows, no header'
 $('method').value=id;$('count').value=i===2?180:36;$('seed').value=42
 $('data').value=generate(+$('count').value,42);source='Simulated · seed 42'
 if(stash[i]){$('method').value=stash[i][3];source=stash[i][7]}
 guide()
 if(stash[i])['data','count','seed','alpha','target','sigma'].forEach((key,j)=>$(key).value=stash[i][[0,1,2,4,5,6][j]])
 $('status').textContent='Sample ready. Change the seed and run to resample.'
 $('line').textContent='Standby';$('bar').value=0
 document.querySelectorAll('nav:not(.nav) button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 paint(true);refreshAdvice(true)
 const saved=stash[i]?.[8]
 if(saved){
  $('question').value=saved.question;$('layout').value=saved.layout;$('trend').selectedIndex=saved.trend;$('knownSD').checked=saved.known;$('configure').open=saved.open
  refreshAdvice()
 }
 analyze();plan()
}
$('run').onclick=()=>{
 if(busy)return
 let n=+$('count').value,seed=+$('seed').value
 if(!n||!seed||!$('count').checkValidity()||!$('seed').checkValidity())return $('status').textContent='Choose 12–300 rows and an integer seed from 1 to 999999.'
 if(source==='Edited worksheet'&&!confirm('Replace the edited worksheet with simulated data?'))return
 busy=true;sampleStart=performance.now();$('bar').value=0;invalidate();$('bar').max=n
 let rows=generate(n,seed),i=0
 document.querySelectorAll('nav:not(.nav) button,#panel :is(button,select,input,textarea),#run,#count,#seed').forEach(t=>t.disabled=true)
 $('line').textContent='Running';paint()
 timer=setInterval(()=>{
 i=Math.min(n,i+Math.ceil(n/28));$('bar').value=i;paint();$('status').textContent='Collecting '+i+' of '+n+' rows'
 if(i<n)return
 clearInterval(timer);busy=false;$('line').textContent='Complete';paint()
 document.querySelectorAll('nav:not(.nav) button,#panel :is(button,select,input,textarea),#run,#count,#seed').forEach(t=>t.disabled=false)
 $('data').value=rows;source='Simulated · seed '+seed;$('status').textContent=n+' rows collected. Review the results below.'
 $('method').value=current()[3];guide();refreshAdvice(true);analyze();$('panel').scrollIntoView({block:'start',behavior:'smooth'})
 },100)
}
$('view').onclick=()=>{wide=!wide;$('view').textContent=wide?'Station':'Full facility';paint(true)}
function chart(r){
 let [x,y,xl,yl]=r.plot,lo=Math.min(...x),hi=Math.max(...x),l=Math.min(...y),h=Math.max(...y)
 if(l===h){l--;h++}
 let Y=v=>199-164*(v-l)/(h-l),X=v=>75+480*(v-lo)/(hi-lo||1)
 function frame(name,body){return '<svg viewBox="0 0 580 242" role="img" aria-label="'+name+'"><g font-size="12" fill="#365066">'+seq(5,i=>'<path d="M70 '+(35+41*i)+'h490" stroke="#dae4eb"/><text x="65" y="'+(39+41*i)+'" text-anchor="end">'+fmt(h-(h-l)*i/4)+'</text>').join('')+'<text x="70" y="18">'+name+'</text>'+body+'</g></svg>'}
 let out=frame(yl+' by '+xl,x.map((v,i)=>'<circle r="3.6" fill="#137487" opacity=".72" cx="'+X(v)+'" cy="'+Y(y[i])+'"><title>Row '+(i+1)+' · '+fmt(v)+' / '+fmt(y[i])+'</title></circle>').join('')+seq(5,i=>'<text x="'+(75+i*120)+'" y="222" text-anchor="middle">'+fmt(lo+i*(hi-lo)/4)+'</text>').join(''))
 if(r.hist){
 let v=r.hist,min=Math.min(...v),w=(Math.max(...v)-min||1)/10,bins=Array(10).fill(0)
 v.forEach(t=>bins[Math.min(9,Math.floor((t-min)/w))]++)
 l=0;h=Math.max(...bins)
 out+=frame('Frequency · lower bin edges',bins.map((b,i)=>'<rect fill="#227da1" x="'+(73+i*48)+'" y="'+Y(b)+'" width="46" height="'+(199-Y(b))+'"/>'+(i%2?'':'<text x="'+(73+i*48)+'" y="220">'+fmt(min+w*i)+'</text>')).join(''))
 }
 if(r.box){
 l=Math.min(...r.box.flat());h=Math.max(...r.box.flat());if(l===h)h++
 out+=frame('Range, quartiles and median',r.box.map((v,i)=>{
 let [a,b,c]=[.25,.5,.75].map(p=>J.percentile(v.slice(),p)),t=75+480*(i+.5)/r.box.length
 return '<g transform="translate('+t+',0)"><path stroke="#245074" d="M0 '+Y(Math.min(...v))+'V'+Y(Math.max(...v))+'"/><rect x="-21" width="42" y="'+Y(c)+'" height="'+(Y(a)-Y(c))+'" fill="#a7ded7" stroke="#08726a"/><path stroke="#152c44" stroke-width="3" d="M-21 '+Y(b)+'h42"/><text y="220" x="-5">'+String.fromCharCode(65+i)+'</text></g>'
 }).join(''))
 }
 return out
}
function read(){
 let v=$('data').value.trim().split(/\r?\n/).map(t=>t.split(/[,\t]/))
 ok(v.length<=1000,'Limit the worksheet to 1,000 rows.')
 return v.map((r,i)=>{ok(r.length===v[0].length&&r.every(t=>t.trim()&&Number.isFinite(+t)),'Check missing or nonnumeric values in row '+(i+1)+'.');return r.map(Number)})
}
function sessionOutput(r,a){
 const pct=Math.round(100*(1-a))+'%'
 const pv=x=>x<.0005?'<0.001':x.toFixed(3)
 const captions={Column:'Descriptive Statistics',Family:'Distribution Comparison',Sample:'Sample Proportions',Source:'Analysis of Variance','Tukey HSD':'Tukey Pairwise Comparisons',Term:'Coefficients'}
 const names={df:'DF',SD:'StDev',t:'T-Value',Z:'Z-Value',F:'F-Value',p:'P-Value',Lower:pct+' CI Lower',Upper:pct+' CI Upper'}
 const section=(title,head,rows)=>'<h3>'+title+'</h3>'+table(head.map(k=>names[k]||k),rows.map(row=>row.map((x,i)=>typeof x==='number'&&['p','Adjusted p'].includes(head[i])?pv(x):fmt(x))))
 const parts=r.tables.map(([h,b])=>{
  if(h[0]==='Source'&&r.stats.F!=null)return section(captions.Source,[...h,'F','p'],b.map((row,i)=>[...row,...(i?['','']:[r.stats.F,r.p])]))
  return section(captions[h[0]]||'Results',h,b)
 })
 let out=['Column','Sample'].includes(r.tables[0]?.[0][0])?parts.shift():''
 const keys=Object.keys(r.stats)
 for(const [title,list] of [['Estimation',['Estimate','Lower','Upper']],['Model Summary',['S','R²','Adj. R²']],['Correlation',['r','Covariance']]]){
  const cols=list.filter(k=>keys.includes(k))
  if(cols.length)out+=section(title,cols,[cols.map(k=>r.stats[k])])
 }
 const rest=keys.filter(k=>!['Estimate','Lower','Upper','S','R²','Adj. R²','r','Covariance'].includes(k))
 if(r.p!=null||rest.length){
  const test={...Object.fromEntries(rest.map(k=>[k,r.stats[k]])),...(r.p==null?{}:{p:r.p})}
  out+=section(r.p==null?'Statistics':'Test',Object.keys(test),[Object.values(test)])
 }
 return out+parts.join('')
}
function analyze(){
 invalidate()
 try{
 let v=read(),id=method(),a=+$('alpha').value,h=$('target').valueAsNumber,s=$('sigma').valueAsNumber
 if(source==='Edited worksheet'&&$('layout').value==='pair'&&['twoP','mw','welch','anova','kw','levene','ratio'].includes(id))throw Error('This method assumes independent samples. Check the matched design in the test guide.')
 if(source==='Edited worksheet'&&$('layout').value==='ind'&&['signed','pair','friedman'].includes(id))throw Error('This method requires matched samples. Review the study design in the test guide.')
 if(methods[id][2])ok(Number.isFinite(h),'Provide the reference value.')
 if(source!=='Edited worksheet'&&['signed','pair','friedman'].includes(id)&&![0,4].includes(which))throw Error('These simulated columns are not matched observations. Choose an independent-sample method or paste matched data.')
 if(source!=='Edited worksheet'&&[0,4].includes(which)&&['welch','mw','ratio','kw','anova','levene'].includes(id))throw Error('These readings are matched by row. Use a paired test or paste independent groups.')
 if(['oneP','one','known','variance','normal','fit'].includes(id))ok(v[0].length===1,'Paste one column only for this method.')
 let r=solve(id,v,a,h,s),p=r.p,mission=id===current()[3]&&source!=='Edited worksheet'
 window.plant?.update({call:r.warn?'review':''})
 let action=mission?current()[6]:'Check the assumptions and operational importance before acting.'
 let decision=p==null?'Review the estimates and plots.':r.warn?r.warn:p<a?'Reject the null hypothesis at α = '+a+'.':'Insufficient evidence to reject the null hypothesis at α = '+a+'. This does not establish equivalence.'
 if(mission&&[0,2,5].includes(which)){
 let delta=r.stats.Estimate-(which===5?h:0)
 decision+=' The sample is '+fmt(Math.abs(delta)*(which===2?100:1))+' percentage points '+(delta<0?'below':'above')+' '+['the previous setup','','the incumbent','','','the reference'][which]+'.'
 }
 if(mission&&which===0)action=r.stats.Lower>1?'The interval clears the one-point improvement threshold. Confirm on a second production campaign.':'The interval does not establish a gain above one percentage point. Repeat on another grade mix before scaling.'
 if(mission&&which===1){
 let pairs=r.tables[1][1].filter(v=>v[2]<a).map(v=>v[0].replace('A','Day').replace('B','Evening').replace('C','Night'))
 action=(pairs.length?'Significant Tukey comparisons include '+pairs.join(', ')+'. ':'No pair clears the Tukey threshold. ')+action
 }
 if(mission&&which===2&&r.stats.Upper>=0)action='The interval does not establish a lower defect rate for the new supplier. Keep incoming inspection in place.'
 if(mission&&which===3){
 let [,speed,temp]=r.tables[1][1]
 action='At a fixed temperature, each additional m/min corresponds to '+fmt(speed[1])+' kWh/t. At a fixed speed, each additional °C corresponds to '+fmt(temp[1])+' kWh/t. Validate these associations on fresh batches.'
 }
 if(mission&&which===5)action=(r.stats.Upper<h?'The interval falls below the benchmark. ':'The interval does not establish a mean below the benchmark. ')+'Check a time-ordered control chart before claiming the change will last.'
 if(id==='signed')decision+=' Median paired change = '+fmt(J.median(v.map(t=>t[0]-t[1])))+'.'
 if(['mw','signed','kw','friedman'].includes(id))decision+=' Tie-adjusted large-sample approximation. Small samples may require an exact test.'
 if(['linear','multiple','poly','twoWay'].includes(id))decision+=' Check independent, approximately normal errors with constant variance. Look for curvature or a funnel in residuals.'
 $('report').innerHTML='<small>'+esc(source)+' · '+v.length+' ROWS · '+Math.round(100*(1-a))+'% CONFIDENCE LEVEL</small><h2>'+methods[id][0]+'</h2><h3>Method</h3><p>Significance level α = '+a+' · '+esc(source==='Edited worksheet'?headings[which]||'Custom data':current()[5])+' · '+methods[id][1]+(methods[id][2]?' '+methods[id][2]+' = '+h:'')+(id==='known'?' · σ = '+s:'')+'</p>'+sessionOutput(r,a)+'<h3>Interpretation</h3>'+'<div class="note">'+decision+'</div><p>'+action+'</p>'+'<h3>Graphs</h3>'+chart(r)+'<details><summary>Analysis record · input rows</summary><pre>'+esc($('data').value)+'</pre></details>'
 $('print').disabled=false
 }catch(e){$('report').textContent=e.message}
}
$('missions').innerHTML=cases.map((c,i)=>'<button>0'+(i+1)+' &nbsp; '+c[0]+'</button>').join('')
document.querySelectorAll('nav:not(.nav) button').forEach((b,i)=>b.onclick=()=>choose(i))
$('method').innerHTML=Object.entries(methods).map(([id,[name]])=>'<option value="'+id+'">'+name+'</option>').join('')
$('method').onchange=()=>{guide();refreshAdvice();scheduleAnalysis()}
$('panel').oninput=e=>{if(e.target.id==='data'){let fresh=source!=='Edited worksheet';source='Edited worksheet';headings[which]='';refreshAdvice(fresh);guide(false)}scheduleAnalysis();plan()}
$('analyze').onclick=analyze
$('print').onclick=()=>window.print()
$('save').onclick=()=>{try{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([read().map(r=>r.join(',')).join('\n')],{type:'text/csv'}));a.download=current()[0]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}catch(e){$('status').textContent=e.message}}
function plan(){
 let power=+$('power').value/100,e=+$('effect').value,s=+$('sd').value,a=+$('alpha').value,b=$('design').selectedIndex+1
 let n=Math.ceil(b*sq((inv(1-a/2)+inv(power))*s/e))
 $('size').textContent=power>.5&&power<1&&s>0&&e>0&&Number.isSafeInteger(n)?n+(b===2?' observations per group':' observations or matched pairs')+' at α = '+a+'. Assumes independent normal observations with known SD. For paired designs use the SD of changes.':'Enter positive effect and SD, and power above 50% and below 100%.'
}
$('plan').onclick=plan
for(let id of ['power','effect','sd','design'])$(id).oninput=plan
let suggestion='',headings={}
function refreshAdvice(reset=false){
 const custom=source==='Edited worksheet'
 if(reset){
 $('question').value=custom?'unknown':['compare','compare','binary','predict','rank','compare'][which]
 $('layout').value=custom?'?':['pair','ind','ind','?','pair','?'][which]
 $('knownSD').checked=false;$('trend').selectedIndex=0
 $('configure').open=custom
 }
 $('columns').textContent=(custom?(headings[which]||'Custom worksheet'):current()[5])+' · numeric rows without headers'
 $('useTest').hidden=true;suggestion=''
 $('profile').textContent=''
 try{
 let rows=read(),cols=trans(rows),n=rows.length,k=cols.length,q=$('question').value,layout=$('layout').value,paired=layout==='pair',binary=v=>v.every(t=>[0,1].includes(t)),binaries=cols.filter(binary).length
 let grouped=k>1&&['compare','rank','spread','binary'].includes(q)
 $('layoutLabel').hidden=!grouped;$('trendLabel').hidden=q!=='association';$('knownLabel').hidden=!(k===1&&q==='compare')
 $('profile').textContent=(custom?'Worksheet':'Mill sample')+' · '+n+' rows × '+k+' columns · '+(binaries?binaries+' coded 0/1':'Numeric data')+' · '+(custom?headings[which]||'No headers':current()[5])
 ok(n>=4&&k<=8,'Use at least four rows and no more than eight numeric columns.')
 ok(q!=='unknown',binaries?'Values of 0 and 1 detected. Choose defect rates if columns represent groups, or binary modeling if A is the outcome.':'Choose the question first. A worksheet alone cannot establish the purpose of a study.')
 if(grouped){
 ok(layout!=='?','Were the same units measured twice? Choose matched for repeated units. Choose independent for unrelated groups.')
 if(!custom)ok(![3].includes(which)&&paired===[0,4].includes(which),'That layout conflicts with the mill sampling design. Check what each column represents.')
 }
 let id,why,caution=''
 const single=()=>ok(k===1,'Select a single measurement column by pasting it into the worksheet.')
 if(q==='summary'){id='desc';why='Start with location, spread and the range of each column.'}
 if(q==='compare'){
 ok(!binaries,'For binary outcomes choose defect rates. For a continuous response with a group indicator use regression or reshape into separate sample columns.')
 ok(k<3||!paired,'For three or more repeated measurements consider Friedman for ranks, or a repeated-measures model for means outside this lab.')
 id=k===1?($('knownSD').checked?'known':'one'):paired?'pair':k===2?'welch':'anova'
 why=k===1?'Test whether the mean equals your reference value.':paired?'Test the mean within-pair difference against the specified change.':k===2?'Compare independent means without assuming equal variability.':'Test whether all group means are equal. Review Tukey comparisons for individual differences.'
 caution=k>2?'Check equal variances and residuals. With unequal variances consider Welch ANOVA outside this lab.':'Check outliers and approximate normality '+(paired?'of paired differences.':'within each sample.')
 }
 if(q==='binary'){
 ok(k===binaries,'Encode each individual outcome as 1 for a defect and 0 for a pass. Counts or percentages require denominators.')
 ok(!paired,'Paired binary outcomes require McNemar’s test for two conditions or Cochran’s Q for more. These are outside this lab.')
 ok(k<=2,'For three or more independent defect rates use a contingency-table test outside this lab.')
 id=k===1?'oneP':'twoP';why=k===1?'Compare the defect probability with a reference between 0 and 1.':'Test whether independent defect proportions are equal.'
 if(cols.some(v=>Math.min(sum(v),n-sum(v))<5))caution='Sparse outcomes. Prefer an exact binomial test or Fisher’s exact test before deciding.'
 }
 if(q==='spread'){
 ok(!paired&&!binaries,'Use independent continuous samples. Paired variability or binary responses require another method.')
 id=k===1?'variance':'levene';why=k===1?'Test the population SD against a positive reference. Normality is essential.':'Compare variability using absolute deviations from group medians. For two normal groups the F-test is an alternative.'
 }
 if(q==='rank'){
 ok(k>=2&&!binaries,'Use two or more nonbinary group columns. For individual pass/fail results select defect rates.')
 id=paired?(k===2?'signed':'friedman'):(k===2?'mw':'kw')
 why=paired?'Compare measurements within the same unit or block.':'Compare independent distributions using ranks.'
 caution='Rank methods target distribution or location differences. They do not directly test equality of means.'
 }
 if(q==='predict'||q==='logit'){
 ok(k>=2,'Place the outcome in A and predictors in the remaining columns.')
 ok(binary(cols[0])===(q==='logit'),'Check column A. Choose binary modeling for a 0/1 outcome and continuous modeling for measurements.')
 id=q==='logit'?'logit':k===2?'linear':'multiple';why='Model column A using the other '+(k-1)+' column(s). Test whether the slopes are jointly zero.'
 caution=id==='logit'?'Check for rare events, separation and independent observations.':'Inspect residuals for curvature, changing spread and serial patterns. Use quadratic regression only with a justified curve.'
 }
 if(q==='association'){ok(k===2,'Use two paired variables, one observation per row.');id=$('trend').selectedIndex?'spearman':'pearson';why='Test for zero '+(id==='pearson'?'linear':'rank')+' correlation. Check a scatterplot before interpreting.'}
 if(q==='shape'||q==='fit'){single();if(q==='shape')ok(n>=8,'Use at least eight observations for this normality test.');id=q==='shape'?'normal':'fit';why=id==='normal'?'Check compatibility with a fitted normal distribution. Failure to reject does not prove normality.':'Rank candidate models by AIC. Inspect fit before selecting a distribution.'}
 if(q==='factor'){ok(k===3&&cols.slice(1).every(v=>v.every(t=>Math.abs(t)===1))&&new Set([-1,1].flatMap(b=>[-1,1].map(c=>rows.filter(t=>t[1]===b&&t[2]===c).length))).size===1&&n>=8,'Use a continuous response and two factors coded −1/+1, with equal replication in all four cells.');id='twoWay';why='Estimate both main effects and the interaction in a replicated factorial design.'}
 if(id!=='desc')ok(cols.every(v=>new Set(v).size>1)||q==='binary','A column is constant. Check measurements and coding first.')
 if(['pair','one','welch','anova','known'].includes(id)){
 const series=id==='pair'?[rows.map(t=>t[0]-t[1])]:cols
 const flags=series.map(v=>{let lo=J.percentile(v.slice(),.25),hi=J.percentile(v.slice(),.75),fence=1.5*(hi-lo);return v.filter(t=>t<lo-fence||t>hi+fence).length})
 if(sum(flags))caution+=' Review '+sum(flags)+' potential outlier(s) beyond 1.5 IQR before interpreting. Keep valid readings.'
 }
 suggestion=id
 $('advice').innerHTML='<b>'+methods[id][0]+'</b><p>'+why+' '+caution+'</p>'
 $('useTest').hidden=false
 $('useTest').textContent=method()===id?'Review selected test ↓':'Use suggested method ↓'
 }catch(e){$('advice').textContent=e.message}
}
$('useTest').onclick=()=>{
 if(!suggestion)return
 if(method()!==suggestion){$('method').value=suggestion;guide()}
 scheduleAnalysis()
 const el=methods[suggestion][2]?$('target'):$('analyze')
 el.focus();el.scrollIntoView({block:'center'})
}
$('advisor').oninput=e=>{e.stopPropagation();if(['question','layout','trend','knownSD'].includes(e.target.id)){refreshAdvice();scheduleAnalysis()}}
$('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 const slot=which
 try{
 ok(file.size<=500000,'File too large. Upload up to 500 KB.')
 let lines=(await file.text()).replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/).map(l=>l.split(/[,\t]/).map(v=>v.trim().replace(/^"(.*)"$/,'$1')))
 if(slot!==which||busy)return
 let header=$('hasHead').checked?lines.shift():null
 ok(!header||header.some(x=>!Number.isFinite(+x)),'The first row looks numeric. Uncheck the header option and reselect the file.')
 ok(lines.length>=4&&lines.length<=1000,'Use 4–1,000 rows of measurements.')
 let k=lines[0].length
 ok(k<=8&&(!header||header.length===k),'Use at most eight columns with matching headers.')
 lines.forEach((r,i)=>ok(r.length===k&&r.every(t=>t!==''&&Number.isFinite(+t)),'Check missing or nonnumeric cells in data row '+(i+1)+'.'))
 $('data').value=lines.map(r=>r.join(', ')).join('\n')
 source='Edited worksheet';headings[which]=header?.join(' · ')||''
 refreshAdvice(true);guide();scheduleAnalysis()
 $('status').textContent='File loaded. Choose your question in the test guide.'
 }catch(err){$('advice').textContent=err.message+' Previous worksheet retained.';$('useTest').hidden=true}
}

choose(0);plan()
