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
  box(0x294453,8,.19,s*3,26,.38,.08)
  for(let i=-4;i<22;i+=2){
   box(steel,i,.46,s*3,.04,.92,.04)
   box(white,i,.35,s*3,.32,.06,.1)
  }
  box(steel,8,.9,s*3,26,.035,.035)
  for(let i=0;i<30;i++){
   let x=i*1.1-6,z=s*(6+i%4)
   cyl(0x655447,x,.5,z,.12,1)
   mesh(new T.ConeGeometry(.8,2.5+i%3*.6,8),i%2?0x315955:0x407366,x,1.7,z)
  }
 }
 for(let i=0;i<19;i++)mesh(new T.ConeGeometry(4+i%4,5+i%6,7),0x7a9c9c,20*Math.cos(i),1,20*Math.sin(i))
 for(let i=0;i<5;i++)cyl(i%2?white:orange,7,.012+i*.004,0,1.05-i*.22,.004)
 cyl(coal,7,.75,-1.24,.023,1.5);box(orange,7.29,1.33,-1.24,.58,.33,.02)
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
 box(orange,0,.515,.312,.014,.035,.014,swivel)
 // Graduated trunnion and moving elevation index.
 disk(swivel,0,.72,.207,.154,.027,coal)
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
 let x,shot,t,side=false,orbit=0,start
 const draw=()=>{
  if(!x)return
  const a=x[2]*Math.PI/180,b=x[5]*Math.PI/180,l=x[1]/100
  swivel.rotation.y=-b;gun.rotation.z=a;barrel.scale.y=l;barrel.position.x=l/2;end.position.x=l;bore.scale.x=bore.scale.z=x[4]/14
  rig.position.set(-l*Math.cos(a)*Math.cos(b),0,-l*Math.cos(a)*Math.sin(b))
  const wide=!!(side||shot)
  outdoor.forEach(o=>o.visible=wide);scene.background=wide?sky:studio
  floor.visible=contact.visible=!wide;sun.castShadow=!wide
  needle.rotation.z=-(135+9*x[0])*Math.PI/180
  scale.scale.x=l-.15;scale.position.x=l/2-.025
  if(last!==x.join()){
   last=x.join()
   const v=new T.Vector3(-.445,0,0).applyEuler(gun.rotation).applyEuler(swivel.rotation)
   v.y+=.72
   line.geometry.dispose()
   line.geometry=new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(-.55,.322,.215),new T.Vector3(-.68,.34,.22),new T.Vector3(-.69,.59,.1),v]),40,.017,12)
  }
  ball.scale.setScalar((x[3]/40)**(1/3))
  const at=u=>new T.Vector3(...shot.at(u))
  if(shot){
   ball.position.copy(at(t));ball.position.y=Math.max(.065,ball.position.y)
   trail.geometry.dispose();trail.geometry=new T.BufferGeometry().setFromPoints(Array.from({length:61},(_,i)=>at(t*i/60)))
  }else ball.position.set(0,.72+l*Math.sin(a),0)
  trail.visible=!!shot
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
  if(side||shot){
   const d=Math.max(8,shot?.y[0]||0)
   cam.position.set(d*.48,3,Math.max(5.6,(d+2)/cam.aspect*.1*13.4));cam.lookAt(d*.45,1,0)
  }else{
   const d=Math.max(2.04,2.22/cam.aspect),u=orbit+.36
   cam.position.set(rig.position.x+d*Math.sin(u),.47+.31*d,rig.position.z+d*Math.cos(u))
   cam.lookAt(rig.position.x,.47,rig.position.z)
  }
  renderer.render(scene,cam)
 }
 canvas.onpointerdown=e=>{start=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(start!=null&&!side&&!shot){orbit=Math.max(-4,Math.min(4,orbit+(e.clientX-start)/115));start=e.clientX;draw()}}
 canvas.onpointerup=canvas.onpointercancel=()=>start=null
 new ResizeObserver(draw).observe(canvas)
 return (settings,s=null,time=0,wide=false)=>{x=settings;shot=s;t=time;side=wide;draw()}
}
function fallback(c){
 const g=c.getContext('2d')
 return (x,s,t)=>{
  c.width=900;c.height=460;g.fillStyle='#bee4ef';g.fillRect(0,0,900,460);g.fillStyle='#398c78';g.fillRect(0,365,900,95)
  const k=770/Math.max(8,s?.y[0]||0)
  g.fillStyle='#fd7028';g.fillRect(80+6.65*k,364,.7*k,10)
  g.fillStyle='#193545';g.fillRect(25,330,90,35);g.save();g.translate(70,332);g.rotate(-x[2]*Math.PI/180);g.fillRect(-35,-9,x[1]*1.8,18);g.restore()
  if(s){g.beginPath();for(let i=0;i<=80;i++){const [a,b]=s.at(i*t/80);g.lineTo(80+k*a,365-k*b)}g.stroke();g.fillStyle='gold';g.beginPath();g.arc(80+k*s.at(t)[0],365-k*s.at(t)[1],9,0,7);g.fill()}
 }
}
