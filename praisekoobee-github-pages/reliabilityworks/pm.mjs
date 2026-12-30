// Fictional trainer handbook. Never apply these values to real equipment.
export const handbook=[
 ['Transfer coils','Brake drag','Drive current and heat',350],
 ['Cut strip to width','Spindle wear','Bearing motion and particles',420],
 ['Flatten strip','Roll skew','Coupling vibration',500],
 ['Form tube profile','Bearing contamination','Wear debris and vibration',400],
 ['Join the seam','Cooling restriction','Temperature rise',300],
 ['Control diameter','Roll wear','Vibration and bearing wear',450],
 ['Cut to length','Drive overload','Drive temperature',360],
 ['Verify pressure integrity','Transducer drift','Sensor health and reference comparison',250],
 ['Secure bundles','Seal deterioration','Loss of sealing and condition',600],
 ['Maintain cooling flow','Impeller imbalance','Vibration and temperature',320]
]
export const instruments=[
 ['Thermal camera',6,0],['Vibration meter',12,0],['Oil sampling kit',15,12],['Condition dashboard',3,0],
 ['Acoustic meter',8,0],['Reference gauge',12,2],['Leak indicator',5,1],['Tachometer',6,0],['Sight glass / lubrication check',5,8],['Alignment training gauge',9,0],['Electrical balance meter',8,0],['Cooling temperature indicator',4,0]
]
export const taskCost=(items,rate)=>items.reduce((t,j)=>t+instruments[j][1]*rate/60+instruments[j][2],0)
export const taskMinutes=items=>items.reduce((t,j)=>t+instruments[j][1],0)
export const hourly=t=>[42,48,55][t.trade]
export const templates=[[0,3,4,8],[1,2,4,9],[1,7,9],[1,2,3,8,9],[0,3,6,10,11],[1,2,7,9],[0,4,7,10],[3,5,6,10],[3,6,8],[0,1,6,8,11]]
export function serviceReview(s,a){
 const orders=s.orders.filter(o=>o.i===a.i&&o.state===5)
 const visits=(s.inspections||[]).filter(r=>r.i===a.i)
 const findings=visits.filter(r=>r.defects.length)
 const costs=visits.reduce((total,r)=>total+(r.cost||0),0)
 const early=orders.filter(o=>o.kind==='PM'&&o.initialHealth>=80&&!o.review)
 const repeated=orders.filter(o=>o.kind==='Repair'&&orders.some(p=>p.id!==o.id&&p.closed<=o.at&&o.at-p.closed<=48&&p.part===o.part))
 const missed=orders.filter(o=>o.kind==='Repair'&&!visits.some(r=>r.wo===o.id))
 const late=visits.filter(r=>r.at>r.deadline)
 return {orders,visits,findings,costs,early,repeated,missed,late}
}
// Matched component lifetimes and maintenance exposures, independent of the live RNG.
// At replacement the asset is as good as new except for the selected intervention risk.
export function study({seed,horizon,beta,eta,loss,induced,intervals,trials}){
 if(!Number.isInteger(horizon)||horizon<24||horizon>87600||!(beta>=.2&&beta<=10&&eta>=100&&eta<=50000&&loss>=0&&loss<=1e6&&induced>=0&&induced<=100&&trials>=2&&trials<=100&&Number.isInteger(trials))||!intervals.length||intervals.some(x=>!Number.isInteger(x)||x<24||x>5000))throw Error('Use whole intervals of 24–5,000 h, 24–87,600 calendar hours, 2–100 trials, shape 0.2–10, scale 100–50,000 h, loss $0–1M/h and risk 0–100%.')
 return [...new Set([...intervals,Infinity])].sort((a,b)=>a-b).map(interval=>{
  let pm=0,fail=0,ind=0,down=0
  const samples=[]
  for(let rep=0;rep<trials;rep++){
   let state=(seed+Math.imul(rep,2654435761))>>>0
   const rnd=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)+.5)/4294967296
   let time=0,cost=0,defect=false
   while(time<horizon){
    const raw=eta*(-Math.log(rnd()))**(1/beta)
    const life=defect?Math.min(raw,12):raw
    const planned=life>interval,age=planned?interval:life
    if(time+age>=horizon)break
    time+=age
    const outage=Math.min(horizon-time,planned?2:10)
    down+=outage;time+=outage
    if(planned)pm++
    else{fail++;if(defect&&raw>12)ind++}
    cost+=(planned?450:2500)+outage*loss
    const u=rnd()
    defect=planned&&u<induced/100
   }
   samples.push(cost)
  }
  const cost=samples.reduce((a,b)=>a+b)/trials
  const se=Math.sqrt(samples.reduce((a,b)=>a+(b-cost)**2,0)/(trials-1)/trials)
  return {interval,pm:pm/trials,fail:fail/trials,ind:ind/trials,down:down/trials,availability:1-down/trials/horizon,cost,se,samples}
 })
}
