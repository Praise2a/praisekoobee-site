import {modules} from './modules.js?v=practice24'
import {esc} from './plot.js?v=steps23'
import {fmt} from './methods.js?v=laney21'

export const lessonsPlus=modules.map(([family,key,topic,url,cols,question,guide,formula,quiz,right,wrong,path])=>{
 const name=['Equivalence','Control charts','Time series'].includes(family)?family+' · '+topic:topic
 return {family,key,topic,url,cols,question,guide,formula,path,name,lesson:[name,path,guide,guide,quiz,right,wrong,guide],
 param:({subset:['Review threshold',5],recode:['Review threshold',5],cdf:['Threshold',5],pdf:['Evaluation point',5],inv:['Probability',.95],sign:['Median under H₀',5],wilcox:['Center under H₀',5],predict:['New X',5.05],eq1:['Margin ±',.05],eq2:['Margin ±',.05],eqp:['Margin ±',.05],boot:['Seed',27],perm:['Seed',27]})[key]}
})
export function setup(extra,columns,$,sample){
 const {cols,param,key}=extra
 $('by').hidden=cols.length<2
 $('gageExtra').parentElement.hidden=cols.length<3
 $('special').hidden=true
 $('xlabel').textContent='Second column (X)'
 $('ylabel').textContent='Input (Y)'
 $('gageExtraLabel').textContent=key==='fried'?'Block':'Third column (X₂)'
 $('param').hidden=!param
 if(param){$('nullLabel').textContent=param[0];$('target').value=param[1]}
 if(sample)cols.forEach((c,i)=>$(['response','factor','gageExtra'][i]).value=c)
}
export function guidePlus(a,columns){
 const vars=a.cols.map((c,i)=>['Y','X','X₂'][i]+' = '+esc(columns[c])).join(' · ')
 const opt=a.param?' Default '+a.param.join(' = ')+'.':''
 return '<div class="procedure"><p class="note">'+a.path+'</p><ol><li>Open the <a href="Pipe-Operations.csv" download>pipe operations worksheet</a>. Preserve its original row order.</li><li>'+vars+'. '+(a.key==='fried'?'Use X as treatment and X₂ as block. ':['mw','perm'].includes(a.key)?'Unstack Y by X for separate sample columns. ':a.key==='fisher'?'Select Fisher’s exact test under Other Stats. ':'')+a.guide+opt+'</li><li>Run the command and compare the result with the lab. Published examples may use different data, estimators or defaults.</li></ol><a target="_blank" rel="noopener" href="https://support.minitab.com/en-us/minitab/help-and-how-to/'+a.url+'">Minitab Support ↗</a></div>'
}
const sum=a=>a.reduce((s,v)=>s+v,0),avg=a=>sum(a)/a.length,sq=x=>x*x,ss=a=>{const m=avg(a);return sum(a.map(x=>sq(x-m)))},variance=a=>ss(a)/(a.length-1)
const sorted=a=>a.slice().sort((a,b)=>a-b),unique=a=>[...new Set(a)],med=a=>jStat.median(a)
const seq=n=>Array.from({length:n},(_,i)=>i)
function ranks(a){
 const b=sorted(a)
 return a.map(v=>1+(b.indexOf(v)+b.lastIndexOf(v))/2)
}
const ties=a=>sum(unique(a).map(v=>{const t=a.filter(x=>x===v).length;return t**3-t}))
const requireValue=(v,msg='Insufficient variation. Check the selected columns.')=>{if(!v)throw Error(msg)}
const show=v=>typeof v==='number'?fmt(v):esc(v??'')
export function workshop(a,rows,headers,indices,param){
 const {key:k,cols,family}=a,is=(...keys)=>keys.includes(k)
 const n=rows.length,I=seq(n),ids=indices.slice(0,cols.length)
 requireValue(n>=4&&new Set(ids).size===cols.length&&ids.every(i=>headers[i]),'Select distinct input columns and at least four rows.')
 if(a.param)requireValue(Number.isFinite(param),'Supply a finite parameter.')
 const [yn,xn,zn]=ids.map(i=>headers[i])
 const col=(j,cat)=>rows.map((r,i)=>{
  const s=r[ids[j]]?.trim()
  requireValue(s&&s!=='*'&&(cat||Number.isFinite(+s)),'Check '+headers[ids[j]]+' in row '+(i+1)+'. Supply complete '+(cat?'categories.':'numeric values.'))
  return cat?s:+s
 })
 const cat=is('bar','pie','tally','pareto','fit','chi','cross','fisher'),group=is('chi','cross','fisher','unstack','interval','store','main','interaction','mw','mood','kw','fried','eq2','perm','welch')
 const y=col(0,cat),x=ids.length>1?col(1,group):[],z=ids.length>2?col(2,k!=='multi'):[]
 const m=cat?0:avg(y),s=cat?0:Math.sqrt(variance(y)),X=I.map(i=>i+1)
 const groups=group?unique(x):[],parts=groups.map(g=>I.filter(i=>x[i]===g)),G=parts.map(p=>p.map(i=>y[i])),g=groups.length
 if(group)requireValue(g>=2&&g<=30,'Select a factor with 2–30 levels.')
 let html='',tables=[],note='',chart={x:X,y,kind:'line',xlabel:'Observation',ylabel:yn}
 const table=(title,heads,data)=>{
  tables.push([title,heads,data])
  const markup='<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+r.map(v=>'<td>'+show(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
  html+='<h3>'+esc(title)+'</h3>'+(data.length>12?'<details><summary>Inspect '+data.length+' rows</summary>'+markup+'</details>':markup)
 }
 function stats(obj,title='Statistics'){table(title,Object.keys(obj),[Object.values(obj)])}
 function test(obj,p,warning=''){
  requireValue(Number.isFinite(p))
  p=Math.max(0,Math.min(1,p))
  stats({...obj,'P-Value':p<.0005?'<0.0005':p},'Test')
  note=(p<.05?'Reject H₀ at α = 0.05.':'Insufficient evidence to reject H₀ at α = 0.05.')+' '+warning
 }
 const normalP=z=>2*jStat.normal.cdf(-Math.abs(z),0,1)
 const chiP=(v,df)=>1-jStat.chisquare.cdf(Math.max(0,v),df)
 function categories(labels,values,ylabel='Count',kind='bar'){
  requireValue(labels.length<=60,'Use at most 60 categories for this display.')
  chart={x:labels.map((_,i)=>i+1),labels,y:values,kind,xlabel:group?xn:yn,ylabel}
 }
 function transform(values,label){
  chart.y=values;chart.ylabel=label
  table('Worksheet results',['Row',yn,label],I.map(i=>[i+1,y[i],values[i]]))
 }
 function histogram(values,label){
  const lo=Math.min(...values),w=(Math.max(...values)-lo)/24||1,b=seq(24).map(()=>0)
  values.forEach(v=>b[Math.min(23,Math.floor((v-lo)/w))]++)
  chart={kind:'bar',x:b.map((_,i)=>lo+(i+.5)*w),y:b,xlabel:label,ylabel:'Frequency'}
 }
 const dist=v=>jStat.normal.cdf(v,m,s)
 if(is('rank','standard','row','calc','recode','lag','diff')){
  if(k==='standard')requireValue(s>0)
  transform(({rank:()=>ranks(y),standard:()=>y.map(v=>(v-m)/s),row:()=>y.map((v,i)=>(v+x[i])/2),calc:()=>y.map((v,i)=>v-x[i]),recode:()=>y.map(v=>+(v<param)),lag:()=>I.map(i=>i?y[i-1]:null),diff:()=>I.map(i=>i?y[i]-y[i-1]:null)})[k](),a.topic)
 }else if(is('sort','subset')){
  const order=k==='sort'?I.sort((i,j)=>y[i]-y[j]):I.filter(i=>y[i]<param)
  table('Selected rows',headers,order.map(i=>rows[i]))
  stats({Retained:order.length,Total:n})
  chart.y=order.length?order.map(i=>y[i]):y
  chart.x=chart.y.map((_,i)=>i+1)
  if(!order.length)note='No rows meet the condition. The graph shows the original data.'
 }else if(k==='stack'){
  const values=y.concat(x)
  table('Stacked worksheet',['Source','Reading'],values.map((v,i)=>[i<n?yn:xn,v]))
  chart={x:values.map((_,i)=>i+1),y:values,ylabel:'Reading',xlabel:'Stacked row',kind:'scatter'}
 }else if(k==='unstack'){
  table('Unstacked worksheet',groups,seq(Math.max(...G.map(v=>v.length))).map(i=>G.map(v=>v[i])))
  categories(groups,G.map(v=>v.length))
 }else if(k==='transpose'){
  table('Transposed worksheet',['Source',...X],[ [yn,...y],[xn,...x] ])
  chart.other=x;chart.otherName=xn
 }else if(k==='column'){
  stats({N:n,Mean:m,StDev:s,Variance:s*s,Minimum:Math.min(...y),Median:med(y),Maximum:Math.max(...y)})
  chart.refs=[m]
 }else if(is('pdf','cdf','inv')){
  requireValue(s>0)
  if(k==='inv')requireValue(param>0&&param<1,'Enter a probability between zero and one.')
  const q=k==='inv'?jStat.normal.inv(param,m,s):param,fn=k==='pdf'?v=>jStat.normal.pdf(v,m,s):dist
  stats({Mean:m,StDev:s,Value:q,[k==='pdf'?'Density':'Cumulative probability']:fn(q)})
  const axis=seq(121).map(i=>m+s*(i/15-4))
  chart={x:axis,y:axis.map(fn),xlabel:yn,ylabel:k==='pdf'?'Density':'Probability',kind:'line',mark:q}
 }else if(is('dot','stem','ecdf','prob','sym')){
  const b=sorted(y),v=unique(b),counts=v.map(t=>y.filter(w=>w===t).length)
  if(k==='dot'){chart={x:b,y:b.map((v,i)=>i-b.indexOf(v)+1),kind:'scatter',xlabel:yn,ylabel:'Stack'};table('Frequencies',[yn,'Count'],v.map((t,i)=>[t,counts[i]]))}
  if(k==='stem'){
   const stems=new Map()
   for(const t of b){const num=Math.round(Math.abs(t)*100),key=(t<0?'−':'')+Math.floor(num/10);stems.set(key,(stems.get(key)||'')+num%10+' ')}
   table('Leaf unit = 0.01 · 50 | 2 means 5.02',['Stem','Leaves'],[...stems]);histogram(y,yn)
  }
  if(k==='ecdf'){
   chart={x:b.flatMap(v=>[v,v]),y:I.flatMap(i=>[i/n,(i+1)/n]),kind:'line',xlabel:yn,ylabel:'Cumulative fraction'}
   table('Empirical distribution',[yn,'Fₙ'],v.map(t=>[t,(b.lastIndexOf(t)+1)/n]))
  }
  if(k==='prob'){
   requireValue(s>0)
   const scores=I.map(i=>jStat.normal.inv((i+.7)/(n+.4),0,1))
   chart={x:b,y:scores,kind:'scatter',xlabel:yn,ylabel:'Normal score',other:b.map(t=>(t-m)/s),otherName:'Normal fit'}
   stats({N:n,Mean:m,StDev:s})
  }
  if(k==='sym'){
   const h=seq(Math.floor(n/2)),d=h.map(i=>med(y)-b[i])
   chart={x:d,y:h.map(i=>b[n-1-i]-med(y)),kind:'scatter',xlabel:'Below median',ylabel:'Above median',other:d,otherName:'Equality'}
   stats({Median:med(y),Pairs:h.length})
  }
 }else if(is('tally','fit','bar','pie','pareto')){
  const labels=unique(y),count=v=>y.filter(t=>t===v).length
  if(k==='pareto')labels.sort((u,v)=>count(v)-count(u))
  const freq=labels.map(count),cum=freq.map((_,i)=>sum(freq.slice(0,i+1))*100/n)
  categories(labels,freq,'Count',k==='pie'?'pie':'bar')
  if(k==='pareto')chart.cumulative=cum
  table('Frequencies',[yn,'Count','Percent','Cum %'],labels.map((v,i)=>[v,freq[i],100*freq[i]/n,cum[i]]))
  if(k==='fit'){
   requireValue(freq.length>1)
   const v=sum(freq.map(o=>sq(o-n/freq.length)/(n/freq.length)))
   test({'Chi-Square':v,DF:freq.length-1,Expected:n/freq.length},chiP(v,freq.length-1),n/freq.length<5?'Small expected counts. Treat the approximation cautiously.':'H₀ assumes equal shares.')
  }
 }else if(is('chi','cross','fisher','mood')){
  const values=k==='mood'?y.map(v=>v>med(y)?'Above':'At or below'):y,levels=unique(values)
  requireValue(levels.length>=2&&levels.length<=30,'Use 2–30 response categories.')
  const cells=parts.map(p=>levels.map(l=>p.filter(i=>values[i]===l).length)),totals=levels.map((_,j)=>sum(cells.map(r=>r[j])))
  const expected=parts.map(p=>totals.map(v=>v*p.length/n))
  table('Observed counts',[xn,...levels,'Total'],cells.map((r,i)=>[groups[i],...r,parts[i].length]))
  table('Expected counts',[xn,...levels],expected.map((r,i)=>[groups[i],...r]))
  table('Row percentages',[xn,...levels],cells.map((r,i)=>[groups[i],...r.map(t=>100*t/parts[i].length)]))
  categories(groups,cells.map((r,i)=>100*r[0]/parts[i].length),'% '+levels[0])
  const df=(g-1)*(levels.length-1),v=sum(cells.map((r,i)=>sum(r.map((o,j)=>sq(o-expected[i][j])/expected[i][j]))))
  if(k==='fisher'){
   requireValue(g===2&&levels.length===2,'Fisher requires exactly two categories in each column.')
   const lf=[0];for(let i=1;i<=n;i++)lf[i]=lf[i-1]+Math.log(i)
   const choose=(n,r)=>lf[n]-lf[r]-lf[n-r],r=parts[0].length,c=totals[0]
   const logp=t=>choose(r,t)+choose(n-r,c-t)-choose(n,c),obs=logp(cells[0][0])
   let p=0
   for(let t=Math.max(0,c+r-n);t<=Math.min(r,c);t++)if(logp(t)<=obs+1e-9)p+=Math.exp(logp(t))
   test({N:n,'Table probability':Math.exp(obs)},p,'Two-sided conditional test of independence.')
  }else if(k!=='cross')test({'Chi-Square':v,DF:df},chiP(v,df),expected.flat().some(t=>t<5)?'Expected counts below five. Check the approximation.':'H₀ assumes independence.')
 }else if(is('sign','wilcox','outlier')){
  requireValue(s>0)
  if(k==='outlier'){
   const d=y.map(v=>Math.abs(v-m)/s),G=Math.max(...d),t=Math.sqrt(n*(n-2)*G*G/Math.max(1e-15,sq(n-1)-n*G*G))
   test({N:n,Row:d.indexOf(G)+1,G},2*n*jStat.studentt.cdf(-t,n-2),'Two-sided Grubbs test for one outlier.')
   chart.refs=[m]
  }else{
   const d=y.map(v=>v-param).filter(v=>v!==0),r=ranks(d.map(v=>+Math.abs(v).toPrecision(12))),pos=d.filter(v=>v>0).length
   requireValue(d.length>0)
   chart.refs=[param]
   if(k==='sign')test({Below:d.length-pos,Equal:n-d.length,Above:pos,Median:med(y)},2*jStat.binomial.cdf(Math.min(pos,d.length-pos),d.length,.5),'Exact two-sided sign test.')
   else{
    const w=sum(r.filter((_,i)=>d[i]>0)),z=Math.max(0,Math.abs(w-sum(r)/2)-.5)/Math.sqrt(sum(r.map(sq))/4)
    test({N:d.length,'W+':w,'Absolute Z':z},normalP(z),'Normal approximation for the signed ranks.')
   }
  }
 }else if(is('interval','store','main','interaction','welch','mw','kw','fried')){
  requireValue(G.every(v=>v.length>1),'Each level needs at least two readings.')
  const means=G.map(avg),ns=G.map(v=>v.length),vs=G.map(variance),margin=ns.map((v,i)=>jStat.studentt.inv(.975,v-1)*Math.sqrt(vs[i]/v))
  table('Descriptive statistics',[xn,'N','Mean','StDev','Median','Lower 95%','Upper 95%'],G.map((v,i)=>[groups[i],v.length,means[i],Math.sqrt(vs[i]),med(v),means[i]-margin[i],means[i]+margin[i]]))
  categories(groups,means,'Mean '+yn,k==='main'?'line':'scatter')
  if(is('interval','welch','store'))chart.margin=margin
  if(k==='main')chart.refs=[m]
  if(k==='interaction'){
   const levels=unique(z)
   requireValue(levels.length===2,'Select a second factor with two levels.')
   const values=levels.map(l=>parts.map(p=>avg(p.filter(i=>z[i]===l).map(i=>y[i]))))
   requireValue(values.flat().every(Number.isFinite),'Supply every factor combination.')
   chart.kind='line';chart.y=values[0];chart.other=values[1];chart.otherName=levels[1];chart.primary=levels[0]
   table('Cell means',[xn,...levels],groups.map((v,i)=>[v,values[0][i],values[1][i]]))
  }
  if(k==='welch'){
   requireValue(vs.every(v=>v>0))
   const w=vs.map((v,i)=>ns[i]/v),W=sum(w),mw=sum(means.map((v,i)=>w[i]*v))/W
   const t=sum(w.map((v,i)=>sq(1-v/W)/(ns[i]-1)))/(g*g-1),df=1/(3*t)
   const F=sum(means.map((v,i)=>w[i]*sq(v-mw)))/(g-1)/(1+2*(g-2)*t)
   test({F,DF1:g-1,DF2:df},1-jStat.centralF.cdf(F,g-1,df),'H₀ assumes equal means.')
  }
  if(is('mw','kw','fried')){
   let r=ranks(y),corr=1-ties(y)/(n**3-n)
   if(k==='fried'){
    const blocks=unique(z)
    corr=1
    for(const b of blocks){
     const p=I.filter(i=>z[i]===b)
     requireValue(p.length===g&&unique(p.map(i=>x[i])).length===g,'Use one response per treatment and block.')
     const vals=p.map(i=>y[i]),br=ranks(vals)
     corr-=ties(vals)/(blocks.length*(g**3-g))
     p.forEach((i,j)=>r[i]=br[j])
    }
   }
   requireValue(corr>1e-10)
   const R=parts.map(p=>sum(p.map(i=>r[i])))
   categories(groups,R.map((v,i)=>v/ns[i]),'Mean rank')
   table('Ranks',[xn,'Sum','Mean'],groups.map((v,i)=>[v,R[i],R[i]/ns[i]]))
   if(k==='mw'){
    requireValue(g===2,'Select two independent groups.')
    const u=R[0]-ns[0]*(ns[0]+1)/2,prod=ns[0]*ns[1]
    test({W:R[0],U:u},normalP(Math.max(0,Math.abs(u-prod/2)-.5)/Math.sqrt(prod*(n+1)*corr/12)),'Two-sided normal approximation.')
   }else{
    const h=Math.max(0,(k==='fried'?12*sum(R.map(sq))/(n*(g+1))-3*n/g*(g+1):12*sum(R.map((v,i)=>v*v/ns[i]))/(n*(n+1))-3*(n+1))/corr)
    test({[k==='fried'?'S':'H']:h,DF:g-1},chiP(h,g-1),'Tie-adjusted chi-square approximation.')
   }
  }
 }else if(is('eq1','eq2','eqp')){
  requireValue(param>0,'Specify a positive equivalence margin.')
  let d,df=n-1,se
  if(k==='eq2'){
   requireValue(g===2&&G.every(v=>v.length>=2),'Use two groups with at least two observations each.')
   const q=G.map(v=>variance(v)/v.length)
   d=avg(G[0])-avg(G[1]);se=Math.sqrt(sum(q));df=sq(sum(q))/sum(q.map((v,i)=>v*v/(G[i].length-1)))
  }else{
   const v=y.map((t,i)=>t-(k==='eq1'?5:x[i]))
   d=avg(v);se=Math.sqrt(variance(v)/n)
  }
  requireValue(se>0)
  const lo=(d+param)/se,hi=(d-param)/se,p1=jStat.studentt.cdf(-lo,df),p2=jStat.studentt.cdf(hi,df),half=jStat.studentt.inv(.95,df)*se
  stats({Difference:d,SE:se,DF:df,'Lower 90%':d-half,'Upper 90%':d+half})
  table('Two one-sided tests',['Alternative','T','P-Value'],[['Difference > '+(-param),lo,p1],['Difference < '+param,hi,p2]])
  note=(Math.max(p1,p2)<.05?'Equivalence demonstrated':'Equivalence not established')+' at α = 0.05. '+(g?groups[0]+' minus '+groups[1]+'.':'')
  chart={x:[1],labels:['Difference'],y:[d],margin:[half],refs:[-param,param],kind:'scatter',ylabel:'90% interval',xlabel:'Equivalence margins'}
 }else if(is('boot','perm')){
  requireValue(Number.isSafeInteger(param),'Enter an integer seed.')
  let state=param>>>0
  const random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
  if(k==='perm')requireValue(g===2,'Select two independent groups.')
  const observed=k==='boot'?m:avg(G[0])-avg(G[1])
  const vals=sorted(seq(2000).map(()=>{
   if(k==='boot')return avg(I.map(()=>y[Math.floor(random()*n)]))
   const v=y.slice()
   for(let i=n-1;i>0;i--){const j=Math.floor(random()*(i+1));[v[i],v[j]]=[v[j],v[i]]}
   return avg(v.slice(0,G[0].length))-avg(v.slice(G[0].length))
  }))
  histogram(vals,k==='boot'?'Resampled mean':'Permuted difference')
  if(k==='boot')stats({Mean:m,SE:Math.sqrt(variance(vals)),'Lower 95%':vals[49],'Upper 95%':vals[1949],Seed:param})
  else test({Difference:observed,Shuffles:2000,Seed:param},(1+vals.filter(t=>Math.abs(t)>=Math.abs(observed)-1e-12).length)/2001,'Monte Carlo result for exchangeable observations.')
 }else if(is('ewma','cusum','mac')){
  const sigma=avg(y.slice(1).map((v,i)=>Math.abs(v-y[i])))/1.128
  requireValue(sigma>0)
  let level=m,up=0,down=0
  const neg=[],stat=y.map((v,i)=>{
   if(k==='mac')return avg(y.slice(Math.max(0,i-2),i+1))
   if(k==='ewma')return level=.2*v+.8*level
   const d=(v-m)/sigma
   down=Math.min(0,down+d+.5);neg.push(down)
   return up=Math.max(0,up+d-.5)
  })
  const center=k==='cusum'?0:m,dist=X.map(t=>k==='cusum'?5:3*sigma*(k==='mac'?1/Math.sqrt(Math.min(3,t)):Math.sqrt((1-.8**(2*t))/9)))
  const high=dist.map(d=>center+d),low=dist.map(d=>center-d)
  const signals=I.filter(i=>stat[i]>high[i]||(neg[i]??stat[i])<low[i])
  chart={...chart,y:stat,high,low,refs:[center],signals,ylabel:a.topic}
  if(neg.length){chart.other=neg;chart.otherName='Lower sum'}
  stats({'Process mean':m,'Within σ':sigma,Signals:signals.length})
  table('Chart data',['Sample','Statistic',...(neg.length?['Lower sum']:[]),'Lower','Upper'],I.map(i=>[i+1,stat[i],...(neg.length?[neg[i]]:[]),low[i],high[i]]))
  note=signals.length?'Investigate samples '+signals.map(i=>i+1).join(', ')+'.':'No limit crossings under these settings.'
 }else if(is('acf','pacf','ccf')){
  const other=k==='ccf'?x:y,b=avg(other),den=Math.sqrt(ss(y)*ss(other)),h=Math.min(24,Math.floor(n/4))
  requireValue(den>0)
  const corr=l=>sum(I.map(i=>i-l<0||i-l>=n?0:(y[i]-m)*(other[i-l]-b)))/den
  const lags=k==='ccf'?seq(2*h+1).map(i=>i-h):X.slice(0,h),r=lags.map(corr)
  let phi=[]
  const vals=k!=='pacf'?r:r.map((v,i)=>{
   const denom=1-sum(phi.map((t,j)=>t*r[j]))
   requireValue(denom>1e-12)
   const last=(v-sum(phi.map((t,j)=>t*r[i-j-1])))/denom
   phi=[...phi.map((t,j)=>t-last*phi[i-j-1]),last]
   return last
  })
  const limit=1.96/Math.sqrt(n)
  chart={x:lags,y:vals,kind:'bar',xlabel:'Lag',ylabel:a.topic,refs:[-limit,limit]}
  table('Lag statistics',['Lag','Coefficient'],lags.map((v,i)=>[v,vals[i]]))
  note='Approximate individual white-noise reference limits ±'+fmt(limit)+'. Inspect multiple lags cautiously.'
 }else if(is('trend','ma','ses','des','decomp','winters')){
  let fit=[],forecast
  if(k==='trend'){
   const slope=sum(X.map((v,i)=>(v-avg(X))*(y[i]-m)))/ss(X),b=m-slope*avg(X)
   fit=X.map(v=>b+slope*v);forecast=b+slope*(n+1)
   stats({Intercept:b,Slope:slope},'Linear trend')
  }else if(k==='ma'){
   fit=I.map(i=>i<3?null:avg(y.slice(i-3,i)));forecast=avg(y.slice(-3))
  }else if(k==='decomp'){
   requireValue(n>=12,'Supply three or more complete four-period cycles.')
   const centered=I.map(i=>i<2||i>n-3?null:(avg(y.slice(i-2,i+2))+avg(y.slice(i-1,i+3)))/2)
   const raw=seq(4).map(j=>avg(I.filter(i=>centered[i]!=null&&i%4===j).map(i=>y[i]-centered[i])))
   const seasonal=raw.map(v=>v-avg(raw)),adj=y.map((v,i)=>v-seasonal[i%4])
   const slope=sum(I.map((v,i)=>(v-avg(I))*(adj[i]-avg(adj))))/ss(I)
   fit=I.map(i=>avg(adj)+slope*(i-avg(I))+seasonal[i%4]);forecast=avg(adj)+slope*(n-avg(I))+seasonal[n%4]
   stats(Object.fromEntries(seasonal.map((v,i)=>['Season '+(i+1),v])),'Seasonal components')
  }else{
   const start=k==='ses'?1:k==='des'?2:8
   requireValue(n>start,'Supply more than two complete cycles.')
   let t=start===1?0:start===2?y[1]-y[0]:(avg(y.slice(4,8))-avg(y.slice(0,4)))/4
   let level=start===8?avg(y.slice(4,8))+1.5*t:y[start-1]
   const seasonal=seq(4).map(i=>start===8?y[i]-avg(y.slice(0,4))-(i-1.5)*t:0)
   fit=I.map(i=>{
    if(i<start)return null
    const pred=level+t+seasonal[i%4],old=level
    level=.2*(y[i]-seasonal[i%4])+.8*(level+t)
    if(start>1)t=.2*(level-old)+.8*t
    if(start===8)seasonal[i%4]=.2*(y[i]-level)+.8*seasonal[i%4]
    return pred
   })
   forecast=level+t+seasonal[n%4]
  }
  const errors=I.filter(i=>fit[i]!=null).map(i=>y[i]-fit[i])
  stats({Period:n+1,Forecast:forecast,MAD:avg(errors.map(Math.abs)),MSD:avg(errors.map(sq))},'Next period and in-sample errors')
  chart.other=fit;chart.otherName='Fitted'
  table('Model history',['Period','Actual','Fit','Residual'],I.map(i=>[i+1,y[i],fit[i],fit[i]==null?null:y[i]-fit[i]]))
 }else if(is('cov','multi','diag','predict','pca','km')){
  const mx=avg(x),vx=variance(x),cov=sum(x.map((v,i)=>(v-mx)*(y[i]-m)))/(n-1)
  chart={x,y,xlabel:xn,ylabel:yn,kind:'scatter'}
  if(k==='cov')table('Covariance matrix',['Variable',xn,yn],[[xn,vx,cov],[yn,cov,s*s]])
  else if(is('pca','km')){
   requireValue(vx>0&&s>0)
   const points=I.map(i=>[(x[i]-mx)/Math.sqrt(vx),(y[i]-m)/s])
   if(k==='pca'){
    const r=cov/Math.sqrt(vx)/s,sign=r<0?-1:1
    const scores=points.map(([u,v])=>[(u+sign*v)/Math.SQRT2,(u-sign*v)/Math.SQRT2])
    table('Eigenanalysis',['Component','Eigenvalue','Proportion',xn,yn],[1,-1].map((q,i)=>[i+1,1+q*Math.abs(r),(1+q*Math.abs(r))/2,1/Math.SQRT2,q*sign/Math.SQRT2]))
    chart={x:scores.map(p=>p[0]),y:scores.map(p=>p[1]),kind:'scatter',xlabel:'PC1',ylabel:'PC2'}
   }else{
    const d=(p,q)=>sq(p[0]-q[0])+sq(p[1]-q[1])
    let centers=[points[0],points.reduce((a,b)=>d(b,points[0])>d(a,points[0])?b:a)],labels=[]
    for(let it=0;it<100;it++){
     const next=points.map(p=>+(d(p,centers[1])<d(p,centers[0])))
     if(next.every((l,i)=>l===labels[i]))break
     labels=next
     requireValue(unique(labels).length===2)
     centers=[0,1].map(l=>[0,1].map(j=>avg(points.filter((_,i)=>labels[i]===l).map(p=>p[j]))))
    }
    chart.classes=labels
    table('Standardized centroids',['Cluster','N',xn,yn],centers.map((c,i)=>[i+1,labels.filter(v=>v===i).length,...c]))
    table('Membership',['Row','Cluster'],labels.map((v,i)=>[i+1,v+1]))
   }
  }else{
   requireValue(vx>0&&s>0)
   const A=I.map(i=>[1,x[i],...(k==='multi'?[z[i]]:[])]),p=A[0].length,df=n-p
   const dot=(a,b)=>sum(a.map((v,i)=>v*b[i])),cols=seq(p).map(j=>A.map(r=>r[j])),xtx=cols.map(c=>cols.map(b=>dot(c,b)))
   requireValue(Math.abs(jStat.det(xtx))>1e-10,'Predictors must vary independently.')
   const inv=jStat.inv(xtx),rhs=cols.map(c=>dot(c,y)),beta=inv.map(r=>dot(r,rhs))
   const leverage=r=>dot(r,inv.map(v=>dot(v,r))),fits=A.map(r=>dot(r,beta)),e=y.map((v,i)=>v-fits[i]),mse=sum(e.map(sq))/df
   requireValue(mse>1e-20)
   table('Coefficients',['Term','Coef','SE Coef','T','P-Value'],beta.map((v,i)=>{
    const se=Math.sqrt(mse*inv[i][i]),t=v/se
    return [['Constant',xn,zn][i],v,se,t,2*jStat.studentt.cdf(-Math.abs(t),df)]
   }))
   stats({S:Math.sqrt(mse),'R-sq (%)':100*(1-mse*df/ss(y)),DF:df},'Model summary')
   chart={x:fits,y:e,kind:'scatter',xlabel:'Fitted value',ylabel:'Residual',refs:[0]}
   if(k==='predict'){
    const r=[1,param],fit=dot(beta,r),h=leverage(r),t=jStat.studentt.inv(.975,df)*Math.sqrt(mse)
    stats({X:param,Fit:fit,'Lower CI':fit-t*Math.sqrt(h),'Upper CI':fit+t*Math.sqrt(h),'Lower PI':fit-t*Math.sqrt(1+h),'Upper PI':fit+t*Math.sqrt(1+h)},'95% intervals')
    if(param<Math.min(...x)||param>Math.max(...x))note='Extrapolation. The chosen X lies outside the observed range.'
   }
   table('Diagnostics',['Row','Fit','Residual','Leverage','Cook D'],A.map((r,i)=>{const h=leverage(r);return [i+1,fits[i],e[i],h,sq(e[i])*h/(p*mse*sq(1-h))]}))
  }
 }else if(k==='series')stats({N:n,First:y[0],Last:y[n-1],Mean:m})
 else throw Error('Unknown method.')
 note=note||a.guide
 return {summary:n+' observations · '+family,html:html+'<p class="note">'+esc(note)+'</p>',note,chart,tables}
}

