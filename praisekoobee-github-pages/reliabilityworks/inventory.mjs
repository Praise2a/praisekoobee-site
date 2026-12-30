export const prices=[78,410,105,48,150]
export const types=['Standard','Critical','Insurance','Repairable','Obsolete']
const demand=[60,18,24,75,35]
export function settings(s,i){
 return s.catalog?.[i]??{min:5,max:30,lead:7,safety:3,annual:demand[i],fee:45,holding:20,type:[1,3,2,0,0][i]}
}
export function ledger(s,i){
 const p=settings(s,i),pending=s.orders.filter(o=>o.part===i&&o.state<3)
 const reserved=pending.filter(o=>o.reserved).length
 const incoming=s.deliveries.filter(d=>d.part===i&&!d.received&&!d.cancelled).reduce((a,b)=>a+b.qty,0)
 const free=s.stock[i]-reserved,position=s.stock[i]+incoming-pending.length
 const eoq=Math.ceil(Math.sqrt(2*p.annual*p.fee/(prices[i]*p.holding/100)))
 const rop=Math.ceil(p.annual*p.lead/365+p.safety)
 const reorder=position<=Math.max(rop,p.min)&&p.type!==4
 const order=reorder?Math.max(0,Math.min(p.max-position,Math.max(eoq,p.min-position+1))):0
 const usage=s.orders.filter(o=>o.part===i&&o.start!=null)
 const months=Array(12).fill(0)
 for(const o of usage){
  const m=Math.floor((s.h-o.start)/730)
  if(m>=0&&m<12)months[m]++
 }
 const avg=months.reduce((a,b)=>a+b,0)/12
 const cv=avg?Math.sqrt(months.reduce((n,x)=>n+(x-avg)**2,0)/12)/avg:null
 return {...p,pending,reserved,incoming,free,position,eoq,rop,order,value:prices[i]*s.stock[i],annualValue:prices[i]*p.annual,issued:usage.length,cv,xyz:s.h<8760||cv==null?'—':cv<=.5?'X':cv<=1?'Y':'Z'}
}
export function classify(s){
 const rows=prices.map((_,i)=>({...ledger(s,i),i})).sort((a,b)=>b.annualValue-a.annualValue)
 let running=0,total=rows.reduce((v,r)=>v+r.annualValue,0)
 for(const r of rows){
  r.abc=!total?'—':running<total*.8?'A':running<total*.95?'B':'C'
  running+=r.annualValue
 }
 return rows
}
export function configureStock(s,i,p){
 if(![p.min,p.max,p.safety,p.lead,p.annual,p.fee,p.holding].every(v=>Number.isInteger(v)&&v>=0&&v<=100000)||!types[p.type]||p.min>=p.max||p.safety>p.max||!p.lead||!p.holding||p.holding>100)return 'Check limits. Maximum must exceed minimum, holding % and lead time must be positive.'
 if(p.type===4&&s.orders.some(o=>o.part===i&&o.state<3))return 'Resolve open demand before retiring a part.'
 ;(s.catalog??={})[i]=p
 return ''
}
export function movement(s,i,delta,reason){
 s.stock[i]+=delta
 ;(s.moves??=[]).push([s.h,i,delta,s.stock[i],reason])
}
export function reconcile(s,i,count,reason='Cycle count'){
 if(!Number.isInteger(count)||count<0||count>100000)return 'Use a nonnegative whole stock quantity.'
 if(count<ledger(s,i).reserved)return 'Release reservations before reducing the recorded quantity.'
 let missing=(s.lots||[]).filter(x=>x.part===i).reduce((sum,x)=>sum+x.left,0)-count
 for(const lot of s.lots||[])if(missing>0&&lot.part===i){
  const lost=Math.min(lot.left,missing);lot.left-=lost;missing-=lost
 }
 movement(s,i,count-s.stock[i],reason)
 return ''
}
export function reserve(s,o){
 if(!o||o.state>=3)return 'Only pending orders can reserve parts.'
 if(o.reserved){o.reserved=false;return ''}
 if(ledger(s,o.part).free<=0)return 'All units are committed or unavailable.'
 o.reserved=true
 return ''
}
export function issue(s,o){
 const i=o.part
 if(!s.stock[i]||(!o.reserved&&!ledger(s,i).free)){
  if(o.blockedAt==null){o.blockedAt=s.h;s.stockouts=(s.stockouts||0)+1}
  return 'Part unavailable. Check reservations and order from Stores.'
 }
 if(o.blockedAt!=null)o.waited=s.h-o.blockedAt
 o.reserved=false
 movement(s,i,-1,'Issue WO '+o.id)
 if(settings(s,i).type===3)s.cores={...s.cores,[i]:(s.cores?.[i]||0)+1}
 return ''
}
export function refurbish(s,i){
 if(!s.cores?.[i])return 'No worn core in stock.'
 const amount=.35*prices[i]
 s.cores[i]--;s.cost[1]+=amount
 s.deliveries.push({part:i,qty:1,eta:s.h+72,amount,source:'Rebuild'})
 return ''
}
export function carry(s){
 const charge=prices.reduce((n,v,i)=>n+v*s.stock[i]*settings(s,i).holding/876000,0)
 s.carrying=(s.carrying||0)+charge
}
