const sum=v=>v.reduce((s,x)=>s+x,0),mean=v=>sum(v)/v.length,sq=x=>x*x,dot=(u,v)=>sum(u.map((x,i)=>x*v[i]))
const dec=(v,d=5)=>Number.isFinite(v)?v.toFixed(d):'*'
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
function inv(M){
 const m=M.map((r,i)=>r.concat(r.map((_,j)=>+(i===j))))
 m.forEach((_,i)=>{
  let k=i
  for(let j=i+1;j<m.length;j++)if(Math.abs(m[j][i])>Math.abs(m[k][i]))k=j
  ;[m[i],m[k]]=[m[k],m[i]]
  const p=m[i][i]
  check(Number.isFinite(p)&&Math.abs(p)>1e-12,'Singular model. Check predictor spread, collinearity and separation.')
  m[i]=m[i].map(x=>x/p)
  m.forEach((r,j)=>{if(i!==j)m[j]=r.map((x,t)=>x-r[i]*m[i][t])})
 })
 return m.map(r=>r.slice(m.length))
}
const mul=(M,x)=>M.map(r=>dot(r,x))
function ls(cols,y){
 const cov=inv(cols.map(c=>cols.map(d=>dot(c,d)))),coef=mul(cov,cols.map(c=>dot(c,y)))
 const fitted=y.map((_,i)=>dot(coef,cols.map(c=>c[i]))),res=y.map((v,i)=>v-fitted[i])
 return {cov,coef,fitted,res,rss:dot(res,res)}
}
export const regress=['selection','saturate','ordinal3','nominal3']
export function regression(k,y,x,z,yn,xn,zn,table,param){
 const n=y.length,I=y.map((_,i)=>i),order=I.slice().sort((a,b)=>x[a]-x[b])
 check(n>=8&&new Set(x).size>=3,'Use at least eight rows and three distinct predictor values.')
 const series=v=>order.map(i=>v[i])
 const chart={x:series(x),xlabel:xn,ylabel:yn,kind:'scatter'}
 if(k==='selection'){
  check(param>0&&param<1,'Choose an entry and removal alpha between zero and one.')
  const cols=[I.map(()=>1),x,z],names=['Constant',xn,zn],fit=ids=>ls(ids.map(i=>cols[i]),y)
  const full=fit([0,1,2]),nullRSS=fit([0]).rss
  check(full.rss>1e-14*nullRSS&&nullRSS>0,'Supply response variation beyond a perfect fit.')
  const p=(small,big,df)=>jStat.centralF.cdf(big.rss/Math.max(1e-30,(small.rss-big.rss)*df),df,1)
  let ids=[0],model=fit(ids)
  const steps=[]
  for(let i=0;i<5;i++){
   const remove=ids.slice(1).map(j=>[j,p(fit(ids.filter(t=>t!==j)),model,n-ids.length)]).sort((a,b)=>b[1]-a[1])[0]
   const add=[1,2].filter(j=>!ids.includes(j)).map(j=>[j,p(model,fit([...ids,j]),n-ids.length-1)]).sort((a,b)=>a[1]-b[1])[0]
   const drop=remove&&remove[1]>param
   if(!drop&&(!add||add[1]>param))break
   const [j,pv]=drop?remove:add
   ids=drop?ids.filter(t=>t!==j):[...ids,j];model=fit(ids)
   steps.push([i+1,drop?'Removed':'Entered',names[j],dec(pv,3),dec(100*(1-model.rss/nullRSS),2)+'%'])
  }
  const df=n-ids.length,s=Math.sqrt(model.rss/df)
  table('Stepwise Selection of Terms',['Step','Action','Term','P-Value','R-sq'],steps.length?steps:[[0,'No terms entered','','','0%']])
  table('Model Summary',['S','R-sq','R-sq(adj)'],[[dec(s),dec(100*(1-model.rss/nullRSS),2)+'%',dec(100*(1-(n-1)*sq(s)/nullRSS),2)+'%']])
  table('Coefficients',['Term','Coef','SE Coef','T-Value','P-Value'],ids.map((j,i)=>{
   const b=model.coef[i],se=s*Math.sqrt(model.cov[i][i])
   return [names[j],dec(b),dec(se),dec(b/se,2),dec(2*jStat.studentt.cdf(-Math.abs(b/se),df),3)]
  }))
  return {chart:{kind:'scatter',x:model.fitted,y:model.res,xlabel:'Fitted Value',ylabel:'Residual',refs:[0]},note:'Alpha to enter and remove = '+param+'. Retained predictors: '+(ids.slice(1).map(i=>names[i]).join(', ')||'none')+'. Selection can exaggerate significance. Validate prediction error on independent coils.'}
 }
 if(k==='saturate'){
  check(x.every(v=>v>=0)&&param>0&&Math.max(...y)>0,'Use nonnegative exposure and a positive starting rate and response maximum.')
  let b=[Math.max(...y),param],iter=0,fit
  const evaluate=b=>{
   const e=x.map(v=>Math.exp(-b[1]*v)),a=e.map(v=>1-v),r=y.map((v,i)=>v-b[0]*a[i])
   return {r,a,e,rss:dot(r,r)}
  }
  for(;iter<200;iter++){
   const m=evaluate(b)
   fit=ls([m.a,x.map((v,i)=>v*b[0]*m.e[i])],m.r)
   let h=1,next
   for(;h>1e-10;h/=2){
    next=b.map((v,i)=>v+h*fit.coef[i])
    if(next.every(v=>v>0)&&evaluate(next).rss<=m.rss+1e-12)break
   }
   check(h>1e-10,'No positive descent step. Try another starting rate.')
   if(fit.coef.every((v,i)=>Math.abs(v)<1e-8*(1+b[i])))break
   b=next
  }
  check(iter<200,'No convergence. Review the curve and starting rate.')
  const m=evaluate(b),s=Math.sqrt(m.rss/(n-2))
  table('Method',['Algorithm','Max iterations','Tolerance','Iterations'],[['Gauss-Newton',200,'1E-8',iter+1]])
  table('Starting Values for Parameters',['Parameter','Value'],[['Asymptote',Math.max(...y)],['Rate',param]])
  table('Parameter Estimates',['Parameter','Estimate','SE Estimate'],b.map((v,i)=>[i?'Rate':'Asymptote',dec(v),dec(s*Math.sqrt(fit.cov[i][i]),6)]))
  table('Summary',['S','SSE','DF Error'],[[dec(s),dec(m.rss),n-2]])
  return {chart:{...chart,y:series(y),other:series(m.a.map(v=>b[0]*v)),otherName:'Fit'},note:yn+' = '+dec(b[0])+' × (1 − exp(−'+dec(b[1])+' × '+xn+')). Check stability from other starts. Avoid using a plateau beyond the measured range as a guaranteed production target.'}
 }
 const labels=[...new Set(y)].sort((a,b)=>a.localeCompare(b,'en',{numeric:true})),ord=k==='ordinal3'
 check(labels.length===3,'Supply exactly three response categories. Prefix ordered labels with 1, 2 and 3.')
 const counts=labels.map(v=>y.filter(t=>t===v).length),cls=y.map(v=>labels.indexOf(v))
 const start=ord?[Math.log(counts[0]/(n-counts[0])),Math.log((n-counts[2])/counts[2]),0]:[Math.log(counts[1]/counts[0]),0,Math.log(counts[2]/counts[0]),0]
 const sigmoid=t=>1/(1+Math.exp(-t))
 function prob(b,v){
  if(ord){const a=sigmoid(b[0]+v*b[2]),c=sigmoid(b[1]+v*b[2]);return [a,c-a,1-c]}
  const w=[1,Math.exp(b[0]+v*b[1]),Math.exp(b[2]+v*b[3])]
  return w.map(t=>t/sum(w))
 }
 const ll=b=>sum(I.map(i=>Math.log(prob(b,x[i])[cls[i]])))
 let b=start,cov,iter=0
 for(;iter<100;iter++){
  const score=b.map(()=>0),info=b.map(()=>b.map(()=>0))
  x.forEach((v,i)=>{
   const p=prob(b,v)
   check(p.every(t=>t>1e-14),'Extreme probabilities. Check separation and rescale the predictor.')
   const D=b.map((_,j)=>{
    const shift=h=>prob(b.map((t,l)=>l===j?t+h:t),v)
    const plus=shift(1e-6),minus=shift(-1e-6)
    return plus.map((t,l)=>(t-minus[l])/2e-6)
   })
   D.forEach((d,j)=>{
    score[j]+=d[cls[i]]/p[cls[i]]
    D.forEach((e,l)=>info[j][l]+=sum(p.map((t,h)=>d[h]*e[h]/t)))
   })
  })
  cov=inv(info)
  const delta=mul(cov,score)
  if(Math.max(...delta.map(Math.abs))<1e-7)break
  let h=1
  for(;h>1e-9;h/=2){
   const next=b.map((t,j)=>t+h*delta[j])
   if((!ord||next[0]<next[1])&&ll(next)>=ll(b)-1e-10){b=next;break}
  }
  check(h>1e-9,'Check scaling and class overlap. Likelihood failed to improve.')
 }
 check(iter<100,'No convergence. Check for separation.')
 table('Response Information',['Variable','Value','Count',''],[...labels.map((t,i)=>[i?'':yn,t,counts[i],!i&&!ord?'(Reference Event)':'']),['','Total',n,'']])
 const out=[]
 b.forEach((v,j)=>{
  const se=Math.sqrt(cov[j][j]),slope=ord?j===2:j%2===1
  if(!ord&&!slope)out.push(['Logit '+(1+j/2)+' ('+labels[1+j/2]+'/'+labels[0]+')','','','','','','',''])
  out.push([slope?xn:ord?'Const('+(j+1)+')':'Constant',dec(v),dec(se,6),dec(v/se,2),dec(2*jStat.normal.cdf(-Math.abs(v/se),0,1),3),...[0,-1.96,1.96].map(t=>slope?dec(Math.exp(v+t*se),2):'')])
 })
 table('Logistic Regression Table',['Predictor','Coef','SE Coef','Z','P','Odds Ratio','95% CI Lower','Upper'],out)
 const G=2*(ll(b)-ll(start)),df=ord?1:2
 table('Test that all slopes are zero',['Log-Likelihood','G','DF','P-Value'],[[dec(ll(b),3),dec(G,3),df,dec(1-jStat.chisquare.cdf(G,df),3)]])
 const probs=chart.x.map(t=>prob(b,t))
 table('Fitted Probabilities',[xn,...labels],probs.map((r,i)=>[chart.x[i],...r.map(t=>dec(t))]))
 return {chart:{...chart,kind:'line',probability:true,ylabel:'Probability',primary:labels[0],otherName:labels[2],y:probs.map(r=>r[0]),other:probs.map(r=>r[2])},note:(ord?'Logit models cumulative probabilities in the displayed order. Check proportional odds before interpreting the common slope.':'Each logit compares a category with '+labels[0]+'. Check the reference event before interpreting odds ratios.')+' The chart compares the first and last categories. The table includes all three. Standard errors use expected Fisher information.'}
}
