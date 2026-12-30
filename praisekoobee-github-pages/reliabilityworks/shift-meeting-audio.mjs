import {buildMeetingDialogue,clipParts,meetingChair} from './shift-meeting-dialogue.mjs?v=2'
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const el=id=>document.getElementById(id)
const btn=(text,action,attrs='')=>'<button type="button" data-meeting-audio="'+action+'" '+attrs+'>'+esc(text)+'</button>'
export function meetingAudioPanel(s,row){
 const chair=meetingChair(s,row)
 return '<section id="rwMeetingAudio" class="rw-meeting-audio" aria-label="Spoken shift meeting">'+
 '<div class="rw-meeting-head"><div><span class="rw-meeting-kicker">LIVE CONFERENCE · PROGRAMMED VOICES</span><h4>Listen to the shift meeting</h4><p class="rw-meeting-chair"><strong>In charge: '+esc(chair.label)+'</strong></p></div><span class="rw-meeting-badge">SHIFT CHAIR</span></div>'+
 '<p>Hear the supervisor lead all '+row.data.length+' departmental discussions using the saved handover at campaign hour '+row.h+'. The simulation pauses during playback; your review and escalation decisions stay separate.</p>'+
 '<div class="rw-meeting-controls">'+btn('▶ Listen to meeting','start','id="rwMeetingStart" class="primary"')+
 btn('Pause voices','pause','id="rwMeetingPause" disabled')+btn('Next speaker','next','id="rwMeetingNext" disabled')+btn('Stop voices','stop','id="rwMeetingStop" disabled')+
 '<label for="rwMeetingVolume">Voice volume <input id="rwMeetingVolume" type="range" min="0" max="100" step="5" value="100"></label></div>'+
 '<div class="rw-meeting-now" aria-label="Current speaker and caption"><div class="rw-meeting-avatar" aria-hidden="true">MC</div><div class="rw-meeting-words"><div id="rwMeetingSpeaker">Meeting chair · '+esc(chair.label)+'</div><p id="rwMeetingCaption">Select Listen to meeting to hear the chair open the discussion, call each department, and respond to its report.</p><small id="rwMeetingProgress" role="status" aria-live="polite">Ready to listen.</small></div></div>'+
 '<progress id="rwMeetingBar" value="0" max="1" aria-label="Meeting playback progress"></progress><p id="rwMeetingExact" class="rw-meeting-source" hidden></p></section>'
}
export function departmentAudioButton(department){return btn('▶ Listen to discussion','department','data-department="'+esc(department)+'" class="rw-department-listen"')}
const audioURL=new URL('./meeting-audio/',import.meta.url)
let manifestPromise
function manifest(){
 if(!manifestPromise)manifestPromise=fetch(new URL('manifest.json?v=2',audioURL)).then(r=>{if(!r.ok)throw Error('Missing voice manifest');return r.json()}).catch(e=>{manifestPromise=null;throw e})
 return manifestPromise
}
const buffers=new Map()
async function getBuffer(ctx,bank){
 if(!buffers.has(bank.file)){
  const p=fetch(new URL(bank.file+'?v=2',audioURL)).then(r=>{if(!r.ok)throw Error('Missing voice recording');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b))
  buffers.set(bank.file,p);p.catch(()=>buffers.delete(bank.file))
 }
 return buffers.get(bank.file)
}
export function createMeetingAudio({state,latest,pauseClock,isMeeting}){
 let current=null,serial=0,volume=1
 function mark(t){
  const avatar=document.querySelector('#rwMeetingAudio .rw-meeting-avatar')
  if(avatar)avatar.textContent=t?t.voice===0?'MC':t.speaker.split(' ').filter(w=>w!=='representative').map(w=>w[0]).join('').slice(0,2).toUpperCase():'MC'
  for(const card of document.querySelectorAll('[data-meeting-department]')){
   const active=!!t&&card.dataset.meetingDepartment===t.department
   card.classList.toggle('rw-meeting-active',active)
   const badge=card.querySelector('.rw-speaking')
   if(badge){badge.hidden=!active;badge.textContent=t?.voice===0?'Chair addressing department':'Speaking now'}
  }
 }
 function caption(speaker,words,progress,source=''){
  if(!el('rwMeetingSpeaker'))return
  el('rwMeetingSpeaker').textContent=speaker;el('rwMeetingCaption').textContent=words;el('rwMeetingProgress').textContent=progress
  el('rwMeetingExact').hidden=!source;el('rwMeetingExact').textContent=source?'Recorded report: '+source:''
 }
 function controls(active,paused=false){
  if(!el('rwMeetingStart'))return
  el('rwMeetingStart').disabled=active;el('rwMeetingPause').disabled=!active
  el('rwMeetingPause').textContent=paused?'Resume voices':'Pause voices';el('rwMeetingPause').setAttribute('aria-pressed',String(paused))
  el('rwMeetingNext').disabled=!active||!current?.ready;el('rwMeetingStop').disabled=!active
  el('rwMeetingVolume').value=Math.round(volume*100)
 }
 function clearSources(c){
  if(!c)return;c.turnId++
  for(const source of c.sources){source.onended=null;try{source.stop()}catch{};try{source.disconnect()}catch{}}
  c.sources=[]
 }
 function stop(reason='Stopped. Select Listen to meeting to replay.',done=false,quiet=false){
  const c=current;current=null;serial++
  if(c){clearSources(c);try{c.gain.disconnect()}catch{};if(c.ctx.state!=='closed')c.ctx.close().catch(()=>{})}
  controls(false);mark(null)
  if(!quiet&&c){
   caption(done?'Meeting briefing complete':'Meeting chair · '+c.plan.chair.label,done?'The chair has handed the floor back to you. Complete the actual department reviews and follow-up decisions when ready.':reason,done?(c.plan.turns.length+' / '+c.plan.turns.length+' speaker turns'):'Playback stopped.')
   if(done&&el('rwMeetingBar'))el('rwMeetingBar').value=el('rwMeetingBar').max
  }
 }
 function valid(c){return current===c&&isMeeting()&&state()===c.state&&state().h===c.hour&&latest(state()).h===c.plan.meetingHour&&!!el('rwMeetingAudio')}
 function playTurn(c,index){
  if(!valid(c)){stop('Meeting changed. Listen to the latest handover.');return}
  clearSources(c)
  if(index>=c.plan.turns.length){stop('',true);return}
  c.index=index;const t=c.plan.turns[index],bank=c.banks[t.voice],buffer=c.decoded[t.voice],seq=clipParts(t.parts)
  if(!buffer||seq.some(x=>!bank.clips[x])){stop('A voice clip was unavailable. Please retry; the recorded departmental figures remain visible.');return}
  const token=c.turnId;mark(t);caption(t.speaker,t.text,(index+1)+' / '+c.plan.turns.length+' speaker turns · '+(t.voice===0?'Meeting chair':t.role),t.source)
  if(el('rwMeetingBar')){el('rwMeetingBar').max=c.plan.turns.length;el('rwMeetingBar').value=index+1}
  let when=c.ctx.currentTime+.055
  for(const [i,key] of seq.entries()){
   const [offset,length]=bank.clips[key],source=c.ctx.createBufferSource(),rate=bank.rate||1
   source.buffer=buffer;source.playbackRate.value=rate;source.connect(c.gain)
   if(i===seq.length-1)source.onended=()=>{if(current===c&&token===c.turnId)playTurn(c,index+1)}
   c.sources.push(source);source.start(when,offset,length);when+=length/rate+.035
  }
 }
 async function start(department=null){
  stop('',false,true);pauseClock()
  if(!isMeeting())return
  const s=state(),row=latest(s),plan=buildMeetingDialogue(s,row,department),Context=window.AudioContext||window.webkitAudioContext
  if(!Context){caption('Audio unavailable','This browser does not support the recorded audio player.','Use the visible departmental reports.');return}
  let ctx
  try{ctx=new Context()}catch{caption('Audio unavailable','Could not initialize sound.','Please reopen the meeting and retry.');return}
  const gain=ctx.createGain();gain.gain.value=volume;gain.connect(ctx.destination)
  const c={id:++serial,ctx,gain,state:s,hour:s.h,plan,sources:[],turnId:0,index:0,ready:false,paused:false}
  current=c;controls(true);el('rwMeetingPause').disabled=true
  caption('Preparing spoken meeting','Loading the local chair and department voice recordings…','Simulation clock paused.')
  if(el('rwMeetingBar')){el('rwMeetingBar').max=plan.turns.length;el('rwMeetingBar').value=0}
  try{
   await ctx.resume()
   if(!valid(c))return
   c.banks=await manifest()
   const voices=[...new Set(plan.turns.map(t=>t.voice))]
   c.decoded=Object.fromEntries(await Promise.all(voices.map(async v=>[v,await getBuffer(ctx,c.banks[v])])))
   if(!valid(c))return
   c.ready=true;controls(true);playTurn(c,0)
  }catch(e){if(current===c)stop('Voice playback could not start. Select Listen to meeting to retry.')}
 }
 async function action(action,button){
  if(action==='start'||action==='department'){void start(action==='department'?button.dataset.department:null);return}
  const c=current;if(!c)return
  if(action==='stop'){stop();return}
  if(action==='next'&&c.ready){
   if(c.paused){try{await c.ctx.resume();if(current!==c)return}catch{stop('Could not resume audio. Please retry.');return}c.paused=false;controls(true)}
   playTurn(c,c.index+1);return
  }
  if(action==='pause'&&c.ready){
   try{if(c.paused)await c.ctx.resume();else await c.ctx.suspend();if(current!==c)return;c.paused=!c.paused;controls(true,c.paused)}catch{stop('Could not change audio playback. Please retry.')}
  }
 }
 function changeVolume(value){volume=Math.max(0,Math.min(1,Number(value)/100));if(current)current.gain.gain.value=volume}
 function onRender(){if(current)stop('',false,true)}
 return {action,stop,onRender,changeVolume,get active(){return !!current}}
}
