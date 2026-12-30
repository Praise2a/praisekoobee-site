// Matched, independent experimental runs of a stylized component/line renewal model.
// Inputs and outputs are modeling assumptions, not recommendations for real service.
import {tCritical} from './analytics.mjs?v=rw7'
const avg=x=>x.reduce((a,b)=>a+b,0)/x.length,sd=x=>Math.sqrt(x.reduce((a,b)=>a+(b-avg(x))**2,0)/(x.length-1))
const base={policy:0,interval:800,lubrication:250,load:85,inspection:120,restoration:.85,skill:2,stock:85,redundancy:0,staff:2,monitor:0,quality:1,backlog:24,replacement:0,shutdown:72,budget:Infinity,shape:2.5,induced:3,autonomous:0,improvement:0}
export const protocols=[
 ['Reactive versus preventive maintenance','Policy (0 reactive, 1 age PM, 2 condition)',0,1,2,'policy',0,2,'Compare costs and availability when policies change.'],
 ['Lubrication frequency','Lubrication interval (operating h)',400,200,100,'lubrication',24,2000,'Long intervals accelerate modeled wear; extra lubrication has a cost.'],
 ['Bearing replacement interval','Replacement interval (operating h)',1200,800,400,'interval',24,5000,'As-new renewal versus age; every arm uses age PM.'],
 ['Equipment loading','Load (%)',75,90,100,'load',40,120,'Higher load increases output and component stress.'],
 ['Inspection frequency','Inspection interval (operating h)',180,90,45,'inspection',12,1000,'Detection probability increases as the inspection interval falls; each check costs money.'],
 ['Maintenance quality','Restoration quality (%)',65,85,100,'restoration',40,100,'Poor work raises repeat-failure exposure; better quality increases repair cost.'],
 ['Technician skill','Skill level (1–3)',1,2,3,'skill',1,3,'Experienced technicians take less outage time.'],
 ['Spare parts availability','Fill probability (%)',55,80,98,'stock',0,100,'Stockouts extend restoration and incur expedited freight.'],
 ['Equipment redundancy','Redundancy (0 none, 1 standby)',0,1,1,'redundancy',0,1,'A standby reduces production downtime while adding ownership cost.'],
 ['Maintenance staffing','Effective technicians',1,2,4,'staff',1,12,'Staffing reduces waiting time, while paid capacity increases cost.'],
 ['Predictive monitoring','Coverage (0 none, 1 installed)',0,1,1,'monitor',0,1,'A monitor increases detection probability and incurs capital cost.'],
 ['Component quality','Relative life (%)',75,100,130,'quality',50,200,'Higher-quality parts have greater characteristic life and acquisition cost.'],
 ['Maintenance backlog','Waiting for planned service (h)',72,24,8,'backlog',0,240,'Long queues increase opportunity cost and risk.'],
 ['Equipment replacement','Asset renewal (0 keep, 1 replace)',0,1,1,'replacement',0,1,'Replacement restores initial life at a capital outlay.'],
 ['Shutdown optimization','Planned shutdown allowance (h)',48,72,96,'shutdown',12,200,'Short allowances increase overrun risk; excess reserved time also consumes modeled production capacity.'],
 ['Maintenance budget','Budget ($)',2000,5000,10000,'budget',1000,100000,'Restricted discretionary maintenance budget defers age PM after spent funds exceed the allowance; mandatory corrective work can exceed budget.'],
 ['Failure distribution','Weibull shape β',0.8,2.5,4,'shape',.2,8,'Different failure patterns change the benefit of age replacement.'],
 ['Maintenance-induced failures','Risk per planned service (%)',12,4,0,'induced',0,100,'Intervention risk can introduce early failures.'],
 ['Autonomous maintenance','Operator rounds (0 off, 1 on)',0,1,1,'autonomous',0,1,'Daily basic care lowers deterioration at a recurring cost.'],
 ['Reliability improvement','Improvement (0 none, 1 upgrade)',0,1,1,'improvement',0,1,'A reliability investment reduces wear and failure exposure.']
].map(([name,unit,baseline,a,b,factor,min,max,note],id)=>({id,name,unit,baseline,a,b,factor,min,max,note}))
export function stream(seed){let state=seed>>>0;return()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)+.5)/4294967296}
function config(protocol,value,calibration){let c={...base,eta:calibration?.scale??2500};if(calibration)c.shape=calibration.shape;if(protocol.id===0)c.policy=value;else{c.policy=1;c[protocol.factor]=['restoration','quality'].includes(protocol.factor)?value/100:value}if(protocol.id===4||protocol.id===10)c.policy=2;return c}
function trial(c,horizon,rnd){
 let h=0,cost=(c.monitor?4500:0)+(c.redundancy?6000:0)+(c.replacement?8500:0)+(c.improvement?4500:0),failures=0,pm=0,outage=0,loss=0,checks=0,stockouts=0,good=0,induced=false
 const fixedCrewCost=horizon*(c.staff*1.15+(c.autonomous?.35:0));cost+=fixedCrewCost
 let lifeIndex=0
 while(h<horizon&&lifeIndex++<10000){
  let eta=c.eta*c.quality*(85/c.load)**1.3*(1+(c.autonomous?.20:0)+(c.improvement?.35:0))*Math.min(1.2,(250/c.lubrication)**.15)*(.8+.2*c.restoration)
  if(lifeIndex===1)eta*=c.replacement?1:.68
  let lifetime=eta*(-Math.log(rnd()))**(1/c.shape)
  if(induced)lifetime=Math.min(lifetime,12)
  const detectU=rnd(),stockU=rnd(),riskU=rnd()
  let scheduled=c.policy===1?c.interval+c.backlog:c.policy===2&&detectU<Math.min(.99,(1-Math.exp(-120/c.inspection))*(c.monitor?1.35:.9)+.15)?Math.max(1,lifetime-48+c.backlog/4):Infinity
  if(cost-fixedCrewCost>c.budget)scheduled=Infinity
  let operating=Math.min(lifetime,scheduled,horizon-h)
  const lub=Math.floor(operating/c.lubrication)
  const inspection=c.policy===2?Math.floor(operating/c.inspection):0
  checks+=inspection;cost+=lub*22+inspection*(c.monitor?8:30)
  good+=operating*1.8*(c.load/100)*.985;h+=operating
  if(h>=horizon-1e-9)break
  const planned=scheduled<lifetime
  let repair=(planned?4:18)*(2/c.skill)**.4+Math.max(0,2/c.staff-1)*5+c.backlog*(planned?.04:.12)
  if(!planned&&stockU>c.stock/100){repair+=36;stockouts++;cost+=180}
  if(planned)repair+=Math.max(0,72-c.shutdown)*.08+Math.max(0,c.shutdown-72)*.025
  cost+=(planned?450:2500)*(.65+.35*c.quality)*(0.9+.1*c.restoration)
  if(planned)pm++;else failures++
  let actual=Math.min(repair,horizon-h);outage+=actual*(c.redundancy?.12:1);h+=actual
  if(c.redundancy)good+=actual*.88*1.8*c.load/100*.985
  loss+=actual*(c.redundancy?.12:1)*900
  induced=planned&&riskU<c.induced/100+(1-c.restoration)*.10
 }
 return {cost:cost+loss,direct:cost,loss,failures,pm,outage,good,stockouts,checks,availability:1-outage/horizon}
}
export function runProtocol({protocol,values,horizon,replications,seed,calibration=null}){
 if(calibration&&(!Number.isFinite(calibration.shape)||calibration.shape<.2||calibration.shape>8||!Number.isFinite(calibration.scale)||calibration.scale<24||calibration.scale>10000000))throw Error('Calibration exceeds supported independent-model bounds (shape 0.2–8, scale 24–10,000,000 h).');const p=protocols[protocol];if(!p||!Array.isArray(values)||values.length!==3||values.some(v=>!Number.isFinite(v)||v<p.min||v>p.max)||!Number.isInteger(horizon)||horizon<24||horizon>87600||!Number.isInteger(replications)||replications<3||replications>200||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Check factor settings, 24–87,600 h, 3–200 replications and integer seed.')
 const integer=['policy','redundancy','monitor','replacement','autonomous','improvement','skill','staff'];if(integer.includes(p.factor)&&values.some(v=>!Number.isInteger(v)))throw Error('This factor requires integer levels.')
 // Randomize arm execution independently of the paired episode RNG; present rows
 // in design order. This avoids coupling treatment order to trial sampling.
 const samplesByArm=[[],[],[]],orders=[],ordering=stream((seed^0xa511e9b3)>>>0)
 const configurations=values.map(v=>config(p,v,calibration))
 for(let i=0;i<replications;i++){let order=[0,1,2];for(let j=2;j>0;j--){const k=Math.floor(ordering()*(j+1));[order[j],order[k]]=[order[k],order[j]]}orders.push(order)
  let trialSeed=(seed+Math.imul(i+1,0x9e3779b1))>>>0
  for(const arm of order)samplesByArm[arm].push(trial(configurations[arm],horizon,stream(trialSeed)))
 }
 const rows=values.map((value,index)=>{let samples=samplesByArm[index],metrics=Object.fromEntries(Object.keys(samples[0]).map(k=>[k,avg(samples.map(v=>v[k]))]));return {index,value,samples,metrics}})
 const reference=rows[0].samples
 rows.forEach(r=>{let d=r.samples.map((a,i)=>a.cost-reference[i].cost),m=avg(d),se=sd(d)/Math.sqrt(d.length),half=tCritical(d.length-1)*se;r.delta=m;r.se=se;r.low=m-half;r.high=m+half})
 const recommendation=rows.reduce((a,b)=>b.metrics.cost<a.metrics.cost?b:a)
 const controlled=Object.keys(configurations[0]).filter(k=>configurations.every(c=>c[k]===configurations[0][k])).sort(),changed=Object.keys(configurations[0]).filter(k=>!controlled.includes(k))
 const financialReconciled=rows.every(r=>r.samples.every(x=>Math.abs(x.cost-x.direct-x.loss)<=1e-7*Math.max(1,x.cost)&&Math.abs(x.availability-(1-x.outage/horizon))<1e-10))
 const intervalsValid=rows.every(r=>[r.delta,r.se,r.low,r.high].every(Number.isFinite)&&r.low<=r.delta&&r.delta<=r.high)
 return {protocol:p,horizon,replications,seed,calibration,rows,recommendation,audit:{orders,controlled,changed,financialReconciled,intervalsValid,distinctLevels:new Set(values).size}}
}
