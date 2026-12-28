import {protocol} from './protocol.js?v=nelson58'
import {procedure} from './guide.js?v=nelson58'
import {agreementTables} from './agreement.js?v=nelson58'
import {attach} from './export.js?v=nelson58'
import {graphIndex} from './ui.js?v=nelson58'
import {intervals} from './diagnostics.js?v=nelson58'
const toggle=(id,label,on=true)=>'<label class="switch"><input type="checkbox" id="'+id+'" '+(on?'checked':'')+'>'+label+'</label>'
const checked=id=>$(id).checked
import {seq,people,avg,create,sd} from './studies.js?v=nelson58'
import {report} from './reports.js?v=nelson58'
import {check,assess,agreementCI as binCI,analytic,cdf,sampling} from './quality.js?v=nelson58'
import {$,table,cards,plot,f,pct,select,csv} from './ui.js?v=nelson58'
const num=(id,title,v,step=1)=>'<label>'+title+'<input id="'+id+'" type="number" step="'+step+'" value="'+v+'"></label>'
const text=(id,title,v='')=>'<label>'+title+'<input id="'+id+'" value="'+v+'"></label>'
const value=id=>$(id).valueAsNumber
const index=id=>$(id).selectedIndex
const fields=str=>'<div class="fields">'+str+'</div>'
const lines=()=>{const t=$('input').value.trimEnd().split(/\r?\n/).filter(l=>l.trim());check(t.length&&t.length<=20000,'Provide 1–20,000 data rows.');return t.map(l=>l.split(l.includes('\t')?'\t':',').map(v=>v.trim()))}
const write=a=>$('input').value=a.map(r=>r.join('\t')).join('\n')
const unique=a=>[...new Set(a)]
const nums=r=>{check(r.every(v=>v!==''&&Number.isFinite(+v)),'Enter finite numeric values.');return r.map(Number)}
const area='<textarea id="input" aria-label="Study data" rows="7" spellcheck="false"></textarea>'
const menus=['Create Gage R&R worksheet','Create attribute agreement worksheet','Attribute agreement analysis','Analyze Gage R&R worksheet','Attribute gage · analytic method','Acceptance sampling · attributes','Acceptance sampling · variables','Multi-vari chart','Variability chart','Symmetry plot','Type 1 gage study','Gage linearity and bias','Stability · I-MR']
const names=(id,n,prefix)=>{const v=$(id).value.trim()?$(id).value.split(',').map(s=>s.trim()):seq(n,i=>prefix+(i+1));check(v.length===n&&v.every(Boolean)&&unique(v).length===n,'Supply '+n+' distinct '+prefix+' names or clear the field for defaults.');return v}
function sampleAssignments(){
 const P=value('P'),O=value('O'),R=value('R')
 check(Number.isInteger(P)&&P>=2&&P<=200&&Number.isInteger(O)&&O>=2&&O<=10&&Number.isInteger(R)&&R>=(index('tool')?1:2)&&R<=10,'Use 2–200 samples, 2–10 appraisers and up to 10 repeats. Gage R&R needs at least two repeats.')
 const parts=names('samples',P,'Sample'),ops=names('sheetOps',O,'Appraiser')
 const seed=value('seed')
 check(Number.isInteger(seed)&&seed>=0&&seed<=4294967295,'Choose an integer seed from 0 to 4294967295.')
 let state=seed
 function shuffle(a){
  for(let i=a.length-1;i>0;i--){
   state=(Math.imul(state,1664525)+1013904223)>>>0
   const j=Math.floor(state/4294967296*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 const blocks=ops.map((op,j)=>seq(R,r=>parts.map((part,i)=>[part,op,r+1,i,j*R*P+r*P+i+1])).flat())
 const mode=index('random')
 if(mode===0)return blocks.flat()
 if(mode===1)return shuffle(blocks.flat())
 if(mode===2)return (checked('sequence')?shuffle(blocks):blocks).flatMap(shuffle)
 return seq(R,r=>shuffle(blocks.flatMap(b=>b.slice(r*P,(r+1)*P)))).flat()
}
export function tools(plan,count,k){
 const root=$('tools')
 root.innerHTML='<h2>Quality tools &amp; worksheets</h2>'+select('tool','Choose a method',menus)+'<div id="controls"></div><div class="row"><button class="primary" id="go">Analyze</button><button id="download" hidden>Export CSV ↓</button></div><p id="err" role="alert"></p><div id="out"></div><details><summary>Scope and method references</summary><p>These are independent training implementations. Use balanced complete designs. Default Gage R&amp;R ANOVA pools the interaction at p &gt; 0.05. EMP includes ICC and monitor class. Optional VDA 5 reports, misclassification estimates and two-sided variables sampling are outside this release. The main studies cover Type 1, gage run charts, linearity and bias, EMP crossed, nested and expanded random effects. Expanded worksheets support 2–6 stations with all interactions retained. This preview does not fit arbitrary mixed or unbalanced models.</p><a target="_blank" rel="noopener" href="https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/measurement-system-analysis/">Minitab measurement system analysis documentation ↗</a></details>'
 let output,refreshTimer
 const run=()=>{
 clearTimeout(refreshTimer)
 $('out').innerHTML='';$('err').textContent='';$('download').hidden=true;output=null
 try{$('out').innerHTML=compute(index('tool'));if(index('tool')<2)entryGrid()
 const origin=root.querySelector('.sheet-origin strong')
 if(origin){
  const title=document.createElement('h3')
  title.textContent=(index('tool')===3?'Gage R&R study':'Attribute agreement analysis')+' · '+origin.textContent.split(' · ')[0]
  $('out').prepend(title)
 }
 graphIndex($('out'))
 const key=index('tool')
 if(key===2||key===4)$('out').insertAdjacentHTML('beforeend',procedure(key===2?4:7))
 const data=key>=2&&$('input')?lines():null
 const fields=[...$('controls').querySelectorAll('label input,label select')].filter(c=>!c.disabled).map(c=>[c.closest('label').firstChild.textContent,c.tagName==='SELECT'?c.selectedOptions[0]?.textContent:c.type==='checkbox'?c.checked?'Yes':'No':c.value])
 attach($('out'),menus[key],data?()=>[['Input row',...seq(Math.max(...data.map(r=>r.length)),j=>'C'+(j+1))],...data.map((r,i)=>[i+1,...r])]:null,fields)
 $('download').hidden=!output}catch(e){$('err').textContent=e.message}
 }
 $('download').onclick=()=>csv('Worksheet',output)
 const simulate=document.createElement('button')
 simulate.textContent='Run simulated worksheet'
 simulate.id='simulate'
 $('go').after(simulate)
 simulate.onclick=()=>{
  if($('entries')&&output.slice(1).some(row=>row[index('tool')?2:3])){
   $('err').textContent='This worksheet contains readings. Analyze or export them before creating a new worksheet.'
   return
  }
  run()
  if(output)analyzeSheet(true)
 }
 function entryGrid(){
  const col=index('tool')?2:3
  const grid=$('out').querySelector('table')
  grid.id='entries'
  const inputs=[]
  output.slice(1).forEach((row,j)=>{
   const field=document.createElement('input')
   field.setAttribute('aria-label',output[0][col]+' · row '+(j+1))
   if(col===3){field.type='number';field.step='any'}
   field.oninput=()=>{row[col]=field.value.trim()}
   field.onkeydown=e=>{if(e.key==='Enter')inputs[j+1]?.focus()}
   inputs.push(field)
   grid.rows[j+1].cells[col].replaceChildren(field)
  })
  $('analyzeSheet').onclick=()=>analyzeSheet(false)
 }
 function analyzeSheet(simulated){
  const attr=index('tool')===1,P=value('P'),O=value('O'),R=value('R')
  try{
   check(attr||P<=20&&O<=3&&R<=5,'For Gage R&R analysis choose 2–20 samples, 2–3 appraisers and 2–5 replicates. Larger plans can be exported.')
   const parts=names('samples',P,'Sample'),ops=names('sheetOps',O,'Appraiser')
   const rows=output.slice(1).map(row=>row.slice())
   if(simulated){
    const readings=new Map(create(attr?4:0,P,O,R).map(t=>[[parts[t.i],ops[t.j],t.r+1].join('\t'),t]))
    const levels=unique(rows.map(row=>row[3]).filter(Boolean))
    if(attr&&levels.length===1)levels.push(levels[0]==='Reject'?'Accept':levels[0]==='Accept'?'Reject':'Other')
    for(const row of rows){
     const t=readings.get([row[0],row[1],row[attr?4:2]].join('\t'))
     if(!attr)row[3]=t.y
     else if(!row[3])row[2]=t.y?'Accept':'Reject'
     else row[2]=t.y===t.x?row[3]:levels[(levels.indexOf(row[3])+1)%levels.length]
    }
   }
   const missing=rows.findIndex(row=>row[attr?2:3]==='')
   if(missing>=0){
    $('entries').rows[missing+1].querySelector('input').focus()
    throw Error('Enter a reading for row '+(missing+1)+'.')
   }
   if(!attr)nums(rows.map(row=>row[3]))
   const snapshot=[output[0],...rows]
   $('tool').selectedIndex=attr?2:3
   build()
   write(rows.map(row=>row.slice(0,attr&&!row[3]?3:4)))
   const note=document.createElement('div')
   note.className='sheet-origin'
   note.innerHTML='<strong>'+(simulated?'Simulated training data':'Entered readings')+' · '+rows.length+' observations</strong> <button>Export original run CSV ↓</button><p>Edit the analysis data below to update the report. The download preserves the original run.</p>'
   note.querySelector('button').onclick=()=>csv(simulated?'Simulated-run':'Recorded-run',snapshot)
   $('controls').prepend(note)
   run()
   $('go').scrollIntoView({block:'start'})
  }catch(e){$('err').textContent=e.message}
 }
 $('go').onclick=()=>{
  if($('entries')&&output.some((row,i)=>i&&row[index('tool')?2:3])&&!confirm('Replace the entered readings with a blank worksheet?'))return
  run()
 }
 $('tool').onchange=build
 function build(){
 clearTimeout(refreshTimer)
 const i=index('tool')
 protocol(i,true)
 simulate.hidden=i>=2
 $('go').textContent=i<2?'Create worksheet':i===5||i===6?'Calculate plan':'Analyze'
 $('out').innerHTML='';$('err').textContent='';$('download').hidden=true
 const panel=$('controls')
 if(i<2){
 panel.innerHTML=fields(num('P','Samples',10)+num('O','Appraisers',3)+num('R','Replicates',2)+select('random','Run order',['Standard order','Randomize all runs','Randomize within appraisers','Randomize each replicate'],2))+
 fields(num('seed','Randomization seed',8375)+toggle('sequence','Randomize appraiser sequence',false)+toggle('standardOrder','Include standard order',false))+
 '<p>The same seed and settings reproduce the run order. Keep sample labels blind to the expected result.</p>'+
 fields(text('samples','Sample names · comma separated')+text('sheetOps','Appraiser names · comma separated'))+
 (i?select('std','Known standard',['Unknown','Text','Numeric','From worksheet'])+'<p>For text or numeric references, paste one standard per line in sample order. For worksheet references, paste sample name and standard in two columns without headers.</p>'+area:'<p>Create a blank worksheet to record measurements, or run a simulated study with 2–20 samples, 2–3 appraisers and 2–5 replicates. Use the same parts for every appraiser.</p>')
 $('random').onchange=()=>{$('sequence').disabled=index('random')!==2;$('seed').disabled=!index('random')}
 if(i)write(seq(10,j=>[j%2?'Reject':'Accept']))
 }else if(i===2){
 panel.innerHTML=fields(select('layout','Data arrangement',['Single attribute column','Multiple columns'])+num('wideCount','Appraisers · wide',3)+num('trials','Trials per appraiser · wide',2)+text('appraisers','Optional appraiser names · wide','Avery,Morgan,Sam'))+
 '<p id="format"></p>'+area+fields(text('order','Ordered categories · optional, low to high')+num('confidence','Confidence level (%)',95,.1))+
 '<h3>Study information</h3>'+fields('<label>Study date<input type="date" id="studyDate"></label>'+text('author','Reported by')+text('product','Product name')+text('notes','Notes'))+
 '<h3>Graphs and results</h3>'+fields(toggle('repeatGraph','Trials within each appraiser')+toggle('stdGraph','Ratings against known standard')+toggle('combined','Show both on one graph')+toggle('cohen','Cohen’s κ when applicable')+toggle('disagree','Disagreement by reference')+select('detail','Results',['Agreement and coefficients','Agreement only','Hide results']))+
 '<p>Repeat plots require multiple trials. Reference comparisons require known standards. For a graph-only report, hide results and select the graphs above.</p>'+
 '<p>Leave the order blank for nominal categories. Repeats follow row order within each sample and appraiser. Changing layout preserves edited data. Clear the names to use numbered appraisers.</p>'
 let previousExample=''
 $('layout').onchange=()=>{
 for(const id of ['wideCount','trials','appraisers'])$(id).disabled=!index('layout')
 const data=create(4,10,3,2),v=x=>x?'Accept':'Reject'
 $('format').textContent=(index('layout')?'Sample, ratings grouped by appraiser, optional standard':'Sample, appraiser, rating, optional standard')+'. Paste tab or comma separated values without headers.'
 if($('input').value!==previousExample&&$('input').value.trim())return
 write(index('layout')?seq(10,i=>[i+1,...people.flatMap((_,j)=>data.filter(r=>r.i===i&&r.j===j).map(t=>v(t.y))),v(+(i%2===0))]):data.map(t=>[t.i+1,people[t.j],v(t.y),v(t.x)]))
 previousExample=$('input').value
 };$('layout').onchange()
 }else if(i===3){
 panel.innerHTML=fields(select('design','Study design',['Crossed · includes EMP','Nested · parts within appraiser','Expanded · crossed stations'])+select('sheetMethod','Crossed analysis',['ANOVA · pool if p > .05','ANOVA · retain interaction','X̄ and R'])+select('stationModelSheet','Expanded station effect',['Random · all interactions','Fixed · part × operator and operator × station'])+num('width','Tolerance width (mm)',.3,.01))+
 '<p>Paste sample, appraiser, trial and measurement (mm) without headers. For expanded studies insert station before measurement. Use 2–100 parts per person, 2–10 appraisers, 2–5 trials (one allowed for a fixed station model) and balanced cells. Nested parts belong to only one person. Expanded studies use 2–6 random stations.</p><button id="demoDesign">Load design example</button>'+area
 const example=()=>write(create([0,5,6][index('design')],10,3,2).map(t=>[(index('design')===1?people[t.j]+'-':'')+(t.i+1),people[t.j],t.r+1,...(index('design')===2?[(t.station||0)+1]:[]),t.y]))
 $('demoDesign').onclick=()=>{example();panel.oninput()}
 $('stationModelSheet').disabled=true; $('design').onchange=()=>{protocol(3,true);$('sheetMethod').disabled=!!index('design');$('stationModelSheet').disabled=index('design')!==2}
 example()
 }else if(i===4){
 panel.innerHTML=fields(select('limit','Tolerance side',['Lower','Upper'])+num('threshold','Tolerance limit',5,.001)+select('test','Bias test',['Regression','AIAG · 6 partial × 20']))+
 '<p>One row per master. Paste reference, acceptances and trials. Normal scores use interior points and the nearest endpoint at each extreme, with a half-count adjustment toward 50%. Use a decreasing acceptance pattern for an upper limit.</p>'+area
 write([0,1,3,6,11,15,18,20].map((v,j)=>[(4.97+j*.01).toFixed(3),v,20]))
 }else if(i===5||i===6){
 panel.innerHTML=fields(num('aql','AQL %',1,.1)+num('rql','RQL %',6,.1)+num('alpha','Producer risk %',5,.1)+num('beta','Consumer risk %',10,.1))+
 (i===5?fields(select('model','Distribution',['Binomial · defectives','Poisson · defects per 100 units'])+num('bad','Observed count',2)):
 fields(select('sigmaType','Variation',['Known σ','Estimated from sample'])+select('side','One-sided normal plan',['Lower limit','Upper limit'])+num('spec','Specification',4.85,.01)+num('sigma','SD · σ or sample s',.035,.001)+num('mean','Observed sample mean',5,.001)))+
 '<p>Single sampling for a large lot. The decision assumes the observed result came from exactly the calculated sample size.</p>'
 }else if(i>=10){
 const mode=i-9
 panel.innerHTML=(i===10?fields(num('master','Reference (mm)',5,'any')+num('tolerance','Tolerance width (mm)',.3,'any')):i===11?fields(select('biasTest','Bias test',['Sample range','Sample standard deviation'])+num('processSpread','Historical process variation (mm) · optional','','any')):'')+
 '<p>'+(i===11?'Paste reference and measurement in two columns. Use equal repeats per reference.':i===12?'Enter one reading per shift, in time order. The first 20 establish the baseline.':'Enter repeated readings of one master, one per row.')+' Omit the header.</p>'+area
 const src=count===plan.length&&k===mode?plan:create(mode,mode===1?1:mode===2?5:40,1,mode===1?50:mode===2?10:1)
 write(src.map(t=>mode===2?[t.x,t.y]:[t.y]))
 }else{
 panel.innerHTML='<p>'+(i===9?'Paste one numeric measurement per row.':'Paste part, appraiser and measurement per row. Use a balanced two-factor layout.')+' No header. '+(count===plan.length&&k===0?'Loaded from the completed crossed study.':'Example study loaded.')+'</p>'+area
 write((count===plan.length&&k===0?plan:create(0,10,3,3)).map(t=>i===9?[t.y]:[t.i+1,people[t.j],t.y]))
 }
 panel.oninput=()=>{
 clearTimeout(refreshTimer)
 $('out').innerHTML='';$('download').hidden=true;$('err').textContent=''
 if(i>=2){
  $('out').textContent='Updating analysis…'
  refreshTimer=setTimeout(()=>{if($('controls')===panel)run()},350)
 }
 }
 }
 function compute(i){
 if(i>=10){
  const data=lines().map(nums),linear=i===11
  check(data.length<=(linear?1000:2000)&&data.length>=(linear?6:i===12?21:2)&&data.every(r=>r.length===(linear?2:1)),'Check the worksheet dimensions and minimum sample size.')
  const refs=linear?unique(data.map(t=>t[0])).sort((a,b)=>a-b):[]
  const ref=i===10?value('master'):5,tol=i===10?value('tolerance'):.3
  check(tol>0&&Number.isFinite(tol+ref),'Supply a finite reference and positive tolerance.')
  const spread=linear&&$('processSpread').value!==''?value('processSpread'):null
  check(spread===null||Number.isFinite(spread)&&spread>0,'Process variation must be positive.')
  if(linear)check(refs.length>=3&&refs.length<=100&&refs.every(x=>data.filter(a=>a[0]===x).length===data.length/refs.length)&&data.length>=2*refs.length,'Use 3–100 masters and equal replication of at least two per master.')
  const rows=data.map((v,j)=>({i:linear?refs.indexOf(v[0]):j,x:linear?v[0]:ref,y:v.at(-1)}))
  const r=report(i-9,rows,linear?refs.length:data.length,1,1,linear?index('biasTest'):0,tol,null,spread,null)
  output=[linear?['Reference','Reading']:['Reading'],...data]
  return r.html+'<p>'+r.interpret+'</p>'
 }
 if(i<2){
 const a=sampleAssignments(),standards=new Map()
 if(i&&index('std')){
 const data=lines()
 if(index('std')===3){
 for(const [p,v] of data){check(p&&v&&!standards.has(p),'Use one name and standard per row.');standards.set(p,v)}
 }else{
 check(data.length===value('P'),'Enter one standard per sample.')
 data.forEach(([v],j)=>{if(index('std')===2)nums([v]);standards.set(j,v)})
 }
 }
 output=[['Sample','Appraiser',i?'Rating':'Trial',i?'Standard':'Measurement',...(i?['Trial']:[]),...(checked('standardOrder')?['Standard order']:[])],...a.map(([p,o,r,j,original])=>{
 const v=standards.get(i&&index('std')===3?p:j)
 check(!i||!index('std')||v,'Missing standard for '+p)
 return [...(i?[p,o,'',v||'',r]:[p,o,r,'']),...(checked('standardOrder')?[original]:[])]
 })]
 return '<p>'+a.length+' observations planned. Enter readings in run order or simulate the full study. Keep references hidden from appraisers.</p><button id="analyzeSheet" class="primary">Analyze entered readings</button>'+table(output[0],output.slice(1))
 }
 if(i===2){
 const wide=index('layout'),r=value('trials'),nOps=value('wideCount')
 if(wide)check(Number.isInteger(nOps)&&nOps>=1&&nOps<=10,'Use 1–10 appraisers.')
 const ops=wide?names('appraisers',nOps,'Appraiser'):[]
 if(wide)check(ops.every(Boolean)&&unique(ops).length===ops.length&&Number.isInteger(r)&&r>=1&&r<=10,'Check the appraiser names and trial count.')
 const data=lines().flatMap(row=>{
 const n=wide?1+ops.length*r:3
 check(row.length===n||row.length===n+1,'Check column count. Omit the header.')
 return wide?ops.flatMap((op,j)=>seq(r,k=>[row[0],op,row[1+j*r+k],row[n]])):[row]
 })
 const order=$('order').value.trim()?$('order').value.split(','):[]
 const study=assess(data,order),{results,N,R,known}=study,level=value('confidence')/100
 check(level>0&&level<1,'Confidence must be greater than 0 and less than 100%.')
 const interval=k=>k==null?'—':pct(k/N)+' ('+binCI(k,N,level).map(pct).join(' – ')+')'
 const columns=[['Appraiser',0]]
 if(R>1||study.ops.length>1)columns.push(['All ratings agree',1])
 if(known)columns.push(['All vs standard',2])
 if(!index('detail')){
  if(R>1||study.ops.length>1)columns.push(['Fleiss κ',3])
  if(checked('cohen')){
   if(R===2||R===1&&study.ops.length===2)columns.push([R===2?'Cohen κ · repeats':'Cohen κ · between',4])
   if(known)columns.push(['Cohen κ · vs standard',5])
  }
  if(order.length){columns.push(['Kendall W',6]);if(known)columns.push(['Mean τ-b',7])}
 }
 const head=columns.map(c=>c[0]),rows=results.map(row=>columns.map(([,j])=>!j?row[j]:j<3?interval(row[j]):f(row[j])))
 const info=['studyDate','author','product','notes'].map((key,j)=>[['Study date','Reported by','Product','Notes'][j],$(key).value]).filter(a=>a[1])
 const show=index('detail')!==2
 const graphs=intervals(study,level,checked('repeatGraph'),checked('stdGraph'),checked('combined'))
 let extra=''
 output=[...info,head,...rows]
 if(known&&checked('disagree')){
  const refs=new Map(data.filter(a=>a[3]).map(a=>[a[0],a[3]]))
  const disagreements=unique([...refs.values()]).map(v=>{
   const g=data.filter(a=>refs.get(a[0])===v)
   return [v,g.length,g.filter(a=>a[2]!==v).length]
  })
  const h=['Reference','Ratings','Mismatches']
  output.push([],h,...disagreements)
  extra='<h3>Disagreement by reference category</h3>'+table(h,disagreements)
 }
 return (info.length?table(['Study information','Entry'],info):'')+
 (show?agreementTables(study,level,!index('detail'),checked('disagree'))+'<h3>Summary by Appraiser</h3><p>'+N+' samples · '+R+' trials · '+pct(level)+' exact binomial intervals. Agreement requires unanimity. A dash indicates insufficient ratings or an undefined statistic.</p>'+table(head,rows)+extra:'')+
 graphs+(!show&&!graphs?'<p>No visible output selected. Choose a valid graph or show results.</p>':'')
 }
 if(i===3){
 const design=[0,5,6][index('design')],data=lines(),o=unique(data.map(a=>a[1])),r=unique(data.map(a=>a[2]))
 const stations=design===6?unique(data.map(a=>a[3])):['1']
 const groups=o.map(op=>unique(data.filter(a=>design!==5||a[1]===op).map(a=>a[0])))
 const P=groups[0].length
 const fixedModel=design===6&&index('stationModelSheet')===1
 check(P>=2&&P<=100&&o.length>=2&&o.length<=10&&r.length>=(fixedModel?1:2)&&r.length<=5&&value('width')>0&&Number.isFinite(value('width')),'Check the balanced design dimensions and tolerance width.')
 check(design!==6||stations.length>=2&&stations.length<=6,'Enter 2–6 station names before the measurement column.')
 check(design!==5||unique(groups.flat()).length===P*o.length&&groups.every(g=>g.length===P),'Use equally many distinct parts per appraiser. Give each nested part a unique ID.')
 const cells=new Set()
 const a=data.map(row=>{
  const key=JSON.stringify(row.slice(0,-1)),j=o.indexOf(row[1])
  check(row.length===(design===6?5:4)&&row.every(Boolean)&&!cells.has(key),'Blank, repeated or incomplete trial.')
  cells.add(key)
  return {i:groups[j].indexOf(row[0]),j,station:design===6?stations.indexOf(row[3]):0,y:nums([row.at(-1)])[0]}
 })
 check(a.length===P*o.length*r.length*stations.length,'Supply every trial for each part, appraiser and applicable station.')
 const result=report(design,a,P,o.length,r.length,fixedModel?3:index('sheetMethod'),value('width'),o)
 const mapping=design===5?groups.map((g,j)=>[o[j]+' lots',g.join(', ')]):[['P1 onward',groups[0].join(', ')]]
 if(design===6)mapping.push(['Stations',stations.join(', ')])
 return table(['Plot labels in order','Your worksheet'],[...mapping,['Appraisers',o.join(', ')]])+result.html+'<p>'+result.interpret+'</p>'+plot('Gage run chart · worksheet order (mm)',[a.map(t=>t.y)],seq(a.length,i=>i+1))
 }
 if(i===4){
 const a=lines().map(nums).sort((a,b)=>a[0]-b[0])
 check(Number.isFinite(value('threshold'))&&a.every(v=>v.length===3),'Check limit and three columns.')
 const q=analytic(a,value('threshold'),index('limit'),index('test'))
 const xx=seq(81,j=>Math.min(...q.x)+(Math.max(...q.x)-Math.min(...q.x))*j/80)
 const study=[['Bias',f(q.bias,7)],['Pre-adjusted repeatability',f(q.span,7)],['Repeatability',f(q.repeat,7)],['Constant',f(q.fit(0),6)],['Slope',f(q.b,6)],['R-Sq',f(q.r2,6)],['50% crossing',f(-q.fit(0)/q.b,7)]]
 output=[['Statistic','Value'],...study,[],['T','DF','P'],[q.t,q.df,q.p]]
 return '<h3>Attribute Gage Report (Analytic)</h3>'+table(output[0],study)+'<h3>'+ (index('test')?'AIAG · approximate':'Regression')+' Test of Bias = 0 vs ≠ 0</h3>'+table(['T','DF','P'],[[f(q.t,5),q.df,f(q.p,7)]])+(index('test')?'<p>Minitab Support uses the multiplier 31.3. For AutomotiveBolt.MWX this formula gives T = 6.69346. The example displays 6.70123. Both indicate significant bias at 5%.</p>':'')+
 plot('Probability of acceptance by reference',[xx.map(v=>cdf(q.fit(v)))],xx.map(v=>f(v,4)),[],[0,.5,1])+
 table(['Reference','Accepted','Trials','Adjusted probability','Fitted probability'],q.x.map((v,j)=>[...a.find(r=>r[0]===v),f(cdf(q.z[j]),5),f(cdf(q.fit(v)),5)]))+
 cards([['Bias',f(q.bias)],['0.5–99.5% span',f(q.span)],['Adjusted span',f(q.repeat)],['R²',pct(q.r2)],['|t|',f(q.t)],['df',q.df],['Bias p',f(q.p)]])+plot('Normal probability scores by ordered reference',[q.z,q.x.map(q.fit)],q.x,['Adjusted score','Regression'],[0])+'<p>Normal scores regressed on the master values. The 50% crossing estimates the switching point. Adjusted span uses the 1.08 divisor. Check sensitivity before accepting the gauge.</p>'
 }
 if(i===5||i===6){
 const a=value('aql')/100,b=value('rql')/100
 const plan=sampling(i===5?index('model'):2+index('sigmaType'),a,b,value('alpha')/100,value('beta')/100)
 let accept,rule
 if(i===5){
 check(Number.isInteger(value('bad'))&&value('bad')>=0&&(index('model')||value('bad')<=plan.n),'Invalid observed count.')
 accept=value('bad')<=plan.c;rule='Accept up to '+plan.c
 }else{
 const sig=value('sigma'),x=value('mean'),limit=value('spec')
 check(sig>0&&Number.isFinite(x+limit),'Check the mean, reference and known SD.')
 const z=(index('side')?-1:1)*(x-limit)/sig
 accept=z>=plan.k;rule='Require Z ≥ k. Observed Z '+f(z,3)+' · k '+f(plan.k,3)+(index('sigmaType')?' · Approximate sample-size formula. Check both achieved risks.':'')
 }
 const points=seq(31,j=>Math.min(.999,b*1.6)*j/30)
 output=[['Quality %','Acceptance probability'],...points.map(v=>[v*100,v===0?1:plan.accept(v)])]
 return '<h3>Sampling Plan</h3>'+table(['Sample size','Decision rule','Observed','Lot decision'],[[plan.n,rule,i===5?value('bad'):value('mean'),accept?'Accept':'Reject']])+
 '<h3>Operating Characteristics</h3>'+table(['Quality level','Percent','P(Accept)','P(Reject)','Requested risk','Actual risk'],[a,b].map((v,j)=>[j?'RQL':'AQL',f(100*v,3),f(plan.accept(v),6),f(1-plan.accept(v),6),pct(value(j?'beta':'alpha')/100),pct(j?plan.accept(v):1-plan.accept(v))]))+
 cards([['Sample size',plan.n],['P(accept) · AQL',pct(plan.accept(a))],['P(accept) · RQL',pct(plan.accept(b))],['Decision',accept?'Accept':'Reject']])+'<p>'+rule+'</p>'+(plan.accept(a)<1-value('alpha')/100-1e-8||plan.accept(b)>value('beta')/100+1e-8?'<p class="call warn">Achieved risk exceeds the requested limit. Review the plan before using the lot decision.</p>':'')+plot('Operating characteristic · probability vs quality %',[output.slice(1).map(r=>r[1])],points.map(v=>f(v*100,2)))
 }
 if(i===9){
 const x=lines().map(a=>nums(a)[0]).sort((a,b)=>a-b),n=x.length
 check(n>=4,'Provide at least four readings.')
 const median=(x[Math.floor(n/2)]+x[Math.floor((n-1)/2)])/2
 const d=seq(Math.floor(n/2),j=>[median-x[j],x[n-1-j]-median])
 output=[['Lower distance','Upper distance'],...d]
 const max=Math.max(...d.flat())||1
 return '<p>Median '+f(median)+'. Each point pairs observations equally far from the ends of the sorted sample. A longer upper tail lifts points above the diagonal.</p><svg viewBox="0 0 340 300"><path stroke="#798e96" fill="none" d="M42 12V254H286M42 254L284 12"/>'+d.map(([x,y])=>'<circle cx="'+(42+242*x/max)+'" cy="'+(254-242*y/max)+'" r="3" fill="#13776d"><title>'+f(x)+' / '+f(y)+'</title></circle>').join('')+'<text x="90" y="283">Median − lower value</text><text transform="translate(20 208) rotate(-90)">Upper value − median</text><text x="285" y="269">'+f(max,3)+'</text></svg>'
 }
 const a=lines(),parts=unique(a.map(r=>r[0])),ops=unique(a.map(r=>r[1]))
 check(parts.length>=2&&parts.length<=100&&ops.length<=6&&a.every(r=>r.length===3),'Use 2–100 parts and up to six appraisers.')
 const cells=ops.map(o=>parts.map(p=>nums(a.filter(r=>r[0]===p&&r[1]===o).map(r=>r[2]))))
 const R=cells[0][0].length
 check(R>=2&&cells.every(m=>m.every(q=>q.length===R)),'Use equal cell sizes with at least two measurements.')
 output=[['Part','Appraiser','Mean','SD','Min','Max'],...cells.flatMap((m,j)=>m.map((g,k)=>[parts[k],ops[j],avg(g),sd(g),Math.min(...g),Math.max(...g)]))]
 return plot('Appraiser means by part',cells.map(m=>m.map(avg)),parts,ops)+
 (i===7?plot('Within-cell readings · grouped by appraiser then part',seq(R,j=>cells.flat().map(g=>g[j])),output.slice(1).map((r,i)=>i+1),[],[],true):plot('Within-cell standard deviations',cells.map(m=>m.map(sd)),parts,ops))+table(output[0],output.slice(1).map(r=>[...r.slice(0,2),...r.slice(2).map(v=>f(v))]))
 }
 build()
}
