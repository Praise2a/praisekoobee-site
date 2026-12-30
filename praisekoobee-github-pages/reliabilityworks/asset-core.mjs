import {missedService,missedInspection} from './maintenance-period.mjs?v=rw7'
// ReliabilityWorks asset master and maintenance policy model. All equipment values
// and interventions are fictional training assumptions, not real service instructions.
export const equipmentNames=['Coil handler','Slitter','Straightener','Forming stand','HF welder','Sizing mill','Flying saw','Hydrotester','Bundler','Cooling pump']
export const departments=['Receiving','Slitting','Coil preparation','Forming','Welding','Sizing','Cutting','Testing','Packaging','Utilities']
export const componentNames=['Bearing','Drive','Sensor','Seal','Coupling']
const values=[180000,360000,180000,280000,550000,195000,240000,185000,115000,65000]
const profiles=[
 [1.08,1.18,.91,.97,1.12,2.8,3400], [1.27,1.1,.90,.95,1.18,3.1,3200],
 [.95,1.07,.89,.96,1.24,3.4,3700],[1.28,1.12,.95,.98,1.08,3.5,3100],
 [.98,1.28,1.22,1.12,1.00,2.7,3500],[1.23,1.15,.95,1.04,1.13,3.3,3600],
 [1.1,1.22,1.05,.94,1.17,3.0,3300],[.88,.98,1.21,1.23,.91,2.6,3900],
 [.94,1.12,.98,1.25,1.01,3.0,4000],[1.22,1.13,.94,1.3,1.02,3.1,3800]
]
export const priorities=['Low','Normal','High','Emergency']
export const strategies=[
 {name:'Interval PM',task:'replace',basis:'Operating hours',why:'Preventive component renewal on an established interval.'},
 {name:'Condition based',task:'minor',basis:'Health threshold',why:'Intervene when measured health crosses a threshold.'},
 {name:'Run to failure',task:'replace',basis:'Failure',why:'Low-consequence asset only: replace after functional failure.'},
 {name:'Breakdown maintenance',task:'replace',basis:'Failure',why:'Restore function after a breakdown; keep an emergency job plan.'},
 {name:'Corrective maintenance',task:'minor',basis:'Defect alert',why:'Repair a known defect before functional failure.'},
 {name:'Time-based maintenance',task:'overhaul',basis:'Calendar hours',why:'Service regardless of operating utilization.'},
 {name:'Usage-based maintenance',task:'replace',basis:'Operating meters',why:'Trigger on hours, cycles or throughput.'},
 {name:'Predictive maintenance',task:'minor',basis:'Predicted health',why:'Forecast threshold crossing using the observed wear rate.'},
 {name:'Risk-based maintenance',task:'replace',basis:'Risk threshold',why:'Intervene earlier for high-consequence equipment.'},
 {name:'Reliability-centered maintenance',task:'replace',basis:'Consequence / failure mode',why:'Select an applicable task using failure mode and criticality.'},
 {name:'Total productive maintenance',task:'clean',basis:'Calendar hours',why:'Planned cleaning and inspection to restore basic conditions.'},
 {name:'Autonomous maintenance',task:'lubricate',basis:'Calendar hours',why:'Operator-led lubrication and visual checks at approved intervals.'},
 {name:'Proactive maintenance',task:'align',basis:'Operating hours',why:'Correct persistent alignment/loading degradation.'},
 {name:'Design-out maintenance',task:'design',basis:'Repeat failures',why:'Improve the recurring weakness rather than repeating repairs.'},
 {name:'Opportunistic maintenance',task:'minor',basis:'Available outage',why:'Coordinate eligible work with an existing production interruption.'},
 {name:'Failure-finding maintenance',task:'test',basis:'Calendar hours',why:'Exercise a protective function to detect latent failure.'}
]
export const serviceCatalog={
 inspect:{name:'Visual inspection',hours:1,fee:8,materials:false,restoration:0},
 test:{name:'Failure-finding test',hours:2,fee:30,materials:false,restoration:0},
 condition:{name:'Condition monitoring',hours:2,fee:25,materials:false,restoration:0},
 lubricate:{name:'Lubrication',hours:2,fee:46,materials:false,restoration:.16,component:0},
 clean:{name:'Cleaning',hours:2,fee:25,materials:false,restoration:.12},
 align:{name:'Alignment correction',hours:3,fee:35,materials:false,restoration:.35,component:4},
 minor:{name:'Minor repair',hours:4,fee:95,materials:false,restoration:.42},
 overhaul:{name:'Major overhaul',hours:8,fee:240,materials:true,restoration:.76},
 replace:{name:'Component replacement',hours:6,fee:20,materials:true,restoration:1},
 equipment:{name:'Complete equipment replacement',hours:10,fee:0,materials:false,restoration:1},
 design:{name:'Design modification',hours:6,fee:4500,materials:false,restoration:.55}
}
export const serviceKeys=Object.keys(serviceCatalog)
export const assetType=a=>a.master?.type??a.i%10
export const assetLine=a=>a.master?.line??1+Math.floor(a.i/10)
export const assetTag=a=>a.i<100?'L'+String(1+Math.floor(a.i/10)).padStart(2,'0')+'-'+String(a.i%10+1).padStart(2,'0'):'AUX-'+String(a.i-99).padStart(3,'0')
export const assetName=a=>a.master?.name||equipmentNames[assetType(a)]
export const operational=a=>!a.master?.retired&&!a.master?.disposed
export const healthBand=h=>h<=0?'Failed':h<20?'Severe deterioration':h<40?'Critical':h<60?'Poor':h<75?'Degrading':h<90?'Good':'Excellent'
export const profile=a=>profiles[assetType(a)]||profiles[0]
function defaultInstallation(start,i){
 const d=new Date(start+'T00:00:00Z');d.setUTCFullYear(d.getUTCFullYear()-(2+i%13));return d.toISOString().slice(0,10)
}
export function assetMaster(s,a){
 const t=assetType(a),installed=defaultInstallation(s.start,a.i)
 return {name:equipmentNames[t],type:t,line:assetLine(a),department:departments[t],manufacturer:'RW Training Equipment Co.',model:'RW-'+String(t+1).padStart(2,'0'),serial:'RW-'+String(a.i+1).padStart(4,'0'),installed,replacement:values[t],acquisitionCost:Math.round(values[t]*.86),installationCost:Math.round(values[t]*.12),annualOperatingCost:Math.round(values[t]*.06),criticality:a.riskClass||(a.critical?'A':'B'),team:[0,1,2][t%3],manual:'Training manual '+String(t+1).padStart(2,'0'),drawing:'RW-DWG-'+(t+101),notes:'',retired:false,disposed:false,temperature:22,moisture:40,dust:1,lubrication:95,alignment:95,installation:95,maintenance:95,operator:95,mechanicalLoad:100,...a.master,criticality:a.riskClass||a.master?.criticality||(a.critical?'A':'B')}
}
function safeText(v,n=100){return String(v??'').trim().slice(0,n)}
function validatedMaster(s,p){
 const m={name:safeText(p.name),type:Number(p.type),line:Number(p.line),department:safeText(p.department),manufacturer:safeText(p.manufacturer),model:safeText(p.model),serial:safeText(p.serial),installed:safeText(p.installed),replacement:Number(p.replacement),acquisitionCost:Number(p.acquisitionCost??p.replacement),installationCost:Number(p.installationCost??0),annualOperatingCost:Number(p.annualOperatingCost??0),criticality:p.criticality,team:Number(p.team),manual:safeText(p.manual),drawing:safeText(p.drawing),notes:safeText(p.notes,350)}
 if(Object.values(m).some(v=>typeof v==='string'&&/[<>]/.test(v)))return 'Asset master fields cannot contain HTML markup.'
 if(!m.name||!equipmentNames[m.type]||!Number.isInteger(m.line)||m.line<1||m.line>10||!m.department||!m.manufacturer||!m.serial||!m.model||!/^\d{4}-\d\d-\d\d$/.test(m.installed)||!Number.isFinite(Date.parse(m.installed))||Date.parse(m.installed)>Date.parse(s.start+'T00:00:00Z')+s.h*3600000||!Number.isFinite(m.replacement)||m.replacement<0||m.replacement>1e9||![m.acquisitionCost,m.installationCost,m.annualOperatingCost].every(n=>Number.isFinite(n)&&n>=0&&n<=1e9)||!['A','B','C'].includes(m.criticality)||![0,1,2].includes(m.team))return 'Complete the asset name, department, manufacturer, serial, model, installation date, valid replacement value and assigned team.'
 for(const [key,lo,hi] of [['temperature',-20,65],['moisture',0,100],['dust',.1,3],['lubrication',0,100],['alignment',0,100],['installation',0,100],['maintenance',0,100],['operator',0,100],['mechanicalLoad',50,150]]){
  const value=Number(p[key]??(key==='mechanicalLoad'?100:NaN));if(!Number.isFinite(value)||value<lo||value>hi)return 'Check the '+key+' training environment value.';m[key]=value
 }
 return m
}
export function saveMaster(s,i,p,{register=false}={}){
 const a=register?null:s.assets[i],m=validatedMaster(s,p)
 if(typeof m==='string')return m
 if(!register&&(!a||!operational(a)))return 'Select an active asset.'
 if(a&&a.i<100&&(m.type!==assetType(a)||m.line!==assetLine(a)))return 'Original line assets retain their equipment type and line. Register an additional machine to change the plant.'
 if(s.assets.some(z=>z!==a&&assetMaster(s,z).serial.toLowerCase()===m.serial.toLowerCase()))return 'Serial number already exists.'
 if(register){
  if(s.assets.length>=300)return 'Training campaign supports up to 300 registered assets.'
  const index=s.assets.length
  s.assets.push({i:index,master:{...m,retired:false,disposed:false,created:s.h},wear:[0,0,0,0,0],hours:0,age:0,interval:500,policy:0,critical:m.criticality==='A',fail:0,stop:false,readings:[],life:0,lives:[],cost:0,down:0,calendarHours:0})
 }else{
  if(s.orders.some(o=>o.i===i&&o.state<5)&&(m.type!==assetType(a)||m.line!==assetLine(a)))return 'Resolve active work before moving the asset.'
  a.master={...assetMaster(s,a),...m};a.critical=m.criticality==='A';if(a.riskClass)a.riskClass=m.criticality
 }
 const record=s.assets[register?s.assets.length-1:i]
 record.physicalAgeYears=equipmentAgeYears(s,record)
 ;(record.masterRevisions??=[]).push({at:s.h,record:{...record.master}})
 return ''
}
export function retireMaster(s,a,dispose=false,salvage=0){
 if(!a)return 'Unknown asset.'
 const m=assetMaster(s,a)
 if(dispose){
  if(!m.retired||m.disposed||!Number.isFinite(salvage)||salvage<0||salvage>m.replacement)return 'Retire the asset first and enter a valid simulated salvage amount.'
  a.master={...m,disposed:true,disposedAt:s.h,salvage};return ''
 }
 if(m.retired)return 'Asset already retired.'
 if(s.orders.some(o=>o.i===a.i&&o.state<5)||a.plan?.trigger!=null)return 'Close open work and inspections first.'
 if(a.i<100&&!s.assets.some(z=>z!==a&&operational(z)&&assetLine(z)===m.line&&assetType(z)===m.type))return 'Register an active replacement for this essential line position before retirement.'
 missedService(s,a,'Asset retired with due preventive service');missedInspection(s,a,'Asset retired with due checklist');a.master={...m,retired:true,retiredAt:s.h};delete a.dueAt;delete a.plan;return ''
}
export function componentBOM(a){
 const t=assetType(a),prefix='RW-'+String(t+1).padStart(2,'0')
 return componentNames.map((name,j)=>({sku:prefix+'-'+['BRG','DRV','SNS','SEL','CPL'][j],name,qty:1,stockGroup:j,subsystem:['Mechanical support','Power transmission','Instrumentation','Fluid / sealing','Mechanical transmission'][j]}))
}
// Training-only normalized model. The influence factors are monotonic within
// supported inputs, component-sensitive, deliberately bounded and not OEM limits.
export function equipmentAgeYears(s,a){
 const at=Date.parse(s.start+'T07:00Z')+s.h*3600000
 const installed=Date.parse(a.master?.installed||defaultInstallation(s.start,a.i))
 return Math.max(0,(at-installed)/(365.2425*86400000))
}
export function effectiveComponentAges(a){
 if(!Array.isArray(a.componentAges)||a.componentAges.length!==5||a.componentAges.some(x=>!Number.isFinite(x)||x<0))a.componentAges=Array(5).fill(Math.max(0,a.age||0))
 return a.componentAges
}
const ageYears=a=>Math.max(0,a.physicalAgeYears??0)
const workmanship=a=>Math.max(0,Math.min(100,a.master?.maintenance??95))
const positive=x=>Math.max(0,x)
export function deteriorationFactors(a,j,speed,variation=.5){
 const m=a.master||{},p=profile(a)
 const temperature=1+positive((m.temperature??22)-35)/80+positive(0-(m.temperature??22))/100
 const moisture=1+positive((m.moisture??40)-55)/200*(j===2||j===3?1:.65)
 const contamination=1+positive((m.dust??1)-1)*.24*(j===0||j===3?1:.6)
 const lubrication=1+positive(95-(m.lubrication??95))*.012*(j===0||j===3?1:.4)
 const alignment=1+positive(95-(m.alignment??95))*.01*(j===0||j===4?1:.35)
 const practices=1+positive(95-(m.installation??95))*.006+positive(95-(m.operator??95))*.006+positive(95-workmanship(a))*.004
 return {base:(.014+.023*variation)*p[j],speed:(speed/100)**1.2,mechanicalLoad:((m.mechanicalLoad??100)/100)**1.5,calendarAge:1+Math.min(.45,ageYears(a)*.015),temperature,moisture,contamination,lubrication,alignment,practices,componentQuality:1/Math.max(.25,a.quality?.[j]||1),design:a.upgraded?.65:1,capital:a.capitalWear??1}
}
export function deterioration(a,j,speed,variation){
 return Object.values(deteriorationFactors(a,j,speed,variation)).reduce((x,y)=>x*y,1)
}
export function idleDeterioration(a,j){
 const f=deteriorationFactors(a,j,100,.5)
 // Slow corrosion/contamination during inactivity; no cycle/load aging.
 return .0006*f.calendarAge*f.temperature*f.moisture*f.contamination*(j===2||j===3?1.25:.75)
}
export function restorationEffect(a,o){
 const skill=Math.max(1,Math.min(3,o.skill??2)),quality=workmanship(a)/100
 const workmanshipFactor=.55+.45*quality
 const competencyFactor=.78+.07*skill
 return {skill,workmanship:quality*100,workmanshipFactor,competencyFactor,
  restoration:Math.min(1,(serviceCatalog[o.serviceType]?.restoration??.3)*competencyFactor*workmanshipFactor),
  inducedRisk:Math.min(.12,.003+(3-skill)*.009+(1-quality)*.045)}
}
export function failureHazard(a){
 // Optional fitted distribution changes the stochastic baseline only; wear and
 // documented maintenance-induced defects remain separate competing mechanisms.
 const f=a.trainingHazard
 if(f&&Number.isFinite(f.shape)&&f.shape>0&&Number.isFinite(f.scale)&&f.scale>0){
  const t=Math.max(1,a.life||1),delta=(t/f.scale)**f.shape-((t-1)/f.scale)**f.shape
  return Math.max(0,Math.min(1,-Math.expm1(-Math.max(0,delta))))
 }
 const h=Math.max(0,Math.max(...a.wear)),p=profile(a),ages=a.componentAges||Array(5).fill(a.age||0)
 const ageHazard=ages.reduce((n,age,j)=>n+(p[5]/p[6])*((Math.max(1,age)/p[6])**(p[5]-1))/Math.max(.25,a.quality?.[j]||1),0)/5
 return Math.min(.1,(.000003+.00075*(h/100)**6+.12*ageHazard)*(1+Math.min(.5,ageYears(a)*.018)))
}
const now=a=>[a.calendarHours??a.hours??0,a.hours??0,a.tonnes??0,a.cycles??0]
function monthDistance(s,months){
 const start=new Date(Date.parse(s.start+'T07:00:00Z')+s.h*3600000),next=new Date(start)
 next.setUTCDate(1);next.setUTCMonth(next.getUTCMonth()+months)
 const end=new Date(next);end.setUTCMonth(end.getUTCMonth()+1,0);next.setUTCDate(Math.min(start.getUTCDate(),end.getUTCDate()))
 return (next-start)/3600000
}
export function configureStrategy(s,a,{policy,interval,basis,threshold,lead,service,operatingLimit=500,owner=0,tool=0}){
 if(!operational(a)||!strategies[policy]||!Number.isInteger(interval)||interval<1||interval>87600||!Number.isInteger(basis)||basis<0||basis>6||basis===4&&interval>120||!Number.isInteger(operatingLimit)||operatingLimit<1||operatingLimit>87600||!Number.isInteger(threshold)||threshold<10||threshold>95||!Number.isInteger(lead)||lead<1||lead>720||!serviceCatalog[service]||!s.staff[owner]||!Number.isInteger(tool)||tool<0||tool>4)return 'Enter a valid strategy, interval (1–87,600 meter units or 1–120 months), threshold, lead, owner and activity.'
 if(a.critical&&[2,3].includes(policy))return 'Safety-critical assets require a proactive policy.'
 a.policy=policy;a.interval=interval;a.calendarHours??=s.h
 const start=now(a)
 a.servicePlan={basis,threshold,lead,service,operatingLimit,owner,tool,start,revision:(a.servicePlan?.revision??0)+1,created:s.h,approvedBy:'Maintenance planner',calendarDeadline:basis===4?start[0]+monthDistance(s,interval):null}
 ;(a.serviceRevisions??=[]).push({...a.servicePlan,policy,interval})
 return ''
}
export function strategyDue(a){
 if(!operational(a))return false
 if(a.dueAt!=null)return true
 if(a.stop)return false
 const policy=a.policy??0,plan=a.servicePlan,threshold=plan?.threshold??32,h=Math.max(0,100-Math.max(...a.wear)),i=a.interval??500
 const elapsed=plan?now(a).map((v,j)=>v-(plan.start[j]||0)):[a.age,a.age,a.tonnes??0,a.cycles??0]
 const basis=plan?.basis??1,interval=basis===4?(a.calendarHours??0)>=plan.calendarDeadline:basis===5?elapsed[0]>=i||elapsed[1]>=plan.operatingLimit:basis===6?h<=threshold:elapsed[basis]>=i
 const timeDue=basis===4||basis===5?interval:elapsed[0]>=i
 if(policy===0)return plan?interval:a.age>=i
 if(policy===1)return h<threshold
 if(policy===2||policy===3)return false
 if(policy===4)return h<threshold||!!a.conditionAlert
 if(policy===5||policy===10||policy===11||policy===15)return timeDue
 if(policy===6)return interval
 if(policy===7){const wearRate=Math.max(.005,(a.readings?.length>=2?(a.readings[0][4]-a.readings.at(-1)[4])/Math.max(1,a.readings.at(-1)[0]-a.readings[0][0]):.035));return h<=threshold+wearRate*(plan?.lead??72)}
 if(policy===8)return h<(a.critical?Math.max(60,threshold):threshold)||interval
 if(policy===9)return a.critical?h<Math.max(45,threshold)||interval:interval
 if(policy===12)return interval||h<Math.max(50,threshold)
 if(policy===13)return !a.upgraded&&(a.fail>=2||interval&&h<50)
 if(policy===14)return !!a.opportunity&&(interval||h<75)
 return false
}
export const plannedTask=a=>a.servicePlan?.service||strategies[a.policy]?.task||'replace'
export function resetService(a,s,{clearCondition=true}={}){
 if(a.servicePlan){a.servicePlan.start=now(a);if(a.servicePlan.basis===4&&s)a.servicePlan.calendarDeadline=a.servicePlan.start[0]+monthDistance(s,a.interval)}
 if(clearCondition)delete a.conditionAlert
}
export function workCrew(o){return [...new Set([o.tech,...(o.helpers||[])].filter(x=>Number.isInteger(x)&&x>=0))]}
export function workTools(o){return [...new Set([o.tool,...(o.tools||[])].filter(x=>Number.isInteger(x)&&x>0))]}
export function requiredMaterials(o){
 if(Array.isArray(o.materials))return o.materials.map(x=>({part:x.part,qty:x.qty}))
 if(o.serviceType&&!serviceCatalog[o.serviceType]?.materials)return []
 return [{part:o.part,qty:1}]
}
export const failureCodes=['Wear / fatigue','Electrical fault','Contamination','Leakage','Misalignment','Control / instrumentation','Unknown']
export const causeCodes=['Unverified','Age / cycles','Lubrication','Installation','Loading','Environment','Human / process','Supplier']
export const remedyCodes=['Inspect / monitor','Lubricate / clean','Align','Repair','Replace','Design improvement','No fault found']
export function reviewRequest(s,o,approve,reviewer='Maintenance planner'){
 if(!o||o.state!==0||o.approval!=='Pending')return 'Only a requested order awaiting review can be decided.'
 if(!approve&&(s.assets[o.i].stop||o.kind==='Repair'))return 'An active breakdown cannot be rejected; document the recovery plan.'
 o.approval=approve?'Approved':'Rejected';o.reviewer=safeText(reviewer);o.reviewedAt=s.h
 if(!approve){o.cancelled=true;o.state=5;o.reserved=false}
 return ''
}
export function editWork(s,o,p){
 if(!o||o.state>0)return 'Only an unplanned request can be edited. Reschedule or reopen first.'
 if(!serviceCatalog[p.serviceType]||!priorities.includes(p.priority)||!Number.isInteger(p.part)||p.part<0||p.part>4||!Number.isInteger(p.due)||p.due<s.h||!safeText(p.requestedBy)||!safeText(p.scope,350)||!failureCodes.includes(p.failureCode)||!causeCodes.includes(p.causeCode)||!remedyCodes.includes(p.remedyCode))return 'Complete requester, job scope, activity, priority, deadline and failure / cause / remedy codes.'
 if(s.assets[o.i].stop&&['inspect','test','condition','lubricate','clean','align'].includes(p.serviceType))return 'Failed equipment requires a restorative repair or replacement.'
 if(!Array.isArray(p.materials)||p.materials.some(m=>!Number.isInteger(m.part)||m.part<0||m.part>4||!Number.isInteger(m.qty)||m.qty<1||m.qty>10)||new Set(p.materials.map(m=>m.part)).size!==p.materials.length)return 'Select distinct material categories and quantities of 1–10.'
 o.documented=true;o.approval='Pending';o.requestedBy=safeText(p.requestedBy);o.scope=safeText(p.scope,350);o.priority=p.priority;o.serviceType=p.serviceType;o.part=p.part;o.due=p.due
 o.failureCode=p.failureCode;o.causeCode=p.causeCode;o.remedyCode=p.remedyCode;o.materials=p.materials;o.requiredTrades=p.requiredTrades||[];o.documentRef=safeText(p.documentRef,200)
 o.reserved=false
 return ''
}

