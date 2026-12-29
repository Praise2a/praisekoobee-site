/* Factory geometry and surface details. No product-quality or scoring rules live here. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const skinColors = [0xc79471,0x875d43,0xe4b49a,0xa97350,0x6d4835];
export function concreteTexture(ctex) {
  // Seeded mottling, aggregate, control joints and traffic wear; no heavy image downloads.
  let seed=7184; const r=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const t=ctex(512,512,(g,w,h)=>{
    g.fillStyle="#79817f";g.fillRect(0,0,w,h);
    for(let k=0;k<18000;k++){const v=92+Math.floor(r()*65);g.fillStyle=`rgba(${v},${v},${v},${.06+r()*.15})`;g.fillRect(r()*w,r()*h,1+r()*4,1+r()*2);}
    for(let k=0;k<18;k++){const x=r()*w,y=r()*h,rad=20+r()*80,gr=g.createRadialGradient(x,y,3,x,y,rad);gr.addColorStop(0,"rgba(43,51,52,.10)");gr.addColorStop(1,"rgba(43,51,52,0)");g.fillStyle=gr;g.fillRect(x-rad,y-rad,2*rad,2*rad);}
    g.strokeStyle="#707877";g.lineWidth=2;g.strokeRect(0,0,w,h);
    g.strokeStyle="rgba(235,237,230,.32)";g.lineWidth=1;g.strokeRect(2,2,w-4,h-4);
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(22,9);return t;
}
export function brushedTexture(ctex) {
  let seed=431; const r=()=>{seed=(seed*48271)%2147483647;return seed/2147483647;};
  const t=ctex(256,128,(g,w,h)=>{g.fillStyle="#bac1c3";g.fillRect(0,0,w,h);for(let y=0;y<h;y++){let v=133+Math.floor(r()*76);g.fillStyle=`rgba(${v},${v},${v},.55)`;g.fillRect(0,y,w,1);}for(let i=0;i<220;i++){g.fillStyle="rgba(58,71,80,.12)";g.fillRect(r()*w,r()*h,15+r()*70,1);}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function shapeBracket() {
 const s=new THREE.Shape();
 [[-.55,-.30],[.55,-.30],[.55,.30],[-.55,.30],[-.55,.16],[-.76,.16],[-.76,-.16],[-.55,-.16]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
 for(const x of [-.34,.34])for(const y of [-.17,.17]){const p=new THREE.Path();p.absarc(x,y,.054,0,Math.PI*2,true);s.holes.push(p);}
 return s;
}
export function bracketGeometry() {
 // Thickness centered about local Y=0; actual holes and left-only locating tab.
 return new THREE.ExtrudeGeometry(shapeBracket(),{depth:.13,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.018,bevelThickness:.018,curveSegments:10}).rotateX(-Math.PI/2).translate(0,-.065,0);
}
export function unitGeometry(){
 const gs=[];function add(g,x,y,z,c){g.translate(x,y,z);g=g.index?g.toNonIndexed():g;const col=new THREE.Color(c),a=new Float32Array(g.attributes.position.count*3);for(let i=0;i<a.length;i+=3){a[i]=col.r;a[i+1]=col.g;a[i+2]=col.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));gs.push(g);}
 const b=bracketGeometry().scale(.63,.75,1.02);add(b,0,-.12,0,0xd1d6d8);
 add(new THREE.BoxGeometry(.59,.21,.42),.04,.055,0,0x899aa3);
 add(new THREE.CylinderGeometry(.16,.16,.23,16).rotateZ(Math.PI/2),-.21,.07,0,0xa6b2b6);
 for(const x of [-.19,.27])for(const z of [-.19,.19])add(new THREE.CylinderGeometry(.045,.045,.055,6),x,.038,z,0x52646b);
 add(new THREE.BoxGeometry(.14,.018,.17),.22,.17,0,0xe9e5d8);
 return mergeGeometries(gs);
}
export function newWorker(root,x,z,i,vest,{mat,box,cyl}){
 const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
 const skin=mat(skinColors[i%skinColors.length],.82), navy=mat(0x34434f,.86), fabric=mat(0x52626c,.9), hi=mat(vest,.85), refl=mat(0xdde3d4,.54), boot=mat(0x25292a,.87), glove=mat(0x343e43,.9), hat=mat(i===3?0xf2b136:0xebeee9,.42);
 const ell=(p,rx,ry,rz,x,y,z,m)=>{const a=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),m);a.scale.set(rx,ry,rz);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;p.add(a);return a;};
 const limb=(p,a,b,r1,r2,m)=>{const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b);const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,va.distanceTo(vb),10),m);o.position.copy(va.clone().add(vb).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vb.sub(va).normalize());o.castShadow=true;p.add(o);return o;};
 // anatomically proportioned PPE-clad body, approximately 1.85 m.
 const legs=[];
 for(const d of [-1,1]){
  const l=new THREE.Group();l.position.set(d*.105,.93,0);g.add(l);legs.push(l);
  limb(l,[0,0,0],[d*.015,-.39,.02],.10,.09,navy);
  limb(l,[d*.015,-.36,.02],[d*.015,-.80,0],.083,.071,navy);
  ell(l,.092,.11,.11,d*.015,-.39,.02,navy);
  ell(l,.103,.088,.19,d*.015,-.83,-.057,boot);
  box(l,.208,.045,.34,d*.015,-.895,-.048,boot,false);
 }
 ell(g,.225,.16,.145,0,.92,.012,navy);
 ell(g,.244,.30,.155,0,1.18,0,fabric);
 // vest panels follow torso, with reflective strips front and back.
 ell(g,.252,.255,.162,0,1.25,.005,hi);
 for(const face of [-1,1]){
  for(const d of [-1,1])box(g,.052,.37,.026,d*.125,1.27,face*.152,refl,false);
  box(g,.46,.057,.025,0,1.08,face*.146,refl,false);
 }
 box(g,.23,.07,.03,0,1.38,-.158,mat(0x303c43,.85),false);
 cyl(g,.065,.105,0,1.49,0,skin,12);
 ell(g,.135,.168,.12,0,1.65,-.005,skin);
 // ears, nose, chin and safety glasses; front is -Z.
 for(const d of [-1,1])ell(g,.026,.049,.029,d*.137,1.64,0,skin);
 ell(g,.031,.04,.038,0,1.65,-.118,skin);
 ell(g,.09,.035,.094,0,1.54,-.014,skin);
 const lens=mat(0x8eabb7,.10,.18,{transparent:true,opacity:.68});
 for(const d of [-1,1]){box(g,.101,.062,.022,d*.059,1.674,-.117,mat(0x27343b,.45),false);box(g,.084,.046,.024,d*.059,1.674,-.131,lens,false);}
 box(g,.024,.016,.026,0,1.68,-.13,mat(0x27343b,.5),false);
 ell(g,.161,.082,.168,0,1.796,0,hat);
 let brim=ell(g,.18,.021,.193,0,1.752,-.016,hat);box(g,.29,.021,.075,0,1.753,-.156,hat,false);
 const arms=[];
 for(const d of [-1,1]){
  const a=new THREE.Group();g.add(a);a.position.set(d*.246,1.40,0);
  ell(a,.085,.10,.091,0,-.03,0,fabric);
  limb(a,[0,-.03,0],[d*.02,-.25,-.03],.069,.061,fabric);
  const fore=new THREE.Group();fore.position.set(d*.02,-.25,-.03);a.add(fore);
  limb(fore,[0,0,0],[0,-.23,0],.058,.046,fabric);
  ell(fore,.057,.075,.049,0,-.246,0,glove);
  a.rotation.x=.40;fore.rotation.x=.85;arms.push(a);a.userData.fore=fore;
 }
 g.userData={aL:arms[0],aR:arms[1],legs,ph:i*1.17};return g;
}
// Batch only decorative static meshes by material. This keeps the close-up details
// inexpensive, while existing raycast targets and animated parts remain independent.
function batch(group){
 const parts=new Map();group.updateMatrixWorld(true);
 group.updateMatrix();
 for(const m of [...group.children]){
  if(!m.isMesh||Array.isArray(m.material)||m.material.transparent||m.material.map)continue;
  m.updateMatrix();let geom=m.geometry.clone().applyMatrix4(m.matrix);if(geom.index)geom=geom.toNonIndexed();
  const key=m.material.uuid+':'+m.castShadow;if(!parts.has(key))parts.set(key,{m:m.material,cast:m.castShadow,g:[]});parts.get(key).g.push(geom);group.remove(m);m.geometry.dispose();
 }
 for(const p of parts.values()){
  const geo=mergeGeometries(p.g);if(!geo)continue;const m=new THREE.Mesh(geo,p.m);m.castShadow=p.cast;m.receiveShadow=true;group.add(m);p.g.forEach(x=>x.dispose());
 }
}
export function detailHall(root,{mat,box,cyl,ctex},BELT,ST_X){
 const g=new THREE.Group();root.add(g);const steel=mat(0x697c84,.48,.68), dark=mat(0x344047,.75,.25), zinc=mat(0xa9b3b4,.46,.7), blue=mat(0x314e62,.55,.25), painted=mat(0xc4cecd,.74,.12), yellow=mat(0xd5a53b,.6,.22), black=mat(0x303736,.8);
 // Window frames, corrugated panels, wall footings and supporting structure.
 for(let x=-36;x<=36;x+=2.4)box(g,.034,8.1,.08,x,4.4,-8.68,mat(0xa6b4b7,.85),false);
 for(let i=-7;i<=7;i++){
  let x=i*5;for(const side of [-1,1])box(g,.065,2.12,.16,x+side*1.7,5.7,-8.61,steel,false);
  for(const y of [4.64,5.7,6.76])box(g,3.43,.06,.14,x,y,-8.61,steel,false);
  box(g,.065,2.15,.14,x,5.7,-8.62,steel,false);
 }
 // Cutaway roof structure, overhead utilities & suspended LED light bars.
 for(const x of [-19.6,-9.7,3.3,16.3,26]){
  box(g,.35,.54,13.5,x,8.19,-.6,steel,false);
  for(const y of [8.48,7.9])box(g,.66,.12,13.5,x,y,-.6,steel,false);
  for(const z of [-6.2,-2.2,1.8,5.8]){
   box(g,.23,1,.23,x,7.35,z,steel,false);
   box(g,4.2,.085,.39,x+2.1,6.9,z,painted,false);
   box(g,3.85,.035,.34,x+2.1,6.84,z,mat(0xdce9e4,.4,0,{emissive:0xe7f3ed,emissiveIntensity:.45}),false);
  }
 }
 // Rack cross braces, bin identity labels and taped cartons.
 for(let i=0;i<9;i++){let x=-22+i*6;
  for(let y of [1.8,3.3]){
   for(let j=0;j<3;j++){let bx=x+.9+j*1.9;
    box(g,.68,.19,.018,bx,y+.51,-5.84,mat(0xe3dfca,.88),false);
    for(let k=0;k<5;k++)box(g,.025,.11,.019,bx-.22+k*.075,y+.51,-5.827,black,false);
    box(g,.16,.021,.67,bx,y+.81,-6.2,mat(0xb08b58,.84),false);
   }
  }
  for(const y of [.13,1.63,3.13])box(g,5.78,.075,.90,x+3,y,-6.2,blue,false);
  for(const z of [-6.61,-5.79]){box(g,.10,4.14,.10,x,2.07,z,blue);box(g,.10,4.14,.10,x+5.89,2.07,z,blue);}
 }
 // Electrical tray and compressed air headers, fittings and drops.
 for(const [y,z,col] of [[4.20,-7.55,0x87999f],[4.45,-7.45,0x407f95],[4.64,-7.35,0xd6a155]]){
  const p=cyl(g,.062,43,0,y,z,mat(col,.47,.4),10);p.rotation.z=Math.PI/2;
  for(const x of ST_X){const o=cyl(g,.043,y-2.5,x,(y+2.5)/2,z,mat(col,.46,.4),10);cyl(g,.085,.16,x,y,z,steel,10).rotation.z=Math.PI/2;}
 }
 // Conveyor rollers on the existing belt; the visible upper rollers carry the units.
 for(let x=BELT.x0+.25;x<BELT.x1;x+=.34){
  const r=cyl(g,.068,1.22,x,BELT.y-.135,BELT.z,zinc,10);r.rotation.x=Math.PI/2;
 }
 for(let x=BELT.x0+.75;x<BELT.x1;x+=2.4){
  for(const z of [BELT.z-.48,BELT.z+.48]){box(g,.13,.74,.13,x,.37,z,dark);box(g,.27,.035,.27,x,.027,z,zinc,false);}
  box(g,.11,.12,1.18,x,.24,BELT.z,steel);
 }
 for(const z of [BELT.z-.67,BELT.z+.67])box(g,BELT.x1-BELT.x0,.08,.085,(BELT.x1+BELT.x0)/2,BELT.y+.011,z,zinc);
 // Gearmotors, junction boxes and mechanical guards at line sections.
 for(const x of ST_X){
  const m=cyl(g,.23,.65,x-1.85,.51,BELT.z+.81,blue,16);m.rotation.x=Math.PI/2;
  for(let k=0;k<5;k++){const o=cyl(g,.247,.055,x-1.85,.51,BELT.z+.57+k*.10,steel,14);o.rotation.x=Math.PI/2;}
  box(g,.48,.34,.16,x-1.52,.70,BELT.z+.85,dark);
 }
 // Parked manual material carts / pallet jacks in the marked staging bay.
 for(const x of [-10.5,5.5,13.5]){
  box(g,1.38,.11,.84,x,.24,9.35,blue);box(g,1.38,.07,.84,x,.87,9.35,steel);
  for(const a of [-.63,.63])for(const b of [-.36,.36]){box(g,.065,.67,.065,x+a,.54,9.35+b,ironLike());let wheel=cyl(g,.10,.065,x+a,.12,9.35+b,black,12);wheel.rotation.x=Math.PI/2;}
  box(g,.06,.52,.06,x+.64,1.08,9.02,blue);box(g,.06,.52,.06,x+.64,1.08,9.68,blue);box(g,.07,.08,.66,x+.64,1.32,9.35,blue);
 }
 function ironLike(){return steel;}
 // Back-of-house electrical cabinets; marked fire equipment and exits.
 for(const x of [-22,20.5]){box(g,1.1,2.25,.52,x,1.13,-7.9,painted);box(g,.85,1.91,.05,x,1.16,-7.61,blue);for(let y=.5;y<1.4;y+=.13)box(g,.65,.025,.035,x,y,-7.58,dark,false);box(g,.04,.3,.06,x+.32,1.31,-7.54,dark);}
 for(const x of [-24.5,24.5]){box(g,1.45,2.7,.1,x,1.35,-8.56,blue,false);box(g,.08,2.7,.15,x-.73,1.35,-8.5,steel,false);box(g,.14,.08,.12,x+.45,1.2,-8.48,zinc,false);}
 batch(g);
}
export function detailStation(parent,i,{mat,box,cyl,ctex},BELT,pick){
 const g=new THREE.Group();parent.add(g);
 const dark=mat(0x32434b,.63,.24), neutral=mat(0xb5bfc1,.52,.35), steel=mat(0x96a0a5,.33,.76), iron=mat(0x586268,.52,.54), black=mat(0x252d31,.8), red=mat(0xbb3f31,.62), orange=mat(0xcd8d34,.58,.18), blue=mat(0x366879,.57), green=mat(0x29886d,.45), white=mat(0xe3e8e4,.8);
 const sign=(tx,x,y,z,w,h,bg='#263b45',fg='#ecf4ed')=>{let t=ctex(384,112,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font='bold 31px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(tx,W/2,H/2,W-16);});let o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));o.position.set(x,y,z);g.add(o);return o;};
 // Benchtop drawers & handles, leveling feet, rubber anti-fatigue mat.
 for(const x of [-1.85,1.85])for(const z of [-.16,.85]){box(g,.10,.72,.10,x,.37,z,iron);cyl(g,.098,.052,x,.035,z,black,10);}
 for(let k=0;k<3;k++){box(g,1.02,.18,.045,-1.34,.32+k*.2,1.018,blue);box(g,.42,.035,.058,-1.34,.34+k*.2,1.05,neutral);}
 box(g,3.7,.025,.78,0,.035,1.65,mat(0x3f4e49,.95),false);
 // Tool board, air/electric drops and an actual industrial operator panel with buttons.
 box(g,2.8,.77,.09,0,1.45,-.34,blue);
 for(let c=0;c<9;c++)for(let r=0;r<3;r++)box(g,.025,.025,.018,-1.22+c*.30,1.18+r*.24,-.285,black,false);
 for(let j=0;j<4;j++){const o=cyl(g,.034,.32,-1.02+j*.27,1.45,-.20,steel,10);o.rotation.z=.08*j;}
 box(g,.74,.54,.20,1.57,1.58,.45,dark);box(g,.62,.28,.023,1.57,1.66,.56,mat(0x20434b,.28,.1,{emissive:0x286d63,emissiveIntensity:.24}),false);
 for(let j=0;j<3;j++){let o=cyl(g,.057,.04,1.37+j*.20,1.40,.58,[green,orange,red][j],12);o.rotation.x=Math.PI/2;}
 sign(['CELL 01 · FIXTURE','CELL 02 · FASTEN','CELL 03 · PROCESS','CELL 04 · GAUGE','CELL 05 · PACK'][i],0,2.60,-.28,2.48,.35);
 // Component replenishment bins, source-controlled rework stand and marked quarantine.
 for(let q=0;q<2;q++){const z=i===0?-.24:.42;box(g,.47,.11,.42,-1.68+q*.55,1.05,z,blue);for(const zz of [z-.21,z+.21])box(g,.47,.21,.045,-1.68+q*.55,1.20,zz,blue);for(const d of [-1,1])box(g,.045,.21,.42,-1.68+q*.55+d*.22,1.20,z,blue);}
 const qx=2.45,qz=-2.92;
 box(g,.85,.10,.70,qx,.88,qz,red);for(const z of [qz-.34,qz+.34])box(g,.85,.24,.042,qx,1.02,z,red);for(const x of [qx-.4,qx+.4])box(g,.042,.24,.70,x,1.02,qz,red);for(const x of [qx-.32,qx+.32])for(const z of [qz-.25,qz+.25])box(g,.08,.83,.08,x,.43,z,iron);
 // Short transfer table next to the conveyor instead of magically disappearing parts.
 box(g,.68,.08,.80,qx,.91,-2.35,neutral);for(let z=-2.05;z>-2.64;z-=.16)cyl(g,.04,.66,qx,.96,z,steel,8).rotation.z=Math.PI/2;
 sign('HOLD / REWORK',qx,1.02,qz+.37,.72,.13,'#8a3028','#fff');
 // Add detailed machine fronts behind the belt: louvred service panels; screens, handles,
 // anchored enclosures and the station's actual process hardware.
 const mz=-3.7;
 if(i===0){
  box(g,1.5,.16,1.08,-.38,1.16,mz,steel);for(const x of [-1.02,.26])box(g,.11,.38,.75,x,1.33,mz,dark);
  for(let j=0;j<4;j++)cyl(g,.11,.15,-.7+j*.35,1.32,mz,steel,10);
  box(g,.22,1.50,.27,1.12,1.85,mz,orange);
  const r=cyl(g,.09,.48,1.12,2.62,mz+.28,steel);r.rotation.x=Math.PI/2;
 } else if(i===1||i===2){
  const w=i===1?3.16:3.58,hh=i===1?1.9:2.5,z=i===1?-2.75:-2.57;
  for(const x of [-w/2+.14,w/2-.14])box(g,.09,hh,.085,x,hh/2+.03,z,iron);
  box(g,.64,.99,.07,w/2-.53,1.02,z+.055,neutral);box(g,.48,.32,.075,w/2-.53,1.21,z+.10,dark);
  for(let j=0;j<7;j++)box(g,.45,.026,.035,w/2-.53,.40+j*.09,z+.10,iron,false);
  box(g,.05,.52,.10,-.83,1.24,z+.09,dark);
  box(g,.05,.52,.10,.47,1.24,z+.09,dark);
  box(g,2.6,.10,.09,0,hh-.10,z,steel);
  sign(i===1?'AUTOMATIC FEEDER':'CNC PROCESS CELL',0,hh+.10,z+.09,1.97,.28);
 }else if(i===3){
  box(g,2.25,.08,1.12,0,1.16,mz,steel);
  for(let a=0;a<4;a++)box(g,.08,.05,1.07,-.75+a*.5,1.23,mz,dark);
  cyl(g,.07,.55,.0,2.12,mz+.60,steel,12);
  cyl(g,.027,.24,0,1.73,mz+.60,steel,10);
  box(g,.80,.58,.12,1.05,1.95,mz+.7,black);box(g,.68,.42,.03,1.05,1.97,mz+.77,mat(0x74a49b,.35,.1),false);
 }else{
  for(let j=0;j<5;j++)cyl(g,.049,1.36,-1.05+j*.26,1.57,mz,neutral,12).rotation.x=Math.PI/2;
  box(g,.27,.74,.23,1.05,1.84,mz+.55,dark);
  box(g,.37,.17,.36,1.05,2.23,mz+.55,orange);
  sign('LABEL / SCAN',.44,1.39,mz+.94,1.42,.27);
 }
 batch(g);
}
