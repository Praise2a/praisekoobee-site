import {target} from "./model.js?v=doe3"
import * as T from '../vendor/three/three.module.min.js'
export function range(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true})
 if(!gl)return fallback(canvas)
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.025,100)
 scene.background=new T.Color(0xb9e1ef);scene.fog=new T.Fog(0xcfe9ee,12,39)
 scene.add(new T.HemisphereLight(0xfffaff,0xa7b9c3,1.62))
 const sun=new T.DirectionalLight(0xffefca,1.85);sun.position.set(-4,9,4);scene.add(sun)
 const coal=0x193545,steel=0x8296a0,orange=0xf37927,white=0xf9f5df,teal=0x018988
 function mesh(g,c,x,y,z,parent=scene){
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.5,metalness:c===steel?.45:.08}))
  m.position.set(x,y,z);parent.add(m);return m
 }
 const box=(c,x,y,z,w,h,d,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p)
 const cyl=(c,x,y,z,r,h,p)=>mesh(new T.CylinderGeometry(r,r,h,40),c,x,y,z,p)
 const pipe=(...a)=>{let m=cyl(...a);m.rotation.z=Math.PI/2;return m}
 const sphere=(c,x,y,z,r,p)=>mesh(new T.SphereGeometry(r,32,20),c,x,y,z,p)
 box(0x5b9274,6,-.05,0,70,.1,60)
 for(let i=-4;i<22;i++){
  box(i%2?0x398c78:0x328572,i,.002,0,1,.004,5)
  box(white,i,.006,0,.013,.003,5)
 }
 for(const s of [-1,1]){
  box(white,8,.01,s*2.45,24,.005,.05)
  if(s===1)continue
  box(0x294453,8,.19,s*3,26,.38,.08)
  for(let i=-4;i<22;i+=2){
   box(steel,i,.46,s*3,.04,.92,.04)
   box(white,i,.35,s*3,.32,.06,.1)
  }
  box(steel,8,.9,s*3,26,.035,.035)
 }
 // Packed stands on the far touchline. Use a separate random stream for scenery.
 const stands=new T.Group();scene.add(stands)
 const crowd=texture(4096,512,paintStand)
 const facade=new T.Mesh(new T.PlaneGeometry(40,5),new T.MeshBasicMaterial({map:crowd,fog:false}))
 facade.position.set(7,2.5,-4.5);stands.add(facade)
 box(coal,7,5.02,-4.4,40,.14,1.8,stands)
 box(steel,7,5.11,-3.5,40,.06,.08,stands)
 for(let i=-12;i<27;i+=2){
  box(coal,i,4.85,-4,.07,.25,1.3,stands)
  box(white,i,4.91,-3.47,1.65,.05,.05,stands)
 }
 const goal=new T.Group();scene.add(goal)
 for(let i=0;i<5;i++)cyl(i%2?white:orange,7,.012+i*.004,0,1.05-i*.22,.004,goal)
 cyl(coal,7,.75,-1.24,.023,1.5,goal);box(orange,7.29,1.33,-1.24,.58,.33,.02,goal)
 for(let i=1;i<=16;i++){
  const c=document.createElement('canvas');c.width=128;c.height=80
  const ctx=c.getContext('2d');ctx.fillStyle='#143542';ctx.fillRect(0,0,128,80);ctx.fillStyle='#fff';ctx.font='bold 49px Arial';ctx.textAlign='center';ctx.fillText(i+'m',64,63)
  const t=new T.CanvasTexture(c),s=new T.Sprite(new T.SpriteMaterial({map:t}))
  s.scale.set(.52,.325,1);s.position.set(i,.23,-2.93);scene.add(s)
 }
 const outdoor=scene.children.filter(o=>!o.isLight),sky=scene.background
 const rig=new T.Group();scene.add(rig)

 box(coal,0,.10,0,1.24,.12,.73,rig);box(steel,0,.186,0,1.16,.065,.67,rig)
 for(const s of [-1,1]){
  for(const t of [-1,1])cyl(coal,.49*t,.054,s*.29,.085,.10,rig)
  pipe(teal,0,.322,.215*s,.11,.87,rig)
  for(const t of [-1,1]){
   sphere(teal,.435*t,.322,.215*s,.11,rig)
   pipe(coal,.32*t,.322,.215*s,.118,.045,rig)
  }
 }
 cyl(coal,0,.473,0,.31,.087,rig);cyl(orange,0,.523,0,.274,.035,rig)
 const swivel=new T.Group();rig.add(swivel)
 const gun=new T.Group();swivel.add(gun);gun.position.y=.72
 for(const s of [-1,1]){
  box(coal,0,.635,.154*s,.235,.23,.045,swivel)
  const axle=cyl(steel,0,.72,.17*s,.118,.05,swivel);axle.rotation.x=Math.PI/2
  const cap=cyl(orange,0,.72,.20*s,.067,.025,swivel);cap.rotation.x=Math.PI/2
 }
 pipe(coal,-.19,0,0,.135,.36,gun);pipe(orange,-.34,0,0,.14,.07,gun)
 pipe(steel,-.405,0,0,.08,.08,gun)
 const barrel=pipe(steel,0,0,0,.087,1,gun),end=new T.Group();gun.add(end)
 pipe(orange,-.049,0,0,.11,.095,end);pipe(coal,0,0,0,.094,.025,end)
 const bore=pipe(0x07141c,.014,0,0,.065,.006,end)
 // Studio softboxes reflected in the polished components.
 function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h
  paint(c.getContext('2d'))
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
 }
 const env=texture(512,256,g=>{
  for(const [y,h,c] of [[0,256,'#8391a0'],[0,102,'#f6fbff'],[111,32,'#18212b'],[155,28,'#eee'],[200,56,'#35434c']]){
   g.fillStyle=c;g.fillRect(0,y,512,h)
  }
  for(let i=0;i<512;i+=125){g.fillStyle='white';g.fillRect(i,44,32,106)}
 })
 env.mapping=T.EquirectangularReflectionMapping

 function label(parent,x,y,z,w,h,paint){
  const map=texture(512,Math.round(512*h/w),paint)
  const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
  face.position.set(x,y,z);parent.add(face);return face
 }
 function disk(p,x,y,z,r,d,c,n=48){
  const part=mesh(new T.CylinderGeometry(r,r,d,n),c,x,y,z,p)
  part.rotation.x=Math.PI/2;return part
 }
 const rubber=0x101b23,brass=0xdd9943
 function screw(p,x,y,z,r){
  disk(p,x,y,z,r,.012,steel,6);disk(p,x,y,z+.007,r*.51,.003,rubber,6)
 }
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   cyl(rubber,.49*t,.021,.29*s,.09,.036,rig)
   cyl(steel,.49*t,.225,.29*s,.024,.014,rig)
   pipe(steel,.32*t,.322,.215*s,.119,.025,rig)
   pipe(steel,.531*t,.322,.215*s,.056,.036,rig)
  }
  box(steel,0,.084,.368*s,1.226,.012,.01,rig)
  pipe(coal,0,.322,.215*s,.111,.57,rig)
 }
 for(const i of [-.56,-.485,.485,.56])screw(rig,i,.125,.37,.017)
 label(rig,0,.137,.373,.78,.052,g=>{
  g.fillStyle='#eff6fa';g.font='bold 26px monospace';g.textAlign='center';g.fillText('PRECISION   /   PL–07     •     DOE II',256,27,490)
 })
 for(const y of [.445,.492,.542])cyl(steel,0,y,0,.312,.008,rig)
 for(let i=-12;i<=12;i++){
  const u=i*Math.PI/36
  box(white,.31*Math.sin(u),.47,.31*Math.cos(u),.004,i%3?.019:.035,.004,rig).rotation.y=u
 }
 const indexMark=box(orange,0,.515,.312,.014,.035,.014,swivel)
 // Graduated trunnion and moving elevation index.
 const axlePin=disk(swivel,0,.72,.207,.154,.027,coal)
 label(swivel,0,.72,.222,.302,.302,g=>{
  g.translate(256,256);g.fillStyle='#f4f5ef';g.beginPath();g.arc(0,0,246,0,7);g.fill()
  g.fillStyle='#152e3d';g.textAlign='center';g.font='bold 29px Arial'
  for(let i=0;i<=90;i+=2){
   g.save();g.rotate(-i*Math.PI/180);g.fillRect(i%10?221:206,-2,i%10?19:34,4)
   if(!(i%10)){g.translate(178,0);g.rotate(i*Math.PI/180);g.fillText(i+'',0,10)}
   g.restore()
  }
  g.fillText('DEG',-128,90)
 })
 box(0xe63915,.066,0,.226,.135,.009,.006,gun)
 disk(gun,0,0,.23,.068,.014,steel);disk(gun,0,0,.245,.054,.025,coal,16)
 screw(gun,0,0,.262,.03)
 for(const i of [-.37,-.31,-.12,-.095,-.07,.012,.035])pipe(steel,i,0,0,i<0?.138:.102,.012,gun)
 for(let i=0;i<10;i++)box(coal,-.215,.134*Math.cos(i*.628),.134*Math.sin(i*.628),.153,.012,.012,gun)
 pipe(steel,-.101,0,0,.107,.013,end);pipe(rubber,-.022,0,0,.112,.012,end)
 const scale=label(gun,0,0,.088,1,.042,g=>{
  g.fillStyle='#182733';for(let i=0;i<51;i++)g.fillRect(i*10,1,3,i%5?9:20)
 })
 // Air regulator with a pressure dial and a flexible supply line.
 const regulator=new T.Group();rig.add(regulator);regulator.position.set(-.407,.522,.342)
 cyl(brass,0,-.109,0,.035,.15,regulator)
 disk(regulator,0,0,0,.115,.077,rubber);disk(regulator,0,0,.041,.109,.02,steel)
 label(regulator,0,0,.052,.202,.202,g=>{
  g.translate(256,256);g.fillStyle='#fffef5';g.beginPath();g.arc(0,0,255,0,7);g.fill()
  g.font='bold 44px Arial';g.textAlign='center'
  for(let i=0;i<=30;i++){
   const a=(135+9*i)*Math.PI/180
   g.save();g.rotate(a);g.fillStyle=i>24?'#d83f24':'#101d29';g.fillRect(i%5?218:196,-3,i%5?19:41,6)
   if(!(i%5)){g.translate(157,0);g.rotate(-a);g.fillText(i+'',0,15)}
   g.restore()
  }
  g.fillStyle='#203747';g.fillText('kPa',0,105)
 })
 const needle=new T.Group();regulator.add(needle)
 box(0xe33d13,.033,0,.054,.094,.006,.003,needle);disk(regulator,0,0,.057,.012,.006,rubber)
 cyl(brass,0,.113,0,.032,.045,regulator);cyl(coal,0,.152,0,.048,.055,regulator)
 for(let i=0;i<18;i++)cyl(rubber,.046*Math.cos(i*.349),.152,.046*Math.sin(i*.349),.005,.048,regulator)
 const line=mesh(new T.TubeGeometry(),rubber,0,0,0,rig)
 let last=''
 const studio=new T.Color(0xf1f5f7)
 const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.ShadowMaterial({opacity:.19}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
 const contact=label(rig,0,.002,0,2.18,1.48,g=>{
  g.scale(1,.68);const grad=g.createRadialGradient(256,256,30,256,256,250)
  grad.addColorStop(0,'#081b30aa');grad.addColorStop(1,'#101e3000');g.fillStyle=grad;g.fillRect(0,0,512,512)
 })
 contact.rotation.x=-Math.PI/2
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-1.6,right:1.6,top:1.6,bottom:-1.6})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.004
 rig.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}
  if(o.material?.color.getHex()===steel){Object.assign(o.material,{metalness:.86,roughness:.22,envMap:env,envMapIntensity:.73});o.material.color.set(0xb5c3cc)}
 })
 const ball=sphere(0xffda32,0,0,0,.066),trail=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffde41}))
 scene.add(trail)
 const strip=texture(4096,64,g=>{
  g.fillStyle='#ffda50';g.fillRect(0,0,4096,64)
  g.fillStyle='#112838';g.font='bold 32px Arial'
  for(let n=0;n<400;n++){
   g.fillRect(n*10.24,0,2,n%20===0?60:n%10===0?30:14)
   if(n%20===0)g.fillText(n/20+' m',n*10.24+8,50)
  }
 })
 const tape=new T.Mesh(new T.PlaneGeometry(20,.25),new T.MeshBasicMaterial({map:strip}))
 tape.rotation.x=-Math.PI/2;tape.position.set(10,.038,1.62);scene.add(tape)
 const marker=new T.Mesh(new T.RingGeometry(.095,.106,56),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}))
 marker.rotation.x=-Math.PI/2;scene.add(marker)
 const pulse=new T.Mesh(new T.RingGeometry(.091,.102,40),new T.MeshBasicMaterial({color:0xdaffff,transparent:true,side:T.DoubleSide}))
 pulse.rotation.y=Math.PI/2;end.add(pulse)
 const pins=[regulator,scale,axlePin,ball,bore,indexMark]
 let x,shot,t,side=false,orbit=0,start,charge=1,zoom=0
 const draw=()=>{
  if(!x)return
  const a=x[2]*Math.PI/180,b=x[5]*Math.PI/180,l=x[1]/100
  swivel.rotation.y=-b;gun.rotation.z=a;barrel.scale.y=l;barrel.position.x=l/2;end.position.x=l;bore.scale.x=bore.scale.z=x[4]/14
  rig.position.set(-l*Math.cos(a)*Math.cos(b),0,-l*Math.cos(a)*Math.sin(b))
  goal.position.set(target[0]-7,0,target[1])
  const wide=!!(side||shot)
  outdoor.forEach(o=>o.visible=wide);scene.background=wide?sky:studio
  floor.visible=contact.visible=!wide;sun.castShadow=!wide
  needle.rotation.z=-(135+9*x[0]*charge)*Math.PI/180
  scale.scale.x=l-.15;scale.position.x=l/2-.025
  if(last!==x.join()){
   last=x.join()
   const v=new T.Vector3(-.445,0,0).applyEuler(gun.rotation).applyEuler(swivel.rotation)
   v.y+=.72
   line.geometry.dispose()
   line.geometry=new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-.55,.322,.215),new T.Vector3(-.68,.34,.22),new T.Vector3(-.69,.59,.1),v]),40,.017,12)
  }
  pulse.visible=!!shot&&t<.22
  if(pulse.visible){
   pulse.position.x=.03+1.35*t
   pulse.scale.setScalar(1+t*8)
   pulse.material.opacity=.88*(1-t/.22)
  }
  tape.visible=wide&&zoom<.5
  marker.visible=!!shot&&t>=shot.time
  if(marker.visible)marker.position.set(shot.y[0],.04,shot.y[1])
  ball.scale.setScalar((x[3]/40)**(1/3))
  const at=u=>new T.Vector3(...shot.at(u))
  if(shot){
   ball.position.copy(at(t));ball.position.y=Math.max(.037+.066*ball.scale.x,ball.position.y)
   trail.geometry.dispose();trail.geometry=new T.BufferGeometry().setFromPoints(Array.from({length:61},(_,i)=>at(t*i/60)))
  }else ball.position.set(0,.72+l*Math.sin(a),0)
  if(!shot&&charge<1){
   const gap=.26*(1-Math.min(1,charge*2.6))**2
   ball.position.addScaledVector(new T.Vector3(Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b)),gap)
  }
  trail.visible=!!shot&&zoom<.75
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
  if(shot){
   const ease=zoom*zoom*(3-2*zoom)
   const focus=ball.position.clone()
   focus.y=Math.max(.9,focus.y*.84)
   const depth=Math.max(4.3,4.1/cam.aspect)
   cam.position.set(focus.x,focus.y+1.8,focus.z+depth)
   const impact=new T.Vector3(shot.y[0],.04,shot.y[1])
   cam.position.lerp(impact.clone().add(new T.Vector3(0,1.14,1.03)),ease)
   focus.lerp(impact.clone().add(new T.Vector3(0,0,.13)),ease)
   cam.lookAt(focus)
  }else if(side){
   const d=Math.max(target[0]+1,8,shot?.y[0]||0)
   cam.position.set(d*.48,3,Math.max(5.6,(d+2)/cam.aspect*.1*13.4));cam.lookAt(d*.45,1,0)
  }else{
   const d=Math.max(2.04,2.22/cam.aspect),u=orbit+.36
   cam.position.set(rig.position.x+d*Math.sin(u),.47+.31*d,rig.position.z+d*Math.cos(u))
   cam.lookAt(rig.position.x,.47,rig.position.z)
  }
  renderer.render(scene,cam)
  if(!wide&&charge===1){
   const occupied=[]
   pins.forEach((o,i)=>{
    const pin=document.getElementById('pin'+i)
    if(!pin||pin.hidden)return
    const v=o.getWorldPosition(new T.Vector3()).project(cam)
    const cx=(v.x+1)*w/2,cy=(1-v.y)*h/2
    let left,top
    for(let n=0;n<72;n++){
     const r=(i===0||i===2?Math.min(h*.16,76):33)+Math.floor(n/12)*18,u=[2.9,-.65,.1,-1.4,0,1.7][i]+n*Math.PI/6
     left=Math.max(16,Math.min(w-16,cx+r*Math.cos(u)))
     top=Math.max(57,Math.min(h-24,cy+r*Math.sin(u)))
     if(occupied.every(([a,b])=>Math.hypot(left-a,top-b)>31))break
    }
    occupied.push([left,top]);pin.style.left=left+'px';pin.style.top=top+'px'
   })
  }
 }
 canvas.onpointerdown=e=>{start=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(start!=null&&!side&&!shot){orbit=Math.max(-4,Math.min(4,orbit+(e.clientX-start)/115));start=e.clientX;draw()}}
 canvas.onpointerup=canvas.onpointercancel=()=>start=null
 new ResizeObserver(draw).observe(canvas)
 return (settings,s=null,time=0,wide=false,pressure=1,close=0)=>{charge=pressure;zoom=close;x=settings;shot=s;t=time;side=wide;draw()}
}
function fallback(c){
 const g=c.getContext('2d')
 document.getElementById('pins').style.display='none'
 return (x,s,t,charge,pressure,zoom)=>{
  c.width=900;c.height=460;g.fillStyle='#bee4ef';g.fillRect(0,0,900,460);g.save();g.translate(-240,30);g.scale(.52,.58);paintStand(g);g.restore();g.fillStyle='#398c78';g.fillRect(0,365,900,95)
  const k=770/Math.max(target[0]+1,8,s?.y[0]||0)
  g.fillStyle='#fd7028';g.fillRect(80+(target[0]-.35)*k,364,.7*k,10)
  g.fillStyle='#193545';g.fillRect(25,330,90,35);g.save();g.translate(70,332);g.rotate(-x[2]*Math.PI/180);g.fillRect(-35,-9,x[1]*1.8,18);g.restore()
  if(zoom>0){
   g.translate(450,190);g.scale(1+zoom*2,1+zoom*2);g.translate(-80-k*s.y[0],-365)
   g.fillStyle='#398c78';g.fillRect(0,315,1600,200)
  }
  if(s){g.beginPath();for(let i=0;i<=80;i++){const [a,b]=s.at(i*t/80);g.lineTo(80+k*a,365-k*b)}g.stroke();g.fillStyle='gold';g.beginPath();g.arc(80+k*s.at(t)[0],365-k*s.at(t)[1],9,0,7);g.fill()}
 }
}