// Local training records: text only, bounded and downloadable. Never execute markup.
export function attachTrainingDocument(s,record,{name,text,kind='Technical evidence'}){
 if(!record||typeof text!=='string'||!text.trim()||new TextEncoder().encode(text).length>32768)return 'Use a nonempty text / Markdown / CSV attachment of at most 32 KiB.'
 const docs=record.documents??=[]
 if(docs.length>=12)return 'Document limit reached (12 revisions).'
 const safeName=safeText(name,120)
 if(!safeName||!/[.](?:txt|md|csv)$/i.test(safeName))return 'Attach TXT, Markdown or CSV training evidence.'
 docs.push({id:docs.length+1,at:s.h,name:safeName,kind:safeText(kind,80),text,archived:false})
 return ''
}
export function archiveTrainingDocument(record,id){
 const d=record?.documents?.find(x=>x.id===id)
 if(!d||d.archived)return 'Document not found or already archived.'
 d.archived=true;return ''
}
export function lifeCycle(s,a){
 const m=assetMaster(s,a),service=(a.cost||0)+(a.inspectionCost||0),parts=a.materialUsageCost||0,operation=(m.annualOperatingCost||0)*(a.hours||0)/8760,loss=(a.down||0)*(s.nominalRate??1.8)*120
 const capital=m.acquisitionCost+m.installationCost
 return {capital,service,parts,operation,loss,salvage:m.salvage||0,total:capital+service+parts+operation+loss-(m.salvage||0)}
}
const manuals=[
 ['Coil handler','Secure and transfer coil stock','Brake drag and drive loading','Review guarding, travel interlocks, abnormal drive heat and reported motion','Record no-load and loaded condition, compare prior drive trends.'],
 ['Slitter','Cut strip to the specified width','Spindle wear and unexpected movement','Review guarding, cutting condition, sensor indications and reported vibration','Record spindle readings, strip dimensions and maintenance history.'],
 ['Straightener','Flatten the strip in the process line','Roll skew and coupling degradation','Check simulated alignment evidence, roll condition and speed deviation','Record dimensional variation and repeat validated alignment survey.'],
 ['Forming stand','Shape tube to specification','Bearing contamination and vibration','Check bearing evidence, oil particles, mounting and profile variation','Record vibration and quality trend; verify the simulated product after service.'],
 ['HF welder','Join the longitudinal seam','Cooling restriction and drive/sensor faults','Review cooling flow indications, electrical condition and weld sample results','Compare cooling and quality trends. Qualified signoff is required.'],
 ['Sizing mill','Control tube dimensions','Roll wear and misalignment','Compare dimensions, vibration indication and coupling condition','Review pre/post service dimensional evidence against training limits.'],
 ['Flying saw','Cut product to specified length','Drive overload and speed deviation','Review drive and blade condition indicators and guarding','Confirm training length tolerance and post-maintenance acceptance.'],
 ['Hydrotester','Verify pressure integrity','Transducer drift or sealing degradation','Compare reference measurement and leakage reports','Record reference evidence and verification. Use authorized simulated procedure only.'],
 ['Bundler','Secure output for handling','Seal deterioration and actuator performance','Review hydraulic leakage, sensor and restraint conditions','Verify simulated bundle security and report abnormal readings.'],
 ['Cooling pump','Maintain cooling circulation','Impeller imbalance or seal leakage','Review vibration, cooling return temperature and leakage evidence','Verify sustained flow condition and compare the maintenance log.']
]
export function trainingManual(a){
 const [name,purpose,mode,checks,verification]=manuals[assetType(a)]
 return {name,purpose,mode,checks,verification,steps:['Review the current equipment state, service history and intended function.','Select approved simulated inspection evidence and compare with the relevant training limits.','Create a planned work request for unresolved findings, review resources, safety authorization and possible production effects.','Only authorize a qualified simulation crew. Record completion findings and verify readiness before returning to service.'],disclaimer:'Fictional training instructions; never use these values or this simulated workflow as a real maintenance, electrical, lifting or energy-isolation procedure.'}
}

