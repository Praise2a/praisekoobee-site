import {runChart} from './report-plots.js'
import {residualPanel} from './charts.js'
import {quad,physical,simulator,millFit} from './mill-study.js?v=labqa1'
import {esc,fmt,saveFile,cameras} from './ui.js'
import {avg} from './stats.js'
import {map,trace} from './maps.js'

function plot(y,label){
 if(y.length<=500)return '<div class="doe-report">'+runChart(y,label)+'</div>'
 const lo=Math.min(...y),hi=Math.max(...y)
 const step=Math.ceil(y.length/600)
 const line=y.map((v,i)=>i%step?'':(65+520*i/(y.length-1))+','+(114-96*(v-lo)/(hi-lo||1))).join(' ')
 return '<h3>'+label+' · run order'+(step>1?' (every '+step+' runs)':'')+'</h3><svg viewBox="0 0 600 140" role="img" aria-label="'+label+'" style="width:100%;max-width:750px;font:12px sans-serif"><path d="M65 12V118H585" fill="none" stroke="#95acbf"/><text x="3" y="20">'+fmt(hi)+'</text><text x="3" y="114">'+fmt(lo)+'</text><text x="65" y="135">1</text><text x="585" text-anchor="end" y="135">'+y.length+'</text><polyline fill="none" stroke="#087b8a" stroke-width="2" points="'+line+'"/></svg>'
}
function confirmation(o,runs,y,sim,table){
 const x=[],means=[]
 o.levels.forEach((levels,i)=>{
  const scores=levels.map((_,j)=>avg(y.filter((v,k)=>runs[k].x[i]===j)))
  means.push(Math.max(...scores))
  x.push(scores.indexOf(means[i]))
 })
 const predicted=avg(y)+means.reduce((s,v)=>s+v-avg(y),0)
 return '<h3>Highest additive S/N · fresh confirmation</h3>'+table([...o.names,'Predicted dB','Confirmed dB'],[[...physical(o,{x}),fmt(predicted),fmt(sim.measure({x}).y)]])
}
export function runner(panel,animate,plan,o,table,fill){
 const root=panel.querySelector('#db-mill'),{runs}=plan
 const head=['Run','Standard','Block','Whole plot',...o.names]
 const settings=(r,i)=>[i+1,r.std,r.block,r.wp||'',...physical(o,r)]
 const {station,unit}=simulator(o)
 root.innerHTML='<section><h3>'+esc(o.title||'Virtual mill')+' · '+runs.length+' runs</h3><p>'+cameras[station]+' · '+unit+' · Seed '+o.seed+'. Simulated using coded settings and noise. Repeat with the same seed to reproduce results.</p><div class="ax-row"><button class="ax-primary" id="db-run">Run mill</button><label>Playback<select id="db-speed"><option value="170">Fast</option><option value="700">Watch each run</option><option value="0">Instant</option></select></label></div><div id="db-report" aria-live="polite"></div></section>'+
 (fill?'':'<section><h3>Planned settings</h3><p>'+esc(plan.notes.join(' '))+'</p>'+table(head,runs.map(settings))+'</section>')
 const report=root.querySelector('#db-report')
 root.querySelector('#db-run').onclick=async()=>{
  if(fill&&panel.querySelector('#db-y').value.trim()&&!confirm('Replace the worksheet responses with simulated measurements?'))return
  const delay=+root.querySelector('select').value,sim=simulator(o),data=[]
  const status=document.createElement('div')
  status.className='ax-status'
  status.style.pointerEvents='auto'
  status.innerHTML='<span></span> <button>Cancel run</button>'
  let stopped=false
  status.querySelector('button').onclick=()=>stopped=true
  panel.oncancel=e=>{e.preventDefault();stopped=true}
  if(delay){
   panel.append(status)
   document.body.classList.add('ax-trial')
   panel.classList.add('ax-running')
  }
  try{
   const stride=delay===700?1:Math.ceil(runs.length/40)
   for(const [i,r] of runs.entries()){
    if(stopped)return
    const d=sim.measure(r)
    data.push(d)
    if(delay&&(i%stride===0||i===runs.length-1)){
     animate(station,d.values,i===0,fmt(d.y)+' '+unit)
     status.firstChild.textContent=cameras[station]+' · Run '+(i+1)+' / '+runs.length+' · '+unit+' '+fmt(d.y)
     await new Promise(resolve=>setTimeout(resolve,delay))
    }
   }
   if(stopped)return
   const y=data.map(d=>d.y),low=['binary','spread'].includes(sim.mode)
   const best=y.indexOf(low?Math.min(...y):Math.max(...y))
   fill?.(y)
   const rows=runs.map((r,i)=>[...settings(r,i),y[i],...data[i].raw])
   const columns=[...head,unit,...sim.extra]
   report.innerHTML='<h3>Simulated results · '+unit+'</h3><p>Mean '+fmt(avg(y))+' · Range '+fmt(Math.min(...y))+' to '+fmt(Math.max(...y))+' · '+(low?'Lowest':'Highest')+' observed at run '+(best+1)+'</p>'+table(head,[settings(runs[best],best)])+'<button id="db-data">Download all measurements (CSV)</button>'+plot(y,unit)+'<div class="fit"></div><details><summary>Run measurements'+(y.length>100?' · first 100':'')+'</summary>'+table(columns,rows.slice(0,100).map(row=>row.map(v=>typeof v==='number'?fmt(v,6):v)))+'</details>'
   report.querySelector('#db-data').onclick=()=>saveFile('Mill-'+(o.id||o.type)+'-'+o.seed,[columns,...rows].map(row=>row.map(v=>typeof v==='string'&&/^\s*[=+@-]/.test(v)?"'"+v:v)))
   const box=report.querySelector('.fit')
   const model=['bb','ccd'].includes(o.type)?'quadratic':o.id===186||sim.mode==='spread'?'pairs':'main'
   const f=millFit(plan,o,y,model)
   const binary=sim.mode==='binary',mix=sim.mode==='mix'
   box.innerHTML='<h3>'+(binary?'Logistic regression · log odds':mix?'Mixture model':o.type==='split'?'Split-plot main effects':({main:'Main effects',pairs:'Main effects and interactions',quadratic:'Quadratic model'})[model])+'</h3><p>'+(o.type==='split'?'Whole-plot df '+f.wholeDf+' · Subplot df '+f.subDf:'Error df '+f.df+' · '+(binary?'Deviance '+fmt(f.deviance):'Residual SS '+fmt(f.sse,6)))+'. Estimates use '+(mix?'blend fractions':'coded factors')+(binary?'. Grouped binomial inference uses binomial information; check the counts and separation.':'. Zero error degrees of freedom or no estimable residual variation means statistical inference is unavailable.')+'</p>'+
   table(['Term','Estimate','SE',binary?'Wald z':'t','p','Stratum'],f.terms.map(t=>[t.name,fmt(t.b,6),fmt(t.se,6),fmt(t.t),t.p!=null&&t.p<.0001?'<0.0001':fmt(t.p,5),t.stratum||'']))+
   (f.residuals&&!binary&&y.length<=500?'<h3>Residual plots</h3><div class="doe-report">'+residualPanel({y,fit:f,df:f.df,blocks:runs.map(r=>r.block)})+'</div>':f.residuals?plot(f.residuals,binary?'Deviance residuals':'Residuals'):'')
   if(o.type==='tag')box.insertAdjacentHTML('beforeend',confirmation(o,runs,y,sim,table))
   if(o.id&&model==='quadratic'){
    const predict=x=>{
     const z=quad(x)
     z.splice(1,0,...Array(plan.blocks-1).fill(0))
     const eta=z.reduce((s,v,i)=>s+v*f.terms[i].b,0)
     return binary?100/(1+Math.exp(-eta)):eta
    }
    box.insertAdjacentHTML('beforeend','<h3>Predicted response · '+unit+(plan.blocks>1?' · block 1':'')+'</h3><div class="surface"></div>')
    map(box.querySelector('.surface'),{names:o.names,points:runs.map(r=>r.x),predict,continuous:true,label:unit,
     physical:(i,v)=>fmt(physical(o,{x:o.names.map((_,j)=>j===i?v:0)})[i]),
     allowed:x=>o.type!=='bb'||x.reduce((s,v)=>s+Math.abs(v),0)<=2.00001})
   }
   if(mix){
    const predict=x=>f.predict(x).mean
    box.insertAdjacentHTML('beforeend','<div class="blend"></div><div class="trace"></div>')
    map(box.querySelector('.blend'),{names:o.names,points:runs.map(r=>r.x),predict,mix:true,label:unit})
    trace(box.querySelector('.trace'),predict,o.names,unit)
   }
  }catch(e){
   const p=document.createElement('p')
   p.textContent='Analysis unavailable. '+e.message
   report.append(p)
  }finally{
   panel.oncancel=null
   status.remove()
   panel.classList.remove('ax-running')
   document.body.classList.remove('ax-trial')
   if(delay)animate(null)
  }
 }
}
