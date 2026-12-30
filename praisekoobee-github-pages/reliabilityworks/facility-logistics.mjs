// Read-only facility logistics projection. No new stock, production, permission,
// delivery or CMMS transactions are created by the visual renderer.
import {requiredMaterials} from './asset-core.mjs?v=rw7'
export const PART_NAMES=['Bearing','Drive','Sensor','Seal','Coupling']
const sum=a=>a.reduce((n,x)=>n+(Number(x)||0),0)
const natural=(n,f=0)=>Number.isFinite(+n)?+n:f
const visibleWindow=24
export function projectYard(s){
 const h=natural(s.h),e=s.enterprise||{},deliveries=s.deliveries||[],inbound=[],quarantine=[],receipts=[]
 for(const [slot,d] of deliveries.entries()){
  if(d.cancelled)continue
  const common={id:slot+1,po:d.id??null,label:'PO '+(d.id??slot+1),part:PART_NAMES[d.part]||'Material',qty:natural(d.qty),eta:natural(d.eta),source:d.source||'Simulated supplier'}
  if(d.arrived!=null&&!d.received)quarantine.push({...common,at:d.arrived,status:'At receiving · inspection pending'})
  else if(d.received&&d.arrived!=null&&d.arrived>=h-visibleWindow&&d.arrived<=h)receipts.push({...common,at:d.arrived,status:'Receipt recorded',accepted:natural(d.accepted,d.qty)})
  else if(!d.received&&d.arrived==null&&natural(d.eta,Infinity)<=h+visibleWindow)inbound.push({...common,status:d.eta<h?'Due / awaiting arrival':'Scheduled within 24 h'})
 }
 inbound.sort((a,b)=>a.eta-b.eta||a.id-b.id);quarantine.sort((a,b)=>a.at-b.at||a.id-b.id);receipts.sort((a,b)=>b.at-a.at||b.id-a.id)
 let finished=(e.finished||[]).map(x=>Math.max(0,natural(x))),remaining=finished.slice(),dispatch=[]
 for(const o of [...(e.orders||[])].sort((a,b)=>a.due-b.due||a.id-b.id)){
  let demand=Math.max(0,natural(o.tonnes)-natural(o.shipped)),stock=remaining[o.product]||0,ready=Math.min(demand,stock)
  if(!demand)continue
  if(ready>1e-6){remaining[o.product]=Math.max(0,stock-ready);dispatch.push({id:o.id,customer:String(o.customer||'Customer'),product:o.product,tonnes:ready,due:o.due,status:'Finished stock ready · dispatch not recorded'})}
 }
 const shipments=(e.shipments||[]).filter(x=>x.h>=h-visibleWindow&&x.h<=h&&x.tonnes>0).slice().sort((a,b)=>b.h-a.h||b.id-a.id).map(x=>({id:x.id,label:'Order '+x.id,tonnes:x.tonnes,at:x.h,product:x.product,status:'Dispatch recorded',late:!!x.late}))
 const work=[]
 for(const o of s.orders||[]){
  if(o.cancelled||o.state<1||o.state>4)continue
  const mats=requiredMaterials(o)
  if(!mats?.length)continue
  let status=o.state===3||o.state===4?'Material issued to work order':o.reserved?'Reserved · awaiting issue':null
  if(!status)continue
  work.push({id:o.id,asset:o.i,status,qty:sum(mats.map(m=>m.qty)),items:mats.map(m=>({part:PART_NAMES[m.part]||'Part',qty:m.qty})),line:s.assets?.[o.i]?.master?.line??1+Math.floor(o.i/10)})
 }
 return {h,inbound,quarantine,receipts,dispatch,shipments,work,finished,finishedTotal:sum(finished),overdue:inbound.filter(o=>o.eta<h).length,
  actualInbound:receipts.length,actualOutbound:shipments.length,transportCount:Number(receipts.length>0)+Number(shipments.length>0)}
}
// Equal arc-length coordinates on a strictly one-way ring. Vehicles use fixed
// slot offsets; changing lane occupants cannot cause one to reverse or overtake.
// This is presentation routing, not a plant transport model.
export function makeRoute(points){
 if(points.length<3)throw RangeError('Use at least three route vertices')
 const segments=points.map((a,i)=>{const b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[1]-a[1];return {a,b,dx,dz,length:Math.hypot(dx,dz)}})
 if(segments.some(s=>!s.length))throw RangeError('Route has duplicate consecutive points')
 let length=0;for(const s of segments){s.start=length;length+=s.length}
 return {segments,length}
}
export const truckRing=makeRoute([[-47,46],[-47,-40],[47,-40],[47,46]])
export const inboundFork=makeRoute([[-39,-33.7],[-28,-33.7],[-28,-32.6],[-39,-32.6]])
export const dispatchFork=makeRoute([[43.5,-18.3],[45.5,-18.3],[45.5,-12.7],[43.5,-12.7]])
export const maintenanceFork=makeRoute([[3.8,9],[3.8,27],[5.25,27],[5.25,9]])
export function routeLocation(route,distance){
 const t=((distance%route.length)+route.length)%route.length
 const s=route.segments.find(x=>t<x.start+x.length)||route.segments.at(-1),f=(t-s.start)/s.length
 return {x:s.a[0]+s.dx*f,z:s.a[1]+s.dz*f,heading:Math.atan2(-s.dz,s.dx),distance:t,segment:route.segments.indexOf(s)}
}
export function ringPositions(projection,elapsed=0){
 // Two moving slots are half a ring apart. All other arrivals are depicted at
 // separated queue/dock positions, never sent into an occupied travel lane.
 const base=elapsed*3.3,rows=[]
 if(projection.receipts.length)rows.push({...routeLocation(truckRing,base),kind:'inbound',record:projection.receipts[0]})
 if(projection.shipments.length)rows.push({...routeLocation(truckRing,base+truckRing.length/2),kind:'outbound',record:projection.shipments[0]})
 return rows
}
export function gateFor(rows){
 // Gate across the west lane near the south corner. Only a moving recorded
 // vehicle approaching/passing the gate triggers the visual arm.
 return rows.some(v=>Math.hypot(v.x+47,v.z-46)<8)
}