// User-supplied OEM and calibration data. Schema validation and approval are
// recorded; document authenticity remains the user's responsibility. No OEM
// limits or calibration certificates are fabricated by this simulator.
export const measurementCatalog=[
 ['temperature','Temperature','°C','max',80,-100,1000],['vibration','Vibration','mm/s','max',4.5,0,500],
 ['oilParticles','Oil particles','ppm','max',150,0,1e7],['health','Equipment health','%','min',35,0,100],
 ['noise','Noise','dBA','max',75,0,200],['referenceError','Reference error','%','max',2,0,100],
 ['leakage','Leakage','mL/min','max',3,0,1e6],['speedDeviation','Speed deviation','%','max',5,0,100],
 ['lubricant','Lubricant level / condition','%','min',65,0,100],['alignment','Mounting / alignment deviation','mm','max',3.5,0,1e4],
 ['electrical','Electrical imbalance','%','max',4,0,100],['coolingTemperature','Cooling return temperature','°C','max',78,-100,1000]
]
const textValue=(v,max=160)=>typeof v==='string'&&v.trim()&&v.trim().length<=max&&!/[<>]/.test(v)&&!/^(?:tbd|replace|example|placeholder|unknown)$/i.test(v.trim())
const isoDate=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00Z').toISOString().slice(0,10)===v
const same=(a,b)=>String(a||'').trim().toLowerCase()===String(b||'').trim().toLowerCase()
const matchOEM=(s,a,o)=>{const m=assetMaster(s,a);return same(m.manufacturer,o.manufacturer)&&same(m.model,o.model)&&(!o.serial||same(m.serial,o.serial))}
function boundedJson(raw){if(typeof raw==='object'&&raw)return raw;if(typeof raw!=='string'||new TextEncoder().encode(raw).length>65536)throw Error('Use a JSON document of at most 64 KiB.');return JSON.parse(raw)}
export function oemTemplate(s,a){const m=assetMaster(s,a);return {schema:'rw-oem-1',manufacturer:m.manufacturer,model:m.model,serial:m.serial,documentTitle:'',documentReference:'',revision:'',issuedDate:'',source:'',limits:[{measurement:'temperature',unit:'°C',direction:'max',value:null}],serviceRecommendation:null,notes:''}}
export function calibrationTemplate(s){return {schema:'rw-calibration-1',records:[{instrumentId:'',measurement:'temperature',unit:'°C',referenceValue:null,observedValue:null,tolerance:null,referenceStandard:'',certificateReference:'',checkedHour:s.h,validHours:8760,engineer:''}]}}
export function importOEM(s,a,raw,{fileName='',sha256=''}={}){
 let data
 try{data=boundedJson(raw)}catch{return 'Invalid JSON OEM document or file too large.'}
 if(!data||data.schema!=='rw-oem-1'||!operational(a)||!matchOEM(s,a,data))return 'OEM schema or asset manufacturer/model/serial mismatch.'
 if(![data.manufacturer,data.model,data.documentTitle,data.documentReference,data.revision,data.source].every(v=>textValue(v))||!isoDate(data.issuedDate)||data.serial&&!textValue(data.serial))return 'Document title, reference, revision, issue date and provenance are required.'
 if(!Array.isArray(data.limits)||data.limits.length>measurementCatalog.length||(!data.limits.length&&!data.serviceRecommendation))return 'Provide at least one supported inspection limit or a service recommendation.'
 const limits=[]
 for(const x of data.limits){
  const m=measurementCatalog.find(z=>z[0]===x?.measurement)
  if(!m||limits.some(y=>y.measurement===m[0])||x.unit!==m[2]||x.direction!==m[3]||typeof x.value!=='number'||!Number.isFinite(x.value)||x.value<m[5]||x.value>m[6])return 'Each OEM limit must have a unique supported measurement, correct unit/direction and finite valid value.'
  limits.push({measurement:m[0],unit:m[2],direction:m[3],value:x.value})
 }
 let service=null
 if(data.serviceRecommendation){
  const x=data.serviceRecommendation,config={policy:x.policy,interval:x.interval,basis:x.basis,threshold:x.threshold,lead:x.lead,service:x.service,operatingLimit:x.operatingLimit??500,owner:0,tool:0}
  const temp=structuredClone(a),err=configureStrategy(s,temp,config)
  if(err||!textValue(x.documentSection||'',120))return 'Service recommendation must have a valid simulator strategy, meter, interval, activity and document section. '+(err||'')
  service={...config,documentSection:x.documentSection}
 }
 if(!limits.length&&!service)return 'Import has no usable limit or PM recommendation.'
 const records=a.oemRecords??=[]
 if(records.length>=50)return 'OEM revision record limit (50) reached.'
 records.push({id:records.length+1,at:s.h,manufacturer:data.manufacturer.trim(),model:data.model.trim(),serial:data.serial?.trim()||'',documentTitle:data.documentTitle.trim(),documentReference:data.documentReference.trim(),revision:data.revision.trim(),issuedDate:data.issuedDate,source:data.source.trim(),fileName:safeText(fileName,160),sha256:/^[a-f0-9]{64}$/i.test(sha256)?sha256.toLowerCase():null,limits,service,notes:safeText(data.notes,1000),status:'Imported; authenticity unverified'})
 return ''
}
export function approvedOEM(s,a){
 const o=a.oemRecords?.find(x=>x.id===a.oemActive)
 return o?.status==='Training application approved'&&matchOEM(s,a,o)?o:null
}
export function activateOEM(s,a,id){
 const o=a.oemRecords?.find(x=>x.id===id)
 if(!o||!matchOEM(s,a,o))return 'Choose an imported record matching the active equipment.'
 if(a.plan?.trigger!=null)return 'Close the currently triggered inspection before changing approved limits.'
 if(a.oemActive===id){delete a.oemActive;o.status='Withdrawn';o.withdrawnAt=s.h;return ''}
 const previous=approvedOEM(s,a);if(previous){previous.status='Superseded';previous.supersededAt=s.h}
 a.oemActive=id;o.status='Training application approved';o.approvedAt=s.h
 return ''
}
export function adoptOEMService(s,a,id){
 const o=approvedOEM(s,a)
 if(!o||o.id!==id||!o.service)return 'Approve a matching imported OEM record that contains a service recommendation.'
 const err=configureStrategy(s,a,o.service)
 if(err)return err
 const source={record:o.id,reference:o.documentReference,revision:o.revision,section:o.service.documentSection}
 a.servicePlan.source=source;a.serviceRevisions.at(-1).source=source
 return ''
}
export function importCalibration(s,a,raw,{fileName='',sha256=''}={}){
 let data
 try{data=boundedJson(raw)}catch{return 'Invalid calibration JSON document.'}
 if(!data||data.schema!=='rw-calibration-1'||!Array.isArray(data.records)||!data.records.length||data.records.length>50||!operational(a))return 'Provide 1–50 calibration records with the rw-calibration-1 schema.'
 const proposed=[]
 for(const x of data.records){
  const m=measurementCatalog.find(y=>y[0]===x?.measurement)
  if(!m||x.unit!==m[2]||![x.instrumentId,x.referenceStandard,x.certificateReference,x.engineer].every(v=>textValue(v))||![x.referenceValue,x.observedValue,x.tolerance].every(v=>typeof v==='number'&&Number.isFinite(v))||x.referenceValue<m[5]||x.referenceValue>m[6]||x.observedValue<m[5]||x.observedValue>m[6]||x.tolerance<=0||x.tolerance>m[6]-m[5]||!Number.isInteger(x.checkedHour)||x.checkedHour<0||x.checkedHour>s.h||!Number.isInteger(x.validHours)||x.validHours<1||x.validHours>87600)return 'Invalid calibration measurement, units, references, tolerance, checked hour or validity period.'
  const error=x.observedValue-x.referenceValue
  proposed.push({instrumentId:x.instrumentId.trim(),measurement:m[0],unit:m[2],referenceValue:x.referenceValue,observedValue:x.observedValue,tolerance:x.tolerance,error,pass:Math.abs(error)<=x.tolerance+1e-9,referenceStandard:x.referenceStandard.trim(),certificateReference:x.certificateReference.trim(),checkedHour:x.checkedHour,validUntil:x.checkedHour+x.validHours,engineer:x.engineer.trim(),fileName:safeText(fileName,160),sha256:/^[a-f0-9]{64}$/i.test(sha256)?sha256.toLowerCase():null})
 }
 const records=a.calibrationRecords??=[]
 if(records.length+proposed.length>250)return 'Calibration record limit (250) reached.'
 for(const x of proposed)records.push({...x,id:records.length+1,importedAt:s.h})
 return ''
}
export function activateCalibration(s,a,id){
 const r=a.calibrationRecords?.find(x=>x.id===id)
 if(!r)return 'Calibration record not found.'
 // A stale calibration can be corrected while a checklist is open; the
 // accepted measurement stores the exact calibration revision used.
 const active=a.activeCalibrations??={}
 if(active[r.measurement]===id){delete active[r.measurement];return ''}
 if(!r.pass||s.h>r.validUntil)return 'Calibration failed or expired. Select a valid passing instrument reference check.'
 active[r.measurement]=id;r.approvedAt=s.h
 return ''
}
export function inspectionMeasure(s,a,j,raw){
 const m=measurementCatalog[j],o=approvedOEM(s,a),limit=o?.limits.find(x=>x.measurement===m?.[0]),r=a.calibrationRecords?.find(x=>x.id===a.activeCalibrations?.[m?.[0]])
 if(!m)return {value:raw,limit:null,direction:null,source:'Unknown',calibration:null}
 const stale=!!r&&(!r.pass||s.h>r.validUntil),value=r&&!stale?raw-r.error:raw
 return {raw,value,limit:limit?.value??m[4],direction:limit?.direction??m[3],source:limit?o.documentReference+' rev '+o.revision:'Illustrative trainer limit',oem:limit?o.id:null,calibration:r?.id??null,calibrationError:r&&!stale?r.error:null,stale,blocked:stale?'Selected instrument correction has expired or failed; resolve the calibration before accepting this inspection.':''}
}
