/* Factory cutaway. Every dynamic bin / load is sourced from the model.
   The scene is a visualization only: all rules live in engine.mjs. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {loopPose,LOOP_LENGTH,HOME,tugTrip,forkTrip,TUG_DURATION,FORK_DURATION} from './vehicle-routes.mjs?v=traffic1';
export function createScene(stage,canvas){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.96;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x43515b);scene.fog=new THREE.Fog(0x43515b,165,250);
 const camera=new THREE.PerspectiveCamera(39,1,.1,260);
 const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.12;controls.minDistance=9;controls.maxDistance=170;controls.maxPolarAngle=Math.PI*.48;controls.screenSpacePanning=true;
 const root=new THREE.Group();scene.add(root);
 scene.add(new THREE.HemisphereLight(0xf4f8ff,0x6e716d,1.5));
 const sun=new THREE.DirectionalLight(0xffeed4,2.25);sun.position.set(-17,35,20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-28,right:28,top:19,bottom:-19,near:1,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;scene.add(sun);
 const fill=new THREE.DirectionalLight(0xd5e9ff,.9);fill.position.set(15,15,-12);scene.add(fill);
 const materials=new Map(),geom=new Map();
 function m(c,r=.7,metal=0){let k=c+'|'+r+'|'+metal;if(!materials.has(k))materials.set(k,new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:metal}));return materials.get(k)}
 const steel=m(0x56646d,.4,.65),rackBlue=m(0x345777,.55,.38),orange=m(0xc86f29,.6,.25),yellow=m(0xe5b840,.65,.14),rubber=m(0x292e32,.95),wall=m(0xc6cdcb,.85),metalLight=m(0xadb9bb,.48,.5),white=m(0xe7e8e2,.58),wood=m(0xa37c50,.85),glass=m(0x9ec7d8,.2,.3),cyan=m(0x3e7ab4,.52,.23),bronze=m(0xc58831,.52,.22);
 function box(parent,w,h,d,x,y,z,mat,shadow=true){let k=[w,h,d].join();if(!geom.has(k))geom.set(k,new THREE.BoxGeometry(w,h,d));let q=new THREE.Mesh(geom.get(k),mat);q.position.set(x,y,z);q.castShadow=shadow;q.receiveShadow=true;parent.add(q);return q}
 function cyl(parent,r,h,x,y,z,mat,around=14){let k='c'+r+'|'+h+'|'+around;if(!geom.has(k))geom.set(k,new THREE.CylinderGeometry(r,r,h,around));let q=new THREE.Mesh(geom.get(k),mat);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;parent.add(q);return q}
 function group(parent,x=0,y=0,z=0){let g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
 function canvasTex(w,h,f){let c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d');f(ctx,w,h);let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return {canvas:c,ctx,tex:t}}
 const floorTexture=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#aeb6b7';g.fillRect(0,0,w,h);let seed=81;for(let i=0;i<4200;i++){seed=(seed*1664525+1013904223)>>>0;let x=seed%w;seed=(seed*1664525+1013904223)>>>0;let y=seed%h;g.fillStyle=i%2?'rgba(55,60,60,.035)':'rgba(255,255,255,.055)';g.fillRect(x,y,(i%5)+1,i%3+1)}g.strokeStyle='rgba(43,50,52,.12)';g.strokeRect(0,0,w,h)}).tex;floorTexture.wrapS=floorTexture.wrapT=THREE.RepeatWrapping;floorTexture.repeat.set(8,5);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(45,23),new THREE.MeshStandardMaterial({map:floorTexture,roughness:.94}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;root.add(floor);
 box(root,45,.22,23,0,-.12,0,m(0x8a918f,.9),false);
 // Open cutaway hall; roof trusses, back windows, roll-up dock and guard rails.
 box(root,45,7.6,.35,0,3.8,-11.2,wall,false);box(root,45,1.0,.37,0,.5,-11.0,m(0x52656c,.8),false);box(root,1.0,7.4,23,-22,3.7,0,m(0xc8cfcd,.9),false);
 for(let x=-19;x<=19;x+=6.3){box(root,4.5,1.95,.09,x,5.65,-10.98,glass,false);box(root,4.6,.08,.15,x,6.65,-10.85,white,false);box(root,.10,2,.14,x,5.65,-10.87,steel,false);box(root,.44,7.6,.44,x+2.75,3.8,-10.5,steel);box(root,.9,.35,.9,x+2.75,.17,-10.5,yellow)}
 for(let x=-18;x<=18;x+=9){box(root,.35,.28,9.0,x,7.05,-6.4,steel,false);box(root,.12,7,.12,x,3.5,-2,steel);box(root,2.5,.14,.48,x,6.88,-5.2,white,false)}
 // Floor markings and separate safety zones; route is intentionally one-way.
 function paintRect(w,d,x,z,color){let q=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.91}));q.rotation.x=-Math.PI/2;q.position.set(x,.011,z);root.add(q);return q}
 function outline(x,z,w,d,color=0xf1ca53){paintRect(w,.08,x,z-d/2,color);paintRect(w,.08,x,z+d/2,color);paintRect(.08,d,x-w/2,z,color);paintRect(.08,d,x+w/2,z,color)}
 outline(-16,-4.4,9,10);outline(-5,-4.3,12,10);outline(7.6,-4.1,10,10);outline(17,-4,8,10);
 // Continuous rounded route markings correspond to the actual vehicle path.
 for(let i=0;i<Math.ceil(LOOP_LENGTH/.32);i++){
  const a=loopPose(i*.32),b=loopPose((i+1)*.32),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  const q=paintRect(len+.025,.085,(a.x+b.x)/2,(a.z+b.z)/2,0xe7c04b);q.rotation.z=-Math.atan2(dz,dx);
 }
 for(let x=-15;x<17;x+=2.1)paintRect(.75,.09,x,6.625,0xf3e2a1);
 outline(-6.2,4.10,5.6,1.15,0xe7c04b);outline(9.8,4.10,5.6,1.15,0xe7c04b);
 outline(-13,1.95,3.7,1.65,0xe7c04b);outline(-3.6,1.95,2.0,1.65,0xe7c04b);
 function arrow(x,z,angle){let sh=new THREE.Shape();sh.moveTo(-.65,-.13);sh.lineTo(.18,-.13);sh.lineTo(.18,-.34);sh.lineTo(.67,0);sh.lineTo(.18,.34);sh.lineTo(.18,.13);sh.lineTo(-.65,.13);sh.closePath();let a=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:0xe9c953,side:THREE.DoubleSide}));a.rotation.x=-Math.PI/2;a.rotation.z=angle;a.position.set(x,.023,z);root.add(a)}
 [-13,-9,1,6,15].forEach(x=>arrow(x,5.25,0));[-13,-6,4,13].forEach(x=>arrow(x,8.0,Math.PI));arrow(18.375,6.625,-Math.PI/2);arrow(-17.375,6.625,Math.PI/2);
 for(let x=-19;x<-12;x+=.9)paintRect(.35,1.7,x,1.1,0xf2d054);
 // Label sprites legible from any orbit preset, actual stock labels update.
 function label(parent,x,y,z,text,sub='',color='#263943',size=3.7){const t=canvasTex(512,128,(g,w,h)=>{});const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:t.tex,depthTest:false,transparent:true}));sprite.position.set(x,y,z);sprite.scale.set(size,size*.25,1);sprite.renderOrder=12;parent.add(sprite);
 const update=(a,b='')=>{let g=t.ctx;g.clearRect(0,0,512,128);g.fillStyle=color;g.fillRect(0,2,512,124);g.fillStyle='#e8c66d';g.fillRect(0,2,12,124);g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';function fit(str,weight,max,y){let px=max;g.font=weight+' '+px+'px Arial';while(g.measureText(str).width>475&&px>21){px--;g.font=weight+' '+px+'px Arial'}g.fillText(str,261,y)}fit(a,'700',51,b?36:64);if(b){g.fillStyle='#f5f2e8';fit(b,'600',36,94)}t.tex.needsUpdate=true};update(text,sub);return {sprite,update}}
 const labels={
  prod:label(root,-16,6.25,-3.4,'01  RECEIVING','Upstream supply','#1c3342',7.0),
  sup:label(root,-5,6.25,-3.4,'02  SUPERMARKET','Full containers','#1c3342',7.6),
  line:label(root,7.5,6.25,-3.4,'03  LINE-SIDE','Withdrawal loop','#1c3342',7.0),
  customer:label(root,17,6.25,-3.4,'04  CUSTOMER','Finished orders','#1c3342',6.6)
 };
 // Dock door panel and trailer, shipping dock safety bumper.
 box(root,6.1,5.2,.12,-17,2.6,-10.92,m(0x44555e,.55,.4));for(let y=.35;y<5.0;y+=.37)box(root,5.8,.06,.09,-17,y,-10.81,metalLight,false);
 for(let x of [-20.2,-13.8]){box(root,.16,5.45,.35,x,2.72,-10.6,yellow);cyl(root,.12,1.2,x,.6,-9.7,yellow)}
 const truck=group(root,-17,0,-8.4);truck.rotation.y=-Math.PI/2;box(truck,4.1,2.6,2.5,0,2.05,0,white);box(truck,4.2,.18,2.6,0,.65,0,steel);box(truck,1.65,1.8,2.4,2.98,1.62,0,m(0xd5d9d9,.42,.35));box(truck,1.3,.65,2.43,3,2.1,.0,glass);box(truck,1.65,.32,2.45,3.0,.81,0,steel);for(let x of [-1.4,1.35,3.05])for(let z of [-1.33,1.33]){let w=cyl(truck,.41,.32,x,.45,z,rubber);w.rotation.x=Math.PI/2;let r=cyl(truck,.20,.34,x,.45,z,metalLight);r.rotation.x=Math.PI/2}
 for(let i=0;i<5;i++)box(truck,.05,2.45,2.54,-1.9+i*.92,2.05,0,metalLight,false);
 label(truck,0,3.75,.1,'SUPPLIER','Docked at receiving','#385762',3.6);
 // Upstream production cell: CNC enclosure, guarding, inbound pallets.
 function machine(x,z){let g=group(root,x,0,z);box(g,3.45,1.9,2.6,0,.98,0,white);box(g,3.6,.32,2.8,0,2.05,0,rackBlue);box(g,2.18,1.1,.10,-.2,1.35,1.33,glass);box(g,.08,1.4,.12,-1.31,1.18,1.37,steel);box(g,.52,.85,.18,1.25,1.5,1.35,steel);box(g,.34,.34,.20,1.25,1.67,1.49,m(0x233c4a));cyl(g,.10,.12,1.26,1.29,1.5,yellow);cyl(g,.095,.25,1.45,2.31,1.1,m(0x28904b,.45));box(g,1.6,.18,1.3,0,.22,1.95,steel);return g}
 machine(-13.8,-3.0);machine(-18.3,-1.5);
 function pallet(parent,x,z){const g=group(parent,x,.10,z);for(let a=0;a<4;a++)box(g,1.2,.13,.18,0,0,-.42+a*.28,wood);for(let a of [-.44,0,.44])box(g,.13,.12,1.0,a,-.08,0,wood);return g}
 pallet(root,-19,1.7);pallet(root,-16.9,1.6);
 // Rack modules: orange steel beams, blue columns, shelf decks. Totes
 // represent one physical container each, not arbitrary simulated points.
 function rack(x,z,w,sku,capacity=24){let g=group(root,x,0,z),bins=[];
 for(let a of [-w/2,w/2])for(let b of [-.72,.72]){box(g,.14,4.0,.14,a,2,b,rackBlue);box(g,.38,.12,.38,a,.06,b,yellow)}
 for(let l=0;l<3;l++){let y=.35+l*1.25;box(g,w,.12,1.7,0,y,0,steel);box(g,w,.16,.12,0,y-.06,.82,orange);box(g,w,.16,.12,0,y-.06,-.82,orange);
 for(let j=0;j<8;j++){let xp=-w/2+.36+(w-.72)*j/7;let b=group(g,xp,y+.09,0);let clr=sku===0?cyan:bronze;box(b,.49,.43,1.23,0,.23,0,clr);box(b,.52,.065,1.26,0,.46,0,metalLight,false);box(b,.29,.13,.035,0,.25,.64,white,false);box(b,.12,.08,.038,0,.25,.662,steel,false);bins.push(b)}
 }
 for(let a of [-w/2,w/2]){box(g,.22,.18,1.7,a,3.99,0,rackBlue);box(g,.12,.12,1.72,a,1.0,0,rackBlue)}
 let l=label(g,0,4.42,.2,sku?'SKU B':'SKU A','Container rack',sku?'#775014':'#23537c',w*.92);
 return {g,bins,l}
 }
 const supply=[rack(-8.5,-4.6,5.2,0),rack(-2.5,-4.6,5.2,1)],line=[rack(4.8,-3.7,4.3,0),rack(9.8,-3.7,4.3,1)];
 // Assembly area: benches, fixtures and roller conveyor feeding customer.
 for(let x of [3.6,7.6,11.5,15.5]){
  let g=group(root,x,0,1.0);box(g,3.2,.15,1.6,0,.98,0,metalLight);for(let a of [-1.38,1.38])for(let z of [-.62,.62])box(g,.12,.95,.12,a,.47,z,steel);box(g,2.7,.15,1.3,0,.35,0,rackBlue);box(g,1.6,.20,1.0,0,1.15,0,steel);for(let a of [-.55,.55]){cyl(g,.24,.38,a,1.42,0,metalLight,14);cyl(g,.10,.46,a,1.48,0,rubber,12)}
  box(g,.08,1.8,.08,1.28,1.89,-.7,steel);box(g,1.4,.07,.26,.6,2.78,-.7,white,false);
 }
 // Conveyor along north assembly/output face.
 let con=group(root,12.2,0,-.65);box(con,12,.19,1.15,0,.82,0,steel);box(con,12,.19,.10,0,.99,.62,rackBlue);box(con,12,.19,.10,0,.99,-.62,rackBlue);for(let x=-5.6;x<6;x+=.4){let r=cyl(con,.085,1.02,x,1.01,0,metalLight,10);r.rotation.x=Math.PI/2}for(let x of [-5,-2,2,5])for(let z of [-.48,.48])box(con,.13,.76,.13,x,.37,z,steel);
 // Finished goods cage and customer pallet, outbound gate.
 let cage=group(root,18.4,0,-5.5);box(cage,5,.12,3.2,0,.06,0,steel);for(let x of [-2.4,2.4])for(let z of [-1.5,1.5])box(cage,.11,2.5,.11,x,1.25,z,yellow);
 for(let x=-2.2;x<=2.2;x+=.45){box(cage,.055,2.25,.055,x,1.15,-1.5,steel,false)}for(let z=-1.3;z<=1.3;z+=.45){box(cage,.055,2.2,.055,-2.4,1.1,z,steel,false);box(cage,.055,2.2,.055,2.4,1.1,z,steel,false)}
 for(let i of [-1.2,1.2]){let p=pallet(cage,i,0);for(let j=0;j<3;j++)box(p,1.05,.44,.93,0,.24+j*.44,0,m(0xc7a477,.87))}
 box(root,3.4,4.2,.12,18,2.1,-10.96,steel);for(let h=.25;h<4;h+=.3)box(root,3.3,.04,.06,18,h,-10.85,metalLight,false);
 // Steel crash barrier along mixed traffic edge.
 for(let x=-10;x<14;x+=2.4){cyl(root,.115,.84,x,.42,3.1,yellow);box(root,2.18,.09,.11,x+1.05,.63,3.1,yellow,false)}
 // PPE operators with recognizable hard hats, safety vests and articulated arms.
 function worker(x,z,vest,rot=0){const g=group(root,x,0,z);g.rotation.y=rot;const navy=m(0x243d50),skin=m(0xbe9878),hi=m(vest,.7),hat=m(0xf3ca4d);
 for(let i of [-.15,.15]){box(g,.21,.65,.23,i,.48,0,navy);box(g,.26,.15,.35,i,.09,.08,rubber)}
 box(g,.53,.63,.34,0,1.08,0,hi);box(g,.47,.08,.36,0,1.24,0,m(0xe7dfbd),false);box(g,.47,.08,.36,0,.91,0,m(0xe7dfbd),false);
 let neck=cyl(g,.12,.12,0,1.45,0,skin);let head=new THREE.Mesh(new THREE.SphereGeometry(.18,12,9),skin);head.position.y=1.65;head.castShadow=true;g.add(head);
 let helmet=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8,0,Math.PI*2,0,Math.PI/2),hat);helmet.position.set(0,1.70,0);g.add(helmet);cyl(g,.225,.038,0,1.71,0,hat);
 for(let a of [-1,1]){let arm=box(g,.17,.47,.19,a*.34,1.11,.07,navy);arm.rotation.x=-.28;arm.rotation.z=a*.2;box(g,.16,.19,.17,a*.37,.89,.14,skin)}
 return g}
 [3.6,7.5,11.6,15.6].forEach((x,i)=>worker(x+1,2.0,i%2?0xdec448:0xe58a37,Math.PI));worker(-13,0.4,0xdf9837,Math.PI*.4);worker(-5,-1.7,0xd9ce55,Math.PI);worker(17.5,-2.3,0xd6cd43,Math.PI*.4);
 // Tugger with covered cab and two material carts, moving on fixed milk run.
 function wheel(p,x,z,r=.30){let o=cyl(p,r,.22,x,r+.04,z,rubber,12);o.rotation.x=Math.PI/2;let h=cyl(p,r*.50,.24,x,r+.04,z,metalLight,12);h.rotation.x=Math.PI/2}
 const tug=group(root,-4,0,5.25);
 box(tug,2.35,.65,1.25,0,.50,0,yellow);box(tug,1.3,.65,1.18,.4,1.14,0,steel);box(tug,1.35,.52,.89,.33,1.52,0,glass);box(tug,1.5,.1,1.22,.35,1.85,0,rackBlue);box(tug,.12,.95,.1,1.00,1.39,-.54,steel);box(tug,.12,.95,.1,1.00,1.39,.54,steel);for(let a of [-.75,.75])for(let z of [-.68,.68])wheel(tug,a,z,.32);
 const load=[],carts=[],hitches=[];for(let n=0;n<2;n++){let g=group(root);carts.push(g);hitches.push(box(root,1,.075,.10,0,.38,0,steel));box(g,1.58,.18,1.13,0,.42,0,steel);box(g,.07,.5,1.1,-.76,.75,0,yellow);box(g,.07,.5,1.1,.76,.75,0,yellow);box(g,1.6,.5,.06,0,.75,-.56,yellow);for(let z of [-.62,.62])wheel(g,0,z,.23);for(let j=0;j<2;j++){let bin=box(g,.66,.45,.87,-.37+j*.72,.74,0,n?bronze:cyan);bin.visible=false;load.push(bin)}}
 // Forklift bringing supplier stock to supermarket.
 const fork=group(root,-13,0,1.95);box(fork,1.8,.72,1.22,0,.54,0,orange);box(fork,1.1,.95,1.15,-.22,1.37,0,steel);box(fork,1.2,.1,1.28,-.22,1.96,0,yellow);box(fork,.11,2.2,.14,.8,1.15,-.55,steel);box(fork,.11,2.2,.14,.8,1.15,.55,steel);box(fork,.15,.12,.9,.98,.45,0,steel);for(let z of [-.31,.31])box(fork,1.2,.1,.12,1.44,.42,z,steel);for(let x of [-.58,.65])for(let z of [-.64,.64])wheel(fork,x,z,.31);const forkLoad=box(fork,.96,.46,.88,1.56,.75,0,cyan);forkLoad.visible=false;
 let currentView='overview',lastT=-1,lastState=null,active=true,raf=0,tugStart=null,forkStart=null,dirty=true;
 let nextTug=null,nextFork=null;
 const traffic=stage.querySelector('#traffic-status');
 function poseTrain(distance){[tug,...carts].forEach((g,i)=>{const p=loopPose(distance-(i===0?0:2.2+(i-1)*1.85));g.position.set(p.x,0,p.z);g.rotation.y=p.yaw});
  const train=[tug,...carts];
  hitches.forEach((h,i)=>{const a=train[i],b=train[i+1],rear=i===0?1.175:.79,front=.79;
   const x1=a.position.x-rear*Math.cos(a.rotation.y),z1=a.position.z+rear*Math.sin(a.rotation.y);
   const x2=b.position.x+front*Math.cos(b.rotation.y),z2=b.position.z-front*Math.sin(b.rotation.y);
   h.position.set((x1+x2)/2,.38,(z1+z2)/2);h.scale.x=Math.hypot(x2-x1,z2-z1);h.rotation.y=-Math.atan2(z2-z1,x2-x1);
  })}

 function poseFork(p){fork.position.set(p.x,0,p.z);fork.rotation.y=p.yaw;forkLoad.visible=p.loaded}
 function startTug(moves,now){tugStart=now;load.forEach((q,i)=>{q.userData.loaded=i<moves.length;q.material=moves[i]?.sku===1?bronze:cyan;q.visible=false})}
 function startFork(move,now){forkStart=now;forkLoad.material=move.sku===1?bronze:cyan;forkLoad.visible=false}
 function resetTraffic(){tugStart=forkStart=null;nextTug=nextFork=null;poseTrain(HOME);poseFork(forkTrip(FORK_DURATION));load.forEach(q=>q.visible=false)}
 resetTraffic();
 // Fit the actual floor and the selected work zone to the canvas aspect.
 // The overview keeps the entire milk-run lane, wall and labels inside frame;
 // close-up presets are intentionally limited to their working area.
 const views={
  overview:{direction:[.42,.64,1],bounds:[[-22.6,-.25,-11.5],[22.6,7.8,11.5]],margin:[.94,.81]},
  dock:{direction:[-.36,.48,1],bounds:[[-22.3,0,-10.5],[-10,7.5,3.4]],margin:[.88,.78]},
  super:{direction:[.22,.48,1],bounds:[[-12,0,-7.2],[1.7,7.3,2.7]],margin:[.9,.78]},
  line:{direction:[.27,.5,1],bounds:[[1.8,0,-6.3],[17,7.3,4.0]],margin:[.9,.78]},
  customer:{direction:[.42,.46,1],bounds:[[12,0,-10.6],[22,7.3,2.6]],margin:[.88,.78]}
 };
 function fitView(which){
  const v=views[which],lo=new THREE.Vector3(...v.bounds[0]),hi=new THREE.Vector3(...v.bounds[1]);
  const target=lo.clone().add(hi).multiplyScalar(.5),dir=new THREE.Vector3(...v.direction).normalize();
  const right=new THREE.Vector3(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right).normalize();
  const tv=Math.tan(THREE.MathUtils.degToRad(camera.fov*.5)),th=tv*Math.max(.35,camera.aspect);
  let dist=0;
  for(let x of [lo.x,hi.x])for(let y of [lo.y,hi.y])for(let z of [lo.z,hi.z]){
   const q=new THREE.Vector3(x,y,z).sub(target);
   dist=Math.max(dist,q.dot(dir)+Math.max(Math.abs(q.dot(right))/(th*v.margin[0]),Math.abs(q.dot(up))/(tv*v.margin[1])));
  }
  controls.target.copy(target);camera.position.copy(target).addScaledVector(dir,dist+.35);
  controls.maxDistance=Math.max(170,dist*1.5);controls.update();dirty=true;queue();
 }
 function view(which){currentView=which in views?which:'overview';fitView(currentView)}
 function zoom(scale){const delta=camera.position.clone().sub(controls.target),distance=THREE.MathUtils.clamp(delta.length()*scale,controls.minDistance,controls.maxDistance);camera.position.copy(controls.target).addScaledVector(delta.normalize(),distance);controls.update();dirty=true;queue()}
 function resize(){if(!active)return;const w=stage.clientWidth||900,h=stage.clientHeight||450;renderer.setSize(w,h,false);const changed=Math.abs(camera.aspect-w/h)>.12;camera.aspect=w/h;camera.updateProjectionMatrix();if(changed)fitView(currentView);dirty=true;queue()}
 const observer=new ResizeObserver(resize);observer.observe(stage);
 controls.addEventListener('change',()=>{dirty=true;queue()});
 function anim(time){
  raf=0;if(!active)return;let playing=false;
  let tugPhase='Parked',forkPhase='Parked';
  if(tugStart!==null){
   const age=Math.max(0,time-tugStart),p=tugTrip(age);poseTrain(p.distance);tugPhase=p.phase;
   load.forEach(q=>q.visible=p.loaded&&q.userData.loaded===true);playing=true;
   if(age>=TUG_DURATION){tugStart=null;if(nextTug){startTug(nextTug,time);nextTug=null}}
  }
  if(forkStart!==null){
   const age=Math.max(0,time-forkStart),p=forkTrip(age);poseFork(p);forkPhase=p.phase;playing=true;
   if(age>=FORK_DURATION){forkStart=null;if(nextFork){startFork(nextFork,time);nextFork=null}}
  }
  stage.dataset.tugPhase=tugPhase;stage.dataset.forkPhase=forkPhase;
  if(traffic){const msg='Milk run: '+tugPhase+' · Forklift: '+forkPhase;if(traffic.textContent!==msg)traffic.textContent=msg}
  controls.update();if(dirty||playing){renderer.render(scene,camera);dirty=false}if(playing)queue();
 }
 function queue(){if(active&&!raf)raf=requestAnimationFrame(anim)}
 function showBins(r,n,physical=true){for(let j=0;j<r.bins.length;j++){r.bins[j].visible=j<Math.min(n,24)}}
 function update(state,qs){
  const C=state.config.capacity,a=state.skus[0],b=state.skus[1];
  supply.forEach((r,i)=>{showBins(r,state.skus[i].super);r.l.update('SKU '+state.skus[i].id+' · '+state.skus[i].super+' FULL',qs[i].supermarket+' units')});
  line.forEach((r,i)=>{showBins(r,state.skus[i].line.length);r.l.update('SKU '+state.skus[i].id+' · '+state.skus[i].line.length+' BINS',qs[i].line+' units')});
  labels.prod.update('01  RECEIVING',qs.reduce((n,q)=>n+q.queue+q.production+q.inbound/C,0)+' authorized / inbound');
  labels.sup.update('02  SUPERMARKET',qs[0].supermarket+' A  ·  '+qs[1].supermarket+' B');
  labels.line.update('03  LINE-SIDE',qs[0].line+' A  ·  '+qs[1].line+' B');
  labels.customer.update('04  CUSTOMER',(a.served+b.served)+' served  ·  '+(a.lost+b.lost)+' missed');
  if(state!==lastState){resetTraffic();lastState=state;lastT=-1}
  if(state.t!==lastT){
   const moves=state.lastMoves.filter(m=>m.kind==='dispatch'),now=performance.now();
   // At accelerated model speeds visualize the latest pending movement;
   // never restart or teleport a vehicle midway through its current trip.
   if(moves.length){const batch=moves.slice(0,state.config.routeCapacity);if(tugStart===null)startTug(batch,now);else nextTug=batch}
   const inbound=state.lastMoves.find(m=>m.kind==='inbound');if(inbound){if(forkStart===null)startFork(inbound,now);else nextFork=inbound}
   lastT=state.t;
  }
  dirty=true;queue()
 }
 function setVisible(on){active=on;if(!on&&raf){cancelAnimationFrame(raf);raf=0}if(on){resize();dirty=true;queue()}}
 window.addEventListener('resize',resize);view('overview');resize();queue();
 return{update,view,zoom,resize,setVisible};
}
