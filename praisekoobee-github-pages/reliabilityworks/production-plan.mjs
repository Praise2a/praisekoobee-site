// Finite-capacity production scheduling; hourly synthetic line model.
export const productRates=[1,.82,.7]
const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
const amt=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b
const sum=x=>x.reduce((s,v)=>s+(Number(v)||0),0)
const lineOf=a=>a?.master?.line??1+Math.floor((a?.i??0)/10)
const activeSlot=x=>!x.cancelled&&!x.completed
export function productionState(s){
 const e=s.enterprise
 if(!e)return null
 return e.production??={v:1,enabled:false,setupHours:2,dispatchRate:20,slots:[],lines:Array.from({length:10},(_,i)=>({line:i+1,product:e.product||0,gross:0,good:0,idle:0,setup:0,blocked:0})),records:[],allocations:[],lastDispatchHour:-1,dispatchUsed:0}
}
const order=(s,id)=>s.enterprise?.orders.find(x=>x.id===id)
export function plannedQuantity(s,id,exclude=null){
 const p=productionState(s)
 return sum(p.slots.filter(x=>x.order===id&&x.id!==exclude&&activeSlot(x)&&x.end>s.h).map(x=>Math.max(0,x.target-x.good)))
}
export function availableToShip(s,o){
 const e=s.enterprise,p=productionState(s)
 if(!o)return 0
 const reservedOthers=sum(e.orders.filter(x=>x.product===o.product&&x!==o).map(x=>x.reserved||0))
 return Math.max(0,Math.min(o.tonnes-o.shipped,(e.finished[o.product]||0)-reservedOthers,dispatchRemaining(s)))
}
export function dispatchRemaining(s){
 const p=productionState(s)
 if(!p?.enabled)return Infinity
 return Math.max(0,p.dispatchRate-(p.lastDispatchHour===s.h?p.dispatchUsed:0))
}
export function recordShipmentCapacity(s,o,qty){
 const p=productionState(s)
 if(!p)return
 if(p.lastDispatchHour!==s.h){p.lastDispatchHour=s.h;p.dispatchUsed=0}
 p.dispatchUsed+=qty
 o.reserved=Math.max(0,(o.reserved||0)-qty)
}
export function setProductionRules(s,enabled,setupHours,dispatchRate){
 const p=productionState(s)
 if(!p||!integer(setupHours,0,12)||!amt(dispatchRate,1,1000))return 'Use setup 0–12 whole hours and dispatch capacity 1–1000 tonnes/hour.'
 if(p.enabled&&!enabled&&p.slots.some(x=>activeSlot(x)&&x.start<=s.h&&x.end>s.h))return 'Close, complete or cancel active production slots before disabling finite scheduling.'
 p.enabled=!!enabled;p.setupHours=setupHours;p.dispatchRate=dispatchRate
 if(!enabled){for(const l of p.lines)l.product=s.enterprise.product}
 return ''
}
function previousProduct(s,line,from){
 const p=productionState(s)
 const prior=p.slots.filter(x=>x.line===line&&!x.cancelled&&x.end<=from).sort((a,b)=>b.end-a.end)[0]
 return prior?.product??p.lines[line-1].product
}
function blockedMaintenance(s,line,h){
 return s.orders.some(o=>{
  if(o.state===5||o.cancelled||lineOf(s.assets[o.i])!==line)return false
  if(o.state===3||o.state===4)return h>=s.h&&h<Math.max(s.h+1,o.end||s.h+1)
  if(o.state>=1&&Number.isFinite(o.when)&&Number.isFinite(o.duration))return h>=o.when&&h<o.when+o.duration
  return false
 })
}
export function forecastSlot(s,{line,product,start,end},calendarStatus){
 const p=productionState(s),setup=previousProduct(s,line,start)!==product?p.setupHours:0
 let scheduled=0,maintenance=0,setupActive=0
 for(let h=start;h<end;h++){
  if(!calendarStatus(s,h).planned)continue
  if(setupActive<setup){setupActive++;continue}
  if(blockedMaintenance(s,line,h)){maintenance++;continue}
  scheduled++
 }
 const rate=(s.nominalRate??1.8)*(s.load||100)/100*(productRates[product]??1)
 return {setup,setupActive,scheduled,maintenance,rate,expected:scheduled*rate*.985}
}
export function scheduleSlot(s,input,calendarStatus){
 const p=productionState(s),o=order(s,input.order)
 const {line,start,end,target}=input
 if(!p?.enabled)return 'Enable finite production scheduling first.'
 if(!o||o.complete!=null||!integer(line,1,10)||!integer(start,s.h,s.h+8760)||!integer(end,start+1,start+2160)||!amt(target,.001,1e7))return 'Choose an open production order, line, valid start/end hours (maximum 90-day slot) and target.'
 if(p.slots.some(x=>x.line===line&&activeSlot(x)&&start<x.end&&end>x.start))return 'Line already has an overlapping production booking.'
 const remaining=Math.max(0,o.tonnes-o.shipped-(o.reserved||0)-plannedQuantity(s,o.id))
 if(target>remaining+1e-6)return 'Target exceeds unallocated order demand.'
 const f=forecastSlot(s,{line,product:o.product,start,end},calendarStatus)
 if(f.expected<.001||target>f.expected+1e-6)return 'Target exceeds finite booked capacity after setup, calendar and known maintenance.'
 p.slots.push({id:p.slots.length+1,line,order:o.id,product:o.product,start,end,target,expected:f.expected,setup:f.setup,setupDone:0,gross:0,good:0,reserved:0,blocked:0,run:0,created:s.h})
 return ''
}
export function cancelSlot(s,id,reason){
 const p=productionState(s),x=p?.slots.find(x=>x.id===id)
 if(!x||!activeSlot(x)||!String(reason||'').trim())return 'Select an open slot and enter a reason.'
 x.cancelled=s.h||true;x.cancelReason=String(reason).trim().slice(0,160)
 return ''
}
export function lineDecision(s,line){
 const p=productionState(s),l=p?.lines[line-1]
 if(!p?.enabled)return {allow:true,product:s.enterprise?.product||0,factor:1}
 const slot=p.slots.find(x=>x.line===line&&activeSlot(x)&&x.start<=s.h&&s.h<x.end)
 if(!slot)return {allow:false,reason:'No booked demand'}
 const o=order(s,slot.order)
 if(!o||o.complete!=null||slot.good>=slot.target-1e-7)return {allow:false,reason:'Order/slot fulfilled',slot:slot.id}
 if(l.product!==slot.product){slot.runtimeSetup=Math.max(slot.runtimeSetup??0,slot.setup,p.setupHours);if(slot.setupDone<slot.runtimeSetup)return {allow:false,reason:'Changeover',slot:slot.id,setup:true}}
 l.product=slot.product
 return {allow:true,product:slot.product,factor:productRates[slot.product],slot:slot.id,order:o.id}
}
export function recordLineResult(before,line,decision,gross=0,good=0,blocked=false){
 ;(before.lineResults??=[]).push({line,decision,gross,good,blocked})
}
export function reconcileProductionHour(s,before){
 const e=s.enterprise,p=productionState(s),results=before.lineResults
 let intentional=0
 for(const r of results||[]){
  const l=p.lines[r.line-1],d=r.decision,x=d.slot?p.slots.find(v=>v.id===d.slot):null
  if(r.blocked){l.blocked++;if(x)x.blocked++}
  else if(!d.allow){
   l.idle++
   if(d.setup&&x){x.setupDone++;l.setup++;if(x.setupDone>=(x.runtimeSetup??x.setup))l.product=x.product}
   intentional++
  }else{
   l.gross+=r.gross;l.good+=r.good;e.finished[d.product]+=r.good
   if(x){
    x.run++;x.gross+=r.gross;x.good+=r.good
    const o=order(s,x.order),reserved=Math.min(r.good,Math.max(0,x.target-x.reserved),Math.max(0,o.tonnes-o.shipped-(o.reserved||0)))
    x.reserved+=reserved;o.reserved=(o.reserved||0)+reserved
    if(x.good>=x.target-1e-7)x.completed=s.h
   }
  }
 }
 for(const x of p.slots)if(activeSlot(x)&&s.h>=x.end){x.completed=s.h;x.shortfall=Math.max(0,x.target-x.good)}
 p.plannedIdle=(p.plannedIdle||0)+intentional
 if(results?.some(r=>r.decision.slot)){
  p.records.push({h:s.h,lines:results.filter(r=>r.decision.slot).map(r=>({line:r.line,slot:r.decision.slot,good:r.good,reason:r.blocked?'Unavailable':r.decision.reason||'Running'}))})
  if(p.records.length>720)p.records.shift()
 }
 return intentional
}
// Earliest-due finite greedy plan. Actual output is credited only when the line runs.
export function reserveExistingStock(s){
 const p=productionState(s),e=s.enterprise
 for(const o of [...e.orders].sort((a,b)=>a.due-b.due||a.id-b.id)){
  const remaining=Math.max(0,o.tonnes-o.shipped-(o.reserved||0)-plannedQuantity(s,o.id))
  const free=Math.max(0,e.finished[o.product]-sum(e.orders.filter(x=>x.product===o.product).map(x=>x.reserved||0)))
  const q=Math.min(remaining,free)
  if(q>1e-7){o.reserved=(o.reserved||0)+q;p.allocations.push({h:s.h,order:o.id,product:o.product,tonnes:q,source:'Existing finished inventory'})}
 }
 return ''
}
export function proposeSchedule(s,horizon,calendarStatus){
 const p=productionState(s)
 if(!p?.enabled||!integer(horizon,8,2160))return {error:'Enable finite planning; horizon must be 8–2160 h.'}
 reserveExistingStock(s)
 let created=0,target=0
 const endLimit=s.h+horizon
 const open=s.enterprise.orders.filter(o=>o.complete==null).sort((a,b)=>a.due-b.due||a.id-b.id)
 for(const o of open){
  let need=Math.max(0,o.tonnes-o.shipped-(o.reserved||0)-plannedQuantity(s,o.id))
  while(need>.001&&created<80){
   const candidates=[]
   for(let line=1;line<=10;line++){
    const booked=p.slots.filter(x=>x.line===line&&activeSlot(x)&&x.end>s.h).sort((a,b)=>a.start-b.start)
    let start=s.h
    for(const slot of [...booked,{start:endLimit,end:endLimit}]){
     const end=Math.min(slot.start,endLimit)
     if(end>start){
      let f=forecastSlot(s,{line,product:o.product,start,end},calendarStatus)
      if(f.expected>=.001){
       // Shortest contiguous slot that satisfies this order quantity.
       let low=start+1,high=end
       if(f.expected>=need){while(low<high){const mid=Math.floor((low+high)/2),cap=forecastSlot(s,{line,product:o.product,start,end:mid},calendarStatus).expected;if(cap>=need)high=mid;else low=mid+1}f=forecastSlot(s,{line,product:o.product,start,end:low},calendarStatus)}
       candidates.push({line,start,end:low===high&&f.expected>=need?low:end,expected:f.expected})
      }
     }
     start=Math.max(start,slot.end)
     if(start>=endLimit)break
    }
   }
   if(!candidates.length)break
   candidates.sort((a,b)=>(Math.max(0,a.end-o.due)-Math.max(0,b.end-o.due))||a.end-b.end||a.line-b.line)
   const c=candidates[0],qty=Math.min(need,c.expected)
   const error=scheduleSlot(s,{line:c.line,order:o.id,start:c.start,end:c.end,target:qty},calendarStatus)
   if(error)break
   need-=qty;created++;target+=qty
  }
 }
 return {created,target,unallocated:sum(open.map(o=>Math.max(0,o.tonnes-o.shipped-(o.reserved||0)-plannedQuantity(s,o.id))))}
}
