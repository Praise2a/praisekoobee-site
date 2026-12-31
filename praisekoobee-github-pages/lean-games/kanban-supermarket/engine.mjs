/* Discrete-hour teaching model. Counts are integer units or whole containers.
   Pure deterministic engine, no browser/storage dependency. */
export const SKU = ['A','B'];
export const MISSIONS = [
 {id:'steady', title:'01 · Establish the loop', story:'A pump assembly plant needs a stable replenishment system. Establish two card loops, then compare fixed-schedule push with consumption-driven pull.', hours:24, rates:[7,5], lead:3, interval:2, slots:2, seed:51, serviceTarget:0.95, costTarget:300, disruptions:[], ramp:[], lessons:'Production and withdrawal Kanban; calculate cards; supermarket sizing; milk-run capacity'},
 {id:'mix',title:'02 · Absorb the mix change',story:'The customer changes the mix at hour 10: more bronze housings, fewer blue housings. Protect service without burying the slow mover.',hours:30,rates:[7,5],lead:3,interval:2,slots:2,seed:82,serviceTarget:.94,costTarget:470,disruptions:[],ramp:[{from:10,to:30,rates:[4,9]}],lessons:'Separate SKU loops; demand mix, fixed schedules and overproduction'},
 {id:'delay',title:'03 · Recover from supplier delay',story:'A late inbound lane between hours 8–16 adds three hours to newly released replenishments. Decide how much buffer and contingency capacity you need.',hours:32,rates:[8,6],lead:4,interval:2,slots:2,seed:112,serviceTarget:.93,costTarget:520,disruptions:[{from:8,to:16,extra:3,reason:'Supplier delay · replenishments released now take +3 h'}],ramp:[],lessons:'Replenishment lead time; safety stock; costly expedites; visible risk'},
 {id:'peak',title:'04 · Sustain the peak',story:'Seasonal peak and a carrier disruption coincide. Keep the two loops stable, protect customer orders, and limit stranded inventory and emergency transport.',hours:40,rates:[8,6],lead:4,interval:2,slots:2,seed:137,serviceTarget:.95,costTarget:800,disruptions:[{from:14,to:23,extra:4,reason:'Carrier disruption · releases now take +4 h'}],ramp:[{from:10,to:25,rates:[11,9]},{from:25,to:40,rates:[5,8]}],lessons:'Risk-adjusted capacity, surge planning, service/cost trade-offs and review'}
];
export function clampInt(v,min,max,fallback=min){const n=Number(v);return Number.isFinite(n)?Math.max(min,Math.min(max,Math.round(n))):fallback}
export function recommendation(rate,lead,safety,capacity){if(![rate,lead,safety,capacity].every(Number.isFinite)||rate<0||lead<0||safety<0||capacity<=0)throw Error('Invalid sizing inputs');return Math.ceil(rate*lead*(1+safety)/capacity)}
const rand=(seed,t,i)=>{let h=(seed|0)^Math.imul(t+23,0x9e3779b1)^Math.imul(i+11,0x85ebca6b);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296}
function rateAt(m,t){const r=m.ramp.find(a=>t>=a.from&&t<a.to);return r?r.rates:m.rates}
export function demandPlan(m){return Array.from({length:m.hours},(_,t)=>rateAt(m,t).map((r,i)=>Math.max(0,r+Math.floor(rand(m.seed,t,i)*5)-2)))}
export function config(m,input={}){
 const capacity=[4,6,8,10].includes(+input.capacity)?+input.capacity:6;
 const safety=clampInt(input.safety,0,50,20)/100;
 const lead=input.fastSupplier?Math.max(2,m.lead-1):m.lead;
 const interval=clampInt(input.interval,1,4,m.interval),routeCapacity=clampInt(input.routeCapacity,1,4,3);
 const n=m.rates.map(r=>recommendation(r,lead,safety,capacity)),w=m.rates.map(r=>recommendation(r,interval+1,safety,capacity));
 return {mode:input.mode==='push'?'push':'pull',capacity,safety:Math.round(safety*100),lead,interval,routeCapacity,fastSupplier:!!input.fastSupplier,
  cards:SKU.map((_,i)=>clampInt(input.cards?.[i],1,24,n[i])),withdraw:SKU.map((_,i)=>clampInt(input.withdraw?.[i],1,24,w[i]))};
}
function binCount(x){return x.line.length}
export function inventory(s,k){
 let x=s.skus[k],c=s.config.capacity;
 return {supermarket:x.super*c,line:x.line.reduce((a,b)=>a+b,0),inbound:x.inbound.length*c,delivery:x.delivery.length*c,
  queue:x.queue.length,production:x.jobs.length,withdrawal:x.request.length,fullBins:x.super,lineBins:binCount(x),total:x.super*c+x.line.reduce((a,b)=>a+b,0)+(x.inbound.length+x.delivery.length)*c};
}
export function makeState(mission,input={}){
 const m=typeof mission==='string'?MISSIONS.find(x=>x.id===mission):mission;if(!m)throw Error('Unknown mission');
 const p=config(m,input);
 const s={mission:m,config:p,t:0,complete:false,demand:demandPlan(m),skus:SKU.map((id,i)=>({id,super:p.cards[i],line:Array(p.withdraw[i]).fill(p.capacity),queue:[],jobs:[],inbound:[],request:[],delivery:[],initial:(p.cards[i]+p.withdraw[i])*p.capacity,produced:0,demand:0,served:0,lost:0,area:0,maxPhysical:0,maxQueue:0})),history:[],events:[],routes:0,emptyRoutes:0,extraRoutes:0,expedites:0,holding:0,costRoute:0,costLost:0,costPremium:0,costEmergency:0,turn:0,ordersReleased:0,moved:0,lastMoves:[],lastAction:null,lastDemand:[0,0]};
 s.skus.forEach((x,i)=>{x.maxPhysical=x.initial});
 snapshot(s);return s;
}
function addEvent(s,msg,tone='info'){s.events.unshift({h:s.t,text:msg,tone});if(s.events.length>100)s.events.length=100;}
function disruption(m,t){return m.disruptions.find(d=>t>=d.from&&t<d.to)}
function snapshot(s){
 let data=s.skus.map((x,i)=>({...inventory(s,i),demand:x.demand,served:x.served,lost:x.lost}));
 s.history.push({hour:s.t,skus:data,inventory:data.reduce((a,b)=>a+b.total,0),demand:data.reduce((a,b)=>a+b.demand,0),served:data.reduce((a,b)=>a+b.served,0),lost:data.reduce((a,b)=>a+b.lost,0),pipeline:data.reduce((a,b)=>a+b.queue+b.production,0),cost:totalCost(s)});
}
const totalCost=s=>s.holding+s.costRoute+s.costLost+s.costPremium+s.costEmergency;
function completeDue(list,h,fn){let keep=[];for(const item of list){if(item.due<=h)fn(item);else keep.push(item)}return keep}
export function step(s, action={}){
 if(s.complete)return s;
 const m=s.mission,p=s.config,C=p.capacity,h=s.t+1;
 s.t=h;s.lastMoves=[];s.lastAction=null;
 // Emergency decisions are explicit paid actions. Expedite advances only an
 // already-started job (never manufactures instantly or duplicates a card).
 if(action.expedite&&s.expedites<3){
  let eligible=s.skus.flatMap((x,i)=>x.jobs.filter(j=>j.due>h).map(j=>({j,i}))).sort((a,b)=>a.j.due-b.j.due);
  if(eligible.length){let {j,i}=eligible[0];j.due=Math.max(h,j.due-2);s.expedites++;s.costEmergency+=25;s.lastAction='expedite';addEvent(s,'Expedite '+SKU[i]+' · existing order moved forward (\u002425)','warn')}
  else addEvent(s,'Expedite declined · no unfinished production order','info')
 }
 for(let i=0;i<2;i++){
  let x=s.skus[i];
  x.delivery=completeDue(x.delivery,h,j=>{x.line.push(C);s.lastMoves.push({sku:i,kind:'line',count:C});addEvent(s,'Withdrawal '+x.id+' · '+C+' units arrived at line','ok')});
  x.inbound=completeDue(x.inbound,h,j=>{x.super++;s.lastMoves.push({sku:i,kind:'inbound',count:C});addEvent(s,'Production '+x.id+' · full container entered supermarket','ok')});
  x.jobs=completeDue(x.jobs,h,j=>{x.produced+=C;x.inbound.push({due:h+1,started:h});s.lastMoves.push({sku:i,kind:'produce',count:C})});
 }
 // Customer orders are fixed by the scenario, not by player choices.
 const d=s.demand[h-1];s.lastDemand=[...d];
 for(let i=0;i<2;i++){
  const x=s.skus[i];x.demand+=d[i];let need=d[i],done=0;
  while(need>0&&x.line.length){const n=Math.min(need,x.line[0]);need-=n;done+=n;x.line[0]-=n;if(x.line[0]===0){x.line.shift();x.request.push({at:h});addEvent(s,'Withdrawal '+x.id+' · empty bin posted to route board')}}
  x.served+=done;x.lost+=need;s.costLost+=need*8;
  if(need)addEvent(s,'Customer '+x.id+' · '+need+' orders missed (line starved)','bad');
 }
 // One scheduled milk-run circuit plus optional extra circuit. Both share
 // physical supermarket stock. An extra circuit costs even if no stock moves.
 const scheduled=h%p.interval===0,extra=!!action.extra&&s.extraRoutes<4;
 if(extra){s.extraRoutes++;s.costEmergency+=18;s.lastAction='extra';addEvent(s,'Extra milk run dispatched (\u002418)','warn')}
 let capacity=(scheduled? p.routeCapacity:0)+(extra?p.routeCapacity:0),moved=0;
 if(scheduled){s.routes++;s.costRoute+=6}
 // Choose oldest withdrawal signal first; alternate ties across SKUs.
 while(capacity>0){
  let choices=[s.turn,1-s.turn].filter(i=>s.skus[i].request.length&&s.skus[i].super>0);
  if(!choices.length)break;
  choices.sort((a,b)=>s.skus[a].request[0].at-s.skus[b].request[0].at);
  const i=choices[0],x=s.skus[i];x.request.shift();x.super--;x.delivery.push({due:h+1,started:h});capacity--;moved++;s.moved++;s.turn=1-i;
  if(p.mode==='pull'){x.queue.push({at:h});s.ordersReleased++;addEvent(s,'Production '+x.id+' · withdrawal authorized one replacement container')}
  s.lastMoves.push({sku:i,kind:'dispatch',count:C});
 }
 if(scheduled&&moved===0)s.emptyRoutes++;
 if(moved)addEvent(s,'Milk run · '+moved+' full container'+(moved===1?'':'s')+' sent to line','ok');
 // Fixed forecast releases are intentionally independent of actual consumption.
 // Pull and push use identical withdrawal and transport rules.
 if(p.mode==='push'&&h%4===0){
  for(let i=0;i<2;i++){let n=Math.ceil(m.rates[i]*4/C);for(let j=0;j<n;j++){s.skus[i].queue.push({at:h});s.ordersReleased++}}
  addEvent(s,'Push forecast · scheduled four-hour batch release','warn')
 }
 // Shared upstream start capacity; oldest request wins, ties alternate.
 for(let k=0;k<m.slots;k++){
  let eligible=[s.turn,1-s.turn].filter(i=>s.skus[i].queue.length);
  if(!eligible.length)break;
  eligible.sort((a,b)=>s.skus[a].queue[0].at-s.skus[b].queue[0].at);
  const i=eligible[0],x=s.skus[i];x.queue.shift();
  let extraDelay=disruption(m,h-1)?.extra||0;
  let jitter=rand(m.seed,h,i+19)<.16?1:0;
  // Manufacturing part of lead + one hour of finished inbound travel.
  x.jobs.push({due:h+Math.max(1,p.lead-1+extraDelay+jitter),started:h});
  s.turn=1-i;if(p.fastSupplier)s.costPremium+=2.5;
 }
 if(disruption(m,h-1)&&!disruption(m,h-2))addEvent(s,disruption(m,h-1).reason,'warn');
 if(m.ramp.some(a=>a.from===h-1))addEvent(s,'Demand mix shifted · inspect SKU service and queues','warn');
 for(let i=0;i<2;i++){
  let x=s.skus[i],q=inventory(s,i);x.area+=q.total;x.maxPhysical=Math.max(x.maxPhysical,q.total);x.maxQueue=Math.max(x.maxQueue,q.queue+q.production);s.holding+=q.total*.09;
 }
 s.complete=h>=m.hours;snapshot(s);
 if(s.complete)addEvent(s,'Shift complete · review the scorecard and compare policies','ok');
 validate(s);return s;
}
export function validate(s){
 for(let i=0;i<2;i++){
  let x=s.skus[i],q=inventory(s,i);
  if([x.super,x.produced,x.demand,x.served,x.lost,...x.line].some(v=>!Number.isInteger(v)||v<0))throw Error('Invalid integer stock');
  if(x.line.some(v=>v<=0||v>s.config.capacity))throw Error('Invalid partial container');
  if(x.initial+x.produced!==q.total+x.served)throw Error('Physical inventory fails conservation '+x.id+' at '+s.t);
  if(x.demand!==x.served+x.lost)throw Error('Order count fails conservation');
  if(x.line.length+x.request.length+x.delivery.length!==s.config.withdraw[i])throw Error('Withdrawal card balance broken');
  if(s.config.mode==='pull'&&x.super+x.queue.length+x.jobs.length+x.inbound.length!==s.config.cards[i])throw Error('Production card balance broken');
 }return true;
}
export function stats(s){
 let demand=s.skus.reduce((a,b)=>a+b.demand,0),served=s.skus.reduce((a,b)=>a+b.served,0),lost=demand-served,
 avg=s.t?s.skus.reduce((a,b)=>a+b.area,0)/s.t:s.skus.reduce((a,b)=>a+b.initial,0),
 end=s.skus.reduce((a,b,i)=>a+inventory(s,i).total,0),service=demand?served/demand:1,cost=totalCost(s);
 const m=s.mission;
 // 70 points service, 30 operating-cost efficiency. Cost threshold is a
 // teaching budget, no financial statement or implied real-world price.
 const score=Math.round(70*service+30*Math.min(1,(.7*m.costTarget)/Math.max(1,cost)));
 return {demand,served,lost,service,avg,end,cost,score,routes:s.routes,extra:s.extraRoutes,expedites:s.expedites,
  holding:s.holding,routeCost:s.costRoute,lostCost:s.costLost,premium:s.costPremium,emergency:s.costEmergency,
  production:s.skus.reduce((a,b)=>a+b.produced,0),pipeline:s.skus.reduce((a,b)=>a+b.queue.length+b.jobs.length+b.inbound.length,0),passed:s.complete&&service>=m.serviceTarget&&cost<=m.costTarget};
}
export function run(m,input={},actions={}){let s=makeState(m,input);while(!s.complete)step(s,actions[s.t+1]||{});return s}
export function compare(m,input={},actions={}){
 const chosen=run(m,input,actions),other=run(m,{...input,mode:chosen.config.mode==='push'?'pull':'push'});return {chosen,other};
}
export function feedback(s){
 const a=stats(s),out=[];
 for(let i=0;i<2;i++){
  let x=s.skus[i],q=inventory(s,i);
  if(x.lost)out.push(SKU[i]+' missed '+x.lost+' units. '+(x.maxQueue>2?'Production signal queue was deep; examine shared start capacity and replenishment delay.':'Check line-side cover, release lead and milk-run interval.'));
  if(q.supermarket>s.mission.rates[i]*s.config.lead*2)out.push(SKU[i]+' has excess supermarket stock at the horizon. Review sizing, forecast releases or mixed demand.');
 }
 if(s.extraRoutes||s.expedites)out.push('Emergency choices added $'+s.costEmergency.toFixed(0)+'. Compare a planned buffer/route with repeated rescue moves.');
 if(a.service>=s.mission.serviceTarget)out.push('Service target met. Confirm inventory and operating-cost budget before claiming a sustainable result.');
 if(a.cost>s.mission.costTarget)out.push('Cost exceeds the mission budget. A high service percentage alone does not prove a lean system.');
 if(out.length===0)out.push('Review the two SKU signals and use the matched alternative to test whether stock is right-sized.');
 return out;
}
