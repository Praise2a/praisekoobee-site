import {requiredMaterials} from './asset-core.mjs?v=rw3'
const demandQty=(o,i)=>requiredMaterials(o).filter(m=>m.part===i).reduce((n,m)=>n+m.qty,0)
export const prices=[78,410,105,48,150]
export const types=['Standard','Critical','Insurance','Repairable','Obsolete']
const demand=[60,18,24,75,35]
export function settings(s,i){
 return s.catalog?.[i]??{min:5,max:30,lead:7,safety:3,annual:demand[i],fee:45,holding:20,type:[1,3,2,0,0][i]}
}
export function ledger(s,i){
 const p=settings(s,i),pending=s.orders.filter(o=>o.state<3&&demandQty(o,i)>0)
 const reserved=pending.filter(o=>o.reserved).reduce((n,o)=>n+demandQty(o,i),0)
 const incoming=s.deliveries.filter(d=>d.part===i&&!d.received&&!d.cancelled).reduce((a,b)=>a+b.qty,0)
 const free=s.stock[i]-reserved,position=s.stock[i]+incoming-pending.reduce((n,o)=>n+demandQty(o,i),0)
 const eoq=Math.ceil(Math.sqrt(2*p.annual*p.fee/(prices[i]*p.holding/100)))
 const rop=Math.ceil(p.annual*p.lead/365+p.safety)
 const reorder=position<=Math.max(rop,p.min)&&p.type!==4
 const order=reorder?Math.max(0,Math.min(p.max-position,Math.max(eoq,p.min-position+1))):0
 const usage=s.orders.filter(o=>o.start!=null&&(o.actualMaterials?o.actualMaterials.some(m=>m.part===i&&m.qty>0):o.part===i))
 const qty=o=>o.actualMaterials?o.actualMaterials.filter(m=>m.part===i).reduce((n,m)=>n+m.qty,0):1
 const months=Array(12).fill(0)
 for(const o of usage){
  const m=Math.floor((s.h-o.start)/730)
  if(m>=0&&m<12)months[m]+=qty(o)
 }
 const avg=months.reduce((a,b)=>a+b,0)/12
 const cv=avg?Math.sqrt(months.reduce((n,x)=>n+(x-avg)**2,0)/12)/avg:null
 return {...p,pending,reserved,incoming,free,position,eoq,rop,order,value:prices[i]*s.stock[i],annualValue:prices[i]*p.annual,issued:usage.reduce((n,o)=>n+qty(o),0),cv,xyz:s.h<8760||cv==null?'—':cv<=.5?'X':cv<=1?'Y':'Z'}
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
 if(p.type===4&&s.orders.some(o=>o.state<3&&demandQty(o,i)>0))return 'Resolve open demand before retiring a part.'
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
 const materials=requiredMaterials(o)
 if(!materials.length)return 'This service has no spare-part requirement.'
 if(materials.some(m=>ledger(s,m.part).free<m.qty))return 'Complete planned materials are committed or unavailable.'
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
 traceIssue(s,o,i,1)
 if(settings(s,i).type===3)s.cores={...s.cores,[i]:(s.cores?.[i]||0)+1}
 return ''
}
export function refurbish(s,i){
 if(!s.cores?.[i])return 'No worn core in stock.'
 const amount=.35*prices[i]
 s.cores[i]--;s.cost[1]+=amount
 s.deliveries.push({part:i,qty:1,eta:s.h+72,amount,source:'Rebuild'})
 ;(s.rebuildLedger??=[]).push({part:i,h:s.h,eta:s.h+72,cost:amount})
 return ''
}
export function carry(s){
 const charge=prices.reduce((n,v,i)=>n+v*s.stock[i]*settings(s,i).holding/876000,0)
 s.carrying=(s.carrying||0)+charge
}

// Trace issued units and bin-level master records while retaining existing quantity/lot accounting.
export const partSku=i=>'RW-'+String(i+1).padStart(3,'0')
export function master(s,i){
 const standard=prices[i],lots=(s.lots||[]).filter(x=>x.part===i&&x.left>0),known=lots.reduce((n,x)=>n+x.left,0)
 const knownValue=lots.reduce((n,x)=>{
  const d=s.deliveries.find(v=>v.id===x.po&&v.received&&v.v===x.v&&v.amount>0)
  return n+x.left*(d?d.amount/d.qty:standard)
 },0)
 return {sku:partSku(i),bin:s.partBins?.[i]||'WH-A'+String(i+1).padStart(2,'0')+'-01',standard,standardValue:standard*s.stock[i],estimatedActualValue:knownValue+Math.max(0,s.stock[i]-known)*standard,trackedLotUnits:known}
}
export function relocate(s,i,bin){
 bin=String(bin||'').trim().toUpperCase()
 if(!prices[i]||!/^[-A-Z0-9]{3,24}$/.test(bin))return 'Use 3–24 letters, digits or hyphens for a bin location.'
 const previous=master(s,i).bin
 ;(s.partBins??={})[i]=bin
 ;(s.binTransfers??=[]).push({h:s.h,part:i,from:previous,to:bin,qty:s.stock[i]})
 return ''
}
export function findSku(code){const i=prices.findIndex((_,j)=>partSku(j)===String(code||'').trim().toUpperCase());return i>=0?i:null}
export function stockoutExposure(s,i){
 const jobs=s.orders.filter(o=>o.part===i&&o.blockedAt!=null)
 const hours=jobs.reduce((n,o)=>n+(o.waited??Math.max(0,s.h-o.blockedAt)),0)
 return {jobs:jobs.length,waitHours:hours,upperBoundLostContribution:hours*(s.nominalRate??1.8)*120}
}

export function traceIssue(s,o,part,qty){
 const history=s.serialLedger??=[]
 const serials=o.serials??=[]
 for(let j=0;j<qty;j++){
  const serial=partSku(part)+'-WO'+String(o.id).padStart(5,'0')+'-'+String(history.length+1).padStart(5,'0')
  serials.push(serial);history.push({h:s.h,part,serial,work:o.id,asset:o.i,bin:master(s,part).bin})
 }
 o.serial=serials[0]
}
