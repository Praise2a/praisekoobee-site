import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {liftParts} from '../doe-lab/mill-scene.js'
import {gatePose,visitorPose,roadFlow,RoadLanes,GateSensors,gateSensor,gateArmAngle} from './vehicle-flow.js'
import {yardAudio} from './yard-audio.js'
import {installSceneFullscreen} from './scene-fullscreen.js'
import {shiftLighting,lightingLabel} from './shift-lighting.js'
import {createWalkController} from './walk-controller.js'
import {yardTask,yardTaskPose} from './visual-task.js'

export function grounds(host,onDepartment,options={}){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,2,.1,200)
 const renderer=new T.WebGLRenderer({antialias:true})
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16
 const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info'),adapter=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'',hardware=!/swiftshader|llvmpipe|software rasterizer/i.test(adapter);renderer.shadowMap.enabled=hardware;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none';host.append(renderer.domElement);const disposeFullscreen=installSceneFullscreen(host)
 const controls=new OrbitControls(cam,renderer.domElement)
 controls.maxPolarAngle=1.46;controls.minDistance=5;controls.maxDistance=125
 const sun=new T.DirectionalLight(0xffefd5,3.45),sky=new T.HemisphereLight(0xf2ffff,0x82879a,1.65)
 sun.position.set(-27,39,23);scene.add(sun,sky);sun.castShadow=hardware;if(hardware){Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:.5,far:100});sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0002;sun.shadow.normalBias=.025}
 scene.fog=new T.Fog(0xb8cbd2,48,175);const background=new T.Color();const viewport=new T.Vector2()
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,20),mats=new Map(),halls=[]
 function group(x,y,z){
  const g=new T.Group();scene.add(g);g.position.set(x,y,z);return g
 }
 function block(p,x,y,z,w,h,d,color,cyl=false){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color}))
  const m=new T.Mesh(cyl?round:cube,mats.get(color));m.castShadow=hardware&&y>.1&&w*h*d>.08;m.receiveShadow=hardware
  m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m
 }
 const ink=0x183449,gold=0xffb620,trim=0x86a2b3
 const daySky=new T.Color(),nightSky=new T.Color(0x0a1428),sunsetSky=new T.Color(0xe4a37a),daySun=new T.Color(0xfff0d3),warmSun=new T.Color(0xffb168)
 const windowMaterial=new T.MeshStandardMaterial({color:0x193d4b,roughness:.38,metalness:.16,emissive:0xffd595,emissiveIntensity:0})
 const lampFaces=[],yardLights=[],lightPools=[],vehicleLamps=[],groundLabels=[]
 const poolCanvas=document.createElement('canvas');poolCanvas.width=poolCanvas.height=128;const pc=poolCanvas.getContext('2d'),pg=pc.createRadialGradient(64,64,0,64,64,64);pg.addColorStop(0,'rgba(255,255,255,.9)');pg.addColorStop(.4,'rgba(255,255,255,.32)');pg.addColorStop(1,'rgba(255,255,255,0)');pc.fillStyle=pg;pc.fillRect(0,0,128,128);const poolTexture=new T.CanvasTexture(poolCanvas)
 function pool(parent,x,z,w,d,color=0xffd18a,y=.085){const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:poolTexture,color,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);parent.add(m);return m}
 function vehicleLighting(v,front,rear,offset,y,small=false){
  const faces=[];for(const side of [-1,1]){const f=block(v,front,y,offset*side,.055,.15,small?.23:.33,0xffeed1),r=block(v,rear,y-.03,offset*side,.055,.13,small?.20:.28,0xbf3022);f.material=new T.MeshBasicMaterial({color:0xfff2c8,toneMapped:false,transparent:true,opacity:0});r.material=new T.MeshBasicMaterial({color:0xff3b29,toneMapped:false,transparent:true,opacity:0});faces.push(f,r)}
  const beam=pool(v,front+(small?2.2:3.1),0,small?5.5:7.4,small?2.2:3.1,0xffe7b3,.10);vehicleLamps.push({faces,beam})
 }
 // Procedural, locally generated materials add surface detail without image dependencies.
 function texture(kind){
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let seed=19;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const base=kind==='asphalt'?[67,73,78]:kind==='concrete'?[145,151,153]:[191,201,205],im=x.createImageData(256,256)
  for(let i=0;i<im.data.length;i+=4){const grain=(rand()-.5)*(kind==='asphalt'?28:16),px=(i/4)%256,rib=kind==='metal'?9*Math.sin(px*Math.PI/8):0;for(let j=0;j<3;j++)im.data[i+j]=base[j]+grain+rib;im.data[i+3]=255}x.putImageData(im,0,0)
  if(kind==='concrete'){x.strokeStyle='#6d747655';x.lineWidth=1.5;x.beginPath();x.moveTo(0,1);x.lineTo(256,1);x.moveTo(1,0);x.lineTo(1,256);x.stroke()}
  if(kind==='asphalt'){for(let i=0;i<18;i++){x.fillStyle='rgba(35,39,41,.12)';x.fillRect(rand()*256,rand()*256,rand()*20+2,1)}}
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return tex
 }
 const asphalt=texture('asphalt'),concrete=texture('concrete'),metal=texture('metal');
 function finish(mesh,tex,sx,sy,color=0xffffff,metalness=0){const map=tex.clone();map.repeat.set(sx,sy);map.needsUpdate=true;mesh.material=new T.MeshStandardMaterial({color,map,roughness:metalness?.55:.91,metalness});return mesh}
 block(scene,0,-.26,0,180,.4,150,0x718372)
 finish(block(scene,0,-.1,0,55,.2,37,0xffffff),concrete,12,8)
 for(const z of [-5,11]){
  finish(block(scene,0,.01,z,55,.02,5,0xffffff),asphalt,12,2)
  for(let x=-26;x<27;x+=3)block(scene,x,.03,z,1.7,.02,.09,0xe7e6d8)
  for(const side of [-1,1])block(scene,0,.03,z+side*2.4,55,.02,.11,gold)
 }
 // Perimeter fencing, independent pedestrian routes and staging zones.
 for(const z of [-18,19]){for(let x=-28;x<=28;x+=4)if(z<0||x<-26||(x>-19&&x<22))block(scene,x,.85,z,.12,1.7,.12,0x627581);for(const h of [.5,1.1,1.6]){if(z<0)block(scene,0,h,z,56,.04,.04,0x7b8c93);else{block(scene,-27,h,z,2,.04,.04,0x7b8c93);block(scene,1.5,h,z,41,.04,.04,0x7b8c93)}}}
 for(const x of [-28,28]){for(let z=-18;z<20;z+=4)if(x<0||z<7.5||z>9.5)block(scene,x,.85,z,.12,1.7,.12,0x627581);for(const h of [.5,1.1,1.6]){if(x<0)block(scene,x,h,.5,.04,.04,37,0x7b8c93);else{block(scene,x,h,-5.25,.04,.04,25.5,0x7b8c93);block(scene,x,h,14.25,.04,.04,9.5,0x7b8c93)}}}
 for(const z of [7.5,9.5])block(scene,28,.85,z,.14,1.7,.14,0x627581)
 finish(block(scene,29,.035,8.5,3.4,.05,1.3,0xffffff),concrete,1,1);for(let x=26.8;x<30.7;x+=.45)block(scene,x,.07,8.5,.23,.02,1.0,0xe9eee4)

 // Outside access road, security barrier and an understated industrial landscape.
 finish(block(scene,0,-.06,24,108,.1,6,0xffffff),asphalt,20,2);finish(block(scene,-23,-.035,17.0,6,.12,12,0xffffff),asphalt,1,3);finish(block(scene,24.5,-.035,17.0,5,.12,12,0xffffff),asphalt,1,3);for(let x=-52;x<53;x+=4)block(scene,x,.01,24,2.4,.025,.12,0xe1e2d5);block(scene,-26.1,.55,20.1,.35,1.1,.35,0x223f4a);const gateArm=group(-26.1,1.04,20.1);block(gateArm,2.8,0,0,5.6,.14,.17,0xf1f1e9);for(let j=0;j<7;j++)block(gateArm,.2+j*.85,.01,.10,.30,.15,.055,0xd27a24);
 const exitArm=group(21.9,1.04,20.1);block(scene,21.9,.55,20.1,.35,1.1,.35,0x223f4a);block(exitArm,2.7,0,0,5.4,.14,.17,0xf1f1e9);for(let j=0;j<5;j++)block(exitArm,.2+j*.85,.01,.1,.3,.15,.055,0xd27a24)
 // Full-scale parking stalls and vehicle models, outside vehicle routes and fenced plant.
 function passenger(x,z,color,heading=0,pickup=false){
  const g=group(x,0,z);g.rotation.y=heading;const glass=0x263e4b,trim=0x9baeb2,tire=0x202a30
  block(g,0,.42,0,3.9,.5,1.62,color);block(g,.88,.74,0,1.65,.24,1.55,color);block(g,-1.27,.72,0,1.0,.23,1.56,color)
  block(g,pickup?.35:-.12,.93,0,pickup?1.48:2.03,.70,1.43,glass);block(g,pickup?.35:-.18,1.31,0,pickup?1.23:1.78,.16,1.42,color)
  for(const xx of [pickup?-.12:-.88,pickup?.85:.72])block(g,xx,1.01,.01,.065,.62,1.45,color)
  if(pickup){block(g,-1.28,.86,0,1.3,.18,1.34,0x46545c);for(const zz of [-.68,.68])block(g,-1.3,1.02,zz,1.29,.15,.07,color)}
  for(const xx of [-1.22,1.22])for(const zz of [-.81,.81]){const wh=block(g,xx,.35,zz,.64,.25,.64,tire,true);wh.rotation.x=Math.PI/2;const hub=block(g,xx,.35,zz*1.14,.30,.035,.30,trim,true);hub.rotation.x=Math.PI/2}
  for(const zz of [-.56,.56]){block(g,1.98,.58,zz,.055,.19,.39,0xffeee0);block(g,-1.98,.59,zz,.055,.18,.32,0xca372b);block(g,.67,1.0,zz*1.55,.23,.12,.12,color)}
  block(g,1.96,.31,0,.07,.09,1.42,0x63777c);block(g,-1.96,.31,0,.07,.09,1.42,0x63777c);return g
 }
 function groundText(x,z,title,w,d){const c=document.createElement('canvas');c.width=512;c.height=128;const cx=c.getContext('2d');cx.fillStyle='#e9efe6';cx.font='bold 59px Arial';cx.textAlign='center';cx.fillText(title,256,79,500);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.06,z);scene.add(m);groundLabels.push(m)}
 groundText(-23,20.7,'ENTRY',4,1.0);groundText(24.5,20.7,'EXIT',4,1.0);for(const x of [-38,0,38]){groundText(x,RoadLanes.east,'→',3,1.0);groundText(x,RoadLanes.west,'←',3,1.0)}
 const vehicleColors=[0xb7c2c5,0x31556a,0x9b3d39,0x526a5c,0x252e35,0xe3e7e5,0x466a9f,0x847458]
 const parkingCars=[]
 function parking(cx,cz,w,d,title,rows){
  finish(block(scene,cx,.001,cz,w,.07,d,0xffffff),asphalt,3,4);groundText(cx,cz+d/2-.65,title,w-1,1.1)
  for(const row of rows){const [x,heading,count,startZ]=row;for(let i=0;i<count;i++){const z=startZ+i*2.85;block(scene,x,.06,z-1.38,4.6,.025,.075,0xe6e8dc);if((i+Math.floor(cx))%4!==0){const car=passenger(x,z,vehicleColors[(i+Math.abs(Math.round(x)))%vehicleColors.length],heading,i%5===0);parkingCars.push(car)}block(scene,x+(heading?2:-2),.10,z,.12,.11,1.65,0xd0b65d)}}
 }
 parking(36,10,14,20,'EMPLOYEE PARKING',[[31.8,0,6,2.0],[40.2,Math.PI,6,2.0]])
 parking(-35.5,15,11,10,'VISITOR PARKING',[[-38.4,0,3,12.3]]);host.dataset.parkedCars=String(parkingCars.length)
 finish(block(scene,36,-.025,21.5,4.6,.12,4,0xffffff),asphalt,1,2);finish(block(scene,-33,-.025,21.0,4.6,.12,5.0,0xffffff),asphalt,1,2)
 // Public traffic is illustrative; the scheduled steel carriers still use the shared shift.
 const roadCars=[passenger(-28,RoadLanes.east,0x41698c),passenger(20,RoadLanes.west,0x92403b,Math.PI),passenger(8,RoadLanes.east,0xc7c8c2,0,true)]
 let roadState=[{x:-28,direction:1},{x:20,direction:-1},{x:8,direction:1}]
 const gateCar=passenger(54,RoadLanes.west,0xd8d9d5,Math.PI,true);let gateProgress=0,gateTrafficTick=performance.now()
 function placeVehicle(g,pose){g.position.x=pose.position[0];g.position.z=pose.position[1];g.rotation.y=pose.heading}
 // The model's front points along local +X. All routes supply their own tangent,
 // including stopped trucks and first frames after a shift seeks or wraps.

 for(let i=0;i<8;i++){const x=-41+i*11,z=-29+(i%3)*1.7,w=6+(i%3)*2,h=3+(i%4)*1.7;block(scene,x,h/2,z,w,h,6,0x7f9194);block(scene,x,h+.13,z,w+.2,.23,6.2,0x5d7379)}
 const treeTrunk=new T.CylinderGeometry(.13,.22,1.9,7),treeTop=new T.ConeGeometry(1.05,3.0,8),treeMat=new T.MeshStandardMaterial({color:0x4b6856,roughness:1}),trunkMat=new T.MeshStandardMaterial({color:0x756555,roughness:1});for(const [x,z] of [[-35,-23],[-35,-12],[-35,2],[-35,16],[44,-23],[44,-11],[45,1],[45,15],[9,-24],[14,-24],[19,-24]]){const tr=new T.Mesh(treeTrunk,trunkMat),top=new T.Mesh(treeTop,treeMat);tr.position.set(x,.95,z);top.position.set(x,2.55,z);tr.castShadow=top.castShadow=hardware;scene.add(tr,top)}
 function hall(x,z,w,d,h,title,color,department){
  const g=group(x,0,z);g.userData.department=department;g.userData.title=title;g.userData.labelHeight=h+1.4;halls.push(g)
  finish(block(g,0,h/2,0,w,h,d,0xffffff),metal,Math.max(3,Math.round(w/2)),2,0xf0f5f5,.22)
  const roof=block(g,0,h,0,w+.5,.3,d+.5,color);roof.material=new T.MeshStandardMaterial({color,metalness:.35,roughness:.64});for(const xx of [-w/4,w/4]){block(g,xx,h+.34,-d*.12,1.15,.4,1.5,0x647782);block(g,xx,h+.57,-d*.12,1.32,.09,1.7,0x324954);for(let j=-2;j<=2;j++)block(g,xx+j*.2,h+.63,-d*.12,.05,.035,1.5,0x91a0a6)}
  block(g,0,h-.05,d/2+.28,w+.55,.16,.22,0x6f818a);for(const xx of [-w/2+.25,w/2-.25])block(g,xx,h*.48,d/2+.29,.12,h*.93,.12,0x6b8088)
  for(let i=-w/2;i<w/2;i+=1.4)block(g,i,h+.18,0,.08,.09,d+.4,trim)
  for(let i=-w/2+1;i<w/2-.45;i+=1.8){block(g,i,h*.65,d/2,1.55,.74,.09,0x45626b);block(g,i,h*.65,d/2+.06,1.39,.58,.035,0x183743).material=windowMaterial;block(g,i,h*.65,d/2+.08,.045,.60,.025,0x83979e)}
  block(g,0,.4,d/2,w,.8,.1,color)
  block(g,0,1.15,d/2+.1,2.9,2.3,.2,0x3f5157);for(let j=1;j<=9;j++)block(g,0,j*.23,d/2+.22,2.83,.035,.03,0x859397);block(g,0,2.32,d/2+.2,3.12,.15,.16,ink);block(g,-1.48,1.15,d/2+.23,.11,2.3,.16,ink);block(g,1.48,1.15,d/2+.23,.11,2.3,.16,ink)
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
 hall(-17.8,16.3,4.8,3.5,3.7,'GATE',ink,8)
 // Flush wall service details and structural weather protection are batched
 // by geometry/material. This adds physical detail without one draw per rib.
 const detailBatches=new Map(),detailPart=new T.Object3D()
 function detail(x,y,z,w,h,d,color,cyl=false,rotation=null){
  const geo=cyl?round:cube,key=geo.id+'-'+color
  if(!detailBatches.has(key))detailBatches.set(key,{geo,color,matrices:[]})
  detailPart.position.set(x,y,z);detailPart.scale.set(w,h,d);detailPart.rotation.set(...(rotation||[0,0,0]));detailPart.updateMatrix();detailBatches.get(key).matrices.push(detailPart.matrix.clone())
 }
 for(const g of halls){
  // Exterior downpipes and elbows near the wall, flashing and wall ventilation.
  const x=g.position.x,z=g.position.z,w=g.children[0].scale.x,d=g.children[0].scale.z,h=g.children[0].scale.y
  for(const side of [-1,1]){
   const q=x+side*(w/2-.36),front=z+d/2+.38
   detail(q,h*.52,front,.10,h*.92,.10,0x52636d,true)
   detail(q,.15,front+.10,.10,.25,.10,0x52636d,true,[Math.PI/2,0,0])
   for(const y of [1.2,2.6,h-.7])if(y<h)detail(q,y,front-.015,.15,.08,.15,0x93a1a4)
  }
  if(w>=8){
   for(const side of [-1,1]){
    const q=x+side*(w/2-1.3),front=z+d/2+.12
    detail(q,2.3,front,.90,.62,.12,0x344d57);for(let i=0;i<5;i++)detail(q,2.07+i*.105,front+.09,.81,.035,.055,0x8a9fa7)
   }
   detail(x,h+.4,z-d*.28,w*.47,.15,.13,0x596d79)
  }
 }
 // Receiving and shipment inspection stands are outside the carrier/crane
 // envelope and do not obstruct the marked walkway or vehicle lanes.
 for(const [x,z] of [[-22.2,4.0],[14.7,4.25]]){
  detail(x,.74,z,1.15,.10,.47,0x51636d);for(const dx of [-.47,.47])for(const dz of [-.16,.16])detail(x+dx,.39,z+dz,.07,.68,.07,0x334854)
  detail(x,.84,z,.89,.10,.34,0x9daca9);detail(x-.27,.95,z,.28,.12,.24,0x263944)
  for(const dx of [-.73,.73]){detail(x+dx,.54,z-.3,.13,1.08,.13,gold,true);detail(x+dx,.12,z-.3,.17,.07,.17,ink)}
 }
 // A recessed shipping checker booth with glazing and a marked standing pad.
 const dispatchOffice=group(26.5,0,4.6);block(dispatchOffice,0,1.15,0,1.8,2.3,1.75,0xb4c0c5);block(dispatchOffice,0,2.36,0,2.12,.16,2.02,ink);block(dispatchOffice,0,1.50,-.89,1.46,.85,.06,ink);block(dispatchOffice,0,1.50,-.94,1.31,.70,.04,ink).material=windowMaterial;block(dispatchOffice,0,.87,.90,.76,1.72,.08,ink);block(dispatchOffice,-.21,.95,.95,.08,.045,.04,gold)
 detail(26.5,.04,5.85,2.5,.035,.11,gold)
 // Raised utility pipe manifold with valves and rail supports, kept entirely
 // in the utility service strip behind the clear road lane.
 for(const x of [16.1,18.8,21.8,24.4]){detail(x,1.23,-8.4,.13,2.45,.13,ink);detail(x,2.4,-8.4,.50,.11,.44,ink)}
 for(const z of [-8.65,-8.14]){
  detail(20.25,2.55,z,.13,8.6,.13,0x567b90,true,[0,0,Math.PI/2])
  for(const x of [17.1,20.0,23.1]){detail(x,2.55,z,.19,.12,.19,0x8196a0,true,[0,0,Math.PI/2]);detail(x,2.77,z,.07,.36,.07,0x344854,true);detail(x,2.99,z,.29,.055,.29,0xd75a2a,true)}
 }
 // Coil saddles and steel rack supports show how stock is restrained.
 for(let i=0;i<8;i++){const x=-24+i*.95;detail(x,.075,-6.5,.86,.13,.95,0x455761);for(const side of [-1,1])detail(x+side*.29,.18,-6.5,.17,.24,.85,0x84684c,false,[0,0,side*.45])}
 for(let i=0;i<7;i++){const z=14+i*.65;detail(15,.10,z,11.5,.18,.10,0x626f74)}
 for(const {geo,color,matrices} of detailBatches.values()){const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color,roughness:.7}),matrices.length);matrices.forEach((q,i)=>m.setMatrixAt(i,q));m.castShadow=hardware;m.receiveShadow=hardware;scene.add(m)}
 host.dataset.facilityDetails=String([...detailBatches.values()].reduce((n,x)=>n+x.matrices.length,0))
 // Dedicated pedestrian walkway and striped crosswalks across vehicle lanes.
 for(let x=-24;x<26;x+=2)block(scene,x,.035,8.5,1.6,.02,.16,0xe9eeeb)
 for(const [a,b] of [[-23,-18],[-16,-2],[0,4],[6,13],[15,24]]){for(let x=a;x<=b;x+=1.8)block(scene,x,.47,5.9,.075,.94,.075,gold);block(scene,(a+b)/2,.9,5.9,b-a,.075,.075,gold);block(scene,(a+b)/2,.43,5.9,b-a,.065,.065,gold)}
 for(const x of [-17,4,15])for(let z=9;z<13;z+=.55)block(scene,x,.04,z,.9,.02,.24,0xe9eeeb)
 const musterGroup=group(2.5,0,16);block(musterGroup,0,.04,0,4.3,.025,3.5,0x1b9674);for(let i=-1;i<=1;i++)block(musterGroup,i*1.3,.06,0,.6,.02,2.5,0xe9fff0);const musterSign=block(musterGroup,0,1.3,-1.8,2.9,.55,.12,0x185c4d);const mc=document.createElement('canvas');mc.width=256;mc.height=64;const mx=mc.getContext('2d');mx.fillStyle='#185c4d';mx.fillRect(0,0,256,64);mx.fillStyle='white';mx.font='bold 30px Arial';mx.textAlign='center';mx.fillText('MUSTER',128,42);const mt=new T.CanvasTexture(mc);const ms=new T.Mesh(new T.PlaneGeometry(2.8,.5),new T.MeshBasicMaterial({map:mt}));ms.position.set(0,1.3,-1.72);musterGroup.add(ms);
 for(const [x,z] of [[-25,8],[-12,8],[6,8],[16,8],[24,8]]){block(scene,x,.38,z,.14,.72,.14,gold);block(scene,x,.06,z,.48,.09,.48,ink)}
 const coilTextureCanvas=document.createElement('canvas');coilTextureCanvas.width=coilTextureCanvas.height=128;const coilContext=coilTextureCanvas.getContext('2d');coilContext.fillStyle='#a3b0b5';coilContext.fillRect(0,0,128,128);for(let r=24;r<64;r+=2){coilContext.beginPath();coilContext.strokeStyle=r%4===0?'#778d97':'#b7c3c6';coilContext.lineWidth=.6;coilContext.arc(64,64,r,0,Math.PI*2);coilContext.stroke()}const coilTex=new T.CanvasTexture(coilTextureCanvas);coilTex.colorSpace=T.SRGBColorSpace;
 const coilExterior=new T.MeshStandardMaterial({color:0x899ca5,metalness:.55,roughness:.38,side:T.DoubleSide}),coilBore=new T.MeshStandardMaterial({color:0x435961,metalness:.45,roughness:.52,side:T.DoubleSide}),coilFace=new T.MeshStandardMaterial({color:0xc8d3d6,map:coilTex,metalness:.42,roughness:.48,side:T.DoubleSide});const coilShell=new T.CylinderGeometry(1,1,1,24,1,true),coilInner=new T.CylinderGeometry(.36,.36,1,20,1,true),coilRing=new T.RingGeometry(.36,1,24)
 function steelCoil(parent,x,y,z,radius,width){const g=new T.Group();g.position.set(x,y,z);g.rotation.x=Math.PI/2;parent.add(g);const add=(geometry,mat)=>{const m=new T.Mesh(geometry,mat);m.castShadow=hardware;m.receiveShadow=hardware;g.add(m);return m};for(const [geo,mat] of [[coilShell,coilExterior],[coilInner,coilBore]])add(geo,mat).scale.set(radius,width,radius);for(const side of [-1,1]){const face=add(coilRing,coilFace);face.scale.set(radius,radius,1);face.rotation.x=Math.PI/2*side;face.position.y=side*width/2}return g}

 const coils=[];for(let j=0;j<2;j++)for(let i=0;i<8;i++)coils.push(steelCoil(scene,-24+i*.95,.45+j*.88,-6.5,.44,.68))
 const shadow=(g,w,d)=>block(g,0,.055,0,w,.013,d,0x354353)
 const lift=group(0,0,6.5)
 shadow(lift,2.3,1.25)
 liftParts((x,y,z,w,h,d,color,kind)=>{
  const wheel=kind==='wheel'||kind==='hub'
  const m=block(lift,x,y,z,w,wheel?d:h,wheel?h:d,color,wheel)
  if(wheel)m.rotation.x=Math.PI/2
 })
 const load=steelCoil(lift,1.65,.58,0,.38,.74)
 const forkPipes=[];for(let i=0;i<3;i++){const p=block(lift,1.6,.55+i*.2,0,.24,2.1,.24,trim,true);p.rotation.x=Math.PI/2;forkPipes.push(p)}
 const truck=group(0,0,11)
 shadow(truck,10,2.3)
 block(truck,0,.75,0,10,.42,2.2,ink)
 block(truck,3.9,1.8,0,2,2.2,2.35,0xe26d22)
 block(truck,4,2.14,0,2,.85,2.4,ink);block(truck,4.96,2.21,0,.06,.76,2.13,0x263f4d);block(truck,4.99,1.02,0,.08,.43,1.72,0xb6c0c3);for(let j=0;j<5;j++)block(truck,5.035,.87+j*.07,0,.03,.025,1.63,0x4d5e62);for(const z of [-.87,.87]){block(truck,5.06,1.47,z,.11,.18,.35,0xfff1c3);block(truck,4.33,2.06,z*1.38,.60,.55,.045,0x28404e);block(truck,4.8,2.21,z*1.53,.17,.34,.17,0x5f6d72)}block(truck,5.13,.72,0,.22,.22,2.4,0x4f5e63)
 for(const x of [-4,-3,2,4])for(const z of [-1,1]){block(truck,x,.52,z,1,.36,1,0x172334,true).rotation.x=Math.PI/2;block(truck,x,.52,z*1.18,.46,.08,.46,0xa7b2b7,true).rotation.x=Math.PI/2}for(const z of [-1,1]){block(truck,-4.97,.82,z,.08,.13,.24,0xc85745);block(truck,-1.15,.46,z,.11,.08,.10,gold)}
 const bundle=[]
 for(let i=0;i<5;i++)bundle.push(block(truck,-1,1.18,i*.4-.8,.4,7,.4,trim,true))
 bundle.forEach(p=>p.rotation.z=Math.PI/2)
 const inboundTruck=truck.clone(true);scene.add(inboundTruck);inboundTruck.children.forEach((p,i)=>{if(i>=inboundTruck.children.length-bundle.length)p.visible=false});const inboundCoils=[];for(let i=0;i<4;i++){const c=steelCoil(inboundTruck,-3+i*1.2,1.3,0,.55,.98);inboundCoils.push(c)}
 // Utility skids, cooling vessels and pipe racks outside the utilities building.
 for(const x of [17,20,23]){const tank=block(scene,x,1.5,-6.9,1.65,3,1.65,0x84959c,true);tank.material=new T.MeshStandardMaterial({color:0x9aa9ae,metalness:.55,roughness:.45});block(scene,x,3.08,-6.9,1.72,.16,1.72,0x647780,true);block(scene,x,3.38,-6.9,.15,.65,.15,gold,true);for(const dx of [-.9,.9])block(scene,x+dx,.13,-6.9,.35,.25,1.85,ink)}
 block(scene,20,3.45,-6.9,6.4,.25,.25,0x507c94);for(const x of [17,23])block(scene,x,2.8,-6.9,.25,1.5,.25,0x507c94);for(let i=-1;i<=1;i++){block(scene,25+i*.8,.8,-6.8,.66,1.6,1.15,0x526e6e);for(let j=0;j<5;j++)block(scene,25+i*.8,.22+j*.27,-6.17,.7,.055,.035,0x283d44)}
 for(const x of [8,21]){block(scene,x,2.65,14,.16,5.3,.16,gold);block(scene,x,2.65,17.5,.16,5.3,.16,gold)}block(scene,14.5,5.3,14,13.2,.35,.3,gold);block(scene,14.5,5.3,17.5,13.2,.35,.3,gold);for(let i=0;i<8;i++)block(scene,8+i*1.9,5.1,15.75,.13,.18,3.6,ink);
 // Banded loading area, wheel stops, and a visible storage rack.
 for(const z of [13.3,18.2])block(scene,14.5,.045,z,15,.02,.1,gold);for(let i=0;i<5;i++){block(scene,7+i*3.5,.06,13.6,.6,.11,.18,0x63747c)}
 const pipes=[]
 for(let j=0;j<4;j++)for(let i=0;i<7;i++){
  const p=new T.Mesh(new T.CylinderGeometry(.31,.31,11,22,1,true),new T.MeshStandardMaterial({color:trim,side:T.DoubleSide}))
  p.rotation.z=Math.PI/2;p.position.set(15,.33+j*.64,14+i*.65);scene.add(p);pipes.push(p)
 }
 for(const x of [-25,-16]){block(scene,x,3,1,.45,6,.45,gold);block(scene,x,3,-2,.45,6,.45,gold);block(scene,x,5.95,-.5,.4,.32,3.4,gold)}
 block(scene,-20.5,.12,1,10.4,.2,.22,ink);block(scene,-20.5,.12,-2,10.4,.2,.22,ink)
 block(scene,-20.5,6,1,10,.6,.7,gold)
 const trolley=group(-21,5.72,1);block(trolley,0,.15,0,.86,.38,.73,ink);block(trolley,0,.4,0,.56,.18,.52,gold);for(const dx of [-.31,.31])block(trolley,dx,.09,.25,.26,.15,.26,trim,true).rotation.x=Math.PI/2
 const hook=group(-21,5.8,1)
 const cable=block(hook,0,-1.4,0,.04,2.8,.04,ink);block(hook,0,-2.65,0,.40,.35,.30,gold);const hookCurve=new T.Mesh(new T.TorusGeometry(.14,.043,7,16,Math.PI*1.45),new T.MeshStandardMaterial({color:ink,metalness:.48}));hookCurve.position.set(0,-2.84,0);hook.add(hookCurve)
 const craneCoil=steelCoil(hook,0,-3,0,1,.85)
 // Yard luminaires are off in full daylight; warm pools reveal the working
 // zones at night without making the entire sky or site unnaturally bright.
 function lightPole(x,z,real=false){
  block(scene,x,2.7,z,.09,5.4,.09,ink);block(scene,x,5.4,z,.17,.12,.95,ink)
  const lamp=block(scene,x,5.32,z+.34,.50,.075,.65,trim);lamp.material=new T.MeshBasicMaterial({color:0xdadfe0,toneMapped:false});lampFaces.push(lamp)
  lightPools.push(pool(scene,x,z+.5,real?11:8,real?9:7,0xffd39c))
  if(real&&(hardware||x===-9||x===18)){const light=new T.PointLight(0xffddb5,0,15,1.65);light.position.set(x,5.1,z+.34);scene.add(light);yardLights.push(light)}
 }
 for(const x of [-22,-9,5,18])lightPole(x,8,x===-9||x===18)
 for(const [x,z] of [[-22,18],[22,18],[35,5],[35,17],[-36,14],[-20,-5],[14,15]])lightPole(x,z,x===22||x===-22&&z===18)
 for(const v of [...roadCars,gateCar])vehicleLighting(v,2.035,-2.035,.56,.58,true)
 vehicleLighting(truck,5.14,-5.03,.87,1.47);vehicleLighting(inboundTruck,5.14,-5.03,.87,1.47)

 // Six recognizable yard roles, with human proportions, articulated limbs and role-appropriate PPE.
 const humanSphere=new T.SphereGeometry(1,12,8),humanLimb=new T.CapsuleGeometry(1,1,3,8)
 function humanPart(parent,geometry,x,y,z,w,h,d,color){if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.78}));const mesh=new T.Mesh(geometry,mats.get(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=hardware;mesh.receiveShadow=hardware;parent.add(mesh);return mesh}
 const workers=[0xe7a924,0xe96d26,0xc9d53e,0xb4d826,0x6d9aae,0xe9a422].map((color,i)=>{
  const g=group(0,0,0),skin=[0x835239,0xae7954,0xd2a581,0x6d482f,0xb78059,0x9b6547][i],uniform=0x2a4154,boot=0x20252a,reflect=0xd7eddb,hat=[0xf5c329,0xe6e9e6,0xe8ece9,0xecf0ec,0xf1bc30,0xe5a72b][i]
  shadow(g,.64,.46);g.scale.setScalar([1.0,1.06,.97,1.02,1,.94][i]);
  const torso=new T.Group();g.add(torso);humanPart(torso,humanSphere,0,1.04,0,.20,.24,.135,uniform);humanPart(torso,humanSphere,0,1.27,0,.238,.30,.145,color);humanPart(torso,humanSphere,0,1.02,0,.225,.09,.14,color);
  for(const side of [-1,1]){block(torso,side*.105,1.25,.145,.035,.37,.025,reflect);block(torso,side*.105,1.25,-.145,.035,.36,.025,reflect);block(torso,side*.095,1.15,.157,.085,.095,.022,uniform)}block(torso,0,1.05,.15,.40,.052,.026,reflect);block(torso,0,1.05,-.15,.40,.052,.026,reflect);
  humanPart(g,humanLimb,0,1.49,0,.072,.065,.074,skin);humanPart(g,humanSphere,0,1.63,.015,.112,.143,.106,skin);humanPart(g,humanSphere,0,1.61,.113,.029,.038,.035,skin);block(g,0,1.574,.115,.080,.015,.018,0x533729);
  for(const side of [-1,1]){humanPart(g,humanSphere,side*.103,1.63,.006,.022,.046,.030,skin);block(g,side*.048,1.656,.116,.077,.032,.022,0x333b3f);humanPart(g,humanSphere,side*.115,1.65,0,.038,.065,.055,0x283541)}block(g,0,1.655,.129,.027,.019,.018,0x333b3f);
  humanPart(g,humanSphere,0,1.755,.004,.147,.096,.147,hat);cylHat(g,hat);block(g,0,1.793,.01,.038,.024,.22,hat);
  const legs=[],arms=[];
  for(const side of [-1,1]){const leg=new T.Group();leg.position.set(side*.104,.87,0);g.add(leg);humanPart(leg,humanLimb,0,-.22,0,.093,.15,.095,uniform);humanPart(leg,humanLimb,0,-.56,.004,.078,.14,.085,uniform);block(leg,0,-.65,0,.147,.053,.16,reflect);humanPart(leg,humanSphere,0,-.79,.045,.104,.070,.157,boot);block(leg,0,-.845,.045,.19,.035,.27,0x11191f);legs.push(leg);
   const arm=new T.Group();arm.position.set(side*.23,1.38,.005);g.add(arm);arm.rotation.z=side*.115;humanPart(arm,humanLimb,0,-.15,0,.067,.105,.067,uniform);humanPart(arm,humanLimb,0,-.38,.035,.056,.10,.059,uniform);block(arm,0,-.26,0,.106,.052,.105,reflect);humanPart(arm,humanSphere,0,-.51,.055,.052,.075,.055,0x555f61);arms.push(arm)}
  if(i===1){block(g,.37,.88,.115,.28,.24,.21,0xc54a28);block(g,.37,1.017,.115,.16,.055,.065,boot)}
  if(i===2){const clip=block(g,.31,1.12,.20,.22,.29,.035,0xe4e5d2);clip.rotation.x=.35;block(g,.31,1.12,.223,.15,.18,.016,0x526976)}
  if(i===4){block(g,-.16,1.30,.13,.055,.14,.045,0x182731);block(g,-.16,1.39,.13,.012,.13,.012,0x364651)}
  const tablet=new T.Group();tablet.position.set(0,-.5,.115);arms[0].add(tablet);block(tablet,0,0,0,.18,.23,.035,0x172e3a);block(tablet,0,0,.021,.144,.181,.01,0x71b1bd);for(let j=0;j<3;j++)block(tablet,0,-.04+j*.046,.027,.105,.011,.005,0xdbe9e7);tablet.visible=false;
  const radio=new T.Group();radio.position.set(0,-.51,.085);arms[1].add(radio);block(radio,0,0,0,.07,.13,.045,boot);block(radio,0,.109,-.005,.014,.12,.016,boot);radio.visible=false;
  return {g,legs,arms,tablet,radio}
 })
 function cylHat(g,color){const m=block(g,0,1.70,.005,.338,.04,.31,color,true);return m}
 const beacon=block(scene,-3,5.55,1,.45,.7,.45,gold,true)
 beacon.material=new T.MeshBasicMaterial()
 const rainGeometry=new T.BufferGeometry(),rainCount=220,rainPositions=new Float32Array(rainCount*6)
 rainGeometry.setAttribute('position',new T.BufferAttribute(rainPositions,3));const rain=new T.LineSegments(rainGeometry,new T.LineBasicMaterial({color:0x9fbbd0,transparent:true,opacity:.5}));scene.add(rain);rain.visible=false
 const snowGeometry=new T.BufferGeometry(),snowPositions=new Float32Array(rainCount*3);snowGeometry.setAttribute('position',new T.BufferAttribute(snowPositions,3));const snow=new T.Points(snowGeometry,new T.PointsMaterial({color:0xffffff,size:.13,transparent:true,opacity:.75}));snow.visible=false;scene.add(snow)
 // The yard borrows the legacy mill's user-activated audio context, or creates
 // its own user-activated context in the unified workspace. No autoplay.
 let audioMix=null,audioContext=null,audioEnabled=false,audioActive=true,viewportAudible=true,viewportVisible=true,ownsAudio=false
 const previousAudio=new Map()
 const audioButton=options.sound?null:document.createElement('button')
 if(audioButton){audioButton.type='button';audioButton.className='yardSoundButton';audioButton.textContent='🔇 Yard sound off';audioButton.setAttribute('aria-pressed','false');host.append(audioButton)
  audioButton.onclick=async e=>{e.stopPropagation();audioEnabled=!audioEnabled;audioButton.setAttribute('aria-pressed',String(audioEnabled));audioButton.textContent=audioEnabled?'🔊 Yard sound on':'🔇 Yard sound off'
   try{if(audioEnabled){if(!audioContext){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Web Audio unavailable');audioContext=new Audio();ownsAudio=true;audioMix=yardAudio(audioContext)}await audioContext.resume()}else{audioMix?.mute();await audioContext?.suspend()}if(lastDraw)api.draw(...lastDraw)}
   catch{audioEnabled=false;audioButton.setAttribute('aria-pressed','false');audioButton.textContent='Retry yard sound';audioMix?.mute()}
  }
 }
 function muteAudio(){audioMix?.mute();host.dataset.audioState='muted';host.dataset.audioLevel='0';host.dataset.audioVoice='quiet';previousAudio.clear()}
 function setAudioActive(active){audioActive=active;if(!active)muteAudio()}
 const visibilityAudio=()=>{if(document.hidden)muteAudio()}
 document.addEventListener('visibilitychange',visibilityAudio)
 // Keep the model/telemetry current offscreen, but do not submit expensive
 // WebGL frames to the GPU while the player is working in another panel.
 const audioObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  const wasVisible=viewportVisible
  viewportVisible=entries[0].isIntersecting
  viewportAudible=entries[0].intersectionRatio>.08
  if(!viewportAudible)muteAudio()
  if(viewportVisible&&!wasVisible&&!document.hidden&&lastDraw)api.draw(...lastDraw)
 },{threshold:[0,.08,1]}):null
 audioObserver?.observe(host)
 function audioVehicle(id,g,height,now){
  const p=[g.position.x,height,g.position.z],prev=previousAudio.get(id);previousAudio.set(id,{p,now})
  const dt=prev?Math.max(.04,(now-prev.now)/1000):1,dx=prev?p[0]-prev.p[0]:0,dz=prev?p[2]-prev.p[2]:0,dist=Math.hypot(dx,dz)
  const moving=dist>.025&&dist<15
  return {position:p,visible:g.visible,speed:moving?Math.min(1,dist/dt/5):0,moving,reversing:moving&&(dx*Math.cos(g.rotation.y)-dz*Math.sin(g.rotation.y))<-.03}
 }
 function updateAudio(now,active,shipping,service,activity){
  const offered=options.sound?.(),on=options.sound?offered?.enabled:audioEnabled,ctx=options.sound?offered?.context:audioContext
  if(!on||!ctx||!audioActive||!viewportAudible||document.hidden||options.audible?.()===false||!host.clientWidth||!host.clientHeight){muteAudio();return}
  if(!audioMix||audioContext!==ctx){audioMix?.dispose();audioContext=ctx;audioMix=yardAudio(ctx)}
  const world=cam.matrixWorld.elements,right=[world[0],world[1],world[2]],listener=[cam.position.x*.67+controls.target.x*.33,Math.max(2,cam.position.y*.60),cam.position.z*.67+controls.target.z*.33]
  const vehicles=[audioVehicle('outbound',truck,1.3,now),audioVehicle('inbound',inboundTruck,1.3,now)],fork=audioVehicle('forklift',lift,.8,now)
  if(activity?.paused){for(const v of [...vehicles,fork]){v.moving=false;v.speed=0;v.reversing=false}}
  const hookPosition=hook.getWorldPosition(new T.Vector3()),prev=previousAudio.get('crane'),cranePos=[hookPosition.x,hookPosition.y,hookPosition.z];previousAudio.set('crane',{p:cranePos,now})
  const craneMoving=!!prev&&Math.hypot(...cranePos.map((x,i)=>x-prev.p[i]))>.01&&!activity?.paused
  const roles=['handover','maintenance','quality','walkway','receiving','dispatch']
  const crew=workers.map(({g},i)=>({index:i,role:roles[i],position:[g.position.x,1.4,g.position.z],walking:activity?.workers?.[i]?.walking??(g.visible&&i!==1),visible:g.visible}))
  audioMix.update({enabled:true,listener,right,trucks:vehicles,cars:[...roadCars,gateCar].map((car,i)=>audioVehicle('car'+i,car,.7,now)),forklift:fork,crane:{position:cranePos,moving:craneMoving},active,service,receiving:!!activity?.receiving,shipping,millPosition:[-3,3,1],utilitiesPosition:[18,3,-12],workers:crew})
  host.dataset.audioState=ctx.state==='running'?'playing':ctx.state;host.dataset.audioLevel=String(audioMix.level());host.dataset.audioSources=JSON.stringify(audioMix.metrics);host.dataset.audioVoice=audioMix.speaking?'speaking':'quiet'
 }
 const spots=[[16,26,46,0,1,0],[-11,6,16,-20,2,1],[lift.position.x+1,3.35,9.4,lift.position.x+.3,1,6.5],[23,7,25,11,1,12],[1,10,1,-6,2,-11],[10,6,1,5,2,-9],[20,7,10,13,2,1],[29,10,0,18,3,-10],[-35,12,31,-25,1.5,18],[29,7,13,22,2,1],[16,3.8,10.5,13,1.1,5],null,[48,19,30,35,1,12]]
 let follow=false,orbitMode=false,spin=false,lastOrbitTime=0,walk=null,lastView=0
 const orbitLabels=document.createElement('div');orbitLabels.className='campusOrbitLabels';orbitLabels.hidden=true;host.append(orbitLabels)
 const spinButton=document.createElement('button');spinButton.className='campusSpinButton';spinButton.type='button';spinButton.textContent='↻ Auto rotate';spinButton.hidden=true;spinButton.setAttribute('aria-pressed','false');host.append(spinButton)
 spinButton.onclick=e=>{e.stopPropagation();spin=!spin;spinButton.textContent=spin?'Ⅱ Pause rotation':'↻ Auto rotate';spinButton.setAttribute('aria-pressed',String(spin));lastOrbitTime=performance.now()}
 const anchors=halls.map(g=>({id:g.userData.department,label:g.userData.title,position:new T.Vector3(g.position.x,g.userData.labelHeight,g.position.z)}))
 anchors.push({id:3,label:'DISPATCH',position:new T.Vector3(12,3,13)},{id:12,label:'EMPLOYEE PARKING',position:new T.Vector3(36,1.8,10)},{id:8,label:'VISITOR PARKING',position:new T.Vector3(-42,2.0,16)})
 const badges=anchors.map(a=>{const b=document.createElement('button');b.type='button';b.textContent=a.label.replace(/^01\s+/,'');b.className='campusOrbitBadge';if(onDepartment)b.onclick=e=>{e.stopPropagation();onDepartment(a.id)};else b.tabIndex=-1;orbitLabels.append(b);return b})
 // Live genealogy badges travel with the scheduled carrier, crane and mill.
 // They are projected shift-plan references until the actual shift is posted.
 const materialLabels=document.createElement('div');materialLabels.className='materialTraceLabels';host.append(materialLabels)
 const materialTags=['receiving','batch','dispatch'].map(kind=>{const el=document.createElement('span');el.className='materialTraceTag';el.dataset.materialKind=kind;el.hidden=true;materialLabels.append(el);return el})
 let traceInfo=null,traceReceivingOnCrane=false
 function refreshMaterialTags(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return
  const mark=traceInfo?.paused?'Plan · ':'',a=inboundTruck.position.clone(),b=truck.position.clone();a.y=3.6;b.y=3.6
  const receiptPos=traceReceivingOnCrane?hook.position.clone().add(new T.Vector3(0,.6,0)):a
  const entries=[
   {label:traceInfo?.receivingTag?mark+'Coil '+traceInfo.receivingTag:null,visible:traceReceivingOnCrane||inboundTruck.visible,pos:receiptPos},
   {label:traceInfo?.batchTag?mark+'Batch '+traceInfo.batchTag+' · '+traceInfo.parentCoil:null,visible:true,pos:new T.Vector3(-3,6.5,5)},
   {label:traceInfo?.dispatchTag?mark+traceInfo.dispatchTag:null,visible:truck.visible,pos:b}
  ]
  entries.forEach((entry,i)=>{const el=materialTags[i],p=entry.pos.project(cam),show=!!entry.label&&entry.visible&&p.z>=-1&&p.z<=1&&Math.abs(p.x)<.92&&Math.abs(p.y)<.88;el.hidden=!show;if(show){el.textContent=entry.label;el.style.left=(p.x*.5+.5)*w+'px';el.style.top=(-p.y*.5+.5)*h+'px'}})
 }
 function refreshLabels(){if(!orbitMode)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;anchors.forEach((a,i)=>{const p=a.position.clone().project(cam),b=badges[i];b.hidden=p.z< -1||p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1;b.style.left=(p.x*.5+.5)*w+'px';b.style.top=(-p.y*.5+.5)*h+'px'})}
 function view(i){
  const changed=i!==lastView
  walk?.stop(false);lastView=i;host.dataset.cameraView=String(i);follow=i===2;orbitMode=i===11;spin=false;spinButton.textContent='↻ Auto rotate';spinButton.setAttribute('aria-pressed','false');orbitLabels.hidden=spinButton.hidden=!orbitMode
  scene.fog.near=orbitMode?100:48;scene.fog.far=orbitMode?215:175;
  if(orbitMode){cam.fov=40;cam.position.set(35,56,64);controls.target.set(0,0,5)}
  else{const [x,y,z,a,b,c]=spots[i]||spots[0];cam.fov=i===2?68:42;cam.position.set(x,y,z);controls.target.set(a,b,c)}
  cam.updateProjectionMatrix();controls.update();refreshLabels()
  // An explicit camera selection can occur above the canvas, where the
  // visibility observer suppresses regular redraws. Render that selection once
  // so returning to the canvas shows the selected viewpoint immediately.
  if(changed&&host.clientWidth&&host.clientHeight&&!document.hidden)renderer.render(scene,cam)
 }
 if(onDepartment){const ray=new T.Raycaster();let down;renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});renderer.domElement.addEventListener('pointerup',e=>{if(walk?.active||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rect=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),cam);const hits=ray.intersectObjects(halls,true);if(hits.length){let o=hits[0].object;while(o&&!Object.hasOwn(o.userData,'department'))o=o.parent;if(o)onDepartment(o.userData.department)}})}
 view(0);controls.addEventListener('change',()=>{if(host.clientWidth&&host.clientHeight){if(viewportVisible&&!document.hidden)renderer.render(scene,cam);refreshLabels();refreshMaterialTags()}})
 let lastDraw=null,resizeFrame=0;const observer=new ResizeObserver(()=>{if(!lastDraw||resizeFrame)return;resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;if(lastDraw)api.draw(...lastDraw)})});observer.observe(host);
 const audioTimer=setInterval(()=>{if(!lastDraw||document.hidden||!audioActive||!viewportAudible||!host.clientWidth||options.audible?.()===false){muteAudio();return}const now=performance.now();if(now-lastOrbitTime>(hardware?90:440))api.draw(...lastDraw);updateAudio(now,lastDraw[2],lastDraw[4],lastDraw[6],lastDraw[7])},110)
 const api={view,setAudioActive,dispose(){walk?.dispose();clearInterval(audioTimer);document.removeEventListener('visibilitychange',visibilityAudio);audioObserver?.disconnect();audioMix?.dispose();if(ownsAudio)audioContext?.close().catch(()=>{});audioButton?.remove();lastDraw=null;observer.disconnect();cancelAnimationFrame(resizeFrame);disposeFullscreen();controls.dispose();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});renderer.dispose();renderer.domElement.remove();orbitLabels.remove();materialLabels.remove();spinButton.remove()},draw(t,h,active,stock,shipping,fault,service,activity=null){
  lastDraw=[t,h,active,stock,shipping,fault,service,activity];traceInfo=activity?.trace||null;traceReceivingOnCrane=!!activity?.crane?.loaded;const w=host.clientWidth,height=host.clientHeight
  if(!w||!height)return
  renderer.getSize(viewport);if(viewport.x!==w||viewport.y!==height)renderer.setSize(w,height,false)
  cam.aspect=w/height;cam.updateProjectionMatrix()
  const weather=activity?.weather||'Clear',lighting=shiftLighting(h,weather),{light,darkness,twilight,artificial}=lighting
  daySky.set(weather==='Snow'?0xd2e3f4:weather==='Rain'?0x98b5ca:weather==='Overcast'?0xc0d5e7:0x86c6f6)
  scene.background=background.copy(nightSky).lerp(daySky,light).lerp(sunsetSky,twilight*.32);scene.fog.color.copy(background)
  sun.intensity=lighting.sunIntensity;sun.color.copy(daySun).lerp(warmSun,twilight*.8);sun.position.set(lighting.sunX,lighting.sunY,lighting.sunZ)
  sky.intensity=lighting.skyIntensity;sky.color.set(0xa2b9df).lerp(new T.Color(weather==='Clear'?0xf1faff:0xc6deed),light);sky.groundColor.set(0x43536b).lerp(new T.Color(0x99917b),light)
  windowMaterial.emissiveIntensity=.65*artificial;windowMaterial.color.set(0x193d4b).lerp(new T.Color(0x867249),artificial*.65)
  lampFaces.forEach(m=>m.material.color.set(0xc4ced4).lerp(new T.Color(0xffe3b1),artificial))
  yardLights.forEach(l=>l.intensity=artificial*58);lightPools.forEach(m=>m.material.opacity=artificial*.33);groundLabels.forEach(m=>m.material.color.set(0xffffff).lerp(new T.Color(0x7192a8),darkness*.65))
  vehicleLamps.forEach(v=>{v.faces.forEach(m=>{m.material.opacity=artificial;m.visible=artificial>.01});v.beam.material.opacity=artificial*.36;v.beam.visible=artificial>.01})
  host.dataset.lighting=lightingLabel(lighting);host.dataset.daylight=light.toFixed(3)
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
  trolley.position.x=hook.position.x;const hoistTop=5.73,hoistBottom=hook.position.y-2.60,span=Math.max(.2,hoistTop-hoistBottom);cable.scale.y=span;cable.position.y=(hoistTop+hoistBottom)*.5-hook.position.y
  craneCoil.visible=activity?.crane?activity.crane.loaded:(!activity||activity.receiving)
  if(activity?.outbound){placeVehicle(truck,{position:activity.outbound,heading:activity.outboundHeading});placeVehicle(inboundTruck,{position:activity.inbound,heading:activity.inboundHeading});truck.visible=activity.shipping&&Math.abs(truck.position.x)<50;inboundTruck.visible=activity.receiving&&Math.abs(inboundTruck.position.x)<50;bundle.forEach(p=>p.visible=activity.dispatchLoaded);inboundCoils.forEach(p=>p.visible=activity.receiving&&!activity.crane.loaded)}
  else{const p=shipping?gatePose('dispatch',.5):gatePose('dispatch',(t/35)%1);placeVehicle(truck,p);truck.visible=(!activity||shipping||activity.receiving)&&Math.abs(truck.position.x)<50;inboundTruck.visible=false;bundle.forEach(p=>p.visible=shipping)}
  const trafficNow=performance.now(),trafficDelta=Math.min(.25,(trafficNow-gateTrafficTick)/1000);gateTrafficTick=trafficNow
  // Visitor traffic uses the visitor-lot loop instead of sharing the carrier's loading lane.
  const carriers=[truck,inboundTruck].filter(v=>v.visible)
  const gateVehicles=carriers.map(v=>({x:v.position.x,z:v.position.z,heading:v.rotation.y,visible:v.visible,authorized:true}))
  const entrySensor=gateSensor(gateVehicles,GateSensors.entry),exitSensor=gateSensor(gateVehicles,GateSensors.exit)
  const approachingVisitor=visitorPose(gateProgress).position
  const visitorBlocked=carriers.some(v=>Math.abs(v.position.z-approachingVisitor[1])<3&&Math.abs(v.position.x-approachingVisitor[0])<10)
  if(!visitorBlocked)gateProgress=(gateProgress+trafficDelta/32)%1
  placeVehicle(gateCar,visitorPose(gateProgress));gateCar.visible=Math.abs(gateCar.position.x)<50&&!carriers.some(v=>Math.hypot(v.position.x-gateCar.position.x,v.position.z-gateCar.position.z)<7)
  const blockers=[...carriers.map(v=>({x:v.position.x,z:v.position.z,clearance:8.5})),{x:gateCar.position.x,z:gateCar.position.z,clearance:6.2,visible:gateCar.visible}]
  roadState=roadFlow(roadState,blockers,trafficDelta)
  roadState.forEach((c,i)=>{placeVehicle(roadCars[i],{position:[c.x,c.z],heading:c.heading});roadCars[i].visible=c.visible})
  host.dataset.traffic=JSON.stringify([...roadCars,gateCar].map(v=>[v.position.x,v.position.z]));host.dataset.vehicleFlow=JSON.stringify([...roadCars,gateCar,...carriers].map(v=>({x:v.position.x,z:v.position.z,heading:v.rotation.y,visible:v.visible})))
  gateArm.rotation.z=gateArmAngle(gateArm.rotation.z,entrySensor);exitArm.rotation.z=gateArmAngle(exitArm.rotation.z,exitSensor);host.dataset.gates=JSON.stringify({entry:{...entrySensor,angle:gateArm.rotation.z},exit:{...exitSensor,angle:exitArm.rotation.z}})
  pipes.forEach((p,i)=>p.visible=i<Math.ceil(stock/24))
  const taskStates=[]
  workers.forEach(({g,legs,arms,tablet,radio},i)=>{
   const w=activity?.workers?.[i]
   if(w){const px=g.position.x,pz=g.position.z;g.position.set(w.position[0],0,w.position[1]);if(Math.hypot(px-g.position.x,pz-g.position.z)>.001)g.rotation.y=Math.atan2(g.position.x-px,g.position.z-pz);const task=yardTask(activity,i,((t*4/60)%12+12)%12),poseT=activity.paused?0:t;taskStates.push(task);legs.forEach((l,j)=>l.rotation.x=w.walking&&['walk','muster'].includes(task)?Math.sin(t*6+j*Math.PI)*.34:0);arms.forEach((l,j)=>{const pose=yardTaskPose(task,poseT,j);l.rotation.x=pose.arm;l.rotation.z=pose.spread;if(j===0)tablet.visible=pose.tablet;else radio.visible=pose.radio});g.visible=w.present!==false}
   else{tablet.visible=radio.visible=false;g.visible=i<4;g.position.set([-7+5*Math.sin(t*.4),service?-4:4,12+2*Math.sin(t*.7),-17+2*Math.sin(t*.55),-23,14][i],0,i===1&&!service?-7.2:4.9);legs.forEach((l,j)=>l.rotation.x=i===1?0:Math.sin(t*6+j*Math.PI)*.34);arms.forEach((l,j)=>l.rotation.x=i===1?.05:Math.sin(t*6+(1-j)*Math.PI)*.23)}
  })
  host.dataset.crewTasks=JSON.stringify(taskStates)
  musterSign.material.emissive?.set(activity?.muster?0x1d6241:0x000000)
  beacon.material.color.set(fault?(Math.floor(t*2)%2?0xff1f00:0x711608):active?0x00ff94:gold)
  const now=performance.now();if(orbitMode&&spin){const offset=cam.position.clone().sub(controls.target);offset.applyAxisAngle(new T.Vector3(0,1,0),Math.min(.2,(now-lastOrbitTime)/1000)*.35);cam.position.copy(controls.target).add(offset)}lastOrbitTime=now;if(!walk?.active)controls.update();if(viewportVisible&&!document.hidden)renderer.render(scene,cam);refreshLabels();refreshMaterialTags()
 }}
 if(options.walkNavigation)walk=createWalkController({host,canvas:renderer.domElement,camera:cam,orbit:controls,type:'yard',onStart:()=>{follow=orbitMode=spin=false;orbitLabels.hidden=spinButton.hidden=true;scene.fog.near=48;scene.fog.far=175},onChange:()=>{if(host.clientWidth&&host.clientHeight){renderer.render(scene,cam);refreshMaterialTags()}},onVisit:id=>options.onWalkVisit?.(id),onExit:()=>{view(lastView);if(lastDraw)api.draw(...lastDraw)}})
 return api
}
