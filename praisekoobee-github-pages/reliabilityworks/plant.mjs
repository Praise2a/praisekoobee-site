import * as T from './vendor/three.module.min.js'
import {health,open} from './engine.mjs'
export function factory(canvas,select){
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.05,160)
 scene.background=new T.Color(0x9db6bd)
 scene.add(new T.HemisphereLight(0xfff9ef,0xa2bfcf,2))
 const sun=new T.DirectionalLight(0xffefd6,2.4);sun.position.set(4,9,3);scene.add(sun)
 const dark=0x193746,metal=0x889da9,paint=0x057a81,gold=0xf2a331
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,32)
 function add(c,x,y,z,w,h,d,g=cube,p=scene){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,metalness:c===metal?.44:.12,roughness:.45}))
  m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
 }
 add(0x748892,0,-.12,0,80,.2,50)
 for(let i=-8;i<=8;i++)add(0x536878,i*3,0,0,.016,.005,25)
 for(let z of [-3,2.1,4.4,-6])add(gold,0,0,z,46,.01,.06)
 add(0x455c6b,0,4,-8,56,8,.2)
 for(let i=-7;i<8;i++){
  add(dark,i*3,4,-7.7,.24,8,.3);add(0xbde0eb,i*3+1.5,4.7,-7.8,2.7,2,.1)
  add(0xe8f7ff,i*3+1.5,6.1,-7.6,2.5,.09,.1)
  for(let z of [-6.8,-5.7])add(metal,i*3,.65,z,1.3,1,1.3,tube).rotation.x=1.57
 }
 add(gold,0,5.1,-4,44,.46,.46)
 const hoist=add(dark,0,4.7,-4,1.4,.4,.65)
 const units=[],wheels=[],lamps=[]
 for(let i=0;i<10;i++){
  const p=new T.Group();p.position.x=(i-4.5)*3;scene.add(p);units.push(p)
  const box=(...a)=>add(...a,cube,p),roll=(...a)=>add(...a,tube,p)
  box(dark,0,.14,0,2.65,.26,2.1);box(paint,0,.48,0,2.46,.48,1.85)
  for(const x of [-.96,.96]){
   box(metal,x,1.32,0,.23,1.28,1.55)
   for(let y of [.9,1.8])box(dark,x,y,.84,.28,.22,.19)
  }
  const wheel=roll(i===0?metal:dark,0,1,0,i===0?1.7:.68,2,i===0?1.7:.68)
  wheel.rotation.x=Math.PI/2;wheels.push(wheel)
  add(gold,.25,.52,0,.19,.08,.15,cube,wheel)
  roll(metal,0,1.76,0,.62,1.86,.62).rotation.x=Math.PI/2
  if([1,4,6,8].includes(i))box(i===4?gold:paint,0,2.04,0,2.43,.62,1.8)
  if(i===9)roll(paint,0,1.6,0,1.35,1.8,1.35)
  box(dark,-.98,2.28,.58,.07,.82,.07)
  lamps.push(roll(gold,-.98,2.74,.58,.19,.24,.19))
  for(let j=0;j<4;j++)box(metal,-.42+j*.28,.48,.94,.15,.24,.03)
 }
 add(metal,0,1.4,0,.25,34,.25,tube).rotation.z=1.57
 const ring=add(gold,0,.01,0,2.9,.01,2.45)
 const ray=new T.Raycaster()
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam)
  let obj=ray.intersectObjects(units,true)[0]?.object
  if(obj){while(obj.parent!==scene)obj=obj.parent;select(units.indexOf(obj))}
 }
 let state,index,mode,last=0
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h||!state)return
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
  const x=units[index%10].position.x
  ring.position.x=x
  const z=Math.max(10,12/cam.aspect)
  if(mode===1)cam.position.set(0,Math.max(14,50/cam.aspect),1)
  else if(mode===2)cam.position.set(x+2.5,3.8,Math.max(5,6/cam.aspect))
  else cam.position.set(x*.66+z*.65,z*.63,z)
  cam.lookAt(mode===1?0:mode===2?x:x*.66,1,0)
  const group=state.assets.slice(index-index%10,index-index%10+10)
  const stopped=group.some(a=>a.stop||[3,4].includes(open(state,a.i)?.state))
  group.forEach((a,i)=>{
   const c=a.stop?0xff3010:health(a)<35?gold:0x00ef93
   lamps[i].material.emissive.set(c);lamps[i].material.color.set(c)
   if(!stopped)wheels[i].rotation.y=state.h*1.3
  })
  hoist.position.x=8*Math.sin(state.h*.1)
  renderer.render(scene,cam)
 }
 new ResizeObserver(draw).observe(canvas)
 return (s,i,m)=>{state=s;index=i;mode=m;draw()}
}
