import assert from 'node:assert/strict'
import {gatePose,visitorPose,roadFlow,RoadLanes} from '../vehicle-flow.js'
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
