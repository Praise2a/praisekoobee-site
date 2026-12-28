import {logPhi,fmt} from './methods.js?v=laney21'
import {esc} from './plot.js?v=steps23'
const sum=v=>v.reduce((s,x)=>s+x,0)
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const seq=n=>Array.from({length:n},(_,i)=>i)
const normal=z=>Math.exp(-.5*z*z)/Math.sqrt(2*Math.PI)
function fit(sample,family){
 const log=sample.map(([t])=>Math.log(t)),events=sample.filter(r=>r[1]),d=events.length,n=log.length
 check(d>=2&&new Set(events.map(r=>r[0])).size>=2,'Each sample needs at least two distinct failure times.')
 const m=sum(log)/n,w=log.map(t=>t-m)
 let loc,scale,shape,dist,zscore
 if(family==='Lognormal'){
  // Standardized log times have z = a + b*(log(t) - m). Maximize the censored likelihood.
  let a=0,b=Math.sqrt(n/sum(w.map(v=>v*v)))
  function score(a,b){
   let ll=0,u=0,v=0,h=0,j=0,k=0
   w.forEach((x,i)=>{
    const z=a+b*x,observed=sample[i][1],tail=logPhi(-z)
    const ratio=observed?0:Math.exp(-z*z/2-.5*Math.log(2*Math.PI)-tail)
    const gradient=observed?-z:-ratio,weight=observed?1:ratio*(ratio-z)
    ll+=observed?Math.log(b)-.5*z*z:tail
    u+=gradient;v+=x*gradient+observed/b
    h+=weight;j+=weight*x;k+=weight*x*x+observed/(b*b)
   })
   return {ll,u,v,h,j,k}
  }
  let converged=false
  for(let i=0;i<80;i++){
   const {ll,u,v,h,j,k}=score(a,b),det=h*k-j*j
   const da=(k*u-j*v)/det,db=(h*v-j*u)/det
   if(Math.max(Math.abs(da),Math.abs(db/b))<1e-9){converged=true;break}
   let step=1
   while(step>1e-10&&(b+step*db<=0||score(a+step*da,b+step*db).ll<ll-1e-10))step/=2
   if(step<=1e-10)break
   a+=step*da;b+=step*db
  }
  check(converged,'The lognormal fit did not converge. Check censoring and failure times.')
  loc=m-a/b;scale=1/b
  zscore=t=>(Math.log(t)-loc)/scale
  dist=t=>{
   const z=zscore(t),s=Math.exp(logPhi(-z)),pdf=normal(z)/(t*scale)
   return [pdf,s,Math.exp(-.5*z*z-.5*Math.log(2*Math.PI)-Math.log(t*scale)-logPhi(-z))]
  }
 }else{
  shape=1
  if(family==='Weibull'){
   const meanFail=sum(events.map(([t])=>Math.log(t)))/d,max=Math.max(...log)
   const score=b=>{
    const weights=log.map(v=>Math.exp(b*(v-max)))
    return 1/b+meanFail-sum(weights.map((t,i)=>t*log[i]))/sum(weights)
   }
   let l=0,h=1
   while(h<1e6&&score(h)>0)h*=2
   check(score(h)<=0,'Check failure times. Shape exceeded the fit range.')
   for(let i=0;i<70;i++){const b=(l+h)/2;if(score(b)>0)l=b;else h=b}
   shape=h
  }
  const max=Math.max(...log)
  scale=Math.exp(max+Math.log(sum(log.map(v=>Math.exp(shape*(v-max))))/d)/shape)
  zscore=t=>shape*Math.log(t/scale)
  dist=t=>{
   const v=Math.exp(zscore(t)),s=Math.exp(-v),h=shape*v/t
   return [s*h,s,h]
  }
 }
 const prob=p=>family==='Lognormal'?jStat.normal.inv(p,0,1):Math.log(-Math.log1p(-p))
 // Integrate the squared gap on each step of the empirical CDF. End at the published upper endpoint.
 const endpoint=1-1e-12
 let rank=0,previous=0,empirical=0,area=0
 function addInterval(next){
  const z=Math.max(previous,Math.min(endpoint,next))
  const ratio=previous?Math.log(z)-Math.log(previous):0
  area+=previous-z+empirical**2*ratio-(1-empirical)**2*(Math.log1p(-z)-Math.log1p(-previous))
  previous=z
 }

 const points=[]
 sample.slice().sort((a,b)=>a[0]-b[0]||b[1]-a[1]).forEach(([t,e],i)=>{
  if(e){
   addInterval(Math.max(Number.MIN_VALUE,1-dist(t)[1]))
   rank+=(n+1-rank)/(n-i+1)
   empirical=(rank-.3)/(n+.4)
   points.push([Math.log(t),prob(empirical)])
  }
 })
 addInterval(endpoint)
 const quantile=p=>family==='Lognormal'?Math.exp(loc+scale*prob(p)):scale*Math.exp(prob(p)/shape)
 check([scale,quantile(.1),quantile(.5)].every(v=>Number.isFinite(v)&&v>0),'Check lifetime units and model assumptions.')
 return {ad:Math.max(0,d*area),d,c:n-d,loc,scale,shape,dist,zscore,prob,points,quantile}
}
export function overview(rows,ids,headers,family='Lognormal'){
 const groups=[]
 for(let j=0;j<ids.length;j+=2){
  const [u,v]=ids.slice(j,j+2)
  const sample=[]
  rows.forEach((r,i)=>{
   const t=r[u]?.trim(),e=r[v]?.trim()
   if((!t||t==='*')&&(!e||e==='*'))return
   check(Number.isFinite(+t)&&+t>0&&['0','1'].includes(e),'Row '+(i+1)+' needs positive time and 1 for failure or 0 for censoring. Leave both cells blank for padding.')
   sample.push([+t,+e])
  })
  groups.push({...fit(sample,family),label:headers[u],flag:headers[v],times:sample.map(r=>r[0])})
 }
 const tables=[
  ['Table of Statistics',['Variable',family==='Lognormal'?'Loc':'Shape','Scale','AD*','F','C','B10','Median'],groups.map(g=>[g.label,g.loc??g.shape,g.scale,g.ad.toFixed(3),g.d,g.c,g.quantile(.1),g.quantile(.5)])]
 ]
 const all=groups.flatMap(g=>g.times),low=Math.min(...all),high=Math.max(...all)*1.12
 const times=seq(160).map(i=>high*(i+1)/160)
 for(const g of groups){
  g.curve=times.map(t=>[t,...g.dist(t)])
  check(g.curve.flat().every(Number.isFinite),'Fitted curve exceeds the plotting range. Check time units.')
  tables.push(['Distribution Overview · '+g.label,['Time','PDF','Survival','Hazard'],g.curve.filter((_,i)=>i%8===7)])
 }
 const note='F counts failures and C counts right-censored units. Read survival at the service horizon. Inspect the hazard for changing failure risk. Probability points use adjusted median ranks. Compare AD* only across fits to the same observations with the same plotting positions. Smaller values indicate a closer fit. Verify independent censoring and common time units before using the fitted B10 life.'
 const html=tables.map(([name,h,data])=>'<h3>'+esc(name)+'</h3><div class="scroll"><table><thead><tr>'+h.map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+r.map(v=>'<td>'+esc(typeof v==='number'?fmt(v):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>').join('')
 return {tables,summary:family+' · Maximum likelihood · Right censoring',note,html:html+'<p class="note">'+note+'</p>',chart:{lifePanels:groups,family,low,high}}
}
export function overviewPlot({lifePanels:groups,family,low,high},custom,color){
 const blue=color||'#145e9f',red='#992623'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 980 660" role="img" aria-label="Distribution Overview Plot" font-family="Arial" fill="#1c2933" font-size="12" text-anchor="middle"><rect width="980" height="660" fill="white"/>'
 const text=(x,y,s,size=12)=>{svg+='<text x="'+x+'" y="'+y+'" font-size="'+size+'">'+esc(s)+'</text>'}
 text(442,27,(custom||'Distribution Overview Plot for '+groups.map(g=>g.label).join(', ')).slice(0,76),20)
 text(442,50,'ML Estimates · Censoring Column in '+groups.map(g=>g.flag.slice(0,20)).join(', '),15)
 text(905,93,'Variable',14)
 groups.forEach((g,i)=>{
  svg+='<path d="M855 '+(110+i*42)+'h100" stroke="'+(i?red:blue)+'" stroke-width="2" stroke-dasharray="'+(i?'6 4':'none')+'"/>'
  text(905,130+i*42,g.label.slice(0,18))
 })
 const prob=groups[0].prob
 for(let j=0;j<4;j++){
  const left=82+j%2*407,top=98+Math.floor(j/2)*244,pp=j===1
  const lo=pp?Math.log(low*.85):0,hi=pp?Math.log(high):high
  const min=pp?Math.min(prob(.01),...groups.flatMap(g=>g.points.map(v=>v[1]))):0
  const max=pp?Math.max(prob(.99),...groups.flatMap(g=>g.points.map(v=>v[1]))):j===2?1:1.06*Math.max(...groups.flatMap(g=>g.curve.map(v=>v[j||1])))
  const X=v=>left+320*(v-lo)/(hi-lo),Y=v=>top+170-170*(v-min)/(max-min)
  text(left+160,top-13,['Probability Density Function',family,'Survival Function','Hazard Function'][j],14)
  text(left+160,top+208,'Data')
  svg+='<text transform="translate('+(left-58)+' '+(top+85)+') rotate(-90)">'+['PDF','Percent','Percent','Rate'][j]+'</text>'
  for(let k=0;k<=4;k++){
   const xx=lo+(hi-lo)*k/4,yy=pp?prob([.01,.1,.5,.9,.99][k]):max*k/4
   svg+='<path d="M'+X(xx)+' '+top+'v170M'+left+' '+Y(yy)+'h320" stroke="#e2e6e9"/>'
   text(X(xx),top+187,Number((pp?Math.exp(xx):xx).toPrecision(3)))
   text(left-27,Y(yy)+4,pp?[1,10,50,90,99][k]:Number(((j===2?100:1)*yy).toPrecision(3)))
  }
  svg+='<rect x="'+left+'" y="'+top+'" width="320" height="170" stroke="#87939b" fill="none"/>'
  groups.forEach((g,i)=>{
   const hue=i?red:blue
   const pts=pp?[Math.max(lo,Math.log(g.times.reduce((a,b)=>Math.min(a,b))*.85)),hi].map(v=>[X(v),Y(g.zscore(Math.exp(v)))]):g.curve.map(r=>[X(r[0]),Y(r[j||1])])
   svg+='<svg x="'+left+'" y="'+top+'" width="320" height="170" viewBox="'+left+' '+top+' 320 170"><polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" stroke="'+hue+'" stroke-width="1.6" stroke-dasharray="'+(i?'7 4':'none')+'" fill="none"/></svg>'
   if(pp)for(const [t,z] of g.points){
    const x=X(t),y=Y(z),tip='<title>'+esc(g.label)+' · '+fmt(Math.exp(t))+'</title>'
    svg+=i?'<rect x="'+(x-3)+'" y="'+(y-3)+'" width="6" height="6" fill="'+red+'">'+tip+'</rect>':'<circle cx="'+x+'" cy="'+y+'" r="3" fill="'+blue+'">'+tip+'</circle>'
   }
  })
 }
 text(328,568,'Table of Statistics',14)
 const heads=['Variable',family==='Lognormal'?'Loc':'Shape','Scale','AD*','F','C']
 heads.forEach((v,i)=>text(91+99*i,591,v))
 groups.forEach((g,j)=>[g.label.slice(0,15),fmt(g.loc??g.shape),fmt(g.scale),g.ad.toFixed(3),g.d,g.c].forEach((v,i)=>text(91+99*i,613+j*19,v)))
 return svg+'</svg>'
}
