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
export function plan(type,reps=1){
 const rows=[]
 for(let i=0;i<(type==='full'?64:32);i++){
  const x=center.map((_,j)=>i>>j&1?1:-1)
  if(type!=='full')x[5]=x.slice(0,5).reduce((p,v)=>p*v,1)
  rows.push(x.map((v,j)=>levels[j][v+1]))
 }
 if(type==='surface'){
  for(let j=0;j<6;j++)for(const k of [0,2])rows.push(center.map((v,i)=>i===j?levels[j][k]:v))
  for(let i=0;i<6;i++)rows.push([...center])
 }
 const all=Array.from({length:reps},()=>rows.map(x=>({x:[...x]}))).flat()
 for(let i=all.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[all[i],all[j]]=[all[j],all[i]]}
 return all
}
const pairs=Array.from(codes,(_,i)=>Array.from(codes.slice(i+1),(_,j)=>[i,i+1+j])).flat()
export function fit(rows,response,degree){
 const labels=['Constant',...codes],features=x=>{
  const z=x.map((v,i)=>(v-center[i])/(levels[i][2]-center[i]))
  return [1,...z,...(degree>=2?pairs.map(([i,j])=>z[i]*z[j]):[]),...(degree===3?z.map(v=>v*v):[])]
 }
 if(degree>=2)labels.push(...pairs.map(([i,j])=>codes[i]+'×'+codes[j]))
 if(degree===3)labels.push(...Array.from(codes,c=>c+'²'))
 const y=rows.map(r=>r.y[response]),df=y.length-labels.length
 if(df<=0)return null
 const X=rows.map(r=>features(r.x)),q=qr(X,y)
 if(!q)return null
 const mean=avg(y),total=y.reduce((s,v)=>s+(v-mean)**2,0),ms=q.sse/df,model=total-q.sse,k=labels.length-1,F=model/k/ms
 if(!total||!(ms>0))return null
 const predict=x=>dot(features(x),q.b)
 return {predict,interval:x=>t95(df)*Math.sqrt(ms*(1+q.leverage(features(x)))),df,ms,F,p:fp(F,k,df),model,total,sse:q.sse,k,r2:model/total,adj:1-ms*(y.length-1)/total,
 terms:labels.map((l,i)=>term(l,q.b[i],ms*q.varB[i],df)),res:q.residuals}
}
export const loss=y=>y.reduce((s,v,i)=>s+((v-target[i])/tol[i])**2,0)
export function optimize(models){
 let best
 for(let i=0;i<15625;i++){
  const x=center.map((v,j)=>Math.round(v+(Math.floor(i/5**j)%5-2)*(levels[j][2]-v)/2))
  const y=models.map(m=>m.predict(x)),score=loss(y)
  if(!best||score<best.score)best={score,x,y}
 }
 return best
}
