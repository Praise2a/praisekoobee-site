import {sequence} from './sequence56.js'
import {diagnostics,uncoded,optimize} from './doeOutput.js?v=constraints50'
// Fixed teaching designs. Run order is randomized within the design restrictions.
const ids=n=>Array.from({length:n},(_,i)=>i)
const sum=v=>v.reduce((a,b)=>a+b,0)
const avg=v=>sum(v)/v.length
const dot=(a,b)=>sum(a.map((v,i)=>v*b[i]))
const round=x=>Number(x.toFixed(5))
const product=(...levels)=>levels.reduce((a,b)=>a.flatMap(row=>b.map(x=>[...row,x])),[[]])
const L=[-1,1],T=[-1,0,1],corners=product(L,L,L)
const center=n=>ids(n).map(()=>[0,0,0])
const fraction=corners.map(([a,b,c])=>[a,b,c,a*b*c])
const defaults={
 70:'full',71:'half',72:'half',73:'block',74:'full',75:'center',76:'split',77:'pb',78:'screen',79:'general',80:'full',81:'fold',82:'full',83:'full',84:'ccd',85:'box',86:'ccd',87:'ccd',88:'lattice',89:'centroid',90:'vertices',91:'centroid',92:'l9',93:'l9',94:'l9',51:'ccd',34:'full'
}
const designs={
 full:['Two-level full factorial','Three factors at two levels. The model includes pairwise interactions.'],
 half:['Half fraction · resolution IV','D = ABC. The defining relation I = ABCD confounds AB with CD, AC with BD and AD with BC. Only main effects are fitted.'],
 block:['Blocked factorial','Block on ABC. The block contrast is confounded with the three-way interaction. Each block contains four runs per replicate.'],
 center:['Factorial with center points','Three added centers per replicate estimate overall curvature. A single curvature term distinguishes the center from the corners.'],
 split:['Split plot','A is hard to change. Run each whole plot together and randomize the B and C combinations inside it. Replicate independently to estimate separate whole-plot and subplot error terms.'],
 pb:['Plackett–Burman · 8 runs','Seven orthogonal two-level columns from an order-eight Hadamard matrix. The main effects model is saturated with one replicate. Two-factor interactions can be confounded with main effects.'],
 screen:['Definitive screening · 4 factors','A four-column conference matrix, its negative and a center produce nine runs. Main effects are orthogonal to quadratic and two-factor effects. The lab fits main effects only.'],
 general:['General full factorial','A is a three-level quantitative setting. B and C are two-level factors. The fitted model uses a quadratic term for A and pairwise interactions.'],
 fold:['Resolution III with foldover','Begin with C = AB. Reversing all signs adds the complementary fraction. Compare the two stages before pooling responses.'],
 ccd:['Central composite','Eight corners, six axial runs at ±1.682 and five centers. Quadratic fit in coded units. Check safe operating bounds before any physical trial.'],
 box:['Box–Behnken','Twelve edge midpoints and three centers. The search stays inside the design hull.'],
 lattice:['Simplex lattice · degree 2','Three pure components and three equal binary blends. The quadratic mixture model has no intercept.'],
 centroid:['Simplex centroid','The six lattice points plus the equal ternary blend. The special cubic term is omitted.'],
 vertices:['Constrained extreme vertices','A + B + C = 1, with each fraction between 0.1 and 0.7. The six vertices are permutations of (0.1, 0.2, 0.7). An additional centroid makes the quadratic model estimable.'],
 l9:['Taguchi L9','Four three-level factors with three noise observations per run. Compare smaller-is-better S/N and average loss. Interactions are not estimated.']
}
export function generate(type,reps,seed){
 let matrix
 switch(type){
  case 'half':matrix=fraction;break
  case 'center':matrix=corners.concat(center(3));break
  case 'pb':matrix=corners.map(([a,b,c])=>[a,b,c,a*b,a*c,b*c,a*b*c]);break
  case 'screen':{
   const q=[[0,1,1,1],[1,0,1,-1],[1,-1,0,1],[1,1,-1,0]]
   matrix=q.concat(q.map(r=>r.map(v=>-v)),[[0,0,0,0]]);break
  }
  case 'general':matrix=product(T,L,L);break
  case 'fold':{
   const base=product(L,L).map(([a,b])=>[a,b,a*b])
   matrix=base.concat(base.map(r=>r.map(v=>-v)));break
  }
  case 'ccd':matrix=corners.concat(ids(3).flatMap(j=>L.map(v=>ids(3).map(i=>i===j?v*Math.pow(8,.25):0))),center(5));break
  case 'box':matrix=product(T,T,T).filter(r=>dot(r,r)===2).concat(center(3));break
  case 'lattice':case 'centroid':matrix=product([0,.5,1],[0,.5,1],[0,.5,1]).filter(r=>sum(r)===1);if(type==='centroid')matrix.push([1/3,1/3,1/3]);break
  case 'vertices':matrix=product([.1,.2,.7],[.1,.2,.7],[.1,.2,.7]).filter(r=>new Set(r).size===3);matrix.push([1/3,1/3,1/3]);break
  case 'l9':matrix=product([0,1,2],[0,1,2]).map(([a,b])=>[a,b,(a+b)%3,(a+2*b)%3].map(v=>v-1));break
  default:matrix=corners
 }
 let state=seed>>>0
 const rng=()=>((state=(1664525*state+1013904223)>>>0)/4294967296)
 const runs=ids(reps).flatMap(rep=>matrix.map((x,i)=>{
  const [a,b,c,d=0]=x
  const block=type==='block'?+(a*b*c>0)+1:type==='split'?2*rep+1+(a===1):type==='fold'?1+(i>=4):1
  const noise=()=>.6*(rng()-.5)
  const y=type==='l9'?T.map(v=>round(8+2*a-b+c+1.5*d+v*(1+.3*a)+noise())):
   [round(isMix(type)?12*a+10*b+9*c+7*a*b+5*b*c+noise():20+2*a-1.3*b+.8*c+1.2*a*b+.6*d-.8*a*a-.4*b*b-.3*c*c+noise()+(type==='block'&&block===2?1:0))]
  return {x,y,block,std:rep*matrix.length+i+1}
 }))
 for(let i=runs.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[runs[i],runs[j]]=[runs[j],runs[i]]}
 if(type==='split'){
  const blocks=[...new Set(runs.map(r=>r.block))]
  return runs.sort((a,b)=>blocks.indexOf(a.block)-blocks.indexOf(b.block))
 }
 return runs.sort((a,b)=>a.block-b.block)
}
const isMix=t=>['lattice','centroid','vertices'].includes(t)
function terms(t,x,block){
 const out=isMix(t)?{}:{Constant:1}
 x.forEach((v,i)=>out['ABCDEFG'[i]]=v)
 if(t==='split')out.ABC=x[0]*x[1]*x[2]
 if(t==='block')out['Block 2']=+(block===2)
 if(t==='center')out.Center=+(dot(x,x)===0)
 if(!['pb','half','screen'].includes(t)){
  out.AB=x[0]*x[1];out.AC=x[0]*x[2];out.BC=x[1]*x[2]
 }
 if(['ccd','box','general'].includes(t))out['A²']=x[0]**2
 if(['ccd','box'].includes(t)){out['B²']=x[1]**2;out['C²']=x[2]**2}
 return out
}
// Modified Gram-Schmidt with an explicit rank check for the fixed model matrix.
export function estimate(type,runs){
 const names=Object.keys(terms(type,runs[0].x,1))
 const matrix=runs.map(r=>Object.values(terms(type,r.x,r.block)))
 const y=runs.map(r=>r.y[0]),q=[],R=names.map(()=>[])
 names.forEach((_,j)=>{
  let v=matrix.map(r=>r[j])
  for(let i=0;i<j;i++){R[i][j]=dot(v,q[i]);v=v.map((a,k)=>a-R[i][j]*q[i][k])}
  R[j][j]=Math.sqrt(dot(v,v))
  if(R[j][j]<1e-10)throw Error('Model terms are confounded.')
  q.push(v.map(a=>a/R[j][j]))
 })
 const b=q.map(v=>dot(v,y))
 for(let j=b.length-1;j>=0;j--){
  for(let i=j+1;i<b.length;i++)b[j]-=R[j][i]*b[i]
  b[j]/=R[j][j]
 }
 const fit=(x,block=1)=>dot(b,Object.values(terms(type,x,block)))
 const pred=matrix.map(v=>dot(v,b)),sse=sum(pred.map((v,i)=>(y[i]-v)**2)),sst=sum(y.map(v=>(v-avg(y))**2))
 const df=y.length-names.length
 return {names,b,fit,pred,sse,df,R,r2:sst?100*(1-sse/sst):null}
}
function grid(type,fit,goal,target){
 const points=[]
 for(let i=0;i<=40;i++)for(let j=0;j<=40;j++){
  const mix=isMix(type),a=mix?i/40:i/20-1,b=mix?j/40:j/20-1,c=mix?1-a-b:0
  if(mix&&(c< -1e-9||type==='vertices'&&[a,b,c].some(v=>v<.1-1e-8||v>.7+1e-8)))continue
  const y=fit([a,b,c])
  points.push({i,j,x:[a,b,c],y,score:goal==='max'?-y:goal==='min'?y:Math.abs(y-target)})
 }
 const lo=Math.min(...points.map(p=>p.y)),hi=Math.max(...points.map(p=>p.y))
 const best=points.reduce((a,b)=>a.score<=b.score?a:b)
 let svg='<svg viewBox="0 0 570 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Fitted response map" font-size="13" font-family="Arial" fill="#143a52"><rect width="570" height="360" fill="white"/>'
 points.forEach(p=>{
  const shade=95-65*(p.y-lo)/(hi-lo||1)
  svg+='<rect x="'+(67+7*p.i)+'" y="'+(300-7*p.j)+'" width="7.1" height="7.1" fill="hsl(202,65%,'+shade+'%)"><title>'+p.x.map(round).join(', ')+' → '+round(p.y)+'</title></rect>'
 })
 const start=isMix(type)?0:-1
 svg+='<circle cx="'+(70.5+best.i*7)+'" cy="'+(303.5-best.j*7)+'" r="6" stroke="#9f241d" stroke-width="2" fill="white"/><text x="65" y="323">'+start+'</text><text x="345" y="323">1</text><text x="45" y="306">'+start+'</text><text x="45" y="26">1</text><text x="205" y="343">A</text><text x="20" y="163">B</text><text x="380" y="75">Fitted response</text><text x="380" y="102">Light · '+round(lo)+'</text><text x="380" y="128">Dark · '+round(hi)+'</text><text x="380" y="171" fill="#9f241d">○ Selected point</text><text x="380" y="195">Fit = '+round(best.y)+'</text></svg>'
 return {svg,best,points}
}
const tab=(headers,rows)=>'<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
export function experiment(index,host,download){
 if(!defaults[index])return
 const el=document.createElement('section')
 el.id='designer'
 host.after(el)
 el.innerHTML='<h3>Experiment workbench</h3><p>Build a coded training design. Replace simulated responses with observations to refit. These levels do not specify safe machine settings.</p><div class="designControls"><label>Design<select id="designType">'+Object.entries(designs).map(([v,[name]])=>'<option value="'+v+'">'+name+'</option>').join('')+'</select></label><label>Replicates<input type="number" min="1" max="8" id="replicates" value="'+([34,76,79].includes(index)?2:1)+'"></label><label>Seed<input type="number" id="seedValue" value="73"></label><button id="generate">Generate runs</button></div><p id="designStatus" role="status"></p><div id="designTable"></div><div id="goals"><label>Response goal<select id="designGoal"><option value="max">Maximize</option><option value="min">Minimize</option><option value="target">Target</option></select></label><label>Target<input id="goalValue" type="number" step="any" value="20"></label></div><div id="designResults"></div><button id="planCSV">Export run sheet</button> <button id="mapSVG">Save response map</button><small>Export edits before leaving this exercise. Generating new runs replaces the table.</small>'
 const $=id=>el.querySelector('#'+id)
 $('designType').value=defaults[index]
 let type,runs,headers,edited=false
 function analyze(){
  $('mapSVG').hidden=true
  const out=$('designResults')
  if(runs.some(r=>!r.y.every(Number.isFinite))){out.textContent='Complete all response cells before fitting.';return}
  if(type==='l9'){
   const sn=runs.map(r=>-10*Math.log10(avg(r.y.map(v=>v*v))))
   if(!sn.every(Number.isFinite)){out.textContent='A zero mean square has no finite signal-to-noise ratio.';return}
   const effects=ids(4).map(i=>T.map(t=>avg(sn.filter((v,j)=>runs[j].x[i]===t))))
   const levels=effects.map(v=>T[v.indexOf(Math.max(...v))])
   const predicted=sum(effects.map(v=>Math.max(...v)))-3*avg(sn)
   out.innerHTML='<h3>Smaller-is-better signal to noise (dB)</h3>'+tab(['Factor','−1','0','+1','Delta'],effects.map((v,i)=>['ABCD'[i],...v.map(round),round(Math.max(...v)-Math.min(...v))]))+'<p>Candidate A–D levels '+levels.join(', ')+'. Additive S/N prediction '+round(predicted)+' dB. Verify with three fresh noise trials.</p>'+tab(['Run','Mean loss','S/N'],runs.map((r,i)=>[i+1,round(avg(r.y)),round(sn[i])]))
   out.insertAdjacentHTML("beforeend",sequence(sn,"Run order","Signal-to-noise ratio (dB)"))
   return
  }
  const model=estimate(type,runs),{names,b,fit,pred,sse,df,r2}=model
  out.innerHTML='<h3>Fitted model · coded units</h3><p>Residual DF '+df+' · SSE '+round(sse)+' · R² '+(r2==null?'undefined':round(r2)+'%')+'</p>'+(df?'':'<p>No residual degrees of freedom. Replicate before drawing conclusions about error.</p>')+tab(['Term','Coefficient'],names.map((n,i)=>[n,round(b[i])]))+'<details><summary>Fits and residuals</summary>'+tab(['Run','Response','Fit','Residual'],runs.map((r,i)=>[i+1,r.y[0],round(pred[i]),round(r.y[0]-pred[i])]))+'</details>'
  out.insertAdjacentHTML("beforeend",diagnostics(type,runs,model,tab))
  if(!isMix(type))uncoded(out,model)
  if(!out.querySelector("svg"))out.insertAdjacentHTML("beforeend",sequence(runs.map(r=>r.y[0]),"Run order","Observed response by run order"))
  if(!$('goals').hidden){
   const target=$('goalValue').valueAsNumber,goal=$('designGoal').value
   if(goal==='target'&&!Number.isFinite(target)){out.insertAdjacentHTML('beforeend','<p>Enter a numeric target.</p>');return}
   const {svg,best,points}=grid(type,fit,goal,target)
   out.insertAdjacentHTML('beforeend','<h3>Response map</h3>'+svg+'<p>Selected A, B, C = '+best.x.map(round).join(', ')+'. Fitted response '+round(best.y)+'. Search uses '+(isMix(type)?'feasible fractions on a 0.025 grid.':'A and B from −1 to +1 in steps of 0.05 at C = 0.')+' This is a grid candidate. Confirm it on new runs.</p>')
   optimize(out,type,runs,points,estimate,goal,target,tab,best)
   const secondary=out.querySelector('textarea')
   secondary.addEventListener('input',()=>{
    edited=true
    const data=secondary.value.trim().split(/[\s,]+/).map(Number)
    if(data.length===runs.length&&data.every(Number.isFinite))runs.forEach((r,i)=>r.secondary=data[i])
   })
   $('mapSVG').hidden=false
  }
 }
 function build(){
  const reps=$('replicates').valueAsNumber,seed=$('seedValue').valueAsNumber
  if(!Number.isInteger(reps)||reps<1||reps>8||!Number.isSafeInteger(seed)){$('designStatus').textContent='Enter 1–8 replicates and an integer seed.';return}
  if(edited&&!confirm('Replace your edited run sheet with newly generated responses?'))return
  type=$('designType').value;runs=generate(type,reps,seed);edited=false
  runs.forEach((r,i)=>r.secondary=round(5+1.4*r.x[0]+r.x[1]**2-.6*r.x[2]+.07*Math.sin(i)))
  $('designResults').innerHTML=''
  const names=ids(runs[0].x.length).map(j=>'ABCDEFG'[j])
  headers=['Run','Std',type==='split'?'Whole plot':type==='fold'?'Stage':'Block',...names,...(type==='l9'?['Y₁','Y₂','Y₃']:['Y'])]
  $('designStatus').textContent=designs[type][0]+' · '+runs.length+' runs · '+designs[type][1]
  $('designTable').innerHTML=tab(headers,runs.map((r,i)=>[i+1,r.std,r.block,...r.x.map(round),...r.y.map((v,j)=>'<input aria-label="Response '+(j+1)+' run '+(i+1)+'" type="number" step="any" data-run="'+i+'" data-pos="'+j+'" value="'+v+'">')]))
  $('goals').hidden=!(isMix(type)||type==='ccd'||type==='box')
  analyze()
 }
 $('generate').onclick=build
 $('designTable').oninput=e=>{const d=e.target.dataset;runs[d.run].y[d.pos]=e.target.valueAsNumber;edited=true;analyze()}
 $('designGoal').onchange=$('goalValue').oninput=analyze
 $('planCSV').onclick=()=>{
  const secondary=el.querySelector('#designResults textarea')
  const extras=secondary?secondary.value.trim().split(/[\s,]+/).map(Number):[]
  if(secondary&&(extras.length!==runs.length||!extras.every(Number.isFinite))){$('designStatus').textContent='Complete the second response for each run before export.';return}
  download('experiment.csv',Papa.unparse([[...headers,...(secondary?['Y2']:[])],...runs.map((r,i)=>[i+1,r.std,r.block,...r.x,...r.y.map(v=>Number.isFinite(v)?v:''),...(secondary?[extras[i]]:[])])]),'text/csv')
 }
 $('mapSVG').onclick=()=>download('fitted-response.svg',$('designResults').querySelector('svg[aria-label="Fitted response map"]').outerHTML,'image/svg+xml')
 build()
}
