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
export function optimize(out,type,runs,points,estimate,goal,target,tab){
 const mix=['lattice','centroid','vertices'].includes(type)
 const box=document.createElement('details')
 out.append(box)
 const field=(name,value='')=>'<label>'+name+'<input type="number" step="any" value="'+value+'"></label>'
 box.innerHTML='<summary>Two-response optimization and confirmation</summary><p>Match both responses by run. The initial Y₂ readings are simulated. Replace them with actual measurements before interpreting the optimum. Y₂ is minimized. Each desirability uses the original fitted grid range, with equal weights.</p><label>Y₂ in run order<textarea rows="4">'+runs.map(r=>r.secondary).join(', ')+'</textarea></label>'+
 '<details class="limits"><summary>'+(mix?'Mixture bounds and response requirements':'Response requirements')+'</summary>'+
 (mix?'<p>Enter proportions. The search retains A + B + C = 1 and the original design bounds.</p>'+['A','B','C'].map(name=>field(name+' minimum',0)+field(name+' maximum',1)).join(''):'')+
 field('Minimum Y₁')+field('Maximum Y₂')+field('Maximum Y₁')+field('Minimum Y₂')+
 (mix?'<label>Linear mixture constraints<textarea rows="3" placeholder="1, 1, 0, 0.35, 0.65"></textarea></label><p>One row per constraint. Enter coefficients for A, B, C followed by the lower and upper limits. The example requires 0.35 ≤ A + B ≤ 0.65. Leave either limit blank for a one-sided constraint.</p>':'')+
 '</details><button type="button">Optimize both responses</button><div role="status"></div><fieldset disabled><legend>Independent confirmation</legend>'+field('Observed Y₁')+field('Observed Y₂')+'<p></p></fieldset>'
 const limits=box.querySelector('.limits'),results=box.querySelector('div'),fields=box.querySelector('fieldset')
 const obs=[...fields.querySelectorAll('input')]
 let selected=null
 function clear(message){
  selected=null
  results.textContent=message
  fields.disabled=true
  obs.forEach(el=>el.value='')
  fields.querySelector('p').textContent=''
 }
 function confirm(){
  if(!selected)return
  fields.querySelector('p').textContent=obs.map((input,i)=>{
   const fit=i?selected.v:selected.y
   return (i?'Y₂':'Y₁')+' fitted '+fmt(fit)+(Number.isFinite(input.valueAsNumber)?', observed minus fitted '+fmt(input.valueAsNumber-fit):'')
  }).join(' · ')+'. Check both errors against predeclared tolerances on independent runs.'
 }
 fields.oninput=confirm
 box.querySelector('textarea').oninput=limits.oninput=()=>clear('Inputs changed. Optimize again before confirmation.')
 box.querySelector('button').onclick=()=>{
  clear('')
  const data=box.querySelector('textarea').value.trim().split(/[\s,]+/).map(Number)
  if(data.length!==runs.length||!data.every(Number.isFinite))return clear('Enter one finite measurement per design row.')
  const nums=[...limits.querySelectorAll('input')]
  if(nums.some(el=>el.validity.badInput))return clear('Use numeric limits.')
  const bounds=nums.map(el=>el.valueAsNumber)
  const component=mix?bounds.splice(0,6):[]
  if(component.some((v,i)=>!(v>=0&&v<=1)||i%2&&v<component[i-1]))return clear('Each component needs ordered bounds between 0 and 1.')
  const [min1,max2,max1,min2]=bounds
  if(min1>max1||min2>max2)return clear('A response minimum exceeds its maximum.')
  const constraints=[]
  if(mix)for(const line of limits.querySelector('textarea').value.split(/\r?\n/)){
   if(!line.trim())continue
   const cells=line.split(',').map(s=>s.trim())
   const [a,b,c,lo,hi]=cells.map(Number)
   if(cells.length!==5||cells.slice(0,3).some(s=>!s)||(!cells[3]&&!cells[4])||![a,b,c,lo,hi].every(Number.isFinite)||(cells[3]&&cells[4]&&lo>hi))return clear('Use three numeric coefficients and two ordered limit fields. At least one limit is required.')
   constraints.push({a,b,c,l:cells[3]?lo:-Infinity,h:cells[4]?hi:Infinity})
  }
  runs.forEach((r,i)=>r.secondary=data[i])
  const model=estimate(type,runs.map((r,i)=>({...r,y:[data[i]]})))
  const p=points.map(t=>({...t,v:model.fit(t.x)}))
  const range=key=>[Math.min(...p.map(t=>t[key])),Math.max(...p.map(t=>t[key]))]
  const [a,b]=range('y'),[l,h]=range('v')
  if(![a,b,l,h].every(Number.isFinite)||b-a<1e-10||h-l<1e-10)return clear('Both fitted responses must vary over the candidate region.')
  for(const t of p){
   const d=goal==='target'?1-Math.abs(t.y-target)/Math.max(Math.abs(b-target),Math.abs(a-target)):goal==='max'?(t.y-a)/(b-a):(b-t.y)/(b-a)
   t.score=Math.sqrt(Math.max(0,d*(h-t.v)/(h-l)))
   t.ok=!(t.y<min1||t.y>max1||t.v<min2||t.v>max2)
   if(mix)t.ok=t.ok&&t.x.every((x,i)=>x>=component[2*i]-1e-9&&x<=component[2*i+1]+1e-9)&&constraints.every(({a,b,c,l,h})=>{
    const v=a*t.x[0]+b*t.x[1]+c*t.x[2]
    return v>=l-1e-9&&v<=h+1e-9
   })
  }
  const usable=p.filter(t=>t.ok).sort((a,b)=>b.score-a.score)
  if(!usable.length)return clear('No grid points meet all bounds. A narrow feasible region may fall between grid points.')
  selected=usable[0]
  const xy=t=>[64+t.i*8,376-t.j*8]
  const [cx,cy]=xy(selected)
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 565 440" role="img" aria-label="Overlaid response requirements" font-family="Arial" font-size="13"><rect width="565" height="440" fill="white"/><text x="55" y="26" font-size="17">Overlaid response requirements</text>'+
   p.map(t=>{const [x,y]=xy(t);return '<rect x="'+(x-4)+'" y="'+(y-4)+'" width="8.1" height="8.1" fill="'+(t.ok?'hsl(177,68%,'+(87-61*t.score)+'%)':'#e4e8ec')+'"><title>'+t.x.map(v=>fmt(v,3)).join(', ')+' · Y₁ '+fmt(t.y)+' · Y₂ '+fmt(t.v)+'</title></rect>'}).join('')+
   '<circle cx="'+cx+'" cy="'+cy+'" r="6" stroke="#ad261f" stroke-width="3" fill="none"/><text x="215" y="423">A</text><text x="14" y="222">B</text><text x="404" y="100">Teal · feasible</text><text x="404" y="125">Gray · excluded</text><text x="404" y="150">Ring · best fit</text><text x="404" y="175">'+(mix?'C = 1 − A − B':'C = 0')+'</text>'+
   [0,1,2,3,4].map(i=>'<text x="'+(56+i*80)+'" y="397">'+(mix?i/4:i/2-1)+'</text><text x="27" y="'+(380-i*80)+'">'+(mix?i/4:i/2-1)+'</text>').join('')+'</svg>'
  results.innerHTML='<h3>Response Optimizer</h3>'+tab(['A','B','C','Fit Y₁','Fit Y₂','Composite desirability'],usable.slice(0,5).map(t=>[...t.x,t.y,t.v,t.score].map(v=>fmt(v))))+svg+'<p>'+usable.length+' of '+p.length+' grid points meet the requirements. Darker teal indicates greater desirability. Confirm both outcomes before adopting settings.</p>'
  fields.disabled=false;confirm()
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
