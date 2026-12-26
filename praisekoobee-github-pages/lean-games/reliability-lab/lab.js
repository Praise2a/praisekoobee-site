const assets=[
 ['Rolling mill','Bearing spalling','forming',2.8,1820,18,4200,1150,900,'Roll vibration increases and tube dimensions drift.','Contaminated lubricant','Inspect seals and verify oil cleanliness','Vibration spectrum and bearing temperature'],
 ['Welding station','Power module trip','welder',1,2700,9,6200,2150,1450,'Loss of weld current interrupts seam formation.','Thermal overload','Inspect cooling circuit','Monitor current and trip alarms'],
 ['Hydraulic press','Seal leakage','squeeze',2.1,1550,8,2200,460,780,'Clamping pressure falls below the setup requirement.','Particle contamination','Filter change and seal inspection','Pressure decay test'],
 ['Conveyor','Drive motor winding fault','uncoiler',1.5,3300,14,5100,1620,530,'Strip feed stops and the line starves.','Insulation breakdown','Ventilation cleaning','Insulation resistance trend'],
 ['Heat treatment furnace','Heating element burnout','annealer',3.1,2450,24,11200,3050,1830,'Product leaves the required heat treatment window.','Repeated thermal cycling','Review ramp rates','Zone temperature and resistance checks'],
 ['Cooling system','Pump deterioration','cooling',2.3,2030,12,3500,890,820,'Insufficient coolant flow increases exit temperature.','Impeller erosion','Maintain inlet filters','Trend flow at a fixed pressure'],
 ['Cutting station','Progressive tool wear','saw',4,520,5,950,270,610,'Burrs and out-of-square cuts require rework.','Abrasive contact','Verify cutting fluid and tool grade','Measure burr height at changeover'],
 ['Electrical substation','Transformer insulation fault','plant',1.8,6300,48,42000,13000,2200,'Loss of supply trips multiple production cells.','Insulation ageing','Review loading and cooling','Dissolved gas trend and protective relay tests']
].map(([name,mode,cam,b,eta,repair,fail,pm,loss,effect,cause,prevent,detect])=>({name,mode,cam,b,eta,repair,fail,pm,loss,effect,cause,prevent,detect}))
const pages=['Mill simulation','Life data','Test plans','Accelerated life','Regression & Cox','Warranty','Repairable systems','Maintenance','FMEA','System risk','Methods']
let asset,seed,historyData,baseline,sim,interval,timer,rng,current=0,files={},cached={},lastCamera
restoreRecords()
const year=8760
function fleet(a,seed){
 const gen=random(seed)
 return seq(48,i=>{
 const life=a.eta*(-Math.log(gen.u()))**(1/a.b),c=a.eta*(.75+gen.u()*.85)
 const t=+Math.min(life,c).toFixed(2)
 return [t,life<=c?t:null,1]
 })
}
function newCase(){
 stopMill();seed=num('seed',1,999999,true);asset=assets[idx('asset')]
 historyData=fleet(asset,seed)
 baseline=Rel.fit(historyData,0)
 interval=Math.round(baseline.q(.5));cached={}
 $('controls').innerHTML='<div class="fields">'+select('policy','Replacement policy',['Run to failure','Replace at age','Condition check at age'])+number('age','Intervention age · h',interval)+'</div><p class="note">Failure repair '+asset.repair+' h · '+money(asset.fail)+' plus '+money(asset.loss)+'/h lost contribution. Planned work takes '+f(asset.repair/4,1)+' h and costs '+money(asset.pm)+' plus downtime.</p>'
 $('age').onchange=()=>{if($('age').valueAsNumber>=1)interval=Math.round(+$('age').value);$('age').value=interval;draw()}
 $('policy').onchange=draw
 $('mission').textContent=asset.mode
 $('case').textContent='Asset '+String(idx('asset')+1).padStart(2,'0')+' / '+asset.name
 $('task').textContent='Keep the line available for one year. '+asset.effect+' Review 48 fleet records in Life data, then choose when to intervene.'
 $('camera').selectedIndex=0
 restartYear();navigate(0)
}
function lifetime(){return Math.max(1,Math.round(asset.eta*(-Math.log(rng.u()))**(1/asset.b)))}
function restartYear(){
 stopMill();rng=random(seed+91832)
 sim={t:0,age:0,life:lifetime(),down:0,direct:0,fail:0,pm:0,events:[],hold:false,checked:0,weather:'Ready. Run the mill or jump to the next event. A breakdown pauses production for your decision.'}
 draw();refreshMill(true)
}
function stopMill(){clearInterval(timer);timer=null}
function refreshMill(move=false){
 const cam=idx('camera')===0?asset.cam:$('camera').value
 window.showMill?.(move?cam:null,{running:!!timer,unsafe:sim.hold,reject:sim.hold,rate:1.3,values:{speed:20},reading:sim.hold?'FAULT':Math.round(sim.age)+' h',crossing:sim.cross})
}
window.refreshMill=refreshMill
function record(type,h,c){
 const lost=Math.min(year-sim.t,h)
 sim.events.push([sim.t,sim.age,type,lost,c,lost*asset.loss])
 sim.t+=lost;sim.down+=lost;sim.direct+=c
}
function replace(){
 const fail=sim.hold
 if(fail)sim.fail++;else sim.pm++
 record(fail?'Failure repair':'Planned replacement',fail?asset.repair:asset.repair/4,fail?asset.fail:asset.pm)
 sim.weather=(fail?'Failed unit replaced. ':'Planned replacement completed. ')+'The new unit starts at zero service hours.'
 sim.age=0;sim.checked=0;sim.hold=false;sim.life=lifetime();draw()
}
function advance(jump=false){
 if(sim.hold||sim.t>=year)return
 const policy=idx('policy'),due=policy?Math.max(interval,sim.checked):Infinity
 const h=Math.min(year-sim.t,sim.life-sim.age,Math.max(0,due-sim.age),jump?Infinity:Number($('pace').value))
 sim.t+=h;sim.age+=h
 if(sim.age>=sim.life){
 stopMill();sim.hold=true
 sim.weather='Breakdown at '+sim.age+' service hours. '+asset.effect+' Choose Repair & restart to restore production.'
 }else if(sim.t<year&&sim.age>=due){
 if(policy===2){
 const alarm=rng.u()<(sim.life-sim.age<=interval*.35?.85:.08)
 record('Inspection · '+(alarm?'alarm':'clear'),1,180)
 sim.checked=sim.age+Math.ceil(interval*.25)
 if(alarm&&sim.t<year)replace()
 else sim.weather='Inspection clear. Next check due at '+sim.checked+' h.'
 }else replace()
 }
 if(sim.t>=year)stopMill()
 draw()
}
function draw(){
 const end=sim.t>=year
 if(end)stopMill()
 const uptime=sim.t-sim.down,cost=sim.direct+sim.down*asset.loss
 $('clock').textContent=f(sim.t,1)+' / 8,760 h'
 $('progress').value=sim.t
 $('state').textContent=(end?'Year complete':sim.hold?'Line stopped':timer?'In production':'Paused')+' · Age '+f(sim.age,0)+' h'
 $('liveTime').textContent=(end?'Complete':sim.hold?'Breakdown':timer?'Running':'Paused')+' · '+f(sim.t,1)+' / 8,760 h'
 $('run').disabled=sim.hold||end
 $('run').textContent=end?'Year complete':sim.hold?'Repair required':timer?'Pause':sim.t?'▶ Resume mill':'▶ Run mill'
 $('next').disabled=sim.hold||end||!!timer
 $('replace').disabled=end||!!timer||(!sim.hold&&!sim.age)
 $('replace').className=sim.hold?'danger':''
 $('replace').textContent=sim.hold?'Repair & restart':'Replace now'
 $('age').disabled=!!timer||idx('policy')===0;$('policy').disabled=!!timer
 $('coach').textContent=end?'Year complete. Replay the same case with another policy. Compare annual cost and availability.':sim.weather
 $('coach').className=sim.hold?'call warn':'call'
 $('stats').innerHTML=cards([['Availability',sim.t?pct(uptime/sim.t):'—'],['Breakdowns',sim.fail+Number(sim.hold)],['Planned changes',sim.pm],['Downtime',f(sim.down,1)+' h'],['Lost contribution',money(sim.down*asset.loss)],['Total cost',money(cost)]])
 $('history').innerHTML='<div class="row"><h2>Maintenance log</h2><div class="toolbar"><button id="replay">Replay year</button><button id="logExport">Export log ↓</button></div></div>'+
 (sim.events.length?table(eventHead,[...sim.events].reverse()):'<p>Completed work orders appear here. Failure costs post when you repair the asset.</p>')+
 '<details><summary>Simulation assumptions</summary><p>Each change restores the component to new condition. A condition check costs $180 plus one hour of downtime. It detects 85% of failures within the next 35% of the selected age interval and has an 8% false alarm rate. A clear result schedules another check after one quarter of the interval. Failure takes priority over planned work. No production occurs during downtime.</p></details>'
 $('replay').onclick=restartYear;$('logExport').onclick=()=>csv('Maintenance-log',[eventHead,...sim.events])
 refreshMill()
}
const eventHead=['Calendar h','Age h','Work performed','Lost hours','Direct $','Lost margin $']
function navigate(i){
 stopMill();current=i;draw()
 $('simulation').hidden=i!==0;$('work').hidden=i===0
 document.querySelectorAll('nav button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 if(!i){refreshMill(true);return}
 $('work').innerHTML='<small>'+esc(asset.name)+' · '+esc(asset.mode)+'</small><h2>'+pages[i]+'</h2><div id="form"></div><div id="output"></div>'
 if(i===8)recordEditor()
 else if(i===9)risk()
 else study(i)
}
$('asset').innerHTML=assets.map(a=>'<option>'+a.name+' · '+a.mode+'</option>').join('')
document.querySelector('nav').innerHTML=pages.map(p=>'<button>'+p+'</button>').join('')
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>navigate(i))
function startMill(){
 if(timer||sim.hold||sim.t>=year)return
 sim.cross=performance.now()
 sim.weather='Production running. The mill stops at a breakdown or at the end of the year.'
 timer=setInterval(()=>advance(),340)
 advance()
}
$('run').onclick=()=>{
 if(!timer)return startMill()
 stopMill()
 sim.weather='Paused. Change the policy, jump to the next event or resume production.'
 draw()
}
$('next').onclick=()=>advance(true)
$('replace').onclick=()=>{
 const restart=sim.hold
 replace()
 if(restart)startMill()
}
$('restart').onclick=$('asset').onchange=()=>{if(!$('seed').checkValidity()||!$('seed').value)$('seed').value=42;newCase()}
$('camera').onchange=()=>refreshMill(true)
$('expand').onclick=()=>{$('expand').textContent=document.querySelector('.stage').classList.toggle('full')?'Return':'Expand'}
document.onkeydown=e=>{if(e.key==='Escape'&&document.querySelector('.stage.full'))$('expand').click()}
newCase()
$('save').onclick=()=>{draft();download('Reliability-FMEA.json',JSON.stringify(files,null,2),'application/json')}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 try{
 const input=e.target.files[0];if(!input)return
 const data=validateFiles(JSON.parse(await input.text()))
 if(!Object.keys(data).length)throw Error()
 if(!confirm('Replace matching local FMEA drafts with this file?'))return
 files={...files,...data};persist()
 $('asset').selectedIndex=Number(Object.keys(data)[0].slice(1))-1;newCase();navigate(8)
 }catch{alert('Choose a valid FMEA JSON file exported from this lab.')}finally{e.target.value=''}
}
