import {movement,prices,settings} from './inventory.mjs?v=rw7'
export const vendors=[
 {name:'Northline Supply',cost:1,hours:168,quality:.96,onTime:.94,life:1,warranty:90},
 {name:'Ridge Components',cost:.78,hours:336,quality:.87,onTime:.8,life:.81,warranty:30},
 {name:'Rapid Industrial',cost:1.4,hours:24,quality:.99,onTime:.98,life:1.08,warranty:180}
]
export function quote(s,part,qty,v){
 const vendor=vendors[v],p=settings(s,part)
 const contract=s.enterprise?.supplierContracts?.[v],active=contract&&contract.to>s.h
 return {part,qty,v,amount:Math.round(100*(qty*prices[part]*vendor.cost*(s.enterprise?.vendorInflation||1)*(active?1-contract.discount/100:1)+p.fee))/100,lead:active?contract.lead:v===0?p.lead*24:vendor.hours}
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
 const capacity=s.enterprise?.warehouseCapacity
 const incoming=s.deliveries.filter(d=>!d.received&&!d.cancelled).reduce((n,d)=>n+d.qty,0)
 if(capacity!=null&&s.stock.reduce((a,b)=>a+b,0)+incoming+r.qty>capacity)return 'Warehouse capacity exceeded; review stock or warehouse expansion.'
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

// RFQ bids, awarded agreements and corrective actions are training-only records.
export function issueRFQ(s,part,qty){
 if(!prices[part]||!Number.isInteger(qty)||qty<1||qty>200)return 'Select a part and quantity of 1–200.'
 const e=s.enterprise
 if(!e)return 'Initialize enterprise records first.'
 e.rfqs.push({id:e.rfqs.length+1,h:s.h,part,qty,bids:vendors.map((v,i)=>({...quote(s,part,qty,i),quality:v.quality,onTime:v.onTime})),state:'Open'})
 return ''
}
export function contractSupplier(s,v,discount,lead,sla,term){
 const e=s.enterprise
 if(!e||!vendors[v]||!Number.isFinite(discount)||discount<0||discount>20||!Number.isInteger(lead)||lead<24||lead>1440||!Number.isFinite(sla)||sla<50||sla>100||!Number.isInteger(term)||term<1||term>365)return 'Use discount 0–20%, lead 24–1440 h, SLA 50–100% and 1–365 days.'
 e.supplierContracts[v]={vendor:v,discount,lead,sla,from:s.h,to:s.h+term*24}
 return ''
}
export function awardRFQ(s,id,v,discount){
 const e=s.enterprise,r=e?.rfqs.find(x=>x.id===id)
 if(!r||r.state!=='Open'||!r.bids[v]||s.suspended?.[v]||!Number.isFinite(discount)||discount<0||discount>10)return 'Select an open bid and negotiate up to 10%; supplier must be qualified.'
 const err=requisition(s,r.part,r.qty,v)
 if(err)return err
 const purchase=s.requests.at(-1)
 purchase.amount=Math.round(r.bids[v].amount*(1-discount/100)*100)/100
 purchase.lead=r.bids[v].lead
 purchase.rfq=id;r.state='Awarded';r.vendor=v;r.awarded=s.h;r.requisition=purchase.id;r.discount=discount
 return ''
}
export function supplierAction(s,v,text,due){
 if(!vendors[v]||!String(text||'').trim()||!Number.isInteger(due)||due<=s.h||!s.enterprise)return 'A supplier, issue, and future deadline are required.'
 s.enterprise.supplierActions.push({id:s.enterprise.supplierActions.length+1,v,h:s.h,due,text:String(text).trim().slice(0,160),state:'Open'});return ''
}
export function closeSupplierAction(s,id,evidence){
 const r=s.enterprise?.supplierActions.find(x=>x.id===id)
 if(!r||r.state!=='Open'||!String(evidence||'').trim())return 'Provide closure evidence for an open action.'
 r.state='Closed';r.closed=s.h;r.evidence=String(evidence).trim().slice(0,160);return ''
}
export function supplierScore(s,v){
 const d=s.deliveries.filter(x=>x.v===v&&x.arrived!=null),checked=d.filter(x=>x.received&&x.accepted!=null)
 const on=d.length?d.filter(x=>x.arrived<=(x.promised??Infinity)).length/d.length:null
 const units=checked.reduce((n,x)=>n+x.qty,0),quality=units?checked.reduce((n,x)=>n+x.accepted,0)/units:null
 const claims=d.filter(x=>x.claimed).length
 const score=on==null||quality==null?null:100*(.45*on+.55*quality)
 return {arrivals:d.length,on,quality,score,claims,openActions:(s.enterprise?.supplierActions||[]).filter(x=>x.v===v&&x.state==='Open').length,sla:s.enterprise?.supplierContracts?.[v]?.sla??null}
}

// Vendor review decisions change future qualification and create traceable corrective requests.
export function reviewSupplier(s,v,decision,evidence){
 const e=s.enterprise
 if(!e||!vendors[v]||!['Retain','Corrective action','Suspend','Reinstate'].includes(decision)||!String(evidence||'').trim())return 'Select a supplier, disposition and review evidence.'
 const open=e.supplierActions.filter(r=>r.v===v&&r.state==='Open')
 if(decision==='Reinstate'&&open.length)return 'Complete outstanding corrective actions before reinstating this supplier.'
 if(decision==='Suspend')(s.suspended??={})[v]=true
 if(decision==='Reinstate')(s.suspended??={})[v]=false
 if(decision==='Corrective action')supplierAction(s,v,String(evidence).slice(0,160),s.h+168)
 ;(e.supplierReviews??=[]).push({v,h:s.h,decision,evidence:String(evidence).slice(0,200),metrics:supplierScore(s,v)})
 return ''
}
