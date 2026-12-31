// Standardized Work & TWI teaching model. All time units are seconds.
// A finite shift and finite queues, with a dedicated automatic machine.
export const TASKS = [
 {id:'a',name:'Inspect incoming pump housing',short:'Inspect',manual:7,walk:2,key:'Check the bore and gasket groove',reason:'A damaged groove can cause a leak',station:'Incoming inspection'},
 {id:'b',name:'Pick seal and fastener kit',short:'Kit',manual:7,walk:6,key:'Match the job card and kit count',reason:'Avoid wrong parts and shortages',station:'Material supermarket'},
 {id:'c',name:'Seat seal in housing',short:'Seal',manual:9,walk:1,key:'Seal flat; no twist or pinching',reason:'An uneven seal may leak',station:'Assembly fixture'},
 {id:'d',name:'Fit cover and torque fasteners',short:'Torque',manual:10,walk:2,key:'Use the approved torque setting and sequence',reason:'Consistent clamp load prevents damage',station:'Torque bench'},
 {id:'e',name:'Load test fixture and start automatic test',short:'Load/test',manual:5,walk:2,auto:18,key:'Close guard and verify interlock before start',reason:'Prevents exposure to moving or pressurized equipment',station:'Guarded test'},
 {id:'f',name:'Prepare packaging and traceability label',short:'Label prep',manual:6,walk:4,key:'Match the serial/batch reference',reason:'Preserves traceability without bypassing test',station:'Label bench'},
 {id:'g',name:'Unload after safe test completion and verify result',short:'Verify',manual:6,walk:1,key:'Wait for safe release; check pass indication',reason:'Contains failed parts and avoids unsafe unloading',station:'Guarded test'},
 {id:'h',name:'Pack conforming pump',short:'Pack',manual:8,walk:2,key:'Separate any failed unit from good stock',reason:'A defect must not reach the customer',station:'Packing bench'},
 {id:'i',name:'Transfer packed product to finished goods',short:'Transfer',manual:4,walk:4,key:'Scan into the correct outbound lane',reason:'Tracks good product and avoids mix-ups',station:'Dispatch'}
];
export const MISSIONS=[
 {name:'Pump assembly · establish the standard',product:'P-100 centrifugal pump',time:3600,demand:90,revised:98,budget:6,factor:1,seed:29,brief:'Establish a repeatable method on a manual line with a guarded automatic leak test. Protect the test and meet 90 good units.'},
 {name:'Heavy-duty pump · handle the new mix',product:'P-250 heavy-duty pump',time:3600,demand:84,revised:96,budget:8,factor:1.1,seed:71,brief:'The heavier product takes 10% longer manual work. Standardize the method without compromising the approved torque or pressure test.'},
 {name:'Customer surge · sustain the standard',product:'P-100 + P-250 mixed assembly',time:3300,demand:75,revised:92,budget:9,factor:1.16,seed:131,brief:'A shorter productive shift and mixed build increase manual times. Verify capacity, train, then respond to a demand surge.'}
];
export const TWI=[
 {name:'Prepare the worker',prompt:'A new operator arrives at the fixture. How do you prepare?',options:['Explain the job, find what they know, put them at ease and position them safely.','Hand over the written sheet and leave them alone.','Require full speed before showing the method.'],correct:0,feedback:'Prepare the worker and safe working position before demonstration.'},
 {name:'Present the operation',prompt:'How should the instructor present the work?',options:['Only mention the desired production rate.','Demonstrate one important step at a time; state the key point and reason; repeat as needed.','Remove the guard so the worker can see inside.'],correct:1,feedback:'The breakdown connects important step, key point and reason. Never bypass a guard.'},
 {name:'Try out performance',prompt:'How do you confirm understanding?',options:['Ask if the worker understands, then certify immediately.','Count speed only, even if the test fails.','Have them perform the job, explain each step/key point/reason; correct safely and repeat.'],correct:2,feedback:'Observe performance and explanation; correct and repeat before independent work.'},
 {name:'Follow up',prompt:'How do you sustain the new standard?',options:['Name the person to ask for help; check performance frequently and taper supervision.','Stop observation once the first good pump ships.','Raise the speed target without revalidating the method.'],correct:0,feedback:'Designate help and follow up; coach and revise the standard when conditions change.'}
];
export const baselinePlan=()=>({people:2,assignment:[1,1,1,1,2,2,2,2,2],labelAfter:true,pointUse:false,fixture:false,visual:false,buffer:1,trained:false});
export const cost=p=>(p.people-2)*3 + (p.pointUse?2:0)+(p.fixture?2:0)+(p.visual?1:0);
export function orderFor(p){
 const a=TASKS.map(t=>t.id);if(!p.labelAfter){a.splice(a.indexOf('f'),1);a.splice(a.indexOf('e'),0,'f')}return a;
}
export function validatePlan(p,m){
 let errors=[];
 if(![2,3].includes(p.people)||!Array.isArray(p.assignment)||p.assignment.length!==9||!p.assignment.every(x=>Number.isInteger(x)&&x>=1&&x<=p.people))return ['Assign all nine tasks to two or three operators.'];
 let a=orderFor(p).map(id=>p.assignment[TASKS.findIndex(t=>t.id===id)]);
 if(a.some((x,i)=>i&&x<a[i-1]))errors.push('Stations must follow the safe process order without backtracking.');
 if(new Set(a).size!==p.people)errors.push('Every operator must have real work assigned.');
 if(p.assignment[4]!==p.assignment[6])errors.push('Test loading and safe unloading must remain with the dedicated guarded machine operator.');
 if(cost(p)>m.budget)errors.push('This redesign exceeds your improvement credits.');
 if(![0,1,2].includes(p.buffer))errors.push('Choose a valid standard transfer FIFO limit.');
 return errors;
}
function timing(t,p,m){
 const walk=p.pointUse&&['b','f','i'].includes(t.id)?Math.max(1,t.walk-4):t.walk;
 let manual=t.manual;if(p.fixture&&['d','e'].includes(t.id))manual-=2;if(p.visual&&['a','c','h'].includes(t.id))manual-=1;
 return {manual:manual*m.factor,walk:walk*m.factor,auto:t.auto||0};
}
// Within a station, hands-on work and walking are serial; automatic test may
// overlap independent label preparation, but unload must await its end.
export function schedule(p,m){
 if(validatePlan(p,m).length)return null;
 return Array.from({length:p.people},(_,index)=>{
  let time=0,autoEnd=0,manual=0,walk=0,wait=0,segments=[];
  for(const id of orderFor(p)){
   const t=TASKS.find(x=>x.id===id);if(p.assignment[TASKS.indexOf(t)]!==index+1)continue;
   const z=timing(t,p,m);
   if(id==='g'&&time<autoEnd){segments.push({id,kind:'wait',from:time,to:autoEnd});wait+=autoEnd-time;time=autoEnd}
   if(z.walk){segments.push({id,kind:'walk',from:time,to:time+z.walk});time+=z.walk;walk+=z.walk}
   segments.push({id,kind:'manual',from:time,to:time+z.manual});time+=z.manual;manual+=z.manual;
   if(z.auto){autoEnd=time+z.auto;segments.push({id,kind:'auto',from:time,to:autoEnd})}
  }
  return {station:index+1,cycle:time,manual,walk,wait,segments};
 });
}
export const takt=(m,revised=false)=>m.time/(revised?m.revised:m.demand);
const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
export function observation(m,rep){
 const random=rng(m.seed+rep*97);
 return TASKS.map(t=>({id:t.id,manual:t.manual*m.factor*(.9+.2*random()),walk:t.walk*m.factor*(.92+.16*random()),auto:t.auto||0}));
}
export function simulate(p,m,revised=false){
 const errors=validatePlan(p,m);if(errors.length)return {errors};
 const plan=schedule(p,m),demand=revised?m.revised:m.demand,random=rng(m.seed+100),stations=plan.map(()=>({status:0,end:Infinity,id:0})),queues=plan.slice(1).map(()=>[]);
 let t=0,started=0,good=0,reject=0,peak=0,area=0,last=0,stops=0,delay=0,events=[],outcome=[],durations=plan.map(()=>[]);
 const sigma=p.trained?.07:.18,defect=p.trained?(p.visual?.008:.018):(p.visual?.035:.065);
 // Positive deterministic triangular variation. Never shorten the automatic
 // test itself: nominal cycle + a perturbation of manual/walk effort only.
 function start(i,id){
  const s=stations[i];
  // Recalculate the machine timeline with perturbed human work only.
  // Automatic duration stays exactly 18 seconds; unloading still waits.
  const effort=1+(random()+random()-1)*sigma;
  const duration=schedule(p,{...m,factor:m.factor*effort})[i].cycle;
  s.status=1;s.id=id;s.end=t+duration;durations[i].push(duration);events.push({time:t,station:i+1,id,kind:'start'});
 }
 const wip=()=>stations.filter(s=>s.status!==0).length+queues.reduce((a,q)=>a+q.length,0);
 function deliver(s){
  const ok=random()>=defect;if(ok)good++;else reject++;
  outcome.push({time:t,ok,id:s.id});events.push({time:t,station:stations.length,id:s.id,kind:ok?'good':'reject'});
  s.status=0;s.end=Infinity;s.id=0;
 }
 function dispatch(){
  let changed=true;
  while(changed){
   changed=false;
   for(let i=stations.length-1;i>=0;i--){
    const s=stations[i];
    if(s.status!==2)continue;
    if(i===stations.length-1){deliver(s);changed=true;continue}
    const next=stations[i+1],q=queues[i];
    if(t<m.time&&next.status===0&&q.length===0){start(i+1,s.id);s.status=0;s.id=0;changed=true}
    else if(q.length<p.buffer){q.push(s.id);s.status=0;s.id=0;changed=true}
    if(s.status===0)s.end=Infinity;
   }
   for(let i=stations.length-1;i>=1;i--)if(t<m.time&&stations[i].status===0&&queues[i-1].length){start(i,queues[i-1].shift());changed=true}
   // Overrun and rejects are not counted as customer shipments; model can
   // release replacement units only until demand is satisfied.
   if(t<m.time&&stations[0].status===0&&good+wip()<demand){started++;start(0,started);changed=true}
   peak=Math.max(peak,wip());
  }
 }
 dispatch();
 while(t<m.time){
  let next=Math.min(m.time,...stations.map(s=>s.end));
  if(!Number.isFinite(next))next=m.time;
  area+=wip()*(next-t);
  delay+=stations.filter(s=>s.status===2).length*(next-t);
  t=next;
  for(const s of stations)if(s.status===1&&s.end<=t+1e-9){s.status=2;s.end=Infinity}
  dispatch();
  if(t===m.time)break;
  if(stations.every(s=>s.status===0)&&queues.every(q=>q.length===0)){t=m.time;break}
 }
 const cycle=Math.max(...plan.map(s=>s.cycle));
 // Normalize each station's services by its own observed mean before pooling:
 // this describes within-station variability, not different planned loads.
 const counts=durations.map(x=>x.length),means=durations.map((x,i)=>x.reduce((a,b)=>a+b,0)/Math.max(1,counts[i]));
 const cv=Math.sqrt(durations.reduce((sum,x,i)=>sum+x.reduce((a,b)=>a+(b/means[i]-1)**2,0),0)/Math.max(1,counts.reduce((a,b)=>a+b,0)));
 return {plan,demand,good,reject,started,wip:wip(),peak,averageWip:area/m.time,blockedSeconds:delay,cycle,takt:takt(m,revised),predictedCapacity:Math.floor(m.time/cycle),fpY:good+reject?good/(good+reject):0,service:good/demand,utilization:(plan.reduce((a,s)=>a+s.manual+s.walk,0)/(p.people*cycle)),cv,defect,events,outcome,errors:[]};
}
export function score(r,p,m,trainedAnswers=4){
 if(r.errors?.length||!p.trained||trainedAnswers!==4)return 0;
 const service=Math.min(1,r.service),quality=r.fpY,fit=r.cycle<=r.takt?1:Math.min(1,r.takt/r.cycle);
 const wipScore=1/(1+Math.max(0,r.peak-p.people)*.25);
 return Math.round(service*45+quality*20+fit*15+wipScore*10+Math.max(0,1-cost(p)/m.budget)*5+5);
}
