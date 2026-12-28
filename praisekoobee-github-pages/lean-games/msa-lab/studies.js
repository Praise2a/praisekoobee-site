import {detect} from '../statistical-engineering-lab/signals.js?v=attr15'
import {fp,t95,logGamma} from '../doe-lab/stats.js'
export const seq=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i))
export const avg=a=>a.reduce((s,x)=>s+x,0)/a.length
const ss=(a,c)=>a.reduce((s,x)=>s+(x-c)**2,0)
export const sd=a=>Math.sqrt(ss(a,avg(a))/(a.length-1))
export const people=['Avery','Morgan','Sam']
export function create(k,P,O,R,repair=false){
 let seed=8375+100*k+Number(repair)*587
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296}
 const normal=()=>Math.sqrt(-2*Math.log(random()))*Math.cos(2*Math.PI*random())
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const rows=[]
 for(let r=0;r<R;r++){
 const order=seq(P).flatMap(i=>seq(O,j=>({i,j})))
 if(k!==3)shuffle(order)
 for(const {i,j} of order){
 const x=[0,5,6].includes(k)?4.87+.26*i/(P-1):k===2?4.8+.4*i/(P-1):k===4?Number(i%2===0):5
 let y
 if([0,5,6].includes(k))y=x+(repair?.0007:k===6?.001:k===5?.08:.016)*(j-.5*(O-1))+.0025*normal()+.001*Math.sin(i+j)
 if(k===1)y=x+(repair?0:.018)+.003*normal()
 if(k===2)y=x+(repair?0:.16)*(x-5)+.003*normal()
 if(k===3)y=x+(repair?0:Math.max(0,i-22)*.0035)+.003*normal()
 if(k===4)y=random()<(repair?.012:j===1?.32:.08)?1-x:x
 rows.push({i,j,r,x:+x.toFixed(5),y:+y.toFixed(4)})
 if(k===6)rows.push({i,j,r,station:1,x:+x.toFixed(5),y:+(x+(repair?.0005:.04)+.0025*normal()+.001*j).toFixed(4)})
 }
 }
 return rows
}
export function crossed(rows,P,O,R){
 const mat=seq(P,()=>seq(O,()=>[]))
 for(const {i,j,y} of rows)mat[i][j].push(y)
 if(mat.some(a=>a.some(c=>c.length!==R)))throw Error('Incomplete crossed design')
 const cells=mat.map(a=>a.map(avg)),part=cells.map(avg),op=seq(O,j=>avg(cells.map(a=>a[j]))),m=avg(part)
 let e=0,ab=0
 mat.forEach((a,i)=>a.forEach((c,j)=>{
 e+=ss(c,cells[i][j]);ab+=R*(cells[i][j]-part[i]-op[j]+m)**2
 }))
 const df=[P-1,O-1,(P-1)*(O-1),P*O*(R-1)]
 const sums=[O*R*ss(part,m),P*R*ss(op,m),ab,e],ms=sums.map((v,i)=>v/df[i])
 const variance=[ms[3],Math.max(0,(ms[1]-ms[2])/(P*R)),Math.max(0,(ms[2]-ms[3])/R),Math.max(0,(ms[0]-ms[2])/(O*R))]
 const [repeat,operator,interaction,pv]=variance,g=repeat+operator+interaction,total=g+pv
 const anova=ms.map((v,i)=>{
 const d=i===2?3:2,F=i<3&&ms[d]>0?v/ms[d]:null
 return [df[i],sums[i],v,F,F===null?null:fp(F,df[i],df[d])]
 })
 return {variance,g,total,anova,cells,op,sv:total?100*Math.sqrt(g/total):null,ndc:g?Math.max(1,Math.floor(1.41*Math.sqrt(pv/g))):null}
}
export function bias(rows){
 const a=rows.map(r=>r.y-r.x),m=avg(a),s=sd(a),se=s/Math.sqrt(a.length),h=t95(a.length-1)*se
 return {m,s,lo:m-h,hi:m+h,p:se?fp((m/se)**2,1,a.length-1):null}
}
export function linear(rows){
 const x=rows.map(r=>r.x),y=rows.map(r=>r.y-r.x),xm=avg(x),ym=avg(y),xx=ss(x,xm)
 const slope=x.reduce((v,a,i)=>v+(a-xm)*(y[i]-ym),0)/xx
 const fit=t=>ym+slope*(t-xm),df=x.length-2
 const se=Math.sqrt(ss(y.map((v,i)=>v-fit(x[i])),0)/df/xx),h=t95(df)*se
 return {slope,lo:slope-h,hi:slope+h,fit,p:se?fp((slope/se)**2,1,df):null}
}
export function stability(rows){
 const y=rows.map(r=>r.y),mr=y.slice(1).map((v,i)=>Math.abs(v-y[i]))
 const c=avg(y.slice(0,20)),d=avg(mr.slice(0,19)),h=3*d/1.128379167
 const check=(v,m,s,n,count)=>d?detect(v,seq(count,i=>i+1),v.map(()=>m),v.map(()=>s),n):{hits:{},flags:[]}
 const upper=3.267*d,I=check(y,c,h/3,1,8),M=check(mr,d,(upper-d)/3,2,4)
 const signals=[...new Set([...I.flags,...M.flags])].sort((a,b)=>a-b)
 return {c,lo:c-h,hi:c+h,mr,d,signals,I,M,upper}
}
export function agreement(rows,P,O){
 return seq(O,j=>{
 const a=rows.filter(t=>t.j===j),good=a.filter(t=>t.x),bad=a.filter(t=>!t.x)
 const escapes=bad.filter(t=>t.y).length,rejects=good.filter(t=>!t.y).length
 const match=1-(escapes+rejects)/a.length,px=avg(a.map(t=>t.x)),py=avg(a.map(t=>t.y)),chance=px*py+(1-px)*(1-py)
 const consistent=seq(P,i=>new Set(a.filter(t=>t.i===i).map(t=>t.y)).size===1).filter(Boolean).length
 return {consistent:consistent/P,match,kappa:chance===1?null:(match-chance)/(1-chance),escapes,rejects,fa:escapes/bad.length,fr:rejects/good.length}
 })
}

