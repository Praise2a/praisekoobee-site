// Orthographic site model. Plant coordinates are independent of screen size.
export function campus(canvas,inspect){
 const c=canvas.getContext('2d'),points=[]
 const P=(x,z,h=0)=>[480+15*x-10*z,224+3.7*x+7*z-14*h]
 const poly=(pts,color,line)=>{
  c.beginPath()
  pts.forEach(p=>c.lineTo(...p));c.closePath();c.fillStyle=color;c.fill()
  if(line){c.strokeStyle=line;c.lineWidth=.6;c.stroke()}
 }
 const deck=(x,z,w,d,h,color)=>poly([P(x,z,h),P(x+w,z,h),P(x+w,z+d,h),P(x,z+d,h)],color)
 function box(x,z,w,d,h,top,front,side,b=0){
  poly([P(x,z+d,b),P(x+w,z+d,b),P(x+w,z+d,b+h),P(x,z+d,b+h)],front)
  poly([P(x+w,z,b),P(x+w,z+d,b),P(x+w,z+d,b+h),P(x+w,z,b+h)],side)
  deck(x,z,w,d,b+h,top)
 }
 function tube(x,z,h,l,r,color){
  const a=P(x,z,h),b=P(x+l,z,h)
  c.strokeStyle=color;c.lineWidth=r*2;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
  for(const [size,fill] of [[1,'#cbd8db'],[.65,'#283e49']]){
   c.beginPath();c.ellipse(...b,r*.63*size,r*size,.14,0,7);c.fillStyle=fill;c.fill()
  }
 }
 const tags=[]
 function hall(x,z,w,d,h,id,name,accent='#328695'){
  deck(x+.6,z+.6,w+.6,d+.4,0,'#243a464d')
  box(x,z,w,d,h,'#b0c4cf','#e0e8e8','#6b8597')
  box(x,z,w,d,.36,accent,accent,'#194962',h-.45)
  for(let i=0;i<w;i+=.45)deck(x+i,z,.07,d,h+.01,'#859caa')
  for(let i=1;i<w-1;i+=3)deck(x+i,z+.6,1,d-1.2,h+.03,'#dcebf0')
  for(let i=.65;i<w-1;i+=2.4){
   box(x+i,z+d,1.7,.07,h*.56,'#94b5bd','#27485e','#173448')
   box(x+i,z+d,1.7,.08,.32,'#58798b','#6fbdcc','#2f6576',h*.62)
   deck(x+i,z+d+.05,1.7,.14,.02,'#ffcb53')
  }
  tags.push([P(x+w/2,z+d/2,h+.7),id,name])
 }
 function truck(x,z,load){
  deck(x,z,5.7,1.85,.02,'#2b3744')
  box(x,z,5.6,1.55,.28,'#354e61','#202c37','#263b42',.36)
  for(const i of [.5,1.2,3.7,5]){
   const a=P(x+i,z+1.64,.4)
   for(const [r,color] of [[5.6,'#172736'],[2.4,'#adbdc5']]){c.fillStyle=color;c.beginPath();c.arc(...a,r,0,7);c.fill()}
  }
  box(x+4.3,z,1.4,1.55,1.34,'#ffcc60','#ef861e','#bf5717',.65)
  box(x+4.6,z-.01,1.12,1.58,.49,'#557681','#28465c','#132d40',1.22)
  if(load)for(let i=0;i<3;i++)tube(x,z+.3+i*.46,.93,4,3.6,'#91abb9')
  else for(let i=0;i<3;i++)tube(x+i*1.35,z+.8,1.25,1,8,'#798f9f')
 }
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect()
  const x=(e.clientX-r.left)*960/r.width,y=(e.clientY-r.top)*448/r.height
  for(const [a,b,w,id] of points)if(Math.abs(x-a)<w/2+4&&Math.abs(y-b)<17)return inspect(id)
 }
 return function draw(t,h,active,stock,shipping){
  c.setTransform(canvas.width/960,0,0,canvas.height/448,0,0)
  tags.length=points.length=0
  c.fillStyle='#203b4b';c.fillRect(0,0,960,448)
  for(let i=-48;i<48;i+=3){
   deck(i,-50,.04,100,0,'#284858');deck(-50,i,100,.04,0,'#284858')
  }
  box(-22,-17,44,34,.6,'#aab8b7','#708796','#4a6476',-.6)
  for(const z of [-6,10]){
   deck(-22,z,44,4,0,'#475966')
   for(let i=-22;i<22;i+=2)deck(i,z+2,1,.1,.02,'#dae3db')
   for(const i of [0,3.9])deck(-22,z+i,44,.1,.01,'#f5c75b')
  }
  // Receiving lane and elevated coil transfer.
  hall(-20,-15,10,7,3,0,'01  Coil store')
  hall(-8,-15,9,7,3.2,1,'02  Workshop','#b66f36')
  hall(3,-15,7,7,2.8,2,'03  Utilities')
  for(let i=0;i<3;i++){
   const p=P(4.5+i*2,-11,2.85)
   c.fillStyle='#364f60';c.beginPath();c.ellipse(...p,11,6,0,0,7);c.fill()
   for(let j=0;j<4;j++){const a=t+j*1.57;c.fillStyle='#9eb8c1';c.fillRect(p[0]+Math.cos(a)*6-2,p[1]+Math.sin(a)*3,5,2)}
  }
  hall(12,-15,8,7,3.2,3,'04  Quality lab','#3873aa')
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)tube(-20+i*2,j*2.5,1,1.25,12,'#536e80')
  for(let x of [-21,-14])box(x,7,.27,.35,4,'#ffc85b','#d98720','#9e4b0d')
  box(-21,7,7.25,.4,.5,'#ffe098','#ffb937','#a96513',4)
  const cx=-20.5+2.7*(1+Math.sin(t*.45)),lift=1.9+.6*Math.cos(t*.9)
  box(cx,7,.15,.12,4-lift,'#33414e','#33414e','#33414e',lift)
  tube(cx-.45,7,lift,1,9,'#536d7c')
  truck(-21+(t*1.25%37),-5.8,false)
  hall(-11,-.8,20,8,4.3,4,'05  ERW pipe mill','#047d72')
  for(let i=0;i<4;i++)for(let j=0;j<Math.min(4,Math.ceil(stock/100));j++)tube(11,i*2,.42+j*.8,7,5.4,'#708998')
  tags.push([P(15,3,3),5,'06  Dispatch'])
  truck(shipping?12+Math.min(3,t%4):(-21+(t*1.6+16)%37),11.6,true)
  for(let i=0;i<4;i++){
   const x=-9+(i*4+t*.65)%17
   box(x,8.3,.24,.25,.65,'#f3f1e3','#153450','#182c4c')
   box(x,8.3,.24,.25,.32,'#ffdd43','#ffaf21','#e48217',.55)
  }
  if(active)deck(-10,7.25,18,.23,.05,'#6cffbb')
  const dark=Math.min(.6,Math.max(0,(h-16)*.12,(8-h)*.18))
  c.fillStyle='rgba(6,22,58,'+dark+')';c.fillRect(0,0,960,448)
  if(dark>.05)for(let i=-20;i<21;i+=4)for(let z of [-6,10]){
   const p=P(i,z),g=c.createRadialGradient(...p,0,...p,25)
   g.addColorStop(0,'#ffdc85ab');g.addColorStop(1,'#ffe18600');c.fillStyle=g;c.fillRect(p[0]-25,p[1]-25,50,50)
  }
  c.font='600 14px Arial';c.textAlign='center'
  for(const [[x,y],id,label] of tags){
   const w=c.measureText(label).width+20
   c.fillStyle=id===4&&active?'#006951':'#0e293df5';c.fillRect(x-w/2,y-13,w,26)
   c.fillStyle='white';c.fillText(label,x,y+5);points.push([x,y,w,id])
  }
 }
}
