import {requiredMaterials,assetMaster} from './asset-core.mjs?v=rw6'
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
 if(count<trackedOnHand(s,i).length)return 'Count is below physically identified serialized units. Review unit transfers or quarantine before adjustment.'
 let missing=(s.lots||[]).filter(x=>x.part===i).reduce((sum,x)=>sum+x.left,0)-count
 for(const lot of s.lots||[])if(missing>0&&lot.part===i){
  const lost=Math.min(lot.left,missing);lot.left-=lost;missing-=lost
 }
 movement(s,i,count-s.stock[i],reason)
 return ''
}
export function reserve(s,o){
 if(!o||o.state>=3)return 'Only pending orders can reserve parts.'
 if(o.reserved){o.reserved=false;for(const u of warehouse(s).units)if(reservationOwner(s,u)===o.id){delete u.reservedFor}delete o.serialReservations;return ''}
 const materials=requiredMaterials(o)
 if(!materials.length)return 'This service has no spare-part requirement.'
 if(materials.some(m=>ledger(s,m.part).free<m.qty||availableForJob(s,o,m.part)<m.qty))return 'Complete planned materials are committed or unavailable.'
 o.reserved=true
 return ''
}
export function issue(s,o){
 const i=o.part
 if(!s.stock[i]||(!o.reserved&&!ledger(s,i).free)||availableForJob(s,o,i)<1){
  if(o.blockedAt==null){o.blockedAt=s.h;s.stockouts=(s.stockouts||0)+1}
  return 'Part unavailable. Check reservations and order from Stores.'
 }
 if(o.blockedAt!=null)o.waited=s.h-o.blockedAt
 o.reserved=false
 movement(s,i,-1,'Issue WO '+o.id)
 const returned=traceIssue(s,o,i,1)
 if(returned)s.cores={...s.cores,[i]:(s.cores?.[i]||0)+returned}
 return ''
}
export function refurbish(s,i){
 if(!s.cores?.[i])return 'No worn core in stock.'
 const unit=warehouse(s).units.find(u=>u.part===i&&['Core awaiting inspection','Core approved for repair'].includes(u.status))
 return beginCoreRebuild(s,i,unit,72,.35*prices[i],true)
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
 for(const u of warehouse(s).units)if(u.part===i&&u.status==='Available'&&u.bin===previous)u.bin=bin
 ;(s.binTransfers??=[]).push({h:s.h,part:i,from:previous,to:bin,qty:s.stock[i]})
 return ''
}
export function findSku(code){const i=prices.findIndex((_,j)=>partSku(j)===String(code||'').trim().toUpperCase());return i>=0?i:null}
export function stockoutExposure(s,i){
 const jobs=s.orders.filter(o=>(o.blockedParts?.includes(i)||!o.blockedParts&&o.part===i)&&o.blockedAt!=null)
 const hours=jobs.reduce((n,o)=>n+(o.waited??Math.max(0,s.h-o.blockedAt)),0)
 return {jobs:jobs.length,waitHours:hours,upperBoundLostContribution:hours*(s.nominalRate??1.8)*120}
}

