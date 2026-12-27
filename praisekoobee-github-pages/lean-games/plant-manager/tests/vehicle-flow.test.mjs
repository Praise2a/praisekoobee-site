import assert from 'node:assert/strict'
import {gatePose,visitorPose,roadFlow,RoadLanes,GateSensors,gateSensor,gateArmAngle} from '../vehicle-flow.js'
for(const route of [p=>gatePose('receiving',p),p=>gatePose('dispatch',p),visitorPose]){
 let previous=route(0)
 for(let i=1;i<=12000;i++){
  const now=route(i/12000),dx=now.position[0]-previous.position[0],dz=now.position[1]-previous.position[1],dist=Math.hypot(dx,dz)
  if(dist>1e-5)assert.ok((dx*Math.cos(now.heading)-dz*Math.sin(now.heading))/dist>.94,'Vehicle tangent must face forward')
  if(now.position[1]===RoadLanes.west && dist>1e-5 && previous.position[1]===RoadLanes.west)assert.ok(dx<=1e-6,'No eastbound driving in westbound lane')
  previous=now
 }
}
let cars=[{x:-28,direction:1},{x:20,direction:-1},{x:8,direction:1}]
for(let i=0;i<5000;i++){
 const past=cars,c=roadFlow(cars,[{x:13,z:RoadLanes.east,clearance:8.5}],.11)
 for(let j=0;j<c.length;j++){
  const a=c[j],b=past[j],dx=(a.x-b.x)*a.direction
  assert.ok(dx>=-1e-7||dx< -100,'No reverse travel except offscreen wrap')
  assert.equal(a.z,a.direction>0?RoadLanes.east:RoadLanes.west)
  if(a.visible&&a.z===RoadLanes.east)assert.ok(Math.abs(a.x-13)>=7.7)
 }
 for(let a=0;a<c.length;a++)for(let b=a+1;b<c.length;b++)if(c[a].direction===c[b].direction){
  const gap=Math.abs(c[a].x-c[b].x);assert.ok(Math.min(gap,108-gap)>=6.9,'Vehicles must maintain lane spacing')
 }
 cars=c
}
console.log('PASS: 36,000 forward tangent samples, one-way gate routes, directional road lanes, safe headway and blocked-lane yielding')

for(const gate of Object.values(GateSensors)){
 assert.equal(gateSensor([],gate).open,false,'Empty gate must remain closed')
 for(let x=-49;x<=49;x+=.1)for(const heading of [0,Math.PI]){
  assert.equal(gateSensor([{x,z:RoadLanes.west,heading,visible:true}],gate).open,false,'Parallel road traffic must not open a gate')
  assert.equal(gateSensor([{x,z:RoadLanes.east,heading,visible:true}],gate).open,false)
 }
 assert.equal(gateSensor([{x:gate.x,z:gate.z,heading:Math.PI/2,authorized:false}],gate).open,false)
 let angle=1.43; for(let i=0;i<50;i++)angle=gateArmAngle(angle,{open:false,crossing:false});assert.equal(angle,0,'The arm must settle exactly closed')
}
for(const kind of ['receiving','dispatch']){
 let entrySeen=false,exitSeen=false
 for(let i=0;i<=10000;i++){
  const p=i/10000,pose=gatePose(kind,p),vehicle={x:pose.position[0],z:pose.position[1],heading:pose.heading,visible:true}
  const a=gateSensor([vehicle],GateSensors.entry),b=gateSensor([vehicle],GateSensors.exit)
  assert.ok(!(a.open&&b.open),'Only the gate actually used can open')
  if(a.crossing)entrySeen=true;if(b.crossing)exitSeen=true
  if(p>=.4&&p<=.66)assert.ok(!a.open&&!b.open,'Both gates must close while truck is parked inside')
 }
 assert.ok(entrySeen&&exitSeen,'Scheduled carrier activates both of its gates')
}
console.log('PASS: no activation for 3,920 passing-road positions, parked trucks, unauthorized vehicles or empty gates; both route crossings detected')
