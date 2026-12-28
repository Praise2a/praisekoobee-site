const sum=v=>v.reduce((s,x)=>s+x,0),mean=v=>sum(v)/v.length,sq=x=>x*x
const ss=v=>sum(v.map(x=>sq(x-mean(v))))
const dot=(x,y)=>sum(x.map((v,i)=>v*y[i]))
const check=(ok,message)=>{if(!ok)throw Error(message)}
export const advanced={
 nested2:'Nested lot (X₂)',fixed2:'Second factor (X₂)',adjust:'Covariate (X₂)',randomBlock:'Random block (X₂)',multiY:'Second response (Y₂)'
}
export function anova(k,y,x,z,yn,xn,zn,table,stats){
 const n=y.length,I=y.map((_,i)=>i),levels=v=>[...new Set(v)]
 const A=levels(x),a=A.length,idx=A.map(t=>I.filter(i=>x[i]===t))
 const m=mean(y),means=idx.map(r=>mean(r.map(i=>y[i])))
 const within=sum(idx.map(r=>ss(r.map(i=>y[i]))))
 const between=sum(idx.map((r,j)=>r.length*sq(means[j]-m)))
 const F=(num,d1,den,d2)=>{
  check(den>0&&d2>0,'The reference mean square must be positive. Check replication and measurement resolution.')
  const f=(num/d1)/(den/d2)
  return [f,jStat.centralF.cdf(1/Math.max(f,1e-100),d2,d1)]
 }
 const effects=[]
 const dec=(x,d=3)=>x===undefined?'':x.toFixed(d)
 const pct=x=>dec(100*x,2)+'%'
 const factors=[[xn,k==='nested2'?'Random':'Fixed',a,A.join(', ')]]
 if(!['adjust','multiY'].includes(k))factors.push([zn,k==='fixed2'?'Fixed':'Random',levels(z).length,levels(z).join(', ')])
 if(k!=='nested2')table('Factor Information',['Factor','Type','Levels','Values'],factors)
 let leverage,summary

 const term=(label,v,d,den,df,ref='Error')=>effects.push([label,d,v,v/d,...F(v,d,den,df),ref])
 let fitted,decision,chart
 const scatter=(x,y,xlabel,ylabel)=>({x,y,xlabel,ylabel,kind:'scatter'})
 check(idx.every(r=>r.length>=2),'Include at least two readings per group.')
 if(k==='multiY'){
  check(a===2&&n>3,'This two-response Hotelling test requires two independent groups.')
  const mz=idx.map(r=>mean(r.map(i=>z[i])))
  const zz=sum(idx.map(r=>ss(r.map(i=>z[i]))))
  const yz=sum(idx.map((r,j)=>sum(r.map(i=>(y[i]-means[j])*(z[i]-mz[j])))))
  const det=within*zz-yz*yz
  check(det>1e-12*within*zz,'Responses need independent residual variation.')
  const d=means[0]-means[1],e=mz[0]-mz[1]
  const t=(n-2)*idx[0].length*idx[1].length/n*(zz*d*d-2*yz*d*e+within*e*e)/det
  const f=t*(n-3)/(2*(n-2)),p=jStat.centralF.cdf(1/Math.max(f,1e-100),n-3,2)
  const root=t/(n-2)
  table('MANOVA Tests for '+xn,['Test','Criterion','F','Num DF','Denom DF','P'],[['Wilks’',1/(1+root)],['Lawley-Hotelling',root],['Pillai’s',root/(1+root)],['Roy’s',root]].map(([name,v],i)=>[name,dec(v,5),...(i===3?['','','','']:[dec(f),2,n-3,dec(p)])]))
  table('Mean vectors',[xn,'N',yn,zn,'Graph'],A.map((v,i)=>[v,idx[i].length,means[i],mz[i],i?'Orange':'Blue']))
  chart={...scatter(y,z,yn,zn),classes:x.map(v=>v===A[1])}
  decision=(p<.05?'Evidence of a joint mean difference. Investigate individual responses with multiplicity control.':'Insufficient evidence of a joint difference. This does not establish equivalence.')+' Check equal covariance matrices and multivariate normality.'
 }else if(k==='adjust'){
  const mz=idx.map(r=>mean(r.map(i=>z[i]))),mz0=mean(z)
  const center=v=>I.map(i=>v[i]-mean(v))
  const w=I.map(i=>z[i]-mz[A.indexOf(x[i])]),xx=dot(w,w)
  check(xx>0&&n>a+1,'Vary the covariate within treatments and supply residual degrees of freedom.')
  const slope=dot(w,y)/xx,adj=means.map((v,j)=>v+slope*(mz0-mz[j]))
  fitted=I.map(i=>adj[A.indexOf(x[i])]+slope*(z[i]-mz0))
  const error=sum(I.map(i=>sq(y[i]-fitted[i]))),df=n-a-1
  const reduced=ss(y)-sq(dot(center(z),center(y)))/ss(z)
  term(xn,Math.max(0,reduced-error),a-1,error,df)
  term(zn,sq(slope)*xx,1,error,df)
  effects.push(['Error',df,error,error/df])
  leverage=I.map(i=>1/idx[A.indexOf(x[i])].length+sq(w[i])/xx)
  stats({'Common slope':slope,'Reference X₂':mz0,'S':Math.sqrt(error/df)},'Covariate model')
  table('Adjusted means',[xn,'Raw mean','Adjusted mean','Support'],A.map((v,j)=>{
   const values=idx[j].map(i=>z[i])
   return [v,means[j],adj[j],Math.min(...values)<=mz0&&mz0<=Math.max(...values)?'In range':'Extrapolation']
  }))
  decision='Check parallel slopes and overlap of the covariate ranges before comparing adjusted means.'
 }else{
  const nested=k==='nested2',mixed=k==='randomBlock',B=levels(z)
  const cells=idx.map(r=>(nested?levels(r.map(i=>z[i])):B).map(v=>r.filter(i=>z[i]===v)))
  const b=cells[0].length,r=cells[0][0].length
  check(b>=2&&r>=(mixed?1:2)&&cells.every(row=>row.length===b&&row.every(c=>c.length===r)),'Use a balanced design with equal replication in every cell. Fixed and nested studies need at least two replicates.')
  const cm=cells.map(row=>row.map(c=>mean(c.map(i=>y[i]))))
  const bm=cm[0].map((_,j)=>mean(cm.map(row=>row[j])))
  const sB=nested?sum(cm.map((row,i)=>sum(row.map(v=>r*sq(v-means[i]))))):sum(bm.map(v=>a*r*sq(v-m)))
  fitted=Array(n)
  cells.forEach((row,i)=>row.forEach((c,j)=>c.forEach(t=>fitted[t]=mixed?means[i]+bm[j]-m:cm[i][j])))
  const error=sum(I.map(i=>sq(y[i]-fitted[i]))),df=mixed?n-a-b+1:n-a*b
  term(xn,between,a-1,nested?sB:error,nested?a*(b-1):df,nested?zn+'('+xn+')':'Error')
  term(nested?zn+'('+xn+')':zn,sB,nested?a*(b-1):b-1,error,df)
  if(!mixed&&!nested){
   const interaction=sum(cm.map((row,i)=>sum(row.map((v,j)=>r*sq(v-means[i]-bm[j]+m)))))
   term(xn+' × '+zn,interaction,(a-1)*(b-1),error,df)
  }
  effects.push(['Error',df,error,error/df])
  if(!mixed)leverage=I.map(()=>1/r)
  if(mixed){
   const v=error/df,ms=sB/(b-1),comp=(ms-v)/(a*r)
   check(comp>0,'The block variance is on the boundary. Use desktop REML for the constrained fit.')
   const se=Math.sqrt(2*(sq(ms)/(b-1)+sq(v)/df))/(a*r)
   const parts=[[zn,comp,se],['Error',v,v*Math.sqrt(2/df)]]
   table('Variance Components',['Source','Var','% of Total','SE Var','Z-Value','P-Value'],[...parts.map(([name,value,sd])=>[name,dec(value,6),pct(value/(comp+v)),dec(sd,6),dec(value/sd,6),dec(jStat.normal.cdf(-value/sd,0,1))]),['Total',dec(comp+v,6),'','','','']])
   table('Tests of Fixed Effects',['Term','DF Num','DF Den','F-Value','P-Value'],[[xn,a-1,df,dec(effects[0][4],2),dec(effects[0][5])]])
   fitted=I.map(i=>means[A.indexOf(x[i])]+(1-v/ms)*(bm[B.indexOf(z[i])]-m))
   const rss=sum(I.map(i=>sq(y[i]-fitted[i])))
   summary=[dec(Math.sqrt(v),6),pct(1-rss/ss(y)),pct(1-rss*(n-1)/df/ss(y))]
  }
  if(nested){
   const v=error/df,comp=(effects[1][3]-v)/(nested?r:a*r)
   const components=[[zn,comp],['Error',v]]
   if(nested)components.unshift([xn,(effects[0][3]-effects[1][3])/(b*r)])
   table('Variance components · method of moments',['Source','Variance','Interpretation'],components.map(([name,value])=>[name,value,value<0?'Boundary estimate · refit before use':'Estimated']))
  }
  table('Cell means',[xn,zn,'N','Mean'],cells.flatMap((row,i)=>row.map((c,j)=>[A[i],z[c[0]],r,cm[i][j]])))
  decision=nested?'Compare the parent factor with variation among nested lots. Investigate the largest variance component first.':mixed?'The fixed factor is tested after blocking. Balanced REML uses a random intercept and no interaction. The plot shows conditional residuals.':'Interpret the interaction before the main effects. Compare cell means if the interaction is significant.'
 }
 if(fitted){
  effects.push(['Total',n-1,ss(y)])
  const nested=k==='nested2'
  if(k!=='randomBlock')table(nested?'Analysis of Variance for '+yn:'Analysis of Variance',nested?['Source','DF','SS','MS','F','P']:['Source','DF','Adj SS','Adj MS','F-Value','P-Value'],effects.map(([name,d,s,ms,f,p])=>[name,d,dec(s,4),dec(ms,4),dec(f,nested?3:2),dec(p)]))
  if(summary)table('Model Summary',['S','R-sq','R-sq(adj)'],[summary])
  if(leverage&&!nested){
   const [,df,rss]=effects.at(-2)
   const press=sum(I.map(i=>sq((y[i]-fitted[i])/(1-leverage[i]))))
   table('Model Summary',['S','R-sq','R-sq(adj)','R-sq(pred)'],[[dec(Math.sqrt(rss/df),5),pct(1-rss/ss(y)),pct(1-rss*(n-1)/df/ss(y)),Number.isFinite(press)?pct(Math.max(0,1-press/ss(y))):'*']])
  }
  chart=scatter(fitted,I.map(i=>y[i]-fitted[i]),'Fitted value','Residual')
  chart.refs=[0]
  decision+=' At α = 0.05, '+(effects[0][5]<.05?'the first factor is significant.':'there is insufficient evidence for the first factor.')+' Inspect residuals for changing spread and unusual observations.'
 }
 return {chart,note:decision}
}