export function figure({chart:c},title,color){
 const {x,y,kind,other,margin,labels,refs=[],high=[],low=[]}=c
 const orange='#b44816',green='#137854',red='#b6222b'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 448" role="img" aria-label="'+esc(title)+'" font-family="Arial" font-size="13" fill="#223547"><rect width="820" height="448" fill="white"/>'
 function text(x,y,str,sz=13,anchor='middle',fill='#223547'){svg+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+sz+'" fill="'+fill+'">'+esc(str)+'</text>'}
 function line(x,y,u,v,stroke,w=1){svg+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'}
 text(410,28,title.slice(0,73),19)
 if(kind==='pie'){
  let start=-Math.PI/2
  const total=sum(y)
  y.forEach((v,i)=>{
   const end=start+2*Math.PI*v/total,hue='hsl('+((205+137*i)%360)+',58%,43%)'
   const point=t=>[260+158*Math.cos(t),235+158*Math.sin(t)].join(' ')
   svg+=v===total?'<circle cx="260" cy="235" r="158" fill="'+color+'"/>':'<path fill="'+hue+'" stroke="white" d="M260 235L'+point(start)+'A158 158 0 '+(v>total/2?1:0)+' 1 '+point(end)+'Z"><title>'+esc(labels[i])+'</title></path>'
   if(i<16)text(473,75+21*i,labels[i].slice(0,25)+' · '+(100*v/total).toFixed(1)+'%',14,'start',v===total?color:hue)
   start=end
  })
  return svg+'</svg>'
 }
 const values=[...y,...(other||[]),...refs,...high,...low].filter(Number.isFinite)
 if(margin)y.forEach((v,i)=>values.push(v-margin[i],v+margin[i]))
 if(kind==='bar')values.push(0)
 const min=Math.min(...values),max=Math.max(...values),pad=(max-min||Math.abs(max)||1)*.09
 const bottom=kind==='bar'&&min>=0?0:min-pad,top=c.cumulative?sum(y):max+pad
 const x0=Math.min(...x),x1=Math.max(...x),gap=labels?.length||kind==='bar'?(x1-x0||1)/Math.max(1,x.length-1)*.55:(x1-x0||1)*.035
 const X=t=>99+620*(t-x0+gap)/(x1-x0+2*gap),Y=t=>355-285*(t-bottom)/(top-bottom)
 const short=v=>Number(v.toPrecision(4))
 svg+='<rect x="99" y="70" width="620" height="285" fill="none" stroke="#7e8b95"/>'
 for(let j=0;j<=5;j++){
  const t=bottom+(top-bottom)*j/5
  line(99,Y(t),719,Y(t),'#dde2e9');text(90,Y(t)+4,short(t),12,'end')
  if(c.cumulative)text(729,Y(t)+4,j*20+'%',12,'start')
 }
 const ticks=unique(sorted(x)),stride=Math.max(1,Math.ceil(ticks.length/(labels?7:9)))
 ticks.forEach((t,i)=>{if(i%stride===0)text(X(t),377,labels?String(labels[i]).slice(0,11):short(t),12)})
 text(410,411,c.xlabel.slice(0,72),15)
 svg+='<text transform="translate(20 215) rotate(-90)" text-anchor="middle">'+esc(c.ylabel.slice(0,38))+'</text>'
 refs.forEach(v=>line(99,Y(v),719,Y(v),refs.length>1?red:green,1.5))
 if(c.mark>=x0&&c.mark<=x1)line(X(c.mark),70,X(c.mark),355,orange,2)
 const path=(a,t)=>{svg+='<polyline fill="none" stroke="'+t+'" stroke-width="1.8" points="'+a.map((v,i)=>v==null?'':X(x[i])+','+Y(v)).join(' ')+'"/>'}
 if(kind==='line')path(y,color)
 if(high.length){path(high,red);path(low,red)}
 const flags=new Set(c.signals)
 y.forEach((v,i)=>{
  if(v==null)return
  const a=X(x[i]),b=Y(v),w=500/x.length
  const tip='<title>'+esc(labels?.[i]??fmt(x[i]))+' · '+fmt(v)+'</title>'
  if(margin)for(const sign of [-1,1]){
   const t=Y(v+sign*margin[i]);line(a,b,a,t,color,2);line(a-7,t,a+7,t,color,2)
  }
  if(kind==='bar')svg+='<rect x="'+(a-w/2)+'" y="'+Math.min(b,Y(0))+'" width="'+w+'" height="'+Math.abs(Y(0)-b)+'" fill="'+color+'">'+tip+'</rect>'
  else if(flags.has(i))svg+='<rect x="'+(a-4)+'" y="'+(b-4)+'" width="8" height="8" fill="'+red+'">'+tip+'</rect>'
  else if(x.length<200||kind==='scatter')svg+='<circle cx="'+a+'" cy="'+b+'" r="3" fill="'+(c.classes?.[i]?orange:color)+'">'+tip+'</circle>'
 })
 if(other||c.classes||c.cumulative){
  if(other)path(other,orange)
  if(c.cumulative)path(c.cumulative.map(v=>v*top/100),orange)
  text(296,54,String(c.primary||(c.classes?'Cluster 1':c.ylabel)).slice(0,26),13,'middle',color)
  text(515,54,String(c.otherName||(c.classes?'Cluster 2':'Cumulative %')).slice(0,26),13,'middle',orange)
 }
 return svg+'</svg>'
}
