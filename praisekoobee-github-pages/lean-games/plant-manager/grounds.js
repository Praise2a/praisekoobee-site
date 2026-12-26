import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {liftParts} from '../doe-lab/mill-scene.js'

export function grounds(host,onDepartment){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,2,.1,200)
 const renderer=new T.WebGLRenderer({antialias:true})
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace
 host.append(renderer.domElement)
 const controls=new OrbitControls(cam,renderer.domElement)
 controls.maxPolarAngle=1.46;controls.minDistance=5;controls.maxDistance=85
 const sun=new T.DirectionalLight(0xffefd5,2),sky=new T.HemisphereLight(0xf2ffff,0x82879a,1.75)
 sun.position.set(-12,25,15);scene.add(sun,sky);const background=new T.Color();const viewport=new T.Vector2()
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,20),mats=new Map(),halls=[]
 function group(x,y,z){
  const g=new T.Group();scene.add(g);g.position.set(x,y,z);return g
 }
 function block(p,x,y,z,w,h,d,color,cyl=false){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color}))
  const m=new T.Mesh(cyl?round:cube,mats.get(color))
  m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
 }
 const ink=0x183449,gold=0xffb620,trim=0x86a2b3
 block(scene,0,-.24,0,100,.4,80,0x647d68)
 block(scene,0,-.1,0,55,.2,37,0x929ca0)
 for(const z of [-5,11]){
  block(scene,0,.01,z,55,.02,5,0x465364)
  for(let x=-26;x<27;x+=3)block(scene,x,.03,z,1.7,.02,.09,0xffffff)
  for(const side of [-1,1])block(scene,0,.03,z+side*2.4,55,.02,.11,gold)
 }
 function hall(x,z,w,d,h,title,color,department){
  const g=group(x,0,z);g.userData.department=department;halls.push(g)
  block(g,0,h/2,0,w,h,d,0xc4d0d5)
  block(g,0,h,0,w+.5,.3,d+.5,color)
  for(let i=-w/2;i<w/2;i+=1.4)block(g,i,h+.18,0,.08,.09,d+.4,trim)
  for(let i=-w/2+.5;i<w/2;i+=1.8)block(g,i,h*.65,d/2,1.55,.68,.09,ink)
  block(g,0,.4,d/2,w,.8,.1,color)
  block(g,0,1.15,d/2+.1,2.9,2.3,.2,ink)
  for(const s of [-1,1])block(g,1.62*s,.5,d/2+.55,.14,1,.14,gold)
  const c=document.createElement('canvas');c.width=512;c.height=96
  const ctx=c.getContext('2d');ctx.fillStyle='#092436';ctx.fillRect(0,0,512,96);ctx.fillStyle='white';ctx.font='bold 51px Arial';ctx.textAlign='center';ctx.fillText(title,256,66,486)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  const sign=new T.Mesh(new T.PlaneGeometry(Math.min(7,w),1.25),new T.MeshBasicMaterial({map:tex}))
  sign.position.set(0,h-.45,d/2+.35);g.add(sign)
 }
 hall(-20,-12,11,8,5,'COIL STORE',ink,1)
 hall(-7,-12,12,8,5,'SLITTING',0x047b74,4)
 hall(5,-12,10,8,5,'WORKSHOP',0xc05224,5)
 hall(18,-12,12,8,5,'UTILITIES',ink,7)
 hall(-3,1,21,6,5,'01   ERW MILL',0x007c72,'line')
 hall(13,1,8,6,4,'QUALITY',0x286197,6)
 hall(22,1,7,6,6,'OFFICES',ink,9)
 hall(-23,16,6,4,3.7,'GATE',ink,8)
 // Dedicated pedestrian walkway and striped crosswalks across vehicle lanes.
 for(let x=-24;x<26;x+=2)block(scene,x,.035,8.5,1.6,.02,.16,0xe9eeeb)
 for(const x of [-17,4,15])for(let z=9;z<13;z+=.55)block(scene,x,.04,z,.9,.02,.24,0xe9eeeb)
 const musterGroup=group(23.8,0,16);block(musterGroup,0,.04,0,4.3,.025,3.5,0x1b9674);for(let i=-1;i<=1;i++)block(musterGroup,i*1.3,.06,0,.6,.02,2.5,0xe9fff0);const musterSign=block(musterGroup,0,1.3,-1.8,2.9,.55,.12,0x185c4d);const mc=document.createElement('canvas');mc.width=256;mc.height=64;const mx=mc.getContext('2d');mx.fillStyle='#185c4d';mx.fillRect(0,0,256,64);mx.fillStyle='white';mx.font='bold 30px Arial';mx.textAlign='center';mx.fillText('MUSTER',128,42);const mt=new T.CanvasTexture(mc);const ms=new T.Mesh(new T.PlaneGeometry(2.8,.5),new T.MeshBasicMaterial({map:mt}));ms.position.set(0,1.3,-1.72);musterGroup.add(ms);
 for(const [x,z] of [[-25,8],[-12,8],[6,8],[16,8],[24,8]]){block(scene,x,.38,z,.14,.72,.14,gold);block(scene,x,.06,z,.48,.09,.48,ink)}
 const coils=[];for(let j=0;j<2;j++)for(let i=0;i<8;i++){const c=block(scene,-24+i*.95,.4+j*.8,-6.5,.86,.8,.86,trim,true);c.rotation.x=Math.PI/2;coils.push(c)}
 const shadow=(g,w,d)=>block(g,0,.055,0,w,.013,d,0x354353)
 const lift=group(0,0,6.5)
 shadow(lift,2.3,1.25)
 liftParts((x,y,z,w,h,d,color,kind)=>{
  const wheel=kind==='wheel'||kind==='hub'
  const m=block(lift,x,y,z,w,wheel?d:h,wheel?h:d,color,wheel)
  if(wheel)m.rotation.x=Math.PI/2
 })
 const load=block(lift,1.65,.58,0,.75,1,.75,trim,true);load.rotation.x=Math.PI/2
 const forkPipes=[];for(let i=0;i<3;i++){const p=block(lift,1.6,.55+i*.2,0,.24,2.1,.24,trim,true);p.rotation.x=Math.PI/2;forkPipes.push(p)}
 const truck=group(0,0,11)
 shadow(truck,10,2.3)
 block(truck,0,.75,0,10,.42,2.2,ink)
 block(truck,3.9,1.8,0,2,2.2,2.35,0xe26d22)
 block(truck,4,2.14,0,2,.85,2.4,ink)
 for(const x of [-4,-3,2,4])for(const z of [-1,1])block(truck,x,.52,z,1,.36,1,0x172334,true).rotation.x=Math.PI/2
 const bundle=[]
 for(let i=0;i<5;i++)bundle.push(block(truck,-1,1.18,i*.4-.8,.4,7,.4,trim,true))
 bundle.forEach(p=>p.rotation.z=Math.PI/2)
 const inboundTruck=truck.clone(true);scene.add(inboundTruck);inboundTruck.children.forEach((p,i)=>{if(i>=inboundTruck.children.length-bundle.length)p.visible=false});const inboundCoils=[];for(let i=0;i<4;i++){const c=block(inboundTruck,-3+i*1.2,1.3,0,1.1,1,1.1,trim,true);c.rotation.x=Math.PI/2;inboundCoils.push(c)}
 const pipes=[]
 for(let j=0;j<4;j++)for(let i=0;i<7;i++){
  const p=new T.Mesh(new T.CylinderGeometry(.31,.31,11,22,1,true),new T.MeshStandardMaterial({color:trim,side:T.DoubleSide}))
  p.rotation.z=Math.PI/2;p.position.set(15,.33+j*.64,14+i*.65);scene.add(p);pipes.push(p)
 }
 for(const x of [-25,-16])block(scene,x,3,1,.45,6,.45,gold)
 block(scene,-20.5,6,1,10,.6,.7,gold)
 const hook=group(-21,5.8,1)
 block(hook,0,-1.4,0,.08,2.8,.08,ink)
 const craneCoil=block(hook,0,-3,0,2,1.5,2,trim,true);craneCoil.rotation.x=Math.PI/2
 for(const x of [-14,8,18]){
  block(scene,x,2.7,8,.08,5.4,.08,ink)
  block(scene,x,5.4,8,.16,.12,1,ink)
  const lamp=block(scene,x,5.32,8.3,.45,.06,.6,trim)
  lamp.material=new T.MeshBasicMaterial({color:0xfff7c7})
  const light=new T.PointLight(0xffe1a0,42,12);light.position.set(x,5,8.3);scene.add(light)
 }
 const workers=[gold,0xff621c,0xe4efff,0x42ced5,0x3a89d7,0xe3c33b].map((color,i)=>{
  const g=group(0,0,0)
  shadow(g,.7,.44)
  for(const side of [-1,1]){
   block(g,side*.33,1.22,0,.12,.35,.21,color)
   block(g,side*.33,.96,0,.12,.21,.17,ink)
   block(g,side*.33,.83,0,.13,.13,.17,gold)
   block(g,side*.16,1.24,.167,.055,.38,.018,0xfaff95)
  }
  block(g,0,1.61,.16,.36,.1,.05,ink)
  block(g,0,1.71,.08,.48,.04,.47,color)
  const legs=[-.14,.14].map(x=>block(g,x,.39,0,.2,.78,.25,ink))
  block(g,0,1.08,0,.54,.7,.31,color)
  block(g,0,1,0,.56,.1,.34,0xeeff89)
  block(g,0,1.57,0,.34,.36,.31,0x935a39)
  block(g,0,1.78,0,.48,.16,.48,color,true)
  if(i===1)block(g,.46,.8,0,.38,.35,.3,0xba3921)
  return {g,legs}
 })
 const beacon=block(scene,-3,5.55,1,.45,.7,.45,gold,true)
 beacon.material=new T.MeshBasicMaterial()
 const rainGeometry=new T.BufferGeometry(),rainCount=220,rainPositions=new Float32Array(rainCount*6)
 rainGeometry.setAttribute('position',new T.BufferAttribute(rainPositions,3));const rain=new T.LineSegments(rainGeometry,new T.LineBasicMaterial({color:0x9fbbd0,transparent:true,opacity:.5}));scene.add(rain);rain.visible=false
 const snowGeometry=new T.BufferGeometry(),snowPositions=new Float32Array(rainCount*3);snowGeometry.setAttribute('position',new T.BufferAttribute(snowPositions,3));const snow=new T.Points(snowGeometry,new T.PointsMaterial({color:0xffffff,size:.13,transparent:true,opacity:.75}));snow.visible=false;scene.add(snow)
 const spots=[[9,23,43,0,1,0],[-11,6,16,-20,2,1],[lift.position.x+1,3.35,9.4,lift.position.x+.3,1,6.5],[23,7,25,11,1,12],[1,10,1,-6,2,-11],[10,6,1,5,2,-9],[20,7,10,13,2,1],[29,10,0,18,3,-10],[-15,7,24,-23,2,16],[29,7,13,22,2,1]]
 let follow=false
 function view(i){
  follow=i===2
  const [x,y,z,a,b,c]=spots[i]||spots[0];cam.fov=i===2?68:42;cam.position.set(x,y,z);controls.target.set(a,b,c);controls.update()
 }
 if(onDepartment){const ray=new T.Raycaster();let down;renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rect=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),cam);const hits=ray.intersectObjects(halls,true);if(hits.length){let o=hits[0].object;while(o&&!Object.hasOwn(o.userData,'department'))o=o.parent;if(o)onDepartment(o.userData.department)}})}
 view(0);controls.addEventListener('change',()=>{if(host.clientWidth&&host.clientHeight)renderer.render(scene,cam)})
 return {view,dispose(){controls.dispose();scene.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});renderer.dispose();renderer.domElement.remove()},draw(t,h,active,stock,shipping,fault,service,activity=null){
  const w=host.clientWidth,height=host.clientHeight
  if(!w||!height)return
  renderer.getSize(viewport);if(viewport.x!==w||viewport.y!==height)renderer.setSize(w,height,false)
  cam.aspect=w/height;cam.updateProjectionMatrix()
  const daylight=Math.max(.15,Math.min(1,(20-h)/3,(h-5)/3))
  const weather=activity?.weather||'Clear',cloud=weather==='Clear'?1:.66;scene.background=background.set(weather==='Snow'?0xd0dce4:weather==='Rain'?0x8ba0ad:0xadd5e4).multiplyScalar(daylight)
  sun.intensity=2*daylight*cloud;sky.intensity=1+daylight*cloud
  rain.visible=weather==='Rain';snow.visible=weather==='Snow';if(rain.visible||snow.visible){for(let i=0;i<rainCount;i++){const x=((i*13.87+t*.08)%56)-28,z=((i*7.37)%38)-19,y=((i*2.93-t*(rain.visible?.8:.15))%12+12)%12;rainPositions.set([x,y,z,x+.12,y-.5,z+.08],i*6);snowPositions.set([x+.3*Math.sin(t*.05+i),y,z],i*3)}rainGeometry.attributes.position.needsUpdate=true;snowGeometry.attributes.position.needsUpdate=true}
  coils.forEach((c,i)=>c.visible=!activity||i<Math.ceil((activity.coilStock||0)/25))
  const previous=lift.position.clone()
  if(activity?.forklift){lift.position.set(activity.forklift[0],0,activity.forklift[1]);if(lift.position.distanceTo(previous)>.002)lift.rotation.y=Math.atan2(-(lift.position.z-previous.z),lift.position.x-previous.x)}
  else lift.position.x=activity?(active||shipping?8*Math.sin(t*.38)-3:-10):8*Math.sin(t*.38)-3
  if(follow){const dx=lift.position.x-previous.x,dz=lift.position.z-previous.z;cam.position.x+=dx;cam.position.z+=dz;controls.target.x+=dx;controls.target.z+=dz}
  load.visible=activity?.forklift?activity.forkliftLoaded&&!activity.forkliftPipe:(active||shipping)&&Math.cos(t*.38)>0
  forkPipes.forEach(p=>p.visible=!!activity?.forkliftLoaded&&activity.forkliftPipe)
  hook.position.x=activity?.crane?activity.crane.x:activity?(activity.receiving?-20.5+3*Math.sin(t*.55):-20.5):-20.5+3*Math.sin(t*.55)
  hook.position.y=activity?.crane?4.5+activity.crane.lift*.38:5.8
  craneCoil.visible=activity?.crane?activity.crane.loaded:(!activity||activity.receiving)
  if(activity?.outbound){truck.position.set(activity.outbound[0],0,activity.outbound[1]);inboundTruck.position.set(activity.inbound[0],0,activity.inbound[1]);truck.visible=activity.shipping;inboundTruck.visible=activity.receiving;bundle.forEach(p=>p.visible=activity.dispatchLoaded);inboundCoils.forEach(p=>p.visible=activity.receiving&&!activity.crane.loaded)}
  else{truck.position.x=activity?(shipping?11:activity.receiving?-20+Math.min(1,activity.elapsed||0)*13:31):(shipping?11:((t*2)%42)-21);truck.visible=!activity||shipping||activity.receiving;inboundTruck.visible=false;bundle.forEach(p=>p.visible=shipping)}
  pipes.forEach((p,i)=>p.visible=i<Math.ceil(stock/24))
  workers.forEach(({g,legs},i)=>{
   const w=activity?.workers?.[i]
   if(w){const px=g.position.x,pz=g.position.z;g.position.set(w.position[0],0,w.position[1]);if(Math.hypot(px-g.position.x,pz-g.position.z)>.001)g.rotation.y=Math.atan2(g.position.x-px,g.position.z-pz);legs.forEach((l,j)=>l.rotation.z=w.walking?Math.sin(t*6+j*Math.PI)*.36:0);g.visible=true}
   else{g.visible=i<4;g.position.set([-7+5*Math.sin(t*.4),service?-4:4,12+2*Math.sin(t*.7),-17+2*Math.sin(t*.55),-23,14][i],0,i===1&&!service?-7.2:4.9);legs.forEach((l,j)=>l.rotation.z=i===1?0:Math.sin(t*6+j*Math.PI)*.36)}
  })
  musterSign.material.emissive?.set(activity?.muster?0x1d6241:0x000000)
  beacon.material.color.set(fault?(Math.floor(t*2)%2?0xff1f00:0x711608):active?0x00ff94:gold)
  controls.update();renderer.render(scene,cam)
 }}
}
