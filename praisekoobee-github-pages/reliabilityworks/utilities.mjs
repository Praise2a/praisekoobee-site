// Nine distinct utility systems and training-only maintenance workflows.
// No actual electrical, mechanical, life-safety or regulatory procedure is represented.
const all=Array.from({length:10},(_,i)=>i+1)
export const utilitySpecs=[
 {key:'electrical',name:'Electrical distribution',lines:all,health:96,rate:.008,pmHours:3,repairHours:8,pmCost:1800,repairCost:7400,discipline:'Electrical specialist',signal:'Supply voltage / switchgear condition'},
 {key:'air',name:'Compressed air',lines:[1,2,3,4,5,6,7,8,9],health:92,rate:.010,pmHours:2,repairHours:6,pmCost:1100,repairCost:5200,discipline:'Mechanical specialist',signal:'Header pressure / compressor condition'},
 {key:'water',name:'Water treatment',lines:[3,4,5,6,7,8,9,10],health:94,rate:.007,pmHours:3,repairHours:8,pmCost:1300,repairCost:4800,discipline:'Water systems specialist',signal:'Treatment quality / circulation availability'},
 {key:'cooling',name:'Cooling systems',lines:all,health:90,rate:.012,pmHours:2,repairHours:5,pmCost:1250,repairCost:6600,discipline:'Mechanical specialist',signal:'Cooling flow / heat rejection capacity'},
 {key:'hydraulic',name:'Hydraulic systems',lines:[1,2,3,4,5,6,7,8],health:91,rate:.011,pmHours:2,repairHours:7,pmCost:1450,repairCost:6200,discipline:'Hydraulic specialist',signal:'Pressure stability / fluid condition'},
 {key:'ventilation',name:'Ventilation',lines:[2,3,4,5,6,7],health:95,rate:.006,pmHours:2,repairHours:4,pmCost:900,repairCost:3200,discipline:'Ventilation specialist',signal:'Extraction airflow / fan availability'},
 {key:'emergency',name:'Emergency power',lines:[1,2,3],health:97,rate:.003,pmHours:2,repairHours:8,pmCost:1600,repairCost:8100,discipline:'Electrical specialist',signal:'Standby readiness / fuel provision'},
 {key:'fire',name:'Fire protection',lines:all,health:98,rate:.004,pmHours:2,repairHours:6,pmCost:1750,repairCost:5100,discipline:'Life-safety specialist',signal:'Simulated protection readiness'},
 {key:'building',name:'Buildings / services',lines:[1,2,3,4,5,6,7,8,9,10],health:97,rate:.0025,pmHours:4,repairHours:16,pmCost:2800,repairCost:10500,discipline:'Facilities specialist',signal:'Facility condition / service access'}
]
const spec=i=>utilitySpecs[i]
const activity=(s,title,detail='')=>{
 const u=ensureUtilities(s)
 u.events.push({h:s.h,title,detail})
 ;(s.events??=[]).unshift([s.h,'Utilities · '+title+(detail?' · '+detail:'')])
 if(s.events.length>800)s.events.pop()
}
const sum=a=>a.reduce((x,y)=>x+(Number(y)||0),0)
const random=u=>(u.rng=(Math.imul(u.rng,1664525)+1013904223)>>>0)/4294967296
export function ensureUtilities(s){
 const e=s.enterprise
 if(!e)return null
 if(e.utilities?.v===1){const u=e.utilities;if(!u.kitOrders){u.kitOrders=[];for(const x of u.systems){x.kits??=2;x.inspections??=[]}}return u}
 return e.utilities={v:1,enabled:true,seedStart:s.h,rng:((s.initial||247)^0x81d4562f)>>>0,
  systems:utilitySpecs.map((x,i)=>({i,health:x.health,hours:0,downHours:0,failures:0,services:0,spend:0,lastService:s.h,failed:false,offline:false,alerted:false,kits:2,inspections:[]})),
  jobs:[],events:[],kitOrders:[],affectedLineHours:0,plannedAffectedLineHours:0,bySystem:utilitySpecs.map(()=>0),backup:{hours:24,max:24,automatic:true,used:0}}
}
const available=x=>!!x&&!x.failed&&!x.offline
export function utilityBlocks(s,line){
 const u=ensureUtilities(s)
 if(!u?.enabled)return []
 let out=[]
 const power=available(u.systems[0])
 const backup=!power&&u.backup.automatic&&available(u.systems[6])&&u.backup.hours>0
 if(!power&&!(backup&&utilitySpecs[6].lines.includes(line)))out.push(0)
 for(let i=1;i<utilitySpecs.length;i++){
  if(i===6)continue
  if(spec(i).lines.includes(line)&&!available(u.systems[i]))out.push(i)
 }
 return out
}
export function utilityLineOpen(s,line){return utilityBlocks(s,line).length===0}
export function utilitySnapshot(s){
 const u=ensureUtilities(s)
 if(!u?.enabled)return {blocked:[],plannedBlocked:[],service:[],backup:false}
 const blocked=all.map(l=>utilityBlocks(s,l))
 const plannedBlocked=blocked.map(indices=>indices.length>0&&indices.every(i=>!u.systems[i].failed&&u.jobs.some(j=>j.i===i&&j.kind==='Preventive service'&&['In progress','Awaiting verification'].includes(j.status))))
 return {blocked,plannedBlocked,service:u.systems.map(x=>available(x)),
  backup:!available(u.systems[0])&&u.backup.automatic&&available(u.systems[6])&&u.backup.hours>0}
}
export function utilityDue(s,i){
 const x=ensureUtilities(s)?.systems[i]
 return x&&!x.failed&&(x.health<75||s.h-x.lastService>=720)
}
const openJob=(s,i)=>ensureUtilities(s)?.jobs.find(j=>j.i===i&&j.status!=='Closed'&&j.status!=='Cancelled')
export function requestUtility(s,i,corrective=false){
 const u=ensureUtilities(s),x=u?.systems[i],d=spec(i)
 if(!x||!d)return 'Select a utility system.'
 if(openJob(s,i))return 'An existing utility work request is open.'
 const fault=x.failed||corrective
 const j={id:u.jobs.length+1,i,kind:fault?'Corrective repair':'Preventive service',requested:s.h,status:'Requested',
  duration:fault?d.repairHours:d.pmHours,estimate:fault?d.repairCost:d.pmCost,discipline:d.discipline}
 u.jobs.push(j);activity(s,d.name+' work request '+j.id,j.kind);return ''
}
export function faultUtility(s,i,reason='Training scenario fault'){
 const u=ensureUtilities(s),x=u?.systems[i],d=spec(i)
 if(!x||!d||x.failed||x.offline)return false
 x.failed=true;x.failures++;x.health=Math.min(x.health,20);x.alerted=true
 const j=openJob(s,i)
 if(j&&['Requested','Authorized'].includes(j.status)){j.kind='Corrective repair';j.duration=d.repairHours;j.estimate=d.repairCost;j.status='Requested';delete j.authorized}
 else if(!j)requestUtility(s,i,true)
 activity(s,d.name+' unavailable',String(reason).slice(0,120))
 return true
}
const job=(s,id)=>ensureUtilities(s)?.jobs.find(j=>j.id===id)
export function authorizeUtility(s,id,permit,qualification,siteReview){
 const j=job(s,id)
 if(j?.status!=='Requested'||!permit||!qualification||!siteReview)return 'Confirm all simulated authorization gates for the requested work.'
 j.status='Authorized';j.authorized=s.h;activity(s,spec(j.i).name+' work authorized','Training clearance only');return ''
}
export function startUtility(s,id){
 const u=ensureUtilities(s),j=job(s,id),x=u?.systems[j?.i]
 if(!x||j.status!=='Authorized')return 'The utility work is not authorized.'
 if(u.jobs.filter(v=>v.status==='In progress').length>=2)return 'Both contracted utility specialist teams are assigned.'
 if(sum(s.cost)+j.estimate>s.budget)return 'Insufficient maintenance funding.'
 if(j.kind==='Corrective repair'&&x.kits<1)return 'No modeled corrective material kit; requisition and await receipt.'
 if(j.kind==='Corrective repair')x.kits--
 j.status='In progress';j.started=s.h;j.end=s.h+j.duration;j.actual=j.estimate
 x.offline=true;x.spend+=j.actual
 s.cost[0]=(s.cost[0]||0)+j.actual
 activity(s,spec(j.i).name+' intervention started',j.duration+' h with an external simulated qualified crew; direct cost $'+j.actual)
 return ''
}
export function verifyUtility(s,id,maintenance,operation,safety){
 const u=ensureUtilities(s),j=job(s,id),x=u?.systems[j?.i]
 if(!x||j.status!=='Awaiting verification'||!maintenance||!operation||!safety)return 'Confirm maintenance, operations and safety handback gates after work is finished.'
 x.health=j.kind==='Corrective repair'?100:Math.min(100,x.health+35)
 x.failed=false;x.offline=false;x.alerted=false;x.lastService=s.h;x.services++
 j.closed=s.h;j.status='Closed';activity(s,spec(j.i).name+' returned to simulated service','Authorized verification recorded; no real compliance claim');return ''
}
export function setBackup(s,enabled){
 const u=ensureUtilities(s)
 if(!u)return 'Initialize utility records.'
 u.backup.automatic=!!enabled;activity(s,'Emergency power transfer setting',enabled?'Enabled for lines 1–3':'Disabled');return ''
}
export function refuelBackup(s){
 const u=ensureUtilities(s)
 if(!u||!available(u.systems[0])||!available(u.systems[6]))return 'Restore normal power and standby equipment before simulating fuel replenishment.'
 const amount=(u.backup.max-u.backup.hours)*75
 if(amount<=0)return 'Standby fuel provision is already full.'
 if(sum(s.cost)+amount>s.budget)return 'Insufficient funds.'
 s.cost[5]=(s.cost[5]||0)+amount;u.backup.hours=u.backup.max;activity(s,'Emergency fuel provision restored','$'+amount+' consumable expense');return ''
}
export function utilityHour(s,before){
 const u=ensureUtilities(s),snapshot=before?.utility
 if(!u?.enabled||!snapshot)return false
 let alert=false
 if(before.status?.production){
  const blocked=(snapshot.blocked||[]).map((reasons,i)=>before.lineResults?.some(r=>r.line===i+1&&!r.blocked&&!r.decision.allow)?[]:reasons)
  u.affectedLineHours+=blocked.filter(x=>x.length).length
  u.plannedAffectedLineHours=(u.plannedAffectedLineHours||0)+(snapshot.plannedBlocked||[]).filter((v,i)=>v&&blocked[i]?.length).length
  for(const reasons of blocked)for(const i of reasons)u.bySystem[i]++
 }
 if(snapshot.backup){u.backup.hours=Math.max(0,u.backup.hours-1);u.backup.used++;if(!u.backup.hours){activity(s,'Emergency power coverage exhausted','Normal power must be restored; backup line coverage is no longer available');alert=true}}
 for(const x of u.systems){
  const d=spec(x.i)
  if(!snapshot.service[x.i])x.downHours++
  else{
   x.hours++
   const load=before.status?.production?Math.max(.35,s.load/100):.25
   const rate=d.rate*(x.i===6&&!snapshot.backup ? .12 : load)
   x.health=Math.max(0,x.health-rate*(.65+.7*random(u)))
   // Independent deterministic utility hazards; no forced faults during initial first-week training.
   const hazard=s.h-u.seedStart>168?0.000015+0.00032*Math.pow((100-x.health)/100,5):0
   if(x.health<=0||hazard&&random(u)<hazard){
    if(faultUtility(s,x.i,'Simulated deterioration or service interruption'))alert=true
   }
  }
  if(utilityDue(s,x.i)&&!x.alerted){x.alerted=true;activity(s,d.name+' service due','Review condition and maintenance plan')}
 }
 for(const j of u.kitOrders)if(!j.received&&s.h>=j.eta){j.received=s.h;u.systems[j.i].kits+=j.qty;activity(s,spec(j.i).name+' material kits received',j.qty+' kits in modeled utility stores')}
 for(const j of u.jobs)if(j.status==='In progress'&&j.end<=s.h){j.status='Awaiting verification';activity(s,spec(j.i).name+' work complete','Awaiting authorized simulated handback');alert=true}
 return alert
}

export function inspectUtility(s,i,note=''){
 const u=ensureUtilities(s),x=u?.systems[i]
 if(!x)return 'Select a utility system.'
 x.inspections.push({h:s.h,condition:x.health,available:available(x),signal:spec(i).signal,note:String(note).slice(0,160)})
 if(x.inspections.length>120)x.inspections.shift()
 return ''
}
export function orderUtilityKits(s,i,qty,expedite=false){
 const u=ensureUtilities(s),x=u?.systems[i],d=spec(i)
 if(!x||!Number.isInteger(qty)||qty<1||qty>5)return 'Select a utility and 1–5 material kits.'
 const amount=Math.round(d.repairCost*.12*qty*(expedite?1.4:1))
 if(sum(s.cost)+amount>s.budget)return 'Insufficient maintenance funds.'
 s.cost[5]=(s.cost[5]||0)+amount
 u.kitOrders.push({id:u.kitOrders.length+1,i,qty,amount,h:s.h,eta:s.h+(expedite?6:24)})
 activity(s,d.name+' material kits requested',qty+' modeled kits · due H'+u.kitOrders.at(-1).eta)
 return ''
}
