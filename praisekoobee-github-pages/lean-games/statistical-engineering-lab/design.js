import {fmt} from './methods.js?v=design12'
export const designs=[
 ['1 Proportion','Comparison p','Hypothesized p','Normal approximation',500,.03,.06],
 ['2 Proportions','Comparison p','Baseline p','Pooled normal approximation',500,.03,.06],
 ['1 Variance','SD ratio',null,'Chi-square test',50,.8,1],
 ['2 Variances','SD ratio',null,'F test · Normal populations',50,1.5,1],
 ['One-Way ANOVA','Maximum difference (mm)','Within-group SD (mm)','Balanced design · Overall F test',15,.02,.02]
]
// Noncentral F survival via a Poisson mixture of complementary beta probabilities.
function anova(n,g,s,a){
 const u=g-1,v=g*(n-1),c=jStat.centralF.inv(1-a,u,v)
 const x=v/(v+u*c),terms=[]
 return d=>{
  const h=n*(d/s)**2/4
  if(h>500)return 1
  let w=Math.exp(-h),total=0
  for(let i=0;i<=h+12*Math.sqrt(h+1)+15;i++){
   terms[i]??=jStat.ibeta(x,v/2,u/2+i)
   total+=w*terms[i]
   w*=h/(i+1)
  }
  return Math.min(1,total)
 }
}
export function design(mode,n,d,p,s,a,k,g,dir){
 const [name,label,base,spread]=designs[k-22],prop=k<24,anovaTest=k===26
 const groups=anovaTest?g:[23,25].includes(k)?2:1
 const unit=groups===1?'tubes':'tubes per group'
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 check(Number.isInteger(groups)&&groups>=1&&groups<=20&&(!anovaTest||groups>=2),'Enter 2 to 20 factor levels.')
 check(!prop||s>0&&s<1,'Enter a reference proportion strictly between 0 and 1.')
 check(!anovaTest||s>0,'Enter a positive within-group standard deviation.')
 const center=prop?s:anovaTest?0:1
 const min=prop?1:2,max=100000
 check(mode==='n'||Number.isInteger(n)&&n>=min&&n<=max,'Enter a whole sample size from '+min+' to '+max+'.')
 check(mode==='d'||d>0&&(!prop||d<1)&&d!==center,'Enter a positive alternative different from the null. Proportions must be below 1.')
 check(mode==='p'||p>a&&p<1,'Target power must exceed α and be less than 1.')
 const curves=new Map(),z=jStat.normal.inv(1-a/2,0,1)
 function curve(size){
  if(anovaTest)return anova(size,g,s,a)
  if(prop)return q=>{
   const b=k===22?s:(s+q)/2
   const c=z*Math.sqrt(groups*b*(1-b)),h=(q-s)*Math.sqrt(size)
   const sd=Math.sqrt(q*(1-q)+(groups-1)*s*(1-s))
   return jStat.normal.cdf(h-c,0,sd)+jStat.normal.cdf(-h-c,0,sd)
  }
  const f=size-1,dist=k===24?jStat.chisquare:jStat.centralF
  const lo=dist.inv(a/2,f,f),hi=dist.inv(1-a/2,f,f)
  return r=>dist.cdf(lo/(r*r),f,f)+1-dist.cdf(hi/(r*r),f,f)
 }
 function power(size,x){
  if(!curves.has(size))curves.set(size,curve(size))
  return curves.get(size)(x)
 }
 if(mode==='n'){
  let l=min-1,h=min
  while(h<max&&power(h,d)<p){l=h;h=Math.min(max,2*h)}
  check(power(h,d)>=p,'Target power exceeds the 100,000 per sample planning limit.')
  while(h-l>1){const m=Math.floor((l+h)/2);if(power(m,d)>=p)h=m;else l=m}
  n=h
 }
 if(mode==='d'){
  let l=center,h=anovaTest?s:dir==='lower'?1e-10:prop?1-1e-10:2
  if(!prop&&h>l)for(let i=0;i<32&&power(n,h)<p;i++)h*=2
  check(power(n,h)>=p,'Target power is unreachable in this direction. Increase sample size.')
  for(let i=0;i<60;i++){const m=(l+h)/2;if(power(n,m)>=p)h=m;else l=m}
  d=h
 }
 const actual=power(n,d)
 check(Number.isFinite(actual)&&actual>=0&&actual<=1.000001,'Check the design parameters.')
 const span=Math.max(1.3*Math.abs(d-center),prop?3*Math.sqrt(s*(1-s)/n):anovaTest?5*s/Math.sqrt(n):3/Math.sqrt(n))
 const low=anovaTest?0:Math.max(Math.min(.00001,d/2,center/2),center-span)
 const high=prop?Math.min(Math.max(.99999,(1+d)/2,(1+s)/2),center+span):center+span
 const warning=prop&&n*Math.min(d,1-d,s,1-s)<10?' Expected counts are small. Check the design with an exact binomial method before relying on this approximation.':''
 const note='Plan for '+n+' '+unit+(groups>1?' ('+groups*n+' total)':'')+'. At '+label+' = '+fmt(d)+', detection probability is '+(100*actual).toFixed(2)+'%.'+(mode==='n'&&n>min?' With '+(n-1)+' '+unit+', power is '+(100*power(n-1,d)).toFixed(3)+'%.':'')+warning
 return {mode,n,d,p,s,a,actual,low,high,power,name,unit,label,spread,note,groups,info:base?base+' = '+fmt(s):'Null SD ratio = 1'}
}
export function designReport(m){
 return '<h3>'+m.name+'</h3><p>'+m.info+' · α = '+m.a+(m.groups>1?' · Groups = '+m.groups:'')+'</p><h3>Results</h3><div class="scroll"><table><thead><tr><th>'+m.label+'</th><th>Sample size<br>('+m.unit+')</th><th>Target Power</th><th>Actual Power</th></tr></thead><tbody><tr><td>'+fmt(m.d)+'</td><td>'+m.n+'</td><td>'+(m.mode==='p'?'—':fmt(m.p))+'</td><td>'+m.actual.toFixed(6)+'</td></tr></tbody></table></div>'
}
