import {residualPanel} from './charts.js'
import {runChart} from './report-plots.js'
import {cases} from './mill-cases.js'
import {preset} from './mill-study.js?v=labqa1'
import {runner} from './mill-runner.js?v=labqa1'
import {compile,splitFit,fitPlan,fraction,pbSizes,letter,order} from './builder-core.js?v=labqa1'
import {seq} from './stats.js'
import {esc,fmt,saveFile} from './ui.js'
const types={dsd:'Definitive screening',pb:'Plackett–Burman',regular:'2-level factorial · default generators',custom:'2-level factorial · specify generators',split:'2-level split-plot',general:'General full factorial',ccd:'Central composite',bb:'Box–Behnken',tag:'Taguchi · static'}
const options=(pairs,value)=>pairs.map(([v,t])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+esc(t)+'</option>').join('')
const range=(a,b)=>seq(b-a+1,i=>i+a)
const list=(id,label,items,value)=>'<label>'+label+'<select id="db-'+id+'">'+options(items.map(v=>Array.isArray(v)?v:[v,v]),value)+'</select></label>'
const input=(id,label,v,type='text')=>'<label>'+label+'<input type="'+type+'" id="db-'+id+'" value="'+esc(v)+'"></label>'
const table=(head,rows)=>'<div class="ax-table"><table><thead><tr>'+head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const check=(id,label,on=false)=>'<label class="db-check"><input type="checkbox" id="db-'+id+'" '+(on?'checked':'')+'>'+label+'</label>'
const arrays={2:[4,8,12,16,32],3:[9,27],4:[16],5:[25]}
const tagMax={2:31,3:13,4:5,5:6}
let dialog
export function openBuilder(animate){
 if(dialog)return dialog.showModal()
 dialog=document.createElement('dialog')
 dialog.className='ax db'
 dialog.setAttribute('aria-label','Create design')
 document.body.append(dialog)
 const el=id=>dialog.querySelector('#db-'+id),val=id=>el(id)?.value??'',num=id=>Number(val(id))
 dialog.innerHTML='<header><div><small>DOE LAB / WORKSHEET</small><h2>Create design</h2></div><button id="db-close">Close</button></header>'+
 '<p>Plan a separate experiment here. Your mill mission stays in place. Export the worksheet before leaving this page.</p>'+
 '<section><h3>Mill experiments</h3><p>Simulated adaptations of Minitab examples. Load a preset or build your own worksheet below.</p><div class="ax-row">'+list('case','Worked experiment',cases.map((c,i)=>[i+1,(i+1)+' · '+c.title]))+input('trialSeed','Simulation seed',2026,'number')+'<button class="ax-primary" id="db-load">Load experiment</button><button id="db-new">Custom design</button><a id="db-ref" target="_blank" rel="noopener">Minitab example ↗</a></div></section>'+
 '<section id="db-setup"><h3>1 · Choose a design</h3><div class="ax-row">'+list('type','Design family',Object.entries(types))+'<div id="db-level"></div><div id="db-count"></div><div id="db-hardBox"></div></div>'+
 '<details><summary>Display available designs</summary><div id="db-catalog"></div></details><div id="db-config"></div>'+
 '<h3>2 · Set factor levels</h3><div id="db-factors"></div><h3>3 · Plan the run order</h3><div class="ax-row">'+input('seed','Randomization seed',2026,'number')+check('random','Randomize runs',true)+'</div>'+
 '<div class="ax-row"><button class="ax-primary" id="db-build">Create worksheet</button><strong id="db-size"></strong></div><p id="db-error" role="alert"></p></section><div id="db-result"></div>'
 const reference=()=>el('ref').href=cases[num('case')-1].url
 el('case').onchange=reference
 reference()
 el('load').onclick=()=>{
  if(!val('trialSeed')||!Number.isInteger(num('trialSeed')))return alert('Enter an integer seed.')
  const study=preset(cases[num('case')-1],num('trialSeed'))
  estimate()
  el('setup').style.display='none'
  el('result').innerHTML='<div id="db-mill"></div>'
  runner(dialog,animate,study.plan,study.o,table)
 }
 el('new').onclick=()=>{el('setup').style.display='';estimate()}
 el('close').onclick=()=>dialog.close()
 let type,k,page,plan,o,pairs,lastResponses=''
 const coded=()=>!['general','tag'].includes(type)
 function family(){
  type=val('type')
  el('level').innerHTML=type==='tag'?list('q','Levels',[2,3,4,5]):''
  if(el('q'))el('q').onchange=count
  count()
 }
 function count(){
  const max=({dsd:48,pb:47,split:7,ccd:6,bb:5,tag:tagMax[num('q')]})[type]||15
  el('count').innerHTML=list('k','Number of factors',range(type==='bb'?3:2,max),type==='custom'?4:type==='dsd'?6:3)
  el('k').onchange=dimensions
  dimensions()
 }
 function dimensions(){
  k=num('k')
  el('hardBox').innerHTML=type==='split'?list('hard','Hard to change · first factors',range(1,Math.min(3,k-1))):''
  if(el('hard'))el('hard').onchange=configure
  configure()
  el('factors').innerHTML='<div class="ax-table"><table><thead><tr><th>ID</th><th>Factor name</th>'+(coded()?'<th>Low (−1)</th><th>High (+1)</th>':'<th>Levels · comma separated</th>')+'</tr></thead><tbody>'+seq(k,i=>{
   const a=letter(i)
   return '<tr><td>'+a+'</td><td>'+input('name'+i,'',a)+'</td>'+(coded()?'<td>'+input('lo'+i,'',-1,'number')+'</td><td>'+input('hi'+i,'',1,'number')+'</td>':'<td>'+input('values'+i,'',range(1,num('q')||2).join(', '))+'</td>')+'</tr>'
  }).join('')+'</tbody></table></div>'
  el('factors').querySelectorAll('input').forEach(x=>x.setAttribute('aria-label',x.id.slice(3)))
  estimate()
 }
 function configure(){
  const h=num('hard'),e=k-h,q=num('q')
  const min=Math.min(e,Math.ceil(Math.log2(e+1)))
  const regular=['regular','custom','split'].includes(type)
  pairs=regular?range(min,Math.min(e,7)).concat(e>7?[e]:[]).map(p=>{
   const f=fraction(e,p)
   return [p,2**p+' '+(h?'subplots':'runs')+' · '+(f.resolution==='Full'?'Full':'Resolution '+f.resolution),f.generators]
  }):type==='pb'?pbSizes.filter(n=>n>k).map(n=>[n,n+' runs']):type==='tag'?arrays[q].filter(n=>k<=(n-1)/(q-1)).map(n=>[n,'L'+n]):[]
  el('catalog').innerHTML=type==='dsd'?table(['Factors','Continuous runs'],range(2,48).map(i=>[i,2*order(i)+1]))+'<p>Continuous screening only. For 21–22, 33–34 and 45–46 factors the next supported orthogonal order adds four runs compared with the supplied catalog.</p>':
   regular?table([h?'Whole plots':'Factors',h?'Subplots per whole plot':'Base design','Fraction','Default generators'],pairs.map(([p,title,g])=>[h?2**h:k,title,p===e?'Full':'1/'+2**(e-p),g||'—']))+
   '<p>Resolution is calculated from the generated columns. Defaults use a greedy search and may differ from Minitab. Split-plot fractions apply within each whole plot, with the same fraction throughout.</p>':
   type==='pb'?table(['Runs','Factors'],pbSizes.map(n=>[n,'2–'+(n-1)])):type==='tag'?table(['Array','Levels','Maximum factors'],Object.entries(arrays).flatMap(([q,ns])=>ns.map(n=>['L'+n,q,(n-1)/(q-1)]))):'<p>'+(type==='general'?'Each combination of the listed levels is run once per replicate.':'Central composite supports 2–6 factors. Pairwise Box–Behnken supports 3–5.')+'</p>'
  if(h)el('catalog').innerHTML+='<p>Full whole-plot allocation. Easy-factor contrasts repeat in each whole plot. The whole-plot effects cannot be tested using subplot error.</p>'+table(['Hard','Easy','Whole plots per replicate','Subplots per whole plot','Resolution'],range(1,Math.min(3,k-1)).flatMap(a=>{
   const b=k-a
   return range(Math.ceil(Math.log2(b+1)),b).map(p=>[a,b,2**a,2**p,fraction(b,p).resolution])
  }))
  el('config').innerHTML='<div class="ax-row">'+(pairs.length?list('p',type==='custom'?'Base design · default resolution':'Available designs',pairs,type==='regular'?k:undefined):'')+
   list('reps',h?'Whole-plot replicates':'Replicates',range(1,10),h?2:1)+
   (h?list('sub','Subplot replicates',range(1,10)):'')+
   (['regular','custom','pb','ccd','bb'].includes(type)?list('centers',type==='pb'?'Centers per replicate':'Centers per block',range(0,20),['ccd','bb'].includes(type)?3:0):'')+
   (type==='ccd'?list('alpha','Axial distance',[[0,'Rotatable'],[1,'Face centered']]):'')+
   check('block','Block on replicates')+'</div>'+
   (type==='custom'?input('gen','Factor generators · in order, e.g. D=ABC',''):'')+
   (regular&&!h?input('blocks','Optional block generators · e.g. ABC, ABD','')+'<p>Use base factor letters. Each independent generator doubles the block count. Center points are added once per block.</p>':'')+
   (h?'<p>Whole plots run in contiguous groups. Randomization shuffles whole plots within blocks and then subplots inside each group.</p>':'')
  if(el('gen')){
   const fill=()=>el('gen').value=pairs.find(a=>a[0]===num('p'))[2]
   el('p').onchange=()=>{fill();estimate()}
   fill()
  }
  estimate()
 }
 function estimate(){
  if(val('y').trim())lastResponses=val('y')
  el('result').innerHTML=''
  el('error').textContent=''
  if(!el('reps'))return
  const r=num('reps'),h=num('hard'),p=num('p')
  const b=(el('block').checked?r:1)*2**(val('blocks').trim().split(/[\s,;]+/).filter(Boolean).length)
  const base=({pb:p,dsd:2*order(k)+1,tag:p,ccd:2**k+2*k,bb:2*k*(k-1),split:2**(p+h)*num('sub'),general:seq(k,i=>val('values'+i).split(',').length).reduce((a,v)=>a*v,1)})[type]||2**p
  el('size').textContent=(r*base+num('centers')*(type==='pb'?r:b))+' planned runs · '+b+' blocks'
 }
 el('setup').oninput=estimate
 el('type').onchange=family
 function build(){
  if(val('y').trim())lastResponses=val('y')
  const names=seq(k,i=>val('name'+i).trim())
  if(names.some(v=>!v)||new Set(names).size<k)throw Error('Give each factor a distinct name.')
  const levels=seq(k,i=>{
   if(coded()){
    const a=num('lo'+i),b=num('hi'+i)
    if(!val('lo'+i)||!val('hi'+i)||!(a<b))throw Error('Enter increasing numeric levels for '+names[i]+'.')
    return [a,b]
   }
   const a=val('values'+i).split(',').map(v=>v.trim())
   if(a.some(v=>!v)||new Set(a).size!==a.length||a.length<2||type==='tag'&&a.length!==num('q'))throw Error('Check distinct levels for '+names[i]+'.')
   return a
  })
  if(!val('seed')||!Number.isInteger(num('seed')))throw Error('Enter an integer seed.')
  o={type,k,names,levels,random:el('random').checked,block:el('block').checked,gen:val('gen'),blocks:val('blocks')}
  for(const key of ['seed','hard','centers','p','reps','sub','alpha','q'])o[key]=num(key)
  plan=compile(o)
  const head=['Run','Standard','Block','Replicate','Whole plot',...names,'Response']
  let responses=[]
  const row=(r,j)=>[j+1,r.std,r.block,r.rep||'Center',r.wp||'',...r.x.map((x,i)=>{
   const [a,b]=levels[i]
   return coded()?Number((a+(x+1)*(b-a)/2).toPrecision(12)):levels[i][x]
  }),responses[j]??'']
  const runs=plan.runs
  page=0
  el('result').innerHTML='<div id="db-mill"></div><section><header><h3>'+types[type]+' · '+runs.length+' runs</h3><button id="db-export" class="ax-primary">Export CSV</button></header><p>'+esc(plan.notes.join(' '))+'</p><div id="db-sheet"></div><div class="ax-row"><button id="db-back">Previous</button><span id="db-page"></span><button id="db-next">Next</button></div></section>'+
  '<section><h3>4 · Analyze measurements</h3><p>Paste one continuous response per run, in run order. Fit uses coded units, fixed block effects and the first category as reference. For Taguchi this fits the measured response only. Use missions 5A and 5B for signal-to-noise analysis.</p>'+
  list('model','Terms',[['main','Main effects'],...(coded()&&type!=='split'?[['pairs','Main effects + two-factor interactions']]:[]),...(['ccd','bb','dsd'].includes(type)?[['quadratic','Full quadratic']]:[])],['ccd','bb'].includes(type)?'quadratic':'main')+
  '<label>Response<textarea id="db-y" rows="4"></textarea></label><button id="db-fit" class="ax-primary">Analyze</button><div id="db-analysis" role="status"></div></section>'
  runner(dialog,animate,plan,o,table,y=>{
   el('y').value=y.join('\n')
   el('y').oninput()
  })
  function show(){
   responses=val('y').trim().split(/[\s,;]+/).map(v=>v&&Number.isFinite(+v)?+v:v)
   const start=page*50
   el('sheet').innerHTML=table(head,runs.slice(start,start+50).map((r,j)=>row(r,start+j)))
   el('page').textContent=(start+1)+'–'+Math.min(start+50,runs.length)+' of '+runs.length
   el('back').disabled=!page;el('next').disabled=start+50>=runs.length
  }
  show()
  el('back').onclick=()=>{page--;show()}
  el('next').onclick=()=>{page++;show()}
  el('export').onclick=()=>saveFile('DOE-'+type,[head,...runs.map(row)].map(r=>r.map(v=>typeof v==='string'&&/^[=+@-]/.test(v)?"'"+v:v)))
  if(el('fit')){
   if(lastResponses){
    const restore=document.createElement('button')
    restore.textContent='Restore previous responses · verify run order'
    restore.onclick=()=>{el('y').value=lastResponses;el('analysis').innerHTML='';restore.remove();el('y').dispatchEvent(new Event('input'))}
    el('y').after(restore)
   }
   let refresh
   const fitButton=el('fit')
   el('y').oninput=el('model').onchange=e=>{
    clearTimeout(refresh)
    el('analysis').innerHTML=''
    show()
    if(!e)return
    if(e.target===el('y'))el('report').replaceChildren()
    if(!val('y').trim())return
    el('analysis').textContent='Updating model…'
    refresh=setTimeout(()=>{if(fitButton.isConnected)fitButton.click()},300)
   }
   fitButton.onclick=()=>{
    clearTimeout(refresh)
    try{
     const raw=val('y').trim()
     if(!raw||/[,;]\s*[,;]|^[,;]|[,;]$|\n[ \t]*\n/.test(raw))throw Error('Remove missing entries and verify run order.')
     const y=raw.split(/[\s,;]+/).map(Number)
     if(type==='split'){
      const fit=splitFit(plan,o,y)
      el('analysis').innerHTML='<p>Balanced main effects only. Whole-plot means estimate the hard factors. Centered subplot contrasts estimate the easy factors. Inference is unavailable in a stratum with zero error degrees of freedom or no estimable residual variation.</p>'+table(['Term','Error stratum','Error df','Coefficient','SE','t','p'],fit.terms.map(t=>[t.name,t.stratum,t.df,...[t.b,t.se,t.t,t.p].map(v=>fmt(v,6))]))
      if(y.length<=500)el('analysis').insertAdjacentHTML('afterbegin','<div class="doe-report">'+runChart(y,'Response')+'</div>')
      return
     }
     const fit=fitPlan(plan,o,y,val('model'))
     el('analysis').innerHTML='<p>Error df '+fit.df+' · Residual SS '+fmt(fit.sse,6)+'. '+(!fit.df?'Saturated model. Replicate to estimate error.':fit.sse===0?'No estimable residual variation. Coefficients are available, but standard errors, t tests and p-values are withheld.':'Inspect large residuals in run order. A small p-value assumes independent errors and an adequate model.')+'</p>'+table(['Term','Coefficient','SE','t','p'],fit.terms.map(t=>[t.name,...[t.b,t.se,t.t,t.p].map(v=>fmt(v,6))]))+table(['Run','Observed','Fitted','Residual'],y.slice(0,500).map((v,i)=>[i+1,v,fmt(v-fit.residuals[i]),fmt(fit.residuals[i])]))+(y.length>500?'First 500 residuals shown.':'')
     if(y.length<=500)el('analysis').insertAdjacentHTML('afterbegin','<div class="doe-report">'+runChart(y,'Response')+residualPanel({y,fit,df:fit.df,blocks:runs.map(r=>r.block)})+'</div>')
    }catch(err){el('analysis').textContent=err.message}
   }
  }
  el('result').scrollIntoView({block:'start'})
 }
 el('build').onclick=()=>{try{el('error').textContent='';build()}catch(err){el('error').textContent=err.message}}
 family()
 dialog.showModal()
}
