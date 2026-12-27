import {millAudio} from './mill-audio.js'
import {openBuilder} from './builder.js?v=labqa1'
import {advanced} from './advanced.js'
import {openReports} from './reports.js'
import {planner as powerPanel,sizing,gaugeExercise,point,batchReport,compareModels,methodChecks} from './methods.js'
import {missions,groups,families,letter,meets,actual,random,shuffle,gaussian,path} from './missions.js'
import * as core from './stats.js'
import {renderAnalysis} from './charts.js'
import {$,html,esc,fmt,cash,time,icon,btn,main,select,check,table,call,kicker,dialog,tell,saveFile,cameras,guide,advisor,recommend} from './ui.js'
import './processes.js'
import * as surfaceEngine from './stats2.js'
import {renderSurface,supported,objectiveMinimum} from './surfaces.js'
import './noise.js'
import {scenario,finalKey,opening,planner,historyCSV,campaignTest} from './campaign.js'
import * as tag from './taguchi.js'
import {renderRobust} from './robust-plots.js'
const cycles=()=>id==='5A'?8:id==='5B'?24:1
const confirmN=()=>s.opts.confirmN??3
const validation=()=>confirmN()*cycles()
const engine=()=>robust()?tag:surface()?surfaceEngine:core
const keys=['Brief','Frame','Design','Build','Run','Analyze','Decide','Confirm','Debrief']
const roles=['Control','Noise','Hold constant','Hard to change']
const checklist=['Operations, safety and quality signed off','Reserve the line and material','Issue the run sheet and label samples','Verify a common lot or block by lot','Brief the operators on both shifts','Pass the high-risk pilot']
const reasons={
 '1A':'Rank many main effects on one shift','1B':'Screen continuous controls with curvature','2A':'Separate every interaction and test the center','2B':'Start with a half fraction and resolve pairs later','2C':'Allow for restricted randomization between heats','2D':'Cross all supplier, die and shift categories',
 '3A':'Extend corner trials with axial points','3B':'Fit a surface without all-extreme settings','4A':'Cover regular proportions on a simplex','4B':'Compare equal blends and pure components','4C':'Respect upper and lower component bounds','5A':'Stabilize a fixed target under noise','5B':'Stabilize response per unit of signal'
}
const modes=['Guided','Practitioner','Expert']
const prefs=k=>{try{return localStorage.getItem('doe1.'+k)}catch{return null}}
let memory=true
function store(k,v){try{localStorage.setItem('doe1.'+k,v)}catch{memory=false}}
let s,m,id,F,mode=prefs('mode')||modes[0],factory,cam='overview',sound,audioMix,muted=true,timer,auto=false,fit,fit2,sorted=false
const split=()=>['2C','2D'].includes(id)
const surface=()=>['3','4'].includes(id[0])
const mixture=()=>id[0]==='4'
const robust=()=>id[0]==='5'
const foldable=()=>!s.campaign&&['1A','2B'].includes(id)
const equal=(a,b)=>Math.abs(a-b)<1e-7
const avg=a=>a.reduce((v,w)=>v+w,0)/a.length
const pad=n=>String(n).padStart(2,'0')
const stamp=n=>pad(6+Math.floor(n/60)) + ':' + pad(n%60)
const foot=(...items)=>'<div class="buttons">'+items.join('')+'</div>'
const note=t=>'<p class="sm">'+t+'</p>'
const hint=t=>mode==='Guided'?call(t):''
const heading=t=>kicker(s.campaign?'Final challenge &nbsp; / &nbsp; '+families[id]:'Mission '+id+' &nbsp; / &nbsp; '+groups[id[0]])+'<h2>'+t+'</h2>'
const choices=(key,label,items)=>select(key,label,[['','Choose…'],...shuffle(items,s.seed+label.length).map(a=>[items.indexOf(a),a])],s.answers[key]??'')
const focus=i=>F[i].machine
const gauge=()=>id[0]==='1'||id==='2A'||id==='2D'?'inspection':'lab'
const booked=()=>s.plan.length
const remaining=n=>Math.min(Math.floor(m.budget/m.cost),Math.floor(m.hours*60/m.minutes),Math.floor(m.material/m.per))-s.used-n
const clock=()=>stamp(s.used*m.minutes)
const run=()=>s.plan[s.rows.length]
const issues=()=>[...new Set(s.log.filter(x=>x.reason).map(x=>x.reason))]
const sampleId=i=>id+'-'+String(i).padStart(3,'0')
const role=i=>i>=F.length?(i===F.length+1?2:1):id==='2C'&&i===0||id==='2D'&&i===2?3:0
const roleNames=()=>[...F.map(f=>f.name),'Ambient variation','Inspection method',...(robust()?['Coil thickness','Operator']:[])]
const settings=x=>F.map((f,i)=>f.name+' '+actual(f,x[i])+' '+f.unit).join(' · ')
const goal=()=>m.goal+' '+m.unit+(m.response2?' · '+m.goal2:'')
const missionKey=()=>s.campaign?finalKey:id
const save=()=>{store('current',missionKey());store(missionKey(),JSON.stringify(s))}
function enterCampaign(){
 id=s.campaign.stage;m=scenario(s.campaign)
 s.opts.centers=id==='2A'?0:id==='3A'?6:3
 F=m.factors
}
function planWindow(){
 const c=s.campaign
 c.route=c.stage==='1A'?'2A':'3A'
 dialog('Plan the next window',planner(c,remaining(0))+'<div class="warn" id="windowError"></div>')
}
function nextWindow(){
 const c=s.campaign
 const fail=t=>html('windowError',t)
 if(c.keep.length!==3)return fail('Choose exactly three controls.')
 if(remaining(0)<(c.stage==='2A'?15:c.route==='3B'?18:23))return fail('Insufficient trial slots. Choose a shorter route or restart the challenge.')
 if(s.rows.length){
 if(!s.checks.residual)loss('Skipped diagnostics',5)
 c.history.push({stage:id,keep:[...c.keep],log:s.log,carried:0})
 }else loss('Bypassed screening evidence',3)
 if(c.stage==='1A'&&c.keep.filter(k=>k<3).length<3)loss('Missed a primary driver',5)
 const prior=c.stage==='2A'?s.rows.map((r,i)=>({...r,std:s.plan[i].std})):[]
 c.stage=c.route;c.carried=prior.length
 const {used,loss:penalties,manual,seed}=s
 s={...resetState(),campaign:c,used,loss:penalties,manual,seed,rows:prior,log:[...prior]}
 enterCampaign();go(0);lesson()
}
function resetState(){
 return {phase:0,seed:Math.floor(Math.random()*10000000)+1,answers:{},checks:{},loss:{},opts:{n:8,reps:1,centers:id==='3A'?6:id==='3B'?3:5,blocks:1,random:true,fold:false,face:false},plan:[],rows:[],log:[],used:0,manual:0,step:'guard',selected:[],settings:[],confirm:[],active:0}
}
function load(next,reset=false){
 change=null;
 stop();$('drawer').close();id=next;m=missions.find(x=>x.id===id)
 s=null
 if(!reset)try{s=JSON.parse(prefs(id))}catch{}
 s=s||resetState();s.testing=false
 if(next===finalKey){
 s.campaign??={stage:'1A',keep:[],history:[],carried:0}
 enterCampaign()
 }
 F=m.factors.slice(0,id==='1A'?s.opts.n:undefined)
 sorted=false
 if(s.phase>=5)fitData()
 if(s.step==='panel'){s.measured=null;if(s.phase===4)settle()}
 if(s.step==='warm')s.step='start'
 if(s.phase===4&&s.step==='adjust')look(focus(s.active))
 else look(s.phase===4?focus(0):'overview')
 render(true)
}
function loss(key,n){s.loss[key]=n}
function go(n){s.phase=n;$('drawer').close();render(true)}
let trialStage='',crossing=null
let rate=1,settling=false,liveTimer,pausing=false,cycleStart=0
const stages=['Setting up and stabilizing','Discarding startup stock','Producing samples','Collecting samples','Inspecting samples','Inspection complete']
const processViews={
 'ERW mill':['forming','welder','squeeze'],
 'Threading cell':['lathe','lathe','lathe'],
 'Coating line':['coating','coating','coating'],
 'Heat treatment':['annealer','annealer','cooling'],
 'Coatings lab':['bench','bench','bench']
}
const speeds=()=>'<div class="row millRate"><b>Speed</b>'+[1,2,5].map(n=>btn('rate:'+n,n+'×',rate===n?'chosen':'','aria-pressed="'+(rate===n)+'"')).join('')+'</div>'
const matched=()=>run().x.every((v,i)=>s.settings[i]!=null&&equal(v,s.settings[i]))
function readyText(){
 return settling?'Stabilizing equipment…':'✓ Ready to run · Setup complete'
}
function settle(){
 clearTimeout(timer)
 settling=matched()
 if(!settling)return
 timer=setTimeout(()=>{
   settling=false
   const banner=$('setupState')
   if(!banner)return
   banner.textContent=readyText();banner.classList.add('good')
   $('station').querySelector('[data-act="millRun"]').disabled=false
   change=null;hud()
 },1650/rate)
}
function runningPanel(){
 const index=stages.indexOf(trialStage)
 const result=s.measured
 return kicker((auto?'Automatic':'Manual')+' · '+rate+'× · '+sampleId(s.rows.length+1))+
 '<h2>'+trialStage+'</h2><div class="spread"><b>'+m.area+'</b><span id="cyclePct"></span></div><progress id="cycleProgress" aria-label="Production progress" max="100" value="0"></progress>'+
 (result?call('<b>'+m.response+' · '+fmt(result.y)+' '+m.unit+'</b>'+note('Samples · '+result.samples.map(v=>fmt(v)).join(' / '))):'')+
 '<div class="millRead">'+kicker('Simulated readings · '+cameras[cam])+F.map((f,i)=>'<div class="spread"><span>'+f.name+'</span><b id="live'+i+'"></b></div>').join('')+'</div>'+
 note(index===0?'Operator adjusting controls · Supervisor present':index<4?'Startup stock is excluded from the sample.':'Quality lead · '+m.response)+
 (auto?btn('pause',pausing?'Stopping after this trial':'Pause after this trial','',pausing?'disabled':''):'')
}
function refreshCycle(){
 const index=stages.indexOf(trialStage)
 if(index<0||!$('cycleProgress'))return
 const fraction=Math.min(1,(performance.now()-cycleStart)*rate/1500)
 const pct=Math.floor(20*Math.min(5,index+fraction))
 $('cycleProgress').value=pct;$('cyclePct').textContent=pct+'%'
 F.forEach((f,i)=>{
   const a=actual(f,s.settings[i])
   const noise=Math.sin(performance.now()*.006+i*1.7)*.002
   const value=typeof a==='number'&&!f.fraction&&index<4?fmt(a*(1+noise),Math.abs(a)<10?3:1):a
   $('live'+i).textContent=value+' '+f.unit
 })
}
function missionControls(row){
 const applied=row.x.map((v,i)=>s.settings[i]!=null&&equal(v,s.settings[i]))
 const pending=F.filter((_,i)=>!applied[i])
 const ready=!pending.length
 const controls=F.map((f,i)=>{
   const target=actual(f,row.x[i])+' '+f.unit
   const label=applied[i]?'✓ Applied':s.settings[i]==null?'Set '+target:'Change to '+target
   const buttons=levels(i).map((v,j)=>{
     const selected=s.settings[i]!=null&&equal(v,s.settings[i])
     const goal=equal(v,row.x[i])
     const text=actual(f,v)+(goal?(selected?' ✓':' ◇'):'')
     return btn('dial:'+i+'-'+j,text,goal?'setTarget':selected?'offTarget':'',
       'aria-pressed="'+selected+'" aria-label="'+esc(f.name+' '+actual(f,v)+' '+f.unit+(goal?(selected?', applied':', target'):'') )+'"')
   }).join('')
   return '<div class="runControl '+(applied[i]?'configured':'pending')+'"><div class="spread"><b>'+letter(i)+' · '+f.name+'</b><span class="setLabel">'+label+'</span></div><div class="row">'+buttons+'</div></div>'
 }).join('')
 return '<h3>'+m.area+' · '+m.response+'</h3>'+
 '<div class="setupCount" role="status">'+(F.length-pending.length)+' of '+F.length+' parameters configured</div>'+
 '<progress aria-label="Parameters configured" max="'+F.length+'" value="'+(F.length-pending.length)+'"></progress>'+
 (ready?'':btn('applyTargets','Apply all target settings','fill applyTargets')+note('Or select each orange ◇ target below.'))+
 controls+'<label class="field">Operator note (optional)<input data-key="memo" maxlength="160" value="'+esc(s.memo)+'" placeholder="Log any unusual condition"></label>'+
 speeds()+'<div id="setupState" role="status" class="millReady '+(ready?(settling?'':'good'):'needsSetup')+'">'+
 (ready?readyText():'Set '+new Intl.ListFormat('en').format(pending.map(f=>f.name))+' to enable Run mill.')+'</div>'+
 foot(btn('millRun',icon('play')+' Run mill','main startMill','aria-describedby="setupState"'+(ready&&!settling?'':' disabled')),btn('sheet','Run sheet'))+
 (ready?note('Operator · '+operator(row)+' · Supervisor present')+note('One run uses '+cash(m.cost)+' and '+m.per+' '+m.stock+'.'):'')
}
function timedRun(){
 if(s.step!=='panel'||s.alert||settling||!matched()||trialStage)return
 const views=processViews[m.area]||[focus(0),focus(0),focus(0)]
 let i=auto?0:1
 function next(){
   if(i===stages.length){
     clearInterval(liveTimer);trialStage='';crossing=null;record();return
   }
   trialStage=stages[i];cycleStart=performance.now()
   if(i===1){change=null;crossing=cycleStart}
   if(i===4){crossing=null;adjustStation(gauge(),'Quality','Inspecting sample')}
   if(i===5){change=null;s.measured=measure(run(),s.settings,s.used)}
   const view=i===0?focus(0):i<4?views[i-1]:gauge()
   if(cam!==view)look(view)
   if(i===0||i===1&&!auto)render()
   else {html('station',floor());hud()}
   refreshCycle()
   i++;timer=setTimeout(next,1500/rate)
 }
 next();liveTimer=setInterval(refreshCycle,125)
 if(!auto)$('mill').scrollIntoView({block:'start'})
}
function recent(){
 const r=s.rows.at(-1)
 if(!r)return ''
 return call('<b>Run '+s.rows.length+' recorded · '+fmt(r.y)+' '+m.unit+(m.response2?' · '+fmt(r.y2)+' '+m.unit2:'')+'</b>'+note('Samples · '+r.samples.map(v=>fmt(v)).join(' / ')) +btn('sheet','Review run sheet'))
}

