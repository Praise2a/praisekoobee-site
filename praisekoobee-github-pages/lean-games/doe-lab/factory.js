import {millAudio,millCall} from './mill-audio.js?v=crew2';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {liftPose,liftParts,makeMill,panelReading,stationTeam} from './mill-scene.js';
import {shiftLighting,lightingLabel} from '../plant-manager/shift-lighting.js';
import {createWalkController} from '../plant-manager/walk-controller.js';
const V=(...p)=>new T.Vector3(...p);
const targets={
 overview:[[.15,1.60,.23],[7.62,4.63,8.77],44],
 plant:[[6.51,1.91,-.92],[6.51,8.42,28.37],46],
 walkthrough:[[3.5,1.5,0],[-12,4.5,11.5],52],
 dispatch:[[31,1.3,1.4],[35,5.2,10.0],46],
 coilcar:[[-16.5,1,0],[-13.0,4.2,8.8],46],
 accumulator:[[-8.1,1.7,-2.8],[-5.5,5.8,7.5],43],
 runout:[[30.2,1.4,0],[33.8,5.5,8.0],45],
 bundler:[[32.25,1.2,3.0],[34.5,4.7,10],43],
 coil:[[-11.86,1.67,-4.47],[-10.2,3.79,-.6],47],
 uncoiler:[[-10,1.52,0],[-7.55,3.43,4.29],44],
 forming:[[-4.8,1.44,0],[-1.68,3.91,4.79],43],
 welder:[[-.42,1.55,0],[1.18,3.61,3.38],43],
 squeeze:[[1.24,1.4,0],[2.91,3.24,3.46],43],
 annealer:[[3.92,1.45,0],[6.71,3.22,3.92],42],
 cooling:[[7.9,1.36,0],[10.66,3.79,3.97],45],
 saw:[[11.97,1.37,0],[14.91,3.29,3.16],46],
 lathe:[[15.56,1.42,0],[18.33,3.43,3.98],44],
 coating:[[19.74,1.76,0],[22.55,3.86,4.27],47],
 bench:[[18.35,1.53,-3.54],[17.49,2.55,-.77],49],
 inspection:[[23.75,1.44,0],[26.68,3.18,3.68],42],
 lab:[[25.03,1.49,-3.54],[25.82,2.81,-.83],49]
};
const panels={
 uncoiler:[-10.89,1.45],forming:[-7.65,1.62],welder:[-1.47,1.32],squeeze:[2.49,1.56],
 annealer:[5.791,1.55],cooling:[9.57,1.56],saw:[10.154,1.505],lathe:[14.131,1.441],
 coating:[21.45,1.41],inspection:[23.5,1.27],bench:[19.52,-2.94],lab:[26.20,-2.94]
};
for(const [k,[x,z]] of Object.entries(panels)) targets[k]=[[x,1.10,z+.35],[x+1.18,2.12,z+4.33],43];
// Picking volumes [x, z, width, height, depth] for stations and separate HMI cabinets.
const zones={
 coil:[-10.55,-4.5,12.5,3.85,2],uncoiler:[-9.996,.25,3.13,3.09,3.15],forming:[-4.99,.1,6.19,2.86,3.53],
 welder:[-.54,.12,2.75,2.66,2.99],squeeze:[1.65,0,1.77,2.06,1.76],annealer:[4.04,.22,3.46,2.21,3.12],
 cooling:[7.87,.26,4.22,2.19,3.15],saw:[11.74,.27,3.45,2.57,3.08],lathe:[15.54,.2,4.07,2.1,3.12],
 coating:[19.79,.08,4.25,2.82,2.11],bench:[18.35,-3.59,3.39,2.58,1.93],
 inspection:[23.86,.19,3.81,2.41,2.73],lab:[25.03,-3.59,3.39,2.58,1.93]
};
const hitBoxes=Object.entries(zones).map(([id,[x,z,w,h,d]])=>
 [id,new T.Box3(V(x-w/2,.08,z-d/2),V(x+w/2,h,z+d/2))]);