// Expected mean squares for balanced random designs. Each bit denotes a factor.
export function expanded(rows,P,O,R){
 const sizes=[P,O,new Set(rows.map(t=>t.station??0)).size],N=rows.length,grand=avg(rows.map(t=>t.y)),terms=[]
 for(let mask=1;mask<=7;mask++){
 const groups=new Map()
 for(const t of rows){
 const key=[t.i,t.j,t.station].filter((_,i)=>mask&(1<<i)).join('/')
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(t.y)
 }
 const df=sizes.reduce((a,v,i)=>a*(mask&(1<<i)?v-1:1),1)
 const sum=[...groups.values()].reduce((a,g)=>a+g.length*(avg(g)-grand)**2,0)-terms.filter(t=>(mask&t.mask)===t.mask).reduce((a,t)=>a+t.sum,0)
 const mult=N/groups.size
 terms.push({mask,df,sum,ms:sum/df,mult})
 }
 const err=ss(rows.map(t=>t.y),grand)-terms.reduce((s,t)=>s+t.sum,0),df=N-P*O*sizes[2],ve=err/df
 for(const a of [...terms].reverse()){
 a.raw=(a.ms-ve-terms.filter(t=>t.mask!==a.mask&&(t.mask&a.mask)===a.mask).reduce((s,t)=>s+t.raw*t.mult,0))/a.mult
 a.v=Math.max(0,a.raw)
 }
 return [...terms,{mask:8,df,sum:err,ms:ve,v:ve}]
}
export function nested(rows,P,O,R){
 const m=avg(rows.map(t=>t.y))
 let sop=0,sp=0,se=0
 for(let j=0;j<O;j++){
 const a=rows.filter(t=>t.j===j),b=avg(a.map(t=>t.y))
 sop+=P*R*(b-m)**2
 for(let i=0;i<P;i++){
 const g=a.filter(t=>t.i===i).map(t=>t.y)
 sp+=R*(avg(g)-b)**2;se+=ss(g,avg(g))
 }
 }
 const df=[O-1,O*(P-1),O*P*(R-1)],sums=[sop,sp,se],ms=sums.map((s,i)=>s/df[i])
 return ms.map((v,i)=>({df:df[i],sum:sums[i],ms:v,v:i===2?v:Math.max(0,(v-ms[i+1])/(i?R:P*R)),p:i<2&&ms[i+1]?fp(v/ms[i+1],df[i],df[i+1]):null}))
}
export function rangeMethod(rows,P,O,R){
 // Standard normal range mean and variance, integrated over the joint density of min and max.
 const factor=(m,g=1)=>rangeConstants(m,g).factor
 const range=a=>Math.max(...a)-Math.min(...a)
 const {op,cells}=crossed(rows,P,O,R)
 const ve=(avg(seq(P,i=>avg(seq(O,j=>range(rows.filter(t=>t.i===i&&t.j===j).map(t=>t.y))))))/factor(R,P*O))**2
 const vo=Math.max(0,(range(op)/factor(O))**2-ve/(P*R)),vp=(range(cells.map(avg))/factor(P))**2
 return [ve,vo,0,vp]
}

 const d2=[0, 0, 1.12837917, 1.69256875, 2.05875075, 2.32592895, 2.53441272, 2.70435675, 2.84720061, 2.97002632, 3.07750546, 3.1728727, 3.25845528, 3.33598035, 3.40676311, 3.47182689, 3.53198279, 3.58788396, 3.64006376, 3.68896302, 3.73495012],d3sq=[0, 0, 0.72676045, 0.78919782, 0.77406246, 0.74663759, 0.71917132, 0.69423114, 0.67212368, 0.65259624, 0.63528979, 0.61986434, 0.60602853, 0.59354115, 0.58220423, 0.57185573, 0.56236212, 0.55361307, 0.54551643, 0.53799513, 0.53098379]

export function rangeConstants(m,g=1){
 if(m>20&&!d2[m]){
  // Integrate the joint density of the two extremes of m standard normal draws.
  const h=.04
  function normal(x){
   let v=x,total=x
   for(let i=1;i<160;i++){v*=x*x/(2*i+1);total+=v}
   return .5+total*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI)
  }
  const grid=seq(401,i=>{
   const x=-8+i*h
   return {x,d:h*Math.exp(-x*x/2)/Math.sqrt(2*Math.PI),F:normal(x)}
  })
  let s=0,q=0,mass=0
  for(const l of grid)for(const r of grid){
   if(r.x<=l.x)continue
   const p=m*(m-1)*l.d*r.d*(r.F-l.F)**(m-2),w=r.x-l.x
   mass+=p;s+=p*w;q+=p*w*w
  }
  d2[m]=s/mass;d3sq[m]=q/mass-d2[m]**2
 }
 const factor=Math.sqrt(d2[m]**2+d3sq[m]/g)
 // Equivalent degrees of freedom from the first two range moments.
 let lo=1,hi=1e6
 for(let j=0;j<48;j++){
  const f=(lo+hi)/2,c=Math.sqrt(2/f)*Math.exp(logGamma((f+1)/2)-logGamma(f/2))
  if(c<d2[m]/factor)lo=f;else hi=f
 }
 return {factor,df:Math.round((lo+hi)/2)}
}
