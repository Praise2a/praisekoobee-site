import {groups,family,calculate,markSignals,transform} from './studio-math.js?v=training65'
const labels=Object.assign({},...groups.map(a=>a[1]))
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const val=v=>v==null?'—':Number(v.toPrecision(6))
const d=document.createElement('dialog')
d.id='spcStudio'
document.body.append(d)
const ui=id=>d.querySelector('#qc-'+id)
const field=(id,name,v,type='text')=>'<label>'+name+'<input id="qc-'+id+'" type="'+type+'" value="'+v+'"></label>'
const number=(id,name,v)=>field(id,name,v,'number')
const prompts=['One point beyond Kσ','K on one side','K rising or falling','K alternating','K of K+1 beyond 2σ · same side','K of K+1 beyond 1σ · same side','K within 1σ','K outside 1σ · either side']
const hints=['Check for a sudden change or data entry error.','Look for a shift after a setup or material change.','Check for progressive wear, warm-up or drift.','Check alternating machines or excessive adjustment.','Look for a developing shift in process location.','Check for a sustained moderate shift.','Check stratification or limits that are too wide.','Check for a mixture of different process streams.']
d.innerHTML='<div class="qc-top"><div><small>SPC / PROCESS MONITORING</small><h2>Chart studio</h2></div><button id="qc-close">Return to mill</button></div>'+
 '<div class="qc-grid"><section class="qc-side"><label>Control chart<select id="qc-chart">'+groups.map(([name,types])=>'<optgroup label="'+name+'">'+Object.entries(types).map(([key,v])=>'<option value="'+key+'">'+v+'</option>').join('')+'</optgroup>').join('')+'</select></label>'+
 '<div class="qc-buttons"><button id="qc-demo">Before / after example</button><button id="qc-live">Mill data</button><button id="qc-import">Import CSV</button><input id="qc-file" hidden type="file" accept=".csv,.txt,.tsv"></div>'+
 '<p id="qc-help"></p><label><span id="qc-source">Data</span><textarea rows="6" id="qc-data" spellcheck="false"></textarea></label>'+
 '<details open><summary>Stages · before and after</summary><label>Control limits<select id="qc-policy"><option value="each">Recalculate for each stage</option><option value="freeze">Hold first-stage parameters</option><option value="one">One continuous study</option></select></label>'+
 '<div id="qc-stages">'+field('ends','Last rows before changes','25')+field('names','Stage names','Before, After')+'<p>For three stages enter 20, 40 and three names. Tests restart at each boundary.</p></div></details>'+
 '<details id="qc-rulebox"><summary>Nelson tests · 1–8</summary><p id="qc-scope"></p><div class="qc-buttons"><button id="qc-all">Select applicable</button><button id="qc-none">Clear</button><button id="qc-default">Defaults</button></div>'+
 prompts.map((text,i)=>'<div class="qc-rule"><label><input type="checkbox" id="qc-on'+i+'" checked> '+(i+1)+' · '+text+'</label><input aria-label="K for test '+(i+1)+'" id="qc-k'+i+'" type="number" value="'+defaultsSPC[i]+'"></div>').join('')+
 '<p>Multiple tests increase false alarms. Disabled N1 leaves reference limits at 3σ. Native chart thresholds remain active.</p><button id="qc-apply">Apply test settings to mill</button><p id="qc-applied" role="status"></p></details>'+
 '<details id="qc-trans" open><summary>Normality and transformation</summary><label>Measurement scale<select id="qc-mode"><option value="auto">Auto · test first stage at 5%</option><option value="off">Original readings</option><option value="box">Box–Cox · positive data</option><option value="johnson">Johnson · SL, SU or SB</option><option value="su">Johnson SU · unbounded</option></select></label><p>Fit once on the reference stage and apply the same equation throughout. Check stability and subgrouping first.</p>'+
 '<div class="qc-pair">'+number('lsl','LSL · optional','')+number('usl','USL · optional','')+'</div></details>'+
 '<div id="qc-options"></div><button class="primary" id="qc-run">Analyze chart</button><p id="qc-error" role="alert"></p></section>'+
 '<section class="qc-main"><div id="qc-output"></div><div class="qc-buttons" id="qc-actions"><button id="qc-save">Export limits and signals</button><button id="qc-print">Print / PDF</button></div></section></div>'
