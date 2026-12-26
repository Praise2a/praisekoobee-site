import {seq,people,avg,create,sd} from './studies.js'
import {report} from './reports.js'
import {check,assess,binCI,analytic,sampling} from './quality.js'
import {$,table,cards,plot,f,pct,select,csv} from './ui.js'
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
const menus=['Create Gage R&R worksheet','Create attribute agreement worksheet','Attribute agreement analysis','Analyze Gage R&R worksheet','Attribute gage · analytic method','Acceptance sampling · attributes','Acceptance sampling · variables','Multi-vari chart','Variability chart','Symmetry plot']
const names=(id,n,prefix)=>{const v=$(id).value.trim()?$(id).value.split(',').map(s=>s.trim()):seq(n,i=>prefix+(i+1));check(v.length===n&&v.every(Boolean)&&unique(v).length===n,'Supply '+n+' distinct '+prefix+' names or clear the field for defaults.');return v}
function sampleAssignments(){
 const P=value('P'),O=value('O'),R=value('R')
 check(Number.isInteger(P)&&P>=2&&P<=200&&Number.isInteger(O)&&O>=2&&O<=10&&Number.isInteger(R)&&R>=2&&R<=10,'Use 2–200 samples, 2–10 appraisers and 2–10 repeats.')
 const parts=names('samples',P,'Sample'),ops=names('sheetOps',O,'Appraiser')
 let pairs=seq(P,i=>seq(O,j=>[i,j])).flat()
 const a=[]
 for(let r=1;r<=R;r++){
 if(index('random')===0)for(let i=pairs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]]}
 for(const [i,j] of pairs)a.push([parts[i],ops[j],r,i])
 }
 return a
}
export function tools(plan,count,k){
 const root=$('tools')
 root.innerHTML='<h2>Quality tools &amp; worksheets</h2>'+select('tool','Choose a method',menus)+'<div id="controls"></div><div class="row"><button class="primary" id="go">Analyze</button><button id="download" hidden>Export CSV ↓</button></div><p id="err" role="alert"></p><div id="out"></div><details><summary>Scope and method references</summary><p>These are independent training implementations. Use balanced complete designs. Default Gage R&amp;R ANOVA pools the interaction at p &gt; 0.05. EMP includes ICC and monitor class. Optional VDA 5 reports, misclassification estimates and two-sided variables sampling are outside this release. The main studies cover Type 1, gage run charts, linearity and bias, EMP crossed, nested and expanded random effects. The expanded study uses two stations with all interactions retained. This preview does not fit arbitrary mixed or unbalanced models.</p><a target="_blank" rel="noopener" href="https://support.minitab.com/en-us/minitab/help-and-how-to/quality-and-process-improvement/measurement-system-analysis/">Minitab measurement system analysis documentation ↗</a></details>'
 let output
 const run=()=>{
 $('out').innerHTML='';$('err').textContent='';$('download').hidden=true;output=null
 try{$('out').innerHTML=compute(index('tool'));$('download').hidden=!output}catch(e){$('err').textContent=e.message}
 }
 $('download').onclick=()=>csv('Worksheet',output)
 $('go').onclick=run
 $('tool').onchange=build
 function build(){
 const i=index('tool')
 $('go').textContent=i<2?'Create worksheet':i===5||i===6?'Calculate plan':'Analyze'
 $('out').innerHTML='';$('err').textContent='';$('download').hidden=true
 const panel=$('controls')
 if(i<2){
 panel.innerHTML=fields(num('P','Samples',10)+num('O','Appraisers',3)+num('R','Replicates',2)+select('random','Run order',['Randomize each replicate','Standard order']))+
 fields(text('samples','Sample names · comma separated')+text('sheetOps','Appraiser names · comma separated'))+
 (i?select('std','Known standard',['Unknown','Text','Numeric','From worksheet'])+'<p>For text or numeric references, paste one standard per line in sample order. For worksheet references, paste sample name and standard in two columns without headers.</p>'+area:'<p>Print or export the randomized order. Record each reading in the blank column. Use the same parts for every appraiser.</p>')
 if(i)write(seq(10,j=>[j%2?'Reject':'Accept']))
 }else if(i===2){
 panel.innerHTML=fields(select('layout','Data arrangement',['Single attribute column','Multiple columns'])+num('trials','Trials per appraiser · wide',2)+text('appraisers','Appraiser names · wide','Avery,Morgan,Sam'))+
 '<p id="format"></p>'+area+fields(text('order','Ordered categories · optional, low to high')+select('confidence','Confidence',['90%','95%','99%'],1)+select('graphs','Graphs',['Show','Hide'])+select('detail','Results',['Summary and detail','Summary only']))+
 '<p>Leave the order blank for nominal categories. Repeats follow row order within each sample and appraiser. Changing layout reloads example data.</p>'
 $('layout').onchange=()=>{
 const data=create(4,10,3,2),v=x=>x?'Accept':'Reject'
 $('format').textContent=(index('layout')?'Sample, ratings grouped by appraiser, optional standard':'Sample, appraiser, rating, optional standard')+'. Paste tab or comma separated values without headers.'
 write(index('layout')?seq(10,i=>[i+1,...people.flatMap((_,j)=>data.filter(r=>r.i===i&&r.j===j).map(t=>v(t.y))),v(+(i%2===0))]):data.map(t=>[t.i+1,people[t.j],v(t.y),v(t.x)]))
 };$('layout').onchange()
 }else if(i===3){
 panel.innerHTML=fields(select('sheetMethod','Crossed analysis',['ANOVA · pool if p > .05','ANOVA · retain interaction','X̄ and R'])+num('width','Tolerance width',.3,.01))+'<p>Paste sample, appraiser, trial and measurement. Use 2–20 parts, 2–3 appraisers and 2–5 repeats. No header. The example uses a balanced study.</p>'+area
 write(create(0,10,3,2).map(t=>[t.i+1,people[t.j],t.r+1,t.y]))
 }else if(i===4){
 panel.innerHTML=fields(select('limit','Tolerance side',['Lower','Upper'])+num('threshold','Tolerance limit',5,.001)+select('test','Bias test',['Regression','AIAG · 6 partial × 20']))+
 '<p>One row per master. Paste reference, acceptances and trials. Normal scores use interior points and the nearest endpoint at each extreme, with a half-count adjustment toward 50%. Use a decreasing acceptance pattern for an upper limit.</p>'+area
 write([0,1,3,6,11,15,18,20].map((v,j)=>[(4.97+j*.01).toFixed(3),v,20]))
 }else if(i===5||i===6){
 panel.innerHTML=fields(num('aql','AQL %',1,.1)+num('rql','RQL %',6,.1)+num('alpha','Producer risk %',5,.1)+num('beta','Consumer risk %',10,.1))+
 (i===5?fields(select('model','Distribution',['Binomial · defectives','Poisson · defects per 100 units'])+num('bad','Observed count',2)):
 fields(select('sigmaType','Variation',['Known σ','Estimated from sample'])+select('side','One-sided normal plan',['Lower limit','Upper limit'])+num('spec','Specification',4.85,.01)+num('sigma','SD · σ or sample s',.035,.001)+num('mean','Observed sample mean',5,.001)))+
 '<p>Single sampling for a large lot. The decision assumes the observed result came from exactly the calculated sample size.</p>'
 }else{
 panel.innerHTML='<p>'+(i===9?'Paste one numeric measurement per row.':'Paste part, appraiser and measurement per row. Use a balanced two-factor layout.')+' No header. '+(count===plan.length&&k===0?'Loaded from the completed crossed study.':'Example study loaded.')+'</p>'+area
 write((count===plan.length&&k===0?plan:create(0,10,3,3)).map(t=>i===9?[t.y]:[t.i+1,people[t.j],t.y]))
 }
 panel.oninput=()=>{$('out').innerHTML='';$('download').hidden=true;$('err').textContent=''}
 }
 function compute(i){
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
 output=[['Sample','Appraiser',i?'Rating':'Trial',i?'Standard':'Measurement',...(i?['Trial']:[])],...a.map(([p,o,r,j])=>{
 const v=standards.get(i&&index('std')===3?p:j)
 check(!i||!index('std')||v,'Missing standard for '+p)
 return i?[p,o,'',v||'',r]:[p,o,r,'']
 })]
 return '<p>'+a.length+' observations planned. Keep standards hidden from appraisers. After data collection, paste the first four columns without the header into the corresponding analysis.</p>'+table(output[0],output.slice(1))
 }
 if(i===2){
 const wide=index('layout'),ops=$('appraisers').value.split(',').map(v=>v.trim()),r=value('trials')
 if(wide)check(ops.every(Boolean)&&unique(ops).length===ops.length&&Number.isInteger(r)&&r>=2&&r<=10,'Check the appraiser names and trial count.')
 const data=lines().flatMap(row=>{
 const n=wide?1+ops.length*r:3
 check(row.length===n||row.length===n+1,'Check column count. Omit the header.')
 return wide?ops.flatMap((op,j)=>seq(r,k=>[row[0],op,row[1+j*r+k],row[n]])):[row]
 })
 const order=$('order').value.trim()?$('order').value.split(','):[]
 const {results,N,R,known}=assess(data,order),level=[.90,.95,.99][index('confidence')]
 const interval=k=>pct(k/N)+' ('+binCI(k,N,level).map(pct).join(' – ')+')'
 const head=['Appraiser','All repeats agree',...(known?['All vs standard']:[]),'Fleiss κ',...(R===2?['Cohen κ · repeats']:[]),...(known?['Cohen κ · vs standard']:[]),...(order.length?['Kendall W',...(known?['Mean τ-b']:[])]:[])]
 const rows=results.map(([op,a,b,k,c,d,w,t])=>[op,interval(a),...(known?[interval(b)]:[]),f(k),...(R===2?[f(c)]:[]),...(known?[f(d)]:[]),...(order.length?[f(w),...(known?[f(t)]:[])]:[])])
 output=[head,...rows]
 return '<p>'+N+' samples · '+R+' trials · '+pct(level)+' exact binomial intervals. All-appraiser agreement requires unanimity. Standard κ uses all trial decisions.</p>'+table(head,rows)+
 (index('graphs')?'':plot('Fraction of samples in agreement',[results.map(a=>a[1]/N),...(known?[results.map(a=>a[2]/N)]:[])],results.map((_,j)=>j+1),known?['Repeat','Standard']:['Repeat'],[0,1],true))+
 (known&&!index('detail')?'<h3>Disagreement by reference category</h3>'+table(['Reference','Ratings','Mismatches'],unique(data.map(a=>a[0])).length?unique(data.filter(a=>a[3]).map(a=>a[3])).map(v=>{const parts=new Set(data.filter(a=>a[3]===v).map(a=>a[0])),g=data.filter(a=>parts.has(a[0]));return [v,g.length,g.filter(a=>a[2]!==v).length]}):[]):'')
 }
 if(i===3){
 const data=lines(),p=unique(data.map(a=>a[0])),o=unique(data.map(a=>a[1])),r=unique(data.map(a=>a[2]))
 check(p.length>=2&&p.length<=20&&o.length>=2&&o.length<=3&&r.length>=2&&r.length<=5&&value('width')>0,'Check the balanced design dimensions and tolerance width.')
 const cells=new Set()
 const a=data.map(row=>{const key=JSON.stringify(row.slice(0,3));check(row.length===4&&row.every(Boolean)&&!cells.has(key),'Blank, repeated or incomplete trial.');cells.add(key);return {i:p.indexOf(row[0]),j:o.indexOf(row[1]),y:nums([row[3]])[0]}})
 const result=report(0,a,p.length,o.length,r.length,index('sheetMethod'),value('width'),o)
 return table(['Plot labels in order','Your worksheet'],[['P1 onward',p.join(', ')],['Appraisers',o.join(', ')]])+result.html+'<p>'+result.interpret+'</p>'
 }
 if(i===4){
 const a=lines().map(nums).sort((a,b)=>a[0]-b[0])
 check(Number.isFinite(value('threshold'))&&a.every(v=>v.length===3),'Check limit and three columns.')
 const q=analytic(a,value('threshold'),index('limit'),index('test'))
 return cards([['Bias',f(q.bias)],['0.5–99.5% span',f(q.span)],['Adjusted span',f(q.repeat)],['R²',pct(q.r2)],['|t|',f(q.t)],['df',q.df],['Bias p',f(q.p)]])+plot('Normal probability scores by ordered reference',[q.z,q.x.map(q.fit)],q.x,['Adjusted score','Regression'],[0])+'<p>Normal scores regressed on the master values. The 50% crossing estimates the switching point. Adjusted span uses the 1.08 divisor. Check sensitivity before accepting the gauge.</p>'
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
 return cards([['Sample size',plan.n],['P(accept) · AQL',pct(plan.accept(a))],['P(accept) · RQL',pct(plan.accept(b))],['Decision',accept?'Accept':'Reject']])+'<p>'+rule+'</p>'+(plan.accept(a)<1-value('alpha')/100-1e-8||plan.accept(b)>value('beta')/100+1e-8?'<p class="call warn">Achieved risk exceeds the requested limit. Review the plan before using the lot decision.</p>':'')+plot('Operating characteristic · probability vs quality %',[output.slice(1).map(r=>r[1])],points.map(v=>f(v*100,2)))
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