// Optional serialized subledger: registration tags units already counted in the
// five store families. Identified OEM SKUs retain source, compatibility and bin;
// they do not create stock or silently change the inventory valuation.
const families=['Bearing','Drive','Sensor','Seal','Coupling']
export function warehouse(s){return s.warehouse??={catalog:[],units:[],moves:[],sequence:0}}
function skuMaster(s,code){return warehouse(s).catalog.find(x=>x.sku===code)||prices.map((p,i)=>({sku:partSku(i),part:i,name:families[i],manufacturer:'Training generic category',model:'Any simulated compatible family',assetModel:'',price:p,lead:settings(s,i).lead*24,bin:master(s,i).bin,repairable:settings(s,i).type===3,source:'Existing trainer stock'})).find(x=>x.sku===code)}
const token=v=>typeof v==='string'&&/^[-_.A-Z0-9]{2,64}$/i.test(v.trim())
const plain=(x,n=120)=>typeof x==='string'&&x.trim()&&x.trim().length<=n&&!/[<>]/.test(x)
const normalized=x=>String(x||'').trim().toUpperCase()
const reservationOwner=(s,u)=>{const o=s.orders.find(x=>x.id===u.reservedFor);return o&&o.state<3&&o.reserved&&o.serialReservations?.includes(u.serial)?o.id:null}
export function registerWarehouseSKU(s,p){
 if(!p||typeof p!=='object')return 'Invalid SKU catalog row.'
 const w=warehouse(s),sku=normalized(p.sku),bin=normalized(p.bin)
 if(!token(sku)||skuMaster(s,sku)||w.catalog.length>=500||!Number.isInteger(p.part)||!prices[p.part]||![p.name,p.manufacturer,p.model,p.source].every(x=>plain(x))||p.assetModel&&!plain(p.assetModel)||!/^[-A-Z0-9]{3,24}$/.test(bin)||!Number.isFinite(p.price)||p.price<0||p.price>1e7||!Number.isInteger(p.lead)||p.lead<1||p.lead>87600)return 'Enter a unique SKU, component family, manufacturer/model, compatibility, bin, price, lead time and source.'
 w.catalog.push({sku,part:p.part,name:p.name.trim(),manufacturer:p.manufacturer.trim(),model:p.model.trim(),assetModel:String(p.assetModel||'').trim(),price:p.price,lead:p.lead,bin,repairable:!!p.repairable,source:p.source.trim(),created:s.h,obsolete:false});return ''
}
export function trackedOnHand(s,i){return (s.warehouse?.units||[]).filter(u=>u.part===i&&u.status==='Available')}
function compatible(s,o,u){const k=skuMaster(s,u.sku),a=s.assets[o.i];return !!a&&!!k&&!k.obsolete&&(!k.assetModel||assetMaster(s,a).model.trim().toLowerCase()===k.assetModel.toLowerCase())}
export function registerSerial(s,{sku,serial,bin,source}){
 const w=warehouse(s),k=skuMaster(s,normalized(sku)),id=normalized(serial),loc=normalized(bin||k?.bin)
 if(!k||k.obsolete||!token(id)||w.units.some(u=>u.serial===id)||w.units.length>=10000||!plain(source)||!/^[-A-Z0-9]{3,24}$/.test(loc))return 'Select an active SKU, unique serial, valid bin, and identification / receipt reference.'
 if(trackedOnHand(s,k.part).length>=s.stock[k.part])return 'No untagged on-hand unit remains in this family. Receive stock through purchasing first.'
 w.units.push({serial:id,sku:k.sku,part:k.part,bin:loc,status:'Available',source:source.trim(),identifiedAt:s.h,history:[{h:s.h,status:'Available',type:'Identified existing stock',bin:loc}]})
 w.moves.push({h:s.h,serial:id,type:'Identification',to:loc})
 return ''
}
export function transferSerial(s,serial,bin){
 const w=warehouse(s),u=w.units.find(x=>x.serial===normalized(serial)),loc=normalized(bin)
 if(!u||u.status!=='Available'||!/^[-A-Z0-9]{3,24}$/.test(loc))return 'Only available serialized units can be transferred to a valid bin.'
 const old=u.bin;u.bin=loc;u.history.push({h:s.h,status:u.status,type:'Bin transfer',from:old,bin:loc});w.moves.push({h:s.h,serial:u.serial,type:'Transfer',from:old,to:loc});return ''
}
export function serializeReserve(s,o,serial){
 const w=warehouse(s),u=w.units.find(x=>x.serial===normalized(serial))
 if(!o||o.state>=3||!u||u.status!=='Available'||!compatible(s,o,u))return 'Select pending work and an available compatible serialized unit.'
 if(reservationOwner(s,u)===o.id){delete u.reservedFor;o.serialReservations=(o.serialReservations||[]).filter(x=>x!==u.serial);return ''}
 if(reservationOwner(s,u))return 'Unit belongs to another reservation.'
 const required=requiredMaterials(o).find(m=>m.part===u.part)
 if(!required||w.units.filter(x=>x.part===u.part&&reservationOwner(s,x)===o.id).length>=required.qty)return 'This work order has no remaining demand for the unit family.'
 if(!o.reserved){const err=reserve(s,o);if(err)return err}
 u.reservedFor=o.id;(o.serialReservations??=[]).push(u.serial);u.history.push({h:s.h,status:u.status,type:'Reserved',work:o.id});return ''
}
export function availableForJob(s,o,part){
 const tracked=trackedOnHand(s,part),freeGeneric=Math.max(0,s.stock[part]-tracked.length),compatibleTracked=tracked.filter(u=>(!reservationOwner(s,u)||reservationOwner(s,u)===o.id)&&compatible(s,o,u)).length
 return freeGeneric+compatibleTracked
}
const unitRecord=(s,serial,status,data={})=>{const w=warehouse(s);let u=w.units.find(x=>x.serial===serial);if(!u){u={serial,status,...data,history:[]};w.units.push(u)}Object.assign(u,data,{status});u.history??=[];u.history.push({h:s.h,status,...data});return u}
export function traceIssue(s,o,part,qty){
 const history=s.serialLedger??=[],serials=o.serials??=[],w=warehouse(s);let returned=0
 const available=trackedOnHand(s,part).filter(u=>(!reservationOwner(s,u)||reservationOwner(s,u)===o.id)&&compatible(s,o,u)).sort((a,b)=>Number(b.reservedFor===o.id)-Number(a.reservedFor===o.id)||a.identifiedAt-b.identifiedAt)
 for(let j=0;j<qty;j++){
  const chosen=available[j],serial=chosen?.serial||partSku(part)+'-WO'+String(o.id).padStart(5,'0')+'-'+String(history.length+1).padStart(5,'0')
  const u=unitRecord(s,serial,'Issued',{part,sku:chosen?.sku||partSku(part),bin:chosen?.bin||master(s,part).bin,work:o.id,asset:o.i})
  delete u.reservedFor
  serials.push(serial);history.push({h:s.h,part,serial,work:o.id,asset:o.i,bin:u.bin,sku:u.sku})
  if(settings(s,part).type===3||skuMaster(s,u.sku)?.repairable){
   returned++;const installed=s.assets[o.i].installedSerials?.[part],list=Array.isArray(installed)?installed:[installed],old=w.units.find(x=>list.includes(x.serial)&&x.status==='Installed'),core=old?.status==='Installed'?old.serial:partSku(part)+'-CORE-'+String(++w.sequence).padStart(6,'0')
   unitRecord(s,core,'Core awaiting inspection',{part,sku:old?.sku||partSku(part),bin:'REPAIR-HOLD',work:o.id,removedFrom:o.i,source:old?.source||'Modelled removed core'})
  }
 }
 o.serial=serials[0];return returned
}
export function verifyIssuedSerials(s,o){
 const a=s.assets[o.i];if(!a)return
 a.installedSerials??={}
 const w=warehouse(s),by=new Map()
 for(const serial of o.serials||[]){const u=w.units.find(x=>x.serial===serial&&x.status==='Issued'&&x.work===o.id);if(u){if(!by.has(u.part))by.set(u.part,[]);by.get(u.part).push(u)}}
 for(const [part,units] of by){
  const old=a.installedSerials[part],previous=(Array.isArray(old)?old:[old]).map(serial=>w.units.find(x=>x.serial===serial&&x.status==='Installed')).filter(Boolean)
  for(const u of previous.slice(0,units.length))unitRecord(s,u.serial,'Removed / disposed',{work:o.id,removedFrom:a.i})
  for(const u of units)unitRecord(s,u.serial,'Installed',{asset:a.i,work:o.id,bin:'ASSET-'+a.i})
  a.installedSerials[part]=[...previous.filter(u=>u.status==='Installed').map(u=>u.serial),...units.map(u=>u.serial)]
 }
}
export function inspectCore(s,serial,disposition,evidence){
 const w=warehouse(s),u=w.units.find(x=>x.serial===normalized(serial))
 if(!u||!['Core awaiting inspection','Core approved for repair'].includes(u.status)||!['repair','scrap','hold'].includes(disposition)||!plain(evidence,320))return 'Select a pending repairable core and record its disposition evidence.'
 if(disposition==='scrap'){
  if(!(s.cores?.[u.part]>0))return 'No corresponding generic core balance.'
  s.cores[u.part]--;unitRecord(s,u.serial,'Scrapped',{inspection:evidence.trim(),bin:'SCRAP'});return ''
 }
 unitRecord(s,u.serial,disposition==='repair'?'Core approved for repair':'Core awaiting inspection',{inspection:evidence.trim(),bin:'REPAIR-HOLD'});return ''
}
function beginCoreRebuild(s,i,u,hours,cost,legacy=false){
 if(!Number.isInteger(hours)||hours<1||hours>8760||!Number.isFinite(cost)||cost<0||cost>1e7||!(s.cores?.[i]>0))return 'Choose an available core, valid lead time and rebuild cost.'
 if(s.cost.reduce((a,b)=>a+b,0)+cost>s.budget)return 'Rebuild exceeds the maintenance budget.'
 if(u&&!legacy&&u.status!=='Core approved for repair')return 'Inspect and approve the core before repair.'
 const serial=u?.serial||partSku(i)+'-CORE-'+String(++warehouse(s).sequence).padStart(6,'0')
 s.cores[i]--;s.cost[1]+=cost
 unitRecord(s,serial,'In rebuild',{part:i,sku:u?.sku||partSku(i),bin:'REPAIR-SHOP',eta:s.h+hours,rebuildCost:cost,legacyInspection:legacy})
 s.deliveries.push({part:i,qty:1,eta:s.h+hours,amount:cost,source:'Rebuild',serial})
 ;(s.rebuildLedger??=[]).push({part:i,h:s.h,eta:s.h+hours,cost,serial})
 return ''
}
export function rebuildSerial(s,serial,hours,cost){const u=warehouse(s).units.find(x=>x.serial===normalized(serial));if(!u)return 'Serial core not found.';return beginCoreRebuild(s,u.part,u,hours,cost)}
export function receiveRepairable(s,d){
 if(!d?.received||!d.serial||d.serialReceived)return
 const u=warehouse(s).units.find(x=>x.serial===d.serial&&x.status==='In rebuild')
 if(!u)return
 unitRecord(s,u.serial,'Available',{bin:skuMaster(s,u.sku)?.bin||master(s,u.part).bin,completedAt:s.h});d.serialReceived=true
}
export function warehouseScan(s,code){const id=normalized(code),u=warehouse(s).units.find(x=>x.serial===id);return u?{type:'Serial',unit:u,sku:skuMaster(s,u.sku)}:skuMaster(s,id)?{type:'SKU',sku:skuMaster(s,id)}:null}
export function retireSKU(s,code){const sku=warehouse(s).catalog.find(x=>x.sku===normalized(code));if(!sku)return 'Custom SKU not found.';if(warehouse(s).purchaseRequests?.some(r=>r.sku===sku.sku&&['Pending','Ordered','Quarantine'].includes(r.state))||warehouse(s).units.some(u=>u.sku===sku.sku&&!['Scrapped','Removed / disposed','Missing / adjusted out'].includes(u.status)))return 'Resolve active units, inventory and repairables before obsoleting SKU.';sku.obsolete=true;sku.retiredAt=s.h;return ''}

