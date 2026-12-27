// Mill dimensions in metres. X follows the stock, Y is up. All plant assets are generated locally.
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {shiftLighting} from '../plant-manager/shift-lighting.js';
import {stationTask} from '../plant-manager/visual-task.js';

const controlKeys={uncoiler:'tension',forming:'speed',welder:'power',squeeze:'force',annealer:'temp',cooling:'flow',saw:'length',lathe:'rpm',coating:'pressure'};
const units={speed:'m/min',tension:'kN',length:'m',power:'kW',force:'kN',temp:'°C',flow:'L/min',rpm:'rpm',pressure:'bar'};
export function panelReading(id,state){
 if(state.unsafe)return 'STOP'
 if(state.change?.station===id&&!state.running&&state.change.label)return state.change.label
 const key=controlKeys[id],value=state.values?.[key];
 if(state.reject&&(id==='inspection'||id==='lab'))return 'CHECK'
 if(state.readouts?.[id]!=null)return state.readouts[id]
 if(value!=null)return (typeof value==='number'?Number(value.toFixed(4)):value)+' '+units[key];
 if(id==='lathe'&&state.values?.die)return state.values.die;
 if(id==='bench'&&state.values?.a!=null)return 'A '+Number((+state.values.a).toFixed(2))+'%'
 if((id==='inspection'||id==='lab'||state.readingStation===id)&&state.reading!=null&&state.reading!=='')return state.reading
 return state.running?'RUN':'READY'
}

