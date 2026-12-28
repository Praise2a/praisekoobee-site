import {workshop,lessonsPlus,figure} from './workshop.js?v=qa20261228'
import {capability,capabilityPlot} from './capability.js?v=laney21'
import {fmt} from './methods.js?v=laney21'
import {esc} from './plot.js?v=steps23'
const sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>sum(a)/a.length
const table=(headers,rows)=>'<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+(typeof v==='number'?fmt(v):esc(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const title=['Pipe mill DMAIC','Pump bearing survival','Wall thickness capability','Dispatch forecast']
const color='#125c94'
const prompts=['Expected incoming inspection volume','Service horizon (hours)','Scenario mean shift (mm)','Reserve above forecast (t)']
const initial=[1000,500,0,0]
export function compareForecast(values){
 const train=values.slice(0,52),test=values.slice(52,60),index=train.map((_,i)=>i+1)
 const avg=mean(train),center=mean(index),slope=sum(index.map((t,i)=>(t-center)*(train[i]-avg)))/sum(index.map(t=>(t-center)**2))
 const trend=t=>avg+slope*(t-center)
 const season=[0,1,2,3].map(k=>mean(train.map((v,i)=>v-trend(i+1)).filter((_,i)=>i%4===k)))
 const models=['Seasonal naive','Linear trend','Trend + seasonal effects']
 const rows=test.map((v,i)=>[53+i,v,train[48+i%4],trend(53+i),trend(53+i)+season[i%4]])
 const summary=models.map((model,i)=>{
  const e=rows.map(r=>r[1]-r[2+i])
  return [model,mean(e.map(Math.abs)),Math.sqrt(mean(e.map(v=>v*v))),mean(e)]
 })
 return {summary,rows}
}
export function capstone(i,host,download,operations,control){
 if(i<0||i>3)return
 const el=document.createElement('section')
 el.className='capstone'
 host.after(el)
 el.innerHTML='<h3>Project analysis</h3><p>Use the original synthetic '+(i===2?'control':'operations')+' worksheet as a fixed benchmark. Edits to the browser lab do not change this exercise.</p><label>'+prompts[i]+'<input type="number" step="any" value="'+initial[i]+'"></label><div class="out" aria-live="polite"></div><button>Save project results</button><button>Save graph</button>'
 const input=el.querySelector('input'),out=el.querySelector('.out'),buttons=el.querySelectorAll('button')
 const [headers,...rows]=operations
 const run=key=>{const a=lessonsPlus.find(m=>m.key===key);return workshop(a,rows,headers,a.cols)}
 let csv=[],svg=''
 function calculate(){
  const v=input.valueAsNumber
  if(!Number.isFinite(v)||i!==2&&v<0||i===0&&!Number.isSafeInteger(v)||i===2&&Math.abs(v)>.2){
   out.textContent=i===2?'Use a mean shift between −0.2 and +0.2 mm.':'Use a nonnegative value and whole units for inspection volume.'
   buttons.forEach(b=>b.disabled=true);return
  }
  buttons.forEach(b=>b.disabled=false)
  let note='',graph
  if(i===0){
   const holds=rows.filter(r=>r[6]==='Hold'),line=['East','West'].map(l=>{
    const t=rows.filter(r=>r[5]===l),h=t.filter(r=>r[6]==='Hold')
    return [l,t.length,h.length,100*h.length/t.length]
   })
   const all=['Overall',rows.length,holds.length,100*holds.length/rows.length]
   csv=[['Line','Inspected','Holds','Hold %'],...line,all]
   const categories=[...new Set(holds.map(r=>r[8]))].map(l=>[l,holds.filter(r=>r[8]===l).length]).sort((a,b)=>b[1]-a[1])
   const counts=categories.map(c=>c[1])
   graph={chart:{kind:'bar',y:counts,x:counts.map((_,i)=>i+1),labels:categories.map(c=>c[0]),xlabel:'Indication among held tubes',ylabel:'Held tubes',cumulative:counts.map((_,i)=>100*sum(counts.slice(0,i+1))/holds.length)}}
   const fisher=run('fisher').tables.at(-1)[2][0][2]
   note='Expected holds at unchanged mix = '+fmt(v*holds.length/rows.length)+' of '+v+'. Fisher two-sided p = '+fmt(fisher)+'. The Pareto chart uses held tubes only. Verify contributing causes before assigning changes.'
  }else if(i===1){
   graph=run('weib')
   const life=graph.tables[2][2],empirical=life.filter(r=>r[0]<=v).at(-1),[shape,scale,b10]=graph.tables[1][2][0]
   const surv=Math.exp(-((v/scale)**shape))
   const atRisk=rows.filter(r=>+r[14]>=v).length
   csv=[['Hours','At risk just before','Kaplan–Meier S(t)','Weibull S(t)','B10 (h)'],[v,atRisk,atRisk?(empirical?.[4]??1):'Beyond follow-up',surv,b10]]
   note='At '+fmt(v)+' hours, '+atRisk+' bearings remain at risk. The lab uses Bearing_hours and Failed from Pipe-Operations.csv. The linked Minitab winding study is a separate transfer exercise. '+(atRisk<10?'Few or no bearings remain under observation. Model extrapolation is sensitive to the distribution.':'Compare survival estimates and record the uncertainty before changing service intervals.')
  }else if(i===2){
   const baseline=control.slice(1),shifted=baseline.map(([id,t])=>[id,String(+(Number(t)+v).toFixed(8))])
   const fit=r=>capability(r,1,1,4.95,5,5.05),a=fit(baseline),b=fit(shifted)
   const summary=(name,t)=>[name,t.all.m,t.within.pk,t.overall.pk,100*sum(t.observed)]
   csv=[['Condition','Mean','Cpk','Ppk','Outside %'],summary('Recorded',a),summary('Shifted',b)]
   note='The scenario shifts each reading equally, keeping dispersion fixed. It is not a verified improvement. '+b.note
   svg=capabilityPlot(b,'Scenario · wall thickness',color,'Wall_mm')
  }else{
   const {summary,rows:holdout}=compareForecast(rows.map(r=>+r[9]))
   const best=summary.map(r=>r[1]).indexOf(Math.min(...summary.map(r=>r[1])))
   csv=[['Model','MAE (t)','RMSE (t)','Mean error (t)'],...summary]
   const plan=holdout.map(r=>r[2+best]+v),short=sum(plan.map((t,j)=>Math.max(0,holdout[j][1]-t)))
   graph={chart:{x:holdout.map(r=>r[0]),y:holdout.map(r=>r[1]),kind:'line',other:plan,primary:'Actual',otherName:'Planned',xlabel:'Holdout period',ylabel:'Dispatch (t)'}}
   note=summary[best][0]+' had the lowest mean absolute error. At a reserve of '+fmt(v)+' t per period the total shortfall is '+fmt(short)+' t. The eight holdout values were excluded from fitting. Validate the selected policy on a new period.'
  }
  if(graph)svg=figure(graph,title[i],color)
  out.innerHTML=table(csv[0],csv.slice(1))+svg+'<p class="note">'+esc(note)+'</p>'
  csv.push([], [prompts[i],v],[note])
 }
 input.oninput=calculate
 buttons[0].onclick=()=>download('project-results.csv',Papa.unparse(csv,{escapeFormulae:true}),'text/csv')
 buttons[1].onclick=()=>download('project-chart.svg',svg,'image/svg+xml')
 calculate()
}
