import {qr,fp,term,avg,dot,t95} from '../doe-lab/stats.js'
export const factors=[['Pressure','kPa',12,24],['Barrel length','cm',25,45],['Elevation','°',25,55],['Ball mass','g',30,50],['Nozzle','mm',10,16],['Rotation','°',-6,6]]
export const levels=factors.map(([,,lo,hi])=>[lo,(lo+hi)/2,hi])
export const center=levels.map(l=>l[1]),codes='ABCDEF'
export const target=[7,0],tol=[.35,.12]
export function sample(x,random=Math.random){
 const noise=()=>Math.sqrt(-2*Math.log(1-random()))*Math.cos(2*Math.PI*random())
 const [p,l,e,m,n,r]=x,rad=Math.PI/180
 // Empirical foam-ball training response with launch jitter and simulated crosswind.
 const speed=8*Math.sqrt(p/18*40/m)*(1+.011*(l-35)-.00055*(l-35)**2)*(1+.04*(n-13)-.006*(n-13)**2)+.055*noise()
 const a=(e+.22*noise())*rad,b=(r+.15*noise())*rad,h=.72+l/100*Math.sin(a)
 const vy=speed*Math.sin(a),time=(vy+Math.sqrt(vy*vy+19.62*h))/9.81
 const vx=speed*Math.cos(a)*Math.cos(b),vz=speed*Math.cos(a)*Math.sin(b)
 const drift=.37*40/m+.028*noise()
 return {time,at:t=>[vx*t,h+vy*t-4.905*t*t,vz*t+drift*t*t/2],y:[vx*time,vz*time+drift*time*time/2]}
}
export const all=center.map((_,i)=>i)
export function plan(type,reps=1,active=all){
 const k=active.length,rows=[]
 const fractional=type==='half'||(type==='surface'&&k===6)
 if(fractional&&k!==6)throw RangeError('Six factors required')
 function add(z,pt){
  const x=[...center]
  active.forEach((id,j)=>x[id]=levels[id][z[j]+1])
  rows.push({x,pt})
 }
 for(let i=0;i<2**(k-Number(fractional));i++){
  const z=active.map((_,j)=>i>>j&1?1:-1)
  if(fractional)z[5]=z.slice(0,5).reduce((p,v)=>p*v,1)
  add(z,1)
 }
 if(type==='surface'){
  for(let j=0;j<k;j++)for(const v of [-1,1])add(active.map((_,i)=>i===j?v:0),-1)
  for(let i=0;i<6;i++)add(active.map(()=>0),0)
 }
 const runs=Array.from({length:reps},()=>rows).flat().map(({x,pt},i)=>({x:[...x],pt,std:i+1}))
 for(let i=runs.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[runs[i],runs[j]]=[runs[j],runs[i]]}
 return runs
}
export function fit(rows,response,degree,active=all){
 const pairs=active.flatMap((i,j)=>active.slice(j+1).map(k=>[i,k]))
 const labels=['Constant',...active.map(i=>codes[i])],features=x=>{
  const z=x.map((v,i)=>(v-center[i])/(levels[i][2]-center[i]))
  return [1,...active.map(i=>z[i]),...(degree>=2?pairs.map(([i,j])=>z[i]*z[j]):[]),...(degree===3?active.map(i=>z[i]**2):[])]
 }
 if(degree>=2)labels.push(...pairs.map(([i,j])=>codes[i]+'×'+codes[j]))
 if(degree===3)labels.push(...active.map(i=>codes[i]+'²'))
 const y=rows.map(r=>r.y[response]),df=y.length-labels.length
 if(df<=0)return null
 const X=rows.map(r=>features(r.x)),q=qr(X,y)
 if(!q)return null
 const mean=avg(y),total=y.reduce((s,v)=>s+(v-mean)**2,0),ms=q.sse/df,model=total-q.sse,k=labels.length-1,F=model/k/ms
 if(!total||!(ms>0))return null
 const predict=x=>dot(features(x),q.b)
 const groups=new Map()
 rows.forEach((r,i)=>{
  const id=active.map(j=>r.x[j]).join(',')
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(y[i])
 })
 const pureDF=rows.length-groups.size,lofDF=df-pureDF
 let pureSS=0
 for(const g of groups.values()){
  const mean=avg(g)
  pureSS+=g.reduce((s,v)=>s+(v-mean)**2,0)
 }
 const lofSS=Math.max(0,q.sse-pureSS)
 const lofF=lofDF&&pureDF&&pureSS>0?lofSS/lofDF/(pureSS/pureDF):null
 const lofP=lofF==null?null:fp(lofF,lofDF,pureDF)
 const leverage=X.map(q.leverage)
 const press=leverage.some(h=>h>=1-1e-10)?null:q.residuals.reduce((v,e,i)=>v+(e/(1-leverage[i]))**2,0)
 const predicted=press==null?null:Math.max(0,1-press/total)
 const vif=labels.map((_,i)=>{
  if(!i)return null
  const mean=avg(X.map(row=>row[i]))
  return q.varB[i]*X.reduce((s,row)=>s+(row[i]-mean)**2,0)
 })
 const seFit=x=>Math.sqrt(ms*q.leverage(features(x)))
 return {vif,predicted,seFit,ci:x=>t95(df)*seFit(x),pureDF,pureSS,lofDF,lofSS,lofF,lofP,predict,interval:x=>t95(df)*Math.sqrt(ms*(1+q.leverage(features(x)))),df,ms,F,p:fp(F,k,df),model,total,sse:q.sse,k,r2:model/total,adj:1-ms*(y.length-1)/total,
 terms:labels.map((l,i)=>term(l,q.b[i],ms*q.varB[i],df)),res:q.residuals}
}
export const loss=y=>y.reduce((s,v,i)=>s+((v-target[i])/tol[i])**2,0)
export function optimize(models,active=all){
 let best
 for(let i=0;i<5**active.length;i++){
  const x=center.map((v,j)=>!active.includes(j)?v:Math.round(v+(Math.floor(i/5**active.indexOf(j))%5-2)*(levels[j][2]-v)/2))
  const y=models.map(m=>m.predict(x)),score=loss(y)
  if(!best||score<best.score)best={score,x,y}
 }
 return best
}