export function makeMill(scene,renderer,small,options={}) {
 const enhanced=!!options.enhanced;
 const pi=Math.PI, tau=2*pi, V=(...args)=>new T.Vector3(...args);
 let seed=17479;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const steel=0xa9b8c2, chrome=0xe2eff3, petrol=0x246278, blue=0x184257, navy=0x162832,
  slate=0x4a6373,dark=0x14202b,rubber=0x10161d,grey=0x71808b, gold=0xffaf0f,orange=0xf0601c,
  yellow=0xffc323, cream=0xe0e4db, red=0xcf2915, green=0x49ffbc,copper=0xb85933;
 const metal=new T.MeshStandardMaterial({metalness:.85,roughness:.29});
 const paint=new T.MeshStandardMaterial({metalness:.27,roughness:.57});
 const mat=new T.MeshStandardMaterial({roughness:.95});
 const lit=new T.MeshBasicMaterial({toneMapped:false});
 const windowLight=new T.MeshBasicMaterial({toneMapped:false,color:0xffffff}),highBay=new T.MeshBasicMaterial({toneMapped:false,color:0xffffff});
 const glass=new T.MeshStandardMaterial({color:0x77def2,opacity:.19,transparent:true,depthWrite:false,metalness:.48,roughness:.32});
 const cube=new T.BoxGeometry(), tube=new T.CylinderGeometry(1,1,1,small?16:24), disc=new T.CylinderGeometry(1,1,1,8);
 const orb=new T.SphereGeometry(1,16,8),flat=new T.PlaneGeometry();
 const rings=new Map(),batches=new Map(),wheels=[];
 function batch(geo,m,color,x,y,z,w,h,d,rot) {
   const key=geo.id+'-'+m.id;
   if(!batches.has(key))batches.set(key,{geo,m,parts:[]});
   const mesh=new T.Object3D();
   mesh.position.set(x,y,z); mesh.scale.set(w,h,d);
   if(rot)rot.isQuaternion?mesh.quaternion.copy(rot):mesh.rotation.set(...rot);
   mesh.updateMatrix();
   batches.get(key).parts.push([mesh.matrix,new T.Color(color)]);
 }
 function box(x,y,z,w,h,d,c,m=paint,r){batch(cube,m,c,x,y,z,w,h,d,r)}
 function oval(x,y,z,w,h,d,c,m=paint){batch(orb,m,c,x,y,z,w,h,d)}
 const axis=(a)=>a==='z'?[pi/2,0,0]:a==='x'?[0,0,pi/2]:null;
 function cyl(x,y,z,r,len,a,c,m=metal,g=tube){batch(g,m,c,x,y,z,r,len,r,axis(a))}
 function hoop(x,y,z,r,t,a,c,m=metal){
   const u=Math.round(t/r*100);
   if(!rings.has(u))rings.set(u,new T.TorusGeometry(1,u/100,8,small?24:40));
   batch(rings.get(u),m,c,x,y,z,r,r,r,a==='y'?[pi/2,0,0]:a==='x'?[0,pi/2,0]:null);
 }
 function beam(x1,y1,z1,x2,y2,z2,r,c,m=paint,square=false) {
   const v=V(x2-x1,y2-y1,z2-z1),len=v.length(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize());
   batch(square?cube:disc,m,c,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,r,len,r,q);
 }
 function hose(points,r,c=rubber) {
   const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
   const path=curve.getPoints(16);
   for(let i=1;i<path.length;i++)beam(...path[i-1].toArray(),...path[i].toArray(),r,c,mat);
 }
 function dynamic(g,m,x,y,z,w,h,d,rot) {
   const mesh=new T.Mesh(g,m);
   scene.add(mesh);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);if(rot)mesh.rotation.set(...rot);
   return mesh;
 }
 const tex=(w,h,draw)=>{
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   draw(canvas.getContext('2d'),w,h);
   const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
 };
 const gradient=tex(128,128,ctx=>{
   const gr=ctx.createRadialGradient(64,64,0,64,64,64);
   gr.addColorStop(0,'#fff');gr.addColorStop(.5,'rgba(255,255,255,.40)');gr.addColorStop(1,'rgba(255,255,255,0)');
   ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);
 });
 const shadow=new T.MeshBasicMaterial({map:gradient,transparent:true,depthWrite:false,opacity:.91,color:0x020406});
 function ground(x,z,w,h,y=.014){batch(flat,shadow,0xffffff,x,y,z,w,h,1,[-pi/2,0,0])}
 const optics=new Map();
 function label(x,y,z,w,h,title,bg='#102535',fg='#f5f3da',size=.58,rotation=[0,0,0]) {
   let key=[title,bg,fg,size,Math.round(10*w/h)].join('/');
   if(!optics.has(key)) {
     const map=tex(Math.max(96,Math.min(1024,Math.round(160*w/h))),160,(g,W,H)=>{
       g.fillStyle=bg;g.fillRect(0,0,W,H);
       if(title==='stripes'){
         g.fillStyle='#171923';for(let i=-80;i<W;i+=122){g.beginPath();g.moveTo(i,0);g.lineTo(i+54,0);g.lineTo(i+120,H);g.lineTo(i+66,H);g.fill()}
       }else{
         g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='bold '+(Math.max(.68,size)*H)+'px Arial,sans-serif';
         g.fillText(title,W/2,H*.535,W*.91);
       }
     });
     optics.set(key,new T.MeshBasicMaterial({map,toneMapped:false}));
   }
   batch(flat,optics.get(key),0xffffff,x,y,z,w,h,1,rotation);
 }
 function lamp(x,y,z,color,size) {
   const sprite=new T.Sprite(new T.SpriteMaterial({color,map:gradient,blending:T.AdditiveBlending,opacity:.5,depthWrite:false,toneMapped:false}));
   sprite.position.set(x,y,z);sprite.scale.setScalar(size);scene.add(sprite);return sprite;
 }
 const pmrem=new T.PMREMGenerator(renderer),studio=new RoomEnvironment(),env=pmrem.fromScene(studio,.03);
 studio.dispose();pmrem.dispose();scene.environment=env.texture;scene.environmentIntensity=enhanced?.53:.34;
 scene.background=new T.Color(0x5f778b);
 scene.fog=new T.FogExp2(0x395869,.016);
 const hemi=new T.HemisphereLight(0xb8d8f3,0x8f6136,enhanced?.86:.62);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffe5bc,3.2);sun.position.set(-2,14,10);sun.target.position.set(5,0,-1);scene.add(sun,sun.target);
 sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);
 Object.assign(sun.shadow.camera,{left:-22,right:22,bottom:-20,top:20,near:.25,far:42});sun.shadow.bias=-.00028;sun.shadow.normalBias=.014;
 const edge=new T.DirectionalLight(0xb7dbff,1.12);edge.position.set(-4,5,-8);scene.add(edge);
 // The standalone engineering exercises retain their original lighting unless a
 // plant-manager simulated hour is supplied. Night work has electric high bays.
 const overhead=new T.DirectionalLight(0xffefd8,0);overhead.position.set(4,18,5);scene.add(overhead)
 const dayWindow=new T.Color(0xffffff),nightWindow=new T.Color(0x122b49),warmWindow=new T.Color(0xe5ba91)
 const dayBackground=new T.Color(0x86b6d7),nightBackground=new T.Color(0x101c30)
 const dayFog=new T.Color(0x395869),nightFog=new T.Color(0x1b293b)
 const workLights=[]
 let lastLighting=''
 function updateLighting(state){
  if(!Number.isFinite(state.lightingHour))return
  const lighting=shiftLighting(state.lightingHour,state.lightingWeather||'Clear'),key=Math.round(lighting.hour*60)+'|'+lighting.weather
  if(key===lastLighting)return;lastLighting=key
  const {light,darkness,twilight,artificial}=lighting
  scene.background.copy(nightBackground).lerp(dayBackground,light)
  scene.fog.color.copy(nightFog).lerp(dayFog,light)
  sun.intensity=lighting.interiorSun;sun.color.set(0xffe8c9).lerp(new T.Color(0xffc68e),twilight*.85)
  hemi.intensity=lighting.interiorAmbient;hemi.color.set(0xb3c2e0).lerp(new T.Color(0xd1e9ff),light)
  edge.intensity=.35+light*.78;overhead.intensity=.30+artificial*lighting.interiorFill
  scene.environmentIntensity=.24+light*(enhanced?.29:.20)
  windowLight.color.copy(nightWindow).lerp(dayWindow,light).lerp(warmWindow,twilight*.18)
  highBay.color.set(0xd2deea).lerp(new T.Color(0xffffff),artificial)
  for(const lamp of workLights)lamp.intensity=(.75+artificial*.65)*lamp.userData.baseIntensity
 }

 const sparkLight=new T.PointLight(0xff6e17,5,4);sparkLight.position.set(.23,1.78,.22);scene.add(sparkLight);
 // Stained concrete, expansion joints, painted access lanes.
 const pavement=tex(512,512,(g,W,H)=>{
   const pixels=g.createImageData(W,H);
   for(let y=0;y<512;y++)for(let x=0;x<512;x++){
     const p=(512*y+x)*4;let value=93+rand()*14+3*Math.sin(x*.05+y*.018)+3*Math.cos(y*.09);
     if(x<2||y<2)value-=29;
     pixels.data.set([value-15,value-3,value+1,255],p);
   }g.putImageData(pixels,0,0);
   for(let i=0;i<200;i++){g.fillStyle='rgba(12,18,22,.075)';g.fillRect(rand()*512,rand()*512,rand()*9,rand()*5)}
   for(let i=0;i<80;i++){g.strokeStyle='rgba(24,31,35,.05)';g.beginPath();g.arc(rand()*512,rand()*512,rand()*50,.4,4.6);g.stroke()}
 });
 pavement.wrapS=pavement.wrapT=T.RepeatWrapping;pavement.repeat.set(16,8);
 const paving=new T.MeshStandardMaterial({map:pavement,roughness:.67,metalness:.21});
 batch(flat,paving,0xffffff,4,0,0,80,40,1,[-pi/2,0,0]);
 for(const z of [-7.2,-3,-2.8,2.35,4.5]){
   box(4,.009,z,75,.01,.078,gold);
   if(z===4.5||z===-3)for(let i=-24;i<35;i+=3)box(i,.009,z+.17,1.7,.011,.045,cream);
 }
 for(let i=-20;i<30;i+=6){
   for(let j of [-1,1])box(i,.012,3.45+j*.18,.56,.012,.113,cream,paint,[0,j*.72,0]);
 }
 // Trusses, shed envelope and daylight glazing. Keep open space over the front aisle for the orbit camera.
 for(let i=-26;i<=34;i+=6){
   box(i,5,-11,5.99,10,.22,slate,mat);
   box(i,1.1,-10.86,6,2.2,.12,blue);
   for(let j=0;j<15;j++)box(i-2.85+.4*j,4.95,-10.86,.052,5.4,.12,grey);
   box(i,6.2,-10.68,5.74,2.4,.12,0xc1e9ff,windowLight);
   for(let j=1;j<8;j++)box(i-2.85+.71*j,6.2,-10.59,.055,2.44,.13,navy);
   for(let j of [-1,0,1])box(i,6.2+j*1.2,-10.56,5.86,.087,.13,navy);
   box(i-3,4.88,-9.86,.35,9.75,.31,blue);
   for(let j of [-1,1])box(i-3,5,-9.86+j*.2,.52,10,.078,navy);
   box(i-3,.85,-9.62,.51,1.7,.1,yellow);
   for(let j of [8.7,9.75])box(i,j,-1,.19,.19,20,navy);
   for(let j=0;j<19;j++)beam(i,8.7+(j%2),-10.5+j,i,9.7-(j%2),-9.5+j,.1,navy,paint,true);
   for(let j of [-7,-2,3,8]){
     box(i,9.9,j,6,.19,.15,slate);
     box(i,8,j,3.7,.2,.35,dark);
     box(i,7.87,j,3.6,.064,.31,0xf6ffff,highBay);
     for(let u of [-1,1])cyl(i+u*1.5,8.94,j,.012,1.82,'y',rubber);
   }
 }
 for(const x of [-29,37]){
   box(x,5,-1,.2,10,22,grey);
   for(let i=-9;i<10;i+=4){
     box(x-Math.sign(x)*.22,6.2,i,.12,2.4,3.4,0xe9f7ff,windowLight);
     for(let k of [-1,0,1]) box(x-Math.sign(x)*.32,6.2,i+k,.1,2.4,.07,slate);
   }
 }
 for(let j=0;j<5;j++)cyl(4,2.7+j*.32,-9.38,.11,65,'x',j%2?grey:steel);
 batch(flat,mat,0x2e475a,3,10.1,-1,68,24,1,[pi/2,0,0]);
 function handrail(x1,x2,y,z,h=1) {
   const count=Math.ceil((x2-x1)/1.45);
   for(let i=0;i<=count;i++){
     const x=x1+(x2-x1)*i/count;
     cyl(x,y+h*.5,z,.034,h,'y',yellow,paint);
     box(x,y+.1,z,.088,.21,.086,navy);
   }
   for(let k of [1,.5])cyl((x1+x2)/2,y+h*k,z,.033,x2-x1,'x',yellow,paint);
   box((x1+x2)/2,y+.064,z,x2-x1,.12,.06,gold);
 }
 for(let i=-27;i<=31;i+=6){
   box(i,2.3,-8.48,6,.21,1.4,blue);box(i,1.1,-8.29,.23,2.2,.23,navy);
   for(const s of [-1,1])beam(i,1,-8.29,i+s*1.25,2.25,-8.29,.1,navy,paint,true);
 }
 handrail(-30,34,2.42,-7.8);
 for(let i=-27;i<=31;i+=6){
   box(i,4.95,-6.95,.36,9.9,.38,navy);
   box(i,.87,-6.95,.43,1.74,.45,gold);
   label(i,3.68,-6.737,.55,.44,'B'+((i+33)/6),'#ffd049','#09141b',.74);
 }
 // Loading dock and parked lift truck.
 for(const z of [-4,3.5]){
   box(-28.86,2.15,z,.12,4.3,5.5,slate);
   for(let j=1;j<20;j++)box(-28.76,j*.21,z,.094,.034,5.45,navy);
   for(let j of [-1,1]) {
     box(-28.72,2.35,z+2.87*j,.26,4.7,.17,navy);
     cyl(-28.16,.65,z+2.87*j,.108,1.3,'y',yellow,paint);
     for(let k=0;k<3;k++)cyl(-28.16,.69+k*.219,z+2.87*j,.112,.11,'y',rubber);
   }
   label(-28.71,3.31,z,2.28,.668,z<0?'BAY 01':'BAY 02','#ffb916','#101924',.68,[0,pi/2,0]);
 }
 const truck=new T.Group(),spokes=[]
 scene.add(truck)
 let liftLamp
 liftParts((x,y,z,w,h,d,color,kind)=>{
  const round=kind==='wheel'||kind==='hub'
  const material=kind==='lamp'?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.66})
  const part=new T.Mesh(round?tube:cube,material)
  part.position.set(x,y,z)
  if(round){part.rotation.x=pi/2;part.scale.set(w/2,d,h/2)}
  else part.scale.set(w,h,d)
  if(kind==='lamp')liftLamp=part
  if(kind==='spoke')spokes.push(part)
  part.castShadow=true
  truck.add(part)
 })
 const contact=new T.Mesh(flat,shadow)
 contact.rotation.x=-pi/2;contact.position.y=.024;contact.scale.set(4.4,2.4,1);truck.add(contact)
 const forkX=-17.67;
 ground(forkX,.21,5.78,3.13);
 box(forkX,.66,.21,2.046,.586,1.15,gold);
 box(forkX-.834,1.029,.21,.413,.311,1.158,orange);
 box(forkX-.358,1.137,.21,.21,.58,.7,dark);
 box(forkX,2.09,.21,1.55,.135,1.246,gold);
 for(let j of [-1,1]){
   for(let k of [-1,1]){
     cyl(forkX+.712*k,.351,.21+.551*j,.352,.21,'z',rubber,mat);
     cyl(forkX+.712*k,.351,.21+.663*j,.178,.045,'z',slate);
     box(forkX+.703*k,1.463,.21+.545*j,.077,1.177,.08,navy);
   }
   box(forkX+1.094,1.196,.21+j*.34,.126,2.29,.127,navy);
   box(forkX+1.72,.083,.21+j*.34,1.28,.078,.154,steel,metal);
 }
 box(forkX+1.092,.768,.21,.13,.12,1.13,navy);
 // Traveling crane with end truck, dual beams, trolley, hook block, lifting cables.
 for(let z of [-7,-5.82]){
   box(3,5.9,z,66,.61,.35,gold);
   for(let j of [-1,1])box(3,5.91+j*.295,z,66,.064,.46,yellow);
   for(let i=-26;i<=34;i+=2)box(i,5.92,z+.203,.048,.58,.066,0xc58608);
 }
 for(const x of [-17,3,23]){
   label(x,5.91,-5.59,3.76,.49,'BRIDGE 02    /    16 t','#ffbd17','#212a31');
 }
 const hx=-5.6;
 box(hx,6.41,-6.3,2.45,.45,1.89,navy);box(hx,6.8,-6.28,1.62,.4,1.4,yellow);
 for(let j of [-1,1]){
   cyl(hx+j*.95,6.39,-5.48,.17,.15,'z',dark);
   beam(hx+j*.34,6.27,-5.31,hx+j*.23,4.23,-5.31,.022,rubber);
 }
 box(hx,4.16,-5.31,.75,.5,.46,gold);
 label(hx,4.17,-5.07,.74,.41,'stripes','#ffaf14');
 hoop(hx,3.65,-5.31,.21,.072,'z',dark);
 for(let j of [-1,1])beam(hx,3.58,-5.31,hx+.68*j,2.07,-5.31,.026,dark);
 // Stock racks and finished bundles
 function coil(x,y,z,r,w,outer=steel) {
   cyl(x,y,z,r,w,'z',outer);
   for(let j of [-1,1]){
     const f=z+j*(w/2+.003);
     cyl(x,y,f,r*.34,.018,'z',rubber,mat);
     hoop(x,y,f+.01,r*.345,.018,'z',chrome);
     for(let q=0;q<6;q++)hoop(x,y,f,r*(.4+.115*q),r*.006,'z',grey);
   }
   for(const j of [-.3,.3])cyl(x,y,z+j*w,r+.007,.043,'z',dark);
   ground(x,z,r*3,w*2.2);
 }
 for(let i=0;i<6;i++){
   let x=-15.8+i*2.15;box(x,.12,-4.5,2.08,.24,1.8,navy);
   coil(x,1.17,-4.5,.96,1.33);
   if(i<3)coil(x+1.08,2.8,-4.5,.96,1.33);
 }
 for(let i=-23;i<31;i+=9){
   if(i<0&&i>-16)continue;
   const rackZ=i===22?-.82:0;
   for(let j=0;j<3;j++)for(let k=0;k<5-j;k++){
     let y=.39+j*.315,z=-5.46+k*.36+j*.18+rackZ;
     cyl(i,y,z,.177,5.5,'x',steel);for(const a of [-1,1])cyl(i+2.755*a,y,z,.145,.011,'x',dark,mat);
   }
   for(let k of [-1.72,1.72])box(i+k,.13,-4.75+rackZ,.2,.24,2,0xa17045);
   ground(i,-4.75+rackZ,8,3.3);
 }
 const Y=1.46;
 const blink=new T.MeshBasicMaterial({color:0x40ffae,toneMapped:false});
 const screens=[];
 function feet(x,z,w,d){
   ground(x,z,w*1.62,d*1.8);
   box(x,.09,z,w,.16,d,navy);
   for(let i of [-1,1])for(let j of [-1,1]){
     const xx=x+i*(w*.5-.15),zz=z+j*(d*.5-.15);
     box(xx,.18,zz,.23,.1,.22,grey,metal);
     cyl(xx,.253,zz,.061,.07,'y',steel,metal,disc);
   }
 }
 function bed(x,z,w,d=1.54,c=blue,h=.92){
   feet(x,z,w+.25,d+.18);
   box(x,h/2+.08,z,w,h-.13,d-.16,c);
   box(x,h-.005,z,w+.058,.096,d,slate,metal);
   for(let i of [-.41,.41])box(x,h+.044,z+i*d,w+.068,.06,.105,steel,metal);
   const n=Math.ceil(w/.89);
   for(let i=0;i<n;i++){
     const xx=x-w/2+(i+.5)*w/n;
     box(xx,h*.55,z+d/2-.057,w/n-.04,h-.29,.052,navy);
     box(xx,h*.55,z+d/2-.024,w/n-.068,h-.326,.036,c);
     for(let j=0;j<4;j++)box(xx,h*.53+j*.047,z+d/2,.46*w/n,.023,.02,dark);
     for(let j of [-1,1])cyl(xx+j*(w/n*.5-.097),h*.32,z+d/2,.024,.024,'z',steel,metal,disc);
   }
 }
 function nut(x,y,z,r=.036){cyl(x,y,z,r,.04,'z',chrome,metal,disc)}
 function stack(x,y,z) {
   cyl(x,y+.16,z,.025,.32,'y',grey);
   for(let j=0;j<3;j++){
     cyl(x,y+.33+j*.11,z,.056,.114,'y',rubber);
     if(j===2)dynamic(tube,blink,x,y+.34+j*.11,z,.06,.086,.06);
     else cyl(x,y+.34+j*.11,z,.057,.086,'y',j?0xe89818:0xd73e18);
   }
 }
 function panel(x,z,id,tag) {
   // Industrial HMI in a sloped cabinet with E-stop, jog and keyed selector.
   ground(x,z,.98,.73);
   box(x,.08,z,.56,.16,.48,slate);
   box(x,.55,z,.29,1,.26,blue);
   box(x,1.26,z,.76,.62,.36,0x839a9f);
   box(x,1.26,z+.188,.696,.57,.04,dark);
   label(x,1.46,z+.21,.67,.114,tag,'#1c313e','#e9efeb',.76);
   const map=tex(512,168,()=>{});
   screens.push({id,map});
   dynamic(flat,new T.MeshBasicMaterial({map,toneMapped:false}),x,1.258,z+.211,.615,.23,1);
   for(let j=0;j<4;j++){
     const xx=x-.24+j*.15;
     cyl(xx,1.062,z+.214,.046,.04,'z',j===0?yellow:grey);
     cyl(xx,1.062,z+.24,j===0?.038:.027,.045,'z',[red,green,cream,slate][j],j===1?lit:paint);
   }
   hose([[x-.12,1.05,z],[x-.31,.78,z+.03],[x-.24,.21,z+.02],[x-.15,.035,z-.29]],.022);
   stack(x+.27,1.53,z-.07);
 }
 function spinner(x,y,z,r,plane='z',tone=yellow,kind='roll'){
   const g=new T.Group();scene.add(g);g.position.set(x,y,z);
   if(plane==='x')g.rotation.y=pi/2;
   else if(plane==='y')g.rotation.x=pi/2;
   const bar=new T.Mesh(cube,paint.clone());bar.material.color.setHex(tone);bar.scale.set(r,.11*r,.024);bar.position.x=r*.48;
   const pivot=new T.Group();pivot.add(bar);g.add(pivot);wheels.push({pivot,kind});
 }
 function handwheel(x,y,z,r=0.184,c=red,kind='force'){
   hoop(x,y,z,r,.027,'z',c,paint);
   for(let k=0;k<3;k++)beam(x,y,z,x+Math.cos(k*tau/3)*r,y+Math.sin(k*tau/3)*r,z,.015,slate,metal);
   cyl(x,y,z,.042,.12,'z',chrome);spinner(x,y,z+.03,r,'z',c,kind);
 }
 function motor(x,y,z,r=.34,len=1) {
   cyl(x,y,z,r,len,'z',petrol,paint);
   for(let i=0;i<12;i++){
     let a=tau*i/12;box(x+r*Math.cos(a),y+r*Math.sin(a),z,r*.23,r*.06,len*.8,blue,paint,[0,0,a]);
   }
   for(let s of [-1,1])cyl(x,y,z+s*len*.44,r*1.06,.086,'z',blue,paint);
   cyl(x,y,z+len*.5,r*.86,.06,'z',slate);
   cyl(x,y,z+len*.55,r*.65,.11,'z',grey);
   box(x,y+r+.04,z,.24,.12,.28,blue);
 }
 function guard(x,z,w,h=1.15){
   for(let i of [-1,1])box(x+i*w/2,h/2,z,.057,h,.067,gold);
   for(let y of [.11,h])box(x,y,z,w,.061,.06,gold);
   if(!small){
     for(let i=.12;i<w;i+=.125)box(x-w/2+i,h*.52,z,.009,h-.15,.009,navy);
     for(let y=.18;y<h;y+=.13)box(x,y,z,w,.009,.009,navy);
   }
   label(x,h-.2,z+.022,.47,.161,'KEEP CLEAR','#ffbd21','#161d20',.46);
 }
 // Pay-off cradle, expanding mandrel and sheet stock.
 bed(-10,0,2.5,2.1,blue,.61);
 box(-10,1.13,-.92,1.19,1.79,.5,petrol);
 cyl(-10,1.63,0,.4,2.36,'z',slate);
 coil(-10,1.63,0,1.39,1.43);
 for(let i=0;i<6;i++){
   let a=tau*i/6;
   box(-10+.345*Math.cos(a),1.63+.345*Math.sin(a),.827,.26,.34,.16,gold,paint,[0,0,a]);
 }
 cyl(-10,1.63,.961,.28,.36,'z',slate);cyl(-10,1.63,1.15,.201,.049,'z',steel);
 spinner(-10,1.63,1.19,.168,'z',gold,'coil');
 box(-8.3,Y,0,2.92,.023,1.39,chrome,metal);
 for(let i=0;i<3;i++)cyl(-8.48+i*.6,Y-.16,0,.14,1.71,'z',steel);
 guard(-9,1.34,2.6);panel(-10.89,1.45,'uncoiler','01   PAY-OFF');
 // Continuous curved strip transitioning from open flat to a closed seam.
 const verts=[],indices=[];
 for(let i=0;i<=40;i++){
   const p=i/40,arc=.015+p*3.118,r=.69/arc;
   for(let j=0;j<=24;j++){
     const a=arc*(2*j/24-1);
     verts.push(-7.2+p*5.82,Y-p*.21+r*(1-Math.cos(a)),r*Math.sin(a));
     const ix=25*i+j;
     if(i*j)indices.push(ix-26,ix-25,ix,ix-26,ix,ix-1);
   }
 }
 const strip=new T.BufferGeometry();strip.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 strip.setIndex(indices);strip.computeVertexNormals();
 const stripMat=metal.clone();stripMat.side=T.DoubleSide;stripMat.color.setHex(0xd6eff4);scene.add(new T.Mesh(strip,stripMat));
 bed(-4.8,0,5.61,1.88);
 for(let i=0;i<4;i++){
   let x=-7+i*1.47;
   motor(x,1.3,-1.54,.36,1.25);
   for(const j of [-1,1]){
     box(x,1.64,.83*j,.75,1.34,.3,petrol);
     box(x,1.62,.988*j,.544,1.1,.038,blue);
     for(let b of [-1,1])box(x+b*.274,1.6,.999*j,.05,1.13,.04,steel,metal);
   }
   box(x,2.34,0,.88,.18,2.11,petrol);
   for(let side of [-1,1]){
     let y=Y+side*(.254+.049*i);
     cyl(x,y,0,.225,2.23,'z',chrome);
     cyl(x,y,1.1,.184,.097,'z',slate);
     cyl(x,y,1.15,.106,.094,'z',steel);
     for(let j of [-1,1])cyl(x,y,j*(.62-i*.104),.268,.16,'z',grey);
     spinner(x,y,1.207,.095,'z',yellow);
     for(let j of [-1,1])nut(x+j*.195,y+.127,1.038);
   }
   for(let j of [-1,1]){
     cyl(x,2.5,j*.71,.099,.42,'y',grey);
     for(let k=0;k<4;k++)cyl(x,2.49+k*.05,j*.71,.118,.029,'y',steel);
     cyl(x,2.78,j*.71,.164,.095,'y',gold,paint);
     nut(x+.304*j,2.34,1.07);
   }
   hose([[x-.14,2.36,-.83],[x-.4,2.06,-1.33],[x-.38,.66,-1.03],[x+.38,.1,-1.32]],.04);
   label(x,2.34,1.057,.45,.148,'F0'+(i+1));
 }
 guard(-5.34,1.43,3.65);panel(-7.65,1.62,'forming','02   FORMING');
 // High-frequency seam welder, induction loops, ferrite core, return braids and seam crown.
 bed(-.54,0,2.62);box(-.49,1.61,-.96,1.35,1.72,.75,navy);
 box(-.48,2.17,-.98,1.57,.87,.88,petrol);
 box(-.5,2.27,-.31,.89,.27,1,slate);
 for(let j=0;j<4;j++) {
   const x=-.93+j*.249;
   hoop(x,Y,0,.356,.061,'x',copper);
   cyl(x,1.97,-.215,.04,.49,'y',copper);
   box(x,2.16,-.09,.15,.14,.21,copper,metal);
 }
 for(let k of [0,.13,.26])hose([[-1.34+k,1.3,-.5],[-1.75+k,2.78,-.81],[-.75,2.68+k,-1.36],[.21,1.67,-1.62]],.049,k===0?red:rubber);
 for(let i=0;i<6;i++)box(-.76+i*.11,2.19,-.526,.049,.38,.042,slate);
 cyl(11.74,Y,0,.216,26.4,'x',steel);
 cyl(12.29,Y+.211,0,.018,25.44,'x',grey);
 const bead=dynamic(tube,new T.MeshBasicMaterial({color:0xff9e35}),.94,Y+.219,.004,.022,.94,.022,axis('x'));
 const arc=dynamic(orb,new T.MeshBasicMaterial({color:0xffffc5,toneMapped:false}),.172,Y+.222,.019,.078,.048,.071);
 const glow=lamp(.18,Y+.235,.075,0xff6d13,2.50);
 const core=lamp(.18,Y+.24,.09,0xffce59,.67);
 const weldCable=[[.074,1.75,-.12],[-.01,2.14,-.28],[-.32,2.26,-.36]];hose(weldCable,.053,copper);
 panel(-1.47,1.32,'welder','03   HF WELD');
 label(-.4,.6,.794,1.2,.273,'HF   /   03','#ffc71e','#0e1722',.72);
 label(-.39,.334,.795,1.21,.136,'stripes','#ffb216');
 // Squeeze rollers, exposed threaded adjustment and paired slide housings.
 bed(1.56,0,1.56,1.79);
 for(const j of [-1,1]){
   const z=j*.51;
   cyl(.911,Y,z,.306,.38,'y',chrome);
   for(let k of [-1,1])cyl(.911,Y+k*.214,z,.393,.09,'y',steel);
   cyl(.911,1.82,z,.131,.27,'y',slate);
   cylinderCap(.911,1.982,z,.198);
   box(1.72,1.46,j*.71,.49,.94,.38,petrol);
   cyl(1.72,1.46,j*.86,.189,.54,'z',chrome);
   box(1.77,1.95,j*.69,.69,.145,.53,blue);
 }
 function cylinderCap(x,y,z,r){cyl(x,y,z,r,.087,'y',blue,paint);cyl(x,y+.068,z,r*.61,.062,'y',steel,metal,disc)}
 handwheel(1.72,Y,1.21,.26,red);
 panel(2.49,1.56,'squeeze','04   SQUEEZE');
 // Induction annealing skid with three heating zones.
 bed(3.95,0,2.69);
 for(let i=0;i<9;i++){
   const x=2.79+i*.277;
   hoop(x,Y,0,.34,.078,'x',copper);
   if(i%4===0){hoop(x,Y,0,.41,.089,'x',gold,paint);box(x,1.04,0,.211,.18,.53,blue)}
 }
 const furnaceLight=lamp(3.97,Y,.31,0xff4719,2.07);
 const heat=dynamic(tube,new T.MeshBasicMaterial({color:0xf76b26}),3.93,Y,0,.219,2.97,.219,axis('x'));
 box(3.91,2.047,0,2.77,.148,1.44,slate);
 for(let i=0;i<6;i++)box(2.83+i*.424,2.148,0,.31,.071,1.27,steel,metal);
 for(let j of [-1,1])box(3.9,1.51,j*.731,2.81,.988,.04,0xffffff,glass);
 label(3.913,2.05,.726,1.66,.146,'DANGER   /   HOT SURFACE','#f38814','#101924',.74);
 guard(4.038,1.207,2.67);panel(5.791,1.55,'annealer','05   ANNEAL');
 // Spray manifold, return trough and runout rollers.
 bed(7.86,0,4.37,1.57,blue,.82);
 box(7.891,.977,0,4.51,.296,1.61,steel,metal);
 box(7.89,1.14,0,4.35,.032,1.52,0x356f86);
 for(let i=0;i<7;i++)cyl(5.95+i*.628,1.144,0,.108,1.85,'z',steel);
 for(let i=0;i<2;i++){
   const z=i?-.44:.45;
   cyl(7.86,2.115,z,.079,3.462,'x',0x2083ad,paint);
   for(let j of [-1,1])cyl(7.86+j*1.7,1.6,z,.081,1.092,'y',0x2678ad,paint);
   for(let j=0;j<9;j++){
     const x=6.37+j*.371;
     beam(x,2.098,z,x,1.98,z*.71,.036,0xba6916,metal);
     for(let k=0;k<3;k++)beam(x,1.98,z*.71,x+(k-1)*.1,1.58,z*.31,.006,0x95dce8,lit);
   }
 }
 handwheel(6.15,1.821,.756,.132,red,'flow');panel(9.57,1.56,'cooling','06   WATER');
 // Flying cut-off saw, track carriage and interlocked polycarbonate cover.
 bed(11.81,0,2.74,1.88);
 for(const j of [-1,1]){
   box(11.8,1.1,j*.61,2.62,.17,.18,steel,metal);
   box(11.85,1.86,j*.77,2.49,1.37,.04,0xffffff,glass);
   for(const x of [10.6,13.1])box(x,1.82,j*.77,.082,1.566,.082,gold);
   box(11.85,2.55,j*.77,2.53,.079,.084,gold);
 }
 box(11.79,2.15,-.479,1.69,.46,.656,petrol);
 const blade=dynamic(tube,metal.clone(),11.82,2.006,0,.567,.033,.567,axis('x'));
 const sawMat=paint.clone();sawMat.color.setHex(orange);
 const cover=dynamic(cube,sawMat,11.82,2.376,0,.38,.607,1.27);
 label(11.84,1.29,.808,1.86,.172,'stripes','#fbb81a');
 guard(11.824,1.188,2.388);panel(10.154,1.505,'saw','07   CUTOFF');
 // CNC threader: chuck, jaws, cross slide, saddle, cutting tool, chip trough, formed thread.
 bed(15.565,0,3.92,1.95,petrol,.849);
 box(14.215,1.41,0,.97,1.21,1.61,petrol);
 cyl(14.79,Y,0,.57,.46,'x',navy);
 cyl(15.063,Y,0,.531,.192,'x',chrome);
 cyl(15.153,Y,0,.408,.053,'x',slate);
 const chuck=new T.Group();scene.add(chuck);chuck.position.set(15.213,Y,0);
 for(let j=0;j<3;j++){
   const a=j*tau/3,m=new T.Mesh(cube,metal);
   m.rotation.x=a;m.scale.set(.183,.322,.132);m.position.set(.001,.388*Math.cos(a),.388*Math.sin(a));chuck.add(m);
 }
 for(let i=0;i<31;i++)hoop(15.411+i*.034,Y,0,.22,.014,'x',chrome);
 for(let j=0;j<2;j++)cyl(16.124,.987,j*.8-.357,.098,2.64,'x',chrome);
 box(16.56,1.047,.5,1.116,.316,1.275,navy);
 const slide=dynamic(cube,metal.clone(),16.295,1.299,.685,.73,.237,.697);
 const bit=dynamic(cube,sawMat,16.033,1.437,.426,.102,.117,.512);
 handwheel(16.74,1.001,1.231,.176,red,'feed');
 panel(14.131,1.441,'lathe','08   THREAD');
 // Powder booth, application heads and film.
 bed(19.78,0,3.64,1.827,blue,.903);
 for(let x of [18.15,21.44]){
   hoop(x,Y,0,.473,.122,'x',petrol,paint);
   for(let j of [-1,1])box(x,1.78,j*.8,.092,1.78,.094,gold);
 }
 box(19.789,2.66,0,3.748,.275,1.961,cream);
 cyl(19.78,3.07,0,.34,.676,'y',steel);
 cyl(19.78,3.71,0,.38,.72,'y',grey);
 hose([[19.78,3.875,0],[19.78,4.29,-.05],[19.78,4.49,-1.21],[19.78,4.49,-7.45]],.283,grey);
 for(let i=0;i<5;i++){
   box(18.483+i*.634,2.155,0,.19,.692,.173,petrol);
   cyl(18.483+i*.634,1.913,0,.123,.262,'y',grey);
 }
 box(19.74,1.67,.844,3.21,1.62,.042,0xffffff,glass);
 label(19.783,2.655,.989,2.533,.222,'COATING   /   BOOTH 09');
 const film=dynamic(tube,paint.clone(),22.377,Y,0,.219,5.42,.219,axis('x'));
 panel(21.45,1.41,'coating','09   COATING');
 // In-line inspection frame with laser planes, references, digital calliper displays.
 bed(23.92,0,3.321,1.52);
 for(let i=0;i<4;i++){
   const x=22.524+i*.94;
   cyl(x,1.106,0,.128,1.531,'z',steel);
   if(i===0||i===3)continue;
   for(let j of [-1,1])box(x,1.593,j*.566,.215,1.311,.221,petrol);
   box(x,2.27,0,.4,.26,1.46,cream);
   box(x,2.017,0,.27,.331,.39,blue);
   hoop(x,Y,0,.225,.012,'x',i===1?0xff3140:0x71ffff,lit);
   box(x,1.761,0,.018,.184,.261,i===1?0xff3140:0x93fff8,lit);
   box(x,1.512,.415,.14,.079,.366,steel,metal);
 }
 cyl(25.088,Y,0,.198,.017,'x',dark,mat);
 panel(23.5,1.27,'inspection','10   GAUGE');
 // Blending station with pigment hopper and weighed samples. Lab has a two-column test press.
 const sample=dynamic(tube,metal.clone(),24.632,1.622,-3.57,.054,.556,.054)
 const scan=dynamic(cube,new T.MeshBasicMaterial({color:0x45ffcf}),0,0,0,1,1,1)
 const mixer=dynamic(cube,paint.clone(),18.574,1.647,-3.57,.296,.043,.051)
 mixer.material.color.setHex(0xf2ad38)
 for(let [x,id,tag] of [[18.35,'bench','11   BLENDING / g'],[25.03,'lab','12   TEST LAB']]){
   const z=-3.57;
   ground(x,z,4,2);
   for(let j of [-1,1])for(let k of [-1,1])box(x+j*1.45,.46,z+k*.517,.095,.924,.09,slate);
   box(x,.26,z,2.92,.082,1.04,petrol);
   box(x,.985,z,3.25,.13,1.398,cream);
   box(x,1.761,z-.79,3.25,1.523,.085,navy);
   label(x,2.347,z-.732,2.48,.223,tag,'#213741','#f5f0df',.738);
   box(x,2.566,z-.29,3.39,.091,1.174,blue);
   box(x,2.509,z+.062,2.916,.012,.09,0xe5ffff,lit);
   panel(x+1.17,z+.63,id,tag);
   if(id==='lab'){
     box(x-.396,1.121,z,1.047,.128,.65,blue);
     box(x-.396,2.072,z,1.047,.16,.65,petrol);
     for(let j of [-1,1]){
       cyl(x-.396+j*.369,1.622,z,.047,.906,'y',chrome);
       cyl(x-.398,1.622+j*.331,z,.171,.182,'y',grey);
     }

     for(let j=0;j<3;j++)cyl(x-1.288,1.081+j*.059,z,.031,.447,'x',steel);
   }else{
     const pigments=[0x1499b7,0xe89723,0xb23e2a];
     for(let i=0;i<3;i++){
       const p=x-1.24+i*.42;
       cyl(p,1.329,z,.164,.497,'y',cream,paint);
       cyl(p,1.357,z,.169,.227,'y',pigments[i],paint);
       cyl(p,1.618,z,.174,.069,'y',navy);
     }
     box(x+.224,1.125,z,.713,.134,.73,grey);
     cyl(x+.224,1.242,z,.25,.047,'y',steel);
     cyl(x+.224,1.442,z,.174,.36,'y',chrome);
     cyl(x+.224,1.621,z,.17,.023,'y',0x5e83a0,paint);
   }
 }
 // Open-top scrap tote and ejected pipe.
 for(let x of [12.64,26.29]){
   const z=1.62;
   ground(x,z,2.5,2);
   box(x,.181,z,1.312,.132,.948,rubber);
   for(let i of [-1,1]){
     box(x,.48,z+.464*i,1.34,.541,.08,orange);
     box(x+.66*i,.48,z,.065,.541,1,orange);
     for(let j of [-1,1])cyl(x+.556*i,.119,z+.365*j,.079,.085,'z',rubber);
   }
   label(x,.48,z+.507,.82,.27,'SCRAP','#7c210e','#fff3da',.692);
   for(let j=0;j<3;j++)cyl(x,.365+j*.082,z+.24-.214*j,.126,1.22,'x',grey);
 }
 const reject=dynamic(tube,metal.clone(),12.64,1.77,.5,.14,.938,.14,axis('x'));
 // Bund services, process pipes and access stairs.
 for(let i=-19;i<28;i+=5){
   if(i===16||i===21||i===26)continue;
   bed(i,-2.461,1.58,.744,slate,1.79);
   label(i,1.41,-2.073,.524,.24,'440 V','#ffcb13','#181c22');
   for(let j of [-1,1])hose([[i+j*.48,.18,-2.79],[i+j*.43,.044,-3.08],[i+j*.62,.06,-3.55],[i+j*.44,.081,-4.03]],.046);
 }
 for(let side of [-1,1]){
   beam(-1.04,3.32,-7.55+side*.54,3.14,.942,-7.55+side*.54,.046,yellow);
   beam(-1.04,2.41,-7.55+side*.54,3.14,.061,-7.55+side*.54,.12,blue,paint,true);
   for(let j=0;j<5;j++)cyl(-.91+j*.97,2.732-j*.551,-7.55+side*.54,.039,.91,'y',gold,paint);
 }
 for(let j=0;j<13;j++)box(-1.04+j*.33,2.36-j*.18,-7.55,.381,.07,1.21,grey);
 // The unified campaign has its own richer interior dressing. It does not alter
 // the original DOE lab layout or machine models when enhanced is false.
 let overheadTrolley=null,overheadHook=null,overheadCoil=null,finishedSample=null,workOrderScreen=null,shiftLamp=null,coilCar=null,coilCarLoad=null,accumulatorRoll=null,runoutPipe=null,transferPipe=null,bundlePipes=[],handlingRollers=[]
 if(enhanced){
   // Continuous overhead crane rails, cross-girder, service platforms and electrical feeds.
   for(const z of [-5.7,4.8]){box(3,7.52,z,63,.24,.30,gold);box(3,7.72,z,63,.08,.16,navy);for(let x=-27;x<35;x+=6){box(x,6.8,z,.24,1.5,.24,blue);box(x,7.35,z,.42,.25,.5,navy)}}
   box(-16,7.66,-.45,.75,.65,10.7,gold);box(-17.05,7.66,-.45,.75,.65,10.7,gold);box(-16.55,7.83,-.45,1.65,.11,10.7,navy);label(-16.55,7.38,4.91,1.9,.30,'CRANE 01','#f7bc12','#192932',.7);
   overheadTrolley=new T.Group();overheadTrolley.position.set(-16.5,7.16,-4.6);scene.add(overheadTrolley);
   const trolleyBlock=(w,h,d,x,y,z,color)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,metalness:.25,roughness:.55}));mesh.position.set(x,y,z);mesh.castShadow=true;overheadTrolley.add(mesh);return mesh}
   trolleyBlock(1.08,.46,.88,0,0,0,blue);trolleyBlock(.8,.17,.70,0,-.3,0,dark);trolleyBlock(.36,.12,.83,.65,.05,0,gold);
   overheadHook=trolleyBlock(.07,2.0,.07,0,-1.3,0,rubber);const hook=new T.Mesh(new T.TorusGeometry(.17,.035,7,16,Math.PI*1.6),new T.MeshStandardMaterial({color:gold,metalness:.55}));hook.position.set(0,-2.38,0);overheadTrolley.add(hook);
   const coilGeo=new T.CylinderGeometry(.62,.62,.7,28,1,true);overheadCoil=new T.Mesh(coilGeo,new T.MeshStandardMaterial({color:steel,metalness:.62,roughness:.35,side:T.DoubleSide}));overheadCoil.rotation.x=pi/2;overheadCoil.position.set(0,-2.75,0);overheadTrolley.add(overheadCoil);overheadCoil.visible=false;
   // Industrial lighting in the rear aisle, ducts and blue compressed-air headers.
   for(let x=-24;x<=30;x+=9){for(const z of [-6.1,5.5]){box(x,8.35,z,2.3,.22,.40,navy);box(x,8.20,z,2.18,.04,.31,0xeef9ff,highBay);}}
   const fill=new T.PointLight(0xd0eaff,48,20,1.8);fill.position.set(-5,7,2.8);scene.add(fill);const workLamp=new T.PointLight(0xffebc7,40,18,1.9);workLamp.position.set(14,6.7,-2.8);scene.add(workLamp);fill.userData.baseIntensity=48;workLamp.userData.baseIntensity=40;workLights.push(fill,workLamp);
   for(let x=-26;x<=30;x+=7){cyl(x,5.07,-8.98,.19,2.8,'x',0x7a919a,metal);cyl(x+1.4,5.07,-8.98,.22,.12,'x',slate,metal);beam(x,4.91,-9.0,x,3.75,-9.0,.05,blue,paint);}
   for(let x=-23;x<33;x+=8){cyl(x,3.8,-9.12,.06,2.8,'x',0x327bbb,paint);box(x,4.12,-9.12,.08,.65,.11,navy);}
   // Cable trays, safety isolation cabinets, extraction duct drops and
   // pipe hangers are fixed building details. Nothing inside alters production.
   for(let x=-25;x<34;x+=4){
     box(x,4.95,-6.53,3.82,.10,.46,slate,metal);box(x,4.98,-6.28,3.82,.24,.06,grey,metal);box(x,4.98,-6.78,3.82,.24,.06,grey,metal);
     for(let j=0;j<7;j++)box(x-1.7+j*.56,4.94,-6.53,.047,.07,.44,navy,metal);
     for(const z of [-6.4,-6.64])cyl(x,5.06,z,.035,3.82,'x',z<-6.5?blue:rubber,paint)
   }
   for(const x of [-12,-2,8,18,26]){
     // Wall-side emergency fixtures and cabinets: decorative locations only.
     box(x,1.37,-10.37,.78,.92,.27,0xb74430);box(x,1.41,-10.21,.62,.64,.10,0x713a2e);label(x,1.42,-10.145,.57,.38,'ALARM / PPE','#f6e5d6','#703320',.67);
     box(x+.58,1.24,-10.30,.26,.58,.23,red);cyl(x+.58,1.56,-10.30,.105,.08,'y',navy);beam(x+.68,1.50,-10.24,x+.76,1.12,-10.19,.025,rubber);
   }
   // Recessed line-side supply cabinet and spare-roll trays along rear service zone.
   for(const x of [-4,4,11,18,24]){
     box(x,.60,-4.2,1.24,1.2,.70,blue);box(x,1.22,-4.2,1.34,.105,.78,steel,metal);for(let i=0;i<3;i++){box(x,.23+i*.27,-3.83,1.1,.225,.035,0x425b68);box(x,.24+i*.27,-3.80,.25,.036,.035,chrome,metal)}
     for(const dx of [-.48,.48])for(const dz of [-.28,.28])cyl(x+dx,.115,-4.2+dz,.10,.10,'z',rubber,mat)
     for(const dx of [-.43,.43]){cyl(x+dx,1.38,-4.2,.14,.22,'z',steel,metal);cyl(x+dx,1.38,-4.063,.085,.021,'z',navy,mat)}
   }
   // Guarded machine access and a marked visitor walkway. Keep the visitor
   // corridor (z 4.85..5.6) free and all detail on the equipment side.
   for(const x of [-10.2,1.8,10.0,21.3]){
     for(const dx of [-.65,.65]){cyl(x+dx,.51,3.98,.075,1.02,'y',yellow);box(x+dx,.08,3.98,.22,.09,.22,navy);box(x+dx,1.02,3.98,.18,.09,.18,orange)}
     box(x,.94,3.98,1.30,.08,.08,gold);box(x,.45,3.98,1.30,.06,.06,gold);
     label(x,.021,4.22,1.30,.36,'STAND CLEAR','#f4bf20','#20292b',.7,[-pi/2,0,0]);
   }
   // Quality sample station on the equipment side, not on the visitor lane.
   box(22.1,.93,3.2,1.55,.10,.61,steel,metal);for(const dx of [-.62,.62])for(const dz of [-.22,.22])box(22.1+dx,.43,3.2+dz,.08,.86,.08,blue);
   box(22.1,.81,3.2,1.25,.08,.54,slate);for(let j=0;j<4;j++)cyl(21.69+j*.27,1.08,3.2,.112,.23,'z',steel,metal)
   label(22.1,.71,3.51,1.25,.28,'SAMPLE TRAY','#173847','#f7f8ed',.7);
   renderer.domElement.dataset.indoorDetails='service-trays,utility-cabinets,tool-carts,stand-clear,qa-tray';
   // Distinct marked storage and service zones, away from the modeled moving line.
   const rack=(x,z,color)=>{for(const dx of [-1.25,1.25])for(const dz of [-.4,.4])box(x+dx,1.5,z+dz,.088,3,.088,navy);for(let y=.4;y<=2.5;y+=.7){box(x,y,z,2.65,.08,.94,color);box(x,y-.08,z+.42,2.65,.11,.085,blue);for(let i=0;i<3;i++){box(x-.8+i*.8,y+.23,z,.60,.39,.7,0x9e8a6d,mat);box(x-.8+i*.8,y+.23,z+.36,.24,.16,.015,cream,lit)}}}
   rack(-23,-5.35,slate);rack(-18,-5.35,slate);rack(27,-6.05,0x78868b);
   for(const x of [-23,-18,27]){ground(x,x===27?-6.05:-5.35,3.0,1.8);}
   label(-23,3.18,-4.9,2.3,.30,'COIL ID / HEAT','#173847','#f7f8ed',.7);label(-18,3.18,-4.9,2.3,.30,'TOOLING CARTS','#173847','#f7f8ed',.7);label(27,3.18,-5.59,2.3,.30,'QA SAMPLES','#173847','#f7f8ed',.7);
   for(const x of [-10,7,23]){box(x,.88,-4.8,1.6,.09,.74,steel,metal);for(const dx of [-.69,.69])for(const dz of [-.31,.31])box(x+dx,.43,-4.8+dz,.095,.85,.095,blue);box(x,.70,-5.16,.65,.28,.07,navy);for(let i=0;i<3;i++){box(x-.4+i*.4,.96,-4.8,.21,.12,.24,orange);}}
   for(const [x,z,title] of [[-16,4.0,'MATERIAL IN'],[-3,4.0,'MILL 01'],[13,4.0,'INSPECTION'],[27,4.0,'FINISHED PIPE']]){label(x,.016,z,2.8,.53,title,'#1c6470','#f2f6f4',.65,[-pi/2,0,0]);}
   for(const x of [-17,8,26]){for(let j=0;j<5;j++)box(x+j*.31,.018,3.12,.17,.014,1.08,cream);box(x+.65,.019,3.7,1.6,.015,.06,gold);}
   // Exhaust hood and ducting over the weld bay; visual equipment only.
   box(-.35,3.55,-.85,2.1,.56,1.65,0x527181,paint);box(-.35,3.16,-.85,2.45,.28,1.9,slate,metal);cyl(-.35,4.02,-.85,.22,.82,'y',steel,metal);beam(-.35,4.38,-.85,-.35,4.8,-3.6,.22,steel,metal);beam(-.35,4.8,-3.6,-.35,4.8,-8.9,.22,steel,metal);for(const z of [-2.4,-4.8,-7.0])hoop(-.35,4.8,z,.235,.018,'z',navy,metal);
   // Marked work areas and visible but non-obstructing storage lanes.
   for(let x=-20;x<30;x+=5){box(x,.015,5.1,.11,.012,.65,cream);label(x,.019,5.65,1.12,.29,'WALKWAY','#35565e','#e5eae9',.65,[-pi/2,0,0]);}
   for(const [x,z] of [[-7,-4.1],[5,-4.0],[12,-4.1],[23,-4.0]]){ground(x,z,1.4,.7,.022);box(x,.32,z,.76,.62,.48,0x496977,paint);box(x,.66,z,.94,.10,.58,steel,metal);for(const dx of [-.31,.31])box(x+dx,.18,z+.27,.13,.20,.12,rubber,mat);}
   shiftLamp=dynamic(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0x59db9d,toneMapped:false}),-3.1,3.02,1.65,.22,.22,.22);box(-3.1,2.8,1.65,.11,.40,.11,navy);
   // Material-handling equipment common to modern ERW lines. The visuals are representative;
   // they use the existing material/production state, not a second accounting model.
   // Rail-guided coil car: loaded saddle travels toward the uncoiler, independent of cranes/forklifts.
   for(const z of [-.52,.52]){box(-16.4,.045,z,10.6,.095,.09,steel,metal);for(let x=-21;x<=-11;x+=.8)box(x,.025,z,.24,.05,.30,slate)}
   coilCar=new T.Group();coilCar.position.set(-19,0,0);scene.add(coilCar);const carPart=(w,h,d,x,y,z,color)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,metalness:.28,roughness:.48}));m.position.set(x,y,z);m.castShadow=true;coilCar.add(m);return m};carPart(2.25,.35,1.55,0,.30,0,blue);carPart(1.9,.22,1.55,0,.63,0,slate);for(const side of [-1,1]){const saddle=carPart(1.5,.20,.40,0,.77,side*.38,gold);saddle.rotation.x=side*.28;for(const x of [-.75,.75]){const wheel=new T.Mesh(new T.CylinderGeometry(.16,.16,.14,12),new T.MeshStandardMaterial({color:steel,metalness:.7}));wheel.rotation.x=pi/2;wheel.position.set(x,.18,side*.52);coilCar.add(wheel)}}carPart(.19,.15,.20,1.04,.46,.64,orange);
   const coilCarMat=new T.MeshStandardMaterial({color:steel,metalness:.65,roughness:.33,side:T.DoubleSide});coilCarLoad=new T.Group();coilCarLoad.position.y=1.62;coilCarLoad.rotation.x=pi/2;coilCar.add(coilCarLoad);const addCoil=(geo,mat)=>{const m=new T.Mesh(geo,mat);m.castShadow=true;coilCarLoad.add(m);return m};addCoil(new T.CylinderGeometry(.88,.88,1.20,32,1,true),coilCarMat);addCoil(new T.CylinderGeometry(.29,.29,1.20,24,1,true),new T.MeshStandardMaterial({color:dark,metalness:.4,side:T.DoubleSide}));for(const side of [-1,1]){const ring=addCoil(new T.RingGeometry(.29,.88,32),coilCarMat);ring.rotation.x=side*pi/2;ring.position.y=side*.6;}label(-16.5,.012,1.2,2.6,.4,'COIL CAR TRACK','#1d606a','#f5f8ef',.7,[-pi/2,0,0]);
   // Vertical-strip buffer/accumulator. This represents the entry buffer alongside the line.
   const ax=-8.1,az=-2.8;for(const dx of [-1,1])for(const dz of [-.43,.43])box(ax+dx,1.74,az+dz,.15,3.45,.15,blue);box(ax,3.45,az,2.2,.21,1.05,blue);box(ax,.26,az,2.4,.30,1.20,navy);for(const x of [-.8,0,.8]){cyl(ax+x,.60,az,.24,.83,'z',steel,metal);cyl(ax+x,3.05,az,.24,.83,'z',steel,metal);}
   const stripPath=new T.CatmullRomCurve3([V(ax-.82,.64,az),V(ax-.82,2.93,az),V(ax,3.12,az),V(ax+.82,2.93,az),V(ax+.82,.64,az)],false);const path=stripPath.getPoints(40);for(let j=1;j<path.length;j++){const a=path[j-1],b=path[j];beam(...a.toArray(),...b.toArray(),.066,chrome,metal,true)}
   accumulatorRoll=new T.Group();accumulatorRoll.position.set(ax,3.05,az+.53);scene.add(accumulatorRoll);for(let i=0;i<6;i++){const m=new T.Mesh(cube,new T.MeshStandardMaterial({color:i%2?gold:navy}));m.position.set(.15*Math.cos(i*pi/3),.15*Math.sin(i*pi/3),0);m.rotation.z=i*pi/3;m.scale.set(.18,.045,.07);accumulatorRoll.add(m)};label(ax,3.54,az+.65,2.1,.30,'STRIP BUFFER','#173847','#f7f8ef',.7);
   // Powered runout rollers and automatic cross-transfer to the bundling pocket.
   const rollerMat=new T.MeshStandardMaterial({color:chrome,roughness:.37,metalness:.72});for(let i=0;i<13;i++){const x=27.2+i*.58;for(const z of [-.60,.60]){box(x,.62,z,.15,1.18,.14,blue);box(x,.06,z,.30,.12,.30,navy)}const roller=new T.Mesh(new T.CylinderGeometry(.12,.12,1.25,16),rollerMat);roller.position.set(x,1.29,0);roller.rotation.x=pi/2;scene.add(roller);handlingRollers.push(roller)}for(const z of [-.71,.71])box(30.7,1.14,z,7.4,.25,.19,blue);
   label(30.7,1.0,.83,3.0,.32,'POWERED RUNOUT','#193842','#f4f8f7',.7);
   for(const x of [29.4,31.5,33.6]){box(x,.64,2.05,.22,1.22,2.75,blue);box(x,1.18,2.03,.16,.17,2.55,gold);for(let z=.85;z<3.3;z+=.44)cyl(x,1.29,z,.091,.36,'x',steel,metal)}for(const x of [28.45,34.5])box(x,1.07,2.08,.14,.32,2.8,navy);label(31.5,.012,3.75,3.2,.32,'CHAIN CROSS TRANSFER','#1c6570','#eef5ef',.65,[-pi/2,0,0]);
   // Bundling/strapping pocket and finished product staging.
   for(const x of [30.5,34]){for(const z of [2.7,3.45])box(x,.95,z,.18,1.90,.18,navy);box(x,1.93,3.08,.31,.21,1.05,gold);}
   box(32.25,.17,3.14,4.0,.27,.75,blue);label(32.3,2.02,3.58,2.7,.28,'BUNDLE / STRAP','#133641','#e9f3ef',.68);
   const productMat=new T.MeshStandardMaterial({color:steel,metalness:.68,roughness:.32,side:T.DoubleSide}),productGeo=new T.CylinderGeometry(1,1,1,24,1,true);runoutPipe=dynamic(productGeo,productMat,28,1.47,0,.14,2.7,.14,axis('x'));transferPipe=dynamic(productGeo,productMat,31.5,1.44,.65,.14,2.7,.14,axis('x'));
   for(let j=0;j<3;j++)for(let k=0;k<4-j;k++){const t=dynamic(productGeo,productMat,32.25,.50+j*.25,2.71+k*.26+j*.13,.12,3.3,.12,axis('x'));bundlePipes.push(t)}for(const x of [31,33.5])box(x,.82,3.14,.055,.05,.80,0x6b6966,metal);
   // Representative finished pipe follows the current order's nominal size in the unified view.
   box(26,.17,1.95,3.0,.26,.65,blue);box(26,.43,1.74,2.7,.22,.18,navy);box(26,.43,2.16,2.7,.22,.18,navy);ground(26,1.95,3.2,1.0);
   finishedSample=dynamic(new T.CylinderGeometry(1,1,1,28,1,true),new T.MeshStandardMaterial({color:0xb2c3c8,metalness:.72,roughness:.31,side:T.DoubleSide}),26,.62,1.95,.17,2.5,.17,[0,0,pi/2]);
   const display=tex(512,160,(ctx,W,H)=>{ctx.fillStyle='#071c29';ctx.fillRect(0,0,W,H);ctx.fillStyle='#94dfdb';ctx.font='bold 28px Arial';ctx.fillText('ACTIVE ORDER',20,42);ctx.font='bold 37px Arial';ctx.fillStyle='#fff';ctx.fillText('Awaiting work',20,106)});workOrderScreen={map:display,last:''};batch(flat,new T.MeshBasicMaterial({map:display,toneMapped:false}),0xffffff,25.3,1.48,2.42,2.04,.64,1,[0,0,0]);
 }
 // Crews stay outside the guarding. Hard hats, hearing protection, reflective vests and visors.
 const trackers=[];
 for(let i=0;i<8;i++) trackers.push(dynamic(new T.TorusGeometry(.224,.011,4,26),paint,.01+i*1.72,Y,0,1,1,1,[0,pi/2,0]));
 for(const {geo,m,parts} of batches.values()){
   const inst=new T.InstancedMesh(geo,m,parts.length);
   let casts=m!==shadow&&m!==lit&&m!==glass&&geo!==flat;
   for(let i=0;i<parts.length;i++){
     inst.setMatrixAt(i,parts[i][0]);inst.setColorAt(i,parts[i][1]);
   }
   inst.castShadow=casts; inst.receiveShadow=m!==lit&&m!==shadow&&m!==glass;
   scene.add(inst);
 }
 // Additive paths follow gravity and air cooling. Use one draw for all particles.
 const count=small?36:86, coords=new Float32Array(count*6),colors=new Float32Array(count*6);
 const sprays=Array.from({length:count},(_,i)=>[rand(),rand()*tau,.5+rand()*.93,rand()]);
 const sparks=new T.BufferGeometry();
 sparks.setAttribute('position',new T.BufferAttribute(coords,3));sparks.setAttribute('color',new T.BufferAttribute(colors,3));
 const rays=new T.LineSegments(sparks,new T.LineBasicMaterial({vertexColors:true,toneMapped:false,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 rays.frustumCulled=false;scene.add(rays);
 // One line batch for water, cutting fluid and the powder-booth plume.
 const jets=[];
 for(const side of [-1,1])for(let i=0;i<9;i++)for(let k=-2;k<=2;k++)
   jets.push([6.37+i*.371,1.98,side*.318,k*.06,-.47,-side*.21,rand(),0]);
 for(let i=0;i<5;i++)for(let k=0;k<15;k++)
   jets.push([18.483+i*.634,1.833,0,rand()*.48-.24,-.288,rand()*.5-.25,rand(),1]);
 for(let k=0;k<14;k++)jets.push([15.99,1.786,.42,rand()*.14-.07,-.73,rand()*.08-.195,rand(),2]);
 const streamCoords=new Float32Array(jets.length*6),streamGeometry=new T.BufferGeometry();
 streamGeometry.setAttribute('position',new T.BufferAttribute(streamCoords,3));
 const streams=new T.LineSegments(streamGeometry,new T.LineBasicMaterial({
   color:0x86deff,transparent:true,opacity:.65,blending:T.AdditiveBlending,depthWrite:false
 }));
 streams.frustumCulled=false;scene.add(streams);
 function update(state) {
   updateLighting(state);
   for(const screen of screens) {
     const {id,map}=screen
     const g=map.image.getContext('2d'),data=panelReading(id,state);
     const color=state.unsafe||state.reject?'#ffb59c':'#86ffe0'
     if(screen.text===data&&screen.color===color)continue
     screen.text=data;screen.color=color
     g.fillStyle='#03111c';g.fillRect(0,0,512,168);g.fillStyle=color;
     g.font='bold 116px Arial';g.textBaseline='middle';g.textAlign='center';g.fillText(String(data),256,88,490);
     map.needsUpdate=true;
   }
   blink.color.setHex(state.unsafe?0xff1b11:state.reject?0xff9111:state.running?0x3bffa4:0x7be1ff);
 }
 const crewMaterial=new T.MeshStandardMaterial({roughness:.79});const crew=new T.InstancedMesh(new T.CapsuleGeometry(1,1,3,8),crewMaterial,enhanced?1400:640)
 const crewRound=enhanced?new T.InstancedMesh(new T.SphereGeometry(1,12,8),crewMaterial,250):null,crewPlates=enhanced?new T.InstancedMesh(new T.BoxGeometry(1,1,1),crewMaterial,400):null;if(crewRound){for(const mesh of [crewRound,crewPlates]){mesh.frustumCulled=false;mesh.castShadow=true;scene.add(mesh)}}
 crew.frustumCulled=false;crew.castShadow=true;scene.add(crew)
 const piece=new T.Object3D(),walkUp=new T.Vector3(0,1,0),walkAxis=new T.Vector3(),walkTone=new T.Color()
 function animate(t,travel,state) {
   if(enhanced){if(coilCar){const u=Math.max(0,Math.min(1,state.receivingProgress??0));coilCar.position.x=state.materialReceiving?-19+7*Math.min(1,u*1.35):-19;coilCarLoad.visible=!!state.materialReceiving&&u<.84;}if(accumulatorRoll)accumulatorRoll.rotation.z=state.running?travel*.09:travel*.09;if(runoutPipe){const finish=state.finishActivity,diameter=[.12,.18,.24][finish?.sku??state.productSku]??.14,p=(Math.max(0,finish?finish.progress:state.transferProgress||0)%1);const moving=finish?finish.moving&&finish.sku!=null:!!state.running&&state.productSku!=null;runoutPipe.visible=moving&&p<=.60;runoutPipe.position.x=28.4+5.1*p;runoutPipe.scale.x=runoutPipe.scale.z=diameter;transferPipe.visible=moving&&p>.60;transferPipe.position.z=.65+2.4*Math.min(1,Math.max(0,(p-.60)/.40));transferPipe.scale.x=transferPipe.scale.z=diameter;bundlePipes.forEach((m,i)=>m.visible=i<Math.min(bundlePipes.length,Math.ceil((state.yardTons||0)/20)));handlingRollers.forEach(m=>{m.rotation.y=finish?finish.progress*.15:travel*.15})}if(shiftLamp)shiftLamp.material.color.setHex(state.unsafe?0xff3e24:state.running?0x49ffbc:0xffb92b);if(overheadTrolley){const u=Math.min(1,Math.max(0,state.receivingProgress??0));overheadTrolley.position.z=state.materialReceiving?-4.6+3.3*Math.sin(Math.PI*u):-4.6;overheadCoil.visible=!!state.materialReceiving&&u>.2&&u<.85;overheadCoil.position.y=-2.75+.65*Math.sin(Math.PI*u)}if(finishedSample){const radius=[.12,.18,.24][state.productSku]??.17;finishedSample.scale.x=radius;finishedSample.scale.z=radius;finishedSample.visible=state.productSku!=null;finishedSample.position.y=.55+radius}if(workOrderScreen){const message=state.orderLabel||'No released work';if(workOrderScreen.last!==message){workOrderScreen.last=message;const ctx=workOrderScreen.map.image.getContext('2d');ctx.fillStyle='#071c29';ctx.fillRect(0,0,512,160);ctx.fillStyle='#94dfdb';ctx.font='bold 28px Arial';ctx.fillText('ACTIVE ORDER',20,42);ctx.fillStyle='#fff';ctx.font='bold 31px Arial';ctx.fillText(message,20,106,474);workOrderScreen.map.needsUpdate=true}}}
   const lift=state.lift||liftPose(t)
   truck.scale.setScalar(state.station==='plant'||state.station==='overview'?1:.68)
   truck.position.set(lift.x,0,lift.z)
   liftLamp.material.color.setHex(lift.flash?0xffed78:0xf17500)
   for(const spoke of spokes)spoke.rotation.z=-lift.x/(.325*truck.scale.x)
   let index=0,headIndex=0,plateIndex=0;const taskStates=new Set()
   stationTeam(t,state,(a,b,r,color,shape)=>{
     walkAxis.fromArray(b).sub(piece.position.fromArray(a));const length=walkAxis.length()
     piece.position.addScaledVector(walkAxis,.5)
     if(shape==='round'&&crewRound)piece.scale.set(r,Math.max(.025,length/2+r*.5),r*.92)
     else if(shape==='plate'&&crewPlates)piece.scale.set(r*1.6,Math.max(.012,length),r*.75)
     else piece.scale.set(r,(length+1.35*r)/3,r)
     piece.quaternion.setFromUnitVectors(walkUp,length>1e-7?walkAxis.normalize():walkUp)
     piece.updateMatrix()
     const mesh=shape==='round'&&crewRound?crewRound:shape==='plate'&&crewPlates?crewPlates:crew
     const i=mesh===crewRound?headIndex++:mesh===crewPlates?plateIndex++:index++
     if(i<mesh.instanceMatrix.count){mesh.setMatrixAt(i,piece.matrix);mesh.setColorAt(i,walkTone.set(color))}
   },null,task=>taskStates.add(task))
   if(enhanced)renderer.domElement.dataset.crewTasks=JSON.stringify([...taskStates])
   crew.count=Math.min(index,crew.instanceMatrix.count);crew.instanceMatrix.needsUpdate=true;crew.instanceColor.needsUpdate=true
   if(crewRound){crewRound.count=Math.min(headIndex,crewRound.instanceMatrix.count);crewPlates.count=Math.min(plateIndex,crewPlates.instanceMatrix.count);for(const mesh of [crewRound,crewPlates]){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}}
   const v=state.values||{},run=state.running&&!state.unsafe,shock=run&&state.reject;
   mixer.rotation.y=travel*4
   const u=enhanced&&state.inspecting?Math.max(0,Math.min(1,state.inspectionProgress||0)):state.inspect?Math.min(1,(performance.now()-state.inspect)*(state.rate||1)/1500):1
   const lab=state.station==='lab'
   scan.visible=!!(state.inspect||enhanced&&state.inspecting)&&(lab||state.station==='inspection')
   sample.position.x=24.632-(lab ? .91 : 0)*Math.max(0,1-u*3)
   if(lab){
     scan.position.set(24.632,1.43+.38*Math.max(0,(u-.33)/.67),-3.505)
     scan.scale.set(.24,.018,.02)
   }else{
     scan.position.set(23.45+.96*u,Y,.232)
     scan.scale.set(.028,.36,.018)
   }
   streams.visible=run;
   if(run){
     const flow=v.flow||35,pressure=v.pressure||3;
     jets.forEach(([x,y,z,dx,dy,dz,offset,group],i)=>{
       const rate=group===0?flow/40:group===1?pressure/3:flow/10;
       const a=(offset+rate*t*3)%1;
       if(group===2)x=bit.position.x;
       for(let j=0;j<2;j++){
         const u=i*6+j*3,q=Math.min(1,a+j*.29*rate);
         streamCoords[u]=x+q*dx*rate;streamCoords[u+1]=y+q*dy;streamCoords[u+2]=z+q*dz;
       }
     });
     streamGeometry.attributes.position.needsUpdate=true;
   }
   const power=Math.min(1.4,Math.max(.42,Number(v.power||180)/180)),glint=.92+.086*Math.sin(t*24*(v.freq||250)/250);
   const glowLevel=state.unsafe||enhanced&&!run?0:run?power*glint:.86;
   for(let o of [arc,bead,glow,core,rays])o.visible=glowLevel>0;
   sparkLight.intensity=glowLevel*4;
   core.material.opacity=glowLevel*.97;
   glow.material.opacity=glowLevel*.57;
   bead.scale.x=bead.scale.z=(.036/Math.max(.42,(v.force||40)/40))*(shock?2:1);
   bead.scale.y=1.54*power;bead.position.x=.19+bead.scale.y/2;
   furnaceLight.material.opacity=state.unsafe?0:(run?.55:.31)*glint;
   heat.material.color.setHSL(.012+Math.max(0,Math.min(1,(v.temp||850)/970))*.056,.96,run?.42:.19);
   film.material.color.setHSL(.585,.65,Math.min(.54,.12+.082*(v.pressure||3)));
   chuck.rotation.x=travel*(v.rpm||500)*.012;
   slide.position.x=16.26-.414*Math.sin(travel*(v.feed||.2)*7);
   bit.position.x=slide.position.x-.273;
   blade.position.y=2.079-.483*Math.pow(Math.sin(travel),6);
   cover.position.y=blade.position.y+.363;
   for(let i=0;i<wheels.length;i++){
     const {pivot,kind}=wheels[i];
     pivot.rotation.z=kind==='roll'?travel*3.48*(i%2===1?-1:1):kind==='coil'?travel*.68*(v.tension||15)/15:(v[kind]||10)*.078;
   }
   trackers.forEach((obj,i)=>{obj.position.x=-1.4+(travel+i*3.25)%26;obj.position.z=shock?.026*Math.sin(t*73+i):0});
   reject.visible=state.reject&&!state.unsafe;const q=state.reject?(t*1.32)%1:0;
   reject.position.set(12.64,1.55-.98*q*q,.244+q*1.36);reject.rotation.z=pi/2+.14*Math.sin(q*6);
   for(let i=0;i<count;i++){
     const [offset,az,amp,spread]=sprays[i],s=((t*2.45+offset)%1),length=(shock?1.58:1)*glowLevel;
     for(let j=0;j<2;j++){
       const age=Math.max(0,s-.055*j),u=(i*2+j)*3,d=length*age*amp;
       coords[u]=.17+d*(.18+Math.cos(az)*.83);coords[u+1]=Y+.23+(1.68*spread+.82)*d-2.02*age*age;
       coords[u+2]=Math.sin(az)*d;
       const luminance=(1-s)*(1-j*.51);
       colors[u]=luminance*2;colors[u+1]=luminance*(.48+.5*spread);colors[u+2]=luminance*.086;
     }
   }
   sparks.attributes.position.needsUpdate=true;sparks.attributes.color.needsUpdate=true;
 }
 return {update,animate,dispose(){
   const resources=new Set();
   scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material);if(o.material?.map)resources.add(o.material.map);if(o.isInstancedMesh)o.dispose()});
   resources.forEach(o=>o.dispose());env.dispose();sun.shadow.dispose();
 }};
}