export function importWarehouseCatalog(s,raw){
 let data
 try{if(typeof raw==='string'&&new TextEncoder().encode(raw).length>65536)return 'Catalog file exceeds 64 KiB.';data=typeof raw==='string'?JSON.parse(raw):raw}catch{return 'Invalid catalog JSON.'}
 if(data?.schema!=='rw-warehouse-1'||!Array.isArray(data.items)||!data.items.length||data.items.length>100)return 'Use rw-warehouse-1 with 1–100 catalog rows.'
 const clone=structuredClone(s)
 for(const item of data.items){const err=registerWarehouseSKU(clone,item);if(err)return item?.sku+': '+err}
 warehouse(s).catalog=warehouse(clone).catalog;return ''
}
export function warehouseCatalogTemplate(){return {schema:'rw-warehouse-1',items:[{sku:'',part:0,name:'',manufacturer:'',model:'',assetModel:'',price:0,lead:168,bin:'WH-A01-01',repairable:false,source:''}]}}
export function serializedAdjustment(s,serial,reason){
 const u=warehouse(s).units.find(x=>x.serial===normalized(serial))
 if(!u||u.status!=='Available'||reservationOwner(s,u)||s.stock[u.part]<=ledger(s,u.part).reserved||!plain(reason,240))return 'Select an unreserved on-hand unit and document the verified count discrepancy.'
 movement(s,u.part,-1,'Serialized count discrepancy: '+u.serial)
 unitRecord(s,u.serial,'Missing / adjusted out',{adjustment:reason.trim(),bin:'ADJUSTED'});return ''
}