for(const [id,[x,z]] of Object.entries(panels)){
 hitBoxes.push([id,new T.Box3(V(x-.39,.23,z-.17),V(x+.39,1.61,z+.24))]);
}
function config(id,aspect,flat){
 const [center,p,f]=targets[id]||targets.overview;
 const c=V(...center),eye=V(...p),zScale=(id==='plant'?Math.max(1,1.67/aspect):1);
 if(flat){
   // Match the cover crop of a 16:9 still. Fit the entire line in plant view.
   const scale=(id==='plant'?Math.max:Math.min)(1,16/9/aspect);
   return {eye,c,f:360/Math.PI*Math.atan(Math.tan(f*Math.PI/360)*scale)};
 }
 // Frame the station and the marked traffic lane together.
 if(panels[id]&&!['lab','bench'].includes(id)){
   c.set(center[0],.65,3.3)
   eye.set(center[0]+1.5,5.8,10.5)
   return {c,eye,f:41}
 }
 if(id==='plant')eye.sub(c).multiplyScalar(zScale).add(c);
 return {c,eye,f};
}
// Project the same cabinet coordinates in the WebGL and still-image cameras.
// DOM text stays at device resolution regardless of the render buffer size.
function instruments(container,camera){
 const names=['Pay-off','Forming','HF weld','Squeeze','Anneal','Water','Cutoff','Thread','Coating','Gauge','Blending','Test lab']
 if(getComputedStyle(container).position==='static')container.style.position='relative'
 const layer=document.createElement('div')
 layer.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;font-family:Arial,sans-serif;color-scheme:dark'
 layer.className='mill-instruments'
 container.append(layer)
 const items=[]
 function add(id,xyz,name){
  const node=document.createElement('div')
  node.style.cssText='display:none;position:absolute;left:0;top:0;text-align:center;box-sizing:border-box;white-space:nowrap;box-shadow:0 1px 4px #0009;border-radius:3px;'+(id?
   'background:#071a26f7;border:1px solid #93b5bf;padding:3px 6px;color:#fff;font:600 11px/14px Arial;letter-spacing:.35px;text-transform:uppercase':
   'background:#ffd049;border:1px solid #422e00;color:#101920;padding:1px 3px;font:700 12px/14px Arial')
  node.textContent=name
  const value=document.createElement('div')
  if(id){
   value.style.cssText='font:700 16px/19px Arial;font-variant-numeric:tabular-nums;letter-spacing:0;text-transform:none'
   node.append(value)
  }
  layer.append(node)
  items.push({id,node,value,point:V(...xyz),name})
 }
 Object.entries(panels).forEach(([id,[x,z]],i)=>add(id,[x,1.258,z+.211],String(i+1).padStart(2,'0')+'  '+names[i]))
 for(let i=1;i<=10;i++)add(null,[6*i-33,3.68,-6.737],'B'+i)
 for(const z of [-4,3.5])add(null,[-28.71,3.31,z],z<0?'BAY 01':'BAY 02')
 const coords=V(),occupied=[]
 const labels=['Maya','David'].map((name,i)=>{
  const tag=document.createElement('span')
  tag.textContent=(i?'Manager · ':'Supervisor · ')+name
  tag.style.cssText='display:none;position:absolute;background:#112e3a;color:white;border-bottom:3px solid '+(i?'#57dfff':'#d6ff33')+';font:600 12px/18px Arial;padding:1px 6px;border-radius:3px;white-space:nowrap'
  layer.append(tag)
  return tag
 })
 let hover='',last=''
 function draw(state,focus,w,h,time){
  const overview=focus==='overview'||focus==='plant'
  const moving=time<3.2||state.running&&state.crossing!=null&&(performance.now()-state.crossing)*(state.rate||1)<4100
  const key=[...state.responders.map(v=>v.id+v.x),moving?time:0,w,h,focus,hover,state.running,state.reject,state.unsafe,camera.matrixWorld.elements,camera.fov,...Object.keys(panels).map(id=>panelReading(id,state))].join('|')
  if(last===key)return
  last=key
  occupied.length=0
  // Reserve the crew silhouettes, including operators walking across the line.
  const crew=[]
  stationTeam(time,state,null,(x,z)=>{
   coords.set(x,1.95,z).project(camera)
   if(coords.z<0||coords.z>1)return
   const cx=(coords.x+1)*w/2,top=(1-coords.y)*h/2
   const foot=(1-coords.set(x,0,z).project(camera).y)*h/2
   const radius=Math.abs(foot-top)*.24+4
   crew.push([cx-radius,top-5,cx+radius,foot+5])
  })
  const score=id=>!id?0:id===hover?4:id===focus?3:state.change?.station===id?2:1
  for(const {node,id,point,value,name} of items.slice().sort((a,b)=>score(b.id)-score(a.id))){
   node.style.display='none'
   coords.copy(point).project(camera)
   const x=Math.round((coords.x+1)*w/2),y=Math.round((1-coords.y)*h/2)
   if(coords.z<0||coords.z>1||x<0||x>w||y<0||y>h)continue
   const primary=id&&score(id)>1
   const close=id===focus&&!overview&&h>245
   if(id&&camera.position.z<point.z)continue
   if(id){
    const data=String(panelReading(id,state))
    if(!primary&&(!overview||['READY','RUN','STOP','CHECK','END'].includes(data)))continue
    node.style.borderColor=state.unsafe||state.reject?'#ff996f':state.running?'#5affbe':'#93b5bf'
    node.style.padding=close?'5px 6px':'3px 6px'
    node.style.fontSize=close?'12px':'11px'
    value.style.fontSize=close?'19px':'16px'
    value.style.lineHeight=close?'23px':'19px'
    value.textContent=data
    value.style.color=state.unsafe||state.reject?'#ffb59c':'#86ffe0'
   }else if(!overview||y<10||w<500||focus==='plant'&&name.startsWith('BAY')||y<56&&(x<155||x>w-154))continue
   const width=id?Math.ceil(Math.max(close?110:90,name.length*7+16,dataWidth(value.textContent,close))):name.length*8+10
   const height=id?(close?49:41):18
   if(width>w||height>h)continue
   let l=Math.max(0,Math.min(w-width,Math.round(x-width/2)))
   let t=Math.round(y-height/2)
   if(id){
    const raised=coords.copy(point)
    raised.y=2.45
    raised.project(camera)
    t=Math.max(5,Math.min(h-height,Math.round((1-raised.y)*h/2-height)))
    const edge=w<500?100:155,right=w<500?130:154
    if(t<52&&primary&&w>=edge+width+right)l=Math.max(edge,Math.min(l,w-width-right))
    for(const [a,b,c,d] of crew){
     if(l<c&&l+width>a&&t<d)t=Math.min(t,Math.floor(b-height))
    }
    if(t<0||t<52&&(l<edge||l+width>w-right))continue
   }
   if(occupied.some(([a,b,c,d])=>l<c+4&&l+width>a-4&&t<d+4&&t+height>b-4))continue
   if(!primary&&Math.abs(l+width/2-x)>width*.32)continue
   occupied.push([l,t,l+width,t+height])
   node.style.width=width+'px'
   node.style.transform='translate('+l+'px,'+t+'px)'
   node.style.display='block'
  }
  labels.forEach(tag=>tag.style.display='none')
  for(const v of state.responders){
   coords.set(v.x,1.95,v.z).project(camera)
   if(coords.z<0||coords.z>1||Math.abs(coords.x)>1)continue
   const tag=labels[v.id==='David'?1:0]
   const width=v.id==='David'?111:124
   let l=Math.min(w-width-3,Math.max(3,Math.round((coords.x+1)*w/2-width/2)))
   let top=Math.max(4,Math.round((1-coords.y)*h/2-23))
   for(const [a,b,c,d] of occupied)if(l<c&&l+width>a&&top<d&&top+23>b)top=b-27
   if(top<0){
    l=v.side>0?w-width-4:4
    top=4
   }
   if(top>h-24)continue
   occupied.push([l,top,l+width,top+23])
   tag.style.transform='translate('+l+'px,'+top+'px)'
   tag.style.display='block'
  }
 }
 const meter=document.createElement('canvas').getContext('2d')
 function dataWidth(s,close){meter.font=close?'bold 19px Arial':'bold 16px Arial';return meter.measureText(s).width+18}
 return {draw,hover:id=>{hover=id},dispose:()=>layer.remove()}
}
function floorSound(container,current,soundBoost=1){
 const button=document.createElement('button')
 button.type='button';button.className='mill-sound'
 button.style.cssText='display:inline-flex;align-items:center;gap:5px;white-space:nowrap;font:600 13px Arial;padding:7px 10px;border-radius:6px;cursor:pointer'
 const mode=container.closest('dialog')?null:(container.closest('section')?.querySelector('#mode')||document.getElementById('mode'))
 if(container.closest('dialog')){button.style.position='absolute';button.style.left='10px';button.style.bottom='10px';button.style.zIndex='20';container.append(button)}
 else if(mode)mode.after(button)
 else container.before(button)
 let context,mix,enabled=false
 function sync(){
  const r=container.getBoundingClientRect(),visible=container.clientWidth>0&&container.clientHeight>0&&r.bottom>0&&r.top<innerHeight&&(!document.querySelector('dialog.unifiedCampaign[open]')||!!container.closest('dialog'))
  mix?.update(current(),enabled&&!document.hidden&&visible)
 }
 function label(){
  button.setAttribute('aria-pressed',String(enabled))
  button.style.background=enabled?'#006c64':'#fff'
  button.style.color=enabled?'white':'#123343'
  button.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="'+(enabled?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>Sound '+(enabled?'on':'off')
 }
 label()
 button.onclick=async e=>{
  e.stopPropagation();enabled=!enabled;label()
  try{
   if(enabled){
    if(!mix){context=new (window.AudioContext||window.webkitAudioContext)();mix=millAudio(context,soundBoost)}
    await context.resume()
   }
   sync()
  }catch{
   enabled=false;label();button.textContent='Retry sound';context?.close();mix=null
  }
 }
 document.addEventListener('visibilitychange',sync);const visibilityTimer=setInterval(sync,250)
 return {sync,get enabled(){return enabled},get context(){return context},vehicle:lift=>{if(enabled||!lift)mix?.vehicle(lift)},dispose(){
  document.removeEventListener('visibilitychange',sync);clearInterval(visibilityTimer);button.remove();context?.close()
 }}
}
export function createFactory(container,onPick,onState,onVehicle,options={}){
 let canvas=document.createElement('canvas');
 canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none;cursor:grab';
 canvas.setAttribute('aria-label','Tube line. Drag to orbit, select a machine to operate it.');
 container.append(canvas);
 const small=container.clientWidth<540;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,16/9,.05,134);
 const params=new URLSearchParams(location.search);
 let flatFov,renderer,orbit,mill,flat,observer,walk=null,mode='3D',focusID='overview',disposed=false;
 let width=1,height=1,lastTime=0,t=0,travel=0,pending=null,token=0,visible=true,dirty=true;
 let state={stations:panels,station:'overview',running:false,unsafe:false,reject:false,values:{},enhancedCrew:!!options.enhanced};
 const local=onState?null:floorSound(container,()=>state,options.soundBoost??1)
 const displays=instruments(container,camera)
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 function resize(){
   width=Math.max(1,container.clientWidth);height=Math.max(1,container.clientHeight);
   if(renderer)renderer.setSize(width,height,false);
   camera.aspect=width/height;
   if(flat)flat.resize(width,height);
   if(walk?.active){camera.updateProjectionMatrix();walk.resize()}else snap(focusID);dirty=true;
 }
 function snap(id){
   const {c,eye,f}=config(flat&&id==='walkthrough'?'plant':flat&&['dispatch','runout','bundler'].includes(id)?'inspection':flat&&['coilcar','accumulator'].includes(id)?'uncoiler':id,camera.aspect,flat);
   pending=null;camera.position.copy(eye);camera.lookAt(c);camera.fov=f;camera.updateProjectionMatrix();camera.updateMatrixWorld();
   if(orbit){orbit.target.copy(c);orbit.update()}
   if(flat){flatFov=f;flat.focus(['walkthrough'].includes(id)?'plant':['dispatch','runout','bundler'].includes(id)?'inspection':['coilcar','accumulator'].includes(id)?'uncoiler':id)}
   dirty=true;
 }
 function focus(id){
   if(!Object.hasOwn(targets,id))return;
   walk?.stop(false);focusID=id;state.station=id;displays.hover('');onState?.(state);local?.sync()
   if(panels[id])state.arrived=true
   mill?.update(state);
   if(reduce.matches||flat){snap(id);return}
   const {c,eye,f}=config(id,camera.aspect,flat);
   pending={c,eye,f,from:camera.position.clone(),start:orbit.target.clone(),f0:camera.fov,at:performance.now()};
   dirty=true;
 }
 // Resolve the destination once per incident, independently of the viewing camera.
 let lastCall=''
 const visits=new Map()
 function dispatch(){
  const key=millCall(state)
  if(key===lastCall)return
  lastCall=key
  for(const v of visits.values())if(!v.leave)v.leave=Math.max(t,v.start+8)
  if(!key)return
  const manager=key==='hold'||key==='stock'||key.startsWith('fault-')
  const area=key.split('-')[1]||({review:'lab',trial:state.station,risk:state.readingStation,stock:'inspection'})[key]||'inspection'
  const dest=area==='coil'?'uncoiler':area==='plant'?'inspection':area
  const [x,z]=panels[dest]||panels.inspection
  const id=manager?'David':'Maya'
  const prev=visits.get(id)
  if(prev?.dest===dest&&!prev.returning){prev.leave=0;return}
  const side=manager?1:-1
  visits.set(id,{id,dest,side,start:t,leave:0,end:x+side*1.65,lane:z<0?z+1.7:manager?3.82:3.35})
 }
 function walkCrew(){
  state.responders=[]
  for(const [name,v] of visits){
   const away=v.leave&&t>=v.leave
   v.returning=!!away
   const age=t-(away?v.leave:v.start)
   if((reduce.matches&&v.leave)||away&&age>=5){visits.delete(name);continue}
   const u=reduce.matches?5:Math.min(5,age)
   const travel=u<.5?u*u:u>4.5?4.5-(5-u)**2:u-.25
   const distance=1.4*(away?travel:4.5-travel)
   const stride=reduce.matches?0:Math.min(1,u*2,(5-u)*2)
   const facing=away?1:-1
   const turn=v.side*(away?-.85+Math.min(1,u*2)*(Math.PI/2+.85):-Math.PI/2+.72*Math.max(0,u-4))
   const closeStill=flat&&focusID===v.dest
   const x=closeStill?panels[v.dest][0]+v.side*((v.side>0?1.42:1.78)+.46*distance):v.end+v.side*distance
   const z=closeStill?panels[v.dest][1]+(v.side>0?.72:1.17):v.lane
   state.responders.push({...v,x,z,turn,stride,phase:travel*6.6,direction:v.side*facing})
  }
 }
 function update(next){
   state={...state,...next};if(Number.isFinite(state.lightingHour)){const lighting=shiftLighting(state.lightingHour,state.lightingWeather||'Clear');container.dataset.lighting=lightingLabel(lighting);container.dataset.daylight=lighting.light.toFixed(3)}if(Number.isFinite(state.simulatedSeconds))t=state.simulatedSeconds;if(Number.isFinite(state.simulatedTravel))travel=state.simulatedTravel;dispatch();onState?.(state);local?.sync();
   mill?.update(state);dirty=true;
 }
 function render(at){
   if(disposed)return;
   token=requestAnimationFrame(render);
   if(!visible||document.hidden)return;
   const active=!state.unsafe&&(state.running||state.reject);
   if(flat&&!dirty&&!active&&focusID==='coil'&&!local?.enabled&&!onVehicle)return;
   // A paused campaign clock already pins animation time; avoid continuously
   // redrawing a large unchanged 3D mill while the visitor uses controls.
   if(!dirty&&!pending&&Number.isFinite(state.simulatedSeconds)&&!state.running&&!state.reject)return;
   if(!dirty&&!pending&&(reduce.matches||at-lastTime<(active?33:small?95:76)))return;
   const dt=Math.min(.12,(at-lastTime)/1e3);lastTime=at;if(Number.isFinite(state.simulatedSeconds))t=state.simulatedSeconds;else t+=dt;
   if(Number.isFinite(state.simulatedTravel))travel=state.simulatedTravel;else if(state.running&&!state.unsafe)travel+=dt*(state.rate||1)*(Math.max(.4,Math.min(1.94,+state.values?.speed/20||1)));
   dirty=false;
   if(pending){
     const a=Math.max(0,Math.min(1,(at-pending.at)*(state.rate||1)/550)),p=a*a*(3-2*a);
     camera.position.lerpVectors(pending.from,pending.eye,p);
     // Rise over guards and cabinets while moving between remote stations.
     camera.position.y+=4*p*(1-p)*Math.min(2.5,pending.from.distanceTo(pending.eye)*.18);
     orbit.target.lerpVectors(pending.start,pending.c,p);
     camera.fov=T.MathUtils.lerp(pending.f0,pending.f,p);camera.updateProjectionMatrix();
     if(a>=1)pending=null;
   }
   walkCrew()
   const lift=state.lift=liftPose(reduce.matches?0:t)
   // The truck stays in the scene as the operator orbits or zooms.
   const relative=V(lift.x,1,lift.z).applyMatrix4(camera.matrixWorldInverse)
   lift.volume=reduce.matches?0:Math.min(1,7/(3+relative.length()))
   lift.pan=Math.max(-.9,Math.min(.9,relative.x/12))
   local?.vehicle(lift);onVehicle?.(lift)
   if(flat){
    const fitCrew=state.responders.length&&panels[focusID]&&width/height>16/9
    const f=fitCrew?targets[focusID][2]:flatFov
    if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}
    flat.draw(t,travel,state);displays.draw(state,focusID,width,height,t);return}
   if(!walk?.active)orbit.update();mill.animate(t,travel,state);renderer.render(scene,camera);displays.draw(state,focusID,width,height,t);
 }
 try{
   if(params.get('flat')==='1')throw new Error('2D view requested');
   const context=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:false});
   if(!context)throw new Error('No WebGL2');
   const adapter=context.getExtension('WEBGL_debug_renderer_info');
   const backend=adapter?context.getParameter(adapter.UNMASKED_RENDERER_WEBGL):'';
   const software=/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(backend);
   if(params.get('flat')!=='0'&&software){
     context.getExtension('WEBGL_lose_context')?.loseContext();
     throw new Error('Software graphics');
   }
   renderer=new T.WebGLRenderer({canvas,context,antialias:true});
   renderer.setPixelRatio(Math.min(devicePixelRatio,2));
   renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.01;
   renderer.shadowMap.enabled=!software;renderer.shadowMap.type=T.PCFShadowMap;
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
   orbit=new OrbitControls(camera,canvas);orbit.enableDamping=false;orbit.enablePan=false;
   orbit.minDistance=1.74;orbit.maxDistance=82;orbit.minPolarAngle=.38;orbit.maxPolarAngle=1.574;
   orbit.minAzimuthAngle=-1.48;orbit.maxAzimuthAngle=1.48;
   orbit.addEventListener('start',()=>{pending=null});
   orbit.addEventListener('change',()=>{dirty=true});
   mill=makeMill(scene,renderer,small,options);mill.update(state);
 }catch(error){
   if(params.get('flat')!=='1'&&!['Software graphics','No WebGL2'].includes(error.message))console.warn('Using the mill stills:',error.message);
   useStills();
 }
 function useStills(){
   walk?.dispose();walk=null;mode='2D';canvas.remove();orbit?.dispose();mill?.dispose();renderer?.dispose();renderer=orbit=mill=null;
   canvas=canvas.cloneNode(false);container.prepend(canvas);
   canvas.style.touchAction='pan-y';canvas.style.cursor='default';
   canvas.setAttribute('aria-label','Tube line. Select a machine for a closer view.');
   flat=makeFlat(canvas,camera,()=>dirty=true);
 }
 const raycaster=new T.Raycaster();
 function station(evt) {
   const r=canvas.getBoundingClientRect();
   raycaster.setFromCamera(new T.Vector2(2*(evt.clientX-r.left)/r.width-1,1-2*(evt.clientY-r.top)/r.height),camera);
   if(['overview','welder','squeeze'].includes(focusID)&&
       raycaster.ray.distanceToPoint(V(.172,1.68,.021))<.32)return 'welder';
   let side=null,min=1e9;
   for(const [id,b] of hitBoxes){
     if(b.containsPoint(camera.position))continue;
     const p=raycaster.ray.intersectBox(b,V());
     if(!p)continue;
     let n=p.distanceTo(camera.position);
     if(n<min){side=id;min=n}
   }
   return side;
 }
 let down;
 function bind(){
   if(!flat)canvas.addEventListener('webglcontextlost',()=>{
     if(disposed)return;
     useStills();bind();resize();
   },{once:true});
   canvas.addEventListener('pointerdown',e=>{if(walk?.active){down=null;return}down=e.isPrimary?[e.clientX,e.clientY]:null});
   canvas.addEventListener('pointermove',e=>{
     if(walk?.active)return;
     if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)down=null;
     const hit=station(e)
     displays.hover(e.buttons?'':hit);dirty=true
     canvas.style.cursor=e.buttons&&!flat?'grabbing':hit?'pointer':flat?'default':'grab';
   });
   canvas.addEventListener('pointerleave',()=>{displays.hover('');dirty=true})
   canvas.addEventListener('pointercancel',()=>{down=null});
   canvas.addEventListener('pointerup',e=>{
     if(!walk?.active&&down&&e.button===0){let id=station(e);if(id)onPick(id)}
     down=null;
   });
 }
 bind();
 if(options.walkNavigation&&renderer&&orbit)walk=createWalkController({host:container,canvas,camera,orbit,type:'mill',onStart:()=>{pending=null;focusID='walkthrough';dirty=true},onChange:()=>{dirty=true},onVisit:id=>options.onWalkVisit?.(id),onExit:()=>focus('plant')})
 const size=new ResizeObserver(resize);size.observe(container);resize();
 if('IntersectionObserver' in window){observer=new IntersectionObserver(items=>{visible=items[0].isIntersecting;dirty=true;if(!visible){local?.vehicle(null);onVehicle?.(null)}});observer.observe(container)}
 token=requestAnimationFrame(render);
 return {focus,update,sound:local,get mode(){return mode},dispose(){
   disposed=true;walk?.dispose();local?.dispose();displays.dispose();size.disconnect();observer?.disconnect();cancelAnimationFrame(token);
   orbit?.dispose();mill?.dispose();renderer?.dispose();canvas.remove();flat?.dispose();
 }};
}

