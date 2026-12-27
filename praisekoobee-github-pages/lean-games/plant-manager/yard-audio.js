// Original synthetic industrial ambience and short locally generated crew speech.
// No network dependency beyond the repository's own original voice assets.
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
export function spatial(listener,right,position){
 if(!position||!listener)return {gain:0,pan:0}
 const dx=position[0]-listener[0],dy=position[1]-listener[1],dz=position[2]-listener[2],d=Math.hypot(dx,dy,dz)
 return {gain:Math.pow(1+Math.max(0,d-3)/16,-1.15),pan:clamp((dx*right[0]+dy*right[1]+dz*right[2])/Math.max(1,d),-.9,.9)}
}
export function yardAudio(context){
 const bus=context.createGain(),compressor=context.createDynamicsCompressor(),meter=context.createAnalyser(),boost=context.createGain(),peak=context.createDynamicsCompressor()
 bus.gain.value=0;compressor.threshold.value=-18;compressor.knee.value=16;compressor.ratio.value=5;compressor.attack.value=.012;compressor.release.value=.15
 boost.gain.value=2.1;peak.threshold.value=-2;peak.knee.value=0;peak.ratio.value=20;peak.attack.value=.005;peak.release.value=.12;meter.fftSize=512;bus.connect(compressor).connect(boost).connect(peak).connect(meter).connect(context.destination)
 const wave=new Float32Array(meter.fftSize),nodes=[],sources=[],clips=new Map(),voiceNodes=new Set(),noiseBuffer=context.createBuffer(1,context.sampleRate*3,context.sampleRate),samples=noiseBuffer.getChannelData(0)
 let seed=73;for(let i=0;i<samples.length;i++){seed=seed*16807%2147483647;samples[i]=seed/1073741823.5-1}
 const set=(param,value,time=.07)=>param?.setTargetAtTime(value,context.currentTime,time)
 const source=()=>{const gain=context.createGain(),pan=context.createStereoPanner?.()||context.createGain();gain.gain.value=0;gain.connect(pan).connect(bus);nodes.push(gain,pan);return {gain,pan}}
 const sourceNode=()=>{const n=context.createBufferSource();n.buffer=noiseBuffer;n.loop=true;seed=seed*16807%2147483647;n.start(0,seed/2147483647*2.5);sources.push(n);return n}
 const tone=(s,hz,type,amount)=>{const osc=context.createOscillator(),g=context.createGain();osc.type=type;osc.frequency.value=hz;g.gain.value=amount;osc.connect(g).connect(s.gain);osc.start();sources.push(osc);nodes.push(g);return {osc,g}}
 const noise=(s,hz,q,amount,type='bandpass')=>{const n=sourceNode(),f=context.createBiquadFilter(),g=context.createGain();f.type=type;f.frequency.value=hz;f.Q.value=q;g.gain.value=amount;n.connect(f).connect(g).connect(s.gain);nodes.push(f,g);return {n,f,g}}
 function diesel(){
  const s=source(),fund=tone(s,38,'triangle',.40),h2=tone(s,76,'sawtooth',.13),h3=tone(s,114,'triangle',.15),h4=tone(s,152,'sine',.11),rumble=noise(s,100,.8,.40),air=noise(s,540,1.1,.11)
  return {...s,fund,h2,h3,h4,rumble,air}
 }
 const trucks=[diesel(),diesel()]
 const carEngines=Array.from({length:4},()=>{const s=source(),motor=tone(s,72,'triangle',.22),tires=noise(s,480,.75,.22);return {...s,motor,tires}})
 const forklift=source(),forkDrive=tone(forklift,155,'triangle',.19),forkWhine=tone(forklift,510,'sine',.12),forkTire=noise(forklift,320,.85,.24)
 const crane=source(),craneDrive=tone(crane,98,'triangle',.19),craneMotor=tone(crane,196,'sine',.11),chain=noise(crane,610,2.7,.33)
 const mill=source(),millMotor=tone(mill,60,'triangle',.16),millHarmonic=tone(mill,120,'sine',.17),millRoll=noise(mill,245,1.2,.33)
 const utilities=source(),vent=tone(utilities,60,'sine',.10);noise(utilities,340,.8,.30)
 const wind=source();noise(wind,160,.55,.28,'lowpass');noise(wind,750,.8,.07)
 const beep=source(),beepTone=tone(beep,930,'sine',.28)
 const step=source(),stepNoise=noise(step,165,1.0,.8)
 const metal=source(),metalNoise=noise(metal,730,3.0,.50),metalTone=tone(metal,420,'sine',.23)
 const states={listener:[0,0,0],right:[1,0,0],enabled:false,trucks:[],forklift:null,workers:[]}
 let enabled=false,disposed=false,nextBeep=0,nextStep=0,nextMetal=0,nextVoice=0,voiceIndex=0,voicePending=false,voiceActive=null,voiceToken=0,lastVoice='',lastVoiceAt=0
 let metrics={truck:0,cars:0,forklift:0,crane:0,mill:0,voices:0,steps:0}
 function position(s,pos,level){const p=spatial(states.listener,states.right,pos);set(s.pan.pan,p.pan);set(s.gain.gain,p.gain*level);return p.gain*level}
 function pulse(s,pos,level,duration){const p=spatial(states.listener,states.right,pos),now=context.currentTime;set(s.pan.pan,p.pan,.02);s.gain.gain.cancelScheduledValues(now);s.gain.gain.setValueAtTime(Math.min(s.gain.gain.value,p.gain*level*.15),now);s.gain.gain.linearRampToValueAtTime(p.gain*level,now+.018);s.gain.gain.exponentialRampToValueAtTime(.0001,now+duration)}
 function stopVoice(){if(voiceActive){try{voiceActive.source.stop()}catch{}voiceActive=null}voicePending=false}
 function mute(){if(enabled||voicePending)voiceToken++;enabled=false;set(bus.gain,0,.025);stopVoice();metrics={truck:0,cars:0,forklift:0,crane:0,mill:0,voices:0,steps:0}}
 async function speech(worker,key){
  if(!enabled||disposed||voicePending||voiceActive)return;voicePending=true;const ticket=++voiceToken
  try{
   if(!clips.has(key))clips.set(key,fetch(new URL('./yard-calls/'+key+'.mp3',import.meta.url)).then(r=>{if(!r.ok)throw Error('Voice asset unavailable');return r.arrayBuffer()}).then(b=>context.decodeAudioData(b)))
   const buffer=await clips.get(key)
   if(!enabled||disposed||document.hidden||ticket!==voiceToken)return
   const src=context.createBufferSource(),filter=context.createBiquadFilter(),g=context.createGain(),pan=context.createStereoPanner?.()||context.createGain(),p=spatial(states.listener,states.right,worker.position)
   src.buffer=buffer;filter.type='lowpass';filter.frequency.value=1800+1600*p.gain;g.gain.value=p.gain*.82;if(pan.pan)pan.pan.value=p.pan
   src.connect(filter).connect(g).connect(pan).connect(bus);const node={source:src,gain:g,pan,filter,worker:worker.index};voiceNodes.add(node);voiceActive=node;lastVoice=key;lastVoiceAt=context.currentTime
   src.onended=()=>{src.disconnect();g.disconnect();pan.disconnect();filter.disconnect();voiceNodes.delete(node);if(voiceActive===node)voiceActive=null}
   src.start()
  }catch{clips.delete(key)}finally{if(ticket===voiceToken)voicePending=false}
 }
 function chooseVoice(frame){
  const workers=frame.workers.filter(w=>w.visible!==false)
  if(!workers.length)return null
  const desired=frame.receiving?'receiving':frame.shipping?'dispatch':frame.service?'maintenance':frame.active?'quality':'handover'
  const choices=workers.map(w=>({...w,score:spatial(frame.listener,frame.right,w.position).gain})).sort((a,b)=>b.score-a.score)
  // Select a nearby crew member; varied original calls recur at natural intervals.
  const preferred=choices.find(w=>w.role===desired&&w.score>.19)
  const worker=preferred||choices[voiceIndex++%Math.min(3,choices.length)]
  const key=worker.role===lastVoice&&context.currentTime-lastVoiceAt<25?'walkway':worker.role||'walkway'
  return {worker,key}
 }
 function update(frame){
  if(disposed)return
  Object.assign(states,frame)
  if(!frame.enabled||context.state==='closed'||document.hidden){mute();return}
  enabled=true;const now=context.currentTime;set(bus.gain,.98,.12)
  metrics={truck:0,cars:0,forklift:0,crane:0,mill:0,voices:0,steps:0}
  for(const [i,s] of trucks.entries()){
   const v=frame.trucks[i],moving=!!v?.moving,visible=!!v?.visible,speed=clamp(v?.speed||0),rpm=34+speed*23+.7*Math.sin(now*3.1+i)
   set(s.fund.osc.frequency,rpm);set(s.h2.osc.frequency,rpm*2);set(s.h3.osc.frequency,rpm*3);set(s.h4.osc.frequency,rpm*4)
   set(s.air.g.gain,.06+speed*.21)
   if(visible)metrics.truck+=position(s,v.position,moving?.28:.15);else position(s,v?.position,0)
   if(visible&&v.reversing&&now>nextBeep){pulse(beep,v.position,.65,.21);nextBeep=now+.85}
  }
  carEngines.forEach((s,i)=>{const v=frame.cars?.[i],speed=clamp(v?.speed||0);set(s.motor.osc.frequency,58+speed*63);set(s.tires.g.gain,.12+speed*.20);metrics.cars+=position(s,v?.position,v?.visible?(v.moving?.10:.035):0)})
  const f=frame.forklift,fs=clamp(f?.speed||0)
  set(forkDrive.osc.frequency,130+110*fs);set(forkWhine.osc.frequency,390+490*fs);set(forkTire.g.gain,.15+fs*.35)
  metrics.forklift=position(forklift,f?.position,f?.visible?(f.moving?.22:.065):0)
  if(f?.moving&&f.reversing&&now>nextBeep){pulse(beep,f.position,.42,.17);nextBeep=now+.8}
  metrics.crane=position(crane,frame.crane?.position,frame.crane?.moving?.19:.025);set(craneMotor.osc.frequency,frame.crane?.moving?210:150);set(chain.g.gain,frame.crane?.moving?.42:.03)
  if(frame.crane?.moving&&now>nextMetal){pulse(metal,frame.crane.position,.14,.26);nextMetal=now+2.7}
  metrics.mill=position(mill,frame.millPosition,frame.active?.21:.055);set(millMotor.osc.frequency,frame.active?60:45);set(millHarmonic.osc.frequency,frame.active?120:90);set(millRoll.g.gain,frame.active?.45:.02)
  position(utilities,frame.utilitiesPosition,.10);position(wind,frame.listener,.075)
  const walkers=frame.workers.filter(w=>w.walking&&w.visible!==false).map(w=>({...w,volume:spatial(frame.listener,frame.right,w.position).gain})).sort((a,b)=>b.volume-a.volume)
  if(walkers.length&&now>nextStep){const w=walkers[0];pulse(step,w.position,.085,.12);metrics.steps=w.volume*.085;nextStep=now+.43}
  if(voiceActive){const w=frame.workers.find(x=>x.index===voiceActive.worker);if(w){const p=spatial(frame.listener,frame.right,w.position);set(voiceActive.gain.gain,p.gain*.82);set(voiceActive.pan.pan,p.pan);set(voiceActive.filter.frequency,1800+1600*p.gain);metrics.voices=p.gain}}
  if(now>nextVoice&&!voiceActive&&!voicePending){const pick=chooseVoice(frame);if(pick){speech(pick.worker,pick.key);nextVoice=now+10+(voiceIndex%4)*2}else nextVoice=now+5}
 }
 function level(){meter.getFloatTimeDomainData(wave);let x=0;for(const v of wave)x+=v*v;return Math.sqrt(x/wave.length)}
 return {update,mute,level,get metrics(){return {...metrics}},get speaking(){return !!voiceActive},dispose(){if(disposed)return;disposed=true;mute();for(const s of sources)try{s.stop();s.disconnect()}catch{}for(const n of nodes)try{n.disconnect()}catch{}for(const n of voiceNodes)try{n.source.stop()}catch{}bus.disconnect();compressor.disconnect();boost.disconnect();peak.disconnect();meter.disconnect()}}
}
