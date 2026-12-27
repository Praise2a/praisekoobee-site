// A pedestrian visitor tour along marked corridors within the existing models.
// Camera movement is separate from the authoritative simulation clock and never
// moves a material, operates machinery or authorizes real industrial access.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const walkPaths={
 workshop:{minX:-6.7,maxX:6.7,minZ:3.1,maxZ:4.2,z:3.55,startX:-5,eye:1.7,stations:[{id:'stores',name:'Spare parts cage',x:-5,yaw:0},{id:'bench',name:'Maintenance workbench',x:0,yaw:0},{id:'monitor',name:'Reliability station',x:5,yaw:0}]},
 quality:{minX:-6.7,maxX:6.7,minZ:3.1,maxZ:4.2,z:3.55,startX:-5,eye:1.7,stations:[{id:'samples',name:'Sample receiving',x:-5,yaw:0},{id:'test',name:'Measurement bench',x:0,yaw:0},{id:'evidence',name:'Engineering evidence station',x:5,yaw:0}]},
 yard:{minX:-24,maxX:25,minZ:8.25,maxZ:8.95,z:8.6,startX:-20,eye:1.72,stations:[
 {id:'receiving',name:'Coil receiving',x:-21,yaw:0},{id:'gate',name:'Security gate',x:-17,yaw:Math.PI},{id:'slitting',name:'Slitting & stores',x:-9,yaw:0},{id:'line',name:'ERW pipe mill',x:-3,yaw:0},{id:'workshop',name:'Maintenance workshop',x:5,yaw:0},{id:'dispatch',name:'Dispatch loading',x:12,yaw:Math.PI},{id:'quality',name:'Quality laboratory',x:14,yaw:0},{id:'utilities',name:'Utilities',x:18,yaw:0},{id:'office',name:'Management office',x:22,yaw:0}]},
 mill:{minX:-18,maxX:34,minZ:4.85,maxZ:5.6,z:5.25,startX:-15,eye:1.7,stations:[
 {id:'coil',name:'Coil preparation',x:-15,yaw:0},{id:'uncoiler',name:'Uncoiler / slitting',x:-10,yaw:0},{id:'forming',name:'Forming stands',x:-5,yaw:0},{id:'welder',name:'HF welding',x:0,yaw:0},{id:'annealer',name:'Seam annealing',x:4,yaw:0},{id:'cooling',name:'Cooling circulation',x:8,yaw:0},{id:'saw',name:'Cutoff saw',x:12,yaw:0},{id:'lathe',name:'Threading',x:16,yaw:0},{id:'coating',name:'Coating',x:20,yaw:0},{id:'inspection',name:'Inspection',x:24,yaw:0},{id:'dispatch',name:'Runout & dispatch',x:31,yaw:0}]}
}
export function createWalkPose(type){const p=walkPaths[type];return {x:p.startX,z:p.z,yaw:Math.PI/2,pitch:0}}
export function moveWalk(type,pose,forward,lateral,turn=0,tilt=0){
 const p=walkPaths[type],yaw=pose.yaw+turn,pitch=clamp(pose.pitch+tilt,-.65,.52)
 // Positive yaw faces +X; zero faces the process buildings to the north.
 const dx=Math.sin(yaw)*forward+Math.cos(yaw)*lateral,dz=-Math.cos(yaw)*forward+Math.sin(yaw)*lateral
 return {x:clamp(pose.x+dx,p.minX,p.maxX),z:clamp(pose.z+dz,p.minZ,p.maxZ),yaw,pitch}
}
export function nearestWalkStation(type,pose){return walkPaths[type].stations.reduce((a,b)=>Math.abs(b.x-pose.x)<Math.abs(a.x-pose.x)?b:a)}
export function stepStation(type,pose,direction){
 const stations=walkPaths[type].stations
 const next=direction>0?stations.find(s=>s.x>pose.x+.15):stations.slice().reverse().find(s=>s.x<pose.x-.15)
 return next?{...pose,x:next.x,z:walkPaths[type].z,yaw:next.yaw,pitch:0}:pose
}
export function createWalkController({host,canvas,camera,orbit,type,onChange,onVisit,onStart,onExit}){
 let active=false,pose=createWalkPose(type),down=null,raf=0,last=0,disposed=false;const keys=new Set(),path=walkPaths[type]
 const panel=document.createElement('div');panel.className='visitorWalkControls';panel.hidden=true
 panel.innerHTML='<div class="visitorWalkHead"><strong>Visitor walkway</strong><span data-walk-location></span></div><div class="visitorWalkButtons"><button type="button" data-walk="previous" aria-label="Walk to previous department">◀ Prev station</button><button type="button" data-walk="left" aria-label="Move left">←</button><button type="button" data-walk="forward" aria-label="Move forward">↑</button><button type="button" data-walk="back" aria-label="Move backward">↓</button><button type="button" data-walk="right" aria-label="Move right">→</button><button type="button" data-walk="next" aria-label="Walk to next department">Next station ▶</button><button type="button" data-walk="look">Turn 90°</button><button type="button" data-walk="visit">Open department</button><button type="button" data-walk="exit">Exit walk</button></div><small>Drag to look around · WASD / arrows to move · marked visitor corridor only</small>'
 const toggle=document.createElement('button');toggle.type='button';toggle.className='visitorWalkToggle';toggle.textContent='🚶 Walk the facility';host.append(toggle,panel)
 const oldTab=canvas.getAttribute('tabindex');canvas.tabIndex=0
 function update(){
  const eye=path.eye,dx=Math.sin(pose.yaw)*Math.cos(pose.pitch),dy=Math.sin(pose.pitch),dz=-Math.cos(pose.yaw)*Math.cos(pose.pitch)
  camera.position.set(pose.x,eye,pose.z);camera.lookAt(pose.x+dx,eye+dy,pose.z+dz);camera.updateMatrixWorld();camera.updateProjectionMatrix()
  const near=nearestWalkStation(type,pose),distance=Math.abs(near.x-pose.x);panel.querySelector('[data-walk-location]').textContent=near.name+' · '+Math.round(distance)+' m along walkway';host.dataset.walkLocation=near.id;host.dataset.walkX=pose.x.toFixed(2);onChange?.()
 }
 function tick(at){if(!active||disposed){raf=0;return}const dt=Math.min(.07,(at-(last||at))/1000);last=at;let f=0,l=0;if(keys.has('w')||keys.has('arrowup'))f++;if(keys.has('s')||keys.has('arrowdown'))f--;if(keys.has('a')||keys.has('arrowleft'))l--;if(keys.has('d')||keys.has('arrowright'))l++;if(f||l){pose=moveWalk(type,pose,f*dt*4,l*dt*4);update()}if(keys.size)raf=requestAnimationFrame(tick);else raf=0}
 function start(){if(active||disposed)return;active=true;pose=createWalkPose(type);orbit.enabled=false;camera.fov=68;host.dataset.walkMode='active';panel.hidden=false;toggle.hidden=true;canvas.style.cursor='grab';onStart?.();update();canvas.focus({preventScroll:true})}
 function stop(notify=true){if(!active)return;active=false;keys.clear();cancelAnimationFrame(raf);raf=0;last=0;down=null;orbit.enabled=true;panel.hidden=true;toggle.hidden=false;host.dataset.walkMode='inactive';canvas.style.cursor='grab';if(notify)onExit?.()}
 function keydown(e){if(!active)return;const key=e.key.toLowerCase();if(key==='escape'){stop();return}if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key))return;e.preventDefault();keys.add(key);if(!raf){last=0;raf=requestAnimationFrame(tick)}}
 function keyup(e){keys.delete(e.key.toLowerCase())}
 function clear(){keys.clear();down=null}
 function pointerdown(e){if(!active||e.button!==0)return;down=[e.clientX,e.clientY];canvas.setPointerCapture?.(e.pointerId);canvas.style.cursor='grabbing'}
 function pointermove(e){if(!active||!down)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];down=[e.clientX,e.clientY];pose=moveWalk(type,pose,0,0,-dx*.007,-dy*.006);update()}
 function pointerup(e){if(!active)return;down=null;canvas.style.cursor='grab';try{canvas.releasePointerCapture?.(e.pointerId)}catch{}}
 canvas.addEventListener('keydown',keydown);canvas.addEventListener('keyup',keyup);canvas.addEventListener('blur',clear);canvas.addEventListener('pointerdown',pointerdown);canvas.addEventListener('pointermove',pointermove);canvas.addEventListener('pointerup',pointerup);canvas.addEventListener('pointercancel',pointerup)
 toggle.onclick=start;panel.onclick=e=>{const b=e.target.closest('[data-walk]');if(!b)return;e.stopPropagation();const way=b.dataset.walk;if(way==='exit'){stop();return}if(way==='visit'){onVisit?.(nearestWalkStation(type,pose).id);return}
  if(way==='previous'||way==='next')pose=stepStation(type,pose,way==='next'?1:-1)
  else if(way==='look')pose=moveWalk(type,pose,0,0,Math.PI/2)
  else pose=moveWalk(type,pose,way==='forward'?1.2:way==='back'?-1.2:0,way==='left'?-1.2:way==='right'?1.2:0)
  update();canvas.focus({preventScroll:true})
 }
 return {start,stop,get active(){return active},get pose(){return {...pose}},resize(){if(active)update()},dispose(){if(disposed)return;stop(false);disposed=true;toggle.remove();panel.remove();canvas.removeEventListener('keydown',keydown);canvas.removeEventListener('keyup',keyup);canvas.removeEventListener('blur',clear);canvas.removeEventListener('pointerdown',pointerdown);canvas.removeEventListener('pointermove',pointermove);canvas.removeEventListener('pointerup',pointerup);canvas.removeEventListener('pointercancel',pointerup);if(oldTab==null)canvas.removeAttribute('tabindex');else canvas.setAttribute('tabindex',oldTab)}}
}
