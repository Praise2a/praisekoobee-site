import * as T from '../vendor/three/three.module.min.js'
export function range(canvas){
 const gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true})
 if(!gl)return fallback(canvas)
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.025,100)
 scene.background=new T.Color(0xb9e1ef);scene.fog=new T.Fog(0xcfe9ee,12,39)
 scene.add(new T.HemisphereLight(0xfffaff,0xa7b9c3,2.1))
 const sun=new T.DirectionalLight(0xffefca,2.3);sun.position.set(-4,9,4);scene.add(sun)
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
 const rig=new T.Group();scene.add(rig)
 box(0x296654,0,.015,0,1.42,.01,.95,rig)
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
 const hose=new T.CatmullRomCurve3([new T.Vector3(-.43,.32,.22),new T.Vector3(-.57,.45,.28),new T.Vector3(-.46,.65,.16),new T.Vector3(0,.58,.12)])
 mesh(new T.TubeGeometry(hose,30,.02,10),orange,0,0,0,swivel)
 const ball=sphere(0xffda32,0,0,0,.066),trail=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffde41}))
 scene.add(trail)
 let x,shot,t,side=false,orbit=0,start
 const draw=()=>{
  if(!x)return
  const a=x[2]*Math.PI/180,b=x[5]*Math.PI/180,l=x[1]/100
  swivel.rotation.y=-b;gun.rotation.z=a;barrel.scale.y=l;barrel.position.x=l/2;end.position.x=l;bore.scale.x=bore.scale.z=x[4]/14
  rig.position.set(-l*Math.cos(a)*Math.cos(b),0,-l*Math.cos(a)*Math.sin(b))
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
   cam.position.set(-1.9*Math.cos(orbit),1.38,1.9*Math.sin(orbit)+1.17);cam.lookAt(.55,.61,0)
  }
  renderer.render(scene,cam)
 }
 canvas.onpointerdown=e=>{start=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(start!=null&&!side&&!shot){orbit=Math.max(-.52,Math.min(2.8,orbit+(e.clientX-start)/115));start=e.clientX;draw()}}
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
