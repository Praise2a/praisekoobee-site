import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {roomStations} from './department-rooms.js'
import {createWalkController} from './walk-controller.js'
import {shiftLighting} from './shift-lighting.js'
export function createDepartmentRoom(host,kind,onVisit){
 if(new URLSearchParams(location.search).get('flat')==='1')throw Error('3D disabled')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,2,.07,80),renderer=new T.WebGLRenderer({antialias:true})
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1
 const canvas=renderer.domElement;canvas.style.cssText='width:100%;height:100%;display:block;touch-action:none';canvas.setAttribute('aria-label',kind==='workshop'?'Interactive maintenance workshop':'Interactive quality laboratory');host.append(canvas)
 const orbit=new OrbitControls(camera,canvas);orbit.enableDamping=false;orbit.maxDistance=25;orbit.minDistance=2;orbit.maxPolarAngle=Math.PI/2-.04
 const geo=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,20),sphere=new T.SphereGeometry(1,20,12),materials=new Map(),textures=[]
 const mat=(c,m=0,r=.7)=>{const k=[c,m,r].join();if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color:c,metalness:m,roughness:r}));return materials.get(k)}
 function block(x,y,z,w,h,d,color,shape=geo,metal=0,rough=.7){const o=new T.Mesh(shape,mat(color,metal,rough));o.position.set(x,y,z);o.scale.set(w,h,d);scene.add(o);return o}
 const steel=0x87949a,navy=0x243a46,white=0xe4e8e5,green=0x397e72,yellow=0xe0b044,teal=0x3a6971
 scene.background=new T.Color(0x718b97)
 const light=new T.HemisphereLight(0xe9f5ff,0x738088,2),sun=new T.DirectionalLight(0xffefd8,2.7);sun.position.set(3,7,6);scene.add(light,sun)
 block(0,-.09,0,16,.18,10,0x919ba0);block(0,2.2,-4.9,16,4.4,.16,white);block(-7.9,2.2,0,.16,4.4,10,0xced8d6);block(7.9,2.2,0,.16,4.4,10,0xced8d6)
 for(let x=-7;x<=7;x++)block(x,.009,0,.012,.01,9.8,0x7d898d)
 for(let z=-4;z<=4;z++)block(0,.009,z,15.8,.01,.012,0x7d898d)
 for(const z of [2.9,4.4])block(0,.022,z,15,.025,.09,yellow)
 for(let x=-7.2;x<=7.2;x+=.66){const bar=block(x,.024,2.52,.38,.015,.18,0x53606b);bar.rotation.y=-.45}
 for(let x=-7;x<8;x+=3.5){block(x,4.13,-3.4,.12,.12,2.9,navy);block(x,3.96,-2.8,.10,.055,2.1,0xffffe8)}
 for(const x of [-6.7,-1.7,3.3]){block(x,2.7,-4.76,2.3,1.25,.05,0x81b7c5,geo,.05,.16);for(const q of [-1.2,0,1.2])block(x+q,2.7,-4.68,.055,1.35,.08,navy)}
 function bench(x,z,color=teal){block(x,.85,z,3.8,.10,1.15,navy,geo,.35);block(x,.95,z,3.9,.10,1.25,steel,geo,.35,.35);for(const k of [-1.75,1.75])for(const v of [-.47,.47])block(x+k,.44,z+v,.085,.88,.085,navy);block(x,.38,z,3.5,.12,.96,color)}
 function cabinet(x,z,w=1.2){block(x,.78,z,w,1.55,.64,teal);for(let y=.35;y<1.43;y+=.28){block(x,y,z+.331,w-.08,.018,.028,navy);block(x,y+.08,z+.36,.24,.04,.06,steel)}}
 function pipe(x,y,z,r=.18,l=1.1){const o=block(x,y,z,r,l,r,steel,cyl,.7,.27);o.rotation.z=Math.PI/2;return o}
 function person(x,z,color,skin){block(x,1.16,z,.39,.56,.25,color);block(x,1.59,z,.14,.16,.14,skin,sphere);block(x,1.76,z,.21,.09,.22,0xf4c759,sphere);for(const a of [-1,1]){block(x+a*.105,.58,z,.12,.7,.13,navy);block(x+a*.11,.12,z+.06,.15,.13,.24,0x232b32);const arm=block(x+a*.235,1.15,z,.115,.45,.12,color);arm.rotation.z=a*.23;block(x+a*.26,.94,z,.12,.12,.12,skin,sphere);block(x+a*.11,1.3,z+.132,.04,.42,.02,0xe9e8d4)}}
 if(kind==='workshop'){
  for(const x of [-6.5,-4.8,-3.1]){for(const y of [.24,1.0,1.76,2.52]){block(x,y,-2.8,1.52,.08,1.2,navy);for(let j=0;j<3;j++){block(x-.48+j*.48,y+.22,-2.8,.4,.36,.54,j%2?0x6b9e9a:0xa6885f);block(x-.48+j*.48,y+.27,-2.51,.27,.095,.015,white)}}for(const a of [-.72,.72])block(x+a,1.38,-2.8,.08,2.75,1.2,orange())}
  function orange(){return 0xc38a37}
  bench(0,-2.65);cabinet(2.4,-3.1);block(0,2.0,-3.27,3.65,1.75,.06,0x334b56)
  for(let j=0;j<10;j++){const t=block(-1.55+j*.34,2.15+(j%2)*.31,-3.2,.07,.52,.08,steel,geo,.7);t.rotation.z=j%3*.35-.25}
  const motor=block(.5,1.26,-2.65,.39,.75,.39,0x497579,cyl,.35);motor.rotation.z=Math.PI/2;pipe(.96,1.26,-2.65,.12,.5);block(-.95,1.12,-2.55,.45,.27,.45,0x56656a)
  bench(5,-2.65);cabinet(6.9,-3.1,.8);block(5,1.43,-2.95,1.48,.84,.11,navy);block(5,1.43,-2.88,1.35,.70,.025,0x6ba5a2);block(5,1.0,-2.45,.8,.055,.3,0x364e57)
  block(-5.3,.10,.75,1.4,.14,.7,0x9b7450);for(let j=0;j<3;j++)block(-5.7+j*.4,.37,.75,.36,.39,.5,0xb49265);block(5.7,.2,1.1,1.1,.23,.65,navy);block(5.7,.82,1.1,1.1,.08,.65,teal);for(const x of [5.25,6.15])block(x,.12,1.1,.13,.13,.13,steel,sphere,.2);person(-2.4,-1.0,teal,0x976b52);person(2.2,-1.05,0x8f9c38,0xb27b59)
 }else{
  bench(-5,-2.6,white);cabinet(-7,-3.1);for(let j=0;j<6;j++)pipe(-6.45+j*.57,1.16,-2.64,.16,.46)
  bench(0,-2.6,white);cabinet(2.4,-3.1);const stand=block(-.9,1.22,-2.53,.23,.70,.23,navy,cyl,.2);block(-.9,1.58,-2.43,.38,.15,.56,steel);block(-.9,1.75,-2.43,.105,.37,.105,navy);block(-.9,1.98,-2.43,.18,.14,.18,navy);pipe(.28,1.12,-2.54,.20,.85);block(.9,1.42,-2.98,1.1,.73,.11,navy);block(.9,1.42,-2.9,1,.62,.025,0x86b0a9)
  bench(5,-2.6,white);cabinet(7,-3.1,.8);block(4.7,1.45,-2.95,1.55,.84,.11,navy);block(4.7,1.45,-2.88,1.4,.7,.025,0x5c9ba4);for(let j=0;j<4;j++)block(5.7,1.03+j*.17,-2.54,.38,.13,.55,0xb2c5c3)
  block(-5.5,.65,.6,1.8,.08,.6,steel,geo,.35);for(const a of [-.8,.8])for(const z of [-.22,.22])block(-5.5+a,.34,.6+z,.06,.62,.06,navy);for(let j=0;j<4;j++)pipe(-6.05+j*.37,.82,.6,.17,.32);block(5.6,.85,.8,.9,.1,.65,steel);for(const a of [-.33,.33])block(5.6+a,.43,.8,.08,.85,.08,navy);block(5.6,.99,.8,.42,.18,.36,teal);person(-2.65,-1.1,0xd8e7e4,0x7a513c);person(2.33,-1.05,0xd6e3e6,0xc3926e)
 }
 const boards=roomStations[kind].map(s=>{const c=document.createElement('canvas');c.width=1024;c.height=544;const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);block(s.x,3.42,-4.66,3.86,1.48,.12,navy);const plane=new T.Mesh(new T.PlaneGeometry(3.7,1.35),new T.MeshBasicMaterial({map:tex,toneMapped:false}));plane.position.set(s.x,3.42,-4.585);scene.add(plane);return {c,tex,plane,station:s}})
 const controls=document.createElement('div');controls.className='departmentRoomActions';controls.innerHTML='<button data-room-view="orbit">Overview</button>'+roomStations[kind].map(s=>'<button data-room-view="'+s.id+'">'+s.name+'</button>').join('');host.append(controls)
 const ray=new T.Raycaster(),pointer=new T.Vector2()
 function render(){renderer.render(scene,camera)}
 function overview(){camera.position.set(5.8,6.9,11.6);orbit.target.set(0,1.7,-1.7);camera.fov=50;camera.updateProjectionMatrix();orbit.update();render()}
 const walk=createWalkController({host,canvas,camera,orbit,type:kind,onChange:render,onVisit:id=>onVisit(roomStations[kind].find(s=>s.id===id)?.target),onExit:overview})
 controls.onclick=e=>{const id=e.target.closest('[data-room-view]')?.dataset.roomView;if(!id)return;walk.stop();if(id==='orbit'){overview();return}const s=roomStations[kind].find(x=>x.id===id);camera.position.set(s.x,2.4,3.5);orbit.target.set(s.x,2.05,-2.9);camera.updateProjectionMatrix();orbit.update();render()}
 canvas.addEventListener('click',e=>{if(walk.active)return;const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(boards.map(x=>x.plane))[0];if(hit)onVisit(boards.find(x=>x.plane===hit.object).station.target)})
 orbit.addEventListener('change',render)
 const resize=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();walk.resize();render()});resize.observe(host);overview()
 let last=''
 return {update(d){const key=JSON.stringify(d.panels)+d.index+d.plant+Math.floor(d.hour);if(key===last)return;last=key;const l=shiftLighting(d.hour,'Clear');light.intensity=1.65+l.light*.45;sun.intensity=.7+l.light*2.05;host.dataset.departmentShift=d.index;host.dataset.departmentPlant=d.plant;host.dataset.departmentKind=kind
   for(let i=0;i<boards.length;i++){const {c,tex}=boards[i],p=d.panels[i],g=c.getContext('2d');g.fillStyle='#102f3d';g.fillRect(0,0,c.width,c.height);g.fillStyle='#87d8d0';g.font='bold 36px Arial';g.fillText(d.plant+'  /  '+d.shift.toUpperCase(),38,52);g.fillStyle='#fff';g.font='bold 53px Arial';g.fillText(p.title,38,126,948);g.strokeStyle='#69989a';g.beginPath();g.moveTo(38,153);g.lineTo(986,153);g.stroke();g.font='36px Arial';p.lines.slice(0,5).forEach((x,j)=>g.fillText(String(x),38,220+j*62,948));g.fillStyle='#b8e3d9';g.font='26px Arial';g.fillText(d.date+'  ·  Shift '+(d.index+1)+'  ·  Select workflow',38,509,948);tex.needsUpdate=true}render()
 },dispose(){resize.disconnect();walk.dispose();orbit.dispose();textures.forEach(t=>t.dispose());scene.traverse(o=>{if(o.geometry&&!([geo,cyl,sphere].includes(o.geometry)))o.geometry.dispose();if(o.material&&!Array.from(materials.values()).includes(o.material))o.material.dispose()});materials.forEach(m=>m.dispose());[geo,cyl,sphere].forEach(g=>g.dispose());renderer.dispose();canvas.remove();controls.remove()}}
}