let practice,change
function adjustStation(station,name,label){
 change={station,name,label,start:performance.now()}
}
function crewNote(){
 if(!['welder','forming','squeeze','cooling','annealer','inspection','uncoiler','saw','bench','lab','coating','lathe'].includes(cam))return ''
 return '<div class="teamNote" role="status">'+(change?.station===cam?'<strong>'+esc(change.name)+' · '+esc(change.label)+'</strong> &nbsp; ':'')+'🟡 Operator &nbsp; ⚪ Supervisor &nbsp; 🔵 Quality lead</div>'
}

function powerConfig(){
 if(practice){
 const {k,reps,centers}=practice
 return {base:2**k,terms:2**k,reps,centers,blocks:1,limit:5,slots:Infinity,method:'2-Level Factorial Design',description:'All factorial interactions are retained.'}
 }
 if(!['1A','2A','2B'].includes(id))return null
 const {blocks,reps,centers,fold}=s.opts
 const pb=id==='1A',base=pb?(fold?24:12):8
 return {base,terms:pb?1+F.length+Number(fold):8,reps,centers:id==='2A'?centers:0,blocks,limit:s.campaign||id==='2B'?1:2,slots:remaining(validation()),method:pb?'Plackett-Burman Design':'2-Level Factorial Design',description:pb?'Main effects'+(fold?' and AB':'')+' are fitted.':'All eight independent corner coefficients are fitted.'}
}
function powerValues(){
 const sd=practice?2:m.sd
 return (practice||s).powerInputs??{delta:sd*2,sd,alpha:.05,target:.8}
}
function showPower(){
 const cfg=powerConfig()
 return cfg?powerPanel(cfg,powerValues()):note('This design requires a different power model. Its run counts follow the planned design and resource limits.')
}
function usePower(n){
 const cfg=powerConfig()
 if(!cfg||n<cfg.blocks||n>cfg.limit)return
 if(practice){practice.reps=n;practiceView()}
 else{s.opts.reps=n;s.plan=plan();s.checks={};render()}
 if($('powerPlan'))$('powerPlan').open=true
}
function typeCode(x){
 const kind=point(id,x)
 return ({Corner:1,Center:0,Axial:-1,Edge:2})[kind]??kind
}
function moreAnalysis(){
 if(s.campaign||!['1A','1B','2A','2B'].includes(id))return ''
 return (id==='2A'&&s.opts.blocks===1?compareModels(s.rows):'')+(s.opts.blocks===1?batchReport(s.rows,F.map(f=>f.name)):note('The exploratory unblocked comparisons are disabled for a blocked study.'))
}

const replicateHelp='One replicate runs every combination once with independent resets. Three pieces from one run give one response. Choose replication using the smallest effect worth detecting, expected run-to-run variation, desired power and available resources.'
function trialPlan(t){
 const n=2**t.k,total=n*t.reps+t.centers
 if(t.stage)return call('Run '+t.current+' of '+t.total+' · '+t.kind)
 return '<h3>Plan a two-level factorial</h3>'+select('pk','Factors and runs per replicate',[2,3,4,5].map(k=>[k,k+' factors · '+2**k+' runs']),t.k)+
 '<div class="grid">'+missions[0].factors.slice(0,5).map((f,i)=>check('vary'+i,f.name,t.vary.includes(i))).join('')+'</div>'+note('Check the factors to vary. Unchecked controls stay at the settings above. Select at least two.')+
 '<div class="grid">'+select('preps','Independent replicates',[1,2,3,4,5],t.reps)+select('pcenters','Total center runs',[0,1,2,3,4,5,6],t.centers)+'</div>'+
 call('<b>'+n+' × '+t.reps+' + '+t.centers+' centers = '+total+' runs</b><br>'+total*3+' sample pieces · '+total+' run means')+
 note('The factorial uses the low and high settings above. Center runs use the midpoint of each varied factor. Other settings stay fixed. Order is randomized.')+
 '<details><summary>How many replicates?</summary>'+note(replicateHelp)+'<p>Angle and cooling have symmetric quadratic effects in this simulation. Two levels can miss them. Centers test overall curvature.</p></details>'+
 showPower()+foot(btn('four','Run '+total+' trials','main'))
}
function practicePlan(t){
 const limits=[[170,190],[18,22],[36,44],[3,5],[30,50]]
 const rows=[]
 for(let r=1;r<=t.reps;r++)for(let j=0;j<2**t.k;j++){
 rows.push({rep:r,std:j+1,values:limits.map(([lo,hi],i)=>!t.vary.includes(i)?t['abcde'[i]]:j&(1<<t.vary.indexOf(i))?hi:lo)})
 }
 for(let j=0;j<t.centers;j++)rows.push({rep:'',std:'Center',values:limits.map(([lo,hi],i)=>t.vary.includes(i)?(lo+hi)/2:t['abcde'[i]])})
 return shuffle(rows,Date.now())
}
function practiceView(){
 const t=practice,r=t.rows.at(-1),busy=t.stage>0
 $('desk').className=t.full?'facility':''
 $('station').hidden=!!t.full
 $('extra').hidden=!!t.full
 html('tools',soundButton()+btn('leave',s.phase===0?'Start mission':'Resume mission'))
 html('track','')
 html('metrics', '<div style="grid-column:1/-1">'+icon('plant')+'Free practice · Practice readings stay separate. Start a mission to record scored trials.</div>')
 html('foottools','')
 const values={power:t.a,speed:t.b,force:t.c,angle:t.d,flow:t.e}
 const status=['Ready','Feeding strip','Welding seam','Inspecting three samples'][t.stage]
 factory?.update({rate:1,unsafe:false,processStage:t.stage,inspect:0,crossing:busy?t.crossing:null,change:busy?null:change,running:busy,reject:!busy&&r?.y>=25,values,reading:busy?status:r?fmt(r.y,1)+' pts':'READY'})
 html('cam','<span><i class="led"></i>'+cameras[cam]+'</span>'+btn('facility',t.full?'Show controls':icon('expand')+' Full facility'))
 html('cameraBar',btn('cam:overview','Overview')+btn('cam:plant','Whole plant')+btn('cam:welder','Welder')+btn('cam:inspection','Inspection')+crewNote())
 html('instrument','<div role="status">'+status+' · '+t.a+' kW · '+t.b+' m/min'+(busy?'<progress max="4" value="'+t.stage+'"></progress>':'')+'</div>')
 const toggle=(key,label,opts)=>'<h3>'+label+'</h3><div class="row">'+opts.map(v=>btn('try'+key+':'+v,v,t[key]===v?'chosen':'',busy?'disabled':'')).join('')+'</div>'
 const diff=r&&t.rows.length>1?r.y-t.rows.at(-2).y:null
 html('station',kicker('Hands-on experiment')+'<h2>Can you fix the weld?</h2><p>Get weld severity below 25 points. Lower is better. Choose your settings, then run the mill.</p>'+
 (busy?call(status+'…'):r?call('<b>'+fmt(r.y,2)+' points · '+(r.y<25?'Pass':'Hold')+'</b>'+(diff===null?'': ' · '+fmt(Math.abs(diff),2)+(diff<0?' lower':' higher')+' than last run')+'<p>Samples · '+r.parts.map(v=>fmt(v,2)).join(' · ')+'</p>'):'<p>Run the starting settings first. Then change power and run again at the same speed.</p>')+
 toggle('a','Weld power · kW',[170,180,190])+toggle('b','Line speed · m/min',[18,20,22])+toggle('c','Squeeze force · kN',[36,40,44])+toggle('d','Vee angle · °',[3,4,5])+toggle('e','Cooling flow · L/min',[30,40,50])+
 foot(btn('trial',icon('play')+(busy?'Running…':'Run one trial at these settings'),'flat',busy?'disabled':''))+trialPlan(t))
 let message=''
 const means=[18,22].map(b=>[170,190].map(a=>avg(t.rows.filter(q=>q.batch===t.batch&&q.a===a&&q.b===b&&q.c===t.c&&q.d===t.d&&q.e===t.e).map(q=>q.y))))
 if(r?.vary.join()==='0,1'&&means.flat().every(Number.isFinite))message=call('Raising power from 170 to 190 kW changed average severity by '+fmt(means[0][1]-means[0][0],2)+' points at 18 m/min and '+fmt(means[1][1]-means[1][0],2)+' at 22 m/min. Different changes suggest an interaction. Repeat the experiment before drawing conclusions.')
 html('extra',r?'<div class="plate"><div class="spread"><h3>Trial history</h3>'+btn('trialCSV','Download CSV')+'</div>'+message+(!busy&&r.std!=='Single'?batchReport(t.rows.filter(q=>q.batch===t.batch),r.vary.map(i=>missions[0].factors[i].name)):'')+table(['Run','Experiment','Rep','Std','kW','m/min','kN','°','L/min','Severity','Result'],t.rows.map((q,i)=>[i+1,q.batch,q.rep,q.std,q.a,q.b,q.c,q.d,q.e,fmt(q.y,2),q.y<25?'Pass':'Hold']).reverse())+'</div>':'')
}
function practiceAction(cmd,v){
 const t=practice
 if(cmd==='facility'){t.full=!t.full;look(t.full?'plant':'overview');$('mill').scrollIntoView({block:'start'});return}
 if(cmd==='leave'){change=null;$('station').hidden=$('extra').hidden=false;clearTimeout(t.timer);practice=null;look(t.cam);render(true);if(s.phase===0&&!(s.campaign&&id==='1A'))lesson();return}
 if(cmd==='audio')return soundSwitch()
 if(cmd==='cam')return look(v)
 if(cmd==='trialCSV')return saveFile('Mill-test',[['RunOrder','Experiment','Replicate','StdOrder','PtType','Blocks','Power kW','Speed m/min','Force kN','Vee angle degrees','Cooling L/min','Piece 1','Piece 2','Piece 3','Severity','Varied factors'],...t.rows.map((r,i)=>[i+1,r.batch,r.rep,r.std,r.std==='Single'?'Single':r.std==='Center'?0:1,1,r.a,r.b,r.c,r.d,r.e,...r.parts,r.y,r.std==='Single'?'':r.vary.map(i=>missions[0].factors[i].name).join(' | ')])])
 if(t.stage)return
 if(/^try[a-e]$/.test(cmd)){const k=cmd.at(-1);t[k]=+v;const station=({a:'welder',b:'forming',c:'squeeze',d:'forming',e:'cooling'})[k]
 const f=missions[0].factors['abcde'.indexOf(k)]
 adjustStation(station,f.name,v+' '+f.unit);look(station)
 if($('viewport').getBoundingClientRect().top<0)$('mill').scrollIntoView({block:'start'})
 return}
 if(!['trial','four'].includes(cmd))return
 change=null
 const queue=cmd==='four'?practicePlan(t):[{rep:'',std:'Single',values:[t.a,t.b,t.c,t.d,t.e]}]
 t.batch++;t.total=queue.length;t.current=0;t.kind=cmd==='four'?'Randomized factorial':'Single trial'
 let row
 $('mill').scrollIntoView({block:'start'})
 function tick(){
 if(!t.stage){row=queue.shift();t.current++;[t.a,t.b,t.c,t.d,t.e]=row.values;t.crossing=performance.now()}
 if(++t.stage<4){
 if(t.full)practiceView();else if(t.stage===1)look('overview');else if(t.stage===3)look('inspection');else practiceView()
 t.timer=setTimeout(tick,1300);return
 }
 const {a,b,c,d,e}=t,x=[(a-180)/10,(b-20)/2,(c-40)/4,d-4,(e-40)/10,0,0,0],model=missions.find(q=>q.id==='1A')
 const y=model.model(x)+6*x[3]**2+3*x[4]**2+model.sd*gaussian(Math.random),u=gaussian(Math.random)*.5,w=gaussian(Math.random)*.5
 t.rows.push({x:t.vary.map(i=>x[i]),vary:t.vary.slice(),reject:y>=25,batch:t.batch,rep:row.rep,std:row.std,a,b,c,d,e,y,parts:[y+u,y+w,y-u-w]})
 t.stage=0
 if(queue.length)tick()
 else look(t.full?'plant':'overview')
 }
 tick()
}

