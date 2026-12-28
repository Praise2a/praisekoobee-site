import {table,f} from './ui.js?v=nelson58'
import {avg} from './studies.js?v=nelson58'
import {fp} from '../doe-lab/stats.js'
// Balanced mixed model with part and operator random, station fixed.
// Part × station and three-way variation belong to the residual.
export function fixedStation(rows,P,O,R){
 const S=new Set(rows.map(t=>t.station)).size,n=rows.length
 const grand=avg(rows.map(t=>t.y))
 const sum=v=>v.reduce((s,x)=>s+x,0)
 function between(...keys){
  const groups=new Map()
  for(const row of rows){
   const key=keys.map(k=>row[k]).join('/')
   groups.set(key,(groups.get(key)||0)+row.y-grand)
  }
  return sum([...groups.values()].map(v=>v*v))*groups.size/n
 }
 const total=sum(rows.map(t=>(t.y-grand)**2))
 const p=between('i'),o=between('j'),s=between('station')
 const ss=[p,o,s,Math.max(0,between('i','j')-p-o),Math.max(0,between('j','station')-o-s)]
 const df=[P-1,O-1,S-1,(P-1)*(O-1),(O-1)*(S-1)]
 const names=['Part','Operator','Station','Part × Operator','Operator × Station']
 const ms=ss.map((x,i)=>x/df[i])
 function model(keep,title){
  const d=n-1-sum(df.filter((_,i)=>keep[i])),error=Math.max(0,total-sum(ss.filter((_,i)=>keep[i])))
  if(d<=0||!error)throw Error('Insufficient residual variation to fit the fixed station model.')
  const e=error/d,po=keep[3]?ms[3]:e,os=keep[4]?ms[4]:e
  const tests=names.map((label,i)=>{
   const den=[po,po+os-e,os,e,e][i]
   const nu=[keep[3]?df[3]:d,keep[3]&&keep[4]?den**2/(po**2/df[3]+os**2/df[4]+e**2/d):keep[3]?df[3]:keep[4]?df[4]:d,keep[4]?df[4]:d,d,d][i]
   const F=den>0?ms[i]/den:null
   return [label,df[i],f(ss[i],7),f(ss[i],7),f(ms[i],7),f(F,3),f(F===null?null:fp(F,df[i],nu),3),f(nu,2)]
  })
  const html='<h3>'+title+'</h3>'+table(['Source','DF','Seq SS','Adj SS','Adj MS','F-Value','P-Value','Den DF'],[...tests.filter((_,i)=>keep[i]),['Repeatability',d,f(error,7),f(error,7),f(e,7),'—','—','—'],['Total',n-1,f(total,7),'—','—','—','—','—']])
  return {html,e,po,os,d}
 }
 const full=model(names.map(()=>true),'ANOVA Table With Interactions')
 const keep=ms.map((q,i)=>i<3||fp(q/full.e,df[i],full.d)<=.05)
 const fit=model(keep,'ANOVA Table With Terms Used for Gage R&R Calculations')
 const {e,po,os}=fit
 const variance=[(ms[0]-po)/(O*S*R),(ms[1]-po-os+e)/(P*S*R),s/n,(po-e)/(S*R),(os-e)/(P*R)]
 return {html:full.html+'<p>α to remove interactions = 0.05. Station is fixed. Operator uses approximate denominator DF when both interactions remain.</p>'+fit.html,names:[...names.filter((_,i)=>keep[i]),'Repeatability'],variance:[...variance.filter((_,i)=>keep[i]).map(x=>Math.max(0,x)),e]}
}
