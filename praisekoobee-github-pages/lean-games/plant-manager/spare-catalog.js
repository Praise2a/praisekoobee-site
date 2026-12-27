// Fictional training catalogue; dimensions, prices and lead times do not describe real equipment.
import {components,componentGroups} from './components.js'
const commercial=[[880,4],[760,3],[1040,5],[3250,6],[1480,4],[690,3],[1850,5],[490,2],[1230,4]]
export const partCatalog=components.map((c,i)=>({id:c.id,sku:'SP-'+c.tag,asset:c.asset,name:c.name+' service pack',unit:commercial[i][0],lead:commercial[i][1],opening:1,reorder:1}))
export const partFor=id=>partCatalog.find(p=>p.id===id)
export const partSuppliers=[{name:'Regional industrial distributor',leadFactor:1,freight:120},{name:'Priority specialist courier',leadFactor:.4,freight:380}]
export const partLead=(id,supplier)=>{const p=partFor(id),s=partSuppliers[supplier];return p&&s?Math.max(1,Math.ceil(p.lead*s.leadFactor)):null}
export const partRequirements=(asset,component)=>component&&partFor(component)?.asset===asset?[component]:(componentGroups[asset]||[]).map(c=>c.id)
export const countPart=(lots,id)=>lots.filter(l=>l.part===id).reduce((n,l)=>n+l.qty,0)
export const counts=lots=>Object.fromEntries(partCatalog.map(p=>[p.id,countPart(lots,p.id)]))
export const emergencyPart=(id)=>({unit:partFor(id).unit*1.6+450,delay:1.5+partFor(id).lead*.25})
// A part plan is an immutable forecast. Engine calls this only on the cloned shift.
export function beginParts(plan){
 if(!plan)return null
 const lots=plan.lots.map(x=>({...x})),transferOut=[],transferIn=[],reserved={}
 for(const s of (plan.physical?.departures||[]).filter(s=>s.kind==='spare')){const lot=lots.find(l=>l.id===s.material.id&&l.part===s.material.part);if(!lot||lot.qty<s.qty)throw Error('Reserved component pack unavailable');lot.qty-=s.qty;transferOut.push({id:s.id,part:lot.part,lot:lot.id,qty:s.qty,to:s.to})}
 for(const s of (plan.physical?.reservations||[]).filter(s=>s.kind==='spare'))reserved[s.material.id]=(reserved[s.material.id]||0)+s.qty
 for(const s of (plan.physical?.arrivals||[]).filter(s=>s.kind==='spare')){const l=lots.find(x=>x.id===s.material.id&&x.part===s.material.part);if(l)l.qty+=s.qty;else lots.push({...s.material,qty:s.qty});transferIn.push({id:s.id,part:s.material.part,lot:s.material.id,qty:s.qty,from:s.from})}
 lots.push(...plan.receipts.map(p=>({id:p.id,part:p.part,qty:p.qty,unit:p.unit,source:partSuppliers[p.supplier].name})))
 return {version:1,index:plan.index,plant:plan.plant,opening:counts(plan.lots),lots:lots.filter(l=>l.qty>0),receipts:plan.receipts.map(p=>({...p})),delayed:plan.delayed.map(p=>({...p})),...(plan.physical?{transferOut,transferIn,reserved}:{}),issues:[],deferred:[],freight:plan.receipts.reduce((n,p)=>n+p.freight,0),issueCost:0,emergencyCost:0,emergencyHours:0}
}
// All-or-nothing planned work: no subset of parts, no stock consumed on deferral.
// Emergency corrective service uses a named external part, modeled delay and cost.
export function issueParts(record,asset,component,failed,reference){
 const ids=partRequirements(asset,component),available=id=>record.lots.filter(l=>l.part===id).reduce((n,l)=>n+Math.max(0,l.qty-(record.reserved?.[l.id]||0)),0),missing=ids.filter(id=>available(id)<1)
 if(missing.length&&!failed){record.deferred.push({asset,component:component||null,reference,missing});return {deferred:true,missing}}
 let cost=0,delay=0,issues=[]
 for(const id of ids){
  const lot=record.lots.find(l=>l.part===id&&l.qty>(record.reserved?.[l.id]||0));let issue
  if(lot){lot.qty--;issue={part:id,lot:lot.id,source:lot.source,qty:1,cost:lot.unit,emergency:false,reference};record.issueCost+=lot.unit}
  else{const e=emergencyPart(id);issue={part:id,lot:(record.plant?'S':'N')+'-EX-'+(record.index+1)+'-'+id,source:'Emergency specialist callout',qty:1,cost:e.unit,emergency:true,reference,delay:e.delay};record.emergencyCost+=e.unit;delay+=e.delay;record.emergencyHours+=e.delay}
  issues.push(issue);record.issues.push(issue);cost+=issue.cost
 }
 record.lots=record.lots.filter(l=>l.qty>0)
 return {deferred:false,stocked:missing.length===0,cost,delay,issues}
}
export function finishParts(record){if(record)record.closing=counts(record.lots);return record}