function render(scroll=false){
 if(practice)return practiceView()
 save()
 html('tools',(s.phase!==4&&!s.testing?btn('practice',icon('play')+'Free practice','main'):'')+(s.phase!==4&&!s.testing?btn('createDesign','Create design','main')+btn('advanced','Advanced DOE'):'')+btn('missions',icon('grid')+'Missions')+select('mode','Coaching mode',modes,mode,true)+btn('advisor',icon('compass')+'Advisor')+soundButton())
 html('track',keys.map((k,i)=>'<div '+(s.phase===i?'aria-current="step"':s.phase>i?'class="done"':'')+'><span>'+pad(i+1)+'</span>'+k+'</div>').join(''))
 const meter=(ic,key,value)=>'<div>'+icon(ic)+'<div><small>'+key+'</small><b>'+value+'</b></div></div>'
 html('metrics',meter('plant','Northline Steel &amp; Tube',m.area)+meter('budget','Budget left',cash(m.budget-m.cost*s.used))+meter('clock','Time left',time(m.hours*60-s.used*m.minutes))+meter('box','Stock left',(m.material-m.per*s.used).toLocaleString()+' '+m.stock)+meter('sheet','Per trial',cash(m.cost)))
 $('desk').className=[0,4,7].includes(s.phase)?'':'wide'
 html('extra','')
 html('station',walkthrough()+[brief,frame,choose,build,floor,analysis,decide,confirm,debrief][s.phase]())
 feedback()
 if(s.phase===5)charts()
 if(s.phase===4&&!auto&&!trialStage)html('extra','<details class="plate"><summary>Mission run sheet · '+s.rows.length+' / '+booked()+' recorded</summary>'+sheet()+'</details>')
 if(s.phase===4&&matchMedia('(max-width:930px)').matches&&s.step==='adjust'&&!auto&&$('viewport').getBoundingClientRect().top<54)$('mill').scrollIntoView()
 html('foottools',btn('guide',icon('book')+'Field guide','flat')+btn('checklist',icon('download')+'Checklist','flat')+(booked()?btn('sheet',icon('sheet')+'Run sheet','flat')+btn('csv',icon('download')+'CSV','flat'):'')+btn('restart',icon('reset')+'Restart','flat'))
 if(!memory)$('foottools').insertAdjacentHTML('beforeend',note('Browser storage is disabled. Export before leaving.'))
 hud()
 if(scroll&&$('main').getBoundingClientRect().top<0)$('main').scrollIntoView()
}
function brief(){
 return heading(m.title)+(s.campaign?'':btn('exampleReport',icon('sheet')+' Explore sample analysis'))+'<p class="hero-copy">'+m.brief+'</p><div class="quote">'+m.ask+'<small>Elena Ruiz &nbsp;·&nbsp; Plant manager</small></div><div class="target"><span>'+m.response+'</span><b>'+esc(goal())+'</b></div>'+note('You lead continuous improvement. Each trial uses '+m.per+' '+m.stock+' and '+m.minutes+' minutes.')+(s.campaign&&id==='1A'?opening():foot(btn('lesson','Start mission '+icon('next'),'main fill')))
}
function lesson(){
 dialog('One-minute lesson',kicker(groups[id[0]]+' / '+families[id])+'<h3>When to use it</h3><p>'+m.why+'</p><h3>Where it falls short</h3><p>'+m.caution+'</p>'+call('<b>Common mistake</b><p>'+m.mistake+'</p>')+'<details><summary>Trial procedure</summary>'+guideHTML()+'</details>'+(mode==='Guided'&&!s.campaign&&s.phase===0?call('<b>Ready to test?</b><p>The crew has prepared a randomized '+families[id]+' plan and checked the reference gauge. Review the run sheet and sign off before running the mill. Your guided score covers execution through handover, excluding framing and design.</p>')+foot(main('assisted','Use prepared run sheet'),btn('frame','Design it myself')):foot(main('frame','Frame the problem'))))
}
function guideHTML(){return guide.map(([k,t])=>'<h3>'+k+'</h3><p>'+t+'</p>').join('')}
const interpretation={
 '1A':'Read the largest main effects first. A large effect is a lead for a follow-up trial. Check which interactions could produce the same pattern.',
 '1B':'Compare the linear and squared terms. A bend can make both extremes worse than the middle even when the low-to-high change is small.',
 '2A':'Look at speed × feed (AB). If the lines diverge, compare feed at each speed. Center runs can reveal overall curvature, but cannot identify which factor bends.',
 '2B':'Before the complementary half, AB and CD have the same contrast. Use the second half to distinguish the pairs before assigning a cause.',
 '2C':'Compare temperature across the six independent heats. Speed and quench flow vary within heats. The 24 pieces give only six independent temperature trials.',
 '2D':'Compare supplier and die combinations within each shift. Shift differences may include time effects because the roster sets their order.',
 '3A':'Use the contour lines to find a region that meets strength and energy limits. Check whether axial runs support the curvature near your choice.',
 '3B':'Start near the center and move along a contour. The three-factor corners were never run. Stay inside the supported region.',
 '4A':'Follow an edge of the blend triangle. Track which ingredient you replace and how the coating score changes at the midpoint.',
 '4B':'Compare the equal blend with the average of the pure components. A difference suggests blending effects. Check uncertainty before drawing conclusions.',
 '4C':'Trace the allowed edges of the blend. Compare the lowest-cost feasible point with a nearby blend that gives more margin above the quality limit.',
 '5A':'Compare signal-to-noise ratios across levels. Higher values indicate less relative scatter. Then check which settings bring the mean close to 80.',
 '5B':'Compare output across speeds. Seek a slope near 10 with a high signal-to-noise ratio. A single output value cannot demonstrate reliable tracking.'
}
// Optional practice is separate from the scored handover quiz.
const evidenceChecks={
 '1A':['Does a large screening effect prove a single cause?',false,'A screening contrast can include interactions. Challenge the likely cause in a follow-up experiment.'],
 '1B':['Can the low and high levels agree while the center performs better?',true,'Curvature can hide behind a small linear effect. Compare the middle with both ends.'],
 '2A':['Can an overall curvature test identify which of three controls bends?',false,'The common center compares against the corner average. Separate squared terms need more design points.'],
 '2B':['Can the original eight runs distinguish AB from CD?',false,'With D = ABC, multiplying C by D gives AB. The complementary half breaks that link.'],
 '2C':['Do four samples from the same heat count as four independent temperature trials?',false,'Temperature is set once for that heat. Its effect must be judged against heat-to-heat variation.'],
 '2D':['Could time of day help explain a shift difference?',true,'The roster fixes the order. Conditions can change with the shift even if supplier and die stay the same.'],
 '3A':['Can axial runs help separate the curvature of individual factors?',true,'Each axial point moves one factor away from the center while the others stay fixed.'],
 '3B':['Did this design directly test all three controls at their highest settings together?',false,'Each edge midpoint keeps one factor centered. A corner prediction would require extrapolation.'],
 '4A':['Can you increase binder while leaving both other percentages unchanged?',false,'The total must remain 100%. Interpret an increase as a substitution.'],
 '4B':['Is the average pure-component score a useful reference for the equal three-way blend?',true,'A linear blend predicts that average. A departure may indicate blending effects or random error.'],
 '4C':['Can the fitted pure-component score be treated as an observed recipe?',false,'Pure recipes violate the component bounds. Compare predictions within the feasible region.'],
 '5A':['Can a stable film still miss its thickness target?',true,'Low relative scatter does not guarantee a mean near 80. Check both.'],
 '5B':['Is a single pump output enough to verify performance across line speeds?',false,'Check the slope and scatter across the speed range and noise conditions.']
}
function evidencePractice(){
 const [question]=evidenceChecks[id]
 return '<div class="slab">'+kicker('Practice · unscored')+select('reasonCheck',question,[['','Choose…'],['yes','Yes'],['no','No']],s.answers.reasonCheck||'')+'<div id="reasonReply" role="status"></div></div>'
}
function readEvidence(){
 let finding=''
 if(robust()){
   const groups=fit.groups?.filter(g=>Number.isFinite(g.sn)).sort((a,b)=>b.sn-a.sn)
   if(groups?.length){
     const g=groups[0]
     finding='Highest observed S/N · '+fmt(g.sn)+' dB at '+settings(g.x)+'. '+(id==='5B'?'Slope '+fmt(g.slope):'Mean '+fmt(g.mean)+' '+m.unit)+'. Compare this with the target before selecting levels.'
   }
 }else{
   const term=fit.terms?.filter(t=>Number.isFinite(t.p)&&/^[A-Z²]+$/.test(t.name)).sort((a,b)=>a.p-b.p)[0]
   if(term){
     const names=[...new Set(term.name.match(/[A-Z]/g)||[])].map(l=>F[l.charCodeAt(0)-65]?.name).filter(Boolean)
     finding='Smallest available term p-value for '+m.response+' · '+term.name+' · '+names.join(' × ')+' · p '+(term.p<.0001?'&lt; 0.0001':'= '+fmt(term.p,4))+'. '+(term.p<.05?'This term warrants a closer look. Check the size of the change against the process target.':'This term does not clear the 5% threshold. Check whether the study could detect a meaningful change.')
   }else finding='Check error degrees of freedom before interpreting p-values. Without an error estimate, use effect sizes to plan follow-up trials.'
   if(mixture())finding='Observed coating scores span '+fmt(Math.min(...s.rows.map(r=>r.y)))+' to '+fmt(Math.max(...s.rows.map(r=>r.y)))+'. Check the cost of each promising blend.'
 }
 return note(interpretation[id])+note(finding)+note((robust()?'Review stability across noise conditions.':'Check residuals for drift in run order and changing spread across fitted values.')+' Mark the review box, then '+(surface()?'use the optimizer to compare feasible settings.':'select Choose settings.'))
}
function settingGuide(){
 const pp=predicted(),p=pp[0]
 if(pp.some(q=>q.extrapolation||!Number.isFinite(q.mean)))return note('This combination lacks model support. Return to a tested point before locking your recommendation.')
 const target=meets(m,p.mean,pp[1]?.mean)
 const edge=pp.some((q,j)=>[q.lo,q.hi].some(v=>Number.isFinite(v)&&!meets(m,j?p.mean:v,j?v:pp[1]?.mean)))
 return note('Target · '+esc(goal()))+note(!target?'The estimate misses the target. Change one setting and compare the prediction again.':edge?'The estimate meets the target, but a prediction interval crosses a limit. Look for more margin.':'The estimate meets the target. Check the available prediction intervals before confirming.')+
 note((mixture()?'Keep the blend at 100%. ':robust()?'Compare stability at settings that meet the target. ':'Retain both factors in an interaction you keep. ')+ 'Select the controls you can justify, then lock your recommendation.')
}
function confirmationGuide(){
 const r=result()
 if(!r)return note(s.testing?'Fresh stock is being measured.':'Run the confirmation sequence with the settings locked. Compare the new '+(id==='5B'?'slope':'average')+' with both the process target and the model prediction.')
 const valid=r.inside.every(v=>v===true)
 return note((r.pass?'The target was met. ':'The target was missed. ')+(valid?'The confirmation agrees with the model. ':r.inside.includes(false)?'The confirmation disagrees with the prediction. ':'There is insufficient information to verify the prediction. '))+
 note(r.pass&&valid?'Release with monitoring. Document the settings and assign the shift lead to track performance.':'Hold for investigation. Check the gauge, setup and stock before repeating the study. Document the hold and assign follow-up.')
}
function walkBody(){
 switch(s.phase){
 case 0:return note('Open the lesson and select Design it myself or Frame the problem. Your objective · '+esc(m.objective)+'.')
 case 1:return note('Choose the objective and measurement, check the gauge, then classify the variables. Each selection gives immediate feedback.')
 case 2:return note(m.why+' Choose the design and explain why it fits this process.')
 case 3:return note(detail()||m.why)+note('Reserve '+validation()+' confirmation runs separately. Check the five preparation items, select Run safety pilot, then Begin trials.')
 case 4:return note(s.alert?'Resolve the interruption before continuing.':s.step==='guard'?(s.rows.length?'Your measurement is in the run sheet. Repeat manually or auto-run the remaining trials.':'Choose Verify guards & test experiment to set up your first trial.'):s.step==='panel'?'Use Apply all target settings or set each control manually. Wait for Ready to run, then press Run mill. The three pieces count as one trial.':'Follow the station instructions and check each setting against the run sheet.')
 case 5:return readEvidence()+evidencePractice()
 case 6:return settingGuide()
 case 7:return confirmationGuide()
 case 8:return note(s.graded?'Use the score breakdown to pick one decision to revisit. Export the run sheet to compare the next shift.':m.caution+' Choose the answer you can defend from the study.')
 }
}
function walkthrough(){
 if(s.campaign||trialStage||auto)return ''
 const toggle=btn('walk',s.walk?'Hide walkthrough':'Guide me through Mission '+id,'','aria-pressed="'+!!s.walk+'"')
 if(!s.walk)return toggle
 return call('<div class="spread">'+kicker('Mission '+id+' · '+keys[s.phase])+toggle+'</div>'+walkBody()+'<div id="walkStatus" role="status"></div>')
}
function feedback(){
 const status=$('walkStatus')
 if(!status)return
 if(s.phase===5){
 const [,yes,reason]=evidenceChecks[id]
 const value=s.answers.reasonCheck
 const reply=$('reasonReply')
 const correct=value===(yes?'yes':'no')
 reply.className=correct?'good':'warn'
 reply.textContent=value?(correct?'✓ Correct. ':'Try again. ')+reason:''
 return
 }
 if(s.phase===7&&s.answers.release&&s.confirm.length){
 const r=result(),ok=r.pass&&r.inside.every(v=>v===true)
 status.textContent=s.answers.release===(ok?'0':'1')?'✓ Your decision matches the confirmation evidence.':'Recheck the target and the prediction before release.'
 return
 }
 if(![1,2].includes(s.phase))return
 const d=robust()?.1:m.sd*.15
 const rules=s.phase===2?{
 family:[id,families[id]+' · '+m.why],
 why:[id,reasons[id]+'.'],
 ...(robust()?{sn:['0',id==='5A'?'Use nominal-is-best for a fixed target.':'Use dynamic S/N to evaluate the slope across speeds.']}:{})
 }:{
 objective:['0',m.objective+'.'],
 response:['0','Measure '+m.response+' to check the target of '+goal()+'.'],
 gauge:['0','Q1 averages '+m.reference+' with range '+fmt(2*d,4)+'. Q2 bias is '+fmt(17*d/3,4)+', above the '+fmt(3*d,4)+' limit.']
 }
 if(s.phase===1)roleNames().forEach((name,i)=>{
 rules['role'+i]=[String(role(i)),['Control this setting through the trial plan.','Treat this source of variation as noise.','Hold the inspection method constant for comparable readings.','This setting changes between windows. Mark it Hard to change.'][role(i)]]
 if(F[i])rules['range'+i]=['1','Use the approved limits for this product.']
 })
 let count=0
 for(const [key,[answer,why]] of Object.entries(rules)){
 const field=$('station').querySelector('[data-key="'+key+'"]')
 if(!field)continue
 const correct=field.value===answer
 if(correct)count++
 const label='tip-'+key
 if(!$(label))field.insertAdjacentHTML('afterend','<small id="'+label+'" style="display:block;white-space:normal;max-width:32ch"></small>')
 field.setAttribute('aria-describedby',label)
 $(label).className=correct?'good':'warn'
 $(label).textContent=field.value?(correct?'✓ Correct. ':'Try again. ')+why:''
 }
 const total=Object.keys(rules).length
 status.textContent=count+' of '+total+' checks passed'+(count===total?' · '+(s.phase===1?'Review variables':'Submit plan'):'')
}
function frame(){
 const extra=id==='1A'&&!s.campaign?select('n','Suspected factors',[8,9,10,11],F.length):''
 const ref=m.reference,delta=robust()?.1:m.sd*.15
 return heading('Define a good part')+btn('gage:0','Run crossed Gage R&R exercise')+'<div class="split"><div><p>'+m.brief+'</p>'+choices('objective','Business objective',[m.objective,'Maximize output regardless of rejects','Reduce only the cycle time'])+choices('response','Primary measurement',[m.response,'Minutes per meeting','Shift output'])+
 '<div class="slab"><h3>Gauge check</h3><p>Reference '+ref+' '+m.unit+'. Accept bias and range up to '+fmt(3*delta,4)+' each.</p>'+
 table(['Gauge','Three readings'],[['Q1',[-1,1,0].map(d=>fmt(ref+d*delta,4)).join(' · ')],['Q2',[5,6,6].map(d=>fmt(ref+d*delta,4)).join(' · ')]])+
 choices('gauge','Release for trials',['Q1','Q2','Both'])+note('A quick bias and repeatability check. A full gauge R&amp;R also needs parts and operators.')+'</div>'+extra+'</div><div><h3>Set the operating envelope</h3>'+note('Assign each variable. '+(id==='2D'?'Shift is a scheduled window. ':id==='2C'?'Temperature requires a full heat reset. ':'')+'Use the validated limits for this product. Other limits require a separate qualification.')+
 table(['Variable','Role','Approved range'],shuffle(roleNames().map((n,i)=>{
 const f=F[i],levels=id==='3A'&&f?[-(8**.25),0,8**.25].map(z=>actual(f,z)):f?.levels
 return [n,select('role'+i,n+' role',[['','Choose…'],...roles.map((t,j)=>[j,t])],s.answers['role'+i]??'',true),f?select('range'+i,n+' limits',[['','Set limits'],[1,(typeof levels[0]==='string'?levels.filter(z=>z!=='—').join(' / '):levels[0]+' – '+levels[2]+' '+f.unit)],[0,'Beyond limits']],s.answers['range'+i]??'',true):'—']
 }),s.seed))+
 hint('Controls vary by run. Noise varies outside the plan. Hold the inspection method fixed. A whole heat or shift restricts the order of changes.')+'</div></div>'+foot(main('reviewFrame','Review variables'),btn('lesson','Lesson'))
}
function checkFrame(){
 const a=s.answers,bad=[]
 for(const k of ['objective','response','gauge'])if(a[k]!=='0')bad.push(k)
 roleNames().forEach((name,i)=>{if(a['role'+i]!==String(role(i))||i<F.length&&a['range'+i]!=='1')bad.push(name)})
 if(bad.length){loss('Framing errors',3);tell(mode==='Expert'?'Plan incomplete or out of limits.':('Review '+bad.join(', ')));save();return}
 go(2)
}
function choose(){
 return heading('Choose the experiment')+'<div class="split"><div><p class="hero-copy">'+m.objective+'.</p><p>'+m.brief+'</p>'+hint(m.why)+note('Reserve independent confirmation trials. The mission compares your design with the one approved by the plant team.')+'</div><div class="slab">'+select('family','Design family',[['','Choose…'],...Object.entries(families),['ofat','One factor at a time']],s.answers.family)+
 select('why','Justification',[['','Choose…'],...shuffle([id,...shuffle(Object.keys(reasons).filter(k=>k!==id),s.seed).slice(0,3)],s.seed+17).map(k=>[k,reasons[k]])],s.answers.why)+(robust()?choices('sn','Signal-to-noise measure',[id==='5A'?'Nominal is best · mean² / variance':'Dynamic · slope² / residual MSE','Larger is better','Smaller is better']):'')+foot(main('design','Submit plan'))+'</div></div>'
}
function design(){
 if(!s.answers.family||!s.answers.why)return tell('Select a design and justification.')
 if(robust()&&s.answers.sn!=='0'){loss('Incorrect S/N',5);save();return tell('Review the objective and select the appropriate signal-to-noise measure.')}
 if(s.answers.family!==id||s.answers.why!==id){
 const one=s.answers.family==='ofat'
 loss(one?'One factor at a time':'Design choice',one?15:5);save()
 return dialog('Plan review',call(one?'One factor at a time can miss interactions and wastes comparisons.':'This combination does not address the agreed objective within the trial constraints.')+(mode==='Expert'?'':'<p>'+m.why+'</p>')+btn('close','Revise'))
 }
 s.plan=plan();go(3)
}
function plan(){
 let rows=engine().design(id,s.opts)
 if(s.campaign?.carried){
 const prior=s.rows.map(({x,std,block})=>({x,std,block}))
 const fresh=rows.filter(r=>r.std>8)
 return prior.concat(s.opts.random?shuffle(fresh,s.seed+s.used):fresh)
 }
 let blocks=[...new Set(rows.map(r=>r.block))]
 if(!s.opts.random)return rows
 if(id==='3A'){
 // Randomize the original factorial and the augmentation separately. Share centers across windows.
 const base=rows.filter(r=>(r.std-1)%(14+s.opts.centers)<8||(r.std-1)%(14+s.opts.centers)===14)
 return [...shuffle(base,s.seed+1),...shuffle(rows.filter(r=>!base.includes(r)),s.seed+2)]
 }
 if(id==='2C'||robust())blocks=shuffle(blocks,s.seed)
 return blocks.flatMap(b=>shuffle(rows.filter(r=>r.block===b),s.seed+b*237))
}
const limits=()=>['1A','1B','2A','2B'].includes(id)
const detail=()=>s.campaign&&id==='2A'?'Eight full-factorial corners. No pure error yet. Carry all eight into the response surface to estimate curvature.':({
 '1A':s.opts.fold?'Mirrored foldover. Main effects separate from all two-factor terms.':'Nonregular screen. Main effects are mutually orthogonal, with partial aliases of ±⅓ against other pairs.',
 '1B':'13 base runs. Six linear terms and the predeclared power and angle squares. No single regular resolution.',
 '2A':'Full 2³. All corner effects separate. Centers test overall curvature.',
 '2B':s.opts.fold?'Both fractions. All six pairs separate.':'Resolution IV · D = ABC · AB = CD · AC = BD · AD = BC. Reserve eight more runs to separate pairs.',
 '2C':'Six independent heats × four subplots. Randomize temperatures by heat and controls within heat.',
 '2D':'Three windows per shift. Nine supplier–die combinations per window in randomized order. The shifts follow the roster.'
})[id]||m.detail
function build(){
 const o=s.opts,n=booked()-s.rows.length,left=remaining(n+validation())
 const fixed=split()||robust()||s.campaign||id==='2B'
 const breakdown=id==='2A'?('8 corners × '+o.reps+' replicates + '+o.centers+' total centers'):id==='2C'?'6 heats × 4 subplots':id==='2D'?'6 shift windows × 9 combinations':robust()?'9 control settings × '+cycles()+' observations':s.campaign?.carried?'20 surface runs less 8 reused corners':(n/o.reps)+' runs × '+o.reps+' complete design sets'
 return heading('Plan runs and replicates')+call('<b>'+breakdown+' = '+n+' experimental runs</b><p>Reserve '+validation()+' confirmation runs separately. Total needed · '+(n+validation())+' of '+remaining(0)+' available slots.</p>'+note(replicateHelp)+(fixed?note('This scenario fixes the number of design sets because of its scheduled trial windows or noise array.'):' '))+showPower()+btn('gage:0','Check Gage R&R')+'<div class="split"><div>'+kicker(families[id])+'<p>'+detail()+'</p>'+note(path(id)+' › '+families[id])+
 '<div class="grid">'+select('reps','Independent design replicates',fixed?[1]:[1,2],o.reps)+
 (!s.campaign&&(id==='2A'||id[0]==='3')?select('centers',id==='2A'?'Total center runs':'Centers per replicate',id==='2A'?(o.blocks===2?[2,4,6]:[2,3,4,5,6]):[3,4,5,6],o.centers):'')+
 (s.campaign||robust()?note('Three independent confirmation sets reserved.'):select('confirmN','Independent confirmations',[2,3,4,5],confirmN()))+
 (limits()?select('blocks','Material blocks',o.reps===1?[1]:[1,2],o.blocks):note(split()?'Grouped by window.': 'Fixed structure for this study.'))+
 (id==='3A'?select('face','Axial distance',[[0,'Rotatable · 1.682'],[1,'Face centered · 1']],+o.face):'')+'</div>'+
 check('random','Randomize within permitted groups',o.random)+
 (id==='1A'&&!s.campaign?check('fold','Include mirrored runs',o.fold):'')+
 call('<b>'+n+' runs · '+cash(n*m.cost)+' · '+time(n*m.minutes)+' · '+n*m.per+' '+m.stock+'</b><p class="'+(left<0?'warn':'')+'">Including confirmation, '+(left>=0?left+' spare trial slots remain.':'the plan exceeds capacity by '+(-left)+' slots.')+'</p>')+
 checklist.slice(0,5).map((t,i)=>check('c'+i,t,s.checks[i])).join('')+foot(main('pilot','Run safety pilot',left<0),btn('sheet','Print sheet'),btn('csv','CSV'))+
 '</div><div><div class="spread"><h3>Run sheet</h3>'+btn('sort',sorted?'Show run order':'Show standard order')+'</div>'+sheet()+note('The pilot uses reserved setup stock and time. Each run is a fresh reset with three sample pieces. Replicates repeat the complete design. Center points are counted separately where adjustable.')+'</div></div>'
}
function pilot(){
 if(checklist.slice(0,5).some((t,i)=>!s.checks[i]))return tell('Obtain the five preparation sign-offs first.')
 if(!s.opts.random)loss('Fixed run order',10)
 s.checks[5]=true
 const risk=s.plan.reduce((a,b)=>b.x.reduce((z,v)=>z+v,0)>a.x.reduce((z,v)=>z+v,0)?b:a)
 s.eventAt=s.rows.length+2+(s.seed+s.used)%(booked()-s.rows.length-2);s.eventType=(s.seed%3===0&&id!=='2A'&&id!=='2D')?1:s.seed%3
 s.phase=4;prepare();$('main').scrollIntoView()
 dialog('Pilot cleared',kicker('Setup stock · QA release')+'<p>The crew tested a high-load combination with all guards verified.</p>'+call(settings(risk.x))+'<p>Stable readings. Stop on an interlock, a lot mismatch or a missing sample. The approved settings are now locked.</p>'+main('close','Begin trials'))
}

