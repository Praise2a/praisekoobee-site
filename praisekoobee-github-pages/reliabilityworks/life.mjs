// Observations are [positive exposure, failure indicator]. A zero flag denotes right censoring.
export function validate(data){
 if(!Array.isArray(data)||data.length>5000||!data.length||data.some(r=>r.length!==2||!Number.isFinite(r[0])||r[0]<=0||![0,1].includes(r[1])))throw Error('Provide 1–5000 positive durations and an event indicator of 1 or 0.')
}
const sum=x=>x.reduce((a,b)=>a+b,0)
export function km(rows){
 validate(rows)
 const groups=new Map()
 for(const [x,e] of rows){
  if(!groups.has(x))groups.set(x,[0,0])
  groups.get(x)[e]++
 }
 let n=rows.length,s=1,h=0,g=0
 return [...groups].sort(([a],[b])=>a-b).map(([x,[c,d]])=>{
  s*=1-d/n;h+=d/n
  if(n>d)g+=d/(n*(n-d))
  const se=s>0&&s<1?Math.sqrt(g)/Math.abs(Math.log(s)):0
  const result=[x,n,d,c,s,s**Math.exp(1.95996398454*se),s**Math.exp(-1.95996398454*se),h]
  n-=d+c
  return result
 })
}
function normalTail(x){
 // Complementary normal CDF from the stable erfc approximation.
 const z=Math.abs(x)/Math.SQRT2,t=1/(1+.5*z)
 const v=.5*t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))))
 return x>=0?v:1-v
}
function normalFit(rows,log){
 const y=rows.map(([x,e])=>[log?Math.log(x):x,e])
 const m=sum(y.map(r=>r[0]))/y.length,sd=Math.sqrt(sum(y.map(r=>(r[0]-m)**2))/y.length)
 if(!(sd>0))return null
 const score=(u,v)=>{
  const mu=m+sd*u,sigma=sd*Math.exp(v)
  let ll=0
  for(const [x,e] of y){
   const z=(x-mu)/sigma
   ll+=e?-.5*z*z-Math.log(sigma)-.5*Math.log(2*Math.PI)-(log?x:0):Math.log(normalTail(z))
  }
  return ll
 }
 let u=0,v=0,step=.5,ll=score(0,0)
 for(let j=0;j<600&&step>1e-7;j++){
  let best=ll,a=u,b=v
  for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++){
   const test=score(u+i*step,v+k*step)
   if(test>best){best=test;a=u+i*step;b=v+k*step}
  }
  if(best===ll)step/=2
  else {u=a;v=b;ll=best}
 }
 if(!Number.isFinite(ll)||step>1e-7)return null
 const mu=m+sd*u,sigma=sd*Math.exp(v)
 return {name:log?'Lognormal':'Normal',params:[mu,sigma],ll,b10:log?Math.exp(mu-1.28155156554*sigma):mu-1.28155156554*sigma,survival:x=>normalTail(((log?Math.log(x):x)-mu)/sigma)}
}
export function fit(rows){
 validate(rows)
 const events=rows.filter(r=>r[1]).map(r=>r[0]),n=events.length
 if(!n)return []
 const exposure=sum(rows.map(r=>r[0])),scale=exposure/n
 const results=[{name:'Exponential',params:[scale],ll:-n*(1+Math.log(scale)),b10:-scale*Math.log(.9),survival:x=>Math.exp(-x/scale)}]
 if(new Set(events).size>=2){
  const times=rows.map(r=>Math.log(r[0])),max=Math.max(...times),avgFail=sum(events.map(Math.log))/n
  const weights=b=>times.map(x=>Math.exp(b*(x-max)))
  function score(b){
   const w=weights(b)
   return 1/b+avgFail-sum(w.map((t,j)=>t*times[j]))/sum(w)
  }
  let l=1e-6,h=1
  while(score(h)>0&&h<1e6)h*=2
  if(score(h)<=0&&score(l)>0){
   for(let i=0;i<64;i++){
    const m=(l+h)/2
    if(score(m)>0)l=m;else h=m
   }
   const b=(l+h)/2,e=Math.exp(max+Math.log(sum(weights(b))/n)/b)
   results.push({name:'Weibull',params:[b,e],ll:n*(Math.log(b)-b*Math.log(e)+(b-1)*avgFail-1),b10:e*(-Math.log(.9))**(1/b),survival:x=>Math.exp(-((x/e)**b))})
  }
  results.push(normalFit(rows,true),normalFit(rows,false))
 }
 return results.filter(Boolean).map(m=>({...m,aic:2*(m.params.length-m.ll)})).sort((a,b)=>a.aic-b.aic)
}
