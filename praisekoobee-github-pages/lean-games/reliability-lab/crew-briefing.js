/* Programmed prerecorded dialogue, independent of browser speech voices and the simulation RNG. */
;(function(){
 'use strict'
 const get=id=>document.getElementById(id),play=get('crewPlay'),caption=get('crewCaption'),speaker=get('crewSpeaker'),line=get('crewLine'),progress=get('crewProgress')
 const seen=new WeakMap(),buffers=new Map()
 let active=null,serial=0,captionSim=null
 function ui(playing){play.textContent=playing?'■ Stop briefing':'▶ Listen to crew';play.setAttribute('aria-pressed',String(playing))}
 function updateCaption(who,words,status=''){caption.hidden=false;captionSim=sim;speaker.textContent=who;line.textContent=words;progress.textContent=status}
 function stop({complete=false,error=false}={}){
  const old=active;active=null;serial++
  if(old){
   clearInterval(old.tick)
   if(old.source){old.source.onended=null;try{old.source.stop()}catch{};old.source.disconnect()}
   if(old.gain)old.gain.disconnect()
   if(old.owned&&old.ctx.state!=='closed'){old.ctx.close().catch(()=>{})}
  }
  ui(false)
  if(error)updateCaption('Crew audio unavailable','Select Listen to crew again to retry playback.')
  else if(complete)updateCaption('Briefing complete','Use the mill controls to continue when ready.')
  else caption.hidden=true
  if(old)refreshMill()
 }
 function faultKey(){return sim.t+':'+sim.age+':'+sim.fail}
 function soundOn(){return !!window.relMillSound?.enabled}
 async function start(automatic=false){
  if(active||current!==0||!sim)return
  if(automatic&&(!soundOn()||!sim.hold))return
  const clip=window.RelCrewDialogue[asset.cam]?.[sim.hold?'fault':'routine']
  if(!clip)return
  if(sim.hold)seen.set(sim,faultKey())
  if(timer){stopMill();sim.weather='Paused for the crew briefing. Resume the mill when ready.';draw()}
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context){updateCaption('Crew audio unavailable','Your browser does not support Web Audio.');return}
  let ctx=window.relMillSound?.context,owned=false
  if(!ctx||ctx.state==='closed'||!soundOn()){ctx=new Context();owned=true}
  const id=++serial
  active={id,ctx,owned,automatic,ambient:soundOn(),sim,calendar:sim.t,hold:sim.hold,cam:asset.cam,clip}
  ui(true);updateCaption('Crew arriving','Preparing recorded dialogue…')
  if(!automatic)get('camera').selectedIndex=0
  refreshMill(!automatic)
  try{
   await ctx.resume()
   if(active?.id!==id)return
   let bytes=buffers.get(clip.file)
   if(!bytes){
    bytes=fetch('crew-calls/'+encodeURIComponent(clip.file)+'?v=crew2').then(r=>{if(!r.ok)throw Error('Missing crew recording');return r.arrayBuffer()})
    buffers.set(clip.file,bytes)
   }
   let data
   try{data=await bytes}catch(e){buffers.delete(clip.file);throw e}
   if(active?.id!==id)return
   const decoded=await ctx.decodeAudioData(data.slice(0))
   if(active?.id!==id)return
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   gain.gain.value=1.12;source.buffer=decoded;source.connect(gain);gain.connect(ctx.destination)
   const started=ctx.currentTime
   Object.assign(active,{source,gain,started})
   let previous=-1
   function cue(){
    if(active?.id!==id)return
    const elapsed=ctx.currentTime-started
    let index=clip.cues.findLastIndex(c=>c.start<=elapsed+.03)
    if(index<0)index=0
    if(index!==previous){previous=index;const c=clip.cues[index];updateCaption(c.speaker,c.text,(index+1)+' / '+clip.cues.length)}
   }
   source.onended=()=>{if(active?.id===id)stop({complete:true})}
   source.start();cue();active.tick=setInterval(cue,100)
  }catch(e){if(active?.id===id)stop({error:true})}
 }
 function onState(){
  if(active&&(current!==0||active.sim!==sim||active.calendar!==sim.t||active.hold!==sim.hold||active.cam!==asset.cam||timer)){
   stop()
  }
  if(!active&&!caption.hidden&&(current!==0||captionSim!==sim))caption.hidden=true
  if(current===0&&sim.hold&&soundOn()&&!active&&seen.get(sim)!==faultKey())start(true)
 }
 play.onclick=()=>active?stop():start(false)
 // Existing Sound on/off switch remains the master for automatic fault dialogue.
 // Deliberate Listen to crew is an independent user-activated voice-only playback.
 document.addEventListener('click',e=>{
  if(!e.target.closest('.mill-sound'))return
  setTimeout(()=>{
   if(active?.ambient&&!soundOn())stop()
   else onState()
  },0)
 },true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stop()})
 window.relCrew={get active(){return !!active},onState,stop}
})()
