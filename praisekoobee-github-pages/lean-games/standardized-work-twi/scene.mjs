import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const materials=new Map();
function mat(c,rough=.68,metal=0){let key=[c,rough,metal].join(',');if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color:c,roughness:rough,metalness:metal}));return materials.get(key)}
const steel=mat(0x81939b,.42,.62),dark=mat(0x293238),blue=mat(0x326272),gold=mat(0xe3ae45),black=mat(0x202427),card=mat(0xa38858),green=mat(0x346f59),orange=mat(0xd56626);
function box(p,w,h,d,x,y,z,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function cylinder(p,r,h,x,y,z,m,rt=r,n=20){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,r,h,n),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function bar(p,a,b,r,m){const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),o=cylinder(p,r,v.length(),0,0,0,m);o.position.copy(new THREE.Vector3(...a).add(new THREE.Vector3(...b)).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o}
function label(p,text,w=3.6,h=.65,x=0,y=3,z=0,bg='#253740'){const c=document.createElement('canvas');c.width=512;c.height=112;const ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#efe8d6';ctx.font='bold 37px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,56);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}));o.position.set(x,y,z);p.add(o);return o}
function pump(p,x,y,z,finish=blue){let g=new THREE.Group();g.position.set(x,y,z);p.add(g);box(g,.95,.12,.62,0,.03,0,steel);const main=cylinder(g,.27,.8,0,.32,0,finish,.27,24);main.rotation.z=Math.PI/2;const cap=cylinder(g,.33,.15,-.44,.32,0,steel);cap.rotation.z=Math.PI/2;const flange=cylinder(g,.24,.12,.47,.32,0,steel);flange.rotation.z=Math.PI/2;for(let i=0;i<8;i++){let a=i*Math.PI/4;let b=cylinder(g,.042,.08,-.535,.32+.26*Math.cos(a),.26*Math.sin(a),dark,.042,6);b.rotation.z=Math.PI/2}cylinder(g,.13,.33,0,.64,0,steel);cylinder(g,.22,.08,0,.83,0,steel);box(g,.22,.14,.25,.15,.61,-.15,dark);for(let i=0;i<8;i++)box(g,.045,.25,.53,-.18+i*.065,.33,0,finish);return g}
function bench(p,x,z,w=3.7,d=1.65){let g=new THREE.Group();g.position.set(x,0,z);p.add(g);box(g,w,.16,d,0,1.1,0,steel);for(const X of [-w/2+.17,w/2-.17])for(const Z of [-d/2+.15,d/2-.15])box(g,.13,1.04,.13,X,.52,Z,dark);box(g,w-.3,.13,d-.2,0,.38,0,blue);box(g,w,.22,.12,0,1.3,-d/2+.05,dark);return g}
function tote(p,x,y,z,c=blue){box(p,.75,.32,.53,x,y,z,c);box(p,.69,.04,.45,x,y+.18,z,dark);box(p,.36,.08,.02,x,y+.02,z+.28,card);}
function shelf(p,x,z){let g=new THREE.Group();g.position.set(x,0,z);p.add(g);for(let a of [-1.9,1.9])for(let b of [-.58,.58])box(g,.11,3.2,.11,a,1.6,b,blue);for(let h of [.48,1.25,2.04,2.76]){box(g,4,.1,1.2,0,h,0,steel);for(let j=0;j<4;j++)tote(g,-1.45+j*.97,h+.22,.05,j%2?green:blue)}label(g,'RAW COMPONENTS',3.5,.45,0,3.35,.61)}
function worker(p,x,z,color=0xd8a641){const g=new THREE.Group();g.position.set(x,0,z);p.add(g);const skin=mat(0xa77857),vest=mat(color),pants=mat(0x243746),shirt=mat(0x547788),helmet=mat(0xecc452);
box(g,.52,.65,.31,0,1.29,0,shirt);box(g,.48,.38,.34,0,1.35,.012,vest);for(let x of [-.13,.13])box(g,.045,.4,.35,x,1.36,0,steel);box(g,.51,.08,.36,0,1.17,0,steel);cylinder(g,.16,.26,0,1.79,0,skin,.145);const dome=new THREE.Mesh(new THREE.SphereGeometry(.19,18,9,0,Math.PI*2,0,Math.PI/2),helmet);dome.position.set(0,1.91,0);g.add(dome);cylinder(g,.213,.033,0,1.91,0,helmet);box(g,.27,.06,.05,0,1.8,.154,black);for(let x of [-.15,.15]){bar(g,[x,.98,0],[x,.27,0],.112,pants);box(g,.25,.17,.39,x,.12,.07,black)}let arms=[];for(let side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.3,1.52,0);arm.rotation.z=side*.3;arm.rotation.x=-.4;g.add(arm);bar(arm,[0,0,0],[0,-.34,.03],.095,shirt);bar(arm,[0,-.34,.03],[0,-.58,.14],.073,skin);box(arm,.155,.16,.14,0,-.61,.15,black);arms.push(arm)}return {g,arms}}
function floorMark(p,x,z,w,d,c=gold){box(p,w,.018,d,x,.012,z,c)}
function toolBoard(p,x,z){box(p,2.8,1.25,.06,x,2.03,z,dark);for(let i=0;i<5;i++){let h=.53+i*.05;bar(p,[x-1+i*.48,2.5-h,z+.08],[x-1+i*.48,2.48,z+.08],.045,steel)}}
export function createScene(canvas,fallback){
 let renderer;
 try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false})}catch(err){canvas.hidden=true;fallback.hidden=false;return {setCamera(){},setPlan(){},setProgress(){},pause(){},resize(){}}}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.26;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x374047);scene.fog=new THREE.Fog(0x374047,105,200);const camera=new THREE.PerspectiveCamera(40,1,.1,180),controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.09;controls.minDistance=12;controls.maxDistance=125;controls.maxPolarAngle=Math.PI/2-.15;
 const amb=new THREE.HemisphereLight(0xe7f0f4,0x3d413b,2.0);scene.add(amb);const sun=new THREE.DirectionalLight(0xfff0d7,3.2);sun.position.set(-14,28,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-27;sun.shadow.camera.right=27;sun.shadow.camera.top=21;sun.shadow.camera.bottom=-21;sun.shadow.bias=-.0004;scene.add(sun);
 const g=new THREE.Group();scene.add(g);box(g,42,.25,20,0,-.15,0,mat(0x6d7779,.94));box(g,38,.04,13,0,-.006,0,mat(0x49716a,.9));
 for(let x=-20;x<=20;x+=5){floorMark(g,x,-8,.04,3,steel);floorMark(g,x,8,.04,3,steel)}for(let z of [-6.5,6.5]){floorMark(g,0,z,39,.12);for(let x=-19;x<19;x+=1.5)floorMark(g,x,z+.25,.75,.08)}
 for(let x of [-20,-11,-2,7,16,20]){box(g,.28,6.5,.35,x,3.25,-9.6,steel);box(g,.35,.25,.45,x,.12,-9.6,gold);box(g,.27,6.5,.35,x,3.25,9.6,steel)}
 box(g,42,6.2,.18,0,3.15,-10,mat(0x4c565a));for(let x=-18;x<=18;x+=4){box(g,3.2,1.55,.09,x,4.75,-9.82,mat(0xabcbd0,.25,.15));box(g,3.4,.09,.13,x,4.0,-9.76,steel)}
 for(let x=-16;x<=16;x+=8){box(g,.17,.18,19,x,6.55,0,steel);box(g,.12,.08,7,x,6.25,0,mat(0xfff5db,.3));}
 // Real process stations. Labels sit above, facing the camera.
 const xs=[-13,-6,1,8,14],names=['01 RECEIVING','02 ASSEMBLY','03 GUARDED TEST','04 PACK & LABEL','05 DISPATCH'];
 xs.forEach((x,i)=>{floorMark(g,x,-2.5,5.8,.09);floorMark(g,x,4.7,5.8,.09);label(g,names[i],4.5,.58,x,3.65,-1.3,i===2?'#4e3c2b':'#243e46')});
 shelf(g,-14,-5);shelf(g,14,-5);
 let benches=[];for(let [i,x] of xs.entries()){let w=i===2?3.8:4;benches.push(bench(g,x,0,w,2.0))}
 tote(benches[0],-1.25,1.42,0);tote(benches[0],.95,1.42,0,green);pump(benches[0],0,1.18,0,steel);
 pump(benches[1],-.25,1.18,.2);toolBoard(g,-6,-1.1);box(benches[1],1.25,.1,.9,0,1.28,.18,black);for(let i=0;i<2;i++){let torque=bar(benches[1],[1.1,1.23,-.3],[1.45,1.8,-.3],.07,steel);box(benches[1],.15,.34,.15,1.45,1.9,-.3,blue)}
 // Guarded automated test enclosure: mesh framing, transparent polycarbonate,
 // pressure/gauge panel, physical interlock and stack light.
 const test=benches[2];for(let x of [-1.68,1.68])for(let z of [-.85,.85])box(test,.11,1.88,.11,x,2.17,z,gold);
 for(let x of [-1.68,1.68])for(let y of [1.27,3.06])box(test,.1,.11,1.8,x,y,0,gold);
 for(let z of [-.85,.85])for(let y of [1.27,3.06])box(test,3.46,.11,.11,0,y,z,gold);
 const guard=new THREE.MeshStandardMaterial({color:0xaed1c3,roughness:.18,metalness:.05,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
 box(test,3.25,1.65,.035,0,2.16,.84,guard);box(test,.035,1.65,1.72,-1.64,2.16,0,guard);box(test,.035,1.65,1.72,1.64,2.16,0,guard);
 box(test,.1,.36,.08,.15,2.1,.91,dark);pump(test,0,1.2,0,steel);box(test,.74,.9,.4,2.06,1.96,-.1,dark);box(test,.58,.36,.03,2.06,2.17,.12,green);box(test,.12,.12,.04,1.9,1.8,.13,orange);cylinder(test,.11,.35,1.38,3.3,.22,steel);const light=cylinder(test,.14,.16,1.38,3.58,.22,mat(0x6ecf79));light.material=new THREE.MeshStandardMaterial({color:0x6ecf79,emissive:0x1d7c30,emissiveIntensity:.7});
 box(test,2.8,.08,.13,0,1.25,.96,gold);
 for(let i=0;i<3;i++){box(benches[3],.8,.55,.65,-1.15+i*.9,1.49,.07,card);box(benches[3],.06,.56,.65,-1.15+i*.9,1.49,.07,mat(0x9e7c40));box(benches[3],.3,.16,.012,-1.15+i*.9,1.52,.405,mat(0xefe7d4))}
 for(let i=0;i<4;i++)box(benches[4],.65,.48,.63,-1.3+i*.85,1.45,0,card);
 // Transfer conveyor with actual rollers, end stops and line-side containers.
 box(g,32,.1,.75,0,.83,3.1,dark);for(let x=-15.7;x<16;x+=.45){const r=cylinder(g,.105,.87,x,.96,3.1,steel,undefined,12);r.rotation.x=Math.PI/2}for(let x=-15;x<=15;x+=4)for(let z of [2.77,3.43])box(g,.1,.87,.1,x,.43,z,dark);for(let z of [2.7,3.5])box(g,32,.12,.08,0,1.02,z,blue);
 const units=[];for(let i=0;i<8;i++)units.push(pump(g,-15+i*4.2,1.12,3.1,i%2?blue:steel));
 let operators=[worker(g,-13,1.28),worker(g,-6,1.28),worker(g,1,1.28),worker(g,8,1.28),worker(g,14,1.28)];
 // Distinct PPE-clad staff; assigned work is summarized by the plan status.
 operators.forEach((o,i)=>o.g.rotation.y=Math.PI);
 // Material transfer cart and outbound pallet racks.
 let cart=new THREE.Group();g.add(cart);cart.position.set(-10,0,5.4);box(cart,1.75,.16,.95,0,.32,0,blue);for(let x of [-.65,.65])for(let z of [-.36,.36])cylinder(cart,.13,.09,x,.14,z,black).rotation.x=Math.PI/2;bar(cart,[-.7,.35,0],[-.7,1.2,0],.08,steel);bar(cart,[-.7,1.2,-.34],[-.7,1.2,.34],.06,steel);tote(cart,.2,.57,0,green);
 for(let x of [17,19]){for(let i=0;i<4;i++)box(g,.95,.47,.8,x+(i%2)*.3,.45+Math.floor(i/2)*.49,5.7,card);box(g,1.5,.13,1.3,x,.1,5.7,mat(0x886543))}
 // Camera presets and replay indicators.
 const views={overview:{p:[27,24,25],t:[0,.6,0]},assembly:{p:[-9,8,10],t:[-7,1.2,0]},test:{p:[6,6,9],t:[1,1.5,0]},pack:{p:[19,8,10],t:[12,1.3,1]}};
 let activeView='overview';
 function fitOverview(){
   const target=new THREE.Vector3(0,1.6,0),dir=new THREE.Vector3(.64,.83,1).normalize();
   let dist=36;
   // Project every corner of the complete facility into this canvas. Mobile
   // aspect ratios require a wider camera distance than desktop.
   const corners=[];for(const x of [-21,21])for(const y of [0,6.7])for(const z of [-10,10])corners.push(new THREE.Vector3(x,y,z));
   while(dist<122){
     camera.position.copy(target).addScaledVector(dir,dist);camera.lookAt(target);camera.updateMatrixWorld(true);
     if(corners.every(p=>{const v=p.clone().project(camera);return Math.abs(v.x)<=.91&&Math.abs(v.y)<=.87}))break;
     dist+=2;
   }
   controls.target.copy(target);controls.update();
 }
 function setCamera(name){activeView=name in views?name:'overview';if(activeView==='overview'){fitOverview();return}const v=views[activeView];camera.position.fromArray(v.p);controls.target.fromArray(v.t);controls.update()}
 let running=true,progress=0,plan=null,focusStation=0;
 const taskX=[-13,-13,-6,-6,1,1,1,8,14];
 function updateWorkers(){if(!plan)return;operators.forEach((o,i)=>{const indices=plan.assignment.map((op,j)=>op===i+1?j:-1).filter(j=>j>=0);o.g.visible=i<plan.people&&indices.length>0;if(o.g.visible){o.g.position.x=indices.map(j=>taskX[j]).reduce((a,b)=>a+b,0)/indices.length;}})}
 function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(activeView==='overview')fitOverview()}}
 new ResizeObserver(resize).observe(canvas);resize();
 let t0=performance.now(),last=t0;
 function frame(now){requestAnimationFrame(frame);let dt=Math.min(50,now-last);last=now;if(running){t0+=dt;const s=t0*.001;operators.forEach((o,i)=>{if(!o.g.visible)return;if(plan){const locations=plan.assignment.map((op,j)=>op===i+1?taskX[j]:null).filter(x=>x!==null);const k=(s*.16+i*.4)%locations.length;const a=locations[Math.floor(k)],b=locations[(Math.floor(k)+1)%locations.length];if(Number.isFinite(a)&&Number.isFinite(b))o.g.position.x=a+(b-a)*(k-Math.floor(k))}o.arms.forEach((a,j)=>{a.rotation.x=-.55+.37*Math.sin(s*2.1+i+j*.5);a.rotation.z=(j?1:-1)*(.19+.1*Math.sin(s+i))})});cart.position.x=-11+5*Math.sin(s*.23);units.forEach((u,i)=>{u.position.x=-15.5+((i*4.3+progress*95+(progress===0?0:s*.035))%31.0)});light.material.emissiveIntensity=focusStation?1.3:.6+.18*Math.sin(s*2)}controls.update();if(canvas.clientWidth>0&&canvas.clientHeight>0)renderer.render(scene,camera)}
 requestAnimationFrame(frame);
 return {setCamera,setPlan(p){plan=p;updateWorkers()},setProgress(ratio,st){progress=Math.max(0,Math.min(1,ratio));focusStation=st||0},pause(v){running=!v},resize};
}
