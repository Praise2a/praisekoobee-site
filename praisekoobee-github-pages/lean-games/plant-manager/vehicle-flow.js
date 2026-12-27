// Camera-independent vehicle geometry. Each path is sampled by forward arc length,
// with a tangent at every curved corner, so heading never depends on frame rate.
export const RoadLanes={east:25.5,west:22.5}
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function roundedPath(points,radius=3.2){
 const samples=[points[0]];for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1],ab=distance(a,b),bc=distance(b,c)
  if(!ab||!bc)continue
  const r=Math.min(radius,ab*.45,bc*.45),start=mix(b,a,r/ab),end=mix(b,c,r/bc)
  samples.push(start);for(let k=1;k<=16;k++){const t=k/16;samples.push(mix(mix(start,b,t),mix(b,end,t),t))}
 }samples.push(points.at(-1))
 const cumulative=[0];for(let i=1;i<samples.length;i++)cumulative.push(cumulative[i-1]+distance(samples[i-1],samples[i]))
 return {samples,cumulative,length:cumulative.at(-1)}
}
export function poseOn(path,p){
 const d=clamp(p)*path.length;let i=p>=1-1e-12?path.samples.length-1:1;while(i<path.cumulative.length-1&&path.cumulative[i]<d)i++
 const a=path.samples[i-1],b=path.samples[i],span=path.cumulative[i]-path.cumulative[i-1],f=span?(d-path.cumulative[i-1])/span:0
 return {position:p>=1-1e-12?[...path.samples.at(-1)]:p<=0?[...path.samples[0]]:mix(a,b,clamp(f)),heading:Math.atan2(-(b[1]-a[1]),b[0]-a[0])}
}
const gatePaths=Object.fromEntries(['receiving','dispatch'].map(kind=>{
 const stop=kind==='receiving'?-17:11
 return [kind,{in:roundedPath([[54,RoadLanes.west],[-23,RoadLanes.west],[-23,11],[stop,11]]),out:roundedPath([[stop,11],[24.5,11],[24.5,RoadLanes.west],[-54,RoadLanes.west]]),stop}]
}))
// Two separate gates: approach from the east in the westbound road lane, enter
// at the western gate, drive east along the yard and leave through eastern gate.
export function gatePose(kind,progress){
 const p=clamp(progress),r=gatePaths[kind]||gatePaths.dispatch
 if(p<.39)return poseOn(r.in,p/.39)
 if(p<=.67)return {position:[r.stop,11],heading:0}
 return poseOn(r.out,(p-.67)/.33)
}
// Visitor car makes a forward-only loop through its own entrance and exit.
const visitorPath=roundedPath([[54,RoadLanes.west],[-31.5,RoadLanes.west],[-31.5,11],[-34.5,11],[-34.5,RoadLanes.west],[-54,RoadLanes.west]],1.5)
export const visitorPose=p=>poseOn(visitorPath,p)
export const roadHeading=direction=>direction>0?0:Math.PI
export function roadFlow(cars,blockers,dt){
 // Keep each vehicle on a fixed directional lane, following the vehicle ahead
 // rather than using independent timers that can drive through stopped traffic.
 const step=clamp(dt,0,.25),span=108
 return cars.map((car,i)=>{
  const dir=car.direction,z=dir>0?RoadLanes.east:RoadLanes.west
  let move=9*step
  for(const [j,other] of cars.entries())if(j!==i&&other.direction===dir){
   const gap=((dir*(other.x-car.x))%span+span)%span
   if(gap>0&&gap<10)move=Math.min(move,Math.max(0,gap-7))
  }
  for(const obstacle of blockers){
   if(obstacle.visible===false||Math.abs(obstacle.z-z)>2.6)continue
   const gap=dir*(obstacle.x-car.x),clearance=obstacle.clearance??8
   if(gap>=0&&gap<clearance+move+3)move=Math.min(move,Math.max(0,gap-clearance))
  }
  let x=car.x+dir*move;if(x>54)x-=span;if(x< -54)x+=span
  // If the fast simulation clock jumps a scheduled carrier past an ambient car,
  // don't draw their bodies interpenetrating; the ambient car reappears after it clears.
  const occluded=blockers.some(o=>o.visible!==false&&Math.abs(o.z-z)<1.85&&Math.abs(o.x-x)<(o.clearance??8)-.8)
  return {x,z,direction:dir,heading:roadHeading(dir),visible:Math.abs(x)<50&&!occluded}
 })
}

// Gate sensors distinguish an authorized carrier actually using the gate from
// one driving along the public road. Use its body footprint and forward path.
export const GateSensors={
 entry:{x:-23,z:20.1,halfWidth:2.8,direction:-1},
 exit:{x:24.5,z:20.1,halfWidth:2.7,direction:1}
}
export function gateSensor(vehicles,gate){
 let approaching=false,crossing=false
 for(const v of vehicles){
  if(v.visible===false||v.authorized===false||![v.x,v.z,v.heading].every(Number.isFinite))continue
  const fx=Math.cos(v.heading),fz=-Math.sin(v.heading),halfLength=v.halfLength??5.15,halfWidth=v.halfWidth??1.25
  const xRadius=Math.abs(fx)*halfLength+Math.abs(fz)*halfWidth
  const zRadius=Math.abs(fz)*halfLength+Math.abs(fx)*halfWidth
  // A truck's rear must clear the barrier as well as its front.
  if(Math.abs(v.z-gate.z)<=zRadius+.12&&Math.abs(v.x-gate.x)<=xRadius+gate.halfWidth)crossing=true
  // A parallel road vehicle is not approaching the driveway.
  if(gate.direction*fz<=.24)continue
  const ahead=(gate.z-v.z)/fz,intersectionX=v.x+fx*ahead
  if(ahead>=0&&ahead<=halfLength+3.6&&Math.abs(intersectionX-gate.x)<=gate.halfWidth+.25)approaching=true
 }
 return {approaching,crossing,open:approaching||crossing}
}
export function gateArmAngle(angle,sensor){
 const open=1.43,target=sensor.open?open:0
 // If a fast simulation step puts a truck under the arm, clear it immediately.
 if(sensor.crossing)return open
 const next=angle+(target-angle)*(sensor.open?.45:.27)
 return Math.abs(next-target)<.012?target:next
}
