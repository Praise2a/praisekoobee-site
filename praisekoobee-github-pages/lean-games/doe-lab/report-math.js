// Diagnostics use the same columns, order and block coding as the mission fit.
import {qr,t95,term,avg,norm2,sum} from './stats.js'
const finite=Number.isFinite
export function audit(fit,y,indices=null){
 if(!fit.X)return null
 const keep=indices||fit.terms.map((_,i)=>i)
 const X=fit.X.map(row=>keep.map(j=>row[j])),q=qr(X,y)
 if(!q)return null
 const n=y.length,p=keep.length,df=n-p,split=!!fit.wholeResiduals
 const sst=norm2(y.map(v=>v-avg(y)))
 const sse=q.sse<=1e-24*Math.max(1,norm2(y))?0:q.sse
 const mse=!split&&df>0?sse/df:null
 const terms=keep.map((j,i)=>indices?term(fit.terms[j].name,q.b[i],q.varB[i]*mse,df,'Run'):fit.terms[j])
 const mix=terms[0].name!=='Constant'
 let prior=sst
 const coeff=terms.map((t,j)=>{
   const h=t.se>0&&t.df>0?t.se*t95(t.df):null
   const v=X.map(r=>r[j]),mu=avg(v)
   const vif=!mix&&j?q.varB[j]*norm2(v.map(a=>a-mu)):null
   let seq=null
   if(!split&&!mix&&j){
     const next=qr(X.map(r=>r.slice(0,j+1)),y).sse
     seq=Math.max(0,prior-next);prior=next
   }
   return {...t,lo:h==null?null:t.b-h,hi:h==null?null:t.b+h,vif,seq,partial:!split&&j&&!mix?t.b**2/q.varB[j]:null}
 })
 const runs=X.map((r,i)=>{
   const h=q.leverage(r),e=q.residuals[i],d=1-h
   const z=mse>0&&d>1e-9?e/Math.sqrt(mse*d):null
   const cook=z==null?null:z*z*h/(p*d)
   const flags=[Math.abs(z)>2?'Residual':'',h>2*p/n?'Leverage':'',cook>4/n?'Influence':''].filter(Boolean)
   return {order:i+1,y:y[i],fit:y[i]-e,e,h,z,cook,deleted:!split&&d>1e-9?e/d:null,flags}
 })
 const press=runs.every(r=>finite(r.deleted))?norm2(runs.map(r=>r.deleted)):null
 const variable=sst>1e-24*Math.max(1,norm2(y))
 return {coeff,runs,press,pred:variable&&press!=null?1-press/sst:null,r2:variable?1-sse/sst:null,
 adj:variable&&mse!=null?1-mse*(n-1)/sst:null,s:mse!=null?Math.sqrt(mse):null,df,split,mix}
}
// Substitute x = (physical value − midpoint) / half-range into the fitted polynomial.
export function equation(coeff,factors,physical=false){
 const poly=new Map()
 for(const t of coeff){
   const name=t.name.split('/')[0]
   const chars=/^[A-Z²]+$/.test(name)?[...name.replace(/([A-Z])²/g,'$1$1')]:[]
   let pieces=[[name==='Constant'||chars.length?'':name,t.b]]
   for(const c of chars){
     const f=factors[c.charCodeAt(0)-65]
     const [lo,mid,hi]=f.levels||[]
     const scale=physical?(f.fraction?100:(hi-lo)/2):1
     const center=physical&&!f.fraction?mid:0
     pieces=pieces.flatMap(([k,b])=>[[k+c,b/scale],[k,-center*b/scale]])
   }
   for(const [k,b] of pieces)poly.set(k,(poly.get(k)||0)+b)
 }
 return 'ŷ = '+([...poly].filter(([,v])=>Math.abs(v)>1e-13).sort(([a],[b])=>a.length-b.length).map(([k,v],i)=>(v<0?' − ':i?' + ':'')+Number(Math.abs(v).toPrecision(7))+(k?'·'+k.replace(/([A-Z])\1/g,'$1²'):'')).join('')||'0')
}
