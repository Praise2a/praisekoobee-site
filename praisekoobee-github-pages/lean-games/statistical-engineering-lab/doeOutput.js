const sq=x=>x*x,sum=v=>v.reduce((a,b)=>a+b,0),fmt=(x,d=4)=>Number.isFinite(x)?x.toFixed(d):'—'
function residualPlot(y,pred){
 const e=y.map((v,i)=>v-pred[i]),sorted=e.slice().sort((a,b)=>a-b)
 const n=y.length,q=sorted.map((_,i)=>jStat.normal.inv((i+.625)/(n+.25),0,1))
 const bins=Math.ceil(Math.sqrt(n)),min=sorted[0],w=(sorted.at(-1)-min||1)/bins
 const counts=Array(bins).fill(0)
 e.forEach(v=>counts[Math.min(bins-1,Math.floor((v-min)/w))]++)
 let svg='<svg viewBox="0 0 840 566" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Residual Plots for Y" font-family="Arial" text-anchor="middle" font-size="12"><rect width="840" height="566" fill="white"/><text x="420" y="25" font-size="19">Residual Plots for Y</text>'
 function panel(i,title,x,v,xlabel,ylabel){
  const l=68+413*(i%2),t=68+252*Math.floor(i/2)
  const xmin=Math.min(...x),xmax=Math.max(...x),ymin=Math.min(0,...v),ymax=Math.max(0,...v)
  const X=a=>l+10+300*(a-xmin)/(xmax-xmin||1),Y=a=>t+167-155*(a-ymin)/(ymax-ymin||1)
  svg+='<text x="'+(l+160)+'" y="'+(t-10)+'" font-size="14">'+title+'</text><rect x="'+l+'" y="'+t+'" width="320" height="178" stroke="#9aabb8" fill="none"/><text x="'+(l+160)+'" y="'+(t+214)+'">'+xlabel+'</text><text transform="translate('+(l-52)+' '+(t+89)+') rotate(-90)">'+ylabel+'</text>'
  for(let j=0;j<4;j++){
   const a=xmin+(xmax-xmin)*j/3,b=ymin+(ymax-ymin)*j/3
   svg+='<text x="'+X(a)+'" y="'+(t+194)+'">'+Number(a.toPrecision(3))+'</text><text x="'+(l-24)+'" y="'+(Y(b)+4)+'">'+Number((i===0?100*jStat.normal.cdf(b,0,1):b).toPrecision(3))+'</text>'
  }
  if(i===0)svg+='<path d="M'+X(xmin)+' '+Y(ymin)+' L'+X(xmax)+' '+Y(ymax)+'" stroke="#b83526"/>'
  if(i===1||i===3)svg+='<path d="M'+l+' '+Y(0)+'h320" stroke="#677986" stroke-dasharray="4 4"/>'
  if(i===3)svg+='<polyline points="'+v.map((a,j)=>X(x[j])+','+Y(a)).join(' ')+'" fill="none" stroke="#205d99"/>'
  v.forEach((a,j)=>{
   if(i===2)svg+='<rect x="'+(l+j*320/bins)+'" y="'+Y(a)+'" width="'+(320/bins-1)+'" height="'+(Y(0)-Y(a))+'" fill="#2364a1"/>'
   else svg+='<circle cx="'+X(x[j])+'" cy="'+Y(a)+'" r="3" fill="#145c9f"><title>'+fmt(x[j])+', '+fmt(a)+'</title></circle>'
  })
 }
 panel(0,'Normal Probability Plot',sorted,q,'Residual','Percent')
 panel(1,'Versus Fits',pred,e,'Fitted Value','Residual')
 panel(2,'Histogram',counts.map((_,j)=>min+w*(j+.5)),counts,'Residual','Frequency')
 panel(3,'Versus Order',e.map((_,i)=>i+1),e,'Observation Order','Residual')
 return svg+'</svg>'
}
function effectsPlot(effects,cut){
 const sorted=effects.slice().sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))
 const limit=Math.max(cut,...sorted.map(v=>Math.abs(v[1])))*1.1
 const h=196/sorted.length
 let svg='<svg viewBox="0 0 840 312" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Standardized Effects" font-family="Arial" font-size="13" text-anchor="middle"><rect width="840" height="312" fill="white"/><text x="215" y="26" font-size="16">Pareto Chart of the Standardized Effects</text><text x="628" y="26" font-size="16">Normal Plot of the Standardized Effects</text>'
 const X=v=>88+290*v/limit,T=v=>634+144*v/limit
 sorted.forEach(([s,t],i)=>{
  svg+='<text x="48" y="'+(60+h*(i+.5))+'">'+s+'</text><rect x="88" y="'+(57+h*i)+'" width="'+(X(Math.abs(t))-88)+'" height="'+(h-3)+'" fill="#256ca9"><title>'+s+' · '+fmt(t)+'</title></rect>'
 })
 svg+='<path stroke="#b32925" stroke-dasharray="4 3" d="M'+X(cut)+' 50V257"/><text x="'+X(cut)+'" y="46" fill="#ad211d">'+fmt(cut,2)+'</text>'
 const Z=v=>155-48*v
 svg+='<rect x="490" y="52" width="288" height="206" fill="none" stroke="#909da9"/><path stroke="#778b9a" d="M'+T(-Math.min(limit,2))+' '+Z(Math.min(limit,2))+'L'+T(Math.min(limit,2))+' '+Z(-Math.min(limit,2))+'"/>'
 sorted.sort((a,b)=>a[1]-b[1]).forEach(([s,t],i)=>{
  const z=jStat.normal.inv((i+.5)/sorted.length,0,1)
  svg+='<circle cx="'+T(t)+'" cy="'+Z(z)+'" r="4" fill="'+(Math.abs(t)>cut?'#b32925':'#256ca9')+'"><title>'+s+' · '+fmt(t)+'</title></circle><text x="'+(T(t)+10)+'" y="'+(Z(z)-2)+'">'+s+'</text>'
 })
 for(const v of [.05,.5,.95])svg+='<text x="466" y="'+Z(jStat.normal.inv(v,0,1))+'">'+(100*v)+'%</text>'
 for(let i=0;i<=4;i++)svg+='<text x="'+X(limit*i/4)+'" y="274">'+fmt(limit*i/4,1)+'</text><text x="'+T(limit*(i-2)/2)+'" y="274">'+fmt(limit*(i-2)/2,1)+'</text>'
 return svg+'<text x="225" y="301">Absolute standardized effect</text><text x="634" y="301">Standardized effect</text></svg>'
}
export function diagnostics(type,runs,model,tab){
 const {names,b,pred,sse,df,R}=model,y=runs.map(r=>r.y[0]),n=y.length
 const mix=!names.includes('Constant')
 const equation=names.map((name,i)=>(i?(b[i]<0?' − ':' + '):b[i]<0?'−':'')+fmt(Math.abs(b[i]))+(name==='Constant'?'':' '+name)).join('')
 let html='<h3>Regression Equation in '+(mix?'Component Proportions':'Coded Units')+'</h3><p>Y = '+equation+'</p>'
 if(type==='split')return html+splitANOVA(runs,tab)
 if(!df||sse<1e-20)return html+'<p>Replicate with independent observations to estimate residual error.</p>'
 const mse=sse/df,grand=sum(y)/n,sst=sum(y.map(v=>sq(v-grand))),ssm=Math.max(0,sst-sse),d=n-1-df
 const se=names.map((_,i)=>{
  const v=Array(names.length).fill(0)
  for(let j=i;j<names.length;j++)v[j]=((i===j?1:0)-sum(v.slice(0,j).map((t,l)=>t*R[l][j])))/R[j][j]
  return Math.sqrt(mse*sum(v.map(sq)))
 })
 const F=ssm/d/mse,P=(t,k)=>jStat.centralF.cdf(1/Math.max(t,1e-100),df,k)
 const terms=names.map((name,i)=>[name,b[i]/se[i]])
 const tests=terms.filter(([name])=>name!=='Constant'&&(!mix||name.length>1))
 const rows=[['Model',d,fmt(ssm),fmt(ssm/d),fmt(F,2),fmt(P(F,d),3)],...tests.map(([name,t])=>[name,1,fmt(mse*t*t),fmt(mse*t*t),fmt(t*t,2),fmt(P(t*t,1),3)]),['Error',df,fmt(sse),fmt(mse),'','']]
 const groups=new Map()
 runs.forEach((r,i)=>{const key=JSON.stringify([r.x,type==='block'?r.block:1]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(y[i])})
 const pureDF=n-groups.size,lofDF=df-pureDF
 if(pureDF>0&&lofDF>0){
  const pure=sum([...groups.values()].map(v=>sum(v.map(t=>sq(t-sum(v)/v.length))))),lof=Math.max(0,sse-pure),ratio=lof/lofDF/(pure/pureDF)
  rows.push(['Lack-of-Fit',lofDF,fmt(lof),fmt(lof/lofDF),fmt(ratio,2),pure>0?fmt(jStat.centralF.cdf(1/Math.max(1e-100,ratio),pureDF,lofDF),3):'—'],['Pure Error',pureDF,fmt(pure),fmt(pure/pureDF),'',''])
 }
 rows.push(['Total',n-1,fmt(sst),'','',''])
 html+='<h3>Analysis of Variance</h3>'+tab(['Source','DF','Adj SS','Adj MS','F-Value','P-Value'],rows)
 html+='<h3>Coefficients</h3>'+tab(['Term','Coef','SE Coef','T-Value','P-Value'],terms.map(([name,t],i)=>[name,fmt(b[i]),fmt(se[i]),fmt(t,2),fmt(P(t*t,1),3)]))
 html+='<p>Adjusted sums of squares need not sum to the model total. '+(mix?'Mixture linear coefficients are constrained by the component sum. Interpret blend predictions rather than isolated changes.':'The red line marks the two-sided 5% t threshold. Check aliasing before attributing an effect.')+'</p>'
 if(!mix)html+=effectsPlot(tests,jStat.studentt.inv(.975,df))
 return html+residualPlot(y,pred)
}
export function uncoded(out,model){
 const keys=model.names.filter(v=>/^[A-G]$/.test(v))
 const box=document.createElement('details')
 box.innerHTML='<summary>Equation in uncoded units</summary><p>Set physical values at coded −1 and +1. Defaults illustrate the conversion only.</p>'+keys.map(k=>'<label>'+k+' low <input type="number" step="any" value="10"></label><label>'+k+' high <input type="number" step="any" value="20"></label>').join('')+'<p></p>'
 out.append(box)
 function update(){
  const vals=[...box.querySelectorAll('input')].map(e=>e.valueAsNumber),eq=box.lastElementChild
  const f={}
  for(const [i,k] of keys.entries()){
   const l=vals[2*i],h=vals[2*i+1]
   if(!(h>l)){eq.textContent='Set each high above its low.';return}
   f[k]='(('+k+' − ('+fmt((h+l)/2)+')) / '+fmt((h-l)/2)+')'
  }
  eq.textContent='Y = '+model.names.map((name,i)=>{
   const term=name==='Constant'?'':/^([A-G]{1,3}|[A-G]²)$/.test(name)?name.split('').map(v=>f[v]||v).join(' '):name
   return (model.b[i]<0?' − ':i?' + ':'')+fmt(Math.abs(model.b[i]))+' '+term
  }).join('')
 }
 box.oninput=update;update()
}
export function optimize(out,type,runs,points,estimate,goal,target,tab,best){
 const box=document.createElement('details')
 out.append(box)
 box.innerHTML='<summary>Two-response optimization and confirmation</summary><p>Enter a second response to minimize, such as scrap. These are simulated starting values. Both responses must come from the same runs. The desirability scale uses the fitted grid range for each response with equal weights.</p><label>Secondary response in run order<textarea rows="4">'+runs.map(r=>r.secondary).join(', ')+'</textarea></label><button type="button">Optimize both responses</button><div></div><label>Independent confirmation reading for Y₁<input type="number" step="any"></label><p></p>'
 const input=box.querySelector('input'),results=box.querySelector('div')
 const feasible=['lattice','centroid','vertices'].includes(type)?mixtureBounds(box,points):()=>true
 let predicted=best
 function confirm(){
  box.lastElementChild.textContent='At '+predicted.x.map(v=>fmt(v,3)).join(', ')+', fitted Y₁ = '+fmt(predicted.y)+'. '+(Number.isFinite(input.valueAsNumber)?'Observed minus fitted = '+fmt(input.valueAsNumber-predicted.y)+'. Compare against a predeclared tolerance and repeat on independent runs.':'Enter a new observation at these settings.')
 }
 input.oninput=confirm;confirm()
 box.querySelectorAll('details input').forEach(el=>el.oninput=()=>{results.textContent='Bounds changed. Optimize again.';predicted=best;input.value='';confirm()})
 box.querySelector('textarea').oninput=()=>{results.textContent='Recalculate after editing.';predicted=best;input.value='';confirm()}
 box.querySelector('button').onclick=()=>{
  const data=box.querySelector('textarea').value.trim().split(/[\s,]+/).map(Number)
  if(data.length!==runs.length||!data.every(Number.isFinite)){results.textContent='Enter one finite measurement per design row.';return}
  runs.forEach((r,i)=>r.secondary=data[i])
  const model=estimate(type,runs.map((r,i)=>({...r,y:[data[i]]})))
  const p=points.map(t=>({...t,v:model.fit(t.x)}))
  const range=key=>[Math.min(...p.map(t=>t[key])),Math.max(...p.map(t=>t[key]))]
  const [a,b]=range('y'),[l,h]=range('v')
  if(b-a<1e-10||h-l<1e-10){results.textContent='Both fitted responses must vary over the candidate region.';return}
  for(const t of p){
   const d=goal==='target'?1-Math.abs(t.y-target)/Math.max(Math.abs(b-target),Math.abs(a-target)):goal==='max'?(t.y-a)/(b-a):(b-t.y)/(b-a)
   t.score=Math.sqrt(Math.max(0,d*(h-t.v)/(h-l)))
  }
  const usable=p.filter(feasible)
  if(!usable.length){results.textContent='No grid points meet all bounds. Review the feasible region and units.';return}
  p.length=0;p.push(...usable)
  p.sort((a,b)=>b.score-a.score)
  predicted=p[0]
  results.innerHTML='<h3>Response Optimizer</h3>'+tab(['A','B','C','Fit Y₁','Fit Y₂','Composite desirability'],p.slice(0,5).map(t=>[...t.x,t.y,t.v,t.score].map(v=>fmt(v))))+'<p>Grid search only. Confirm both outcomes on new material. Save the secondary readings before changing the design.</p>'
  input.value='';confirm()
 }
}

// Balanced 2^3 split plots. Each independent whole plot contains all four B × C pairs.
export function splitANOVA(runs,tab){
 const blocks=[...new Set(runs.map(r=>r.block))]
 if(blocks.length<4)return '<p>Use two or more independent whole plots at each level of A to estimate the whole-plot and subplot errors.</p>'
 const y=runs.map(r=>r.y[0]),n=runs.length,mean=v=>sum(v)/v.length
 const total=sum(y.map(t=>sq(t-mean(y))))
 const plotMeans=blocks.map(b=>mean(runs.filter(r=>r.block===b).map(r=>r.y[0])))
 const between=4*sum(plotMeans.map(t=>sq(t-mean(y))))
 const terms=['A','B','C','AB','AC','BC','ABC']
 const ss=terms.map(label=>sq(sum(runs.map(r=>[...label].reduce((v,k)=>v*r.x['ABC'.indexOf(k)],r.y[0]))))/n)
 const df1=blocks.length-2,df2=3*blocks.length-6
 const wa=Math.max(0,between-ss[0]),wb=Math.max(0,total-between-sum(ss.slice(1)))
 const rows=terms.map((name,i)=>{
  const df=i?df2:df1,error=i?wb:wa,f=ss[i]*df/error
  return [name,1,fmt(ss[i]),fmt(ss[i]),i?'Subplot':'Whole plot',error>1e-16?fmt(f,3):'—',error>1e-16?fmt(jStat.centralF.cdf(1/Math.max(f,1e-100),df,1),3):'—']
 })
 rows.splice(1,0,['Whole plot error',df1,fmt(wa),fmt(wa/df1),'','',''])
 rows.push(['Subplot error',df2,fmt(wb),fmt(wb/df2),'','',''],['Total',n-1,fmt(total),'','','',''])
 return '<h3>Analysis of Variance · Balanced split plot</h3>'+tab(['Source','DF','Adj SS','Adj MS','Error stratum','F-Value','P-Value'],rows)+'<p>The hard-to-change factor A uses independent whole plots as replicates. Test B, C and their interactions against the subplot error. This balanced analysis assumes constant variance within each stratum.</p>'
}
export function mixtureBounds(box,points){
 const controls=document.createElement('details')
 controls.innerHTML='<summary>Mixture bounds and response requirements</summary><p>Restrict the fitted region. The three proportions must sum to 1. Each candidate must also satisfy the original design bounds. Bounds apply to the two-response optimizer.</p>'+['A','B','C'].map(name=>'<label>'+name+' minimum<input type="number" step="0.025" value="0"></label><label>'+name+' maximum<input type="number" step="0.025" value="1"></label>').join('')+'<label>Minimum Y₁ (optional)<input type="number" step="any"></label><label>Maximum Y₂ (optional)<input type="number" step="any"></label>'
 box.insertBefore(controls,box.querySelector('button'))
 return t=>{
  const v=[...controls.querySelectorAll('input')].map(el=>el.valueAsNumber)
  return t.x.every((x,i)=>v[i*2]>=0&&v[i*2+1]<=1&&v[2*i]<=x+1e-8&&x<=v[2*i+1]+1e-8)&&(!Number.isFinite(v[6])||t.y>=v[6])&&(!Number.isFinite(v[7])||t.v<=v[7])
 }
}
