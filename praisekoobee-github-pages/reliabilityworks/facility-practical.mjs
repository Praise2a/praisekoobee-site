// Training-only intervention walkthrough; does not change wear, work-order state,
// safety clearance, inventory or finance. Real work requires qualified procedures.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const componentFamilies=['Bearing','Drive','Sensor','Seal','Coupling']
export const locationDescriptions=[
 'Bearing support or equipment guide — compare local vibration/heat to the modeled asset.',
 'Drive element and working interface — inspect speed, load, heat and condition.',
 'Sensor or measurement reference — compare the indication to a known training reference.',
 'Seal or containment interface — review modeled loss, contamination or leakage indications.',
 'Coupling / transfer interface — compare alignment and load transfer indicators.'
]
export const actions=[
 ['inspect','Visual inspection / evidence review'],['condition','Condition monitoring'],['lubricate','Lubrication'],
 ['clean','Cleaning'],['align','Alignment correction'],['minor','Minor repair'],['overhaul','Major overhaul'],['replace','Component replacement']
]
export function suggestedAction(a,part){
 const wear=a.wear?.[part]??0
 if(a.stop||wear>=80)return 'replace'
 if(wear>=55)return part===4?'align':'minor'
 if(wear>=35)return part===0?'lubricate':part===4?'align':part===3?'clean':'condition'
 return 'inspect'
}
export function readLocation(a,s,part,name,base,probeError=0){
 if(!Number.isInteger(part)||part<0||part>4||!Array.isArray(base)||!Number.isFinite(base[1])||!Number.isFinite(probeError)||Math.abs(probeError)>20)return null
 const wear=clamp(a.wear[part]||0,0,100),max=clamp(Math.max(...a.wear),0,100),diff=wear-max,load=clamp((s.load??100)/100,0,1.5)
 let reference=base[1],model='Asset-level simulation reading; linked to the selected inspection location.'
 if(name==='Vibration analyzer'){
  reference=Math.max(.1,base[1]+(wear*wear-max*max)/980)
  model='Synthetic location response: component wear modifies the current asset vibration reference.'
 }else if(name==='Thermal camera'){
  reference=Math.max(0,base[1]+diff*.54*load);model='Synthetic location response: selected wear modifies current asset temperature.'
 }else if(name==='Visual inspection'){
  reference=wear;model='Modeled wear at selected component.'
 }else if(name==='Reference gauge'){
  model='Synthetic reference-gauge comparison — calibration training, not physical instrument certification.'
 }else if(name==='Oil analysis'){
  model='Shared asset lubrication sample; no individual probe location model.'
 }
 const observed=name==='Visual inspection'?reference:reference*(1+probeError/100)
 return {signal:base[0],reference,value:observed,unit:base[2],limit:base[3],probeError:name==='Visual inspection'?0:probeError,model}
}
export const practicalSteps=['Evidence review','Select component and inspect','Conceptual disassembly','Choose intervention','Reassemble and review','Draft CMMS request']
export function newPractice(s,a,component){
 const serial=Math.max(0,...(a.facilityPracticals||[]).map(p=>Number(String(p.id).split('-').at(-1))||0))+1,constMarker=serial
 const id='FP-'+a.i+'-'+s.h+'-'+constMarker
 return {id,h:s.h,asset:a.i,part:component,baselineWear:a.wear.slice(),beforeHealth:Math.max(0,100-Math.max(...a.wear)),baselineStatus:a.stop?'Stopped':'Available',step:0,removed:false,choice:'',assembled:true,draft:false,observed:null}
}
export function advancePractice(p,step,payload={}){
 if(step!==p.step)return 'Complete the current training step in order.'
 if(step===0){if(!payload.reading||payload.reading.location!==p.part||payload.reading.h<p.h)return 'Collect an instrument reading at the selected location first.';p.observed={...payload.reading}}
 if(step===1){if(!payload.confirm)return 'Confirm the recorded component and its observed evidence.'}
 if(step===2){if(!payload.confirm)return 'Use the virtual removal control first.';p.removed=true;p.assembled=false}
 if(step===3){if(!actions.some(([k])=>k===payload.choice))return 'Select a proposed maintenance activity.';p.choice=payload.choice}
 if(step===4){if(!p.removed||!payload.confirm)return 'Reassemble the teaching representation and review acceptance first.';p.assembled=true}
 if(step===5){if(!p.choice||!p.assembled)return 'Complete the virtual exercise first.';p.draft=true}
 p.step++;return ''
}
export function practiceFinding(s,p){
 const order=(s.orders||[]).find(o=>o.i===p.asset&&String(o.scope||'').includes(p.id))
 return order?{order:order.id,state:order.state,cancelled:!!order.cancelled,verifiedHealth:order.verifiedHealth??null,closed:order.closed??null}:null
}
export function requestDraft(p,modelName,componentName){
 const evidence=p.observed?(' · '+p.observed.instrument+' '+Number(p.observed.value).toFixed(2)+' '+p.observed.unit):''
 return {marker:p.id,serviceType:p.choice,part:p.part,scope:p.id+' — Virtual equipment assessment: '+modelName+' / '+componentName+'; '+Number(p.baselineWear[p.part]).toFixed(1)+'% modeled wear'+evidence+'. Proposed action: '+(actions.find(x=>x[0]===p.choice)?.[1]||p.choice)+'. Confirm cause, qualified approved work plan, required resources, verification against training alerts and return-to-service review. This draft is not work authorization.',documentRef:'ReliabilityWorks conceptual training assembly'}
}
