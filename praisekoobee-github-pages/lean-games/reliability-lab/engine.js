const Rel=(()=>{
const {abs,log,exp,sqrt,max,min,pow}=Math
const seq=(n,fn=i=>i)=>Array.from({length:n},(_,i)=>fn(i))
const sum=a=>a.reduce((s,v)=>s+v,0),avg=a=>sum(a)/a.length
const sd=a=>sqrt(sum(a.map(v=>(v-avg(a))**2))/(a.length-1))
function check(b,s){if(!b)throw Error(s)}
function random(seed){
 const u=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296}
 return {u,z:()=>sqrt(-2*log(u()))*Math.cos(2*Math.PI*u())}
}
function Phi(x){
 if(abs(x)>8.25)return x<0?0:1
 let a=x,v=x
 for(let i=1;i<150;i++){a*=x*x/(2*i+1);v+=a;if(abs(a)<1e-17)break}
 return max(0,min(1,.5+v*exp(-x*x/2)/sqrt(2*Math.PI)))
}
function inv(p){let l=-9,h=9;for(let i=0;i<48;i++){const m=(l+h)/2;if(Phi(m)<p)l=m;else h=m}return (l+h)/2}
function logPhi(x){
 if(x> -6)return log(Phi(x))
 const a=1/(x*x)
 return -.5*x*x-log(-x)-.5*log(2*Math.PI)+log(1-a+3*a*a-15*a**3+105*a**4)
}
function optimize(fn,start){
 const n=start.length,point=x=>{let v=fn(x);return {x,v:Number.isFinite(v)?v:1e90}}
 const simplex=[point(start),...seq(n,i=>point(start.map((v,j)=>v+(i===j?.12:0))))]
 for(let iter=0;iter<800;iter++){
 simplex.sort((a,b)=>a.v-b.v)
 const best=simplex[0],worst=simplex[n]
 if(worst.v-best.v<1e-9&&max(...worst.x.map((v,i)=>abs(v-best.x[i])))<1e-6)return best
 const center=seq(n,i=>avg(simplex.slice(0,n).map(p=>p.x[i])))
 const move=k=>point(center.map((v,i)=>v+k*(v-worst.x[i])))
 let trial=move(1)
 if(trial.v<best.v){const bigger=move(2);if(bigger.v<trial.v)trial=bigger}
 else if(trial.v>=simplex[n-1].v){
 const smaller=move(trial.v<worst.v?.5:-.5)
 if(smaller.v<min(trial.v,worst.v))trial=smaller
 else{for(let i=1;i<=n;i++)simplex[i]=point(simplex[i].x.map((v,j)=>(v+best.x[j])/2));continue}
 }
 simplex[n]=trial
 }
 throw Error('Fit did not converge. Review event counts, separation and the model.')
}
const families=['Weibull','Exponential','Lognormal','Loglogistic','Normal','Logistic','Smallest extreme value','3-parameter Weibull','2-parameter exponential','3-parameter lognormal','3-parameter loglogistic']
function family(id){return id<7?id:id-7}
function quant(id,p){
 const k=family(id)
 return [0,1,6].includes(k)?log(-Math.log1p(-p)):[2,4].includes(k)?inv(p):log(p/(1-p))
}
function distribution(id,mu,b,threshold=0){
 const k=family(id),positive=k<=3
 const z=t=>((positive?log(t-threshold):t)-mu)/b
 const ls=t=>{
 if(positive&&t<=threshold)return 0
 const v=z(t)
 return [0,1,6].includes(k)?-exp(v):[2,4].includes(k)?logPhi(-v):-max(0,v)-Math.log1p(exp(-abs(v)))
 }
 const lh=t=>{
 if(positive&&t<=threshold)return -Infinity
 const v=z(t)
 return ([0,1,6].includes(k)?v:[2,4].includes(k)?-.5*v*v-.5*log(2*Math.PI)-ls(t):min(0,v)-Math.log1p(exp(-abs(v))))-log(b)-(positive?log(t-threshold):0)
 }
 return {ls,lh,S:t=>exp(ls(t)),q:p=>positive?threshold+exp(mu+b*quant(id,p)):mu+b*quant(id,p)}
}
// Rows are [lower, upper, frequency]. A missing lower or upper bound denotes censoring.
function likelihood(model,[a,b,n=1]){
 if(a===null)return n*log(-Math.expm1(model.ls(b)))
 if(b===null)return n*model.ls(a)
 if(a===b)return n*(model.ls(a)+model.lh(a))
 const s=model.ls(a)
 return n*(s+log(-Math.expm1(model.ls(b)-s)))
}
function fit(data,id){
 const k=family(id),positive=k<=3,scale=max(...data.map(([a,b])=>b??a))
 const x=data.map(([a,b])=>positive?log((b??a)/scale):(b??a)/scale)
 const minEvent=min(...data.filter(r=>r[1]!=null).map(r=>r[1]))
 check(Number.isFinite(minEvent),'At least one failure is required.')
 const start=[avg(x)]
 if(k!==1)start.push(log(max(.08,sd(x)||.3)))
 const freeThreshold=id>=7&&(id!==8||data.some(([a,b])=>b!==null&&a!==b))
 if(freeThreshold)start.push(0)
 function unpack(v){
 const mu=positive?v[0]+log(scale):v[0]*scale
 const b=k===1?1:exp(v[1])*(positive?1:scale)
 const th=freeThreshold?minEvent*(1-1e-5)/(1+exp(-v.at(-1))):id===8?minEvent*(1-1e-9):0
 return {mu,b,th,...distribution(id,mu,b,th)}
 }
 function obj(v){
 if(v.some(t=>abs(t)>40)||k!==1&&abs(v[1])>7)return Infinity
 const m=unpack(v)
 return -sum(data.map(r=>likelihood(m,r)))
 }
 const res=optimize(obj,start),m=unpack(res.x)
 check(res.v<1e80&&m.q(.5)>0&&Number.isFinite(m.q(.5)),'Unidentifiable model.')
 const parameters=[0,1].includes(k)?[exp(m.mu),1/m.b]:[m.mu,m.b]
 return {...m,id,parameters,ll:-res.v,aic:2*(res.v+start.length+Number(id===8&&!freeThreshold)),edge:id>=7&&(m.th<.001*minEvent||m.th>.999*minEvent)}
}
function km(data){
 let n=sum(data.map(v=>v[2]||1)),surv=1,g=0
 const out=[]
 const groups=new Map()
 for(const [t,u,w=1] of data){const a=groups.get(t)||[0,0];a[Number(u===null)]+=w;groups.set(t,a)}
 for(const [t,[d,c]] of [...groups].sort((a,b)=>a[0]-b[0])){
 surv*=1-d/n
 if(n>d)g+=d/(n*(n-d))
 const l=log(surv),h=surv>0&&surv<1?1.959964*sqrt(g)/abs(l):0
 out.push({t,n,d,c,s:surv,lo:exp(l*exp(h)),hi:exp(l*exp(-h))});n-=d+c
 }
 return out
}
function turnbull(data){
 const times=[...new Set(data.flatMap(([a,b])=>b===null?[Infinity]:[b]))].sort((a,b)=>a-b)
 const sets=data.map(([a,b])=>times.flatMap((t,i)=>(a===b?a===t:(a===null||t>a)&&(b===null||t<=b))?[i]:[]))
 const N=sum(data.map(r=>r[2]||1))
 let p=times.map(()=>1/times.length),diff=1
 for(let it=0;it<4000&&diff>1e-8;it++){
 const q=p.map(()=>0)
 sets.forEach((v,j)=>{const s=sum(v.map(i=>p[i]));for(const i of v)q[i]+=p[i]/s*(data[j][2]||1)/N})
 diff=max(...p.map((v,i)=>abs(q[i]-v)));p=q
 }
 let s=1
 return {diff,points:times.map((t,i)=>({t,mass:p[i],s:max(0,s-=p[i])})).filter(r=>Number.isFinite(r.t))}
}
function grouped(data,interval){
 let n=sum(data.map(v=>v[2]||1)),s=1
 return seq(Math.ceil(max(...data.map(v=>v[0]))/interval),i=>{
 const t=(i+1)*interval,g=data.filter(v=>v[0]>t-interval&&v[0]<=t)
 const d=sum(g.filter(v=>v[1]!==null).map(v=>v[2]||1)),c=sum(g.filter(v=>v[1]===null).map(v=>v[2]||1))
 const at=n-.5*c;if(at>0)s*=1-d/at;n-=c+d;return {t,at,d,c,s}
 })
}
function cox(data){
 const events=[...new Set(data.filter(r=>r[2]).map(r=>r[1]))].sort((a,b)=>a-b)
 const sets=events.map(t=>({t,x:data.filter(r=>r[1]===t&&r[2]).map(r=>r[3]),risk:data.filter(r=>r[0]<t&&t<=r[1]).map(r=>r[3])}))
 function evaluate(b){
 let ll=0,score=0,info=0,H=0
 const steps=sets.map(({x,risk,t})=>{
 const d=x.length,q=risk.map(v=>exp(v*b)),den=sum(q),m=sum(q.map((v,i)=>v*risk[i]))/den
 const w=d*sum(q.map((v,i)=>v*(risk[i]-m)**2))/den
 ll+=b*sum(x)-d*log(den);score+=sum(x)-d*m;info+=w;H+=d/den
 return [t,exp(-H),exp(-H*exp(b)),sum(x)-d*m,w]
 })
 return {score,info,ll,steps}
 }
 let b=0
 for(let i=0;i<60;i++){const r=evaluate(b);check(r.info>1e-9,'Insufficient risk-set overlap.');if(abs(r.score)<1e-9)break;b+=max(-1,min(1,r.score/r.info))}
 const r=evaluate(b),se=1/sqrt(r.info),nullFit=evaluate(0)
 check(abs(r.score)<1e-6,'Cox fit did not converge.')
 const center=sum(r.steps.map(a=>log(a[0])*a[4]))/r.info
 const U=sum(r.steps.map(a=>a[3]*(log(a[0])-center))),V=sum(r.steps.map(a=>a[4]*(log(a[0])-center)**2))
 return {...r,b,se,lr:2*(r.ll-nullFit.ll),scoreTest:nullFit.score**2/nullFit.info,ph:V?2*Phi(-abs(U)/sqrt(V)):null}
}
function aft(rows,id,transform){
 const x=rows.map(r=>transform(r[2])),m=avg(x),d=sd(x)
 check(d>0&&Number.isFinite(d),'Use at least two distinct stress levels.')
 const result=optimize(v=>{
 if(abs(v[2])>7)return Infinity
 return -sum(rows.map(([a,b],i)=>likelihood(distribution(id,v[0]+v[1]*(x[i]-m)/d,exp(v[2])),[a,b])))
 },[avg(rows.map(r=>log(r[1]??r[0]))),0,-.5])
 const [u,v,w]=result.x
 return {slope:v/d,intercept:u-v*m/d,ll:-result.v,at:t=>distribution(id,u+v*(transform(t)-m)/d,exp(w))}
}
function probit(rows){
 const m=avg(rows.map(r=>r[0])),d=sd(rows.map(r=>r[0]))
 check(d>0,'Use distinct stress levels.')
 const res=optimize(([a,b])=>-sum(rows.map(([x,k,n])=>{const z=a+b*(x-m)/d;return k*logPhi(z)+(n-k)*logPhi(-z)})),[0,1])
 const [a,b]=res.x
 check(abs(b)>1e-6&&abs(b)<30,'No finite switching point. Check separation or slope.')
 const at=x=>Phi(a+b*(x-m)/d)
 const dev=2*(sum(rows.map(([,k,n])=>(k?k*log(k/n):0)+(k<n?(n-k)*log(1-k/n):0)))+res.v)
 return {at,slope:b/d,q:p=>m+d*(inv(p)-a)/b,dev}
}
function binomial(n,c,p){
 if(c>=n)return 1
 if(p>=1)return 0
 let term=n*Math.log1p(-p),total=exp(term)
 for(let i=1;i<=c;i++){term+=log((n-i+1)/i)+log(p)-Math.log1p(-p);total+=exp(term)}
 return total
}
function demonstrate(R,c,ratio){
 const p=1-R**ratio
 let a=c,b=1e6
 check(binomial(b,c,p)<=.05,'More than one million units needed.')
 while(b-a>1){const mid=Math.floor((a+b)/2);if(binomial(mid,c,p)<=.05)b=mid;else a=mid}
 return b
}
return {families,seq,sum,avg,sd,random,Phi,inv,fit,km,turnbull,grouped,cox,aft,probit,demonstrate,binomial,distribution,quant,check}
})()
if(typeof module!=='undefined')module.exports=Rel