export function catalogRequisition(s,code,qty,requester){
 const w=warehouse(s),k=w.catalog.find(x=>x.sku===normalized(code)&&!x.obsolete)
 if(!k||!Number.isInteger(qty)||qty<1||qty>200||!plain(requester))return 'Select an active custom SKU, 1–200 units, and a requester.'
 const list=w.purchaseRequests??=[]
 list.push({id:list.length+1,sku:k.sku,part:k.part,qty,amount:Math.round(k.price*qty*100)/100,lead:k.lead,requester:requester.trim(),at:s.h,state:'Pending',source:k.source,referencePrice:k.price});return ''
}
export function decideCatalogPurchase(s,id,accept){
 const w=warehouse(s),r=w.purchaseRequests?.find(x=>x.id===id)
 if(!r||r.state!=='Pending')return 'Select an undecided catalog requisition.'
 if(!accept){r.state='Declined';r.reviewedAt=s.h;return ''}
 const k=w.catalog.find(x=>x.sku===r.sku&&!x.obsolete)
 if(!k||settings(s,r.part).type===4)return 'Catalog SKU or component family is obsolete.'
 if(r.amount+s.cost.reduce((a,b)=>a+b,0)>s.budget)return 'Catalog order exceeds maintenance budget.'
 const capacity=s.enterprise?.warehouseCapacity??Infinity,incoming=s.deliveries.filter(x=>!x.received&&!x.cancelled).reduce((n,d)=>n+d.qty,0)
 if(s.stock.reduce((a,b)=>a+b,0)+incoming+r.qty>capacity)return 'Catalog order exceeds available warehouse capacity.'
 r.state='Ordered';r.reviewedAt=s.h;r.eta=s.h+r.lead;s.cost[1]+=r.amount
 s.deliveries.push({part:r.part,qty:r.qty,eta:r.eta,amount:r.amount,source:'Simulated SKU '+r.sku,catalogSku:r.sku,catalogRequest:r.id,state:'Ordered'})
 return ''
}
export function arriveCatalogDelivery(s,d){
 if(!d.catalogSku||d.received||d.arrived!=null||d.eta>s.h)return false
 d.arrived=s.h;d.state='Catalog quarantine'
 const r=warehouse(s).purchaseRequests?.find(r=>r.id===d.catalogRequest);if(r)r.state='Quarantine'
 return true
}
export function releaseCatalogReceipt(s,id,accepted,evidence){
 const w=warehouse(s),r=w.purchaseRequests?.find(x=>x.id===id),d=s.deliveries.find(x=>x.catalogRequest===id&&x.state==='Catalog quarantine'),k=r&&skuMaster(s,r.sku)
 if(!r||!d||!k||!Number.isInteger(accepted)||accepted<0||accepted>d.qty||!plain(evidence,320))return 'Select a quarantined receipt, whole accepted quantity and inspection evidence.'
 if(accepted+w.units.length>10000)return 'Serialized unit record limit exceeded.'
 // Units are training-generated serial identifiers, not manufacturer serials.
 if(accepted)movement(s,r.part,accepted,'Catalog receipt '+r.id+' '+r.sku)
 for(let n=0;n<accepted;n++){
  let serial
  do{serial='RW-RCPT-'+String(r.id).padStart(5,'0')+'-'+String(++w.sequence).padStart(6,'0')}while(w.units.some(x=>x.serial===serial))
  unitRecord(s,serial,'Available',{part:r.part,sku:r.sku,bin:k.bin,source:'Simulated catalog receipt '+r.id,receipt:r.id,inspection:evidence.trim(),generatedSerial:true})
 }
 d.accepted=accepted;d.rejected=d.qty-accepted;d.received=true;d.state=d.rejected?'Catalog partially rejected':'Catalog accepted'
 r.state=d.rejected?'Partially rejected':'Accepted';r.accepted=accepted;r.rejected=d.rejected;r.inspectedAt=s.h;r.evidence=evidence.trim()
 return ''
}
export function insuranceSpareStudy({price,annualFailures,leadHours,lossHour,carryingPercent}){
 if(![price,annualFailures,leadHours,lossHour,carryingPercent].every(Number.isFinite)||price<0||annualFailures<0||leadHours<0||lossHour<0||carryingPercent<0||carryingPercent>100)throw Error('Enter nonnegative finite insurance spare assumptions.')
 const noSpare=annualFailures*leadHours*lossHour,holding=price*carryingPercent/100,breakEven=leadHours*lossHour?holding/(leadHours*lossHour):null
 return {noSpare,holding,annualAvoidableExposure:Math.max(0,noSpare-holding),breakEven}
}
