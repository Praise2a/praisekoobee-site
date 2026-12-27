// Pure animation cues derived from the shared shift projection. They do not
// schedule jobs, invent production, move a person into a machine, or authorize work.
export function yardTask(activity,i,elapsed=null){
 const worker=activity?.workers?.[i]
 if(!worker||worker.present===false)return 'absent'
 if(activity.muster)return 'muster'
 const window=kind=>(activity.current||[]).find(x=>x.kind===kind)
 const progress=kind=>{const event=window(kind);return event&&Number.isFinite(elapsed)?(elapsed-event.start)/(event.end-event.start):null}
 // The existing crew routes contain a repeated point at their work destination.
 // Use that exact plateau, rather than waving tools while the person is moving.
 if(worker.walking){
   const work=progress(window('maintenance')?'maintenance':'repair'),sample=progress('inspection')
   if(i===1&&work!=null&&work>=.50&&work<.75)return 'work-order'
   if(i===2&&sample!=null&&sample>=1/3&&sample<2/3)return 'sample-record'
   return 'walk'
 }
 const ongoing=new Set((activity.current||[]).map(x=>x.kind))
 if(activity.emergency||ongoing.has('safety')||ongoing.has('hse'))return 'stand-clear'
 if(i===0&&ongoing.has('handover'))return 'handover'
 if(i===1&&(ongoing.has('maintenance')||ongoing.has('repair')))return 'work-order'
 if(i===2&&ongoing.has('inspection'))return 'sample-record'
 if(i===3&&ongoing.has('handover'))return 'handover'
 if(i===4&&(activity.receiving||activity.shipping))return 'radio-check'
 if(i===5&&activity.shipping)return 'dispatch-check'
 return 'ready'
}
export function yardTaskPose(mode,t=0,side=0){
 const motion=Math.sin(t*1.8+side*Math.PI)
 if(mode==='walk'||mode==='muster')return {arm:Math.sin(t*6+(1-side)*Math.PI)*.27,spread:side===0?-.115:.115,tablet:false,radio:false}
 if(mode==='radio-check')return {arm:side===1?-1.13:.05,spread:side===1?.22:-.115,tablet:false,radio:side===1}
 if(['handover','sample-record','dispatch-check','work-order'].includes(mode))return {arm:-.88+motion*.05,spread:side===0?-.08:.08,tablet:side===0,radio:false}
 return {arm:.045,spread:side===0?-.115:.115,tablet:false,radio:false}
}
export function stationTask(id,state,person,direction,left){
 if(direction||left)return 'walk'
 if(state.unsafe)return person?'stand-clear':'hold'
 if(person)return 'briefing'
 if(['inspection','lab','bench'].includes(id)&&state.inspecting)return 'sample-record'
 if(['coil','coilcar','uncoiler','accumulator'].includes(id)&&state.materialReceiving)return 'receiving-check'
 if(['runout','bundler','dispatch'].includes(id)&&state.finishActivity?.moving)return 'dispatch-check'
 if(state.crewChecks&&state.running)return 'hmi-check'
 return 'ready'
}