// One arrival per shift. Each role has a separate reach, review and rest pose.
export function stationTeam(t,state,draw,visit,recordTask){
 const {stations={},station,change}=state
 const elapsed=change?(performance.now()-change.start)*(state.rate||1)/1000:99
 const ramp=v=>Math.max(0,Math.min(1,v))
 const reach=ramp((elapsed-.45)*2)*ramp((2.6-elapsed)*2)
 const posts=Object.entries(stations)
 const seconds=(performance.now()-state.crossing)*(state.rate||1)/1000
 if(state.running&&state.crossing!=null&&seconds>=0&&seconds<3.9){
   // Two separate pedestrian lanes, with a single crossing during the weld.
   posts.push(['east',[2.45+1.36*(seconds-1.65),3.02]],['west',[2.45-1.36*(seconds-1.65),3.92]])
 }
 if(state.enhancedCrew)posts.push(['coilcar',[-19,1.2]],['accumulator',[-8,-1.7]],['runout',[27.4,2.55]],['bundler',[33,3.43]])
 for(const person of state.responders||[])posts.push([person.id,[person.x,person.z],person])
 for(const [id,[x,z],person] of posts){
   const staffingRole=['coil','coilcar','uncoiler','accumulator'].includes(id)?'slitting':['lab','bench','inspection'].includes(id)?'quality':['runout','bundler','dispatch'].includes(id)?'logistics':'production'
   if(state.workforceCoverage&&!person&&!state.workforceCoverage[staffingRole])continue
   const phase=person?person.phase:seconds*6.4+(id==='east'?1:-1)
   const stride=person?person.stride:1
   const direction=person?person.direction:id==='east'?1:id==='west'?-1:0
   const active=id===station
   if(!state.enhancedCrew&&!person&&!active&&station!=='plant'&&station!=='overview')continue
   if(!active&&['saw','lab','bench'].includes(id))continue
   const angle=x*.41
   const checking=state.crewChecks&&!direction&&(!state.enhancedCrew||!state.unsafe)
   const cycle=(t+Math.abs(angle))%7
   const tap=checking?ramp((cycle-.6)*2)*ramp((2.5-cycle)*2):0
   const adjust=change?.station===id?reach:tap
   for(const role of state.enhancedCrew?[0]:active?[0,1,2]:[0]){
     const moving=id==='forming'||id==='annealer'
     const left=moving&&!active&&!state.arrived?Math.max(0,3-t):0
     const walk=direction?stride*Math.sin(phase):Math.sin(left*5.6)*Math.min(1,left*3)
     const dx=direction?0:[-.44,-1.18,.87][role]-left
     const dz=direction?0:[.73,1.04,.92][role]+Math.min(.92,left)
     if(visit){visit(x+dx,z+dz);continue}
     const task=state.enhancedCrew?stationTask(id,state,person,direction,left):null;if(task)recordTask?.(task)
     const gesture=checking?ramp((cycle-2.4)*1.6)*ramp((4.9-cycle)*1.6):0
     const review=checking?ramp((cycle-4.5)*2)*ramp((6.9-cycle)*2):0
     const pivot=role===1?.28*gesture:role===2?-.24*review:-.18*gesture
     const turn=person?person.turn:direction?direction*Math.PI/2:[.55,.97,-.91][role]+Math.min(.96,left)+pivot
     const wave=Math.sin(t*1.8+angle+role)
     const nod=.5+.5*Math.sin(t*1.3+angle+role)
     const shift=.023*wave+.055*adjust
     const hash=[...String(id)].reduce((n,c)=>n+c.charCodeAt(0),0),height=state.enhancedCrew?[.97,1.04,1.00,1.07,.95][hash%5]:1;const pt=(a,y,b)=>[x+dx+a*Math.cos(turn)+b*Math.sin(turn),y*height,z+dz+a*Math.sin(turn)-b*Math.cos(turn)]
     const navy='#1f3448',boot='#182027',band='#fff290',hat=person?'#ffffff':['#ffbc15','#f5f6ef','#38a6ed'][role],vest=person?(id==='Maya'?'#beff17':'#00cbe8'):['#f56a15','#c5dd3d','#2b78b7'][role]
     for(const s of [-1,1]){
       const end=direction?s*.31*walk:s*(.075+.26*walk),ankle=pt(s*.126,.104+Math.max(0,s*(direction?stride*Math.cos(phase):walk))*.11,end),knee=pt(s*.12,.49,end*.45+.05)
       draw(ankle,pt(s*.126,ankle[1],end+.125),.083,boot)
       draw(ankle,knee,.078,navy);draw(knee,pt(s*.1,.88,0),.096,navy)
       draw(pt(s*.125,.225,end*.86),pt(s*.125,.255,end*.82),.079,band)
     }
     draw(pt(0,.86,0),pt(0,.98,0),.168,navy)
     draw(pt(0,.98,0),pt(0,1.31,shift),.189,vest)
     draw(pt(0,1.062,shift*.3),pt(0,1.096,shift*.4),.194,band)
     for(const s of [-1,1])draw(pt(.1*s,1.12,shift-.145),pt(.11*s,1.34,shift-.103),.026,band)
     const head=shift+.045*nod
     if(state.enhancedCrew){
       const skin=['#905f43','#c08b68','#76523c','#e1b18c','#9b6b4d','#d5a47f'][hash%6],hair='#26313b',visor='#263944';
       draw(pt(0,1.437,head),pt(0,1.58,head),.108,skin,'round');draw(pt(0,1.52,head+.103),pt(0,1.55,head+.124),.023,skin,'round');draw(pt(-.030,1.477,head+.101),pt(.030,1.477,head+.101),.009,'#684b3e');
       for(const s of [-1,1]){draw(pt(s*.046,1.555,head+.102),pt(s*.046,1.582,head+.103),.035,visor,'plate');draw(pt(s*.105,1.535,head-.004),pt(s*.105,1.59,head-.004),.038,boot,'round');draw(pt(s*.096,1.507,head+.035),pt(s*.035,1.453,head+.035),.008,hair);}
       draw(pt(-.025,1.57,head+.11),pt(.025,1.57,head+.11),.009,boot);draw(pt(0,1.627,head),pt(0,1.694,head),.136,hat,'round');draw(pt(-.147,1.62,head+.04),pt(.147,1.62,head+.04),.024,hat,'plate');draw(pt(0,1.714,head-.06),pt(0,1.714,head+.072),.021,hat);
       draw(pt(-.13,1.16,shift+.154),pt(-.13,1.22,shift+.154),.043,navy,'plate');draw(pt(.085,1.16,shift+.154),pt(.085,1.22,shift+.154),.038,navy,'plate');draw(pt(.04,1.31,shift+.149),pt(.10,1.31,shift+.149),.012,'#eae9da');draw(pt(0,.99,shift+.15),pt(0,1.30,shift+.15),.014,'#323d39');
       for(const s of [-1,1]){draw(pt(s*.126,.065,0),pt(s*.126,.065,.15),.035,boot,'plate');draw(pt(s*.12,.54,.04),pt(s*.12,.63,.04),.044,navy,'plate');}
     }else{
       draw(pt(0,1.455,head),pt(0,1.55,head),.121,'#ab7252')
       draw(pt(-.108,1.55,head+.08),pt(.108,1.55,head+.08),.035,boot)
       draw(pt(0,1.626,head),pt(0,1.693,head),.144,hat)
       draw(pt(-.105,1.62,head+.093),pt(.105,1.62,head+.093),.054,hat)
     }
     for(const s of [-1,1]){
       if(!state.enhancedCrew)draw(pt(.119*s,1.51,head),pt(.119*s,1.565,head),.052,boot)
       const shoulder=pt(.205*s,1.32,shift)
       let elbow=pt(.235*s,1.09,.127+shift),hand=pt(s*.14,1.18+.05*wave,.374)
       if(state.enhancedCrew&&(task==='hold'||task==='stand-clear'||task==='ready')){elbow=pt(.225*s,1.07,.025);hand=pt(.23*s,.90,.07);if(task==='stand-clear'&&person&&s===1)hand=pt(.12,1.20,.24)}
       else if(state.enhancedCrew&&['sample-record','receiving-check','dispatch-check','briefing'].includes(task)){elbow=pt(.23*s,1.07,.14);hand=pt(.14*s,1.13+.035*wave,.31)}
       else if(person&&!stride){elbow=pt(s*.24,1.08,.18);hand=pt(s*.14,1.21+.04*wave,.37)}
       else if(direction||left){elbow=pt(.224*s,1.08,-s*.13*walk);hand=pt(.215*s,.85,.1-s*.22*walk)}
       else if(!role&&s===1){
         const touch=tap?t:elapsed
         const target=[x+.08+.039*Math.sin(touch*10),1.067+.032*Math.cos(touch*10),z+.27]
         const idle=pt(.158,1.16+.14*wave,.386+.066*nod)
         hand=idle.map((v,i)=>v+(target[i]-v)*adjust)
         elbow=pt(.255,1.064-.055*adjust,.135+.083*adjust)
       }else if(role===1&&s===1){
         hand=pt(.11,1.31+.12*wave+.13*gesture,.45+.115*nod+.07*gesture)
         elbow=pt(.191,1.175,.19)
       }else if(role===2&&s===1)hand=pt(.069*wave,1.185+.041*nod+.08*review,.345+.04*review)
       else if(s===-1)hand=pt(-.159,1.115,.342)
       draw(shoulder,elbow,.073,navy);draw(elbow,hand,.061,'#395168')
       draw(hand,[hand[0],hand[1]+.031,hand[2]],.047,state.enhancedCrew?'#647272':'#212a32',state.enhancedCrew?'round':undefined)
     }
     if(state.enhancedCrew){
       if(['sample-record','receiving-check','dispatch-check','briefing'].includes(task)){
         // Handheld terminal with dark rim and three small data rows.
         for(let j=0;j<5;j++)draw(pt(-.14,1.06+.036*j,.32),pt(.14,1.06+.036*j,.32),.025,j===0||j===4?boot:'#8ad0e2','plate');
       }
       if(task==='hmi-check')draw(pt(-.17,1.17,shift+.16),pt(-.17,1.29,shift+.16),.027,boot,'plate');
     }else if(person&&!stride||!direction&&!left){
       for(let j=0;j<5;j++)draw(pt(-.155,1.09+.036*j,.346+.019*j),pt(.096,1.09+.036*j,.346+.019*j),.029,j===0||j===4?boot:'#8ad0e2')
     }
   }
 }
}

