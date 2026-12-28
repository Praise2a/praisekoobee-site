import {avg,seq,sd} from './studies.js?v=session57'
import {betaI,fp,logGamma} from '../doe-lab/stats.js'
export function check(v,text){if(!v)throw Error(text)}
const sum=a=>a.reduce((x,y)=>x+y,0)
const unique=a=>[...new Set(a)]
const frequencies=a=>{const m=new Map();for(const v of a)m.set(v,(m.get(v)||0)+1);return [...m.values()]}
export function fleiss(matrix){
 const n=matrix[0].length
 const observed=avg(matrix.map(row=>sum(frequencies(row).map(k=>k*(k-1)))/(n*(n-1))))
 const chance=sum(frequencies(matrix.flat()).map(k=>(k/(matrix.length*n))**2))
 return chance===1?null:(observed-chance)/(1-chance)
}
export function cohen(a,b){
 const agree=avg(a.map((v,i)=>+(v===b[i])))
 const freq=a=>{const map=new Map();for(const v of a)map.set(v,(map.get(v)||0)+1);return map}
 const x=freq(a),y=freq(b)
 const chance=sum([...x].map(([v,q])=>q*(y.get(v)||0)))/a.length**2
 return chance===1?null:(agree-chance)/(1-chance)
}
function concordance(data){
 const n=data.length,m=data[0].length
 const totals=Array(n).fill(0)
 let ties=0
 for(let j=0;j<m;j++){
 const v=data.map(row=>row[j])
 ties+=sum(frequencies(v).map(k=>k**3-k))
 v.forEach((q,i)=>totals[i]+=v.filter(x=>x<q).length+(v.filter(x=>x===q).length+1)/2)
 }
 const denom=m*m*(n**3-n)-m*ties
 return denom?12*sum(totals.map(t=>(t-m*(n+1)/2)**2))/denom:null
}
function tau(a,b){
 let v=0,s=0,t=0
 for(let i=0;i<a.length;i++)for(let j=0;j<i;j++){
 const x=Math.sign(a[i]-a[j]),y=Math.sign(b[i]-b[j])
 v+=x*y;s+=Math.abs(x);t+=Math.abs(y)
 }
 return s*t?v/Math.sqrt(s*t):null
}
export function assess(data,ordered){
 const parts=unique(data.map(r=>r[0])),ops=unique(data.map(r=>r[1])).sort((a,b)=>String(a).localeCompare(String(b),"en",{numeric:true}))
 check(parts.length>=2&&parts.length<=200&&ops.length<=10,'Use 2–200 samples and up to 10 appraisers.')
 const lookup=new Map(),standards=new Map()
 for(const [part,op,v,x] of data){
 check(part&&op&&v,'A sample, appraiser or rating is blank.')
 const key=JSON.stringify([part,op])
 if(!lookup.has(key))lookup.set(key,[])
 lookup.get(key).push(v)
 if(x){check(!standards.has(part)||standards.get(part)===x,'Conflicting standards for '+part);standards.set(part,x)}
 }
 const ref=parts.map(p=>standards.get(p)),known=standards.size>0
 check(!known||ref.every(Boolean),'Supply one known standard per sample or leave all blank.')
 const R=lookup.values().next().value.length
 check(R>=1&&R<=10&&(R>1||known||ops.length>1),'Use 1–10 trials. A single rating needs a standard or another appraiser.')
 const order=ordered.map(v=>v.trim())
 const matrices=ops.map(op=>parts.map(p=>lookup.get(JSON.stringify([p,op]))))
 check(matrices.every(m=>m.every(a=>a?.length===R)),'A balanced design requires the same trials in every cell.')
 if(order.length)check(new Set(order).size===order.length&&data.every(r=>order.includes(r[2])&&(!r[3]||order.includes(r[3]))),'List each rating and reference category once in ascending order.')
 const all=parts.map((_,i)=>matrices.flatMap(m=>m[i]))
 const results=[...matrices,all].map((m,j)=>{
 const best=m.filter(a=>unique(a).length===1).length
 const count=m.filter((a,i)=>a.every(v=>v===ref[i])).length
 const ranks=m.map(a=>a.map(v=>order.indexOf(v)))
 return [ops[j]||'All appraisers',m[0].length>1?best:null,known?count:null,m[0].length>1?fleiss(m):null,m[0].length===2?cohen(m.map(a=>a[0]),m.map(a=>a[1])):null,known?cohen(m.flat(),ref.flatMap(v=>m[0].map(()=>v))):null,order.length&&m[0].length>1?concordance(ranks):null,order.length&&known?avg(seq(m[0].length,k=>tau(ranks.map(a=>a[k]),ref.map(x=>order.indexOf(x)))??NaN)):null]
 })
 return {results,known,N:parts.length,ops,R,parts,matrices,all,ref,order}
}
export function binCI(k,n,level){
 function quant(a,b,p){let l=0,h=1;for(let i=0;i<48;i++){const x=(l+h)/2;if(betaI(a,b,x)<p)l=x;else h=x}return (l+h)/2}
 return [k?quant(k,n-k+1,(1-level)/2):0,k<n?quant(k+1,n-k,(1+level)/2):1]
}
export function cdf(z){
 if(Math.abs(z)>8.3)return z>0?1:0
 let v=z,total=z
 for(let i=1;i<180;i++){
 v*=z*z/(2*i+1);total+=v
 if(Math.abs(v)<1e-17)break
 }
 return Math.min(1,Math.max(0,.5+total*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)))
}
function inv(p){let lo=-9,hi=9;for(let i=0;i<45;i++){const m=(lo+hi)/2;if(cdf(m)<p)lo=m;else hi=m}return (lo+hi)/2}
export function analytic(data,limit,upper,aiag){
 check(data.length>=4&&data.every(([x,k,n])=>Number.isFinite(x)&&Number.isInteger(n)&&n>=2&&Number.isInteger(k)&&k>=0&&k<=n),'Provide at least four reference values with valid acceptance counts.')
 const ordered=data.slice().sort((a,b)=>upper?b[0]-a[0]:a[0]-b[0])
 const interior=ordered.filter(([,k,n])=>k&&k<n)
 const zero=ordered.filter(a=>a[1]===0).at(-1),full=ordered.find(a=>a[1]===a[2])
 const usable=[zero,...interior,full].filter(Boolean)
 check(data.every(r=>r[2]>=15),'Use at least 15 trials per master.')

 check(interior.length>=3,'Need three or more distinct partial acceptance points.')
 check(unique(data.map(a=>a[0])).length===data.length,'Use distinct reference values.')
 if(aiag)check(interior.length===6&&data.every(a=>a[2]===20)&&data.some(a=>a[1]===20)&&data.some(a=>a[1]===0),'AIAG needs 20 trials per part, six interior counts and one each at 0 and 20.')
 const x=usable.map(a=>a[0]),z=usable.map(a=>inv((a[1]+.5*Math.sign(a[2]/2-a[1]))/a[2])),m=avg(x),u=avg(z)
 const xx=sum(x.map(v=>(v-m)**2)),b=sum(x.map((v,i)=>(v-m)*(z[i]-u)))/xx
 check(upper?b<0:b>0,'The slope conflicts with the selected tolerance side.')
 const fit=v=>u+b*(v-m),bias=limit-m+u/b,span=2*inv(.995)/Math.abs(b),repeat=span/1.08
 const err=sum(x.map((v,i)=>(fit(v)-z[i])**2)),df=aiag?19:x.length-2
 const se=Math.sqrt(err/(x.length-2)*(1/x.length+(limit-m)**2/xx))
 const t=aiag?31.3*Math.abs(bias)/repeat:se?Math.abs(fit(limit))/se:null
 return {bias,repeat,span,b,fit,x,z,r2:1-err/sum(z.map(v=>(v-u)**2)),t,df,p:t===null?null:fp(t*t,1,df)}
}
export function sampling(type,a,b,alpha,beta){
 check(a>0&&a<b&&b<1&&alpha>0&&alpha<.5&&beta>0&&beta<.5,'Require 0 < AQL < RQL < 100%, with risks between 0 and 50%.')
 if(type>=2){
 const A=inv(1-alpha),B=inv(1-beta),Z1=-inv(a),Z2=-inv(b)
 const k0=(A*Z2+B*Z1)/(A+B)
 const n=Math.max(2,Math.ceil(((A+B)/(Z1-Z2))**2*(type===3?1+k0*k0/2:1)))
 const k=type===3?k0:(Z1+Z2+(B-A)/Math.sqrt(n))/2
 // Integrate over the independent sample SD for a one-sided normal variables plan.
 if(type===3){
 const df=n-1,span=10/Math.sqrt(2*df),start=Math.max(0,1-span),step=(1+span-start)/240
 const weights=seq(240,i=>{const x=start+(i+.5)*step;return [x,Math.exp((df-1)*Math.log(x)-df*(x*x-1)/2)]})
 const total=sum(weights.map(v=>v[1]))
 return {n,k,accept:p=>{const z=-inv(p);return sum(weights.map(([x,w])=>w*cdf((z-k*x)*Math.sqrt(n))))/total}}
 }
 return {n,k,accept:p=>cdf((-inv(p)-k)*Math.sqrt(n))}
 }
 const prob=(n,c,p)=>{
 if(type===0)return c>=n?1:betaI(n-c,c+1,1-p)
 if(n*p>700){
  // Start at c in log space. exp(-lambda) alone underflows for large lots.
  const lambda=n*p
  let term=Math.exp(-lambda+c*Math.log(lambda)-logGamma(c+1)),v=term
  for(let i=c;i>0;i--){term*=i/lambda;v+=term}
  return Math.min(1,v)
 }
 let term=Math.exp(-n*p),v=term
 for(let i=1;i<=c;i++){term*=n*p/i;v+=term}
 return v
 }
 let c=0
 for(let n=1;n<=5000;n++){
 while(c<n&&prob(n,c,a)<1-alpha)c++
 if(prob(n,c,b)<=beta)return {n,c,accept:p=>prob(n,c,p)}
 }
 throw Error('No plan found within 5,000 units. Increase separation between the quality levels.')
}

// Minitab uses a one-sided exact bound at 0% and 100% assessment agreement.
export function agreementCI(k,n,level){
 if(k===0)return [0,1-(1-level)**(1/n)]
 if(k===n)return [(1-level)**(1/n),1]
 return binCI(k,n,level)
}
