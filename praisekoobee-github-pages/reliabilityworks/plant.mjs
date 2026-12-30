import * as T from './vendor/three.module.min.js'
import {health,open,tag,inspect} from './engine.mjs?v=rw7'
import {instrumentsFor} from './diagnostics.mjs?v=rw7'
import {models,liveModels,departments,weatherLabel,visualShift} from './facility-data.mjs?v=rw7'
import {projectYard,ringPositions,gateFor,routeLocation,inboundFork,dispatchFork,maintenanceFork} from './facility-logistics.mjs?v=rw7'
import {utilitySpecs} from './utilities.mjs?v=rw7'
import {productionOpen} from './enterprise.mjs?v=rw7'
import {shutdownLineHeld} from './risk-system.mjs?v=rw7'
import {assetVisual,scheduledVisual,warehouseVisual,audioVisual} from './facility-state.mjs?v=rw7'
import {locationDescriptions,actions,suggestedAction,readLocation,newPractice,advancePractice,practiceFinding,requestDraft,practicalSteps} from './facility-practical.mjs?v=rw7'

const NAMES=['Coil handler','Slitter','Straightener','Forming stand','HF welder','Sizing mill','Flying saw','Hydrotester','Bundler','Cooling pump']
const C={navy:0x23465a,steel:0x9facb4,teal:0x2f858b,shale:0x466170,orange:0xc97127,yellow:0xedc452,cream:0xcbd4d4,grey:0x7f939a,dark:0x23343d,glass:0x80bfcd,green:0x6fa57b,red:0xb33425}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const phase=(t,rate)=>((t*rate)%1+1)%1
const partFor=(a,i)=>a?.wear?.[i]??0
function activeAsset(a){return !a.master?.retired&&!a.master?.disposed}
const assetLine=a=>a.master?.line??1+Math.floor(a.i/10)
const assetType=a=>a.master?.type??a.i%10
const assetName=a=>a.master?.name??NAMES[assetType(a)]
const lineAssets=(s,a)=>s.assets.filter(q=>assetLine(q)===assetLine(a)&&activeAsset(q))
function linePositions(s,a){const line=assetLine(a);return Array.from({length:10},(_,j)=>assetType(a)===j?a:s.assets.find(q=>assetLine(q)===line&&assetType(q)===j&&activeAsset(q))||s.assets[(line-1)*10+j])}
function isDown(s,a){const o=open(s,a.i);return activeAsset(a)&&(a.stop||[3,4].includes(o?.state))}
const standbyCovered=(s,a)=>a.stop&&a.standbyInstalled&&a.standbyUntil>s.h
function utilityLineBlocked(s,line){
 const u=s.enterprise?.utilities;if(!u?.enabled)return false
 const available=i=>!u.systems[i]?.failed&&!u.systems[i]?.offline
 const backup=!available(0)&&u.backup?.automatic&&available(6)&&u.backup.hours>0&&utilitySpecs[6].lines.includes(line)
 return utilitySpecs.some((sp,i)=>i!==6&&sp.lines.includes(line)&&!available(i)&&!(i===0&&backup))
}
function condition(a){return !activeAsset(a)?'Retired / disposed':a.stop?'Failed':health(a)<20?'Severely degraded':health(a)<40?'Critical condition':health(a)<60?'Poor condition':health(a)<75?'Degrading':health(a)<90?'Good':'Excellent'}
const actualWeather=s=>s.enterprise?.events?.some(e=>e.title==='Severe weather'&&e.h<=s.h&&s.h-e.h<4)?'Severe weather / outage':weatherLabel(s.h)
function weatherCanRain(w){return ['Light rain','Light snow','Severe weather / outage'].includes(w)}
function colorFor(a){return a.stop?'#ff8780':health(a)<40?'#ffd481':'#a5e9cb'}
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
function el(tag,attrs={},content=''){let e=document.createElement(tag);Object.assign(e,attrs);e.innerHTML=content;return e}
export function factory(canvas,select){
 const root=canvas.closest('#plant'), style=el('link',{rel:'stylesheet',href:'facility.css?v=rw7'})
 document.head.append(style)
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Interactive 3D facility. Drag to rotate; use mouse wheel or zoom controls. Equipment and areas can also be selected with the controls.')
 let sceneMode='line',state,index=0,lastMode=0,lastTab='',currentDepartment=0,lastModel=-1,modelOverride=-1,component=0,exploded=false,yaw=.72,pitch=.60,distance=1
 let renderer,scene,cam,sun,hemi,lineScene,campus,modelScene,practiceTray,units=[],pickables=[],spinners=[],crew=[],hoist,forklift,stockTruck,stacks=[],weatherBits=[],buildingLights=[],campusLights=[],craneLoad,craneCable,craneHook,warehouseProps=[],failureSigns=[],oilDrops=[],facilitySoundState={},visualClock=0,activeVisual=null,alarms=[],leaks=[],wearPatches=[],labels=[],modelParts=[],rotors=[],campusTraffic=[],campusWalkers=[],yardGate,workTeams=[],dockTrucks=[],queueTrucks=[],stagedBundles=[],utilityLamps=[],yardData=null,yardClock=0,lastYardFrame=0,practical=null,practicalAsset=null,demonstrate=false,frame=0,prev=0,visible=true,raf,resize
 let audioCtx,audioBus,motorGain,alarmGain,truckGain,handlingGain,workGain,rainGain,sound=false,chosenInstrument='',locationKey='',probeError=0,modelClock=0,lineClock=0
 const panel=el('div',{className:'facility-controls'})
 const areas=['<option value="-1">Production line</option>','<option value="-2">Whole facility</option>','<option value="-3">Equipment assembly</option>']
 for(const group of [...new Set(departments.map(d=>d.group))])areas.push('<optgroup label="'+group+'">'+departments.map((d,i)=>d.group===group?'<option value="'+i+'">'+esc(d.name)+'</option>':'').join('')+'</optgroup>')
 panel.innerHTML='<label>Facility area<select id="facilityArea" aria-label="Facility area">'+areas.join('')+'</select></label><label>Production line<select id="facilityLine" aria-label="Production line">'+Array.from({length:10},(_,i)=>'<option value="'+i+'">Line '+String(i+1).padStart(2,'0')+'</option>').join('')+'</select></label><label id="facilityModelField" hidden>Equipment model<select id="facilityModel" aria-label="Equipment model"><option value="-1">Selected asset (live)</option>'+models.map((m,i)=>'<option value="'+i+'">'+m.name+'</option>').join('')+'</select></label><button type="button" id="facilityAssemble" aria-pressed="false" hidden>Explode assembly</button><button type="button" id="facilityMotion" aria-pressed="false" hidden>Show operation</button><button type="button" id="facilityLeft" title="Rotate left">↶ Rotate</button><button type="button" id="facilityZoomIn" title="Zoom in">＋</button><button type="button" id="facilityZoomOut" title="Zoom out">－</button><button type="button" id="facilityReset">Reset view</button><button type="button" id="facilitySound" aria-pressed="false">Sound off</button><button type="button" class="facility-expanded-button" id="facilityExpand" aria-expanded="false">Expand view ⛶</button>'
 root.querySelector('.tools').after(panel)
 const info=el('div',{className:'facility-caption'});info.setAttribute('role','status');info.setAttribute('aria-live','polite')
 info.innerHTML='<div><b id="facilityHeading"></b><span id="facilityText"></span> <span id="facilityWork"></span><span id="facilityUtility"></span></div><div><b id="facilityShift"></b><span id="facilityWeather"></span></div>'
 canvas.after(info)
 const operationalDesk=el('div',{className:'facility-condition',hidden:false});operationalDesk.innerHTML='<b id="facilityLineState"></b><span id="facilityCondition"></span><span id="facilityInventory"></span><span id="facilityAudioState" role="status">Sound off</span>';info.after(operationalDesk)
 const fallback=el('div',{className:'facility-fallback',hidden:true})
 canvas.after(fallback)
 const comp=el('div',{className:'facility-component',hidden:true})
 comp.innerHTML='<b id="facilityPartTitle"></b><div class="facility-parts" id="facilityPartButtons"></div><span id="facilityPartDetail"></span><div class="facility-read"><label>Instrument <select id="facilityInstrument" aria-label="Inspect with instrument"></select></label><label>Probe bias (%) <input id="facilityProbe" type="number" min="-20" max="20" step="0.5" value="0" aria-label="Simulated probe bias"></label><button type="button" id="facilityRead">Collect reading</button><span id="facilityReading" role="status"></span></div>'
 const yardDesk=el('div',{className:'facility-logistics',hidden:true})
 yardDesk.innerHTML='<div class="facility-logistics-title"><b>YARD / MATERIAL MOVEMENT</b><span>Read-only live campaign projection · animations are illustrative</span></div><div id="facilityLogistics" class="facility-logistics-grid"></div><div class="facility-logistics-links"><button type="button" id="facilityPurchasing">Open purchasing</button><button type="button" id="facilityDispatch">Open production</button><button type="button" id="facilityStores">Open stores</button><button type="button" id="facilityUtilityDesk" hidden>Open utilities</button></div>'
 operationalDesk.after(yardDesk);yardDesk.after(comp)
 const practicalDesk=el('div',{className:'facility-practical',hidden:true})
 practicalDesk.innerHTML='<div class="facility-practical-title"><b>Interactive maintenance practical</b><span>Virtual teaching model · no actual work authorization</span></div><div id="facilityPractical"></div>'
 comp.after(practicalDesk)
 const $=id=>document.getElementById(id)
 function resetCamera(){yaw=sceneMode==='campus'?.25:.70;pitch=sceneMode==='campus'?1.03:.60;distance=1}
 function navigateFacility(page){
  if(root.classList.contains('facility-expanded'))expand(false)
  const b=[...document.querySelectorAll('nav button')].find(n=>n.dataset.v===page)
  if(b)b.click()
 }
 $('facilityPurchasing').onclick=()=>navigateFacility('Purchasing')
 $('facilityDispatch').onclick=()=>navigateFacility('Production')
 $('facilityStores').onclick=()=>navigateFacility('Stores')
 $('facilityUtilityDesk').onclick=()=>{navigateFacility('Production');[...document.querySelectorAll('#page h3')].find(h=>h.textContent.includes('Utilities control room'))?.scrollIntoView({block:'start'})}
 function setArea(value){
  sceneMode=value===-1?'line':value===-2?'campus':value===-3?'model':'department'
  if(value>=0){currentDepartment=value;const d=departments[value];if(d.asset!==null&&state)select(linePositions(state,state.assets[index])[d.asset].i)}
  resetCamera();syncUI();render()
 }
 $('facilityArea').onchange=e=>setArea(+e.target.value)
 $('facilityLine').onchange=e=>{let line=+e.target.value+1,typ=assetType(state.assets[index]);let a=state.assets.find(a=>assetLine(a)===line&&assetType(a)===typ&&activeAsset(a))||state.assets[(line-1)*10+typ];if(a)select(a.i)}
 $('facilityModel').onchange=e=>{modelOverride=+e.target.value;component=0;demonstrate=false;exploded=false;modelClock=0;syncUI();render()}
 $('facilityAssemble').onclick=()=>{if(modelOverride<0&&practical?.removed&&!practical.assembled)return;exploded=!exploded;demonstrate=false;syncUI();render()};$('facilityMotion').onclick=()=>{if(exploded)return;demonstrate=!demonstrate;syncUI();render()}
 $('facilityLeft').onclick=()=>{yaw-=Math.PI/6;render()}
 $('facilityZoomIn').onclick=()=>{distance=clamp(distance*.8,.32,2.4);render()}
 $('facilityZoomOut').onclick=()=>{distance=clamp(distance*1.25,.32,2.4);render()}
 $('facilityReset').onclick=()=>{resetCamera();render()}
 function expand(yes){root.classList.toggle('facility-expanded',yes);$('facilityExpand').textContent=yes?'Return to lab':'Expand view ⛶';$('facilityExpand').setAttribute('aria-expanded',String(yes));$('facilityExpand').focus({preventScroll:true});render()}
 $('facilityExpand').onclick=()=>expand(!root.classList.contains('facility-expanded'))
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('facility-expanded')){e.preventDefault();expand(false)}})
 const instrumentChoices=['Vibration analyzer','Thermal camera','Oil analysis','Tachometer','Visual inspection','Flow meter','Pressure transmitter','Ultrasonic detector','Laser alignment','Reference gauge']
 function readInstrument(a,name){
  const data=inspect(state,a),items=instrumentsFor(state,a)
  if(name==='Vibration analyzer')return ['Velocity',data[2],'mm/s',4.5]
  if(name==='Thermal camera')return ['Temperature',data[1],'°C',80]
  if(name==='Oil analysis')return ['Oil contamination',data[3],'ppm',150]
  if(name==='Visual inspection')return ['Modeled component wear',partFor(a,component),'%',65]
  const key={'Pressure transmitter':'Pressure','Ultrasonic detector':'Ultrasound'}[name]||name
  const row=items.find(r=>r[0]===key)
  return row?[row[1],row[2],row[3],row[4]]:null
 }
 $('facilityInstrument').onchange=e=>chosenInstrument=e.target.value;$('facilityProbe').onchange=e=>{probeError=Number(e.target.value)}
 $('facilityRead').onclick=()=>{
  const a=state.assets[index],name=$('facilityInstrument').value
  if(modelOverride>=0||!activeAsset(a))return
  const bias=Number($('facilityProbe').value);if($('facilityProbe').value===''||!Number.isFinite(bias)||Math.abs(bias)>20){$('facilityReading').textContent='Enter a simulated calibration bias between -20% and +20%.';return}
  const raw=readInstrument(a,name);if(!raw){$('facilityReading').textContent='No simulated signal is available for this instrument.';return}
  const r=readLocation(a,state,component,name,raw,bias)
  if(!r){$('facilityReading').textContent='Enter a simulated calibration bias between -20% and +20%.';return}
  a.facilityChecks??=[];a.facilityChecks.push({h:state.h,location:component,instrument:name,...r});if(a.facilityChecks.length>100)a.facilityChecks.shift()
  select(index)
 }

 function persistPractical(a,p){
  a.facilityPracticals??=[];const i=a.facilityPracticals.findIndex(x=>x.id===p.id);if(i<0)a.facilityPracticals.push(p);else a.facilityPracticals[i]=p
  if(a.facilityPracticals.length>50)a.facilityPracticals.shift()
  select(index)
 }
 function showPractical(a,m){
  const isLive=modelOverride<0&&activeAsset(a)
  practicalDesk.hidden=sceneMode!=='model';const holder=$('facilityPractical')
  if(practicalAsset!==a){practicalAsset=a;practical=a.facilityPracticals?.at(-1)||null;demonstrate=false}
  if(!isLive){holder.innerHTML='<p>Reference assembly: use the model controls to explore parts. Select a live asset to perform and record a virtual maintenance practical.</p>';return}
  const p=practical,latest=p?practiceFinding(state,p):null
  if(!p||p.step>=6){
   holder.innerHTML=(p?'<div class="facility-practice-result"><b>'+esc(p.id)+'</b> · Virtual practice completed. '+(latest?('Linked WO '+latest.order+' · '+(latest.cancelled?'Rejected':latest.state===5?'Closed':(['Requested','Planned','Authorized','In progress','Verify'][latest.state]||'Open'))+(latest.verifiedHealth!=null?(' · Before '+Number(p.beforeHealth).toFixed(1)+'% → verified health '+Number(latest.verifiedHealth).toFixed(1)+'%'):'')):'Draft not yet recorded as a work order.')+'</div>':'')+'<button type="button" id="facilityPracticeStart">Start virtual practical for selected part</button>'
   $('facilityPracticeStart').onclick=()=>{practical=newPractice(state,a,component);exploded=false;demonstrate=false;persistPractical(a,practical)}
   return
  }
  const k=p.part,title=m.component[k],reading=a.facilityChecks?.filter(r=>r.location===k).at(-1)
  const intro='<div class="facility-practice-steps">'+practicalSteps.map((t,j)=>'<span class="'+(j===p.step?'current':j<p.step?'done':'')+'">'+(j+1)+'. '+esc(t)+'</span>').join('')+'</div><p><b>'+esc(title)+'</b> · Baseline wear '+Number(p.baselineWear[k]).toFixed(1)+'% · '+esc(locationDescriptions[k])+'</p>'
  let body='',action=null
  if(p.step===0){body='<p>Take a simulated reading at the selected part using a suitable instrument and review its reference and observed value.</p><button type="button" id="facilityPracticeGo">Use recorded reading</button>';action=()=>advancePractice(p,0,{reading})}
  if(p.step===1){body='<p>Evidence: '+esc(p.observed.instrument)+' · '+Number(p.observed.value).toFixed(2)+' '+esc(p.observed.unit)+'. Review this as a training signal, not a confirmed physical cause.</p><button type="button" id="facilityPracticeGo">Confirm evidence and selected part</button>';action=()=>advancePractice(p,1,{confirm:true})}
  if(p.step===2){body='<p>Virtual isolation only: this exercise is not a real permit or energy isolation. Use the model to reveal the part and compare its modeled condition.</p><button type="button" id="facilityPracticeGo">Virtually remove selected part</button>';action=()=>{exploded=true;demonstrate=false;return advancePractice(p,2,{confirm:true})}}
  if(p.step===3){body='<p>Choose a proposed maintenance activity. The teaching recommendation uses observed wear/status; diagnosis and approval still belong to the CMMS workflow.</p><label>Proposed activity<select id="facilityPracticeChoice">'+actions.map(([k,n])=>'<option value="'+k+'" '+(k===suggestedAction(a,p.part)?'selected':'')+'>'+n+'</option>').join('')+'</select></label><button type="button" id="facilityPracticeGo">Record proposed activity</button>';action=()=>advancePractice(p,3,{choice:$('facilityPracticeChoice').value})}
  if(p.step===4){body='<p>Restore the conceptual model and review acceptance criteria: appropriate testing, documented findings and qualified simulated authorization. Current asset health has not changed.</p><button type="button" id="facilityPracticeGo">Reassemble virtual model</button>';action=()=>{exploded=false;return advancePractice(p,4,{confirm:true})}}
  if(p.step===5){body='<p>Send the completed virtual exercise as a detailed CMMS draft. Review and submit it yourself; planning, clearance, execution and verification stay in the normal work-order process.</p><button type="button" id="facilityPracticeGo">Open detailed CMMS draft</button>';action=()=>{const err=advancePractice(p,5);if(err)return err;persistPractical(a,p);const draft=requestDraft(p,m.name,title);navigateFacility('Work orders');document.querySelector('#page [data-a="coreCancelEdit"]')?.click();const set=(id,value)=>{const t=$(id);if(t)t.value=value};set('rwRequestAsset',a.i);set('rwComponent',draft.part);set('rwServiceType',draft.serviceType);set('rwScope',draft.scope);set('rwDocumentRef',draft.documentRef);set('rwRequestedBy','Equipment lab practical');set('rwRemedyCode',({inspect:'Inspect / monitor',condition:'Inspect / monitor',lubricate:'Lubricate / clean',clean:'Lubricate / clean',align:'Align',minor:'Repair',overhaul:'Repair',replace:'Replace'})[draft.serviceType]||'Inspect / monitor');for(let j=0;j<3;j++){const box=$('rwTrade'+j);if(box)box.checked=j===draft.part%3}for(let j=0;j<5;j++)set('rwMaterial'+j,draft.serviceType==='replace'||draft.serviceType==='overhaul'?(j===draft.part?1:0):0);const scope=$('rwScope');if(scope){scope.scrollIntoView({block:'center'});scope.focus()}return null}}
  holder.innerHTML=intro+body+'<button type="button" id="facilityPracticePart">Focus practice component</button><button type="button" id="facilityPracticeReset">Start over</button><div id="facilityPracticeMsg" role="status"></div>'
  $('facilityPracticeGo').onclick=()=>{const old=p.step,err=action();if(err){$('facilityPracticeMsg').textContent=err;return}if(old===5)return;component=k;persistPractical(a,p)}
  $('facilityPracticePart').onclick=()=>{component=k;syncUI();render()}
  $('facilityPracticeReset').onclick=()=>{practical=newPractice(state,a,component);exploded=false;demonstrate=false;persistPractical(a,practical)}
 }
 function showYard(data){
  const group=(title,rows,fn)=>'<div class="facility-logistics-card"><b>'+esc(title)+' · '+rows.length+'</b><ul>'+(!rows.length?'<li>No matching campaign record</li>':rows.slice(0,3).map(x=>'<li>'+esc(fn(x))+'</li>').join('')+(rows.length>3?'<li>+'+(rows.length-3)+' more</li>':''))+'</ul></div>'
  $('facilityLogistics').innerHTML=group('Inbound due ≤24 h',data.inbound,x=>x.label+' · '+x.qty+' '+x.part+' · ETA H'+x.eta)+group('Receiving dock',data.quarantine,x=>x.label+' · '+x.qty+' '+x.part+' · inspection pending')+group('Receipts ≤24 h',data.receipts,x=>x.label+' · H'+x.at+' · '+x.accepted+' accepted')+group('Dispatch staged',data.dispatch,x=>'Order '+x.id+' · '+x.tonnes.toFixed(1)+' t ready (not shipped)')+group('Recorded dispatch ≤24 h',data.shipments,x=>'Order '+x.id+' · '+x.tonnes.toFixed(1)+' t · H'+x.at)+group('Maintenance transfers',data.work,x=>'WO '+x.id+' · '+x.qty+' unit(s) · '+x.status)
 }
 function audio(on){
  sound=on;$('facilitySound').setAttribute('aria-pressed',String(sound));$('facilitySound').textContent=sound?'Sound on':'Sound off'
  if(!on){if(audioCtx)audioCtx.suspend().catch(()=>{});$('facilityAudioState').textContent='Sound off';operationalDesk.dataset.audio='off';return}
  try{
   if(!audioCtx){
    const A=window.AudioContext||window.webkitAudioContext;if(!A)throw Error()
    audioCtx=new A();audioBus=audioCtx.createGain();audioBus.gain.value=.20;audioBus.connect(audioCtx.destination)
    const m=audioCtx.createOscillator();m.frequency.value=72;m.type='triangle';motorGain=audioCtx.createGain();motorGain.gain.value=0;m.connect(motorGain);motorGain.connect(audioBus);m.start()
    const a=audioCtx.createOscillator();a.frequency.value=820;a.type='sine';alarmGain=audioCtx.createGain();alarmGain.gain.value=0;a.connect(alarmGain);alarmGain.connect(audioBus);a.start()
    const tone=(f,type)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=f;o.type=type;g.gain.value=0;o.connect(g);g.connect(audioBus);o.start();return g}
    truckGain=tone(48,'triangle');handlingGain=tone(110,'sawtooth');workGain=tone(236,'triangle')
    const n=audioCtx.createBuffer(1,audioCtx.sampleRate*2,audioCtx.sampleRate),samples=n.getChannelData(0);let seed=49;for(let j=0;j<samples.length;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;samples[j]=(seed/4294967296-.5)*.5}const src=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter();src.buffer=n;src.loop=true;filter.type='lowpass';filter.frequency.value=1200;rainGain=audioCtx.createGain();rainGain.gain.value=0;src.connect(filter);filter.connect(rainGain);rainGain.connect(audioBus);src.start()
   }
   audioCtx.resume().then(()=>updateAudio()).catch(()=>audio(false))
  }catch{sound=false;$('facilitySound').textContent='Audio unavailable';$('facilitySound').setAttribute('aria-pressed','false')}
 }
 $('facilitySound').onclick=()=>audio(!sound)
 function operationalState(){
  const a=state.assets[index],line=assetLine(a),list=lineAssets(state,a),sched=scheduledVisual(state,line),running=$('play')?.textContent==='Running'
  const reason=!productionOpen(state)?'Calendar / production closed':shutdownLineHeld(state)?'Shutdown hold':utilityLineBlocked(state,line)?'Utility unavailable':list.some(u=>isDown(state,u)&&!standbyCovered(state,u))?'Breakdown / maintenance hold':!sched.allow?sched.reason:'Available for production'
  const blocked=reason!=='Available for production',current=assetVisual(a,open(state,a.i)),wh=warehouseVisual(state),weather=actualWeather(state)
  return {reason,blocked,current,wh,weather,running,failed:list.filter(u=>u.stop).length,work:list.filter(u=>[3,4].includes(open(state,u.i)?.state)).length}
 }
 function updateOperationalDesk(){
  const v=operationalState(),d=departments[currentDepartment],a=state.assets[index];activeVisual=v
  $('facilityLineState').textContent=sceneMode==='model'&&modelOverride>=0?'REFERENCE MODEL — NOT LIVE':sceneMode==='campus'?'CAMPUS • Selected line '+assetLine(a)+' · '+v.reason:'Line '+assetLine(a)+' · '+v.reason
  $('facilityCondition').textContent=sceneMode==='model'&&modelOverride>=0?'Illustrative assembly motion only':v.current.label+' · '+Math.round(v.current.wear)+'% modeled maximum wear'+(v.current.oilRisk>0?' · modeled seal-risk visual cue':'')+(v.current.vibration>0?' · modeled vibration cue':'')+(v.failed?' · '+v.failed+' failed asset(s) on selected line':'')+(v.work?' · '+v.work+' active service / verification':'')
  $('facilityInventory').hidden=sceneMode==='model'||sceneMode==='line'||sceneMode==='department'&&!['warehouse','stores','receiving','packaging','handling','tools'].includes(d.kind)
  $('facilityInventory').textContent='Warehouse · '+v.wh.stockTotal+' spare units · '+v.wh.finishedTotal.toFixed(1)+' t finished stock · display bands, not exact units per model prop'
  operationalDesk.dataset.status=v.current.label;operationalDesk.dataset.blocked=String(v.blocked);operationalDesk.dataset.wear=String(v.current.wear);operationalDesk.dataset.oilRisk=String(v.current.oilRisk);operationalDesk.dataset.vibration=String(v.current.vibration);operationalDesk.dataset.finished=String(v.wh.finishedTotal);operationalDesk.dataset.spare=String(v.wh.stockTotal);operationalDesk.dataset.weather=v.weather
  return v
 }
 function syncUI(){
  if(!state)return
  const a=state.assets[index],d=departments[currentDepartment],m=models[modelOverride<0?liveModels[assetType(a)]:modelOverride]
  $('facilityArea').value=sceneMode==='line'?'-1':sceneMode==='campus'?'-2':sceneMode==='department'?String(currentDepartment):'-3'
  $('facilityLine').value=String(assetLine(a)-1)
  const lab=sceneMode==='model';if(lab&&modelOverride<0){const practice=a.facilityPracticals?.at(-1);if(practice?.removed&&!practice.assembled){exploded=true;demonstrate=false}}yardData=projectYard(state);yardDesk.hidden=lab||sceneMode==='line';if(!yardDesk.hidden)showYard(yardData);$('facilityUtilityDesk').hidden=!(sceneMode==='department'&&d.group==='Utilities'&&state.enterprise?.utilities);$('facilityModelField').hidden=!lab;$('facilityAssemble').hidden=!lab;$('facilityMotion').hidden=!lab;$('facilityModel').value=String(modelOverride)
  $('facilityAssemble').setAttribute('aria-pressed',String(exploded));$('facilityAssemble').textContent=exploded?'Reassemble':'Explode assembly';$('facilityMotion').setAttribute('aria-pressed',String(demonstrate));$('facilityMotion').textContent=demonstrate?'Stop operation demo':'Show operation';$('facilityMotion').disabled=exploded||(!renderer)||m.shape==='exchanger';$('facilityAssemble').disabled=!!(modelOverride<0&&a.facilityPracticals?.at(-1)?.removed&&!a.facilityPracticals?.at(-1)?.assembled);$('facilityMotion').title=exploded?'Reassemble the model before showing operation':!renderer?'Operation animation requires WebGL':m.shape==='exchanger'?'Heat exchanger is static: the tubes show the flow path, not moving machinery':'Illustrative operating motion'
  comp.hidden=!lab
  $('facilityHeading').textContent=lab?(modelOverride<0?assetName(a)+' · '+m.name+' teaching assembly · '+tag(index):m.name+' · Reference assembly'):sceneMode==='campus'?'Northline · Facility map':sceneMode==='department'?d.name:'Line '+String(assetLine(a)).padStart(2,'0')+' · '+assetName(a)
  const healthText=condition(a)+' · '+Math.round(health(a))+'% health'+((isDown(state,a)||utilityLineBlocked(state,assetLine(a)))?' · unavailable':'')
  $('facilityText').textContent=lab?(modelOverride<0?healthText:'Illustrative model • no additional campaign asset'):sceneMode==='campus'?'33 departments · Choose a department in the list or select its bay on the map.':sceneMode==='department'?d.purpose+(d.asset!==null?' · '+healthText:' · Illustrative support facility'):healthText+' · Select equipment or use the line buttons.'
  const liveJobs=state.orders.filter(o=>[3,4].includes(o.state)&&(sceneMode==='campus'||(sceneMode==='department'&&d.asset!==null?o.i===a.i:sceneMode==='department'&&d.group!=='Manufacturing'?false:assetLine(state.assets[o.i])===assetLine(a))))
 $('facilityWork').textContent=liveJobs.length?' · '+liveJobs.length+' active work / verification record'+(liveJobs.length===1?'':'s'):''
  const utility=sceneMode==='department'&&d.group==='Utilities'?state.enterprise?.utilities?.systems?.[currentDepartment-12]:null
  $('facilityUtility').textContent=utility?' · '+Math.round(utility.health)+'% modeled utility health · '+(utility.failed?'Unavailable / failed':utility.offline?'Service offline':'Available'):sceneMode==='campus'&&state.enterprise?.utilities?.systems?' · '+state.enterprise.utilities.systems.filter(u=>u.failed||u.offline).length+' utility systems unavailable':''
 $('facilityShift').textContent=visualShift(state.h)+' · '+String((state.h+7)%24).padStart(2,'0')+':'+String(state.minute||0).padStart(2,'0')
  $('facilityWeather').textContent='Training weather: '+actualWeather(state)
  if(lab){
   $('facilityPartTitle').textContent='Interactive inspection locations · '+(modelOverride<0?'Live wear records':'Reference functions')
   $('facilityPartButtons').innerHTML=m.component.map((part,j)=>'<button type="button" data-part="'+j+'" aria-pressed="'+(component===j)+'">'+esc(part)+'</button>').join('')
   $('facilityPartButtons').querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{component=+b.dataset.part;syncUI();$('facilityPartButtons').querySelector('[data-part="'+component+'"]')?.focus({preventScroll:true});render()})
   $('facilityPartDetail').textContent=m.component[component]+': '+m.function[component]+'. '+locationDescriptions[component]+' Suggested instrument: '+m.instrument[component]+'.'+(modelOverride<0?' Current modeled health: '+Math.round(Math.max(0,100-partFor(a,component)))+'%. Open Diagnostic lab or Inspections to record actual campaign measurements.':' Reference inspection point, not a live measurement.')
   const locKey=index+':'+modelOverride+':'+component
   if(locationKey!==locKey){locationKey=locKey;chosenInstrument=instrumentChoices.includes(m.instrument[component])?m.instrument[component]:'Visual inspection'}
   $('facilityInstrument').innerHTML=instrumentChoices.map(n=>'<option '+(n===chosenInstrument?'selected':'')+'>'+n+'</option>').join('')
   $('facilityInstrument').disabled=modelOverride>=0||!activeAsset(a);$('facilityRead').disabled=modelOverride>=0||!activeAsset(a);$('facilityProbe').disabled=modelOverride>=0||!activeAsset(a);$('facilityProbe').value=probeError
   const last=a.facilityChecks?.filter(c=>c.location===component).at(-1)
   $('facilityReading').textContent=modelOverride>=0?'Reference model — select a live asset for readings.':!activeAsset(a)?'Retired asset — no operating measurement is available.':last?'Recorded H'+last.h+' · '+last.signal+': '+Number(last.value).toFixed(2)+' '+last.unit+(last.limit!=null?(last.value>last.limit?' · Above illustrative alert limit':' · Within illustrative alert limit'):'')+'. '+(last.reference!=null?'Training reference '+Number(last.reference).toFixed(2)+' '+last.unit+' · probe bias '+last.probeError+'%. ':'')+(last.model||'Asset-level training measurement.'):'Select a tool; Collect reading stores the current simulated asset reading.'
  }
  updateOperationalDesk();showPractical(a,m);if(!renderer)renderFallback()
 }
 function renderFallback(){
  const a=state.assets[index]
  let html='<div class="facility-map-title">Interactive plan · WebGL not available'+(sceneMode==='model'?(exploded?' · conceptual cutaway selected':' · assembled reference'):'')+'</div><div class="facility-fallback-grid">'
  if(sceneMode==='campus')html+=departments.map((d,i)=>'<button type="button" data-area="'+i+'">'+esc(d.name)+'<small>'+esc(d.group)+'</small></button>').join('')
  else if(sceneMode==='department'){
   const d=departments[currentDepartment];html+='<div><b>'+esc(d.name)+'</b><p style="color:#e5edf2">'+esc(d.purpose)+'</p></div><button type="button" data-area="-2">Return to campus</button>'
   if(d.asset!==null)html+='<button type="button" data-asset="'+(linePositions(state,a)[d.asset].i)+'">Open live equipment</button>'
  }else if(sceneMode==='model'){const mod=models[modelOverride<0?liveModels[assetType(a)]:modelOverride];html+=mod.component.map((p,i)=>'<button type="button" data-part="'+i+'" class="'+(i===component?'active':'')+'">'+esc(p)+'<small>'+(modelOverride<0?Math.round(100-partFor(a,i))+'%':'Reference')+'</small></button>').join('')}
  else html+=lineAssets(state,a).map(a=>'<button type="button" data-asset="'+a.i+'" class="'+(index===a.i?'active':'')+'">'+esc(assetName(a))+'<small style="color:'+colorFor(a)+'">'+Math.round(health(a))+'% · '+esc(assetVisual(a,open(state,a.i)).label)+'</small></button>').join('')
  fallback.innerHTML=html+'</div>';fallback.querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>setArea(+b.dataset.area));fallback.querySelectorAll('[data-asset]').forEach(b=>b.onclick=()=>select(+b.dataset.asset));fallback.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{component=+b.dataset.part;syncUI()})
 }
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=false}catch{canvas.hidden=true;fallback.hidden=false;fallback.style.display='block'}
 const mats=new Map(),geos={}
 function mat(c,met=.18){const key=c+'-'+met;if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:c,metalness:met,roughness:.58}));return mats.get(key)}
 function geometry(type){return geos[type]??=(type==='cyl'?new T.CylinderGeometry(.5,.5,1,20):type==='torus'?new T.TorusGeometry(.38,.11,9,28):type==='sphere'?new T.SphereGeometry(.5,12,10):new T.BoxGeometry())}
 function mesh(parent,c,x,y,z,w,h,d,type='cube',metalness=.18){
  const p=new T.Mesh(geometry(type),mat(c,metalness));p.position.set(x,y,z);p.scale.set(w,h,d);parent.add(p);return p
 }
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,c,x,y,z,w,h,d)
 const cyl=(p,c,x,y,z,w,h,d,axis='y')=>{let o=mesh(p,c,x,y,z,w,h,d,'cyl',.40);if(axis==='x')o.rotation.z=Math.PI/2;if(axis==='z')o.rotation.x=Math.PI/2;return o}
 const ring=(p,c,x,y,z,w,h,d)=>mesh(p,c,x,y,z,w,h,d,'torus',.45)
 function label(p,text,x,y,z,scale=3,bg='#18384c'){
  const cv=document.createElement('canvas');cv.width=512;cv.height=100;const g=cv.getContext('2d')
  g.fillStyle=bg;g.fillRect(0,0,512,100);g.strokeStyle='#b7ccd4';g.lineWidth=4;g.strokeRect(2,2,508,96);g.fillStyle='#fff';g.font='bold 31px Arial';g.textAlign='center';g.textBaseline='middle'
  const words=text.split(' ');let first=text,second=''
  if(text.length>24){let mid=Math.ceil(words.length/2);first=words.slice(0,mid).join(' ');second=words.slice(mid).join(' ')}
  g.fillText(first,256,second?32:50,490);if(second)g.fillText(second,256,70,490)
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:false,depthTest:true}));sprite.position.set(x,y,z);sprite.scale.set(scale,scale*100/512,1);p.add(sprite);return sprite
 }
 function person(p,x,y,z,vest=C.yellow){
  const g=new T.Group();g.position.set(x,y,z);p.add(g);const skin=0xa67e63
  box(g,C.dark,0,.52,0,.37,.24,.24);box(g,vest,0,.80,0,.43,.46,.30);box(g,C.cream,0,.76,.156,.39,.07,.02);box(g,C.cream,-.12,.84,.158,.045,.36,.018);box(g,C.cream,.12,.84,.158,.045,.36,.018)
  mesh(g,skin,0,1.13,0,.26,.31,.25,'sphere');mesh(g,C.yellow,0,1.27,0,.34,.20,.33,'sphere');box(g,C.yellow,0,1.24,.12,.37,.045,.21);box(g,C.glass,0,1.15,.124,.24,.06,.02)
  const legs=[],arms=[]
  for(let sign of [-1,1]){const leg=new T.Group();leg.position.set(sign*.12,.50,0);g.add(leg);box(leg,C.dark,0,-.16,0,.17,.30,.18);box(leg,C.dark,0,-.36,0,.15,.22,.17);box(leg,C.shale,0,-.47,.055,.19,.10,.29);legs.push(leg);const arm=new T.Group();arm.position.set(sign*.24,.96,0);g.add(arm);box(arm,C.navy,0,-.13,0,.12,.29,.13);box(arm,C.navy,0,-.31,0,.11,.16,.12);mesh(arm,skin,0,-.41,0,.13,.15,.13,'sphere');arms.push(arm)}
  g.userData.limbs={legs,arms};return g
 }
 function gait(p,t,walking){const limbs=p.userData.limbs;if(!limbs)return;const step=walking?Math.sin(t*5)*.40:0;limbs.legs.forEach((q,j)=>q.rotation.x=step*(j===0?1:-1));limbs.arms.forEach((q,j)=>q.rotation.x=-step*(j===0?1:-1))}
 function vehicle(p,c,x,z,industrial=true){
  const g=new T.Group();p.add(g);g.position.set(x,0,z)
  box(g,c,0,.55,0,1.35,.6,.72);box(g,C.glass,-.32,1.02,0,.63,.49,.63);box(g,C.dark,-.32,1.31,0,.7,.08,.66);for(let v of [-.48,.48])for(let side of [-.44,.44])cyl(g,C.dark,v,.23,side,.36,.16,.36,'z')
  if(industrial){box(g,C.dark,.55,1,0,.1,1.65,.58);box(g,C.steel,1,.28,.23,.91,.1,.11);box(g,C.steel,1,.28,-.23,.91,.1,.11);box(g,C.yellow,.75,.35,0,.42,.25,.50)}else box(g,C.cream,.38,1.03,0,.87,.8,.65)
  return g
 }
 // Yard props are scaled up relative to indoor forklift geometry so the plant
 // remains legible in an overview. Vehicles travel only on defined visual routes.
 function truck(p,c,x,z){
  const g=new T.Group();p.add(g);g.position.set(x,0,z)
  box(g,C.dark,0,.43,0,3.6,.3,1.2);box(g,c,-1.13,.96,0,1.26,.95,1.17);box(g,C.glass,-1.51,1.19,0,.10,.45,1.02);for(let v of [-1.45,.35,1.37])for(let side of [-.58,.58])cyl(g,C.dark,v,.32,side,.60,.27,.60,'z');box(g,C.cream,.55,1.11,0,2.30,1.25,1.25);box(g,C.steel,.55,1.77,0,2.35,.075,1.28);box(g,C.red,1.78,.58,-.4,.06,.16,.25);box(g,C.red,1.78,.58,.4,.06,.16,.25);return g
 }
 function car(p,c,x,z){
  const g=new T.Group();p.add(g);g.position.set(x,0,z);box(g,c,0,.4,0,1.9,.47,.90);box(g,c,-.18,.78,0,1.0,.34,.83);box(g,C.glass,.29,.80,0,.12,.28,.78);box(g,C.glass,-.67,.80,0,.12,.28,.78);for(let a of [-.63,.63])for(let side of [-.46,.46])cyl(g,C.dark,a,.22,side,.41,.19,.41,'z');return g
 }
 function marker(p,x,z,color=C.cream){box(p,color,x,.08,z,.19,.03,2.1)}
 function road(p,x,z,w,d,axis='x'){
  box(p,0x424d50,x,.038,z,w,.07,d)
  if(axis==='x')for(let k=-w/2+2;k<w/2-1;k+=4)box(p,C.cream,x+k,.084,z,1.8,.018,.08)
  else for(let k=-d/2+2;k<d/2-1;k+=4)box(p,C.cream,x,.084,z+k,.08,.018,1.8)
 }
 function fence(p,x,z,w,d){for(let xx of [-w/2,w/2]){box(p,C.shale,x+xx,.72,z,.075,1.15,d);for(let zz=-d/2;zz<=d/2;zz+=2)box(p,C.dark,x+xx,.73,z+zz,.10,1.44,.10)}for(let zz of [-d/2,d/2]){box(p,C.shale,x,.72,z+zz,w,1.15,.075);for(let xx=-w/2;xx<=w/2;xx+=2)box(p,C.dark,x+xx,.73,z+zz,.10,1.44,.10)}}
 function tree(p,x,z){cyl(p,0x80624b,x,.7,z,.24,1.4,.24);mesh(p,0x43866a,x,1.95,z,1.7,1.9,1.7,'sphere');mesh(p,0x6c9f76,x+.34,2.1,z-.22,1.18,1.4,1.18,'sphere')}
 function routePose(path,seconds){
  let period=path.reduce((x,q)=>x+q[2],0),t=((seconds%period)+period)%period
  for(let j=0;j<path.length;j++){
   const a=path[j],b=path[(j+1)%path.length];if(t<a[2]){
    const f=t/a[2],dx=b[0]-a[0],dz=b[1]-a[1],heading=Math.abs(dx)+Math.abs(dz)>.002?Math.atan2(-dz,dx):Math.atan2(-(a[1]-path[(j-1+path.length)%path.length][1]),a[0]-path[(j-1+path.length)%path.length][0])
    return {x:a[0]+dx*f,z:a[1]+dz*f,heading,segment:j,f}
   }t-=a[2]
  }return {x:path[0][0],z:path[0][1],heading:0,segment:0,f:0}
 }
 function pallet(p,x,z){box(p,C.orange,x,.12,z,1.3,.2,1.05);box(p,C.cream,x,.48,z,1.1,.53,.85);box(p,C.shale,x,.48,z,.10,.56,.89)}
 function pipeStack(p,x,z,count=5){for(let j=0;j<count;j++){let row=Math.floor(j/3),col=j%3;let o=cyl(p,C.steel,x,.35+row*.35,z+(col-1)*.39,.34,1.65,.34,'x');o.material=mat(C.steel,.6)}}
 function machine(p,x,i){
  let g=new T.Group(),startSpinners=spinners.length;p.add(g);g.position.x=x;box(g,C.navy,0,.16,0,2.65,.30,2.02);box(g,C.teal,0,.49,0,2.48,.37,1.86)
  const w=i===0?1.40:i===9?.70:.65
  if(i===0){for(let j of [-.68,.68])ring(g,C.steel,j,1.28,0,1.45,1.45,1.45).rotation.y=Math.PI/2;spinners.push(cyl(g,C.steel,0,1.28,0,1.42,1.45,1.42,'x'))}
  else if(i===9){cyl(g,C.teal,-.38,1.22,0,1.2,1.35,1.2,'x');cyl(g,C.steel,.55,1.24,0,.75,.57,.75,'x');cyl(g,C.teal,-.38,1.92,0,.57,.9,.57);spinners.push(cyl(g,C.orange,.52,1.24,.02,.45,.1,.45,'x'))}
  else{for(let d of [-.99,.99]){box(g,C.grey,d,1.25,0,.25,1.35,1.5);for(let y of [.89,1.73])box(g,C.dark,d,y,.84,.34,.27,.17)}for(let y of [1.04,1.76])spinners.push(cyl(g,y===1.04?C.dark:C.steel,0,y,0,w,1.84,w,'z'));if([1,4,6,7,8].includes(i)){box(g,i===4?C.yellow:C.teal,0,2.10,0,2.39,.56,1.66);box(g,C.glass,0,2.08,.86,1.32,.30,.06)}}
  box(g,C.dark,.91,1.24,1.13,.38,.72,.20);box(g,C.glass,.91,1.39,1.25,.27,.25,.04)
  box(g,C.dark,-.95,2.48,.65,.09,.45,.08)
  let lamp=cyl(g,C.green,-.95,2.76,.65,.23,.24,.23);lamp.material=new T.MeshStandardMaterial({color:C.green,emissive:C.green,emissiveIntensity:.72})
  alarms.push(lamp)
  let oil=mesh(g,0x302f29,-.5,.025,.90,.8,.025,.42,'sphere');oil.visible=false;leaks.push(oil);g.userData.unit=i;let patch=box(g,0xa96a3c,.31,.55,.95,.72,.26,.012);patch.material=new T.MeshStandardMaterial({color:0xa66b3b,transparent:true,opacity:0,depthWrite:false});wearPatches.push(patch)
  const failure=new T.Group();g.add(failure);failure.visible=false;box(failure,C.red,0,2.75,.76,2.02,.35,.16);label(failure,'FAILED · STOPPED',0,3.57,.75,2.65,'#9e3026');for(let x of [-.8,.8])box(failure,C.yellow,x,1.7,1.18,.12,1.9,.12);box(failure,C.yellow,0,.8,1.18,1.66,.11,.11);failureSigns.push(failure)
  const drop=mesh(g,0x433123,-.5,.50,.90,.07,.17,.07,'sphere');drop.visible=false;oilDrops.push(drop)
  for(let j=startSpinners;j<spinners.length;j++)spinners[j].userData.unit=i;label(g,NAMES[i],0,3.15,0,2.4);return g
 }
 function makeLine(){
  const g=new T.Group();scene.add(g)
  box(g,0x71868c,0,-.10,0,45,.18,18)
  for(let x=-20;x<=20;x+=4)box(g,0x4b626e,x,.005,0,.025,.012,16)
  for(let z of [-3,2.1,4.4,-6])box(g,C.yellow,0,.01,z,42,.014,.07)
  box(g,C.shale,0,3.9,-8.2,42,7.8,.22)
  for(let x=-19;x<=19;x+=3.5){box(g,C.dark,x,3.9,-8,.16,7.8,.30);box(g,C.glass,x+1.5,4.9,-7.92,2.8,1.65,.1);let a=box(g,0xd2e5e7,x+1.5,6.2,-7.85,2.6,.10,.1);a.material=new T.MeshStandardMaterial({color:0xd2e5e7,emissive:0xffdca0,emissiveIntensity:0});buildingLights.push(a)}
  box(g,C.yellow,0,5.1,-3.7,34,.28,.36);hoist=new T.Group();g.add(hoist);hoist.position.set(0,4.92,-3.7);box(hoist,C.dark,0,0,0,1.3,.45,.70);craneCable=box(hoist,C.dark,0,-1.2,0,.055,2.2,.055);craneHook=ring(hoist,C.yellow,0,-2.3,0,.37,.34,.34);craneLoad=new T.Group();hoist.add(craneLoad);craneLoad.position.set(0,-3.0,0);cyl(craneLoad,C.steel,0,0,0,1.15,.76,1.15,'z');ring(craneLoad,C.dark,0,0,.40,1.10,1.10,1.10);craneLoad.visible=false
  for(let i=0;i<10;i++){units.push(machine(g,(i-4.5)*3.2,i));if(i!==9)box(g,C.steel,(i-4.5)*3.2+1.6,1.33,0,.73,.11,.28)}
  for(let i=0;i<10;i++){let m=cyl(g,C.steel,-17+i*1.6,.65,-5.7,1.15,.78,1.15,'z');m.material=mat(C.steel,.6)}
  for(let i=0;i<4;i++)pipeStack(g,10+i*2,5.2,5)
  forklift=vehicle(g,C.yellow,-15,3.85,true);stockTruck=vehicle(g,C.teal,12,6.0,false);forklift.userData.bundle=cyl(forklift,C.steel,1.10,.50,0,.50,.76,.50,'z')
  for(let i=0;i<5;i++)crew.push(person(g,-13+i*6,0,2.8,i%2?C.yellow:C.orange))
  // Work crews appear only where a live work order is In progress or Verify.
  for(let i=0;i<10;i++){
   const team=new T.Group();g.add(team);team.position.set((i-4.5)*3.2,.01,1.82);team.visible=false;
   const tech=person(team,-.5,0,.12,C.orange);tech.rotation.y=Math.PI
   const checker=person(team,.63,0,.62,C.yellow);checker.rotation.y=Math.PI
   const tool=box(tech,C.steel,.23,.76,-.18,.08,.55,.07);tool.rotation.x=.7
   box(team,C.navy,.79,.36,.18,.65,.55,.50);box(team,C.red,.79,.66,.18,.70,.10,.51);for(let a of [-.21,.21])for(let b of [-.23,.23])cyl(team,C.dark,.79+a,.08,.18+b,.15,.09,.15,'z')
   for(let x of [-1.37,1.37]){cyl(team,C.orange,x,.17,1.1,.21,.32,.21);box(team,C.cream,x,.31,1.1,.17,.07,.17)}
   const doing=label(team,'WO ACTIVE · WORK IN PROGRESS',0,2.65,0,3.0,'#815126'),verify=label(team,'WO VERIFY · TEST PENDING',0,2.65,0,3.0,'#535f72')
   workTeams.push({team,tech,checker,tool,doing,verify})
  }
  for(let i=0;i<5;i++){let q=new T.Group();g.add(q);pipeStack(q,0,0,1);q.position.set(-15+i*5,1,0);stacks.push(q)}
  return g
 }
 function departmentDetails(p,d,scale=1){
  // Individual departments contain characteristic industrial equipment rather than identical boxes.
  const g=new T.Group();g.scale.setScalar(scale);p.add(g);g.userData.rackRows=[]
  box(g,C.grey,0,.06,0,8.6,.15,7.7)
  if(d.kind==='receiving'){for(let x of [-2.6,0,2.6]){for(let z of [-1.0,-2.9]){box(g,C.dark,x,.19,z,1.9,.30,1.3);cyl(g,C.steel,x,.91,z,1.38,1.0,1.38,'z');ring(g,C.dark,x,.91,z+.51,1.3,1.3,1.3)}}vehicle(g,C.yellow,-2,1.4,true);label(g,'COIL CRADLES',0,2.4,-2.6,3)}
  else if(d.kind==='handling'){for(let x of [-2.7,0,2.7]){box(g,C.shale,x,.4,-2,2.25,.65,1.4);for(let j=0;j<5;j++)cyl(g,C.steel,x-.9+j*.45,.81,-2,.30,1.4,.30,'z')}vehicle(g,C.yellow,-2,1.45,true);box(g,C.yellow,0,3.55,-1.2,7.7,.23,.3);box(g,C.dark,0,3.05,-1.2,.11,.8,.11);ring(g,C.yellow,0,2.6,-1.2,.38,.38,.38)}
  else if(d.kind==='contractor'){for(let x of [-2.8,0,2.8]){box(g,C.steel,x,.45,-2.4,1.75,.82,1.3);box(g,C.dark,x,.84,-2.4,1.82,.10,1.32)}box(g,C.navy,1.7,.68,1.2,2.2,1.25,1.1);vehicle(g,C.yellow,-2,1.6,true);label(g,'CONTRACTOR LAYDOWN',0,2.2,-2.1,3)}
  else if(['warehouse','stores','packaging','tools'].includes(d.kind)){
   for(let x of [-2.7,0,2.7]){for(let y of [.4,1.1,1.8]){box(g,C.shale,x,y,-2.4,2.1,.12,.72);if(d.kind==='receiving')cyl(g,C.steel,x,y+.3,-2.4,.57,.9,.57,'z');else if(d.kind==='warehouse'||d.kind==='packaging'){const row=new T.Group();row.position.y=y;g.add(row);pipeStack(row,x,-2.4,3);if(d.kind==='warehouse')g.userData.rackRows.push(row)}else {const carton=box(g,C.orange,x,y+.3,-2.4,.78,.53,.52);if(d.kind==='stores')g.userData.rackRows.push(carton)}}for(let a of [-1.05,1.05])box(g,C.yellow,x+a,1.2,-2.4,.09,2.2,.86)}
   if(d.kind==='tools'){for(let x of [-2,0,2]){box(g,C.navy,x,1.0,1.2,1.45,1.8,.2);for(let j=0;j<4;j++){box(g,C.steel,x-.5+j*.32,1.20,1.37,.12,.54,.10);cyl(g,C.orange,x-.5+j*.32,.90,1.37,.20,.15,.20)}}}
   else if(d.kind==='packaging'){pipeStack(g,0,1.2,6);for(let z of [.83,1.57])box(g,C.dark,0,.86,z,1.75,.08,.10);box(g,C.teal,-2.6,.55,1.5,1.5,.92,1.2);label(g,'BUNDLE / STRAP',0,2.2,1.1,3)}
   else{vehicle(g,C.yellow,-2,1.5,true);pallet(g,1.3,1.4);pallet(g,2.8,1.4)}
  }else if(['slitting','preparation','forming','welding','sizing','cutting','testing','finishing'].includes(d.kind)){
   for(let x of [-2.5,0,2.5]){box(g,C.teal,x,.38,0,2.22,.61,1.65);for(let y of [.9,1.45])cyl(g,C.steel,x,y,0,.48,1.65,.48,'z');if(d.kind==='welding')box(g,C.yellow,x,1.9,0,1.75,.38,1.35);if(d.kind==='testing'){cyl(g,C.navy,x,1.8,0,.70,.9,.70,'x');box(g,C.glass,x,1.8,.6,.7,.4,.04)}}
   box(g,C.steel,0,1.14,0,7.8,.06,.18);cyl(g,C.steel,-3.3,.72,-2.5,1.1,.75,1.1,'z');box(g,C.yellow,0,3.7,-1.8,7.9,.23,.30)
   if(d.kind==='slitting'){for(let z of [-.55,-.22,.13,.47])cyl(g,C.steel,-2.5,1.50,z,.71,.075,.71,'z');for(let z of [-.42,-.14,.14,.42])box(g,C.steel,2.5,.82,z,4.2,.035,.15)}
   if(d.kind==='preparation'){for(let x=-3.3;x<=3.3;x+=.60)cyl(g,C.steel,x,1.22,0,.25,1.92,.25,'z');box(g,C.navy,-3.1,1.9,.9,.65,.6,.3)}
   if(d.kind==='forming'){for(let x of [-2.5,0,2.5])for(let z of [-.72,.72])cyl(g,C.steel,x,1.25,z,.70,.95,.70);label(g,'ROLL FORMING',0,2.45,-1.6,3)}
   if(d.kind==='welding'){box(g,C.navy,-2.7,1.16,2.0,1.15,1.8,.85);box(g,C.glass,-2.7,1.55,2.45,.75,.38,.035);box(g,C.orange,0,1.45,.16,.20,.25,.19);label(g,'HF SEAM WELD',0,2.7,-1.6,3)}
   if(d.kind==='sizing'){for(let x of [-2.5,0,2.5])for(let z of [-.58,.58])cyl(g,C.steel,x,1.22,z,.54,.82,.54);box(g,C.navy,2.9,1.5,1.2,.58,.75,.35)}
   if(d.kind==='cutting'){box(g,C.yellow,0,2.05,0,1.45,.35,1.6);cyl(g,C.steel,0,1.55,.48,1.25,.08,1.25,'z');for(let x of [1.8,2.3,2.8,3.3])cyl(g,C.steel,x,1.04,0,.24,1.8,.24,'z')}
   if(d.kind==='testing'){cyl(g,C.steel,0,1.42,0,.45,6.8,.45,'x');for(let x of [-3.5,3.5]){box(g,C.navy,x,1.25,0,.65,1.35,1.15);cyl(g,C.orange,x,1.42,0,.69,.4,.69,'x')}}
   if(d.kind==='finishing'){for(let x of [-2.5,0,2.5]){box(g,C.dark,x,2.2,0,1.85,.25,1.55);box(g,C.glass,x,1.7,.83,1.25,.65,.05)}label(g,'SURFACE INSPECTION',0,2.85,-1.6,3)}

  }else if(['electrical','air','water','cooling','hydraulic','ventilation','generator','fire'].includes(d.kind)){
   if(d.kind==='electrical'){
    for(let x of [-2.5,0,2.5]){box(g,C.navy,x,1.15,-1.3,1.9,2.1,1.15);for(let j=0;j<5;j++)box(g,C.glass,x-.65+j*.31,1.5,-.68,.19,.28,.03);cyl(g,C.steel,x,2.6,-1.3,.12,.7,.12)}
   }else if(d.kind==='air'){for(let x of [-2.2,2.1]){cyl(g,C.teal,x,1.15,-1.7,1.25,2.1,1.25,'x');for(let z of [-.72,.72])box(g,C.dark,x,.36,-1.7+z,1.1,.6,.16);box(g,C.navy,x,1.52,-1.65,.73,.46,.55);cyl(g,C.steel,x,2.08,-1.65,.15,.75,.15)}box(g,C.steel,0,2.43,-1.65,5.5,.12,.12);label(g,'COMPRESSOR / RECEIVER',0,3.2,-1.6,3)}
   else if(d.kind==='cooling'){for(let x of [-2.2,2.1]){box(g,C.teal,x,1.42,-1.55,2.05,2.65,1.75);for(let y of [.65,.94,1.23,1.52,1.81,2.1])box(g,C.steel,x,y,-.63,1.83,.12,.07);cyl(g,C.grey,x,2.89,-1.55,1.7,.20,1.7);ring(g,C.dark,x,3.02,-1.55,1.5,1.5,1.5).rotation.x=Math.PI/2}box(g,C.steel,0,.6,.7,5.2,.2,.2);label(g,'HEAT REJECTION',0,3.51,-1.6,3)}
   else if(['water','fire'].includes(d.kind)){
    for(let x of [-2.2,2.1]){cyl(g,d.kind==='fire'?C.red:C.teal,x,1.4,-1.6,1.62,2.3,1.62);cyl(g,C.steel,x,2.62,-1.6,1.54,.15,1.54);cyl(g,C.steel,x,.9,.6,.19,2.1,.19,'z')}box(g,C.steel,0,1.0,1.2,5.0,.17,.17);box(g,C.teal,0,.5,-.6,1.6,.86,1.0);if(d.kind==='water'){box(g,C.shale,0,.56,2.0,3.25,1.0,1.4);box(g,C.glass,0,1.10,2.0,3.05,.06,1.2);for(let x of [-.95,0,.95])box(g,C.grey,x,1.22,2.0,.12,.4,1.25)}else{for(let x of [-1.1,1.1]){cyl(g,C.red,x,.72,2.0,.65,.90,.65,'x');box(g,C.red,x,.27,2.0,1.1,.3,.8)}box(g,C.red,0,1.4,2.0,3.5,.15,.15)}
   }else if(d.kind==='ventilation'){for(let x of [-2.2,2.2]){box(g,C.shale,x,1.2,-1.3,2.4,2.1,1.25);ring(g,C.steel,x,1.2,-.62,1.70,1.70,1.0);for(let j=0;j<4;j++){let blade=box(g,C.steel,x,1.2,-.63,.18,1.52,.08);blade.rotation.z=j*Math.PI/4}}box(g,C.steel,0,2.8,-1.3,5.8,.65,.60)}
   else{for(let x of [-2.1,2.1]){box(g,d.kind==='generator'?C.navy:C.teal,x,.9,-1.0,2.8,1.6,1.45);for(let k=0;k<7;k++)box(g,C.dark,x-1.15+k*.32,.94,-.23,.09,1.1,.08);cyl(g,C.steel,x,1.75,-1.25,.23,1.4,.23,'x');box(g,C.yellow,x,.2,-1.0,3.1,.2,1.8);if(d.kind==='generator'){cyl(g,C.dark,x+.85,2.15,-1.2,.19,1.02,.19);box(g,C.glass,x-.90,1.28,-.22,.55,.32,.08)}else{for(let z of [-1.3,-.6]){cyl(g,C.steel,x-.85,2.18,z,.12,.65,.12);box(g,C.orange,x-.85,2.54,z,.43,.13,.22)}box(g,C.grey,x+.75,2.0,-1.05,.58,.43,.58)}}}
  }else{
   for(let x of [-2.5,1.9]){box(g,C.steel,x,.65,-1.65,2.5,.13,1.05);for(let a of [-1,1])for(let b of [-2,-1.35])box(g,C.dark,x+a,.36,b,.13,.68,.13);box(g,C.navy,x,.99,-1.8,1.2,.53,.18);box(g,C.glass,x,1.01,-1.69,1.05,.40,.02);box(g,C.dark,x,.44,-.55,.63,.56,.59)}
   if(d.kind==='control')for(let x=-3;x<=3;x+=1.5){box(g,C.navy,x,1.8,-3.0,1.35,.9,.19);box(g,C.glass,x,1.8,-2.88,1.2,.75,.02)}
   if(d.kind==='lubrication')for(let x=-3;x<=3;x+=1.2)cyl(g,C.orange,x,.55,1.35,.66,1,.66)
   if(d.kind==='safety')box(g,C.red,2,1.15,1.1,.78,1.9,.75)
   if(d.kind==='training')for(let x of [-2,0,2])for(let z of [.8,2.1])box(g,C.teal,x,.55,z,.71,.64,.55)
   if(d.kind==='mechanical'){box(g,C.teal,0,.65,1.3,2.7,1.2,1.15);cyl(g,C.steel,0,1.35,1.3,.58,2.25,.58,'x');box(g,C.dark,-1.08,1.65,1.3,.35,.9,.75);label(g,'LATHE / BENCH',0,2.4,1.3,3)}
   if(d.kind==='electrical-workshop'){box(g,C.teal,0,.65,1.3,2.7,1.2,1.15);cyl(g,C.steel,0,1.35,1.3,.79,1.46,.79,'x');for(let x of [-1.0,1.0])box(g,C.navy,x,1.48,1.3,.39,.35,.48);label(g,'MOTOR TEST BENCH',0,2.35,1.3,3)}
   if(d.kind==='instrument'){box(g,C.teal,0,.65,1.3,2.7,1.2,1.15);for(let x of [-.8,0,.8]){cyl(g,C.steel,x,1.55,1.3,.16,.55,.16);cyl(g,C.cream,x,1.83,1.3,.38,.10,.38,'z')}label(g,'CALIBRATION BENCH',0,2.4,1.3,3)}
   if(d.kind==='buildings'){for(let x of [-2.7,2.7]){box(g,C.navy,x,1.55,1.65,1.7,3.0,.22);box(g,C.cream,x,2.78,1.8,1.65,.20,.11)}box(g,C.yellow,0,3.4,1.65,6.2,.2,.25)}
   if(d.kind==='planning'||d.kind==='reliability'){box(g,C.cream,0,2.0,-3.3,3.5,1.35,.15);for(let j=0;j<5;j++)box(g,d.kind==='planning'?C.teal:C.orange,-1.35+j*.68,1.6+j*.16,-3.19,.50,.18,.06);label(g,d.kind==='planning'?'WORK SCHEDULE':'RELIABILITY TRENDS',0,2.91,-3.25,3)}

  }
  person(g,-.65,0,2.5,C.yellow)
  return g
 }
 function campusPosition(i){
  if(i<12)return {x:-35+(i%6)*14,z:i<6?-27:-14}
  if(i<21){let k=i-12;return {x:-34+(k%3)*12,z:2+Math.floor(k/3)*13}}
  let k=i-21;return {x:9+(k%3)*12,z:2+Math.floor(k/3)*11}
 }
 function dockCanopy(bay,w=9,depth=2){
  box(bay,C.shale,0,2.05,4.7,w,.14,depth);for(let x of [-w/2+.25,w/2-.25])box(bay,C.dark,x,1.05,5.3,.14,2.1,.14)
  box(bay,C.yellow,0,.13,4.3,w,.08,.12)
 }
 function productionShell(bay,i,d){
  // Adjacent production halls share a continuous slab and overhead service beams.
  // Opaque rear/edge fabric, open centre as a deliberate cutaway.
  const storage=['receiving','warehouse','packaging','handling'].includes(d.kind),height=storage?5.3:4.4
  box(bay,storage?0xc0c5c5:0xaab9bd,0,height/2,-4.9,13.95,height,.2)
  for(let x of [-5.1,-1.7,1.7,5.1]){
   box(bay,C.shale,x,height-.57,-4.76,2.7,.65,.10)
   box(bay,C.glass,x,height-.58,-4.68,2.48,.43,.05)
  }
  box(bay,C.dark,0,height,-3.85,14,.22,2.13)
  for(let x of [-6.9,6.9]){for(let z of [-4.8,3.6])box(bay,C.shale,x,height/2,z,.24,height,.24);box(bay,C.shale,x,height,0,.22,.19,9.4)}
  box(bay,C.yellow,0,height-.9,-2.6,13.9,.20,.22)
  if(i%6===0)box(bay,0xb7c4c6,-6.93,height/2,-.6,.21,height,8.4)
  if(i%6===5)box(bay,0xb7c4c6,6.93,height/2,-.6,.21,height,8.4)
  // Vary roof line and service stacks by the hall's work.
  if(storage){box(bay,C.cream,0,.18,3.9,13.3,.29,2.6);dockCanopy(bay,10,2.7);for(let x of [-4.3,0,4.3]){box(bay,C.dark,x,.45,4.8,2.8,.50,.10);box(bay,C.yellow,x-1.45,.42,5.2,.10,.65,.10)}}
  if(d.kind==='welding'||d.kind==='finishing'){for(let x of [-4,2]){cyl(bay,C.steel,x,height+1,-4.15,.35,2.3,.35);cyl(bay,C.dark,x,height+2.1,-4.15,.56,.16,.56)}}
  if(d.kind==='testing')box(bay,C.red,6,1.3,-4.2,.7,2.5,.6)
 }
 function utilityShell(bay,d){
  const outside=['water','cooling','air','fire','electrical'].includes(d.kind)
  if(outside){
   fence(bay,0,0,10.4,9.1)
   for(let x of [-4.6,4.6])box(bay,C.yellow,x,.34,3.9,.2,.65,.20)
   // Raised shared pipe conduit on perimeter of process utility yards.
   cyl(bay,C.steel,0,2.55,-4.0,.22,10.0,.22,'x')
   for(let x of [-4,4])box(bay,C.shale,x,1.27,-4.0,.11,2.54,.12)
   if(d.kind==='cooling'){cyl(bay,C.steel,3.1,2.1,-.7,1.1,2.9,1.1);ring(bay,C.dark,3.1,3.57,-.7,1.0,.9,1.0).rotation.x=Math.PI/2}
  }else{
   box(bay,C.cream,0,1.8,-4.55,10.8,3.6,.17)
   box(bay,C.shale,0,3.65,-3.18,10.9,.16,2.85)
   for(let x of [-3.7,0,3.7])box(bay,C.glass,x,2.45,-4.44,2.1,.85,.06)
   box(bay,C.orange,-4,1.05,3.4,.5,2.05,.5)
   if(d.kind==='generator')cyl(bay,C.dark,3.8,4.2,-3.7,.25,1.45,.25)
  }
 }
 function maintenanceShell(bay,d){
  const warehouse=['stores','tools','contractor'].includes(d.kind)
  const shop=['mechanical','electrical-workshop','instrument','lubrication'].includes(d.kind)
  const office=!warehouse&&!shop,wall=office?0xd4d3cc:warehouse?0xb7c4c6:0xa2b2b7,H=warehouse?4.7:shop?3.9:2.8
  box(bay,wall,0,H/2,-4.45,10.8,H,.17);box(bay,wall,-5.3,H/2,-.9,.20,H,7.1)
  box(bay,office?0x526b70:0x5f7478,0,H,-3.52,10.9,.18,1.94)
  for(let x of [-3.4,0,3.4]){box(bay,C.glass,x,H*.67,-4.32,2.5,office?1.04:.54,.06);if(office)box(bay,C.shale,x,H*.40,-4.30,2.8,.08,.08)}
  if(warehouse){dockCanopy(bay,8,2.3);for(let x of [-2.4,2.4])box(bay,C.dark,x,.27,4.4,3.3,.44,.12);box(bay,C.steel,0,H-.5,-4.1,10,.15,.22)}
  else if(shop){for(let x of [-3.5,3.5]){box(bay,C.shale,x,1.2,4.0,.20,2.4,.16);box(bay,C.yellow,x,.28,3.7,.23,.55,.23)}box(bay,C.dark,0,2.40,4.0,7.3,.20,.18)}
  else {box(bay,C.glass,-3.5,1.1,3.42,1.2,2.1,.10);box(bay,C.cream,-2.0,.17,4.33,5.1,.24,1.3);tree(bay,4.0,3.7)}
 }
 function makeCampus(){
  const g=new T.Group();scene.add(g);box(g,0x617e6b,0,-.22,2,108,.36,105)
  // Perimeter truck ring, main north-south route and broad yard handling route.
  road(g,0,-40,94,5.6,'x');road(g,-47,3,5.8,91,'z');road(g,47,3,5.8,91,'z');road(g,0,46,94,5.8,'x');road(g,0,-6,88,4.7,'x');road(g,-1.0,20,5.0,51,'z')
  // Continuous manufacturing slabs and covered connections between production halls.
  for(let z of [-27,-14]){box(g,0x8a9492,0,.02,z,84,.16,10.2);box(g,C.shale,0,4.56,z-4.3,84,.22,1.0)}
  box(g,C.steel,0,.02,-20.5,82,.11,1.9);box(g,C.yellow,0,.12,-20.5,82,.06,.07)
  for(let x of [-35,-21,-7,7,21,35]){box(g,C.dark,x,4.0,-20.5,.25,8.0,.22);box(g,C.yellow,x,5.0,-20.5,3.5,.2,2.7);box(g,C.steel,x,4.8,-20.5,.14,.14,11.4)}
  // Distinct cutaway manufacturing, utility yards and workshops/offices.
  departments.forEach((d,i)=>{
   let {x,z}=campusPosition(i),bay=new T.Group();bay.position.set(x,0,z);g.add(bay);bay.userData.department=i
   if(i<12){const room=departmentDetails(bay,d,1.05);if(d.kind==='warehouse')warehouseProps.push({kind:d.kind,rows:room.userData.rackRows});productionShell(bay,i,d)}
   else if(i<21){box(bay,0xa2abaa,0,.02,0,10.4,.12,9.75);departmentDetails(bay,d,.9);utilityShell(bay,d);let pole=box(bay,C.dark,4.1,1.2,3.7,.12,2.35,.12);let lamp=cyl(bay,C.green,4.1,2.50,3.7,.42,.33,.42);lamp.material=new T.MeshStandardMaterial({color:C.green,emissive:C.green,emissiveIntensity:.4});let tech=person(bay,3.2,0,3.15,C.orange);tech.visible=false;utilityLamps.push({i:i-12,lamp,tech})}
   else{box(bay,0xa5b0ad,0,.02,0,10.4,.12,9.5);const room=departmentDetails(bay,d,.9);if(d.kind==='stores')warehouseProps.push({kind:d.kind,rows:room.userData.rackRows});maintenanceShell(bay,d)}
   label(bay,d.name,0,i<12?6.50:i<21?4.55:5.35,0,i<12?6.7:5.6,d.group==='Manufacturing'?'#245c60':d.group==='Utilities'?'#3f505b':'#58613e');pickables.push(bay)
  })
  // Utility interconnects and separated pedestrian walkways.
  for(let z of [8.5,21.5,34.5]){
   road(g,-23,z,37,2.8,'x')
   box(g,C.yellow,-23,.087,z+1.37,36,.02,.10)
   box(g,C.steel,-23,3.35,z-1.60,35.4,.15,.17)
   for(let x of [-40,-28,-16,-5])box(g,C.shale,x,1.63,z-1.6,.10,3.3,.12)
  }
  for(let z of [7.8,18.4,29.5,40.1]){
   road(g,22,z,34,2.3,'x');box(g,C.cream,22,.09,z-1.03,33,.02,.11)
  }
  for(let z of [-6,8.5,21.5,34.5,40.1])for(let x=-3;x<=1.1;x+=.55)box(g,C.cream,x,.11,z,.29,.02,1.38)
  // Goods receiving and dispatch aprons; bundles, coils and staging lanes.
  box(g,0x8c9797,-34,.049,-34.7,17,.12,5.6);box(g,0x8c9797,43.5,.049,-13.5,4.8,.12,11.9);box(g,0x8c9797,4.25,.049,18,3.25,.12,22)
  for(let i=0;i<5;i++){let x=-39+i*2.2;cyl(g,C.steel,x,.78,-31.6,1.2,1.03,1.2,'z');ring(g,C.dark,x,.78,-31.0,1.1,1.1,1.1)}
  for(let i=0;i<4;i++){let b=new T.Group();g.add(b);pipeStack(b,29+i*2.2,-10.0,6);stagedBundles.push(b)}
  for(let x=-40;x<-27;x+=2.6)box(g,C.yellow,x,.12,-34.3,2.1,.03,.08)
  for(let z=-19;z<-8;z+=2.5)box(g,C.yellow,45.7,.12,z,.08,.03,1.9)
  label(g,'COIL RECEIVING · BAY A',-35,4.1,-34,9);label(g,'DISPATCH · BAY B',39,4.1,-8.4,9)
  // Marked staff and visitor parking, sidewalks, trees, administration sign.
  box(g,C.dark,20,.045,42.7,27,.09,4.4);for(let x=7;x<=34;x+=2.35)marker(g,x,42.7)
  for(let i=0;i<9;i++){let a=car(g,[C.cream,C.navy,C.teal,C.red,C.steel][i%5],8.2+i*2.35,42.6);a.rotation.y=Math.PI*.5}
  box(g,C.cream,20,.115,44.8,27,.07,.18)
  for(let i=0;i<8;i++)tree(g,5+i*4.25,39.6)
  label(g,'STAFF / VISITOR PARKING',20,2.5,43.8,9)
  // Guard booth, controllable traffic barrier, perimeter fencing, site marquee.
  box(g,C.cream,-35,1.12,45,2.7,2.12,2.2);box(g,C.glass,-35,1.65,46.12,2.3,.62,.08);box(g,C.shale,-35,2.3,45,3.0,.22,2.5)
  box(g,C.navy,-51.3,1.65,46.0,.43,3.3,.4);yardGate=new T.Group();yardGate.position.set(-51.3,1.82,46.0);g.add(yardGate);for(let i=0;i<12;i++)box(yardGate,i%2?C.red:C.cream,.28+i*.53,0,0,.53,.17,.15)
  for(let x=-41;x<40;x+=4)box(g,C.shale,x,.60,49.0,.11,1.2,.11);box(g,C.shale,0,.80,49.0,81,.07,.07)
  box(g,C.teal,-24,1.75,48.1,13.7,2.9,.32);label(g,'NORTHLINE STEEL & TUBE',-24,3.8,48.5,14)
  for(let x of [-39,-15,15,38]){box(g,C.dark,x,2.6,45.9,.14,5.2,.14);box(g,C.dark,x+.6,5.08,45.9,1.2,.12,.15);const l=box(g,C.cream,x+1.15,4.98,45.9,.60,.13,.40);l.material=new T.MeshStandardMaterial({color:0xf6ecd0,emissive:0xffd98d,emissiveIntensity:0});campusLights.push(l)}
  label(g,'SECURITY / TRUCK ENTRY',-37,3.0,45.5,7)
  // Lower-speed freight queue and loading aprons are off the one-way ring.
  // A visible truck is a projection of a current order/receipt/dispatch record.
  box(g,0x7c8e8d,-51,.05,27,3.0,.10,21)
  for(let z=18;z<=38;z+=5)box(g,C.yellow,-51,.12,z,2.6,.025,.09)
  label(g,'SCHEDULED INBOUND',-51,3.2,28,7)
  for(let j=0;j<3;j++){let q=truck(g,C.shale,-51,35-j*5.5);q.rotation.y=Math.PI*.5;q.visible=false;queueTrucks.push(q)}
  for(let j=0;j<2;j++){let q=truck(g,C.orange,-36+j*6.2,-36.0);q.visible=false;dockTrucks.push(q)}
  campusTraffic.push({g:truck(g,C.teal,-47,31),mode:'inbound'},{g:truck(g,C.orange,30,-40),mode:'outbound'})
  for(const [mode,path,offset] of [['receiving',inboundFork,0],['dispatch',dispatchFork,6],['maintenance',maintenanceFork,9]]){const first=path.segments[0].a;const f=vehicle(g,C.yellow,first[0],first[1],true);f.scale.setScalar(.92);let bundle=cyl(f,C.steel,1.1,.68,0,.55,.65,.55,'z');campusTraffic.push({g:f,path,offset,bundle,mode})}
  label(g,'MAINTENANCE TRANSFER',4.3,3.0,18,6)
  for(let i=0;i<4;i++){const walker=person(g,0,0,4+i*8,C.yellow);campusWalkers.push(walker)}
  return g
 }
 function makeDepartment(i){
  const g=new T.Group();scene.add(g);box(g,0x829598,0,-.16,0,15,.2,14);box(g,C.shale,0,2.2,-6.6,15,4.4,.2);for(let x=-6;x<=6;x+=3)box(g,C.glass,x,2.7,-6.42,2.5,1.4,.08)
  for(let x=-6;x<=6;x+=3)box(g,C.dark,x,2.25,-6.36,.16,4.5,.2)
  const room=departmentDetails(g,departments[i],1.47);g.userData.rackRows=room.userData.rackRows;g.userData.kind=departments[i].kind;label(g,departments[i].name,0,6.05,-4.7,7);detailUtility=null
  if(i>=12&&i<21){box(g,C.dark,5.5,1.2,3.5,.16,2.4,.16);const lamp=cyl(g,C.green,5.5,2.45,3.5,.52,.35,.52);lamp.material=new T.MeshStandardMaterial({color:C.green,emissive:C.green,emissiveIntensity:.65});const technician=person(g,4.0,0,2.3,C.orange);technician.visible=false;const banner=label(g,'SIMULATED UTILITY WORK',4,2.5,2.3,3.9,'#815126');banner.visible=false;detailUtility={i:i-12,lamp,technician,banner}}
  if(i>=21&&i<=23){const worker=person(g,3.4,0,2.4,C.orange);worker.visible=false;const sign=label(g,'ACTIVE CRAFT WORK RECORD',3.4,2.55,2.4,3.7,'#815126');sign.visible=false;g.userData.workshop={worker,sign,trade:i-21}}
  return g
 }
 function detailedModel(modelIndex){
  const m=models[modelIndex],g=new T.Group();scene.add(g);const base=new T.Group();g.add(base);rotors=[];const shell=o=>{o.userData.shell=true;return o};const rotor=(p,x,y,z,axis='x')=>{let q=new T.Group();q.position.set(x,y,z);p.add(q);rotors.push({q,axis});return q}
  box(base,0x536b76,0,-.27,0,9.6,.42,6.2);box(base,C.shale,0,-.02,0,8.7,.15,5.4)
  modelParts=[];practiceTray=new T.Group();practiceTray.position.set(0,0,3.35);g.add(practiceTray);box(practiceTray,C.shale,0,.18,0,4.0,.23,1.75);box(practiceTray,C.yellow,0,.33,0,3.75,.08,1.48);label(practiceTray,'VIRTUAL INSPECTION TRAY',0,1.02,0,3.9);practiceTray.visible=false
  for(let j=0;j<5;j++){const node=new T.Group();g.add(node);node.userData.part=j;modelParts.push({node,base:new T.Vector3()})}
  let [bearing,drive,sensor,seal,coupling]=modelParts.map(q=>q.node)
  const shape=m.shape
  if(shape==='motor'||shape==='compressor'||shape==='pump'||shape==='fan'){
   if(shape==='pump'||shape==='fan'){shell(cyl(drive,C.teal,0,1.42,0,shape==='fan'?2.85:2.5,shape==='fan'?.60:1.1,shape==='fan'?2.85:2.5,'x'));ring(drive,C.steel,-.62,1.42,0,2.20,2.20,.75).rotation.y=Math.PI/2;let core=rotor(drive,0,1.42,0);cyl(core,C.steel,0,0,0,1.63,.17,1.63,'x');for(let j=0;j<7;j++){let v=box(core,C.orange,-.12,Math.cos(j*2*Math.PI/7)*.54,Math.sin(j*2*Math.PI/7)*.54,.15,.66,.18);v.rotation.x=j*2*Math.PI/7}cyl(drive,C.teal,.1,2.9,0,.78,1.1,.78);cyl(drive,C.teal,-.66,1.42,1.45,.8,1.3,.8,'z');if(shape==='fan'){shell(box(drive,C.shale,.15,2.61,-.62,1.15,1.24,1.25));for(let j=0;j<5;j++)shell(box(drive,C.steel,-.85,1.42,-.80+j*.4,.075,1.85,.06))}}
   else if(shape==='compressor'){shell(box(drive,C.teal,0,1.35,0,3.05,2.4,2.5));for(let z of [-.48,.48]){let q=rotor(drive,0,1.35,z);cyl(q,C.steel,0,0,0,.64,2.65,.64,'x');for(let j=0;j<14;j++){let b=box(q,C.orange,-1.2+j*.18,.27*Math.cos(j*.65),.27*Math.sin(j*.65),.17,.38,.15);b.rotation.x=j*.65}}cyl(drive,C.steel,-.90,2.83,-.55,.43,.64,.43);box(drive,C.dark,1.12,2.62,.60,.72,.3,.47)}
   else{shell(cyl(drive,C.teal,0,1.35,0,2.2,2.25,2.2,'x'));for(let j=0;j<9;j++){let x=-.93+j*.23;shell(box(drive,C.steel,x,2.33,0,.09,.24,1.85));shell(box(drive,C.steel,x,1.35,-1.05,.09,1.68,.21))}box(drive,C.dark,0,2.6,0,.85,.38,.85);let q=rotor(drive,0,1.35,0);cyl(q,C.steel,0,0,0,.85,2.5,.85,'x');for(let j=0;j<8;j++)box(q,C.orange,0,.44*Math.cos(j*Math.PI/4),.44*Math.sin(j*Math.PI/4),1.6,.055,.055)}
  }else if(shape==='gearbox'||shape==='power'||shape==='transformer'||shape==='cnc'){
   shell(box(drive,C.teal,0,1.1,0,3.25,2.05,2.45))
   if(shape==='transformer'){for(let x of [-.95,0,.95]){cyl(drive,C.orange,x,1.06,0,.71,1.86,.71);for(let y=.25;y<1.95;y+=.14)cyl(drive,C.steel,x,y,0,.81,.055,.81);cyl(drive,C.orange,x,2.68,0,.51,1.15,.51);for(let y=2.2;y<3.2;y+=.2)cyl(drive,C.steel,x,y,0,.80,.08,.8)}for(let i=0;i<8;i++)box(drive,C.steel,-1.42+i*.4,1.1,1.3,.12,1.8,.35);let q=rotor(drive,-1.15,.9,1.65,'z');for(let j=0;j<4;j++){let b=box(q,C.dark,0,0,0,.10,.72,.09);b.rotation.z=j*Math.PI/4}}
   else if(shape==='gearbox'){for(let x of [-.72,.72]){let q=rotor(drive,x,1.2,.1,'z');cyl(q,C.steel,0,0,0,1.22,.17,1.22,'z');for(let j=0;j<12;j++){let t=j*Math.PI/6;let k=box(q,C.orange,.60*Math.sin(t),.60*Math.cos(t),.1,.16,.24,.16);k.rotation.z=-t}}}
   else if(shape==='cnc'){box(drive,C.glass,0,1.55,1.27,1.8,.8,.07);cyl(drive,C.steel,0,2.43,.1,.8,1,.8);box(drive,C.dark,1.42,1.4,1.4,.65,.7,.18);let q=rotor(drive,0,1.03,.12,'y');cyl(q,C.steel,0,0,0,.31,.95,.31);box(q,C.orange,0,-.44,0,.52,.10,.12);box(drive,C.steel,0,.35,.1,1.8,.16,1.6)}
   else {let q=rotor(drive,-.62,2.46,0);cyl(q,C.steel,0,0,0,.72,1.43,.72,'x');box(q,C.orange,0,.38,0,1.2,.08,.08);cyl(drive,C.navy,.53,2.5,0,.58,.9,.58,'x');for(let z of [-.64,.64]){cyl(drive,C.steel,.90,2.88,z,.15,.8,.15);box(drive,C.steel,.55,3.28,z,.82,.12,.12)}}
  }else if(shape==='cylinder'||shape==='pneumatic'){
   shell(cyl(drive,C.teal,0,1.25,0,1.25,2.7,1.25,'x'));let rod=rotor(drive,0,1.25,0,'slide');cyl(rod,C.steel,.9,0,0,.48,2.15,.48,'x');cyl(rod,C.orange,-.65,0,0,1.05,.21,1.05,'x');ring(rod,C.dark,-.76,0,0,1.02,1.02,1.02).rotation.y=Math.PI/2;for(let x of [-1.2,1.2])cyl(drive,C.dark,x,1.25,0,1.52,.15,1.52,'x');cyl(drive,C.steel,-.6,2.01,0,.31,.35,.31);cyl(drive,C.steel,.6,2.01,0,.31,.35,.31)
  }else if(shape==='stand'||shape==='conveyor'||shape==='exchanger'){
   if(shape==='exchanger'){shell(cyl(drive,C.teal,0,1.4,0,1.9,3.4,1.9,'x'));for(let y of [.95,1.4,1.85])for(let z of [-.45,0,.45])cyl(drive,C.steel,0,y,z,.14,3.6,.14,'x');for(let x of [-1.65,1.65])cyl(drive,C.steel,x,1.4,0,2.15,.2,2.15,'x');for(let x of [-1,1])cyl(drive,C.steel,x,2.5,0,.55,.72,.55)}
   else{for(let x of [-1.5,1.5]){box(drive,C.teal,x,1.32,0,.38,2.5,2.2);cyl(drive,C.steel,x,.98,0,.75,2.12,.75,'z')}if(shape==='stand'){for(let y of [1.08,2.12]){let q=rotor(drive,0,y,0);cyl(q,C.steel,0,0,0,.87,2.9,.87,'x');box(q,C.orange,0,.43,0,2.7,.06,.07)}box(drive,C.dark,0,2.73,0,3.2,.37,2.5)}else{box(drive,C.dark,0,1.45,0,3.1,.17,1.9);for(let x of [-1.35,1.35]){let q=rotor(drive,x,1.46,0,'z');cyl(q,C.steel,0,0,0,.36,2.0,.36,'z');box(q,C.orange,0,.19,0,.09,.06,1.95)}for(let x=-1.2;x<=1.2;x+=.4)box(drive,C.shale,x,1.55,0,.08,.055,1.85)}}
  }else if(shape==='robot'){
   cyl(drive,C.teal,0,.48,0,1.6,.95,1.6);const arm=rotor(drive,0,0,0,'swing');cyl(arm,C.orange,0,1.28,0,.95,.9,.95);let a=box(arm,C.orange,.55,2.05,0,.56,1.77,.55);a.rotation.z=-.65;cyl(arm,C.dark,1.08,2.78,0,.75,.62,.75,'z');let b=box(arm,C.orange,1.88,2.71,0,1.68,.46,.49);b.rotation.z=-.15;cyl(arm,C.steel,2.74,2.61,0,.53,.72,.53)
  }
  // Peripheral pieces are distinct conceptual components, not interchangeable generic props.
  const linear=['cylinder','pneumatic'].includes(shape),staticThermal=shape==='exchanger',staticElectrical=shape==='transformer'
  bearing.position.set(-1.70,0,0)
  if(staticThermal){box(bearing,C.steel,0,.55,0,1.28,.25,1.75);box(bearing,C.dark,0,.79,0,1.0,.32,1.4);for(let x of [-.45,.45])cyl(bearing,C.steel,x,.95,.45,.13,.22,.13)}
  else if(linear){ring(bearing,C.steel,0,1.25,0,1.1,1.1,1.1).rotation.y=Math.PI/2;cyl(bearing,C.grey,.04,1.25,0,.72,.28,.72,'x')}
  else{cyl(bearing,C.steel,0,1.34,0,1.2,.39,1.2,'x');ring(bearing,C.dark,-.25,1.34,0,1.15,1.15,1.15).rotation.y=Math.PI/2;for(let j=0;j<8;j++){const u=j*Math.PI/4;mesh(bearing,C.steel,-.28,1.34+.41*Math.sin(u),.41*Math.cos(u),.14,.14,.14,'sphere',.5)}}
  coupling.position.set(1.92,0,0)
  if(linear){for(let z of [-.36,.36]){box(coupling,C.steel,0,1.25,z,.55,.75,.19);ring(coupling,C.steel,.24,1.45,z,.56,.56,.56)}cyl(coupling,C.orange,.24,1.45,0,.32,.95,.32,'z')}
  else if(staticElectrical){cyl(coupling,C.orange,0,1.48,0,.31,1.22,.31);for(let y of [1.05,1.30,1.55,1.80])cyl(coupling,C.steel,0,y,0,.58,.07,.58);box(coupling,C.steel,0,2.13,0,.44,.13,.29)}
  else if(staticThermal){cyl(coupling,C.steel,0,1.34,0,.60,.85,.60,'x');for(let x of [-.42,.42])cyl(coupling,C.dark,x,1.34,0,.98,.14,.98,'x')}
  else if(shape==='robot'||shape==='cnc'){cyl(coupling,C.steel,0,1.35,0,.74,.52,.74);cyl(coupling,C.dark,0,1.01,0,.38,.24,.38);for(let x of [-.2,.2])box(coupling,C.orange,x,.77,0,.13,.42,.30)}
  else{cyl(coupling,C.orange,0,1.34,0,.68,.86,.68,'x');for(let j of [-.37,.37])cyl(coupling,C.steel,j,1.34,0,.92,.11,.92,'x')}
  sensor.position.set(.75,0,-1.32);box(sensor,C.dark,0,1.84,0,.34,.43,.31);box(sensor,C.glass,0,1.84,.17,.25,.23,.03);cyl(sensor,C.steel,0,1.43,0,.15,.48,.15)
  seal.position.set(-.51,0,1.44)
  if(staticElectrical||shape==='motor'||shape==='fan'){for(let x of [-.48,.48])box(seal,C.orange,x,1.3,0,.10,.94,.11);for(let y of [.83,1.77])box(seal,C.orange,0,y,0,1.05,.10,.11)}
  else ring(seal,C.orange,0,1.30,0,.95,.95,.95)
  // A yellow locator marks the selected physical point; the text control always
  // duplicates the selection for keyboard and non-WebGL participants.
  for(let j=0;j<5;j++){const part=modelParts[j];const marker=mesh(part.node,C.yellow,0,j===1?2.98:1.94,.43,.15,.15,.15,'sphere');marker.userData.locator=true;marker.visible=false}
  modelParts.forEach((part,j)=>{part.base.copy(part.node.position);part.label=label(part.node,m.component[j],0,j===1?3.25:2.22,0,2.2,'#385263')})
  lastModel=modelIndex;g.userData.modelIndex=modelIndex
  return g
 }
 if(renderer){
  scene=new T.Scene();cam=new T.PerspectiveCamera(37,1,.05,240)
  scene.background=new T.Color(0x91a9b3);hemi=new T.HemisphereLight(0xf5f5ec,0x8b9ea6,2.2);scene.add(hemi)
  sun=new T.DirectionalLight(0xfff0d0,2.8);sun.position.set(-18,32,15);scene.add(sun)
  lineScene=makeLine();campus=makeCampus();campus.visible=false
  // Weather particles only outside. They are deterministic visual representations,
  // not new environmental failure inputs in the engineering model.
  const coords=new Float32Array(300*3);for(let j=0;j<300;j++){coords[j*3]=((j*53)%730)/10-36;coords[j*3+1]=((j*27)%230)/10;coords[j*3+2]=((j*71)%660)/10-33}
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(coords,3));const particles=new T.Points(geom,new T.PointsMaterial({color:0xe1f4fd,size:.08,transparent:true,opacity:.62}));scene.add(particles);particles.visible=false;weatherBits.push(particles)
  resize=new ResizeObserver(()=>render());resize.observe(canvas)
 }
 let detailScene,detailIndex=-1,detailUtility=null
 function removeTransient(group){
  if(!group)return;scene.remove(group)
  group.traverse(o=>{
   if(o.isSprite){o.material.map?.dispose();o.material.dispose()}
   if(o.isMesh){o.userData.highlight?.dispose();o.userData.cutaway?.dispose();if(o.material&&!Array.from(mats.values()).includes(o.material)&&o.material!==o.userData.highlight&&o.material!==o.userData.cutaway)o.material.dispose()}
  })
 }
 function render(t=0){
  if(!renderer||!state||root.hidden||!canvas.clientWidth||!canvas.clientHeight)return
  const w=canvas.clientWidth,h=canvas.clientHeight,a=state.assets[index],d=departments[currentDepartment],running=document.getElementById('play')?.textContent==='Running',stopped=(activeVisual=operationalState()).blocked,day=visualShift(state.h)==='Day shift',weather=actualWeather(state)
  if(renderer.domElement.width!==Math.round(w*renderer.getPixelRatio())||renderer.domElement.height!==Math.round(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
  canvas.dataset.scene=sceneMode;canvas.dataset.selectedArea=String(currentDepartment);canvas.dataset.selectedModel=String(modelOverride<0?liveModels[assetType(a)]:modelOverride);canvas.dataset.selectedPart=String(component);canvas.dataset.productionMoving=String(running&&!stopped);canvas.dataset.weather=weather;canvas.dataset.shift=day?'day':'night';canvas.dataset.lightIntensity=String(day?2.45:.6);let target=new T.Vector3(),dist=37;const positions=linePositions(state,a)
  lineScene.visible=sceneMode==='line';campus.visible=sceneMode==='campus'
  if(detailScene)detailScene.visible=false;if(modelScene)modelScene.visible=false
  if(sceneMode==='department'){
   if(detailIndex!==currentDepartment||!detailScene){if(detailScene)removeTransient(detailScene);detailScene=makeDepartment(currentDepartment);detailIndex=currentDepartment}
   detailScene.visible=true;target.set(0,.85,0);dist=22
   updateRacks([{kind:d.kind,rows:detailScene.userData.rackRows||[]}],activeVisual.wh)
   const craft=detailScene.userData.workshop
   if(craft){const has=state.orders.some(o=>[3,4].includes(o.state)&&state.staff[o.tech]?.trade===craft.trade);craft.worker.visible=craft.sign.visible=has;if(has)craft.worker.rotation.x=running?.13*Math.sin(frame*3):0;canvas.dataset.workshopActive=String(has)}
   canvas.dataset.warehouseVisible=String((detailScene.userData.rackRows||[]).filter(o=>o.visible).length)
   if(detailUtility){const u=state.enterprise?.utilities?.systems?.[detailUtility.i],c=!u?C.grey:u.failed||u.offline?C.red:u.health<75?C.yellow:C.green;detailUtility.lamp.material.color.set(c);detailUtility.lamp.material.emissive.set(c);const job=state.enterprise?.utilities?.jobs?.find(j=>j.i===detailUtility.i&&['In progress','Awaiting verification'].includes(j.status));detailUtility.technician.visible=!!job;detailUtility.banner.visible=!!job}
  }else if(sceneMode==='model'){
   const k=modelOverride<0?liveModels[assetType(a)]:modelOverride
   if(lastModel!==k||!modelScene){if(modelScene)removeTransient(modelScene);modelScene=detailedModel(k)}
   modelScene.visible=true;target.set(0,1.6,0);dist=14
   const removePart=modelOverride<0&&practical?.asset===index&&practical.removed&&!practical.assembled?practical.part:-1;if(practiceTray)practiceTray.visible=removePart>=0;if(removePart>=0){target.z=.9;dist=14.4}if(exploded)dist=Math.max(dist,15);canvas.dataset.exploded=String(exploded);canvas.dataset.operationMotion=String(demonstrate&&!exploded);canvas.dataset.rotorCount=String(rotors.length);canvas.dataset.removedPart=String(removePart)
   modelParts.forEach((q,j)=>{q.label.material.color.set(j===component?0xffe3a1:0xffffff);q.label.scale.set(j===component?2.65:2.2,(j===component?2.65:2.2)*100/512,1);q.node.position.copy(q.base).add(new T.Vector3(exploded?(j===0?-1.6:j===4?1.7:0):0,exploded?(j===2?1.15:0):0,exploded?(j===3?1.5:0):0));if(j===removePart){q.node.position.set(0,0,3.6);q.node.position.y=-.45}q.node.traverse(o=>{if(o.isMesh){o.userData.original??=o.material;let chosen=j===component;if(o.userData.locator)o.visible=chosen;const translucent=o.userData.shell&&exploded;if(translucent){o.userData.cutaway??=o.userData.original.clone();o.userData.cutaway.transparent=true;o.userData.cutaway.opacity=.22;o.userData.cutaway.depthWrite=false;o.material=o.userData.cutaway;return}if(chosen){o.userData.highlight??=o.userData.original.clone();o.userData.highlight.emissive.set(0xe4a524);o.userData.highlight.emissiveIntensity=.24;o.material=o.userData.highlight}else o.material=o.userData.original}})});rotors.forEach(({q,axis},j)=>{if(axis==='swing'){q.rotation.y=demonstrate&&!exploded?Math.sin(modelClock)*.65:0}else if(axis==='slide'){q.position.x=demonstrate&&!exploded?Math.sin(modelClock*1.6)*.6:0}else q.rotation[axis]=demonstrate&&!exploded?modelClock*(j%2?-1.7:1.7):0})
  }else if(sceneMode==='campus'){target.set(0,0,4);dist=146;sun.intensity=day?2.45:1.0;campusMotion(running);updateRacks(warehouseProps,activeVisual.wh)}
  else{let x=units[assetType(a)].position.x;target.set(lastMode===1?0:x*.35,1.05,0);dist=lastMode===1?52:36;units.forEach((unit,j)=>{const u=positions[j],v=assetVisual(u,open(state,u.i));wearPatches[j].material.opacity=v.wearTint;const c=v.retired?C.grey:v.verify?0x88c9f6:v.working?C.yellow:v.failed?C.red:v.wear>=75?C.orange:C.green;alarms[j].material.color.set(c);alarms[j].material.emissive.set(c);alarms[j].material.emissiveIntensity=v.failed?(.6+.4*(Math.sin(frame*7)+1)):.60;failureSigns[j].visible=v.failed&&!v.working&&!v.verify;leaks[j].visible=v.oilRisk>0;leaks[j].scale.set(.45+v.oilRisk*.7,.025,.22+v.oilRisk*.45);oilDrops[j].visible=v.oilRisk>0&&!v.retired;oilDrops[j].position.y=.12+.5*(1-phase(lineClock+j*.16,1));unit.position.y=running&&!stopped?Math.sin(lineClock*18+j)*v.vibration*.065:0});canvas.dataset.failedAssets=String(positions.filter(u=>u.stop).length);canvas.dataset.deterioratedAssets=String(positions.filter(u=>assetVisual(u,open(state,u.i)).wear>=75).length);canvas.dataset.leakCues=String(leaks.filter(u=>u.visible).length);canvas.dataset.vibrationCues=String(positions.filter(u=>assetVisual(u,open(state,u.i)).vibration>0).length);canvas.dataset.failureSigns=String(failureSigns.filter(u=>u.visible).length);if(running&&!stopped){spinners.forEach((wheel,j)=>{if(!isDown(state,positions[wheel.userData.unit]))wheel.rotation.y=lineClock*(1.8+j%2)});stacks.forEach((q,j)=>{q.position.x=-15.3+phase(lineClock+j*2.5,.075)*30.6})}bodyMotion(running,stopped,a)}
  const outdoors=sceneMode==='campus'
  scene.background.set(outdoors?(day?(weather==='Overcast'?0x8795a1:0xb6d1da):0x1c3349):day?0x9cafb3:0x394753)
  hemi.intensity=outdoors?(day?2.3:1.15):day?2.2:1.8;sun.intensity=outdoors?(day?2.45:.6):day?2.8:1.25
  for(const q of [...buildingLights,...campusLights])q.material.emissiveIntensity=day?.05:1.0;canvas.dataset.nightLights=String(!day);canvas.dataset.weatherParticles=String(outdoors&&weatherCanRain(weather));for(let q of weatherBits){q.visible=outdoors&&weatherCanRain(weather);if(q.visible){q.material.color.set(weather==='Light snow'?0xffffff:0xaecce9);q.material.size=weather==='Light snow'?.13:.07;q.position.y=-phase(frame,weather==='Light snow'?.16:.65)*9}}
  const radius=dist*distance*Math.max(1,.92/cam.aspect)
  cam.position.set(target.x+Math.sin(yaw)*Math.cos(pitch)*radius,target.y+Math.sin(pitch)*radius,target.z+Math.cos(yaw)*Math.cos(pitch)*radius);cam.lookAt(target);renderer.render(scene,cam)
  updateAudio(running,stopped)
 }
 function updateRacks(records,wh){
  for(const r of records){const count=r.kind==='warehouse'?wh.finishedSlots:r.kind==='stores'?Math.min(9,Math.ceil(wh.stockTotal/10)):r.rows.length;r.rows.forEach((o,j)=>o.visible=j<count)}
 }
 function campusMotion(running){
  const dt=clamp(frame-lastYardFrame,0,.12);lastYardFrame=frame
  if(running)yardClock+=dt
  const data=yardData||projectYard(state),ring=ringPositions(data,yardClock)
  for(const v of campusTraffic){
   if(!v.path){const p=ring.find(x=>x.kind===v.mode);v.g.visible=!!p;if(p){v.g.position.set(p.x,.04,p.z);v.g.rotation.y=p.heading+Math.PI}continue}
   const count=v.mode==='receiving'?data.quarantine.length+data.receipts.length:v.mode==='dispatch'?data.dispatch.length+data.shipments.length:data.work.length
   v.g.visible=count>0
   if(count){const p=routeLocation(v.path,yardClock*1.6+v.offset);v.g.position.set(p.x,.09,p.z);v.g.rotation.y=p.heading;v.bundle.visible=p.segment>=1&&p.segment<3}
  }
  queueTrucks.forEach((g,j)=>g.visible=j<data.inbound.length);dockTrucks.forEach((g,j)=>g.visible=j<data.quarantine.length)
  const dispatchTonnage=data.dispatch.reduce((n,x)=>n+x.tonnes,0)
  stagedBundles.forEach((g,j)=>g.visible=dispatchTonnage>j*25)
  const gateOpen=gateFor(ring)
  if(yardGate){const desired=gateOpen?1.48:0;yardGate.rotation.z=running?yardGate.rotation.z+(desired-yardGate.rotation.z)*.24:desired}
  canvas.dataset.yardGate=gateOpen?'open':'closed';canvas.dataset.movingTrucks=String(ring.length);canvas.dataset.inboundQueue=String(data.inbound.length);canvas.dataset.receivingQueue=String(data.quarantine.length);canvas.dataset.maintenanceTransfers=String(data.work.length)
  for(const v of utilityLamps){const u=state.enterprise?.utilities?.systems?.[v.i],available=u&&!u.failed&&!u.offline,c=u?(available?(u.health<75?C.yellow:C.green):C.red):C.grey
   v.lamp.material.color.set(c);v.lamp.material.emissive.set(c);v.tech.visible=!!state.enterprise?.utilities?.jobs?.some(j=>j.i===v.i&&['In progress','Awaiting verification'].includes(j.status))
  }
  campusWalkers.forEach((p,j)=>{p.position.set(1.8,.10,-2+phase(yardClock+j*11,.025)*42);p.rotation.y=0;gait(p,yardClock+j,running)})
 }
 function bodyMotion(running,stopped,a){
  if(!hoist)return
  const yd=yardData||projectYard(state)
  forklift.visible=yd.work.some(o=>o.line===assetLine(a))||running&&!stopped;forklift.userData.bundle.visible=forklift.visible&&running&&phase(lineClock,.045)<.5
  stockTruck.visible=yd.receipts.length>0||yd.shipments.length>0||yd.dispatch.length>0
  if(running&&!stopped){hoist.position.x=11*Math.sin(lineClock*.28);craneLoad.position.y=-2.7-.35*Math.sin(lineClock*.56);craneHook.position.y=craneLoad.position.y+.60;craneCable.position.y=craneHook.position.y/2;craneCable.scale.y=Math.abs(craneHook.position.y)}craneLoad.visible=running&&!stopped;canvas.dataset.craneLoaded=String(craneLoad.visible);canvas.dataset.forkliftMoving=String(forklift.visible&&running)
  forklift.position.x=-15+phase(lineClock,.045)*30;stockTruck.position.x=-14+phase(lineClock+20,.025)*28
  for(let i=0;i<crew.length;i++){
   const c=crew[i];c.position.x=-14+phase(lineClock+i*4,.042)*28;c.rotation.y=Math.PI*.5;gait(c,lineClock+i,running)
   c.position.z=2.7
  }
  const jobs=linePositions(state,a).map(u=>open(state,u.i));canvas.dataset.activeWorkTeams=String(jobs.filter(o=>[3,4].includes(o?.state)).length);canvas.dataset.verifyWorkTeams=String(jobs.filter(o=>o?.state===4).length);workTeams.forEach((w,j)=>{const job=jobs[j];const work=job?.state===3,verify=job?.state===4;
   w.team.visible=work||verify;w.doing.visible=work;w.verify.visible=verify;
   w.tech.rotation.x=work&&running?.1+.13*Math.sin(frame*3.4):0;w.tool.rotation.x=work&&running?.8+.6*Math.sin(frame*4):.75;
   w.checker.rotation.y=verify?Math.PI*.80:Math.PI
  })
 }
 function updateAudio(){
  if(!audioCtx||!sound||audioCtx.state!=='running'||!state)return
  const v=activeVisual||operationalState(),yd=yardData||projectYard(state),visible=!root.hidden&&!document.hidden
  const levels=audioVisual({scene:sceneMode,running:$('play')?.textContent==='Running',blocked:v.blocked,weather:v.weather,failed:v.failed,work:v.work,trucks:yd.transportCount,transfer:yd.work.length+yd.dispatch.length+yd.quarantine.length+(sceneMode==='line'&&!v.blocked?1:0),demo:demonstrate&&!exploded,visible})
  for(const [key,g] of [['motor',motorGain],['alarm',alarmGain],['truck',truckGain],['handling',handlingGain],['work',workGain],['weather',rainGain]])if(g){const pulse=key==='alarm'?Math.floor(frame*2)%2===0: key==='work'?Math.sin(frame*8)>.15:key==='handling'?Math.sin(frame*3)>.5:true;g.gain.setTargetAtTime(pulse?levels[key]:0,audioCtx.currentTime,.06)}
  const desc=Object.keys(levels).filter(k=>levels[k]>0).join(', ')||'ambient idle'
  if(operationalDesk.dataset.audio!==desc){operationalDesk.dataset.audio=desc;$('facilityAudioState').textContent='Sound on · '+desc+' (synthetic effects)'}
 }
 function loop(t){
  raf=requestAnimationFrame(loop);if(t-prev<(sceneMode==='campus'?85:44))return
  let delta=clamp((t-prev)/1000,0,.12);prev=t;frame+=delta;if(sceneMode==='model'&&demonstrate&&!exploded)modelClock+=delta;if(sceneMode==='line'&&document.getElementById('play')?.textContent==='Running')lineClock+=delta
  if(!document.hidden&&!root.hidden&&renderer){const running=document.getElementById('play')?.textContent==='Running';if(running||sceneMode==='model'&&demonstrate||sound||sceneMode==='line'&&activeVisual?.failed)render(t)}if(audioCtx&&sound)updateAudio()
 }
 raf=requestAnimationFrame(loop)
 let dragging=null,moved=false
 const ray=renderer?new T.Raycaster():null
 canvas.addEventListener('pointerdown',e=>{dragging={x:e.clientX,y:e.clientY};moved=false;try{canvas.setPointerCapture(e.pointerId)}catch{}})
 canvas.addEventListener('pointermove',e=>{if(!dragging)return;let dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;moved||=Math.abs(dx)+Math.abs(dy)>3;yaw-=dx*.012;pitch=clamp(pitch+dy*.006,.14,1.43);dragging={x:e.clientX,y:e.clientY};render()})
 canvas.addEventListener('pointerup',e=>{
  dragging=null;if(moved||!renderer||!state)return
  const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam)
  const pool=sceneMode==='campus'?pickables:sceneMode==='model'?modelParts.map(p=>p.node):sceneMode==='line'?units:[]
  let obj=ray.intersectObjects(pool,true).find(hit=>{let o=hit.object;while(o){if(!o.visible)return false;o=o.parent}return true})?.object
  if(obj){while(obj&&!pool.includes(obj))obj=obj.parent;if(!obj)return;if(sceneMode==='campus')setArea(obj.userData.department);else if(sceneMode==='model'){component=obj.userData.part;syncUI();render()}else select(linePositions(state,state.assets[index])[obj.userData.unit].i)}
 })
 canvas.addEventListener('pointercancel',()=>{dragging=null});canvas.addEventListener('wheel',e=>{e.preventDefault();distance=clamp(distance*Math.exp(e.deltaY*.001),.32,2.4);render()},{passive:false})
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')yaw-=.2;if(e.key==='ArrowRight')yaw+=.2;if(e.key==='ArrowUp')pitch=clamp(pitch+.1,.14,1.43);if(e.key==='ArrowDown')pitch=clamp(pitch-.1,.14,1.43);if(e.key==='+')distance=clamp(distance*.8,.32,2.4);if(e.key==='-')distance=clamp(distance*1.25,.32,2.4);render()}})
 return (s,i,m,tab='Plant overview')=>{
  state=s;index=i
  if(lastTab!==tab){lastTab=tab;sceneMode=tab==='Equipment lab'?'model':'line';modelOverride=-1;component=0;demonstrate=false;resetCamera()}
  if(m!==lastMode){sceneMode=m===2?'model':'line';modelOverride=-1;component=0;lastMode=m;resetCamera();if(m===1){pitch=1.34;yaw=.03}}
  syncUI();render()
 }
}