// Service lane outside the marked pedestrian walkway. Ease to a stop at each dock.
export function liftPose(time){
 const phase=(time+6.5)%50,reverse=phase>=25,u=Math.min(23,phase%25)
 const distance=u<2?u*u/4:u>21?21-(23-u)**2/4:u-1
 return {x:-15+2*(reverse?21-distance:distance),z:5.65,
  speed:Math.max(0,Math.min(u,2,23-u)),reverse,beep:reverse&&u<23&&u%1.15<.29,
  flash:phase%1<.23}
}

// Local dimensions shared by the WebGL model and projected canvas view.
export function liftParts(add){
 const yellow=0xffb210,black=0x182631,steel=0x768795
 add(0,.55,0,2.04,.57,1.1,yellow)
 add(-.8,.93,0,.48,.33,1.1,yellow)
 add(-.01,.91,0,1.1,.17,1.06,black)
 add(-.28,1.21,0,.14,.57,.5,black)
 add(0,2.03,0,1.52,.11,1.21,black)
 add(0,2.11,0,1.54,.07,1.23,yellow)
 add(-.49,2.23,0,.16,.17,.16,0xff7600,'lamp')
 add(0,1.28,0,.34,.57,.44,0xff621f)
 add(0,1.36,0,.36,.07,.46,0xffff80)
 add(.05,1.7,0,.27,.28,.26,0x965936)
 add(.06,1.87,0,.34,.13,.32,yellow)
 add(.47,1.24,0,.08,.39,.39,black)
 for(const s of [-1,1]){
  add(.27,1.31,s*.2,.43,.11,.11,0xff8022)
  add(.27,1.05,s*.14,.45,.16,.18,black)
  for(const k of [-1,1]){
   add(k*.68,1.39,s*.52,.075,1.26,.08,black)
   add(k*.69,.325,s*.55,.65,.65,.23,0x10181c,'wheel')
   add(k*.69,.325,s*.68,.34,.34,.04,steel,'hub')
   add(k*.69,.325,s*.71,.08,.29,.03,black,'spoke')
  }
  add(.97,1.17,s*.37,.13,2.31,.12,black)
  add(1.52,.15,s*.37,1.2,.075,.13,steel)
  add(-1.03,.76,s*.4,.04,.13,.16,0xfc4015)
 }
 add(.97,1.99,0,.12,.15,.87,black)
 add(1.05,.56,0,.11,.19,1.02,steel)
}