function look(camera){
 cam=camera;factory?.focus(cam);hud()
}
let millState={},audioAttempt=0
function soundButton(){
 return btn('audio',icon(muted?'mute':'sound')+(muted?' Sound off':' Sound on'),muted?'':'chosen','aria-pressed="'+(!muted)+'" aria-label="Mill sound"')
}
function syncSound(state){
 millState=state
 audioMix?.update(state,!muted&&!document.hidden)
}
document.addEventListener('visibilitychange',()=>syncSound(millState))
window.addEventListener('pagehide',()=>audioMix?.update(millState,false))
window.addEventListener('pageshow',()=>syncSound(millState))
async function soundSwitch(){
 const attempt=++audioAttempt
 muted=!muted
 const refresh=()=>{
  const button=document.querySelector('#tools [data-act="audio"]')
  if(!button)return
  button.innerHTML=icon(muted?'mute':'sound')+(muted?' Sound off':' Sound on')
  button.setAttribute('aria-pressed',String(!muted))
  button.classList.toggle('chosen',!muted)
 }
 refresh()
 try{
  if(!muted){
   if(!audioMix||!sound||sound.state==='closed'){
    sound=new (window.AudioContext||window.webkitAudioContext)()
    audioMix=millAudio(sound)
   }
   await sound.resume();$('toast').textContent=''
  }
  if(attempt===audioAttempt)syncSound(millState)
 }catch{
  if(attempt!==audioAttempt)return
  muted=true;refresh();sound?.close().catch(()=>{});audioMix=null
  $('toast').textContent='Mill audio unavailable. Check browser sound permissions.'
 }
}
function levels(i){
 const f=F[i]
 if(!run())return []
 if(id==='2C'&&i===0||id==='2D'&&i===2)return [run().x[i]]
 if(mixture())return [...new Set(s.plan.map(r=>r.x[i]))].sort((a,b)=>a-b)
 return [...new Set(s.plan.map(r=>r.x[i]))].sort((a,b)=>a-b)
}
function hud(){
 if(practice)return practiceView()
 if(!s||!F)return
 const running=trialStage?stages.slice(1,4).includes(trialStage):s.phase===4&&['warm','discard','sample'].includes(s.step)||s.phase===7&&s.testing
 const unsafe=s.phase===4&&!!s.alert
 const reject=!!(s.phase===4&&(s.measured?.reject||s.fault))
 const values={},z=s.phase===4?s.settings:s.phase===7?s.choice:[]
 F.forEach((f,i)=>{if(z?.[i]!=null)values[f.key]=actual(f,z[i])})
 const reading=s.phase===4&&s.measured?fmt(s.measured.y,2)+' '+m.unit:''
 factory?.update({processStage:0,rate:trialStage||s.step==='panel'?rate:1,inspect:trialStage===stages[4]?cycleStart:0,crossing,change:running?null:change,running,unsafe,reject,step:s.step,values,reading})
 html('cam','<span><i class="led '+(unsafe||reject?'red':'')+'"></i> '+(factory?.mode||'')+' &nbsp; / &nbsp; '+cameras[cam]+'</span>'+btn('expand',icon('expand'),'','aria-label="Expand mill view"'))
 html('cameraBar',btn('cam:overview','Overview',cam==='overview'?'chosen':'')+btn('cam:plant','Plant',cam==='plant'?'chosen':'')+select('camera','Camera',Object.entries(cameras),cam,true)+btn('cam:'+gauge(),'Gauge')+btn('cam:lab','Lab','optional')+crewNote())
 let panel=''
 const i=s.active,f=F[i]
 if(trialStage)panel=trialStage+(s.measured?' · '+reading+' '+m.unit:'')+'<progress max="5" value="'+(stages.indexOf(trialStage))+'"></progress>'
 else if(unsafe)panel='<span style="color:#ffae86">STOP &nbsp;·&nbsp; '+s.alert+'</span>'
 else if(s.phase===4&&s.step==='adjust'&&f&&focus(i)===cam&&run()){
 const v=s.settings[i],cur=v==null?'—':actual(f,v)
 panel='<div>'+letter(i)+' / '+f.name+' &nbsp; · &nbsp; Set '+actual(f,run().x[i])+' '+f.unit+'</div><div class="display"><span class="dial" style="transform:rotate('+((v||0)*64)+'deg)"></span>'+cur+' '+f.unit+'</div><div class="row">'+levels(i).map(l=>btn('set:'+l,actual(f,l),v!=null&&equal(l,v)?'chosen':'')).join('')+btn('apply',icon('tick')+' Apply')+'</div>'
 }else if(s.phase===4&&(s.fault||s.measured||running)){
 panel=(s.fault?'<span style="color:#ffae86">'+s.fault+'</span> · ':'')+(s.measured?reading+' '+m.unit+' · '+(reject?'HOLD':'PASS'):auto?'AUTO · '+s.rows.length+' / '+booked():running?'LINE RUNNING':'HOLD')
 }else if(s.phase===7&&s.testing)panel='INDEPENDENT CONFIRMATION'
 else if(cam!=='overview'&&cam!=='plant')panel=F.filter(f=>f.machine===cam).map(f=>f.name+' '+(values[f.key]??'—')+' '+f.unit).join(' · ')||'Station ready'
 html('instrument',panel?'<div>'+panel+'</div>':'')
}
function prepare(){
 change=null;
 s.step='guard';s.active=0;s.fault='';s.settings=F.map(()=>null);s.measured=null;s.memo='';s.alert=''
 if(s.rows.length===s.eventAt&&!s.eventDone){s.alert=['Die fracture','Incoming lot change','Missing sample'][s.eventType];auto=false}
 look(focus(0));render()
}
function floor(){
 const row=run()
 if(!row)return '<p>Checking run log…</p>'
 const name=sampleId(s.rows.length+1)
 const title=kicker('Trial '+(s.rows.length+1)+' of '+booked()+' &nbsp; · &nbsp; '+clock())+'<progress max="'+booked()+'" value="'+s.rows.length+'"></progress>'
 if(trialStage)return title+runningPanel()
 if(s.step==='exhausted')return title+heading('Capacity exhausted')+call('The remaining trials exceed the approved resources. Export the log before starting a new shift.')+btn('restart','Restart')
 if(s.alert)return title+'<h2 class="warn">'+s.alert+'</h2>'+call(s.alert==='Safety interlock'?'Start prevented. Have the authorized operator verify guards and lockout clearance before resetting.':s.eventType===0?'Quality isolated the worn die. Replace it to the qualified specification and recheck the first article.':s.eventType===1?'Stores delivered another lot. Keep lots within their planned blocks. An unplanned switch can confound the comparison.':'A label is missing. Quarantine the piece and repeat this run before advancing.')+foot(main('resolve',s.alert==='Safety interlock'?'Reset interlock':['Replace and verify','Restore booked lot','Repeat missing run'][s.eventType]||'Reset interlock'),btn('ignore','Continue anyway'))
 const i=s.active,step=s.step
 let task=''
 if(step==='guard'){
 task=recent()+'<h3>Release the line</h3>'+note('Confirm guards are closed and the authorized operator has cleared the lockout. Reset all settings for this run.')+
 foot(main('panel','Verify guards & test experiment'),btn('guard','Manual step-by-step'),btn('unsafe','Start unchecked','flat'))
 }else if(step==='panel')task=missionControls(row)
 else if(step==='adjust'){
 task='<h3>'+F[i].name+' · '+cameras[focus(i)]+'</h3>'+note('Use the control on the machine view. Match the run sheet and apply each setting.')+(cam!==focus(i)?btn('focus:'+i,'Open control'):'')+
 table(['Set point','Plan','Actual'],F.map((f,j)=>[btn('focus:'+j,letter(j)+' · '+f.name,j===i?'chosen':''),actual(f,row.x[j])+' '+f.unit,s.settings[j]==null?'—':'<span class="'+(equal(s.settings[j],row.x[j])?'good':'warn')+'">'+actual(f,s.settings[j])+'</span>']))
 }else if(step==='start')task='<h3>Verify the set points</h3><p>'+settings(s.settings)+'</p>'+foot(main('start','Start line'),btn('focus:0','Edit settings'))
 else if(step==='warm')task='<h3>Stabilizing…</h3><p>Wait for steady state. Startup transients bias the readings.</p>'+btn('early','Sample early')
 else if(step==='discard')task='<h3>Clear startup stock</h3>'+foot(main('discard','Discard startup pieces'),btn('early','Keep startup pieces'))
 else if(step==='sample')task=(robust()?'<h3>Label the coupon</h3>':'<h3>Collect three labelled pieces</h3>')+note(robust()?'Read three positions on the coupon. Their mean is one observation.':'Take consecutive pieces after stabilization. Their mean is one trial result.')+main('sample','Take samples')
 else if(step==='measure')task='<h3>'+m.response+'</h3>'+main('measure','Measure all three')
 else if(step==='record'){
 const r=s.measured
 task=table(['Piece 1','Piece 2','Piece 3'],[r.samples.map(v=>fmt(v))])+'<div class="target">'+m.response+'<b>'+fmt(r.y)+' '+m.unit+'</b></div>'+(m.response2?'<p>'+m.response2+' '+fmt(r.y2)+' '+m.unit2+'</p>':'')+
 '<label class="field">Operator note<input maxlength="160" data-key="memo" placeholder="Record any unusual condition" value="'+esc(s.memo)+'"></label>'+main('record',s.fault?'Quarantine and repeat':'Record result')
 }
 return title+'<h2>'+name+'</h2>'+note('Standard '+row.std+' · '+(split()?'Window ':robust()?'Control group ':'Block ')+row.block+' · '+operator(row))+
 (row.noise?note(noiseText(row)):'')+(s.fault?'<p class="warn">'+s.fault+'. This trial must be repeated.</p>':'')+task+(step==='guard'?speeds()+foot(btn('fast',icon('play')+' Verify guards & auto-run remaining','fill'))+note('Automatic mode follows the run sheet and stops for exceptions.'):'')
}
function operator(row){return row.noise?(row.noise[2]===1?'A. Chen':'R. Cole'):id==='2D'?row.x[2]===1?'A. Chen · Night':'R. Cole · Day':row.block%2?'R. Cole':'A. Chen'}
const noiseText=r=>'Coil '+fmt(3+r.noise[0]*.2)+' mm · '+(25+10*r.noise[1])+' °C'+(id==='5B'?' · Signal '+r.signal+' m/min':'')
function measure(row,x,k,confirming=false,fault=''){
 const rand=random(s.seed+7907*(k+1)+(confirming?99741:0))
 const blockSD=id==='2C'?3:id==='2D'?.12:0
 const common=blockSD*gaussian(random(s.seed+45121*(confirming?100+k:row.block)))
 const lot=!confirming&&s.opts.blocks>1?(row.block===1?-1:1)*m.sd:0
 const drift=!confirming&&!s.opts.random?m.sd*(robust()?m.model(x,row):1)*4*(k/booked()-.5):0
 const bias=fault.includes('Startup')?m.sd*(robust()?m.model(x,row):1)*4:0
 const base=m.model(x,row)+common+lot+drift+bias
 const y=base+m.sd*gaussian(rand)*(robust()?base:1)
 const delta=m.sd*(robust()?base:1)*.25
 const a=gaussian(rand)*delta,b=gaussian(rand)*delta
 const samples=[y+a,y+b,y-a-b]
 const y2=m.model2?m.model2(x)+gaussian(rand)*(m.sd2||0):null
 return {...row,x:[...x],planned:row.x,y:avg(samples),y2,samples,time:stamp(k*m.minutes),operator:operator(row),reason:fault,reject:!meets(m,id==='5B'?y/row.signal:y,y2)}
}
function stop(){clearInterval(liveTimer);settling=false;pausing=false;change=null;trialStage='';crossing=null;clearTimeout(timer);auto=false}
function record(){
 const r={...s.measured,note:s.memo,order:s.rows.length+1}
 s.used++;s.log.push(r)
 if(!s.fault){s.rows.push(r);if(!auto)s.manual++}
 if(s.rows.length===booked()){stop();s.measured=null;fitData();go(5);return}
 if(remaining(booked()-s.rows.length)<0){stop();s.alert='Capacity exhausted';s.step='exhausted';render();return}
 if(auto&&!pausing&&s.rows.length!==s.eventAt){advance();return}
 stop();prepare()
}
function advance(){
 if(!auto)return
 s.settings=[...run().x];s.measured=null;s.memo='';s.step='panel';s.fault=''
 adjustStation(focus(0),'Setup','Applying run sheet')
 timedRun()
}
function deviation(reason){
 s.fault=s.fault||reason
 loss('Execution deviation',5);save()
}
function execute(cmd,v){
 if((trialStage||auto)&&cmd!=='pause')return
 switch(cmd){
 case 'rate':rate=+v;if(s.step==='panel')settle();break
 case 'panel':s.step='panel';look(focus(0));break
 case 'applyTargets':{
 if(s.step!=='panel'||s.alert||!run())return
 const i=run().x.findIndex((v,j)=>s.settings[j]==null||!equal(v,s.settings[j]))
 if(i<0)return
 s.settings=[...run().x];s.active=i
 adjustStation(focus(i),'Setup','Applying targets')
 look(focus(i));settle()
 render()
 $('setupState').scrollIntoView({block:'center'})
 return}
 case 'dial':{
 if(s.step!=='panel')return
 const [i,j]=v.split('-').map(Number),z=levels(i)[j],f=F[i]
 s.settings[i]=z;s.active=i;settle()
 adjustStation(f.machine,f.name,actual(f,z)+' '+f.unit);look(f.machine)
 break}
 case 'millRun':return timedRun()
 case 'guard':s.step='adjust';look(focus(s.active));break
 case 'unsafe':s.alert='Safety interlock';loss('Bypassed checks',8);s.log.push({...run(),order:s.rows.length+1,time:clock(),reason:s.alert,y:null});break
 case 'ignore':loss('Ignored line stop',7);tell('Line interlocked. Resolve the exception before continuing.');break
 case 'resolve':
 if(s.step==='exhausted')return
 if(s.alert!=='Safety interlock')s.eventDone=true
 s.log.push({...run(),order:s.rows.length+1,time:clock(),reason:s.alert+' · cleared',y:null})
 s.alert='';break
 case 'focus':s.active=+v;s.step='adjust';look(focus(+v));break
 case 'set':s.settings[s.active]=+v;adjustStation(cam,F[s.active].name,actual(F[s.active],+v)+' '+F[s.active].unit);break
 case 'apply':{
 const i=s.active
 if(s.settings[i]===null)return tell('Select a value on the control first.')
 const next=s.settings.findIndex(z=>z===null)
 if(next<0){s.step='start';break}
 s.active=next;look(focus(next));break}
 case 'start':
 if(surface()&&!supported(id,s.settings,s.plan))return tell('Interlock. Restore a feasible trial inside the validated region.')
 if(mixture()&&!equal(s.settings.reduce((a,b)=>a+b),1))return tell('The scales must total 100%.')
 if(s.settings.some((z,i)=>!equal(z,run().x[i])))deviation('Off-sheet setting')
 s.step='warm'
 timer=setTimeout(()=>{s.step='discard';render()},1800);break
 case 'early':clearTimeout(timer);deviation('Startup contamination');s.step='sample';break
 case 'discard':s.step='sample';break
 case 'sample':s.step='measure';look(gauge());break
 case 'measure':s.measured=measure(run(),s.settings,s.used,false,s.fault);s.step='record';break
 case 'record':return record()
 case 'fast':if(s.step==='guard'&&!s.alert){auto=true;advance();$('mill').scrollIntoView({block:'start'})}return
 case 'pause':if(auto){pausing=true;html('station',floor());refreshCycle()}return
 }
 render()
}
function sheet(){
 const rows=s.plan.map((r,i)=>({...r,i}))
 if(sorted)rows.sort((a,b)=>a.std-b.std)
 return table(['RunOrder','StdOrder','Point type',robust()?'Inner group':split()?'Window':'Blocks',...F.map((f,i)=>letter(i)+' · '+f.name+'<small>'+f.unit+'</small>'),...(robust()?['Noise / signal']:[]),m.response,...(m.response2?[m.response2]:[])],rows.map(r=>[r.i+1,r.std,point(id,r.x),r.block,...r.x.map((v,i)=>actual(F[i],v)),...(robust()?[noiseText(r)]:[]),fmt(s.rows[r.i]?.y),...(m.response2?[fmt(s.rows[r.i]?.y2)]:[])]))
}
function exportCSV(){
 if(s.campaign)return historyCSV(s)
 const heads=['Status','RunOrder','Label','StdOrder','PtType','Blocks','Time','Operator',...F.map(f=>'Planned '+f.name),...F.map(f=>f.name+' '+f.unit),...F.map((f,i)=>letter(i)+' coded'),...(robust()?['Thickness mm','Ambient C','Operator code','Signal']:[]),'Sample 1','Sample 2','Sample 3',m.response+' '+m.unit,...(m.response2?[m.response2+' '+m.unit2]:[]),'Event','Notes']
 const rows=[...s.log,...s.plan.slice(s.rows.length).map((r,i)=>({...r,pending:true,order:s.rows.length+1+i})),...s.confirm.map((r,i)=>({...r,confirm:true,order:i+1}))]
 saveFile('Northline-'+id,[heads,...rows.map(r=>[r.confirm?'Confirmation':r.pending?'Planned':r.reason?'Excluded':'Accepted',r.order,(r.confirm?'C-':'')+sampleId(r.order),r.std,r.confirm?'Confirmation':typeCode(r.planned||r.x),r.block,r.time,r.operator,...(r.planned||r.x).map((v,i)=>actual(F[i],v)),...F.map((f,i)=>r.y==null?'':actual(f,r.x[i])),...F.map((f,i)=>r.y==null?'':r.x[i]),...(robust()?[3+r.noise[0]*.2,25+10*r.noise[1],r.noise[2],r.signal]:[]),...(r.samples||['','','']),r.y,...(m.response2?[r.y2]:[]),r.reason,/^[\s=+@-]/.test(r.note||'')?"'"+r.note:r.note])])
}