// These views come from the same model and camera positions. Reuse the 3D hit boxes,
// projected HMI coordinates and machine values on devices without hardware WebGL.
 function paintGlow(ctx,x,y,r,c){
   const g=ctx.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,c+'ec');g.addColorStop(.26,c+'87');g.addColorStop(1,c+'00');
   ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
 }
 const parts=[]
 liftParts((...spec)=>parts.push(spec))
 function drawLift(lift,ctx,project,w,eyeX){
  const [x,y]=project(lift.x,0,lift.z)
  const scale=y-project(lift.x,1,lift.z)[1]
  if(x<-4*scale||x>w+4*scale||scale<=0)return
  ctx.save()
  ctx.fillStyle='#08182366';ctx.beginPath();ctx.ellipse(x,y,scale*1.35,scale*.34,0,0,Math.PI*2);ctx.fill()
  const faces=[]
  for(const [dx,dy,dz,b,h,d,color,kind] of parts){
   const px=lift.x+dx,pz=lift.z+dz
   const face=(points,tint=1)=>{
    const pts=points.map(([a,c,e])=>project(px+a*b/2,dy+c*h/2,pz+e*d/2))
    const depth=pts.reduce((v,p)=>v+p[2],0)/pts.length
    const rgb=[16,8,0].map(n=>Math.round(((color>>n)&255)*tint))
    faces.push({depth,pts,fill:'rgb('+rgb+')'})
   }
   if(kind==='wheel'||kind==='hub'||kind==='spoke'){
    const angle=-lift.x/.325
    face(Array.from({length:16},(_,i)=>{
     const a=i*Math.PI/8
     return kind==='spoke'?[Math.cos(angle)*Math.cos(a)-3*Math.sin(angle)*Math.sin(a),Math.sin(a)*Math.cos(angle),1]:[Math.cos(a),Math.sin(a),1]
    }))
    continue
   }
   const s=eyeX>px?1:-1
   face([[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],.91)
   face([[s,-1,-1],[s,-1,1],[s,1,1],[s,1,-1]],.68)
   face([[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]])
  }
  for(const {pts,fill} of faces.sort((a,b)=>b.depth-a.depth)){
   ctx.beginPath();for(const [u,v] of pts)ctx.lineTo(u,v)
   ctx.closePath();ctx.fillStyle=fill;ctx.fill()
  }
  if(lift.flash){
   const [u,v]=project(lift.x-.49,2.23,lift.z)
   paintGlow(ctx,u,v,scale*.33,'#ffb000')
  }
  ctx.restore()
 }
function makeFlat(canvas,camera,refresh) {
 const ctx=canvas.getContext('2d'),cache=new Map();
 let id='overview',photo,w=1,h=1;
 function focus(next){
   id=next;
   if(!cache.has(id)){
     const img=new Image();
     img.onload=img.onerror=refresh;
     img.src=new URL(id==='overview'?'thumb.jpg':'views/'+id+'.jpg',import.meta.url).href;
     cache.set(id,img);
   }
   photo=cache.get(id);
 }
 function resize(width,height){
   const dpr=Math.min(devicePixelRatio,2);
   canvas.width=width*dpr;canvas.height=height*dpr;
   ctx.scale(dpr,dpr);w=width;h=height;
 }
 function project(x,y,z){
   const p=V(x,y,z).project(camera);
   return [(p.x+1)*w*.5,(1-p.y)*h*.5,p.z];
 }
 const glow=(...args)=>paintGlow(ctx,...args)
 function line(x,y,u,v,c,width){
   ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
 }
 function draw(t,travel,state){
   if(!photo?.complete)return;
   if(!photo.naturalWidth){
     ctx.clearRect(0,0,w,h);
     ctx.fillStyle='#000b';ctx.fillRect(0,h*.43,w,h*.14);
     ctx.fillStyle='white';ctx.textAlign='center';ctx.font='14px sans-serif';
     ctx.fillText('View unavailable. Select another camera.',w/2,h*.5+4,w*.9);
     return;
   }
   ctx.fillStyle='#16232d';ctx.fillRect(0,0,w,h);
   const k=(id==='plant'||state.responders.length&&panels[id]&&w/h>16/9?Math.min:Math.max)(w/16,h/9);
   ctx.save();ctx.beginPath();ctx.rect((w-k*16)/2,(h-k*9)/2,k*16,k*9);ctx.clip()
   ctx.drawImage(photo,(w-k*16)/2,(h-k*9)/2,k*16,k*9);
   // A low-power still-image camera still follows the same simulated day/night
   // profile. Retain safe factory visibility and illuminated control readouts.
   if(Number.isFinite(state.lightingHour)){
    const lighting=shiftLighting(state.lightingHour,state.lightingWeather||'Clear')
    if(lighting.darkness>.01){
     ctx.fillStyle='rgba(10,20,38,'+lighting.flatNightOpacity+')';ctx.fillRect(0,0,w,h)
     ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=lighting.artificial*.45
     for(const xx of [-20,-8,4,16,28]){const [lx,ly,lz]=project(xx,7.87,3);if(lz>0&&lz<1&&lx>=0&&lx<=w&&ly>=0&&ly<=h)paintGlow(ctx,lx,ly,Math.max(10,h*.075),'#d3e2fb')}
     ctx.restore()
    }
   }
   const run=state.running&&!state.unsafe,alert=state.unsafe||state.reject;
   const c=alert?'#ff4f35':'#42ffba',v=state.values||{};
   if(state.unsafe){
     ctx.fillStyle='#44110046';ctx.fillRect(0,0,w,h);
   }
   // Paint readouts in cabinet coordinates. This keeps the displays in perspective
   // across narrow viewports without hiding the actual controls in the HUD.
   for(const [station,[px,pz]] of Object.entries(panels)){
     const [x,y,z]=project(px,1.258,pz+.211);
     if(z<0||z>1||x<0||x>w||y<0||y>h)continue;
     const [ax,ay]=project(px+.306,1.258,pz+.211),[bx,by]=project(px,1.143,pz+.211);
     const value=panelReading(station,state);
     ctx.save();ctx.transform((ax-x)/120,(ay-y)/120,(bx-x)/42,(by-y)/42,x,y);
     ctx.fillStyle='#071d29';ctx.fillRect(-124,-44,248,88);ctx.fillStyle=c;
     ctx.font='bold 53px monospace';ctx.textAlign='center';ctx.fillText(value,0,18,231);
     ctx.restore();
     const [lx,ly]=project(px+.27,2.09,pz-.07);
     glow(lx,ly,Math.max(4,(by-y)*1.85),c);
   }
   ctx.save();ctx.lineCap='round'
   const pieces=[]
   stationTeam(t,state,(a,b,r,color)=>{
     const [x,y,z]=project(...a),[xx,yy,zz]=project(...b)
     if(z>1||z<0)return
     const d=Math.max(1,Math.abs(project(a[0],a[1]+2*r,a[2])[1]-y))
     pieces.push({x,y,xx,yy,z:(z+zz)/2,d,color})
   })
   for(const {x,y,xx,yy,d,color} of pieces.sort((a,b)=>b.z-a.z)){
     const dx=xx-x,dy=yy-y,len=Math.hypot(dx,dy)||1
     const g=ctx.createLinearGradient(x-d*.5*dy/len,y+d*.5*dx/len,x+d*.5*dy/len,y-d*.5*dx/len)
     g.addColorStop(0,'#142331');g.addColorStop(.38,color);g.addColorStop(.8,color);g.addColorStop(1,'#46535c')
     ctx.strokeStyle=d>5?g:color;ctx.lineWidth=d
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx+.001,yy);ctx.stroke()
   }
   ctx.restore()
   if(state.inspect&&(id==='lab'||id==='inspection')){
     const u=Math.min(1,(performance.now()-state.inspect)*(state.rate||1)/1500)
     const point=id==='lab'?[24.63,1.4+.4*u,-3.48]:[23+1.9*u,1.46,.22]
     const [sx,sy]=project(...point)
     const r=Math.abs(project(point[0],point[1]+.14,point[2])[1]-sy)
     glow(sx,sy,r*2,'#63ffe1')
     line(sx-r,sy,sx+r,sy,'#96fff0',3)
   }
   if(id==='overview'||id==='plant')drawLift(state.lift,ctx,project,w,camera.position.x)
   else if(panels[id]&&id!=='lab'&&id!=='bench'){
    // The baked station stills have no foreground depth. Map the lane along
    // their lower floor edge, keeping the same world position and wheel speed.
    const scale=Math.min(h*.068,w*.053)
    const lane=(x,y,z)=>[w/2+(x-panels[id][0]-.32*(z-5.65))*scale,h*.95+(.21*(z-5.65)-y)*scale,-z-.32*x-.21*y]
    drawLift(state.lift,ctx,lane,w,Infinity)
   }
   ctx.restore()
   if(!run)return;
   if(['overview','plant','welder','squeeze','forming'].includes(id)){
     const [x,y]=project(.172,1.69,.03),r=Math.abs(project(.17,2.48,.03)[1]-y)*(v.power||180)/180;
     ctx.save();ctx.globalCompositeOperation='lighter';
     glow(x,y,r*(.95+.18*Math.sin(t*28)),'#ff6510');
     for(let i=0;i<37;i++){
       const a=i*2.39,f=(t*2.74+i*.63)%1;
       const dx=Math.cos(a)*r,dy=(-1.28+Math.sin(a)*.64)*r;
       ctx.globalAlpha=1-f;
       line(x+dx*f,y+dy*f+f*f*r,x+dx*(f+.09),y+dy*(f+.09)+(f+.09)**2*r,'#ffc243',1.3);
     }
     ctx.restore();
   }
   if(['overview','annealer','cooling','lathe','inspection','saw','coating','lab','bench','forming','uncoiler','coil'].includes(id)){
     const [x,z]=zones[id]||[3.92,0],y=id==='lab'||id==='bench'?1.4:1.66;
     const [a,b]=project(x,y,z),radius=Math.abs(project(x,y+.29,z)[1]-b);
     if(id==='lab'||id==='bench')glow(a,b,radius*(1+.15*Math.sin(t*9)),c);
     else if(id==='annealer'||id==='overview')glow(a,b,radius*3*(1+.06*Math.sin(t*30)),'#ff6b0b');
     else if(id==='cooling'||id==='coating'){
       for(let j=0;j<34;j++){
         const [u,vv]=project(x-1.25+(j%17)*.15,2-(t*3+j*.23)%1*.37,.245);
         line(u,vv,u+1,vv+radius*.35,id==='cooling'?'#b0ecffb3':'#69c7ee8e',1.6);
       }
     }else if(id==='uncoiler'||id==='lathe'||id==='forming'){
       const [xx,yy,zz]=id==='uncoiler'?[-10,1.63,1.21]:id==='forming'?[-4.06,1.108,1.21]:[15.33,1.46,0];
       const phase=travel*(id==='lathe'?(v.rpm||500)*.012:2);
       const [u,vv]=project(xx,yy,zz);
       const length=id==='lathe'?.41:.15;
       const [u2,v2]=project(xx+(id==='lathe'?0:length*Math.cos(phase)),yy+length*Math.sin(phase),zz+(id==='lathe'?length*Math.cos(phase):0));
       line(u,vv,u2,v2,'#ffd35b',Math.max(2,radius*.09));
     }else{
       const p=2*(travel%1)-1;
       const [u,vv]=project(x+p,y,z);
       glow(u,vv,radius*.5,c);
     }
   }
 }
 return {focus,resize,draw,dispose(){
   for(const img of cache.values())img.onload=img.onerror=null;
   cache.clear();
 }};
}
