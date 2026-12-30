/* Read-only operator interviews. The interview never uses the future sampled failure life. */
(function(root){
 'use strict'
 const hours=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:1})+' h'
 const dollars=n=>'$'+Math.round(n).toLocaleString('en-US')
 const percent=n=>(100*n).toFixed(1)+'%'
 const prompts={
  status:'What is happening with this machine?',
  symptoms:'What symptoms should we look for?',
  cause:'What could have caused this failure?',
  verify:'How can maintenance verify the cause?',
  safety:'Is it safe to restart?',
  quality:'How does this affect product quality?',
  downtime:'How long is the line down?',
  cost:'What is the financial impact?',
  history:'What maintenance has been done?',
  metrics:'What are our reliability KPIs?',
  policy:'What is our current maintenance policy?',
  prevention:'How can we prevent recurrence?',
  inspection:'How does condition monitoring work?',
  spares:'Do we have spare parts available?',
  restart:'What needs to happen before restarting?',
  readings:'What are the instrument readings?',
  timing:'When did the fault occur?',
  production:'What is the production impact?'
 }
 const follow={
  status:['symptoms','downtime','safety'],symptoms:['cause','verify','quality'],cause:['verify','prevention','history'],
  verify:['inspection','prevention','restart'],safety:['restart','quality','downtime'],quality:['production','restart','verify'],
  downtime:['cost','history','restart'],cost:['policy','prevention','metrics'],history:['cause','metrics','prevention'],
  metrics:['history','policy','cost'],policy:['inspection','prevention','cost'],prevention:['verify','policy','inspection'],
  inspection:['verify','policy','prevention'],spares:['downtime','restart','cost'],restart:['safety','quality','verify'],
  readings:['symptoms','verify','status'],timing:['history','downtime','cause'],production:['quality','cost','downtime']
 }
 const patterns=[
  ['safety',/\b(safe|safety|hazard|guard|lockout|loto|isolate|keep (?:running|operating)|injur(?:y|ies)|risk to (?:people|personnel))\b/i],
  ['restart',/\b(restart\w*|start again|resume|back online|back up|release|return to service|repair now|fix it|next step|immediate action|what should we do)\b/i],
  ['cost',/\b(cost|costs|expense|money|dollar|financial|margin|contribution|payback|budget|how much)\b/i],
  ['timing',/\b(when|what time)\b.*\b(fail|failed|failure|fault|stop|stopped|breakdown|break down|happen|happened|occur)\b/i],
  ['downtime',/\b(downtime|down time|how long|duration|repair time|lost hours|hours lost|time to repair)\b/i],
  ['metrics',/\b(mtbf|mttr|availability|reliability kpi|kpis?|metrics|breakdowns|failure rate|how many times|number of failures)\b/i],
  ['spares',/\b(spare|spares|inventory|parts|stock|replacement unit)\b/i],
  ['verify',/\b(verify|confirm|prove|validation|diagnos\w*|test the cause|investigat\w*|root cause analysis|evidence)\b/i],
  ['prevention',/\b(prevent\w*|recurr\w*|avoid|reduce failures|improve reliability|corrective action|permanent fix)\b/i],
  ['inspection',/\b(inspection|inspect|condition monitoring|condition check|predictive|monitoring|alarm threshold)\b/i],
  ['policy',/\b(policy|maintenance strategy|run to failure|replace at age|planned maintenance|replacement age|scheduled replacement)\b/i],
  ['history',/\b(history|maintenance log|work orders?|last repair|previous repairs?|past failures|maintenance been|what maintenance|records?|seen this before|what have you done|what did you do)\b/i],
  ['quality',/\b(quality|defect\w*|scrap|reject\w*|rework|specification|dimensions?|customer|containment)\b/i],
  ['production',/\b(production impact|throughput|output|units|tonnes|production volume|how many (?:pipes|products)|delivery)\b/i],
  ['readings',/\b(readings?|instrument\w*|gauge|panel|rpm|temperature reading|speed reading|pressure reading|sensor reading)\b/i],
  ['symptoms',/\b(symptom\w*|observ\w*|notice\w*|warning signs?|noise|vibration|leak\w*|what did you see|what did you hear)\b/i],
  ['cause',/\b(why|cause\w*|reason|failure mode|what failed|what broke|what went wrong)\b/i],
  ['status',/\b(status|condition|happening|happened|what is wrong|what's wrong|running|stopped|machine age|service hours|how old|how are you|how is (?:the|this))\b/i]
 ]
 function response(topic,s){
  const {asset:a,calendar:t,age,down,direct,hold,end,running,failures,planned,events,policy,interval,checked,year,readout}=s
  const state=end?'The simulated year is complete.':hold?'The line is stopped on a breakdown.':running?'The line is running.':'The line is paused, with no active breakdown.'
  const remaining=Math.max(0,year-t),repair=Math.min(remaining,a.repair),uptime=t-down
  const last=events.at(-1),done=events.filter(e=>e[2]==='Failure repair'&&e[3]===a.repair)
  const fullCost=a.fail+a.repair*a.loss
  const failureNote=hold&&!end?' This breakdown is open; its repair cost and downtime have not yet posted.':''
  switch(topic){
   case 'status':return state+' We are at calendar hour '+hours(t)+', and the '+a.name.toLowerCase()+' has '+hours(age)+' of service since its last replacement. '+(hold?'The active failure mode is '+a.mode.toLowerCase()+'.':'No active failure is recorded.')
   case 'symptoms':return (hold?'For this breakdown, the case indicates: ':'The warning signs associated with this failure mode are: ')+a.effect+' '+a.detect+' would provide condition evidence. The model does not record individual operator observations, so I cannot confirm specific readings or when a warning first appeared.'
   case 'cause':return (hold?'The current failure mode is '+a.mode.toLowerCase()+'. ':'The failure mode we are studying is '+a.mode.toLowerCase()+'. ')+a.cause+' is a possible cause in the case, not a verified root cause. We need '+a.detect.toLowerCase()+' and an investigation before drawing a conclusion.'
   case 'verify':return 'Ask maintenance to review '+a.detect.toLowerCase()+', compare against the applicable limits and maintenance records, and confirm the failure mode using approved diagnostic procedures. '+a.prevent+'. These are investigation leads, not completed tests. We do not have a verified diagnostic result in this simulation.'
   case 'safety':return hold?'No restart while the fault is unresolved. Keep the affected equipment in a safe state; qualified personnel must follow site isolation and verification procedures. Confirm repairs, guarding and clearance before an authorized restart. The lab models a fault, not a physical safety inspection.':'There is no active breakdown'+(end?' and the simulated year is complete':'')+'. That alone does not establish a safe machine. Follow the site pre-start checks, confirm guarding and work clearance, and escalate any abnormal condition.'
   case 'quality':return a.effect+' '+(hold?'Contain potentially affected material from the last verified good check and ask quality to assess disposition.':'Check product against the specification when abnormal trends are detected and after any maintenance intervention.')+' The model has no measured defect count or actual quality-release record.'
   case 'downtime':return 'Recorded downtime so far is '+hours(down)+'. '+(hold&&!end?'The open failure has a modeled '+hours(a.repair)+' repair duration'+(repair<a.repair?' (only '+hours(repair)+' remain in the simulated year)':'')+'. It posts when repair is selected.':'A corrective repair is modeled at '+hours(a.repair)+'; a planned replacement is '+hours(a.repair/4)+'.')+' Calendar time is '+hours(t)+'.'
   case 'cost':return 'Posted direct maintenance cost is '+dollars(direct)+'; lost contribution is '+dollars(down*a.loss)+'; total to date '+dollars(direct+down*a.loss)+'. '+(hold&&!end?'Repairing this breakdown now would post '+dollars(a.fail)+' direct cost plus '+dollars(repair*a.loss)+' lost contribution ('+dollars(a.fail+repair*a.loss)+' total within this year).':'A full corrective repair is modeled at '+dollars(fullCost)+' including lost contribution; planned replacement is '+dollars(a.pm+a.repair/4*a.loss)+'.')+failureNote
   case 'history':return 'We have '+events.length+' completed entries in the maintenance log, '+(failures-Number(hold))+' completed failure replacements and '+planned+' planned replacements.'+(last?' The latest entry is '+last[2].toLowerCase()+' at calendar '+hours(last[0])+', with '+hours(last[3])+' lost hours and '+dollars(last[4])+' direct cost.':' No maintenance has been recorded yet.')+failureNote+' Life data contains 48 fleet observations for this case.'
   case 'metrics':return 'We have '+failures+' breakdowns (including any open failure), '+hours(uptime)+' operating hours and '+hours(down)+' downtime. Availability is '+(t?percent(uptime/t):'not yet defined')+'; MTBF is '+(failures?hours(uptime/failures):'not yet defined')+'; MTTR is '+(done.length?hours(done.reduce((n,e)=>n+e[3],0)/done.length):'not yet defined; no full corrective repair completed')+'.'
   case 'policy':return 'Current policy: '+policy+'. '+(policy==='Run to failure'?'We intervene when the asset fails.':policy==='Replace at age'?'Planned change at '+hours(interval)+' of service.':'Condition check at '+hours(Math.max(interval,checked))+' of service; an alarm triggers a replacement while a clear result schedules another check.')+' Review the fleet life data and compare annual costs and availability using the same case seed.'
   case 'prevention':return 'For '+a.mode.toLowerCase()+', a possible preventive action is: '+a.prevent+'. Use '+a.detect.toLowerCase()+' to verify condition and effectiveness. Compare run-to-failure, planned replacement and condition checks; do not assume a preventive interval is optimal until you evaluate its cost and downtime.'
   case 'inspection':return 'The recommended condition evidence is '+a.detect.toLowerCase()+'. In the model, a check costs $180 and one hour of downtime; it detects 85% of failures within the next 35% of the chosen interval and has an 8% false-alarm rate. The check is not perfect. '+(policy==='Condition check at age'?'Next check is due at '+hours(Math.max(interval,checked))+'.':'Condition checks are not selected in the current policy.')
   case 'spares':return 'The simulation assumes a replacement can be carried out within '+hours(a.repair)+' for a failure or '+hours(a.repair/4)+' for a planned change. It does not track actual spare stock, purchasing or lead time. In practice I would ask stores to confirm the correct part and maintenance to confirm readiness before committing to the repair plan.'
   case 'restart':return end?'The simulated year is complete; replay the same case to compare strategies.':hold?'The fault is still open. Ask authorized maintenance to investigate and clear the fault, perform the required isolation and safety checks, verify product/process readiness, and obtain restart clearance. In this lab, select Repair & restart when you have made your decision; it models '+hours(repair)+' downtime and '+dollars(a.fail)+' direct cost.':'There is no open breakdown. Check equipment and product readiness before any authorized start. In the lab, use Run mill or Resume mill to continue; a conversation alone will not start the machine.'
   case 'readings':return state+' Current instrument display: '+readout+'. These are illustrative simulated screen samples, not logged diagnostic measurements. The reliability model tracks age, uptime, failure events, and maintenance rather than physical sensor trends.'
   case 'timing':return hold?'The current breakdown is at calendar '+hours(t)+' and '+hours(age)+' of service. No repair has been posted for the open fault.':last?'There is no open fault right now. The most recent maintenance entry was '+last[2].toLowerCase()+' at calendar '+hours(last[0])+' and age '+hours(last[1])+'.':'No breakdown has been recorded for the current case yet.'
   case 'production':return state+' Recorded lost production time is '+hours(down)+', at '+dollars(a.loss)+' per lost hour of contribution. '+(hold?'Production is stopped until the fault is addressed. ':'')+'We do not model tonnage, individual orders or output counts here, so I cannot give an exact number of pipes or delayed orders.'
   default:return 'I can answer from this case about machine status, symptoms, possible causes, checks, safety, quality, repair time, cost, history, reliability KPIs, maintenance policy and prevention. I do not have a record for that other question. Try a more specific question or choose one below.'
  }
 }
 function answer(text,s,lastTopic){
  const q=String(text).trim()
  const parts=q.split(/\?\s+|\s+and\s+(?=(?:what|why|how|when|can|is|are|should)\b)/i).filter(Boolean)
  if(parts.length>1){
   let prior=lastTopic
   const results=parts.slice(0,3).map(part=>{const r=answer(part,s,prior);prior=r.topic;return r})
   return {topic:prior,text:results.map(r=>r.text).join(' '),suggestions:[...new Set(results.flatMap(r=>r.suggestions))].slice(0,3)}
  }
  const greetings=/^(hi|hello|good (morning|afternoon)|thanks|thank you|okay|ok)[!?.\s]*$/i
  if(greetings.test(q))return {topic:lastTopic||'status',text:/thank|thanks/i.test(q)?'You’re welcome. What else would you like to know?':'Hello. I’m at the '+s.asset.name.toLowerCase()+'. What would you like to know?',suggestions:['status','symptoms','history']}
  const followup=/^(why|how|when|how so|what about that|can you (?:explain|elaborate)|tell me more|more details|what do you mean|how do you know)[?!.\s]*$/i
  let topic
  if(followup.test(q)&&lastTopic)topic=(follow[lastTopic]||['verify'])[0]
  else topic=Object.keys(prompts).find(k=>prompts[k].toLowerCase()===q.toLowerCase())||patterns.find(([,re])=>re.test(q))?.[0]
  return {topic:topic||lastTopic||null,text:response(topic,s),suggestions:topic?follow[topic]:['status','symptoms','history']}
 }
 const api={answer,response,prompts,topics:Object.keys(prompts)}
 if(typeof module==='object'&&module.exports)module.exports=api
 else root.RelInterview=api
})(typeof globalThis==='object'?globalThis:this)

