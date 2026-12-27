// Native fullscreen when supported, with an in-page overlay fallback for browsers or dialogs that reject it.
export function installSceneFullscreen(host){
 if(host.querySelector(':scope > .sceneFullscreenButton'))return ()=>{}
 const button=document.createElement('button');button.type='button';button.className='sceneFullscreenButton';button.textContent='⛶ Full screen';button.setAttribute('aria-label','Expand 3D view to full screen');host.classList.add('sceneViewport');host.append(button)
 const active=()=>document.fullscreenElement===host||host.classList.contains('sceneExpanded')
 const label=()=>{button.textContent=active()?'✕ Exit full screen':'⛶ Full screen';button.setAttribute('aria-label',active()?'Exit full screen':'Expand 3D view to full screen');button.setAttribute('aria-pressed',String(active()))}
 async function toggle(){
  if(document.fullscreenElement===host){await document.exitFullscreen().catch(()=>{});label();return}
  if(host.classList.contains('sceneExpanded')){host.classList.remove('sceneExpanded');label();return}
  if(host.requestFullscreen){try{await host.requestFullscreen();label();return}catch{}}
  host.classList.add('sceneExpanded');label()
 }
 const escape=e=>{if(e.key==='Escape'&&host.classList.contains('sceneExpanded')){e.preventDefault();e.stopPropagation();host.classList.remove('sceneExpanded');label()}}
 button.addEventListener('click',e=>{e.stopPropagation();toggle()});document.addEventListener('fullscreenchange',label);host.addEventListener('keydown',escape);label()
 return ()=>{document.removeEventListener('fullscreenchange',label);host.removeEventListener('keydown',escape);if(document.fullscreenElement===host)document.exitFullscreen().catch(()=>{});host.classList.remove('sceneExpanded','sceneViewport');button.remove()}
}
