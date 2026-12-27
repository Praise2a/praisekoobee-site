import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {meetingDepartments} from './management-meeting.js'
// Self-contained 3D management office connected to actual shift briefing data.
// Uses the site's existing Three.js rather than a separate asset or clock.
export function createMeetingRoom(host,onDepartment){
 if(new URLSearchParams(location.search).get('flat')==='1')throw Error('2D meeting cards requested')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,2,.1,70),renderer=new T.WebGLRenderer({antialias:true})
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2
 const canvas=renderer.domElement;canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none';canvas.setAttribute('aria-label','Interactive 3D management conference room. Select a department seat or dashboard tile.');host.append(canvas)
 const light=new T.HemisphereLight(0xf4ffff,0x7d8794,2.4),sun=new T.DirectionalLight(0xfff3d5,3.1);sun.position.set(5,7,4);scene.add(light,sun);scene.background=new T.Color(0x9eb8be)
 const geo=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,24),sphere=new T.SphereGeometry(1,24,16),materials=new Map()
 const mat=(color,roughness=.68,metalness=.02)=>{const key=[color,roughness,metalness].join(':');if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness,metalness}));return materials.get(key)}
 function block(parent,x,y,z,w,h,d,color,geometry=geo,roughness=.68,metalness=.02){const o=new T.Mesh(geometry,mat(color,roughness,metalness));o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
 function group(x,y,z,angle=0){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;scene.add(g);return g}
 const navy=0x1f3a4b,slate=0x3d5360,wood=0x77533d,metal=0x8f9cac,glazing=0x6ba0ad
 // Tile and concrete textures; bright but warm management-office lighting.
 const floor=block(scene,0,-.08,0,12,.16,9,0x7d8b90)
 for(let x=-5;x<=5;x++)block(scene,x,.006,0,.014,.01,9,0x65747a)
 for(let z=-4;z<=4;z++)block(scene,0,.006,z,12,.01,.014,0x65747a)
 block(scene,0,1.85,-4.4,12,3.7,.18,0x244855);block(scene,-5.9,1.85,0,.18,3.7,9,0xd9e4e3);block(scene,5.9,1.85,0,.18,3.7,9,0xd5e2e3)
 block(scene,0,.18,-4.25,11.8,.36,.09,0x192f3b);block(scene,-5.78,.14,0,.08,.28,8.8,0x243b49);block(scene,5.78,.14,0,.08,.28,8.8,0x243b49)
 // Window glazing and industrial roofline; no external assets or fake photos.
 block(scene,5.77,2.4,-.9,.10,1.85,5.1,glazing,geo,.23,.15)
 for(let i=0;i<4;i++)block(scene,5.67,2.4,-3.1+i*1.45,.11,1.99,.09,navy)
 for(const z of [-3.52,1.7])block(scene,5.67,2.4,z,.11,2.03,.11,navy)
 block(scene,5.65,1.46,-.9,.17,.10,5.23,navy);block(scene,5.65,3.34,-.9,.17,.1,5.23,navy)
 for(let j=0;j<5;j++)block(scene,5.62,2.1,-2.7+j*.75,.04,.7+j%2*.22,.6,0x355665)
 block(scene,-5.77,1.3,2.6,.12,2.6,1.65,0x7a604a);block(scene,-5.65,1.05,2.04,.08,.12,.14,0xb6c3c5);for(const z of [1.72,3.48])block(scene,-5.67,1.32,z,.11,2.72,.10,0x405760);block(scene,-5.67,2.68,2.6,.11,.09,1.86,0x405760);block(scene,-5.65,2.92,2.6,.07,.28,.72,0x2c785d);block(scene,-5.63,1.87,2.6,.07,.72,.65,0x7fa5b0,geo,.22,.1);for(const z of [-2.5,-1.1,.3])block(scene,-5.74,1.65,z,.08,1.4,1.05,0xa9bfc1);block(scene,5.55,1.36,-.9,.34,.13,5.2,wood)
 // Suspended strips, frame, credenza and actual dashboard surface.
 for(const x of [-5.69,5.69]){block(scene,x,3.47,0,.14,.11,7.7,0x334c56);block(scene,x+(x<0?.075:-.075),3.45,0,.035,.055,7.55,0xffffe6)}
 block(scene,0,.46,-3.97,7.6,.8,.55,wood);block(scene,0,.89,-3.97,7.8,.07,.63,0x293e45)
 block(scene,0,2.35,-4.22,8.6,2.65,.12,0x132e3a,geo,.32,.08)
 const screen=document.createElement('canvas');screen.width=1536;screen.height=480;const ctx=screen.getContext('2d'),texture=new T.CanvasTexture(screen);texture.colorSpace=T.SRGBColorSpace
 const screenMat=new T.MeshBasicMaterial({map:texture,toneMapped:false});const screenPlane=new T.Mesh(new T.PlaneGeometry(8.35,2.5),screenMat);screenPlane.position.set(0,2.35,-4.14);scene.add(screenPlane)
 const screenHits=[];for(let i=0;i<meetingDepartments.length;i++){const w=8.35/4,h=1.0,x=-8.35/2+w*(i%4+.5),y=2.35-.32+h*(i<4?.5:-.5);const box=new T.Mesh(new T.BoxGeometry(w-.08,h-.08,.03),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));box.position.set(x,y,-4.1);box.userData.destination=meetingDepartments[i].jump;scene.add(box);screenHits.push(box)}
 // Conference table, steel underframe, laptops and individually placed seats.
 block(scene,0,.92,.25,6.8,.14,2.6,wood,geo,.4);block(scene,0,.85,.25,6.4,.09,2.42,0x4f3b30)
 for(const x of [-2.6,2.6]){block(scene,x,.44,.25,.13,.83,1.8,metal,geo,.24,.65);block(scene,x,.11,.25,.18,.1,2.0,navy)}
 const seatPositions=[[-2,1.88,Math.PI],[-.7,1.88,Math.PI],[.7,1.88,Math.PI],[2,1.88,Math.PI],[-2,-1.41,0],[0,-1.41,0],[2,-1.41,0]]
 const skin=[0x966844,0xd2a27e,0x70492f,0xc3926e,0x8c5a3a,0xe3b696,0x694a37]
 const hair=[0x362b24,0x594736,0x281d16,0x4a3e36,0x231a17,0x57483f,0x2f2620]
 const hits=screenHits.slice()
 function chair(g,i){block(g,0,.48,0,.78,.12,.72,0x233e4d);block(g,0,.91,-.32,.77,.74,.12,0x2d4c5d);for(const x of [-.36,.36]){block(g,x,.69,-.02,.075,.08,.46,metal,geo,.25,.6);block(g,x,.55,.04,.06,.28,.06,metal)}block(g,0,.25,0,.13,.36,.13,metal,geo,.22,.7);for(let k=0;k<5;k++){const a=k*2*Math.PI/5,xx=Math.sin(a)*.31,zz=Math.cos(a)*.31,b=block(g,xx/2,.08,zz/2,.055,.07,.33,metal);b.rotation.y=a;block(g,xx,.065,zz,.075,.075,.09,navy)}}
 for(let i=0;i<seatPositions.length;i++){
  const [x,z,angle]=seatPositions[i],g=group(x,0,z,angle);chair(g,i)
  // Seated fictional office staff; visually distinct work jackets, face and hair.
  block(g,0,.78,.04,.43,.54,.26,i%3===0?0x385f6b:0x344d60);block(g,0,.62,.22,.38,.19,.36,0x30434f)
  for(const s of [-1,1]){block(g,s*.14,.43,.29,.17,.31,.40,0x293a45);block(g,s*.14,.14,.46,.17,.26,.2,0x24343e);block(g,s*.14,.05,.59,.18,.10,.30,0x1b282c);block(g,s*.28,.88,.15,.12,.19,.35,i%3===0?0x385f6b:0x344d60);block(g,s*.28,.83,.36,.12,.10,.16,skin[i],sphere)}
  block(g,0,1.13,.045,.125,.14,.125,skin[i],cyl, .75);const head=block(g,0,1.34,.06,.123,.166,.12,skin[i],sphere,.58);block(g,0,1.455,.034,.127,.07,.118,hair[i],sphere,.82);for(const x of [-.122,.122])block(g,x,1.34,.035,.023,.046,.024,skin[i],sphere,.68)
  for(const x of [-.047,.047]){block(g,x,1.354,.168,.025,.012,.009,0xf4e8d9,sphere);block(g,x,1.354,.177,.010,.011,.006,0x292c2d,sphere);block(g,x,1.373,.165,.032,.007,.009,hair[i],sphere)}
  block(g,0,1.322,.18,.018,.026,.018,skin[i],sphere);block(g,0,1.288,.167,.041,.008,.008,0x694135,sphere)
  if(i%2===0){for(const x of [-.145,.145])block(g,x,.83,.178,.075,.37,.018,0xd2b65e);block(g,0,.65,.18,.42,.075,.022,0xd2b65e)}
  const laptop=block(g,0,.99,.68,.49,.028,.32,0x3e4c56,geo,.36,.5),lcd=block(g,0,1.13,.82,.48,.29,.025,0x1e4353);lcd.rotation.x=-.23
  block(g,.35,.99,.65,.14,.07,.14,0xe9e7d9,cyl);block(g,-.37,.98,.68,.19,.018,.24,0xf0efdd)
  const hit=new T.Mesh(new T.BoxGeometry(.95,1.65,.95),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));hit.position.set(x,.9,z);hit.userData.destination=meetingDepartments[i].jump;scene.add(hit);hits.push(hit)
 }
 const controls=new OrbitControls(camera,canvas);controls.enableDamping=false;controls.minDistance=3;controls.maxDistance=16;controls.maxPolarAngle=1.52;controls.minPolarAngle=.32
 function view(mode='table'){if(mode==='board'){camera.position.set(0,3.1,7.4);controls.target.set(0,2.35,-3.9)}else{camera.position.set(6.8,5.2,9.2);controls.target.set(0,1.65,-.9)}controls.update();render()}
 const viewport=new T.Vector2();function render(){if(!host.clientWidth||!host.clientHeight)return;renderer.getSize(viewport);if(viewport.x!==host.clientWidth||viewport.y!==host.clientHeight){renderer.setSize(host.clientWidth,host.clientHeight,false);camera.aspect=host.clientWidth/host.clientHeight;camera.updateProjectionMatrix()}renderer.render(scene,camera)}
 const toolbar=document.createElement('div');toolbar.className='meetingRoomControls';toolbar.innerHTML='<button type="button" data-meeting-view="table">Table view</button><button type="button" data-meeting-view="board">Presentation view</button><small>Drag to rotate · select a seat or dashboard tile</small>';host.append(toolbar);toolbar.onclick=e=>{const b=e.target.closest('[data-meeting-view]');if(b)view(b.dataset.meetingView)}
 let last='',down=null
 function update(data){const key=JSON.stringify(data);if(last===key)return;last=key
  ctx.fillStyle='#071d2d';ctx.fillRect(0,0,1536,480);ctx.fillStyle='#67d7c7';ctx.fillRect(0,0,1536,9)
  ctx.fillStyle='#e8fbf8';ctx.font='bold 42px Arial';ctx.fillText(data.plantName+' | '+data.shift+' shift production meeting',42,60)
  ctx.font='23px Arial';ctx.fillStyle='#a7c8cc';ctx.fillText(data.date+'    •    Shared shift '+(data.index+1)+'    •    '+data.weather+'    •    '+data.due+' due handover actions',42,95)
  for(let i=0;i<data.departments.length;i++){const d=data.departments[i],x=32+(i%4)*373,y=118+Math.floor(i/4)*169
   ctx.fillStyle='#193c50';ctx.fillRect(x,y,352,150);ctx.fillStyle='#4f9b99';ctx.fillRect(x,y,5,150);ctx.font='bold 23px Arial';ctx.fillStyle='#b7dddb';ctx.fillText(d.name.toUpperCase(),x+15,y+32,322);ctx.font='bold 39px Arial';ctx.fillStyle='#f4f9f8';ctx.fillText(d.value,x+15,y+80,322);ctx.font='20px Arial';ctx.fillStyle='#add0cf';ctx.fillText(d.detail,x+15,y+117,322)
  }
  ctx.font='18px Arial';ctx.fillStyle='#8ab9b7';ctx.fillText('Forecast dashboard · actual closed-shift results are retained in the campaign record',42,462)
  texture.needsUpdate=true;host.dataset.meetingShift=String(data.index+1);render()
 }
 const ray=new T.Raycaster()
 canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});canvas.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const rect=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);const x=ray.intersectObjects(hits)[0];if(x)onDepartment?.(x.object.userData.destination)})
 const observer=new ResizeObserver(render);observer.observe(host);controls.addEventListener('change',render);view()
 return {update,view,dispose(){observer.disconnect();controls.dispose();scene.traverse(o=>{if(o.geometry&&![geo,cyl,sphere].includes(o.geometry))o.geometry.dispose();if(o.material&&!Array.from(materials.values()).includes(o.material)&&o.material!==screenMat)o.material.dispose()});geo.dispose();cyl.dispose();sphere.dispose();materials.forEach(m=>m.dispose());texture.dispose();screenMat.dispose();renderer.dispose();canvas.remove();toolbar.remove()}}
}