if(typeof document!=='undefined'){
 ;(function(){
  'use strict'
  const by=id=>document.getElementById(id),dialog=by('relInterview'),log=by('riLog'),input=by('riQuestion')
  const names=['Alex','Jordan','Morgan','Sam','Avery','Cameron','Riley','Taylor']
  const first=['status','symptoms','cause','safety','downtime','quality','cost','history']
  let previousSim=null,lastTopic=null,voice=false
  const supportsSpeech='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window
  const voiceButton=by('riVoice')
  function localVoices(){return supportsSpeech?window.speechSynthesis.getVoices().filter(v=>v.localService&&/^en(?:-|$)/i.test(v.lang)):[]}
  function updateVoice(){
   voiceButton.disabled=!localVoices().length
   voiceButton.textContent=voiceButton.disabled?'Voice unavailable':voice?'Voice on':'Voice off'
   voiceButton.setAttribute('aria-pressed',String(voice))
   voiceButton.title=voiceButton.disabled?'No local English speech voice is available in this browser':'Hear the manager and operator speak'
  }
  if(supportsSpeech)window.speechSynthesis.addEventListener('voiceschanged',updateVoice)
  voiceButton.onclick=()=>{voice=!voice;updateVoice();if(!voice&&supportsSpeech)window.speechSynthesis.cancel()}
  updateVoice()
  function speak(question,answer){
   if(!voice||!supportsSpeech)return
   const voices=localVoices()
   if(!voices.length)return
   window.speechSynthesis.cancel()
   for(let i=0;i<2;i++){
    const u=new SpeechSynthesisUtterance(i?answer:question)
    u.voice=voices[i%voices.length];u.lang=u.voice.lang;u.rate=i?.94:.99;u.pitch=i?1.07:.94
    window.speechSynthesis.speak(u)
   }
  }
  function snapshot(){
   return {asset,calendar:sim.t,age:sim.age,down:sim.down,direct:sim.direct,hold:sim.hold,end:sim.t>=year,running:!!timer,failures:sim.fail+Number(sim.hold),planned:sim.pm,events:sim.events.slice(),policy:by('policy').selectedOptions[0].textContent,interval,checked:sim.checked,year,readout:by('mode').textContent}
  }
  function operator(){return names[idx('asset')]+' · Line operator'}
  function addMessage(name,text,kind,calendar){
   const item=document.createElement('article');item.className='ri-message '+kind
   const badge=document.createElement('span');badge.className='ri-avatar';badge.setAttribute('aria-hidden','true');badge.textContent=name.charAt(0)
   const bubble=document.createElement('div');bubble.className='ri-bubble'
   const info=document.createElement('div');info.className='ri-meta';info.textContent=name+' · '+f(calendar,1)+' h'
   const words=document.createElement('p');words.textContent=text
   bubble.append(info,words);item.append(badge,bubble);log.append(item);log.scrollTop=log.scrollHeight
  }
  function renderButtons(target,keys){
   target.replaceChildren()
   for(const k of keys){
    const btn=document.createElement('button');btn.type='button';btn.textContent=RelInterview.prompts[k];btn.dataset.topic=k
    btn.onclick=()=>ask(RelInterview.prompts[k]);target.append(btn)
   }
  }
  function ask(text){
   const q=String(text).trim();if(!q||!dialog.open)return
   const s=snapshot(),result=RelInterview.answer(q,s,lastTopic);lastTopic=result.topic
   addMessage(by('riRole').value,q,'ri-manager',s.calendar)
   addMessage(operator(),result.text,'ri-operator',s.calendar)
   renderButtons(by('riFollow'),result.suggestions)
   input.value=''
   speak(q,result.text)
   input.focus({preventScroll:true})
  }
  renderButtons(by('riTopics'),[...first,...RelInterview.topics.filter(k=>!first.includes(k))])
  by('riForm').addEventListener('submit',e=>{e.preventDefault();ask(input.value)})
  by('interviewOpen').onclick=()=>{
   if(timer){stopMill();sim.weather='Paused for the operator interview. Resume the mill when ready.';draw()}
   const s=snapshot()
   by('riAsset').textContent=asset.name+' · '+asset.mode
   by('riOperator').textContent=operator()
   by('riMachine').textContent=s.end?'Year complete':s.hold?'FAULT · Line stopped':'Mill paused for interview'
   by('riMachine').classList.toggle('ri-fault',s.hold&&!s.end)
   by('riTime').textContent='Year: '+f(s.calendar,1)+' h / 8,760 h · Component age: '+f(s.age,0)+' h'
   if(previousSim!==sim){previousSim=sim;lastTopic=null;log.replaceChildren();renderButtons(by('riFollow'),['status','symptoms','downtime'])}
   if(!log.children.length)addMessage(operator(),'Hi. I’m covering the '+asset.name.toLowerCase()+'. '+(s.hold?'We’re stopped on a fault.':'The mill is paused for our interview.')+' What would you like to know?', 'ri-operator',s.calendar)
   else addMessage(operator(),'We are now at calendar '+f(s.calendar,1)+' h. I can give you an updated report.', 'ri-operator',s.calendar)
   dialog.showModal();log.scrollTop=log.scrollHeight;input.focus({preventScroll:true});updateVoice()
  }
  by('riClose').onclick=()=>dialog.close()
  dialog.addEventListener('close',()=>{if(voice&&supportsSpeech)window.speechSynthesis.cancel();by('interviewOpen').focus({preventScroll:true})})
 })()
}
