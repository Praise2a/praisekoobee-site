import {movement,prices,settings} from './inventory.mjs'
export const vendors=[
 {name:'Northline Supply',cost:1,hours:168,quality:.96,onTime:.94,life:1,warranty:90},
 {name:'Ridge Components',cost:.78,hours:336,quality:.87,onTime:.8,life:.81,warranty:30},
 {name:'Rapid Industrial',cost:1.4,hours:24,quality:.99,onTime:.98,life:1.08,warranty:180}
]
export function quote(s,part,qty,v){
 const vendor=vendors[v],p=settings(s,part)
 return {part,qty,v,amount:Math.round(100*(qty*prices[part]*vendor.cost+p.fee))/100,lead:v===0?p.lead*24:vendor.hours}
}
export function requisition(s,part,qty,v){
 if(!vendors[v]||!prices[part]||!Number.isInteger(qty)||qty<1||qty>200)return 'Choose a valid part and 1 to 200 units.'
 if(settings(s,part).type===4)return 'Obsolete part. Review its replacement policy.'
 if(s.suspended?.[v])return 'Supplier is suspended.'
 ;(s.requests??=[]).push({...quote(s,part,qty,v),at:s.h,state:'Pending',id:(s.requests?.length||0)+1})
 return ''
}
export function decide(s,r,accept){
 if(!r||r.state!=='Pending')return 'Requisition already decided.'
 if(!accept){r.state='Declined';return ''}
 if(s.suspended?.[r.v]||settings(s,r.part).type===4)return 'Supplier or part is unavailable.'
 if(r.amount+s.cost.reduce((a,b)=>a+b,0)>s.budget)return 'Insufficient funds.'
 r.state='Ordered';r.ordered=s.h
 s.cost[1]+=r.amount
 let seed=(s.initial+Math.imul(r.id,747796405))>>>0
 const draw=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const supplier=vendors[r.v],promised=s.h+r.lead
 const eta=promised+(draw()>supplier.onTime?48:0)
 const rejected=Array.from({length:r.qty},()=>draw()>supplier.quality).filter(Boolean).length
 s.deliveries.push({...r,source:supplier.name,eta,promised,rejected})
 return ''
}
export function receive(s,d){
 if(d.received||d.cancelled||d.arrived!=null||d.eta>s.h)return
 d.arrived=s.h
 if(d.v!=null){d.state='Quarantine';return}
 movement(s,d.part,d.qty,d.source||'Delivery')
 d.received=true
}
export function release(s,d){
 if(!d||d.state!=='Quarantine')return 'Receipt is not awaiting inspection.'
 const accepted=d.qty-d.rejected
 if(accepted){
  movement(s,d.part,accepted,'PO '+d.id)
  ;(s.lots??=[]).push({part:d.part,left:accepted,v:d.v,po:d.id,at:s.h})
 }
 d.accepted=accepted;d.received=true;d.state=d.rejected?'Rejected units':'Accepted'
 s.requests[d.id-1].state=d.state
 return ''
}
export function claim(s,d){
 if(!d||!d.received||!d.rejected||d.claimed)return 'No open quality claim.'
 if(s.h>d.arrived+vendors[d.v].warranty*24)return 'Claim window expired.'
 d.claimed=true
 s.deliveries.push({part:d.part,qty:d.rejected,v:d.v,id:d.id,eta:s.h+24,amount:0,promised:s.h+24,source:d.source,rejected:0,state:'Replacement'})
 return ''
}
export function assignLot(s,o){
 const lot=s.lots?.find(l=>l.part===o.part&&l.left>0)
 if(!lot)return
 lot.left--
 o.vendor=lot.v;o.po=lot.po;o.life=vendors[lot.v].life
 o.expires=lot.at+vendors[lot.v].warranty*24
}
export function failureNotice(s,a,part){
 const item=a.installed?.[part]
 if(!item||item.expires<s.h||item.failed!=null)return
 item.failed=s.h
 ;(s.claims??=[]).push({...item,i:a.i,part})
}
export function warranty(s,n){
 const item=s.claims?.[n]
 if(!item||item.sent!=null)return 'No open warranty claim.'
 if(s.h-item.failed>168)return 'Seven-day filing window expired.'
 item.sent=s.h
 s.deliveries.push({part:item.part,qty:1,v:item.vendor,id:item.po,eta:s.h+24,amount:0,promised:s.h+24,source:vendors[item.vendor].name,rejected:0,state:'Warranty'})
 return ''
}
