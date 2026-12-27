// Simulated component-level deterioration nested within the three existing core assets.
// Values are training-model indices, not engineering setpoints or independently measured data.
export const componentGroups=[
 [{id:'form-rough',tag:'FR-01',name:'Breakdown stand',rate:.78},{id:'form-mid',tag:'FR-02',name:'Intermediate stand',rate:.91},{id:'form-finish',tag:'FR-03',name:'Fin-pass stand',rate:1}],
 [{id:'weld-inductor',tag:'HF-01',name:'Induction power module',rate:1},{id:'weld-squeeze',tag:'HF-02',name:'Squeeze-roll assembly',rate:.8},{id:'weld-cool',tag:'HF-03',name:'Cooling circuit',rate:.65}],
 [{id:'saw-spindle',tag:'CS-01',name:'Spindle and bearings',rate:.88},{id:'saw-blade',tag:'CS-02',name:'Blade assembly',rate:1},{id:'saw-drive',tag:'CS-03',name:'Drive and carriage',rate:.72}]
]
export const components=componentGroups.flatMap((group,asset)=>group.map(c=>({...c,asset})))
export const componentFor=id=>components.find(c=>c.id===id)
const bounded=v=>Math.min(100,Math.max(0,v))
const valid=n=>Number.isFinite(n)&&n>=0&&n<=100
export const maxCondition=(state,asset)=>Math.max(...componentGroups[asset].map(c=>state[c.id]))
export const weakest=(state,asset)=>componentGroups[asset].reduce((best,c)=>state[c.id]>state[best.id]?c:best).id
// Historical saves have only parent wear. Start all child indices at that known
// baseline, not invented past readings. Preserve explicit external parent changes.
export function componentOpening(mill){
 const old=mill.components,baseline=old&&components.every(c=>valid(old[c.id]))
 const result=Object.fromEntries(components.map(c=>[c.id,baseline?old[c.id]:bounded(mill.wear[c.asset])]))
 for(let i=0;i<componentGroups.length;i++){
  if(!baseline)continue
  const delta=bounded(mill.wear[i])-maxCondition(result,i)
  if(delta)for(const c of componentGroups[i])result[c.id]=bounded(result[c.id]+delta)
 }
 return {wear:result,baseline:!baseline}
}
export function refreshAggregate(mill){if(mill.components)mill.wear=componentGroups.map((_,i)=>maxCondition(mill.components,i))}
export function componentService(mill,asset,id){
 const group=componentGroups[asset]
 if(id&&group.some(c=>c.id===id))mill.components[id]=5
 else for(const c of group)mill.components[c.id]=5
 refreshAggregate(mill)
}
export function ageComponents(mill,increases){
 for(const c of components)mill.components[c.id]=bounded(mill.components[c.id]+increases[c.asset]*c.rate)
 refreshAggregate(mill)
}
export function componentAt(row,view,asset){
 if(!row.componentCondition)return []
 const state=row.componentCondition,elapsed=view.elapsed||0,frac=row.run?Math.min(1,Math.max(0,(view.runHours||0)/row.run)):0
 return componentGroups[asset].map(c=>{
  let wear=state.open[c.id],offset=0,status=null,repairing=false
  for(const w of row.workOrders||[]){
   const during=elapsed>=offset&&elapsed<offset+w.duration
   const targeted=w.asset===asset&&(!w.component||w.component===c.id)
   if(targeted&&elapsed>=offset+w.duration)wear=5
   if(targeted&&during){repairing=w.id.startsWith('CM-');status=repairing?'FAULT':'SERVICE'}
   offset+=w.duration
  }
  wear=bounded(wear+(state.close[c.id]-state.runStart[c.id])*frac)
  if(view.running===false&&status!=='FAULT')status=elapsed>0?'PAUSED':'READY'
  return {...c,asset,wear,health:100-wear,status:status|| (view.active?'RUN':view.phase==='Safety hold'||row.scadaHold?'HOLD':'READY')}
 })
}
