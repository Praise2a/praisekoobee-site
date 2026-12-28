import {esc} from './plot.js?v=steps23'
export const plans={
 crossover:['Pipe-Crossover.csv',['Period1','Period2','Sequence']],
 precisionN:['Pipe-Plan.csv',['PlanningSD','Margin']],
 variablesPlan:['Pipe-Lots.csv',['AQL_ppm','RQL_ppm','LSL','HistoricalSD']],
 fishbone:['Pipe-Causes.csv',['Cause','Category','Verification']]
}
const sum=v=>v.reduce((a,b)=>a+b,0),avg=v=>sum(v)/v.length,sd=v=>Math.sqrt(sum(v.map(x=>(x-avg(v))**2))/(v.length-1))
function ensure(ok,msg){if(!ok)throw Error(msg)}
export function quality(k,y,x,z,w,param,table,level){
 const I=y.map((_,i)=>i),N=y.length
 if(k==='fishbone'){
  const groups=[...new Set(x)]
  ensure(groups.length>=2&&groups.length<=6,'Choose two through six cause categories.')
  const branches=groups.map(g=>[g,y.filter((_,i)=>x[i]===g)])
  ensure(branches.every(([g,v])=>v.length<=5),'Use at most five causes per branch. Split the investigation into smaller studies.')
  table('Verification Plan',['Category','Potential cause','Check'],I.map(i=>[x[i],y[i],z[i]]))
  return {chart:{branches},note:'These are hypotheses. Select one cause, record a test and compare rejection rates under matched operating conditions before changing the process.'}
 }
 if(k==='precisionN'){
  const alpha=1-level/100
  ensure(y.every(v=>v>0)&&x.every(v=>v>0),'Each row needs a positive planning standard deviation and margin of error.')
  const width=(s,n)=>jStat.studentt.inv(1-alpha/2,n-1)*s/Math.sqrt(n)
  const sizes=y.map((s,i)=>{
   let l=1,h=2
   while(width(s,h)>x[i]){h*=2;ensure(h<1e7,'Required sample exceeds the planning range. Verify units.')}
   while(h-l>1){const m=Math.floor((l+h)/2);if(width(s,m)>x[i])l=m;else h=m}
   return h
  })
  table('Method',['Parameter','Distribution','Confidence level','Confidence interval'],[['Mean','Normal',level+'%','Two-sided']])
  table('Results',['Standard deviation (estimate)','Margin of Error','Sample Size','Achieved Margin'],I.map(i=>[y[i],x[i],sizes[i],width(y[i],sizes[i])]))
  return {chart:{x,y:sizes,kind:'scatter',xlabel:'Margin of Error',ylabel:'Sample Size'},note:'Each row is a separate plan. Use the smallest integer N meeting the two-sided t interval goal. Halving the margin usually requires about four times as many independent measurements at a fixed standard deviation.'}
 }
 if(k==='variablesPlan'){
  ensure(Number.isInteger(param)&&param>=2,'Enter a whole lot size of at least two.')
  const normal=jStat.normal,Q=p=>-normal.inv(p,0,1)
  const plans=I.map(i=>{
   ensure(y[i]>0&&x[i]>y[i]&&x[i]<500000&&w[i]>0,'Enter 0 < AQL < RQL < 500000 ppm and positive historical standard deviation.')
   const A=Q(y[i]/1e6),B=Q(x[i]/1e6),n=Math.ceil(((Q(.05)+Q(.10))/(A-B))**2)
   ensure(n<=param,'Required sample exceeds lot size at row '+(i+1)+'. Review quality levels or use full inspection.')
   const c=(A+B+(Q(.1)-Q(.05))/Math.sqrt(n))/2
   const pa=p=>normal.cdf((Q(p/1e6)-c)*Math.sqrt(n),0,1)
   const critical=(Q(.05)*B+Q(.10)*A)/(Q(.05)+Q(.10))
   const required=Math.ceil((1+critical**2/2)*((Q(.05)+Q(.10))/(A-B))**2)
   // Integrate over the chi-distributed sample SD for the noncentral t acceptance probability.
   const df=required-1,root=Math.sqrt(df),start=Math.max(0,root-9),step=(root+9-start)/256
   function estimated(p){
    const z=Q(p/1e6),factor=Math.sqrt(required)
    let num=0,den=0
    for(let j=0;j<=256;j++){
     const t=start+j*step
     if(!t)continue
     const weight=(j===0||j===256?1:j%2?4:2)*Math.exp((df-1)*Math.log(t/root)-(t*t-df)/2)
     num+=weight*normal.cdf((z-critical*t/root)*factor,0,1)
     den+=weight
    }
    return num/den
   }
   return {n,c,pa,critical,required,estimated}
  })
  table('Generated Plan(s)',['AQL ppm','RQL ppm','LSL','Historical StDev','Sample Size','Critical Distance (k Value)','Minimum sample mean'],plans.map(({n,c},i)=>[y[i],x[i],z[i],w[i],n,c.toFixed(5),z[i]+w[i]*c]))
  table('Operating Characteristics',['Plan','Defectives Per Million','Probability Accepting','Probability Rejecting','AOQ','ATI'],plans.flatMap(({n,pa},i)=>[y[i],x[i]].map(v=>[i+1,v,pa(v),1-pa(v),v*pa(v)*(1-n/param),n+(param-n)*(1-pa(v))])))
  table('Estimated Standard Deviation · Comparison',['Plan','Sample Size','Critical Distance (k Value)','P(accept | AQL)','P(accept | RQL)','Lot check'],plans.map(({required,critical,estimated},i)=>[i+1,required,critical.toFixed(5),estimated(y[i]),estimated(x[i]),required>param?'Exceeds lot size':estimated(x[i])>.10||estimated(y[i])<.95?'Review achieved risks':'Meets risk targets']))
  const t=Array.from({length:101},(_,i)=>Math.min(999999,2*x[0])*i/100)
  return {chart:{kind:'line',x:t,y:t.map(v=>v?plans[0].pa(v):1),primary:'Known σ',otherName:'Estimated σ',other:t.map(v=>v?plans[0].estimated(v):1),probability:true,xlabel:'Defectives Per Million · Plan 1',ylabel:'Probability of Acceptance'},note:'Producer risk 0.05 and consumer risk 0.10. Accept when the sample mean meets the minimum. Average outgoing quality and average total inspection assume rejected lots receive rectifying inspection. For estimated σ, use the second plan and accept when (sample mean − LSL) / sample standard deviation ≥ its k value. The noncentral t probabilities use numerical integration. Check achieved risks before use. Approximate sample sizing can exceed the nominal consumer risk. Never apply a plan that exceeds lot size.'}
 }
 ensure(param>0,'Predefine a positive absolute equivalence margin.')
 const labels=[...new Set(z)].sort()
 ensure(labels.length===2,'Use two sequences ordered AB then BA.')
 const sets=labels.map(t=>I.filter(i=>z[i]===t)),df=N-2
 ensure(sets.every(s=>s.length>=2),'Use at least two independent subjects per sequence.')
 const rows=sets.map(s=>[s.map(i=>y[i]),s.map(i=>x[i])])
 const diff=sets.map(s=>s.map(i=>y[i]-x[i])),tot=sets.map(s=>s.map(i=>y[i]+x[i]))
 const pool=v=>Math.sqrt(sum(v.map(a=>(a.length-1)*sd(a)**2))/df)
 const scale=Math.sqrt(sum(sets.map(s=>1/s.length))),se=pool(diff)*scale/2
 const d=(avg(diff[0])-avg(diff[1]))/2,p=-(avg(diff[0])+avg(diff[1]))/2
 const effects=[['Carryover',avg(tot[0])-avg(tot[1]),pool(tot)*scale],['Treatment',d,se],['Period',p,se]]
 ensure(effects.every(a=>a[2]>0),'Within-sequence variation is required for both sums and differences.')
 const t=jStat.studentt,crit=t.inv(.975,df),h=t.inv(.95,df)*se
 table('Descriptive Statistics',['Sequence','N','Period 1 Mean','StDev','Period 2 Mean','StDev'],rows.map(([a,b],i)=>[labels[i],a.length,avg(a),sd(a),avg(b),sd(b)]))
 table('Effects',['Effect','Estimate','SE','DF','T-Value','P-Value','95% Lower','95% Upper'],effects.map(([name,v,s])=>[name,v,s,df,v/s,2*t.cdf(-Math.abs(v/s),df),v-crit*s,v+crit*s]))
 table('Difference · Mean(A) − Mean(B)',['Difference','SE','95% CI for Equivalence','Equivalence Interval'],[[d,se,[Math.min(d-h,0),Math.max(d+h,0)].map(v=>v.toFixed(6)).join(' to '),[-param,param].join(' to ')]])
 const lo=(d+param)/se,hi=(d-param)/se
 table('Test',['Null Hypothesis','DF','T-Value','P-Value'],[['Difference ≤ '+(-param),df,lo,t.cdf(-lo,df)],['Difference ≥ '+param,df,hi,t.cdf(hi,df)]])
 return {chart:{kind:'scatter',x:[1],y:[d],labels:['A − B'],margin:[h],refs:[-param,param],xlabel:'Treatment contrast · 90% CI',ylabel:'Difference'},note:(d-h> -param&&d+h<param?'Both tests support equivalence.':'Cannot establish equivalence at these limits.')+' The graph shows the ordinary 90% interval for the two one-sided tests. The 95% equivalence interval includes zero. Check washout and carryover before acting.'}
}
export function bones(branches){
 const label=(x,y,s,n)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+n+'"><title>'+esc(s)+'</title>'+esc(s.length>26?s.slice(0,25)+'…':s)+'</text>'
 let out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520" role="img" aria-label="Cause-and-Effect Diagram" font-family="Arial" fill="#183954"><rect width="1000" height="520" fill="white"/>'+label(500,28,'Cause-and-Effect Diagram',21)+'<path d="M25 265H823" stroke="#175992" stroke-width="3"/><rect x="823" y="240" width="165" height="50" fill="#e6f1fa" stroke="#175992"/>'+label(905,271,'Weld rejection',17)
 branches.forEach(([g,v],i)=>{
  const x=154+Math.floor(i/2)*263,dir=i%2?1:-1
  out+='<path d="M'+x+' '+(265+dir*189)+'L'+(x+100)+' 265" stroke="#175992" stroke-width="2"/>'+label(x,270+dir*209,g,16)
  v.forEach((s,j)=>{
   const yy=265+dir*(159-j*31),xx=x+16+j*16.4
   out+='<path d="M'+(xx-161)+' '+yy+'h161" stroke="#8299ab"/>'+label(xx-82,yy-5,s,12)
  })
 })
 return out+'</svg>'
}