let saved=[],source='example',current='',dataCache={}
const selected=()=>ui('chart').value
const continuous=t=>[0,1,3].includes(family(t))&&t!=='ZM'
const problem=text=>{throw Error(text)}
function numberIn(id,lo,hi,integer=false){
 const x=ui(id).valueAsNumber
 if(!Number.isFinite(x)||x<lo||x>hi||integer&&!Number.isInteger(x))problem('Check '+(ui(id).getAttribute('aria-label')||ui(id).parentNode.innerText)+' · expected '+lo+' to '+hi+'.')
 return x
}
const familyKey=t=>t==='ZM'||t==='C'||family(t)===5?t:family(t)===2?(['P','LP','NP','PD'].includes(t)?'bin':'rate'):family(t)
function populate(live,cap=false){
 const t=selected(),f=family(t)
 let a=[]
 if(live){
  const snapshot=cap?rows.slice(reportStart()):rows
  if(f===2)a=snapshot.map(r=>t==='C'?[r.fixed,200]:[familyKey(t)==='bin'?r.rejects:r.defects,r.size])
  else if(f===1)a=snapshot.flatMap(r=>r.x.map(v=>[v]))
  else a=snapshot.map(r=>r.x)
  source=cap?'capability':'mill'
  if(!cap)ui('mode').value='off'
 }else{
  source='example'
  let seed=329
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)+.5)/4294967296
  const noise=()=>Math.sqrt(-2*Math.log(rand()))*Math.cos(6.283185*rand())
  for(let i=0;i<50;i++){
   const after=i>=25,n=[100,180,320,150,400][i%5],m=after ? .035:.08
   const sample=()=>+(5+(after ? .02:0)+noise()*(after ? .021:.036)).toFixed(4)
   if(f===2){
    const count=Math.max(0,Math.round(n*m+noise()*Math.sqrt(n*m)))
    a.push(t==='C'?[Math.max(0,Math.round(200*m+noise()*3)),200]:[count,n])
   }else if(f===4)a.push(Array.from({length:5},()=>[sample(),+(12+noise()*.2).toFixed(3)]).flat())
   else if(f===5)a.push([t==='G'?Math.floor(-Math.log(rand())*(after?28:9)):+(-Math.log(rand())*(after?9:4)).toFixed(3)])
   else if(t==='ZM')a.push([sample()+(i%10<5?0:2),i%10<5?'A':'B'])
   else a.push(Array.from({length:f===0?5:1},sample))
  }
 }
 ui('source').textContent=(cap?'Capability selection':live?'Mill snapshot':'Example')+' · '+a.length+' rows'
 ui('data').value=a.map(r=>r.join(', ')).join('\n')
 const cut=live?base*(f===1?n:1):25
 ui('ends').value=cut
 ui('names').value=live?'Baseline, Production':'Before, After'
 ui('policy').value=!cap&&a.length>=cut+(live&&!['PD','UD'].includes(t)?1:2)?(live?'freeze':'each'):'one'
 if(f===4)ui('p').value=2
 ui('lsl').value=live?L:''
 ui('usl').value=live?U:''
 analyze()
}
function setup(live=false,cap=false){
 const t=selected(),f=family(t)
 ui('help').textContent=(t==='ZM'?'Reading, product ID. Keep like products together.':f===0?'One subgroup per row. R needs 2–10 readings, S accepts up to 100.':f===1?'One measurement per row.':f===2?(t==='C'?'Defect count per equal inspection area. Optional second column for constant area.':familyKey(t)==='bin'?'Rejected units, inspected units per lot.':'Defects, positive exposure per lot.'):f===3?'One reading or equal-sized subgroup per row.':f===4?'Each row is a subgroup. For two variables enter x1, y1, x2, y2, … in that order.':'One '+(t==='T'?'nonnegative elapsed duration':'nonnegative count of opportunities between events')+' per row.')+' Use commas or tabs, without a header.'
 ui('live').disabled=f>=4||t==='ZM'||f===0&&n===1&&!['X','Zone'].includes(t)
 ui('trans').hidden=!continuous(t)
 ui('apply').hidden=![0,1].includes(f)||['Zone','MR','R','S'].includes(t)
 ui('options').innerHTML=(t==='T'?'<label>Duration distribution<select id="qc-dist"><option>Weibull</option><option>Exponential</option></select></label>':'')+(t==='BW'?'<label>Within spread<select id="qc-within"><option>Range</option><option>S</option></select></label>':'')+
 (f===4?number('p','Variables per observation · 2–4',2):'')+
 (['ME','EW'].includes(t)?number('lambda','EWMA weight',.2):'')+(t==='ME'?number('mlimit','MEWMA upper threshold',10):'')+
 (t==='MA'?number('width','Moving average span',5):'')+(t==='CU'?'<div class="qc-pair">'+number('allow','Allowance K',.5)+number('decision','Decision H',4)+'</div>':'')
 const max=['Zone','PD','UD'].includes(t)||[3,4].includes(f)?0:['MR','R','S'].includes(t)||[2,5].includes(f)?4:8
 ui('scope').textContent=max===8?'Tests 1–8 for location. Spread panels use tests 1–4.':max===4?'Tests 1–4 apply.':'This method uses its own chart limits or diagnostic.'
 for(let i=0;i<8;i++)for(const id of ['on','k'])ui(id+i).disabled=i>=max
 if(current&&source==='user')dataCache[familyKey(current)]=['data','ends','names','policy','lsl','usl'].map(id=>ui(id).value)
 current=t
 const cache=dataCache[familyKey(t)]
 if(!live&&cache){
  source='user';ui('source').textContent='Your data'
  ;['data','ends','names','policy','lsl','usl'].forEach((id,i)=>ui(id).value=cache[i])
  analyze()
 }else populate((live||source==='mill')&&!ui('live').disabled,cap)
}
function tests(){
 return defaultsSPC.map((_,i)=>ui('on'+i).checked?numberIn('k'+i,[.1,2,2,3,1,1,2,2][i],i?100:6,i>0):0)
}
function read(){
 const t=selected(),f=family(t)
 const a=ui('data').value.trim().split(/\r?\n/).map((row,i)=>{
  const fields=row.split(/[,;\t]/).map(v=>v.trim())
  if(fields.some(v=>!v||v.length>60))problem('Missing or invalid field at row '+(i+1))
  const r=fields.map((v,j)=>t==='ZM'&&j===1?v:Number(v))
  if(r.some((v,j)=>!(t==='ZM'&&j===1)&&!Number.isFinite(v)))problem('Expected a number at row '+(i+1)+'. Remove any header.')
  if(t==='C'&&r.length===1)r.push(1)
  return r
 })
 const n=a[0].length
 if(a.length>5000||a.length*n>25000||!a.every(r=>r.length===n))problem('Use equal row widths, up to 5,000 rows and 25,000 entries.')
 if((f===2||t==='ZM')&&n!==2||(f===1&&t!=='ZM'||f===5)&&n!==1)problem('Check the required column count above the data.')
 if(f===0&&n<2&&!['X','Zone'].includes(t)||[0,3].includes(f)&&n>100||n>10&&(['R','XR'].includes(t)||t==='BW'&&ui('within').selectedIndex===0))problem('Check subgroup size. Choose S for more than ten readings.')
 return a
}
function graphic(charts,names,count){
 const a=charts.flatMap(c=>c.points),values=a.flatMap(r=>[r.v,r.l,r.c,r.u]).filter(Number.isFinite)
 const lo=Math.min(...values),hi=Math.max(...values)
 const w=Math.max(640,count*11,charts.length*155)+90,H=308
 const x=i=>76+(w-94)*(i+.5)/count,y=v=>258-198*(v-lo)/(hi-lo||1)
 let s='',offset=0
 for(let i=0;i<5;i++){
  const v=lo+(hi-lo)*i/4
  s+='<path d="M76 '+y(v)+'H'+(w-18)+'" stroke="#d8e4e9"/><text x="68" y="'+(y(v)+4)+'" text-anchor="end">'+esc(Number(v.toPrecision(5)))+'</text>'
 }
 charts.forEach((chart,j)=>{
  const left=x(offset-.5),right=x(offset+chart.points.length-.5)
  s+='<rect x="'+left+'" width="'+(right-left)+'" y="4" height="262" fill="'+(j%2?'#00877a':'#265a91')+'" opacity=".055"/><text x="'+((left+right)/2)+'" y="26" text-anchor="middle" font-weight="700">'+esc(names[j].slice(0,19))+'</text>'
  if(j)s+='<path d="M'+left+' 6V265" stroke="#49647b" stroke-dasharray="4 4"/>'
  for(const [key,color] of [['l','#ba2424'],['u','#ba2424'],['c','#008472'],['v','#164d81']]){
   let path='',last
   const previous=charts[j-1]?.points.at(-1)?.v
   if(key==='v'&&ui('policy').value==='freeze'&&Number.isFinite(previous)&&chart.points[0].v!=null&&[0,1,2].includes(family(selected()))){
    last=previous
    path='M'+x(offset-1)+' '+y(previous)
   }
   chart.points.forEach((r,i)=>{
    const v=r[key]
    if(v==null){last=null;return}
    const X=x(offset+i),Y=y(v)
    if(key==='v')path+=(last==null?'M':'L')+X+' '+Y
    else path+=(last==null?'M':'L')+x(offset+i-.5)+' '+Y+'H'+x(offset+i+.5)
    last=v
   })
   if(path)s+='<path fill="none" stroke="'+color+'" stroke-width="'+(key==='v'?1.9:1.5)+'"  d="'+path+'"/>'
  }
  chart.points.forEach((r,i)=>{
   const j=offset+i,X=x(j)
   if(j%Math.ceil(count/13)===0)s+='<text x="'+X+'" y="285" text-anchor="middle">'+(j+1)+'</text>'
   if(r.v==null)return
   const hit=r.hits.length
   const info='Row '+(j+1)+(r.n?' · n '+r.n:'')+' · Value '+val(r.v)+' · LCL '+val(r.l)+' · CL '+val(r.c)+' · UCL '+val(r.u)+' '+r.hits.join(' ')
   s+='<circle data-info="'+esc(info)+'" cx="'+X+'" cy="'+y(r.v)+'" r="'+(hit?5:3.3)+'" stroke="white" fill="'+(hit?'#bc331e':'#164d81')+'"><title>'+esc(info)+'</title></circle>'
   if(hit)s+='<text x="'+X+'" y="'+(y(r.v)-9)+'" text-anchor="middle" style="fill:#a32f19;font-weight:bold">'+(r.hits[0].startsWith('N')?r.hits[0].slice(1):'!')+'</text>'
  })
  offset+=chart.points.length
 })
 return '<div class="qc-scroll"><svg role="img" aria-label="'+esc(charts[0].name)+' across stages" style="min-width:'+Math.min(w,Math.max(505,count*8))+'px" viewBox="0 0 '+w+' '+H+'">'+s+'</svg></div><p class="qc-read">Select a point for its reading and limits.</p>'
}
function table(headers,rows){
 return '<div class="qc-scroll"><table><thead><tr>'+headers.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function probability(ch,name){
 const x=ch.prob.map(r=>r[0]),y=ch.prob.map(r=>r[1]),low=x[0],high=x.at(-1)
 const X=v=>44+(v-low)*400/(high-low||1),Y=v=>110-94*v/y.at(-1)
 const line=Number.isFinite(ch.slope)?'<path d="M44 '+Y(ch.my+ch.slope*(low-ch.mx))+'L444 '+Y(ch.my+ch.slope*(high-ch.mx))+'" stroke="#a74710" stroke-width="2"/>':''
 return '<h3>'+esc(name)+' · normal probability plot</h3><svg role="img" aria-label="Normal scores versus transformed counts" viewBox="0 0 490 250">'+[-1,0,1].map(v=>'<path d="M44 '+Y(v)+'H444" stroke="#d5e0e5"/><text x="20" y="'+(Y(v)+4)+'">'+v+'</text>').join('')+line+ch.prob.map(([a,b])=>'<circle cx="'+X(a)+'" cy="'+Y(b)+'" r="3" fill="#135885"><title>'+val(a)+' · '+val(b)+'</title></circle>').join('')+'<text x="44" y="224">'+val(low)+'</text><text x="444" y="224" text-anchor="end">'+val(high)+'</text><text x="244" y="244" text-anchor="middle">Transformed counts · vertical axis in normal scores</text></svg>'
}
function report(){
 const a=read(),t=selected(),policy=ui('policy').value
 const ends=policy==='one'?[]:ui('ends').value.split(',').map(Number)
 const names=policy==='one'?['Study']:ui('names').value.split(',').map(v=>v.trim())
 if(names.length!==ends.length+1||names.some(v=>!v)||new Set(names).size!==names.length||names.length>10)problem('Give each stage one distinct name, up to ten stages.')
 const cuts=[0,...ends,a.length]
 const parts=names.map((_,i)=>{
  if(!Number.isInteger(cuts[i+1])||cuts[i+1]-cuts[i]<(i&&policy==='freeze'&&[0,1,2,3].includes(family(t))&&!['PD','UD'].includes(t)?1:2))problem('Enter increasing stage ends with at least two rows per estimated stage.')
  return a.slice(cuts[i],cuts[i+1])
 })
 const o={tests:tests(),exponential:ui('dist')?.selectedIndex===1,useS:ui('within')?.selectedIndex===1}
 for(const [id,k,l,u,int] of [['lambda','lambda',.001,1],['p','p',2,4,true],['mlimit','mlimit',.01,10000],['width','width',2,500,true],['allow','k',0,20],['decision','h',.01,100]])if(ui(id))o[k]=numberIn(id,l,u,int)
 let trans='',data=parts
 if(continuous(t)){
  const tr=transform(parts[0].flat(),a.flat(),ui('mode').value,a[0].length)
  data=parts.map(stage=>stage.map(row=>row.map(tr.map)))
  const p=v=>!v?'insufficient variation or n < 8':v.p<.0001?'＜0.0001':fmt(v.p,4)
  trans='<details class="qc-note" open><summary>'+esc(tr.title)+'</summary><p>Anderson–Darling p · first stage '+p(tr.raw)+' → '+p(tr.after)+'. '+(tr.after?.p<.05?'Residual nonnormality. Avoid normal capability claims. ':'')+'Post-fit p-values are exploratory. Box–Cox minimizes standardized within-process spread. Johnson compares SL, SU and SB parameter grids by Anderson–Darling fit.</p>'
  if(ui('lsl').value||ui('usl').value){
   const l=ui('lsl').valueAsNumber,u=ui('usl').valueAsNumber
   if(!(l<u))problem('Enter both specifications with LSL below USL.')
   const low=tr.map(l),high=tr.map(u)
   if(!Number.isFinite(low+high))problem('A specification is outside the transformation domain. Check the specification or select original scale.')
   trans+='<p>Transformed LSL '+val(low)+' · USL '+val(high)+'. Ppk uses overall variation within each stage. Confirm process stability before interpretation.</p>'+table(['Stage','AD p','Pp','Ppk','Observed outside'],data.map((stage,i)=>{
    const x=stage.flat(),ad=normality(x),m=mean(x),s=sd(x)
    return [names[i],p(ad),ad?.p>=.05?fmt((high-low)/(6*s)):'—',ad?.p>=.05?fmt(Math.min(high-m,m-low)/(3*s)):'—',x.filter(v=>v<low||v>high).length+' / '+x.length]
   }))
  }
  trans+='</details>'
 }
 if(source==='mill'&&referenceMode&&policy==='freeze'&&ends[0]===base&&ui('mode').value==='off'&&
    (family(t)!==1||n===1)&&['XR','XS','R','S','X','I','IM','MR','EW','CU','MA','Zone'].includes(t)){
  o.reference={mu:limits[0][1],sigma:limits[1][1]/spreadFactors()[0]}
  trans='<p>Mill reference · '+refName()+' · μ '+fmt(o.reference.mu,6)+' mm · σ '+fmt(o.reference.sigma,6)+' mm. The selected studio tests apply.</p>'+trans
 }
 const results=data.map(stage=>calculate(t,stage,policy==='freeze'?data[0]:stage,o))
 let total=0,body=''
 const head=['Chart','Stage','Row','n / exposure','Value','LCL','Center','UCL','Tests','Original data','Chart inputs']
 saved=[head]
 results[0].forEach((first,j)=>{
  const charts=results.map(g=>g[j])
  let records=[],summary=[],signals=[]
  charts.forEach((chart,i)=>{
   markSignals(chart,o.tests)
   const valid=chart.points.filter(a=>a.v!=null)
   const v=valid.map(a=>a.v)
   const span=key=>{
    const x=chart.points.map(a=>a[key]).filter(Number.isFinite)
    if(!x.length)return '—'
    return val(Math.min(...x))+(rangeOf(x)>1e-12?' – '+val(Math.max(...x)):'')
   }
   summary.push([names[i],valid.length,v.length?val(mean(v)):'—',span('l'),span('c'),span('u'),valid.filter(a=>a.hits.length).length])
   chart.points.forEach((r,k)=>{
    const row=cuts[i]+k+1
    const record=[names[i],row,r.n??'',r.v,r.l,r.c,r.u,r.hits.join(', ')]
    records.push(record.map(v=>typeof v==='number'?val(v):v??'—'))
    saved.push([chart.name,...record,a[row-1].join(' | '),data[i][k].join(' | ')])
    if(r.hits.length){
     total++
     signals.push([row,names[i],r.hits.join(', '),r.hits.map(v=>hints[Number(v.slice(1))-1]||'Investigate the event and verify the measurement.').join(' ')])
    }
   })
  })
  body+='<article><h3>'+esc(first.name)+'</h3>'+graphic(charts,names,a.length)+studioMath(charts,first.name)+
  table(['Stage','Points','Mean','LCL','Center','UCL','Alerts'],summary)+
  charts.map((ch,i)=>ch.note&&(i===0||ch.note!==first.note)?'<p>'+esc(names[i])+' · '+esc(ch.note)+'</p>':'').join('')+
  (first.prob?charts.map((ch,i)=>probability(ch,names[i])).join(''):'')+
  (signals.length?'<details open><summary>Investigate '+signals.length+' flagged points</summary>'+table(['Row','Stage','Signal','What to check'],signals)+'</details>':'<p>No signals under the selected tests. This alone does not establish capability.</p>')+
  '<details><summary>Readings and limits by row</summary>'+table(head.slice(1,9),records)+'</details></article>'
 })
 return '<div class="qc-summary"><small>'+esc(labels[t])+' / '+(policy==='freeze'?'FIRST STAGE LIMITS':policy==='one'?'SINGLE STUDY':'LIMITS BY STAGE')+'</small><h2>'+a.length+' rows · '+names.length+' '+(names.length===1?'stage':'stages')+'</h2><b>'+total+' flagged chart points</b><p>Blue · reading　 Green · center　 Dashed · limits　 Red · signal</p></div>'+trans+body+
 '<p>More guidance · <a target="_blank" rel="noopener" href="https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/control-charts/supporting-topics/basics/using-tests-for-special-causes/">Special causes</a> · <a target="_blank" rel="noopener" href="https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/control-charts/supporting-topics/options/add-stages-to-show-how-a-process-changed/">Stages</a></p>'
}
const rangeOf=a=>Math.max(...a)-Math.min(...a)
let updateTimer
function refreshChart(){
 invalidate()
 ui('output').textContent='Updating chart…'
 updateTimer=setTimeout(()=>{if(d.open)analyze()},300)
}
function invalidate(){
 clearTimeout(updateTimer)
 ui('error').textContent=''
 ui('stages').hidden=ui('policy').value==='one'
 ui('output').innerHTML='<p class="qc-note">Settings changed. Select Analyze chart to refresh the report.</p>'
 ui('actions').hidden=true
}
function analyze(){
 invalidate()
 try{ui('output').innerHTML=report();ui('actions').hidden=false}
 catch(e){ui('error').textContent=e.message;ui('output').textContent=e.message}
}
d.oninput=e=>{
 if(e.target===ui('data')){source='user';ui('source').textContent='Your data'}
 if(!['chart','file'].includes(e.target.id.slice(3)))refreshChart()
}
ui('chart').onchange=()=>setup()
ui('close').onclick=()=>d.close()
ui('demo').onclick=()=>populate(false)
ui('live').onclick=()=>populate(true)
ui('run').onclick=()=>{analyze();if(innerWidth<850)ui('output').scrollIntoView()}
ui('import').onclick=()=>ui('file').click()
ui('file').onchange=async()=>{
 const file=ui('file').files[0]
 if(!file)return
 if(file.size>1500000){ui('error').textContent='Choose a file below 1.5 MB.';return}
 ui('data').value=await file.text()
 ui('source').textContent=file.name;source='user';ui('policy').value='one';refreshChart()
 ui('file').value=''
}
for(const id of ['all','none','default'])ui(id).onclick=()=>{
 defaultsSPC.forEach((x,i)=>{
  if(!ui('on'+i).disabled||id==='default')ui('on'+i).checked=id!=='none'
  if(id==='default')ui('k'+i).value=x
 })
 refreshChart()
}
ui('apply').onclick=()=>{
 try{
  if(blind)problem('Mill tests are fixed during a blind challenge.')
  shiftTests=tests()
  descriptions=ruleLabels(shiftTests)
  limits=referenceLimits()
  rows.forEach((r,i)=>r.reason=signal(i))
  render()
  ui('applied').textContent='Mill settings updated for this session.'
  analyze()
 }catch(e){ui('error').textContent=e.message}
}
ui('output').onclick=e=>{
 if(e.target.dataset.info)e.target.closest('article').querySelector('.qc-read').textContent=e.target.dataset.info
}
ui('save').onclick=()=>{
 const quote=v=>'"'+(typeof v==='string'&&/^[=+@-]/.test(v)?"'":'')+String(v??'').replaceAll('"','""')+'"'
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\ufeff',saved.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv'}))
 link.download='SPC-'+selected()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
