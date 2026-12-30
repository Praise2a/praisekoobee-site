export const millCall=state=>state.call??(state.unsafe?'trial':state.reject?'quality':'')
// A shared motor, ventilation and process soundscape. No samples or network requests.
export function millAudio(context,outputGain=1){
 const bus=context.createGain(),limiter=context.createDynamicsCompressor(),boost=context.createGain(),peak=context.createDynamicsCompressor()
 bus.gain.value=0
 boost.gain.value=outputGain;peak.threshold.value=-2;peak.knee.value=0;peak.ratio.value=20;peak.attack.value=.005;bus.connect(limiter).connect(boost).connect(peak).connect(context.destination)
 const buffer=context.createBuffer(1,context.sampleRate*5,context.sampleRate)
 const samples=buffer.getChannelData(0);let audioSeed=71;const random=()=>{audioSeed=audioSeed*16807%2147483647;return audioSeed/2147483647}
 for(let i=0;i<samples.length;i++)samples[i]=random()*2-1
 function layer(node){
  const gain=context.createGain()
  gain.gain.value=0
  node.connect(gain).connect(bus)
  return gain.gain
 }
 function noise(hz,q,impact=false){
  const src=context.createBufferSource(),filter=context.createBiquadFilter()
  if(!impact)src.buffer=buffer
  src.loop=true
  filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q
  src.connect(filter)
  const level=layer(filter)
  if(impact){
   // Short pairs of rail impacts, timed to strip travel.
   const pulse=context.createBuffer(1,context.sampleRate*2,context.sampleRate)
   const a=pulse.getChannelData(0)
   for(let i=0;i<a.length;i++){
    const t=i/context.sampleRate
    a[i]=samples[i]*(Math.exp(-t*28)+(t>.19?.55*Math.exp(-46*(t-.19)):0))
   }
   src.buffer=pulse
  }
  src.start(0,impact?0:random()*4)
  return {level,speed:src.playbackRate}
 }
 const fan=noise(360,.65),roller=noise(175,1.8),jet=noise(1450,.7),arc=noise(3650,1.5),impact=noise(680,2,true)
 const motors=[59.8,119.4,237.5,471].map((hz,i)=>{
  const src=context.createOscillator()
  src.type=i===0?'triangle':'sine';src.frequency.value=hz
  const level=layer(src);src.start()
  return {hz,level,frequency:src.frequency}
 })
 const panner=context.createStereoPanner?.()||context.createGain()
 panner.connect(bus)
 function tone(type,hz){
  const osc=context.createOscillator(),gain=context.createGain()
  osc.type=type;osc.frequency.value=hz;gain.gain.value=0
  osc.connect(gain).connect(panner);osc.start()
  return {level:gain.gain,pitch:osc.frequency}
 }
 const traction=tone('triangle',100),drive=tone('sine',360),alarm=tone('sine',960)
 function vehicle(lift){
  const now=context.currentTime
  const set=(p,v,t=.045)=>p.setTargetAtTime(v,now,t)
  const proximity=lift?.volume||0,speed=lift?.speed||0
  if(panner.pan)set(panner.pan,lift?.pan||0)
  set(traction.pitch,81+speed*32)
  set(drive.pitch,182+speed*113)
  set(traction.level,proximity*(.019+.05*speed))
  set(drive.level,proximity*speed*.022)
  alarm.level.cancelScheduledValues(now)
  set(alarm.level,lift?.beep?proximity*.104:0,.012)
  if(lift?.beep)alarm.level.setTargetAtTime(0,now+.16,.016)
 }
 // Radio calls use the same context as the mill, with a separate voice channel.
 const clips=new Map()
 let activeCall='',source=null,request=0,wasRadioMuted=false
 function stopCall(){
  request++
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
 }
 async function announce(key,enabled){
  if(!enabled){if(key!==activeCall)activeCall='';stopCall();return}
  if(!key){activeCall='';return}
  if(key===activeCall)return
  activeCall=key
  stopCall()
  const ticket=request
  try{
   if(!clips.has(key)){
    const url=new URL('./calls/'+key+'.mp3',import.meta.url)
    clips.set(key,fetch(url).then(r=>{
     if(!r.ok)throw Error('Missing call '+key)
     return r.arrayBuffer()
    }).then(bytes=>context.decodeAudioData(bytes)))
   }
   const clip=await clips.get(key)
   if(ticket!==request||document.hidden||context.state==='closed')return
   source=context.createBufferSource()
   source.buffer=clip
   source.connect(limiter)
   source.onended=()=>{
    source.disconnect();source=null
    bus.gain.setTargetAtTime(.56,context.currentTime,.18)
   }
   bus.gain.setTargetAtTime(.16,context.currentTime,.035)
   source.start()
  }catch(error){
   clips.delete(key)
   if(ticket===request){activeCall='';console.warn('Mill radio unavailable',error)}
  }
 }
 function update(state,enabled){
  const now=context.currentTime
  const set=(param,value,t=.09)=>param.setTargetAtTime(value,now,t)
  const call=millCall(state)
  const radioMuted=!!(state.crewDialogue||state.briefing)
  if(radioMuted){
   if(!wasRadioMuted||source||activeCall!==call)stopCall()
   activeCall=call // no overlapping one-way radio; do not replay it after the briefing.
  }else announce(call,enabled)
  wasRadioMuted=radioMuted
  set(bus.gain,enabled?(state.briefing?.12:source?.16:.56):0,.018)
  const run=state.running&&!state.unsafe,v=state.values||{},at=state.station
  const ratio=Math.min(1.8,Math.max(.45,(Number(v.speed)||20)/20))
  const flow=Math.max(0,Math.min(1.6,(Number(v.flow??42)||0)/42))
  const power=Math.max(0,Math.min(1.6,(Number(v.power??180)||0)/180))
  const stage=state.processStage
  set(fan.level,.24)
  set(roller.level,run?.45:0)
  set(impact.level,run?.79:0)
  set(impact.speed,ratio)
  set(jet.level,run&&stage!==1?flow*(at==='cooling'?.21:.075):0)
  set(arc.level,run&&(!stage||stage===2)?power*(at==='welder'?.18:.065):0)
  motors.forEach(({hz,frequency,level},i)=>{
   set(frequency,hz*(i===0?1:run?ratio: .72),.22)
   set(level,(run?.084:.029)/(i+1))
  })
 }
 return {update,vehicle}
}