function paintStand(g){
 let seed=938
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(rand()*a.length)]
 const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const oval=(color,x,y,w,h)=>{
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()
 }
 const line=(color,w,x,y,a,b)=>{
  g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
 }
 g.lineCap='round'
 rect('#102535',0,0,4096,512)
 const shirts=['#fb593b','#f7f4e9','#069f95','#f9b92e','#247bc9','#233656','#d6284e','#9cd9ed']
 for(let tier=0;tier<2;tier++){
  const top=tier*219
  for(let j=0;j<6;j++){
   const y=top+33+j*31
   rect('#314557',0,y+5,4096,24)
   rect('#17293a',0,y+26,4096,6)
   for(let section=0;section<10;section++){
    const left=section*410
    for(let k=0;k<3;k++){
     rect('#687785',left,y+k*10,42,9)
     rect('#e9be6a',left,y+k*10,42,2)
    }
    for(let i=0;i<13;i++){
     const x=left+57+i*28+rand()*6,h=y-rand()*9
     const skin=pick(['#ffd7aa','#a55e38','#693e2d','#e3a678','#bd7b55'])
     const shirt=rand()<.32?shirts[(section+2*tier)%shirts.length]:pick(shirts)
     const hair=pick(['#241d1b','#151a26','#744027','#bf8442','#3d281f'])
     const cheer=rand()<.19
     rect('#172d47',x-13,y+12,27,20)
     for(const s of [-1,1]){
      const hand=x+s*(10+rand()*7),hy=h+(cheer?-11:27)+rand()*7
      line(skin,4,x+s*10,h+15,hand,hy)
      oval(skin,hand,hy,2.6,3)
      line(shirt,7,x+s*6,h+11,x+s*11,cheer?h+5:h+18)
     }
     oval(shirt,x,h+24,11,16)
     rect(skin,x-3,h+3,6,8)
     oval(hair,x,h,7.2,9);oval(skin,x,h+2,6,7)
     oval(hair,x,h-4,6.7,3.7)
     if(rand()<.24){oval(shirt,x,h-5,7.6,4);rect(shirt,x-8,h-4,17,2)}
     rect('#452e28',x-3,h+1,1.4,1.4);rect('#452e28',x+2,h+1,1.4,1.4)
     if(rand()<.35)rect('#ffffffaa',x-9,h+17,18,3)
    }
   }
  }
  const shade=g.createLinearGradient(0,top,0,top+200)
  shade.addColorStop(0,'#041225c0');shade.addColorStop(1,'#10253b35')
  rect(shade,0,top,4096,200)
  rect('#d4e4ec',0,top+193,4096,3)
  rect('#0e2437',0,top+196,4096,24)
  for(let x=0;x<4096;x+=410){
   rect('#24cfbb',x,top+201,170,4)
   rect('#ff8937',x+202,top+201,178,4)
  }
 }
 rect('#091e2e',0,424,4096,88)
 g.textAlign='center';g.font='bold 21px Arial'
 for(let i=0;i<13;i++){
  const x=i*330
  rect(i%2?'#006f73':'#0b3149',x,431,327,54)
  g.fillStyle='#fff';g.fillText(i%2?'PRECISION   /   PL–07':'ENGINEERING   LAB',x+164,465)
 }
 rect('#ff8537',0,486,4096,4)
}
