export function radio(){
 const panel=document.getElementById('calls'),audio=document.querySelector('.mill-sound'),speech=window.speechSynthesis
 let last='',entries=[]
 const enabled=()=>audio?.getAttribute('aria-pressed')==='true'
 if(audio)new MutationObserver(()=>{if(!enabled())speech?.cancel()}).observe(audio,{attributes:true,attributeFilter:['aria-pressed']})
 return (day,time,role,text)=>{
  if(!text){last='';entries=[];panel.textContent='Radio standing by';return}
  const key=day+text
  if(last===key)return
  last=key
  entries.unshift('Day '+day+' · '+time+' · '+role+' — '+text)
  entries.length=Math.min(5,entries.length)
  panel.textContent=entries.join('\n')
  if(!enabled()||!speech||document.hidden)return
  const msg=new SpeechSynthesisUtterance(text)
  const voices=speech.getVoices().filter(v=>/^en/i.test(v.lang)&&/david|george|daniel|alex\b|james|guy|male\b(?!.*female)|ryan/i.test(v.name)&&!/female/i.test(v.name))
  const index=['Control','Maintenance','Quality','Dispatch','Stores'].indexOf(role)
  if(voices.length)msg.voice=voices[index%voices.length]
  msg.lang=msg.voice?.lang||'en-US';msg.pitch=.78+index*.04;msg.rate=1.06
  speech.cancel();speech.speak(msg)
 }
}
