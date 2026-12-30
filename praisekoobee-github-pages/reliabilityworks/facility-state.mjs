// Read-only presentation helpers. No wear, inventory, permission or production
// transactions occur here. Values are illustrative visual indices, not physical
// diagnoses, measured vibration displacement or real lubricant quantities.
export const clamp01=n=>Math.max(0,Math.min(1,n))
export function assetVisual(a,job){
 const retired=!!(a.master?.retired||a.master?.disposed),failed=!!a.stop&&!retired,working=job?.state===3&&!retired,verify=job?.state===4&&!retired
 const wear=Math.max(0,...a.wear),seal=a.wear[3]??0,bearing=a.wear[0]??0,coupling=a.wear[4]??0
 return {retired,failed,working,verify,wear,wearTint:retired?.12:clamp01((wear-25)/75)*.8,oilRisk:retired?0:clamp01((seal-60)/40),vibration:retired||failed||working||verify?0:clamp01((Math.max(bearing,coupling)-45)/55),label:retired?'RETIRED':verify?'VERIFY':working?'MAINTENANCE':failed?'FAILED':wear>=75?'DEGRADED':'AVAILABLE'}
}
export function scheduledVisual(s,line){
 const p=s.enterprise?.production;if(!p?.enabled)return {allow:true,reason:''}
 const slot=p.slots.find(x=>x.line===line&&!x.cancelled&&!x.completed&&x.start<=s.h&&s.h<x.end)
 if(!slot)return {allow:false,reason:'No booked demand'}
 const order=s.enterprise.orders.find(x=>x.id===slot.order)
 if(!order||order.complete!=null||slot.good>=slot.target-1e-7)return {allow:false,reason:'Order/slot fulfilled'}
 if(p.lines[line-1]?.product!==slot.product&&(slot.setupDone??0)<Math.max(slot.runtimeSetup??0,slot.setup??0,p.setupHours??0))return {allow:false,reason:'Changeover'}
 return {allow:true,reason:''}
}
export function warehouseVisual(s){
 const stock=(s.stock||[]).map(v=>Math.max(0,Number(v)||0)),finished=(s.enterprise?.finished||[]).map(v=>Math.max(0,Number(v)||0))
 return {stock,finished,stockTotal:stock.reduce((a,b)=>a+b,0),finishedTotal:finished.reduce((a,b)=>a+b,0),stockSlots:stock.map(v=>Math.min(5,Math.ceil(v/10))),finishedSlots:Math.min(9,Math.ceil(finished.reduce((a,b)=>a+b,0)/25))}
}
export function audioVisual({scene,running,blocked,weather,failed,work,trucks,transfer,demo,visible=true}){
 if(!visible)return {motor:0,alarm:0,truck:0,handling:0,work:0,weather:0}
 const line=scene==='line',yard=scene==='campus',room=scene==='department',bench=scene==='model'
 return {motor:(line||room)&&running&&!blocked?.28:bench&&demo?.18:0,alarm:line&&failed?.17:0,truck:(yard||line)&&running&&trucks?.26:0,handling:(yard||line||room)&&running&&transfer?.17:0,work:(line||room)&&running&&work?.20:0,weather:yard&&running&&/rain|snow|weather/i.test(weather)?.12:0}
}
