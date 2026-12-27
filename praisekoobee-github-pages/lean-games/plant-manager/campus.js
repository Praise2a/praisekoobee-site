// Isometric industrial campus. Readings are provided by the existing shift engine;
// all geometry and vehicle movements are illustrative, not separate production.
import {shiftLighting,lightingLabel} from './shift-lighting.js'
export const campusDepartments=[
 [0,'Coil store',1],[1,'Workshop',5],[2,'Utilities',7],[3,'Quality lab',6],
 [4,'ERW pipe mill','line'],[5,'Dispatch',3],[6,'Slitting',4],[7,'Security gate',8],[8,'Offices',9]
]
export function campus(canvas,inspect){
 const c=canvas.getContext('2d'),W=1240,H=620,points=[],areas=[],tags=[]
 const mix=(a,b,k)=>'#'+[16,8,0].map(n=>Math.round(((a>>n)&255)*(1-k)+((b>>n)&255)*k).toString(16).padStart(2,'0')).join('')
 let transform={scale:1,x:0,y:0},hover=-1;const windows=[]
 const P=(x,z,h=0)=>[620+14*x-9*z,305+3.2*x+6.2*z-15*h]
 const poly=(pts,color,line,width=.7)=>{
  c.beginPath();pts.forEach(p=>c.lineTo(...p));c.closePath()
  if(color){c.fillStyle=color;c.fill()}if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
 }
 const path=(pts,color,width=1)=>{c.beginPath();pts.forEach(p=>c.lineTo(...p));c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 const deck=(x,z,w,d,h,color,line)=>poly([P(x,z,h),P(x+w,z,h),P(x+w,z+d,h),P(x,z+d,h)],color,line)
 const ellipse=(x,y,rx,ry,color,line)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();if(line){c.strokeStyle=line;c.lineWidth=.8;c.stroke()}}
 function box(x,z,w,d,h,top,front,side,b=0){
  poly([P(x,z+d,b),P(x+w,z+d,b),P(x+w,z+d,b+h),P(x,z+d,b+h)],front)
  poly([P(x+w,z,b),P(x+w,z+d,b),P(x+w,z+d,b+h),P(x+w,z,b+h)],side)
  deck(x,z,w,d,b+h,top)
 }
 function cylinder(x,z,h,r,base=0,color='#728b93'){
  const [a,b]=P(x,z,base),[u,v]=P(x,z,base+h)
  c.fillStyle=color;c.fillRect(a-r,v,r*2,b-v);ellipse(a,b,r,r*.39,color);ellipse(u,v,r,r*.39,'#c6d1d1','#667e86')
 }
 function tube(x,z,h,l,r,color){
  const a=P(x,z,h),b=P(x+l,z,h)
  c.lineCap='butt';path([a,b],color,r*2);path([[a[0],a[1]-r*.4],[b[0],b[1]-r*.4]],'#d2dce455',r*.4)
  ellipse(...b,r*.65,r,'#b4c4cc','#556a73');ellipse(...b,r*.43,r*.66,'#263b43')
 }
 function marker(x,z,w,d,label,id,h=0){
  areas.push({id,pts:[P(x,z,h),P(x+w,z,h),P(x+w,z+d,h),P(x,z+d,h)]})
  tags.push({at:P(x+w/2,z+d/2,h+.75),id,label})
 }
 function hall(x,z,w,d,h,id,name,accent){
  deck(x+.65,z+.55,w+1.4,d+.9,.02,'#21354246')
  box(x,z,w,d,h,'#bac6c9','#c9d3d1','#84969c')
  // Corrugated siding, darker structural columns, plinth and glazed clerestory.
  for(let i=.15;i<w;i+=.42)path([P(x+i,z+d,.12),P(x+i,z+d,h-.2)],'#748b9145',.7)
  for(let i=.2;i<d;i+=.46)path([P(x+w,z+i,.12),P(x+w,z+i,h-.2)],'#526b764f',.7)
  box(x,z+d,w,.035,.32,accent,accent,'#3d565d')
  for(let i=.7;i<w-1.25;i+=2.45){
   const doorW=Math.min(1.63,w-i-.4)
   box(x+i,z+d,doorW,.09,h*.55,'#6a838c','#405761','#2b444e')
   for(let j=.2;j<h*.55;j+=.22)path([P(x+i,z+d+.11,j),P(x+i+doorW,z+d+.11,j)],'#899b9c',.65)
   box(x+i,z+d+.03,doorW,.08,.43,'#426477','#375563','#293f48',h*.66)
   windows.push([P(x+i,z+d+.14,h*.66),P(x+i+doorW,z+d+.14,h*.66),P(x+i+doorW,z+d+.14,h*.66+.43),P(x+i,z+d+.14,h*.66+.43)])
   path([P(x+i+doorW*.5,z+d+.14,h*.66),P(x+i+doorW*.5,z+d+.14,h*.66+.43)],'#a3bec5',.8)
   for(const p of [i-.17,i+doorW+.17])box(x+p,z+d+.32,.11,.12,.65,'#ffda68','#d09e2b','#91691a')
   deck(x+i,z+d+.12,doorW,.3,.02,'#e5c555')
  }
  // Pitched standing-seam roof, translucent skylights, ridge cap and vents.
  const mid=z+d*.5,rise=.52
  poly([P(x-.18,z-.18,h),P(x+w+.18,z-.18,h),P(x+w+.18,mid,h+rise),P(x-.18,mid,h+rise)],accent)
  poly([P(x-.18,mid,h+rise),P(x+w+.18,mid,h+rise),P(x+w+.18,z+d+.18,h),P(x-.18,z+d+.18,h)],accent,'#344c56',1)
  for(let i=0;i<w;i+=.42){path([P(x+i,z,h),P(x+i,mid,h+rise)],'#ffffff3f',.7);path([P(x+i,mid,h+rise),P(x+i,z+d,h)],'#172c3e66',.9)}
  for(let i=1;i<w-.8;i+=3.1)poly([P(x+i,mid+.18,h+rise-.04),P(x+i+.8,mid+.18,h+rise-.04),P(x+i+.8,z+d-.75,h+.09),P(x+i,z+d-.75,h+.09)],'#b9d9dc','#7c9aa3')
  path([P(x-.2,mid,h+rise),P(x+w+.2,mid,h+rise)],'#c1d2d2',2)
  for(let i=1.8;i<w-1;i+=5)box(x+i,z+.8,.55,.55,.27,'#9eacb2','#637e85','#4c666d',h+.15)
  marker(x,z,w,d,name,id,h+rise)
 }
 function truck(x,z,load){
  deck(x+.1,z+.14,6.0,1.65,.025,'#16293466')
  box(x,z,5.9,1.6,.26,'#3e5057','#202c33','#35454c',.45)
  for(const i of [.55,1.3,3.6,5.45]){
   const a=P(x+i,z+1.67,.44);ellipse(...a,6.4,6.8,'#13222a');ellipse(...a,2.7,3,'#abbab9')
  }
  box(x+4.55,z,1.42,1.59,1.35,'#edab4c','#c9792e','#9a5123',.69)
  box(x+4.76,z-.02,1.14,1.61,.55,'#65848c','#263f49','#1b323d',1.41)
  box(x+5.87,z+.17,.15,1.25,.12,'#dce4df','#b2c7c8','#738c93',.5)
  if(load)for(let i=0;i<3;i++)tube(x+.1,z+.25+i*.48,.9,4.25,3.6,'#8a9fa8')
  else for(let i=0;i<3;i++)tube(x+.2+i*1.35,z+.8,1.22,1,8.3,'#738b98')
 }
 function worker(x,z,j,t){
  const a=P(x,z,.15),hip=P(x,z,.53),head=P(x,z,1.04),s=Math.sin(t*6+j)*2.7
  ellipse(...a,4,2,'#1b36474d');path([hip,[a[0]-2+s,a[1]]],'#303d45',2.8);path([hip,[a[0]+2-s,a[1]]],'#303d45',2.8)
  path([P(x,z,.88),hip],j%2?'#e9a42a':'#a5d46b',5.8);path([P(x,z,.72),[hip[0]+5,hip[1]-2]],'#72818a',2.3)
  ellipse(...head,2.6,3,'#b99274');ellipse(head[0],head[1]-2,3.5,2.2,'#f7d66a')
 }
 function fence(x,z,w,d){
  for(let i=0;i<=w;i+=3)box(x+i,z,.08,.08,1.1,'#a7b7bb','#7b9094','#657d84')
  for(let i=0;i<=d;i+=3)box(x+w,z+i,.08,.08,1.1,'#a7b7bb','#7b9094','#657d84')
  for(let h of [.3,.85,1.1])path([P(x,z,h),P(x+w,z,h),P(x+w,z+d,h)],'#8ea4a9',1)
 }
 function label(at,id,title,detail,selected,color){
  const [x,y]=at;c.font='700 15px system-ui';const titleWidth=c.measureText(title).width
  c.font='600 11px system-ui';const w=Math.max(titleWidth,c.measureText(detail||'').width)+38,hh=detail?43:28
  const a=x-w/2,b=y-hh/2
  c.fillStyle='#0b202bf0';c.strokeStyle=selected?'#89f3d2':'#7696a1';c.lineWidth=selected?2:1
  c.beginPath();c.roundRect(a,b,w,hh,5);c.fill();c.stroke()
  ellipse(a+12,b+13,4,4,color||'#8ba9b4');c.textAlign='left';c.fillStyle='#f1f7f7';c.font='700 15px system-ui';c.fillText(title,a+23,b+19)
  if(detail){c.fillStyle='#b9d6da';c.font='600 11px system-ui';c.fillText(detail,a+23,b+35)}
  points.push({id,x:a,y:b,w,h:hh})
 }
 function pick(e){
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left-transform.x)/transform.scale,y=(e.clientY-r.top-transform.y)/transform.scale
  for(const p of [...points].reverse())if(x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h)return p.id
  for(const a of [...areas].reverse()){const p=a.pts;let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])inside=!inside;if(inside)return a.id}
  return -1
 }
 canvas.addEventListener('click',e=>{const i=pick(e);if(i>=0)inspect(i)})
 canvas.addEventListener('pointermove',e=>{hover=pick(e);canvas.style.cursor=hover>=0?'pointer':'default'})
 canvas.addEventListener('pointerleave',()=>{hover=-1})
 return function draw(t,h,active,stock,shipping,info={}){
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return
  const device=Math.min(2,window.devicePixelRatio||1),width=Math.max(1,Math.round(r.width*device)),height=Math.max(1,Math.round(r.height*device))
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const scale=Math.min(r.width/W,r.height/H),x=(r.width-W*scale)/2,y=(r.height-H*scale)/2;transform={scale,x,y}
  const lighting=shiftLighting(h,info.weather||'Clear'),dark=lighting.darkness
  canvas.dataset.lighting=lightingLabel(lighting);canvas.dataset.daylight=lighting.light.toFixed(3)
  c.setTransform(device,0,0,device,0,0);const bg=c.createLinearGradient(0,0,r.width,r.height);bg.addColorStop(0,mix(0x284453,0x091728,dark));bg.addColorStop(1,mix(0x132b38,0x060e1a,dark));c.fillStyle=bg;c.fillRect(0,0,r.width,r.height)
  c.translate(x,y);c.scale(scale,scale);tags.length=points.length=areas.length=windows.length=0
  // Site footprint follows the departments and material flow in the 3D yard.
  box(-28,-18,56,37,.55,'#8a9790','#5f787b','#435d66',-.55)
  deck(-27,-17,54,35,.01,'#a5afac')
  for(let i=-26;i<27;i+=3)for(let z=-16;z<18;z+=3)deck(i,z,2.99,2.99,.015,((i+z)%2===0?'#b8bfba40':'#7b8d8720'))
  for(const z of [-7,9]){
   deck(-27,z,54,4,.025,'#4c5b60')
   for(let i=-26;i<27;i+=2.6)deck(i,z+2,1.35,.085,.035,'#dadfd7')
   for(const dz of [.12,3.78])deck(-27,z+dz,54,.09,.035,'#e0bd5c')
  }
  deck(-26,14,53,3.4,.02,'#829386')
  deck(-26,17.6,53,.25,.025,'#c5d2bd')
  fence(-28,-18,56,36)
  // Receiving / yard staging, service loop and walking lanes.
  for(const x of [-19,-4,9,20])for(let z=9;z<13;z+=.55)deck(x,z,.85,.23,.045,'#edf1e8')
  deck(-26,7.95,52,.65,.025,'#c9ccb5')
  for(let i=-25;i<26;i+=1.6)deck(i,8.17,.8,.065,.035,'#f5f2df')
  for(let x=-25;x<26;x+=4.5){box(x,7.8,.10,.10,.8,'#ffcf58','#d4a936','#8e7225');if(x<-18||x>15)box(x,-2.6,.1,.1,.7,'#ffcf58','#d4a936','#8e7225')}
  hall(-26,-16,11,8,4.5,0,'Coil store','#486e7b')
  hall(-13,-16,11,8,4.45,6,'Slitting','#326f70')
  hall(0,-16,10,8,4.3,1,'Workshop','#a76943')
  hall(12,-16,14,8,4.1,2,'Utilities','#557584')
  for(let i=0;i<3;i++){cylinder(15+i*3,-11,1.2,9,4.35);box(14.6+i*3,-11.9,.8,1.4,.2,'#98a8ad','#6e8289','#455c63',5.48)}
  for(let i=0;i<3;i++)for(let j=0;j<Math.min(3,Math.ceil((info.coils??350)/120));j++){deck(-26+i*2.2,-1.5+j*1.9,1.8,1.35,.035,'#657777');tube(-26+i*2.2,-.9+j*1.9,1.02,1.35,11.8,'#788d99')}
  // Rail-mounted gantry and travelling coil hook, not crossing the pedestrian route.
  for(const z of [-1.95,5.1])deck(-26,z,9,.1,.035,'#425963')
  for(const a of [-26,-17.4])for(const z of [-1.5,4.65])box(a,z,.23,.26,4.6,'#ffd778','#e1ac42','#926f2e')
  for(const a of [-26,-17.4])box(a,-1.5,.35,6.4,.46,'#ffce6c','#dca338','#9f7629',4.4)
  const cx=-25.2+(info.receiving?t*.9%6:3.5);box(cx,-1.7,.61,6.6,.44,'#ffd369','#e6a841','#9b752f',4.9)
  path([P(cx,1.2,4.8),P(cx,1.2,2.55)],'#283a41',1.4)
  if(info.receiving)tube(cx-.3,1.2,2.2,.8,8.2,'#6c8791')
  if(info.receiving)truck(-25+t*.8%29,-6.25,false);else truck(-25,-6.25,false)
  hall(-15,-1.65,22,8.2,5.1,4,'ERW pipe mill','#11766e')
  hall(9,-1.65,8,6.6,3.5,3,'Quality lab','#4f7e9b')
  hall(19,-1.65,7,6.6,4.1,8,'Offices','#77918d')
  // Pipe storage cradles remain visible even when finished inventory is zero.
  for(const row of [5.5,7.1]){
   deck(9.2,row,8.1,1.25,.035,'#758987','#d9c775')
   for(const x of [9.6,13,16.6]){box(x,row,.21,1.1,.15,'#6b858a','#536a6f','#354e56');for(const z of [row,row+1.03])box(x,z,.16,.16,.45,'#e1b34c','#b7892e','#8c682b')}
  }
  for(let i=0;i<4;i++)for(let j=0;j<Math.min(3,Math.ceil(stock/85));j++)tube(10,i*.69+5.7,.28+j*.6,6.75,4.4,'#8299a5')
  marker(9,4.6,9,4, 'Dispatch',5,.2)
  // Dispatch vehicle and parked service vehicles.
  truck(shipping?10+Math.min(5,t*.9%8):-24,10.1,true)
  for(let i=0;i<3;i++){deck(19+i*2.2,5.45,1.8,2.25,.035,null,'#e9eee5');box(19.3+i*2.2,5.65,1.35,1.7,.45,'#b1c3c4','#6f8d92','#536b72',.15);box(19.5+i*2.2,5.95,1,1.05,.43,'#a7bbc1','#294953','#233d46',.6)}
  hall(-26,14,6.2,3.1,2.8,7,'Security gate','#526e7c')
  box(-19.2,16.1,.15,.15,.9,'#efc95e','#b28f45','#8b7034')
  box(-19.2,16.1,3.4,.12,.12,'#f1eade','#d9d6c9','#aeb4aa',.85)
  for(let i=0;i<4;i++)box(-19+i*.74,16.1,.28,.13,.12,'#c7754b','#c7754b','#b46a41',.86)
  // Front verge, marked visitor parking and planted security perimeter.
  for(let i=-14,j=0;i<16;i+=2.6,j++){deck(i,14.5,2.1,2.15,.035,'#75878a','#dbe2d4');deck(i+.2,14.6,1.7,.08,.04,'#e8e9de');if(j%3!==1){const colors=['#aebfc0','#37627b','#976251','#d0d7d3','#4f615c'],color=colors[j%colors.length];box(i+.4,14.7,1.42,1.7,.4,color,color,'#4c6067',.18);box(i+.55,15.15,1.12,.8,.42,'#9cbdc3','#36535e','#283d48',.57);for(const z of [15.02,16.02]){const a=P(i+1.78,z,.24);ellipse(...a,2.6,3.2,'#203139');ellipse(...a,1.1,1.6,'#a9b7b9')}}}
  for(const x of [-15.5,-6.8,7.2,15.8]){box(x,17.0,.13,.13,.63,'#8b7354','#695b44','#5f5040');const a=P(x,17,1.12);ellipse(...a,7,8,'#526f57');ellipse(a[0]-2,a[1]-3,5,5,'#759577')}
  for(const x of [-23,-7,8,21]){const a=P(x,8.88,.04);c.save();c.translate(...a);c.rotate(.225);c.fillStyle='#dce5d8';c.font='700 8px system-ui';c.fillText('→',0,0);c.restore()}
  // Muster zone, guardrails and staff walking on a marked route.
  deck(20,14.3,5,2.6,.045,'#458674');for(let i=0;i<3;i++)deck(20.6+i*1.4,14.7,.45,1.8,.055,'#cce2d6')
  for(let j=0;j<6;j++)worker(-14+(j*6+(active?t*.65:0))%39,8.25,j,t)
  if(active)deck(-14.95,6.65,21.8,.17,.045,'#6bd4a5')
  // Exterior luminaires cast soft pools at night, labels stay bright/readable.
  if(lighting.light>.02){c.fillStyle='rgba(255,238,198,'+(.075*lighting.light*lighting.cloud)+')';c.fillRect(0,0,W,H)}
  if(dark>.01){c.fillStyle='rgba(6,13,32,'+(.74*dark)+')';c.fillRect(0,0,W,H)}
  if(lighting.artificial>.01){c.save();c.globalAlpha=lighting.artificial*.82;for(const pane of windows)poly(pane,'#ffc98a','#98794d',.55);c.restore()}
  for(const z of [-7,13])for(let i=-25;i<26;i+=6){box(i,z,.08,.08,1.65,'#80949e','#657d84','#4f626b');const a=P(i,z,1.65);path([a,[a[0]+6,a[1]]],dark>.3?'#ffe7b5':'#9eb0b4',2);if(lighting.artificial>.02){const p=P(i,z+.4),g=c.createRadialGradient(...p,0,...p,28);g.addColorStop(0,'rgba(255,210,125,'+(.54*lighting.artificial)+')');g.addColorStop(1,'#ffe4a600');c.fillStyle=g;c.fillRect(p[0]-28,p[1]-28,56,56)}}
  // Operational values: actual simulation balances and phase, not invented telemetry.
  const n=v=>Number.isFinite(v)?Math.round(v).toLocaleString()+' t':'—'
  const details={0:n(info.coils)+' coils',4:info.fault?'Hold / repair':active?'Producing':(info.phase||'Standby').slice(0,22),5:n(stock)+' finished stock'}
  for(const d of tags){const [x,y]=d.at;label([x,y],d.id,d.label,details[d.id],d.id===info.selected||d.id===hover,d.id===4?(info.fault?'#ff8b76':active?'#69e0ac':'#e5b76c'):'#96bac1')}
  c.fillStyle='#ecf5f3';c.font='700 22px system-ui';c.textAlign='left';c.fillText(info.name||'ERW industrial complex',28,39)
  c.fillStyle='#9fbdc5';c.font='600 13px system-ui';c.fillText('SITE OVERVIEW  /  '+lightingLabel(lighting).toUpperCase()+'  /  SELECT A DEPARTMENT',29,61)
  c.fillStyle='#b2ccd0';c.font='13px system-ui';c.fillText('Material movement illustrative  •  Shift balances from simulation',28,H-24)
  c.textAlign='right';c.fillStyle='#b2ccd0';c.fillText('● '+(info.fault?'HOLD':active?'PRODUCING':(info.phase||'STANDBY').toUpperCase().slice(0,22)),W-30,H-24)
 }
}