ui('print').onclick=()=>window.print()
window.openSPC=index=>{
 pause();render()
 d.showModal()
 if(index==='capability'){ui('chart').value=['XR','XS','IM'][plan];setup(true,true);ui('trans').open=true;return}
 if(typeof index==='number'||!current||source==='mill'||source==='capability'){
  if(typeof index==='number'||!current||source==='capability'||source==='mill'&&family(selected())<=1)ui('chart').value=typeof index==='number'?['P','NP','C','U','LP','LU'][index]:['XR','XS','IM'][plan]
  setup(true)
 }
}
$('studioLaunch').onclick=()=>window.openSPC()

// Imported campaign subgroups are independent of this lab's scenario measurements.
window.openCampaignSPC=(data,plant)=>{
 if(!Array.isArray(data?.rows)||data.rows.length<2||data.rows.length>100||!data.rows.every(r=>Array.isArray(r.readings)&&r.readings.length===5&&r.readings.every(Number.isFinite))||!Number.isFinite(data.lsl)||!Number.isFinite(data.usl))return
 pause();render();d.showModal();ui('chart').value='XR';setup();source='user';ui('source').textContent=plant+' · '+data.product+' · '+data.metric+' · '+data.rows.length+' posted simulated groups';ui('data').value=data.rows.map(r=>r.readings.join(', ')).join('\n');ui('policy').value='one';ui('lsl').value=data.lsl;ui('usl').value=data.usl;ui('mode').value='off';ui('apply').hidden=true;ui('help').textContent+=' Linked production data is simulated. '+(data.rows.length<25?'Preliminary study: collect at least 25 stable reference groups before making capability claims.':'Review baseline stability before interpreting limits.');analyze()
}
