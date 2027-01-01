import {identify} from './identify.js'
import {fmt,logPhi,analyze} from './methods.js?v=ext17'
import {esc} from './plot.js?v=ci13'
import {control} from './control.js?v=attr15'
import {capability,capabilityReport} from './capability.js?v=cap16'
const sum=v=>v.reduce((s,x)=>s+x,0),avg=v=>sum(v)/v.length
const sd=v=>{const m=avg(v);return Math.sqrt(avg(v.map(x=>(x-m)**2)))}
const z=p=>jStat.normal.inv(p,0,1)
function fits(v){
 const logs=v.map(Math.log),n=v.length
 function gaussian(log){
  const a=log?logs:v,m=avg(a),s=sd(a),f=x=>(log?Math.log(x):x)
  return {name:log?'Lognormal':'Normal',param:log?'Log location / scale':'Mean / SD',a:m,b:s,
   score:x=>(f(x)-m)/s,logcdf:x=>logPhi((f(x)-m)/s),logsf:x=>logPhi((m-f(x))/s),
   logpdf:x=>-.5*((f(x)-m)/s)**2-Math.log(s*Math.sqrt(2*Math.PI))-(log?Math.log(x):0),
   q:p=>log?Math.exp(m+s*z(p)):m+s*z(p)}
 }
 // Center log observations at their maximum to avoid overflowing the Weibull weights.
 const top=logs[n-1],u=logs.map(x=>x-top),mu=avg(u)
 let low=0,high=2/sd(logs)
 function equation(b){
  const w=u.map(x=>Math.exp(b*x))
  return 1/b+mu-sum(w.map((x,i)=>x*u[i]))/sum(w)
 }
 while(equation(high)>0&&high<1e12)high*=2
 for(let i=0;i<70;i++){const b=(low+high)/2;if(equation(b)>0)low=b;else high=b}
 const b=high,a=Math.exp(top+Math.log(avg(u.map(x=>Math.exp(b*x))))/b)
 const h=x=>Math.pow(x/a,b)
 const weib={name:'Weibull',param:'Shape / scale',a:b,b:a,logcdf:x=>Math.log(-Math.expm1(-h(x))),logsf:x=>-h(x),
  logpdf:x=>Math.log(b/a)+(b-1)*Math.log(x/a)-h(x),q:p=>a*(-Math.log1p(-p))**(1/b),
  score:x=>h(x)<Math.LN2?z(-Math.expm1(-h(x))):-z(Math.exp(-h(x)))}
 return [gaussian(false),gaussian(true),weib].map(f=>({...f,
  ad:-n-sum(v.map((x,i)=>(2*i+1)*(f.logcdf(x)+f.logsf(v[n-1-i]))))/n,
  aic:4-2*sum(v.map(f.logpdf))}))
}
function box(raw,chosen){
 const logs=raw.map(Math.log),m=avg(logs)
 const objective=b=>avg(logs.slice(1).map((x,i)=>Math.abs(b===0?x-logs[i]:Math.exp(b*(logs[i]-m))*Math.expm1(b*(x-logs[i]))/b)))*Math.exp(m)/1.1283791670955126
 const grid=Array.from({length:201},(_,i)=>[i/20-5,objective(i/20-5)])
 const best=grid.reduce((a,b)=>a[1]<b[1]?a:b)[0]
 let l=Math.max(-5,best-.05),r=Math.min(5,best+.05)
 for(let i=0;i<65;i++){
  const h=(r-l)/3
  if(objective(l+h)<objective(r-h))r-=h;else l+=h
 }
 const optimum=(l+r)/2,lambda=chosen==='auto'?optimum:Number(chosen)
 const values=raw.map(x=>lambda===0?Math.log(x):x**lambda)
 const test=v=>analyze(9,v.map(x=>[String(x)]),0,0,0,95).normal
 const before=test(raw),after=test(values)
 return {grid,optimum,lambda,values,before,after,raw,minimum:objective(optimum),selected:objective(lambda),
  note:'Selected λ = '+fmt(lambda)+'. '+(after.pv<.05?'The transformed readings still show evidence against normality.':'The transformed readings pass this exploratory normality screen.')+' Selecting λ on the same data affects the p-value. Confirm on an independent run.'}
}
export function advanced(k,rows,y,n,l,t,u,dist,chosen,selected){
 if(k===36)return identify(rows.map((r,i)=>{if(String(r[y]??"").trim()==="")throw Error("Missing value at row "+(i+1));return +r[y]}).sort((a,b)=>a-b),fits,selected)
 if(k===38){
  const m=capability(rows,y,n,l,t,u)
  const chart=control(n===1?27:n<=8?28:29,rows,y,n)
  const groups=Array.from({length:rows.length/n},(_,i)=>rows.slice(i*n,(i+1)*n).map(r=>+r[y]))
  return {...m,k,chart,groups}
 }
 const raw=rows.map((r,i)=>{
  const x=Number(r[y])
  if(!(x>0&&x<1e40))throw Error('Use a positive measurement at row '+(i+1)+'.')
  return x
 })
 if(raw.length<8||Math.min(...raw)===Math.max(...raw))throw Error('Supply at least eight varying positive measurements.')
 if(k===37)return {k,...box(raw,chosen)}
 const v=raw.slice().sort((a,b)=>a-b),models=fits(v)
 if(!(l>0&&l<u&&Number.isFinite(u)))throw Error('Enter positive lower and upper specifications in ascending order.')
 const f=models.find(q=>q.name===dist)
 const zl=-f.score(l),zu=f.score(u)
 const observed=[v.filter(x=>x<l).length/v.length,v.filter(x=>x>u).length/v.length]
 const expected=[Math.exp(f.logcdf(l)),Math.exp(f.logsf(u))]
 const pp=(zl+zu)/6,pk=Math.min(zl,zu)/3
 const screen=control(27,rows,y,1)
 return {k,v,f,l,u,observed,expected,pp,pk,zl,zu,note:'Overall Ppk = '+fmt(pk)+'. The '+(zl<zu?'lower':'upper')+' limit is closer on the normal-score scale. '+(screen.panels.some(p=>p.flags.length)?'The raw I-MR screen flagged unusual variation. Skew can also trigger signals. ':'')+'Verify stability and tail fit before using projected reject rates.'}
}
function table(title,heads,rows){
 return '<h3>'+title+'</h3><div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(typeof x==='number'?fmt(x):x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
export function advancedReport(m){
 if(m.k===38)return capabilityReport(m)
 if(m.k===37)return table('Box-Cox Transformation',['Optimal λ','Selected λ','Minimum standardized σ','Selected σ'],[[m.optimum,m.lambda,m.minimum,m.selected]])+
 table('Anderson–Darling screen',['Scale','A²','Approx. P'],[['Original',m.before.ad,m.before.pv],['Transformed',m.after.ad,m.after.pv]])+
 '<details><summary>View transformed worksheet</summary>'+table('Row order preserved',['Row','Original','Transformed'],m.raw.map((x,i)=>[i+1,x,m.values[i]]))+'</details>'
 if(m.k===36)return table('Distribution comparison',['Model','Fitted parameters','Raw A²','AIC'],m.models.map(f=>[f.name,f.param,f.ad,f.aic??'—']))+
 '<p>Follow the diagonal and check both tails. Smaller raw Anderson–Darling A² means closer agreement on this sample. Flexible fits can overfit. No calibrated p-values are supplied.</p><details><summary>How the fits work</summary><p>AIC appears only for maximum likelihood Normal, Lognormal and Weibull fits on positive data. Other estimates use moments or log moments, with the minimum as the shifted exponential threshold. Shifted families search a grid below the minimum. Box-Cox searches λ from −2 to 2 in steps of 0.1. Johnson searches SL, SU and SB transforms. Grid searches minimize raw A². Both transformation plots use transformed units on both axes. These teaching estimates can differ from Minitab.</p></details>'
 const fit=table('Maximum likelihood estimates',['Distribution','Parameters','First','Second','Anderson–Darling A²','AIC'],(m.models||[m.f]).map(f=>[f.name,f.param,f.a,f.b,f.ad,f.aic]))
 return fit+table('Overall capability · Z-score method',['LSL','USL','Pp','PPL','PPU','Ppk'],[[m.l,m.u,m.pp,m.zl/3,m.zu/3,m.pk]])+
 table('Parts per million',['Measure','Observed','Expected'],['Below LSL','Above USL','Total'].map((label,i)=>[label,...[m.observed,m.expected].map(v=>1e6*(i===2?sum(v):v[i]))]))
}

export function advancedPlot(m,title,color){
 const red='#b43227',green='#167452',blue='#23538b'
 const text=(x,y,s,size=12,anchor='middle',fill='#22384a')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+fill+'">'+esc(s)+'</text>'
 const cols=m.k===36&&(globalThis.innerWidth<760||m.models.length===1)?1:2,width=450*cols
 const height=m.k===36?60+261*Math.ceil(m.models.length/cols):m.k===38?850:m.k===35?370:620
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+esc(title)+'" font-family="Arial"><rect width="900" height="'+height+'" fill="white"/>'+text(width/2,29,title.slice(0,cols*34),cols===1?13:20)
 const line=(x,y,u,v,c,dash='none')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="1.5" stroke-dasharray="'+dash+'"/>'
 const dot=(x,y,c,s)=>'<circle cx="'+x+'" cy="'+y+'" r="2.6" fill="'+c+'"><title>'+esc(s)+'</title></circle>'
 const tick=x=>String(+x.toPrecision(4))
 function pane(i,name,xs,ys,xlabel,draw){
  const left=Math.min(...xs),right=Math.max(...xs),lo=Math.min(...ys),hi=Math.max(...ys)
  const X=x=>68+345*(x-left)/(right-left||1),Y=y=>195-149*(y-lo)/(hi-lo||1)
  svg+='<g transform="translate('+((i%cols)*445)+' '+(50+Math.floor(i/cols)*261)+')">'+text(232,15,name,15)+'<rect x="60" y="36" width="362" height="169" fill="white" stroke="#8698aa"/>'
  for(let j=0;j<=3;j++){
   const v=lo+(hi-lo)*j/3,x=left+(right-left)*j/3
   svg+=line(61,Y(v),421,Y(v),'#e2e8ee')+text(55,Y(v)+4,tick(v),11,'end')+text(X(x),221,tick(x),11)
  }
  draw(X,Y)
  svg+=text(237,243,xlabel)+'</g>'
 }
 function qq(i,v,f){
  const points=v.map((x,j)=>[f.q((j+.625)/(v.length+.25)),x])
  const limits=points.flat()
  pane(i,f.name+' quantile plot',limits,limits,'Fitted quantile (x) · Observed (y)',(X,Y)=>{
   const a=Math.min(...limits),b=Math.max(...limits)
   svg+=line(X(a),Y(a),X(b),Y(b),red)
   for(const [x,y] of points)svg+=dot(X(x),Y(y),color,fmt(y))
  })
 }
 function histogram(i,v,curves,refs){
  const bins=Math.ceil(Math.sqrt(v.length)),w=(v.at(-1)-v[0])/bins,freq=Array(bins).fill(0)
  for(const x of v)freq[Math.min(bins-1,Math.floor((x-v[0])/w))]++
  const a=Math.min(v[0],...refs),b=Math.max(v.at(-1),...refs)
  const lines=curves.map(f=>Array.from({length:241},(_,j)=>{const x=a+j*(b-a)/240;return [x,v.length*w*f(x)]}))
  pane(i,'Capability histogram',[a,b],[0,...freq,...lines.flat().map(p=>p[1])],'Measurement (x) · Frequency (y)',(X,Y)=>{
   freq.forEach((q,j)=>{svg+='<rect x="'+X(v[0]+w*j)+'" y="'+Y(q)+'" width="'+(X(a+w)-X(a))+'" height="'+(Y(0)-Y(q))+'" fill="'+color+'" fill-opacity=".35" stroke="'+color+'"/>'})
   lines.forEach((pts,j)=>{svg+='<polyline fill="none" stroke="'+(j?blue:red)+'" stroke-width="2" stroke-dasharray="'+(j?'5 3':'none')+'" points="'+pts.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'"/>'})
   refs.forEach((x,j)=>{svg+=line(X(x),36,X(x),205,j===2?green:red,'4 3')+text(X(x),32,['LSL','USL','T'][j],10)})
  })
 }
 if(m.k===35){
  histogram(0,m.v,[x=>Math.exp(m.f.logpdf(x))],[m.l,m.u]);qq(1,m.v,m.f)
  svg+=text(450,331,m.f.name+' fit · Pp '+fmt(m.pp)+' · Ppk '+fmt(m.pk)+' · Expected PPM '+fmt(1e6*sum(m.expected)),15)
 }else if(m.k===36){
  m.models.forEach((f,i)=>qq(i,f.values||m.v,f))
 }else if(m.k===37){
  pane(0,'Box-Cox profile',[-5,5],m.grid.map(p=>p[1]),'λ (x) · Standardized σ (y)',(X,Y)=>{
   svg+='<polyline fill="none" stroke="'+color+'" stroke-width="2" points="'+m.grid.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'"/>'+line(X(m.optimum),36,X(m.optimum),205,green,'5 4')+dot(X(m.lambda),Y(m.selected),red,'Selected λ')
  })
  svg+=text(670,115,'Optimal λ = '+fmt(m.optimum),16,'middle',green)+text(670,162,'Selected λ = '+fmt(m.lambda),16,'middle',red)+text(670,208,'Check both tails against the diagonal.')
  ;[m.raw,m.values].forEach((a,i)=>qq(2+i,a.slice().sort((x,y)=>x-y),{name:i?'Transformed':'Original',q:p=>avg(a)+sd(a)*z(p)}))
 }else{
  m.chart.panels.forEach((p,j)=>{
   pane(2*j,p.name+' chart',[1,m.groups.length],[p.lo,p.hi,...p.values],m.n===1?'Observation':'Subgroup',(X,Y)=>{
    for(const h of [p.lo,p.center,p.hi])svg+=line(60,Y(h),422,Y(h),h===p.center?green:red)
    svg+='<polyline fill="none" stroke="'+color+'" points="'+p.values.map((v,i)=>X(i+p.offset)+','+Y(v)).join(' ')+'"/>'
    p.values.forEach((v,i)=>{svg+=dot(X(i+p.offset),Y(v),p.flags.includes(i+p.offset)?red:color,(i+p.offset)+' · '+fmt(v))})
   })
  })
  histogram(1,m.all.v,[m.overall,m.within].map(g=>x=>jStat.normal.pdf(x,m.all.m,g.sd)),[m.l,m.u,m.t])
  qq(3,m.all.v,{name:'Normal',q:p=>m.all.m+m.all.s*z(p)})
  const recent=m.groups.slice(-25),start=m.groups.length-recent.length+1
  pane(4,'Last '+recent.length+' samples',[start,m.groups.length],recent.flat(),'Sample number',(X,Y)=>recent.forEach((a,i)=>a.forEach(x=>{svg+=dot(X(i+start),Y(x),color,fmt(x))})))
  const spans=[[m.within.sd,blue,'Within'],[m.overall.sd,red,'Overall']]
  const a=Math.min(m.l,...spans.map(([s])=>m.all.m-3*s)),b=Math.max(m.u,...spans.map(([s])=>m.all.m+3*s))
  const X=x=>585+266*(x-a)/(b-a)
  svg+=text(675,592,'Capability spread · ±3σ',15)
  ;[...spans,[0,green,'Specs']].forEach(([s,c,name],i)=>{
   const y=640+54*i,l=X(s?m.all.m-3*s:m.l),u=X(s?m.all.m+3*s:m.u)
   svg+=text(571,y+4,name,13,'end',c)+line(l,y,u,y,c)+line(l,y-8,l,y+8,c)+line(u,y-8,u,y+8,c)+dot(X(s?m.all.m:m.t),y,c,name)
  })
  svg+=text(675,803,'Cpk '+fmt(m.within.pk)+' · Ppk '+fmt(m.overall.pk)+' · A² '+fmt(m.normal.ad),14)
 }
 return svg+'</svg>'
}