function fitData(){
 fit=engine().analyze(id,s.rows)
 fit2=m.response2?engine().analyze(id,s.rows.map(r=>({...r,y:r.y2}))):null
}
function canFold(){
 return foldable()&&!s.opts.fold&&remaining((id==='1A'?12:8)*s.opts.reps+validation())>=0
}
function augment(){
 if(!canFold())return
 const extra=s.plan.map((r,i)=>({...r,std:booked()+i+1,x:r.x.map((v,j)=>id==='1A'||j===3?-v:v)}))
 s.plan.push(...(s.opts.random?shuffle(extra,s.seed+91):extra))
 s.opts.fold=true;s.choice=null;s.selected=[];s.checks.residual=false
 s.phase=4;prepare();$('main').scrollIntoView()
}
function analysis(){
 const missing=booked()-s.rows.length
 return heading('Read the evidence')+foot(btn('session',icon('sheet')+' Open statistical workspace','main'))+recent()+note(path(id,'Analyze')+' · '+s.rows.length+' accepted · '+missing+' missing · '+(s.log.length-s.rows.length)+' exceptions')+
 (issues().length?'<details><summary>Shift log</summary>'+call(issues().map(esc).join(' · '))+'</details>':'')+
 (foldable()&&!s.opts.fold?call(detail()+' '+(canFold()?btn('augment',id==='1A'?'Add mirrored screen · 12 runs':'Add complementary half · 8 runs'):'No spare capacity for the second fraction.')):'')+
 (!s.opts.random?call('Fixed order exposed the trials to progressive tool drift. Review the residuals in run order.'):'')+
 check('residual',robust()?'I reviewed the noise response and stability.':'I reviewed residuals, uncertainty and any limits on interpretation.',s.checks.residual)+'<div id="report"></div>'+moreAnalysis()+foot(s.campaign&&!surface()?main('planWindow','Choose next study'):main('decide','Choose settings'),btn('csv','Export data'))
}
function charts(){
 if(robust())return renderRobust($('report'),m,s.rows,fit)
 if(surface())return renderSurface($('report'),{...m,confirmN:confirmN()},s.rows,fit,fit2,initChoice)
 renderAnalysis($('report'),{...m,factors:F},s.rows,fit)
}
function best(){
 const values=F.map((f,i)=>[...new Set(s.rows.map(r=>r.x[i]))])
 const candidates=[]
 function visit(x){
 if(x.length<F.length){for(const v of values[x.length])visit([...x,v]);return}
 const p=fit.predict(x,confirmN())
 if(p.mean==null)return
 if(robust()){candidates.push({x,y:p.mean,sn:p.sn,score:(meets(m,p.mean)?0:1000)-p.sn});return}
 candidates.push({x,y:p.mean,score:id==='2B'?-p.mean:id==='2C'?Math.abs(p.mean-205):p.mean})
 }
 visit([])
 return candidates.sort((a,b)=>a.score-b.score)[0]
}
function initChoice(x){
 if(!s.checks.residual)loss('Skipped diagnostics',5)
 s.choice=x||s.choice||s.rows[0].x.slice()
 if(!surface())s.best=best()
 else s.minimum=objectiveMinimum(id,s.rows,fit,fit2)
 go(6)
}
function predicted(){return [fit.predict(s.choice,confirmN()),...(fit2?[fit2.predict(s.choice,confirmN())]:[])]}
function predictionView(){
 const pp=predicted()
 return table(['Response','Estimate','95% prediction interval'],pp.map((p,i)=>[i?m.response2:robust()&&id==='5B'?'Slope':m.response,fmt(p.mean),p.lo==null?(i===1&&mixture()?'Exact':'Unavailable'):fmt(p.lo)+' to '+fmt(p.hi)]))+
 note((robust()?'Three fresh balanced cycles. Approximate additive-model interval. ':'For the average of '+confirmN()+' independent confirmations. ')+(pp[0].mean==null?'Unsupported combination. Choose a setting in the design.':pp[0].lo==null?'No independent error estimate.':'Intervals assume the fitted model is appropriate.'))+
 (pp[0].sn!=null?note('Predicted S/N '+fmt(pp[0].sn)+' dB'):'')
}
function decide(){
 const c=s.choice
 const fields=F.map((f,i)=>{
 const z=[...new Set(s.rows.map(r=>r.x[i]))].sort((a,b)=>a-b)
 return select('z'+i,letter(i)+' · '+f.name,[...z.map(v=>[v,actual(f,v)+' '+f.unit]),...(!z.includes(c[i])?[[c[i],actual(f,c[i])+' '+f.unit]]:[]),['outside','Beyond trial range']],c[i])
 }).join('')
 const evidence=fit.terms?.filter(t=>t.name!=='Constant'&&!t.name.startsWith('Block'))||[]
 return heading('Recommend a setting')+'<div class="split"><div><h3>Which factors matter?</h3>'+note('Select the controls you would retain. Include parents of important interactions and squares. Scoring compares your choices with the simulated process.')+
 F.map((f,i)=>check('pick'+i,letter(i)+' · '+f.name,s.selected.includes(letter(i)))).join('')+
 (foldable()&&!s.opts.fold?check('alias','These estimates may be confounded. Test competing explanations before a permanent change.',s.checks.alias):'')+
 (evidence.length?'<details><summary>Review estimates</summary>'+table(['Term','Coefficient','p'],evidence.map(t=>[t.name,fmt(t.b),fmt(t.p,4)]))+'</details>':'')+'</div>'+
 '<div class="slab"><h3>Target &nbsp;·&nbsp; '+esc(goal())+'</h3><div class="grid">'+fields+'</div>'+
 (id==='2A'?note('Use a complete corner or the common center.'):id==='2B'&&!s.opts.fold?note('Stay on D = ABC, or return to analysis and augment.'):mixture()?note('Components must total 100%. Use the optimizer for interpolated blends.'):'')+
 predictionView()+(surface()?note('Aim within 2% of the lowest feasible fitted cost or energy. Leave some margin for variation.'):id[0]==='1'?note('Screening predictions are provisional. Confirm untried combinations independently.'):'')+(mode==='Guided'&&s.best?btn('suggest','Try best predicted combination'):'')+'</div></div>'+
 foot(main('lock','Lock recommendation'),btn('analysis','Return to analysis'))
}
function lock(){
 const p=predicted()[0]
 if(!Number.isFinite(p.mean)||p.extrapolation||surface()&&!supported(id,s.choice,s.rows)){loss('Extrapolation',15);save();return tell('Outside the supported region. Revise settings or augment the design.')}
 if(foldable()&&!s.opts.fold&&!s.checks.alias)loss('Ignored aliasing',15)
 if(!s.selected.length)return tell('Select the factors to retain.')
 look(focus(0));go(7)
}
function result(){
 if(!s.confirm.length)return null
 const summaries=robust()?[1,2,3].map(b=>tag.summarize(id,s.confirm.filter(r=>r.block===b))):[]
 const y=robust()?avg(summaries.map(r=>id==='5B'?r.slope:r.mean)):avg(s.confirm.map(r=>r.y)),y2=fit2?avg(s.confirm.map(r=>r.y2)):null
 const inside=predicted().map((p,i)=>mixture()&&i===1?equal(y2,p.mean):p.lo==null?null:(i?y2:y)>=p.lo&&(i?y2:y)<=p.hi)
 return {y,y2,inside,summaries,pass:meets(m,y,y2)}
}
function confirm(){
 const r=result()
 return heading('Confirm on fresh stock')+note(settings(s.choice))+predictionView()+
 (r?'<h3 class="'+(r.pass?'good':'warn')+'">'+(r.pass?'Target met':'Target missed')+' · '+fmt(r.y)+' '+(id==='5B'?'slope':m.unit)+(fit2?' · '+fmt(r.y2)+' '+m.unit2:'')+'</h3>'+note(r.inside.map((a,i)=>(i?m.response2:m.response)+' — '+(a===null?(mixture()&&i?'exact cost':'interval unavailable'):a?(i===1&&mixture()?'exact cost verified':'inside interval'):'outside interval')).join(' · '))+
 (robust()?table(['Cycle',id==='5B'?'Slope':'Mean','S/N dB'],r.summaries.map((a,i)=>[i+1,fmt(id==='5B'?a.slope:a.mean),fmt(a.sn)])):table(['Trial',m.response,...(fit2?[m.response2]:[])],s.confirm.slice(0,confirmN()).map((a,i)=>[i+1,fmt(a.y),...(fit2?[fmt(a.y2)]:[])])))+
 choices('release','Production decision',['Release with monitoring','Hold for investigation'])+
 check('standard','Document the verified method or hold instruction in standard work.',s.checks.standard)+check('control','Assign the shift lead to monitor '+m.response+' and stop on a breach.',s.checks.control)+foot(main('finish','Submit handover')):
 s.testing?call('Running the confirmation sequence…'):foot(main('test','Run '+confirmN()+' '+(robust()?'cycles':'confirmations')+' · '+cash(m.cost*validation()),remaining(validation())<0),btn('skip','Skip confirmation','flat')))
}
function test(){
 if(s.testing||s.confirm.length||remaining(validation())<0)return
 s.testing=true;crossing=performance.now();look(F.some(f=>f.machine==='welder')?'overview':focus(0));render();$('mill').scrollIntoView({block:'start'})
 timer=setTimeout(()=>{
 s.testing=false;crossing=null
 for(let j=0;j<confirmN();j++)for(let i=0;i<cycles();i++){
 const noise=robust()?s.plan[i]:{}
 s.confirm.push(measure({...noise,block:j+1,std:j*cycles()+i+1,x:s.choice},s.choice,s.used++,true))
 }
 look(gauge());render()
 },3400)
}
function finish(skip){
 if(skip)loss('Skipped confirmation',20)
 else if(!s.answers.release)return tell('Choose a production decision.')
 if(!skip&&F.some(f=>f.machine==='welder')){
  const evidence=result()
  window.dispatchEvent(new CustomEvent('mill-evidence',{detail:Number(!!evidence?.pass&&evidence.inside.every(x=>x===true)&&s.answers.release==='0')}))
 }
 go(8)
}
function score(){
 const r=result(),pred=predicted()[0],pass=r?.pass&&r.inside.every(v=>v===true)
 const hits=s.selected.filter(x=>m.active.includes(x)).length
 const accuracy=Math.max(0,(2*hits-s.selected.length)/m.active.length)
 const target=meets(m,pred.mean,fit2?predicted()[1].mean:0)
 const optimum=surface()?target&&(s.minimum==null||predicted()[1].mean<=s.minimum*1.02):id[0]==='1'?target:robust()?target&&pred.sn>=s.best.sn-.2:s.best?Math.abs(pred.mean-s.best.y)<1e-5:target
 const entries=[
 ['Framing',10,10],['Design',15,15],['Planning',10,10],['Execution',15,15],
 ['Interpretation & quiz',(s.answers.release===(pass?'0':'1')?5:0)+(s.answers.quiz==='0'?10:0),15],
 ['Active factors',Math.round(10*accuracy),10],['Operating point',(optimum?5:0)+(r?.pass?5:0),10],
 ['Confirmation & controls',(pass?6:0)+(s.checks.control?2:0)+(s.checks.standard?2:0),10],
 ['Economics',remaining(0)>=0?(s.campaign?(s.used<=35?5:3):s.used<=booked()+validation()?5:3):0,5]]
 if(s.assisted)entries.splice(0,2)
 const possible=entries.reduce((v,a)=>v+a[2],0)
 return {entries,total:Math.max(0,Math.round(entries.reduce((v,a)=>v+a[1],0)*100/possible)-Object.values(s.loss).reduce((a,b)=>a+b,0))}
}
function debrief(){
 if(!s.graded)return heading('Shift handover')+kicker('Knowledge check')+'<h3>'+m.question+'</h3>'+choices('quiz','Choose one answer',m.choices)+foot(main('grade','Grade my decision'))
 const {entries,total}=score(),r=result()
 return heading(total+' / 100 · Debrief')+btn('session','Open statistical workspace')+(s.assisted?note('Guided score normalized from 75 available points. The crew supplied framing and design.'):'')+(s.campaign?call('Study sequence · '+[...s.campaign.history.map(w=>families[w.stage]),families[id],'Confirmation'].join(' → ')+' · '+s.used+' of 40 trial slots used. '+(s.campaign.carried?'Eight corners were reused.':'')):'')+'<div class="split"><div>'+kicker('Performance · '+cash(s.used*m.cost)+' spent')+
 table(['Criterion','Points'],[...entries.map(([k,n,t])=>[k,n+' / '+t]),...Object.entries(s.loss).map(([k,n])=>[k,'−'+n])])+
 call('<b>'+(s.answers.quiz==='0'?'Correct':'Review the answer')+'</b><p>'+m.choices[0]+'.</p>'+m.mistake)+'</div><div>'+
 '<h3>Production decision</h3><p>'+(r?(r.pass?'Confirmation met the business target. ':'The confirmation missed the target. ')+(r.pass&&r.inside.every(v=>v===true)?'Monitor production against the verified limits.':'Hold release. Investigate uncertainty, drift and unmodelled interactions.'):'Without independent trials the setting remains provisional.')+'</p>'+
 '<h3>What drove the process</h3><p>'+F.map((f,i)=>m.active.includes(letter(i))?letter(i)+' · '+f.name:'').filter(Boolean).join(', ')+'</p>'+
 call('<b>Coded process model</b><p class="data">'+m.truth+'</p>Independent '+(robust()?'relative ':'')+'noise σ '+m.sd+'. '+(m.extraTruth||'')+(s.opts.random?'':' An order trend was added.'))+
 '<h3>Next experiment</h3><p>'+m.alternative+'</p>'+foot(main('missions','Mission list'),btn('restart','Replay'),btn('csv','Export results'))+'</div></div>'
}
function list(){
 dialog('Missions',btn('advisor',icon('compass')+' Level 0 · Design Advisor','item')+'<div class="list">'+missions.map(t=>{
 const saved=JSON.parse(prefs(t.id)||'null')
 return btn('load:'+t.id,'<span>'+t.id+' &nbsp; '+t.title+'<small>'+groups[t.id[0]]+' · '+families[t.id]+'</small></span>'+(saved?.graded?saved.points+'/100':saved?.phase?'Resume':icon('next')),'item '+(t.id===missionKey()?'chosen':''))
 }).join('')+'</div>'+note('Progress is saved in this browser separately for each mission.'))
}
function controls(cmd,v){
 if(cmd==='usePower')return usePower(+v)
 if(practice)return practiceAction(cmd,v)
 if(cmd==='practice'){change=null;practice={vary:[0,1],k:2,reps:1,centers:0,batch:0,a:170,b:18,c:44,d:4,e:40,stage:0,rows:[],cam};look('overview');$('main').scrollIntoView();return}
 switch(cmd){
 case 'close':$('drawer').close();break
 case 'createDesign':return openBuilder((station,values,first,reading)=>{
 if(!station){factory?.focus(cam);hud();return}
 if(first)factory?.focus(station)
 factory?.update({running:true,change:null,processStage:0,rate:2,unsafe:false,reject:false,values,reading})
 })
 case 'advanced':return advanced((study,x,first)=>{
 if(!study){factory?.focus(cam);hud();return}
 const [station,keys]=({mix:['bench',['a','b','c']],spread:['forming',['gap','speed','tension']],robust:['cooling',['rpm','pressure','flow']]})[study.type]||
 (study.names[0].startsWith('Temperature')?['annealer',['temp','time','flow']]:['welder',['power','speed','force']])
 if(first)factory?.focus(station)
 factory?.update({running:true,change:null,processStage:0,rate:2,unsafe:false,reject:false,values:Object.fromEntries(keys.map((k,i)=>[k,+x[i]])),reading:'TRIAL'})
 })
 case 'missions':list();break
 case 'load':load(v);break
 case 'advisor':advisor();break
 case 'recommend':recommend(missions);break
 case 'audio':soundSwitch();break
 case 'guide':dialog('Field guide',guideHTML()+call(path(id)+'<br>'+path(id,'Analyze')));break
 case 'restart':dialog('Restart mission?',call('A new shift replaces this mission’s saved runs with a new random order and fresh readings.')+foot(main('reset','New shift'),btn('close','Cancel')));break
 case 'reset':load(missionKey(),true);break
 case 'planWindow':planWindow();break
 case 'nextWindow':nextWindow();break
 case 'sheet':dialog('Trial sheet',kicker(id+' / '+families[id])+note('Label each sample '+id+'–run number–piece number. Record time, operator and exceptions.')+sheet()+foot(btn('print','Print'),btn('csv','Download CSV')));break
 case 'csv':exportCSV();break
 case 'print':window.print();break
 case 'checklist':saveFile(id+'-checklist',[['Mission',id,m.title],['Objective',m.objective],['Response',m.response,goal()],['Stock',m.material,m.stock],['Budget',m.budget],['Time',m.hours+'h'],['Operating controls','Low','High'],...F.map(f=>id==='3A'&&!s.opts.face?[f.name,actual(f,-(8**.25)),actual(f,8**.25),f.unit]:[f.name,f.levels[0],f.levels[2],f.unit]),...guide,...checklist.map((t,i)=>[t,s.checks[i]?'Verified':'Pending'])]);break
 case 'cam':look(v);break
 case 'expand':if(document.fullscreenElement)document.exitFullscreen();else if($('mill').requestFullscreen)$('mill').requestFullscreen().catch(()=>tell('Full screen unavailable.'));else tell('Use landscape mode for a larger view.');break
 case 'gage':dialog('Crossed Gage R&R',gaugeExercise(m,+v));break
 case 'gAnswer':{const [g,a]=v.split('-');html('gFeedback',(g===a?'Correct. ':'Review the limit. ')+(g==='0'?'This gauge meets the study limit.':'Investigate operator differences and repeatability before release.'));break}
 case 'lesson':lesson();break
 case 'assisted':s.assisted=true;s.plan=plan();go(3);break
 case 'frame':go(1);break
 case 'exampleReport':return openReports(m,null,interpretation[id])
 case 'session':return openReports(m,s.rows,interpretation[id],confirmN(),s.phase===8&&s.confirm.length?{x:s.choice,pp:predicted(),r:result(),release:s.answers.release}:null)
 case 'walk':s.walk=!s.walk;render();break
 case 'reviewFrame':checkFrame();break
 case 'design':design();break
 case 'sort':sorted=!sorted;render();break
 case 'pilot':pilot();break
 case 'augment':augment();break
 case 'analysis':go(5);break
 case 'decide':initChoice();break
 case 'suggest':s.choice=s.best.x.slice();render();break
 case 'lock':lock();break
 case 'test':test();break
 case 'skip':finish(true);break
 case 'finish':finish(false);break
 case 'grade':if(!s.answers.quiz)return tell('Select an answer.');s.graded=true;s.points=score().total;render(true);break
 default:if(s.phase===4)execute(cmd,v)
 }
}
$('main').addEventListener('click',e=>{
 const button=e.target.closest('[data-act]')
 if(button)controls(...button.dataset.act.split(':'))
})
$('main').addEventListener('input',e=>{
 if(e.target.dataset.key==='memo'){s.memo=e.target.value;save();return}
 if(!e.target.dataset.power)return
 const values=Object.fromEntries([...$('powerPlan').querySelectorAll('[data-power]')].map(el=>[el.dataset.power,el.valueAsNumber]))
 html('powerResult',sizing(powerConfig(),values))
 if(Object.values(values).every(Number.isFinite)){(practice||s).powerInputs=values;if(!practice)save()}
})
$('main').addEventListener('change',e=>{
 const el=e.target,k=el.dataset.key,v=el.value
 if(!k||k.startsWith('ad'))return
 if(practice&&k.startsWith('vary')){
 const n=+k.slice(4)
 if(!el.checked&&practice.k===2){el.checked=true;return tell('Select another factor before removing this one.')}
 practice.vary=el.checked?[...practice.vary,n].sort((a,b)=>a-b):practice.vary.filter(i=>i!==n)
 practice.k=practice.vary.length;practiceView();return
 }
 if(practice&&['pk','preps','pcenters'].includes(k)){if(k==='pk')practice.vary=Array.from({length:+v},(_,i)=>i);practice[k.slice(1)]=+v;practiceView();return}
 if(k==='camera')return look(v)
 if(k==='route'){s.campaign.route=v;return}
 if(k.startsWith('keep')){const c=s.campaign,n=+k.slice(4);c.keep=el.checked?[...new Set([...c.keep,n])].sort((a,b)=>a-b):c.keep.filter(j=>j!==n);return}
 if(k==='mode'){mode=v;store('mode',v);render();return}
 if(k==='n'){s.opts.n=+v;F=m.factors.slice(0,+v);s.answers={objective:s.answers.objective,response:s.answers.response,gauge:s.answers.gauge};render();return}
 if(k==='confirmN'){s.opts.confirmN=+v;s.checks={};render();return}
 if(Object.hasOwn(s.opts,k)){
 const before={...s.opts}
 s.opts[k]=el.type==='checkbox'?el.checked:k==='face'?!!+v:+v
 if(s.opts.reps===1)s.opts.blocks=1
 if(id==='2A'&&s.opts.blocks===2&&s.opts.centers%2){s.opts.centers--;tell('Centers adjusted to split evenly between two blocks.')}
 try{s.plan=plan()}catch(error){s.opts=before;tell(error.message)}
 s.checks={};render();return
 }
 if(k.startsWith('pick')){const l=letter(+k.slice(4));s.selected=el.checked?[...new Set([...s.selected,l])]:s.selected.filter(c=>c!==l)}
 else if(k.startsWith('z')){
 if(v==='outside'){loss('Extrapolation',15);tell('That setting exceeds the studied range. The limit switch rejected it.')}
 else s.choice[+k.slice(1)]=+v
 render();return
 }
 else if(el.type==='checkbox')s.checks[k.match(/^c\d$/)?+k.slice(1):k]=el.checked
 else if(k==='memo')s.memo=v
 else s.answers[k]=v
 feedback();save()
})
const params=new URLSearchParams(location.search)
load(missions.find(t=>t.id===(params.get('mission')||prefs('current')))?.id||'1A')
import('./factory.js').then(({createFactory})=>{
 factory=createFactory($('factory'),c=>{
 if(s.phase===4&&s.step==='adjust'){
 const j=F.findIndex((f,i)=>f.machine===c&&s.settings[i]==null)
 if(j>=0)s.active=j
 }
 look(c)
 },syncSound,lift=>{audioMix?.vehicle(lift)});look(cam)
}).catch(e=>{console.warn('Using static camera',e);hud()})
if(params.has('selftest')){
 const tests=[...methodChecks(),...core.selfTest(),...surfaceEngine.selfTest(),...tag.selfTest(),campaignTest(core,surfaceEngine)]
 dialog('Verification bench',kicker(tests.filter(t=>t.pass).length+' / '+tests.length+' passed')+table(['Check','Result','Detail'],tests.map(t=>[esc(t.name),t.pass?'Pass':'FAIL',esc(t.detail)])))
}
