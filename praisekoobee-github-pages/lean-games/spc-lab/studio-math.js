import {betaI,logGamma} from '../doe-lab/stats.js'
export const groups=[
 ['Subgroups',{XR:'X̄–R',XS:'X̄–S',BW:'I–MR–R/S · between/within',X:'X̄',R:'R',S:'S',Zone:'Zone'}],
 ['Individuals',{IM:'I–MR',ZM:'Z–MR',I:'Individuals',MR:'Moving range'}],
 ['Attributes',{PD:'P chart diagnostic',P:'P',LP:'Laney P′',NP:'NP',UD:'U chart diagnostic',U:'U',LU:'Laney U′',C:'C'}],
 ['Time-weighted',{MA:'Moving average',EW:'EWMA',CU:'CUSUM'}],
 ['Multivariate',{TG:'T²–generalized variance',TS:'Hotelling T²',GV:'Generalized variance',ME:'Multivariate EWMA'}],
 ['Rare events',{G:'G · opportunities between events',T:'T · time between events'}]]
export const family=t=>groups.findIndex(([,a])=>Object.hasOwn(a,t))
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sum=a=>a.reduce((s,x)=>s+x,0)
const range=a=>Math.max(...a)-Math.min(...a)
const mr=a=>a.map((x,i)=>i?Math.abs(x-a[i-1]):null)
const avgMR=a=>mean(mr(a).slice(1))
const assert=(ok,why)=>{if(!ok)throw Error(why)}
const fix=v=>Number(v.toPrecision(6))
const d2=[0,0,1.128379,1.692569,2.058751,2.325929,2.534413,2.704357,2.847201,2.970026,3.077505]
const d3=[0,0,.852502,.888368,.879808,.864082,.84804,.8332,.8198,.8078,.7971]
const c4=n=>Math.sqrt(2/(n-1))*Math.exp(logGamma(n/2)-logGamma((n-1)/2))
export function transform(ref,all,mode,width=1){
 const raw=normality(ref)
 const identity={map:x=>x,title:'Original scale',raw,after:raw}
 if(mode==='off'||mode==='auto'&&(!raw||raw.p>=.05))return identity
 assert(raw,'Transformation needs at least eight varying baseline readings.')
 const min=Math.min(...ref),max=Math.max(...ref),span=max-min
 const candidates=[]
 function tryFit(title,fn,johnson=false){
  const v=ref.map(fn)
  if(!v.every(Number.isFinite)||!sd(v))return
  const m=mean(v),s=sd(v)
  const map=johnson?x=>(fn(x)-m)/s:fn
  const after=normality(v)
  if(after)candidates.push({map,title:johnson?title+' · subtract '+fix(m)+' and divide by '+fix(s):title,raw,after})
 }
 if(['auto','box'].includes(mode)&&min>0){
  const logs=ref.map(Math.log),avg=mean(logs)
  let best=Infinity,lambda
  for(let i=-100;i<=100;i++){
   const l=i/20,v=logs.map(x=>l?Math.expm1(l*x)/l:x)
   // Bias correction is constant across lambda for equal-sized subgroups.
   const spread=width===1?avgMR(v):Math.sqrt(mean(seq(v.length/width,j=>sd(v.slice(j*width,(j+1)*width))**2)))
   const score=Math.log(spread)-(l-1)*avg
   if(score<best){best=score;lambda=l}
  }
  if(lambda!=null)tryFit('Box–Cox λ = '+lambda+(lambda?' · (x^λ − 1) / λ':' · ln(x)'),x=>x>0?(lambda?Math.expm1(lambda*Math.log(x))/lambda:Math.log(x)):NaN)
 }else if(mode==='box')throw Error('Box–Cox needs strictly positive values. Try Johnson.')
 if(['johnson','su'].includes(mode)||mode==='auto'&&(!candidates.length||candidates[0].after.p<.05)){
  const scales=[.0001,.001,.01,.05,.15,.5,1,3,10]
  for(const a of scales){
   const l=min-a*span
   if(mode!=='su')tryFit('Johnson SL · ln(x − '+fix(l)+')',x=>Math.log(x-l),true)
   for(const b of scales){
    const u=max+b*span
    if(mode!=='su')tryFit('Johnson SB · ln((x − '+fix(l)+') / ('+fix(u)+' − x))',x=>Math.log((x-l)/(u-x)),true)
   }
   for(const v of [-.5,0,.1,.25,.5,.75,.9,1,1.5]){
    const center=min+v*span
    tryFit('Johnson SU · asinh((x − '+fix(center)+') / '+fix(a*span)+')',x=>Math.asinh((x-center)/(a*span)),true)
   }
  }
 }
 const chosen=candidates.sort((a,b)=>a.after.A-b.after.A)[0]
 assert(chosen,'No valid transformation found.')
 if(mode==='auto'&&chosen.after.p<.05)return {...identity,title:'Original scale · neither transformation passed the screen'}
 assert(all.every(v=>Number.isFinite(chosen.map(v))),'A later reading is outside the fitted transformation domain. Try Johnson SU or original scale.')
 return chosen
}
function matrixChart(t,data,ref,o){
 const p=o.p,n=data[0].length/p,m=ref.length
 assert(Number.isInteger(n)&&n>=1&&n<=100,'Each row needs complete sets of '+p+' measurements.')
 const vectors=row=>seq(n,j=>row.slice(j*p,(j+1)*p))
 const center=v=>seq(p,j=>mean(v.map(r=>r[j])))
 const mu=center(ref.flatMap(vectors))
 const mat=fn=>seq(p,i=>seq(p,j=>fn(i,j)))
 const cov=v=>{
  const a=center(v)
  return mat((i,j)=>sum(v.map(r=>(r[i]-a[i])*(r[j]-a[j])))/(v.length-1))
 }
 const det=a=>a.length===1?a[0][0]:sum(a[0].map((x,j)=>(j%2?-1:1)*x*det(a.slice(1).map(r=>r.filter((_,k)=>k!==j)))))
 const pool=n===1?[cov(ref)]:ref.map(r=>cov(vectors(r)))
 const S=mat((i,j)=>mean(pool.map(a=>a[i][j]))),D=det(S)
 const df=n===1?m-1:m*(n-1)
 assert(df>p&&D>0,'Need more independent reference data. Check for constant or collinear variables.')
 const inv=mat((i,j)=>(-1)**(i+j)*det(S.filter((_,k)=>k!==j).map(r=>r.filter((_,k)=>k!==i)))/D)
 const out=[]
 if(t!=='GV'){
  const future=ref!==data,a=p/2,b=(df-p+1)/2
  let lo=0,hi=1
  for(let j=0;j<55;j++){
   const mid=(lo+hi)/2
   if(betaI(a,n===1&&!future?(m-p-1)/2:b,mid)<.9973)lo=mid;else hi=mid
  }
  const limit=n===1&&!future?(m-1)**2/m*lo:df*(1+(future?1:-1)/m)*lo/(1-lo)
  let z=Array(p).fill(0)
  const points=data.map((row,i)=>{
   const d=center(vectors(row)).map((v,j)=>v-mu[j])
   z=d.map((v,j)=>t==='ME'?o.lambda*v+(1-o.lambda)*z[j]:v)
   const v=n*sum(z.map((x,j)=>x*sum(inv[j].map((a,k)=>a*z[k]))))
   return {v:t==='ME'?v*(2-o.lambda)/o.lambda/(1-(1-o.lambda)**(2*i+2)):v,c:null,l:0,u:t==='ME'?o.mlimit:limit}
  })
  out.push({name:t==='ME'?'MEWMA · T²':'Hotelling T²',points,note:t==='ME'?'Startup covariance adjustment. Set a decision threshold calibrated to your target run length.':'Upper-tail probability 0.0027. Estimated covariance from the reference observations.'})
 }
 if(t==='GV'||t==='TG'){
  assert(n>p,'Generalized variance needs more observations in each subgroup than variables.')
  const prod=k=>seq(p,j=>(n-1-j+k)/(n-1)).reduce((a,b)=>a*b,1)
  const b=prod(0),c=D*b,s=D*Math.sqrt(b*(prod(2)-b))
  out.push({name:'Generalized variance',points:data.map(r=>({v:Math.max(0,det(cov(vectors(r)))),l:Math.max(0,c-3*s),c,u:c+3*s})),note:'Determinant of each sample covariance matrix. Check dispersion before location.'})
 }
 return out
}
export function calculate(t,data,ref,o){
 const f=family(t),out=[],K=o.tests[0]||3
 const line=(name,y,c,s,max=8,floor=-Infinity,note='')=>out.push({name,max,note,points:y.map((v,i)=>{
  const z=typeof s==='function'?s(i):s
  return {v,c,s:z,l:Math.max(floor,c-K*z),u:c+K*z}
 })})
 if(f===4)return matrixChart(t,data,ref,o)
 if(f===2){
  const bin=['P','PD','NP','LP'].includes(t)
  assert([...ref,...data].every(([v,n])=>Number.isInteger(v)&&v>=0&&n>0&&(!bin||Number.isInteger(n)&&v<=n)),'Check nonnegative counts and positive exposure. Rejected items cannot exceed lot size.')
  if(t==='C')assert([...ref,...data].every(r=>r[1]===ref[0][1]),'C requires equal inspection areas. Choose U for different exposures.')
  const points=lotLimits(t,data,ref,t.endsWith('D')?3:K),sz=points[0].sz
  assert(points.every(r=>r.s>0),'No estimable spread. Check the reference counts and exposure.')
  const diagnostic=t.endsWith('D')
  if(diagnostic){
   const m=data.length,nbar=mean(data.map(r=>r[1])),expected=bin?1/Math.sqrt(4*nbar):1
   const sorted=data.map(([v,n])=>{
    const a=v*nbar/n
    return bin?Math.asin(Math.sqrt((a+.375)/(nbar+.75))):Math.sqrt(a)+Math.sqrt(a+1)
   }).sort((a,b)=>a-b)
   const prob=sorted.map((v,i)=>[v,quantile((i+.625)/(m+.25))])
   const middle=prob.filter(([x])=>x>=sorted[Math.floor((m-1)/4)]&&x<=sorted[Math.ceil(3*(m-1)/4)])
   const mx=mean(middle.map(a=>a[0])),my=mean(middle.map(a=>a[1]))
   const slope=sum(middle.map(([x,y])=>(x-mx)*(y-my)))/sum(middle.map(([x])=>(x-mx)**2))
   const ratio=100/(slope*expected),lower=60,upper=100*Math.exp((bin ? .185:.182)+(bin?5.62:5.75)/m+(bin ? .274:.195)/mean(data.map(r=>r[0])))
   const text=Number.isFinite(ratio)?'Observed / expected '+fix(ratio)+'% · reference interval 60%–'+fix(upper)+'%. '+(ratio>upper?'Overdispersion. Investigate lot differences before using Laney.':ratio<lower?'Underdispersion. Check sampling and stratification.':'No clear excess or reduction in variation.'):'Too many ties for a reliable middle-half slope.'
   return [{name:bin?'P diagnostic':'U diagnostic',points,max:4,prob,slope,mx,my,note:text+' Probability plot uses adjusted counts and approximate normal scores. The dispersion check uses this stage’s data.'}]

  }
  return [{name:groups[2][1][t],max:4,points,note:'Pooled rate from total counts divided by total exposure. '+(t.startsWith('L')?'Laney σZ = '+fix(sz)+'. ':'')+(t==='C'?'Equal exposure required.':'Each point uses its own denominator.')}]
 }
 const y=data.map(r=>t==='ZM'?r[0]:mean(r)),x=ref.map(r=>t==='ZM'?r[0]:mean(r)),n=t==='ZM'?1:data[0].length,c=o.reference?.mu??mean(x)
 if(f===5){
  const geo=t==='G'
  assert([...x,...y].every(v=>geo?Number.isInteger(v)&&v>=0:v>=0),geo?'Use integer counts between events, starting at zero.':'Enter nonnegative durations between events.')
  assert(c>0&&sd(x)>0,'Use varying reference event intervals.')
  let q,note
  if(geo){
   const p=1/(1+c),log=Math.log1p(-p)
   q=u=>{const v=Math.floor(Math.log1p(-u)/log),a=1-Math.exp(log*v);return Math.max(0,v-1+(u-a)/(p*(1-a)))}
   note='Geometric model · estimated event probability '+fix(p)+'.'
  }else if(x.includes(0)){
   const pairs=x.filter(v=>v>0).map(v=>{
    const rank=x.filter(z=>z<v).length+(x.filter(z=>z===v).length+1)/2
    return [-Math.log1p(-(rank-.3)/(x.length+.4)),v]
   })
   assert(pairs.length>=2,'At least two positive times are required for a rank fit.')
   let shape=1,scale
   if(o.exponential)scale=sum(pairs.map(([a,b])=>a*b))/sum(pairs.map(([a])=>a*a))
   else{
    const ax=pairs.map(r=>Math.log(r[0])),ay=pairs.map(r=>Math.log(r[1])),mx=mean(ax),my=mean(ay)
    shape=sum(ax.map(a=>(a-mx)**2))/sum(ax.map((a,i)=>(a-mx)*(ay[i]-my)))
    scale=Math.exp(my-mx/shape)
    assert(shape>0,'Need at least two distinct positive times for the Weibull rank fit.')
   }
   q=u=>scale*(-Math.log1p(-u))**(1/shape)
   note='Simultaneous events · '+(o.exponential?'exponential':'Weibull')+' rank regression using positive durations. Scale '+fix(scale)+' · shape '+fix(shape)+'.'
  }else if(o.exponential){
   q=u=>-c*Math.log1p(-u)
   note='Exponential model · mean time '+fix(c)+'.'
  }else{
   const a=x.map(Math.log),m=Math.max(...a)
   let lo=.001,hi=1000
   for(let i=0;i<65;i++){
    const k=(lo+hi)/2,w=a.map(v=>Math.exp(k*(v-m)))
    if(sum(a.map((v,j)=>v*w[j]))/sum(w)-mean(a)>1/k)hi=k;else lo=k
   }
   const scale=Math.exp(m+Math.log(mean(a.map(v=>Math.exp(lo*(v-m)))))/lo)
   q=u=>scale*(-Math.log1p(-u))**(1/lo)
   note='Weibull maximum likelihood · shape '+fix(lo)+' · scale '+fix(scale)+'.'
  }
  const tail=normalCDF(-K)
  return [{name:geo?'G · opportunities':'T · elapsed time',max:4,points:y.map(v=>({v,c:q(.5),l:q(tail),u:q(1-tail)})),note,zero:geo?Math.ceil(Math.log(tail)/Math.log(1/(1+c))):0}]
 }
 const useS=['XS','S'].includes(t)||n>10||t==='BW'&&o.useS
 const spread=a=>a.map(v=>useS?sd(v):range(v))
 const pool=n>1?(o.reference?o.reference.sigma*(useS?c4(n):d2[n]):mean(spread(ref))):0
 const within=o.reference?.sigma??(n===1?avgMR(x)/d2[2]:pool/(useS?c4(n):d2[n]))
 const se=within/Math.sqrt(n)
 assert(se>0,'No within-process spread. Check reference readings and subgrouping.')
 if(f===3){
  if(t==='MA'){
   const vals=y.map((_,i)=>mean(y.slice(Math.max(0,i+1-o.width),i+1)))
   line('Moving average',vals,c,i=>se/Math.sqrt(Math.min(i+1,o.width)),0)
  }else if(t==='EW'){
   let a=c
   line('EWMA',y.map(v=>a=o.lambda*v+(1-o.lambda)*a),c,i=>se*Math.sqrt(o.lambda/(2-o.lambda)*(1-(1-o.lambda)**(2*i+2))),0)
  }else for(const dir of [1,-1]){
   let a=0
   out.push({name:dir>0?'CUSUM +':'CUSUM −',points:y.map(v=>({v:dir*(a=Math.max(0,a+dir*(v-c)/se-o.k)),l:dir>0?0:-o.h,c:0,u:dir>0?o.h:0})),note:'Standardized tabular CUSUM · reference '+o.k+' · decision interval '+o.h})
  }
  return out
 }
 if(t==='Zone'){
  let score=0
  return [{name:'Zone score',points:y.map(v=>{
   const z=(v-c)/se,side=Math.sign(z)
   if(score*side<=0||Math.abs(score)>=8)score=0
   score+=side*[0,2,4,8][Math.min(3,Math.floor(Math.abs(z)))]
   return {v:score,l:-8,c:0,u:8}
  }),zone:true,note:'Weights 0, 2, 4, 8. Reset after a signal or side change.'}]
 }
 if(f===1||t==='BW'){
  let a=y,mu=c,r=o.reference?o.reference.sigma*d2[2]:avgMR(x)
  if(t==='ZM'){
   const standards=new Map()
   for(const [,id] of ref){
    if(standards.has(id))continue
    const v=ref.filter(row=>row[1]===id).map(row=>row[0])
    assert(v.length>1&&avgMR(v)>0,'Each product needs varying reference measurements.')
    standards.set(id,[mean(v),avgMR(v)/d2[2]])
   }
   a=data.map(([v,id])=>{assert(standards.has(id),'Missing reference for product '+id);const [m,s]=standards.get(id);return (v-m)/s})
   mu=0;r=d2[2]
  }
  assert(r>0,'Reference moving ranges are zero.')
  if(t!=='MR')line(t==='ZM'?'Z · by product':n>1?'Individual subgroup means':'Individuals',a,mu,r/d2[2])
  if(t!=='I')line('Moving range',mr(a).map((v,i)=>t==='ZM'&&i&&data[i][1]!==data[i-1][1]?null:v),r,r*d3[2]/d2[2],4,0)
 }
 if(f===0){
  if(!['R','S','BW'].includes(t))line('X̄ · subgroup mean',y,c,se)
  if(t!=='X')line(useS?'S · standard deviation':'R · range',spread(data),pool,within*(useS?Math.sqrt(1-c4(n)**2):d3[n]),4,0)
 }
 return out
}
export function markSignals(chart,tests){
 const z=[],raw=[]
 let zeros=0
 for(const a of chart.points){
  a.hits=[]
  if(a.v===null){z.length=raw.length=zeros=0;continue}
  assert([a.v,a.l,a.u].every(Number.isFinite),'Unable to estimate finite limits. Review scale and reference data.')
  const outside=a.v<a.l||a.v>a.u
  if(chart.prob){if(outside)a.hits.push('Limit');continue}
  if(!chart.max){
   if(outside||chart.zone&&Math.abs(a.v)>=8)a.hits.push('Limit')
   continue
  }
  raw.push(a.v);z.push((a.v-a.c)/(a.s||1))
  a.hits=nelson(z,tests,chart.max,raw).filter(i=>i!==1).map(i=>'N'+i)
  if(tests[0]&&outside)a.hits.unshift('N1')
  zeros=a.v===0?zeros+1:0
  if(chart.zero&&zeros>=chart.zero)a.hits.push('Benneyan')
 }
}
