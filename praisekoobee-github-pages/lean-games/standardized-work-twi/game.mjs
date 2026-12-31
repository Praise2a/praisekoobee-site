import {TASKS,MISSIONS,TWI,baselinePlan,cost,orderFor,validatePlan,schedule,takt,observation,simulate,score} from './engine.mjs';
const $=id=>document.getElementById(id),fmt=(n,d=1)=>Number.isFinite(n)?n.toFixed(d):'—',pc=n=>fmt(n*100,1)+'%',integer=n=>String(n);
const stages=['Baseline','Measure','Design','Train','Validate','Sustain'];
let mission=0,stage=0,furthest=0,plan=baselinePlan(),base=null,observed=[],measOK=false,taktInput='',answers=[],question=0,feedback='',lastResult=null,surge=null,finished=false,sheet='combo',scene=null,paused=false,replay=null,replayToken=0,best={};
try{const v=JSON.parse(localStorage.getItem('pk-standardized-work-twi-best-v1')||'{}');if(v&&typeof v==='object')for(let i=0;i<3;i++)if(Number.isInteger(v[i])&&v[i]>=0&&v[i]<=100)best[i]=v[i]}catch(e){}
const m=()=>MISSIONS[mission];
function saveBest(n){best[mission]=Math.max(n,best[mission]||0);try{localStorage.setItem('pk-standardized-work-twi-best-v1',JSON.stringify(best))}catch(e){}}
function setStage(i){stage=i;furthest=Math.max(i,furthest);feedback='';if(i===2)sheet='combo';if(i===4||i===5)sheet='compare';draw()}
function note(t,kind='sw-note'){return '<div class="'+kind+'">'+t+'</div>'}
function title(i,heading,desc){return '<p class="stage-kicker">Stage '+(i+1)+' of 6 · '+stages[i]+'</p><h2 id="stage-title">'+heading+'</h2><p class="stage-desc">'+desc+'</p>'}
function btn(id,label,primary=false,disabled=false){return '<button id="'+id+'"'+(primary?' class="primary"':'')+(disabled?' disabled':'')+'>'+label+'</button>'}
function mini(items){return '<div class="sw-mini">'+items.map(([a,b])=>'<div>'+a+'<b>'+b+'</b></div>').join('')+'</div>'}
function card(label,value,sub,kind=''){return '<div class="metric-card '+kind+'"><small>'+label+'</small><strong>'+value+'</strong><span>'+sub+'</span></div>'}
function next() {setStage(stage+1)}
function showStats(){const result=surge||lastResult||base,model=schedule(stage===0?baselinePlan():plan,m()),cyc=model?Math.max(...model.map(x=>x.cycle)):null;const demand=surge?m().revised:m().demand,tt=takt(m(),!!surge);$('metrics').innerHTML=card('Customer takt',fmt(tt)+' s',demand+' good demand / '+m().time+' net s')+card('Planned bottleneck',cyc===null?'—':fmt(cyc)+' s',model?'Slowest station cycle':'Correct station assignment',cyc===null?'':cyc<=tt?'good':'warn')+card('Good units',result?result.good+' / '+result.demand:'—',result?'Completed shift model':'Run baseline','')+card('First-pass yield',result?pc(result.fpY):'—',result?result.reject+' rejected':'After inspection',result&&result.fpY>=.98?'good':'')+card('Peak WIP',result?String(result.peak):'—',result?'Average '+fmt(result.averageWip):'Observe material flow','');}
function drawSteps(){$('steps').innerHTML=stages.map((s,i)=>'<button data-stage="'+i+'"'+(i>furthest?' disabled':'')+(i===stage?' aria-current="step"':'')+'>'+String(i+1).padStart(2,'0')+' · '+s+'</button>').join('')}
function metricsMini(r){return mini([['Good output',r.good+' / '+r.demand],['First-pass yield',pc(r.fpY)],['Bottleneck cycle',fmt(r.cycle)+' s'],['Peak WIP',r.peak+' units']])}
function drawStage(){
 let h='';
 if(stage===0){
  h=title(0,'Establish the baseline','The existing two-operator line has no formal job instruction and long walks to material. Run the same net shift model before proposing an improvement.');
  h+=mini([['Net time',m().time+' s'],['Demand',m().demand+' good units'],['Operators','2'],['Improvement credits',m().budget]]);
  h+=note('Observe the cell: receive and inspect housing → pick parts → assemble and torque → guarded automatic leak test → prepare label → verify → pack and dispatch.');
  if(base)h+=metricsMini(base)+note('Baseline: '+base.good+' conforming pumps, '+base.reject+' rejects and '+base.wip+' unfinished units. Do not use planned capacity as actual shipped units.');
  h+='<div class="sw-actions">'+btn('run-baseline',base?'Replay baseline':'Run baseline shift',true)+btn('next','Begin time study →',false,!base)+'</div>';
 }else if(stage===1){
  h=title(1,'Measure the actual work','Record three repeat observations on the existing method. Manual time and walking occupy the operator; the test timer is separate automatic machine time.');
  h+='<p><strong>'+observed.length+' / 3 observations recorded</strong></p>';
  h+='<div class="sw-actions">'+btn('record',observed.length===3?'Three observations recorded':'Record observation '+(observed.length+1),true,observed.length===3)+'</div>';
  if(observed.length){
   const avg=TASKS.map((t,i)=>({name:t.short,manual:observed.reduce((s,o)=>s+o[i].manual,0)/observed.length,walk:observed.reduce((s,o)=>s+o[i].walk,0)/observed.length,auto:t.auto||0}));
   h+='<div class="sw-table-wrap"><table class="sw-table"><thead><tr><th scope="col">Element</th><th scope="col">Manual (s)</th><th scope="col">Walk (s)</th><th scope="col">Auto (s)</th></tr></thead><tbody>'+avg.map(x=>'<tr><td>'+x.name+'</td><td>'+fmt(x.manual)+'</td><td>'+fmt(x.walk)+'</td><td>'+x.auto+'</td></tr>').join('')+'</tbody></table></div>';
  }
  if(observed.length===3){
   h+='<h3>Calculate customer takt</h3><p>Takt = net productive time ÷ customer demand = '+m().time+' ÷ '+m().demand+'</p><div class="sw-field"><label for="takt-answer">Your answer in seconds per good unit</label><input id="takt-answer" type="number" step=".1" value="'+taktInput+'" style="max-width:140px"></div><div class="sw-actions">'+btn('check-takt','Check answer',true)+'</div>';
   if(feedback)h+=note(feedback,measOK?'sw-ok':'sw-error');
   if(measOK)h+=note('Manual and walking measurements inform the design; use the engineering standard times for the seeded shift model.');
  }
  h+='<div class="sw-actions">'+btn('next','Design standard →',true,!measOK)+'</div>';
 }else if(stage===2){
  const errors=validatePlan(plan,m()),sc=schedule(plan,m()),cycle=sc?Math.max(...sc.map(x=>x.cycle)):null;
  h=title(2,'Design standardized work','Assign every work element in safe process order, choose improvements within your credits and define a FIFO limit. Review the combination table below before training.');
  h+='<div class="sw-config"><label class="sw-field">Operators (extra operator = 3 credits)<select id="people"><option value="2"'+(plan.people===2?' selected':'')+'>2 operators</option><option value="3"'+(plan.people===3?' selected':'')+'>3 operators</option></select></label><label class="sw-field">Label preparation timing<select id="overlap"><option value="after"'+(plan.labelAfter?' selected':'')+'>During automatic test</option><option value="before"'+(!plan.labelAfter?' selected':'')+'>Before starting test</option></select></label><label class="sw-field">Transfer FIFO limit per gap<select id="buffer">'+[0,1,2].map(x=>'<option value="'+x+'"'+(plan.buffer===x?' selected':'')+'>'+x+' unit'+(x===1?'':'s')+'</option>').join('')+'</select></label>';
  for(const [k,t] of [['pointUse','Point-of-use parts & labels (2 credits)'],['fixture','Ergonomic fixture alignment aid (2 credits)'],['visual','Visual standard & kit check (1 credit)']])h+='<label class="sw-check"><input type="checkbox" data-option="'+k+'"'+(plan[k]?' checked':'')+'> '+t+'</label>';
  h+='</div><h3>Safe work sequence / operator assignment</h3><p class="sw-hint">Stations must be in order; the guarded test remains with one operator. All work and checks are mandatory.</p><div class="sw-tasklist">'+orderFor(plan).map(id=>{const j=TASKS.findIndex(t=>t.id===id);return '<label class="sw-taskrow"><span>'+TASKS[j].name+'</span><select data-assign="'+j+'" aria-label="'+TASKS[j].short+' operator">'+Array.from({length:plan.people},(_,i)=>'<option value="'+(i+1)+'"'+(plan.assignment[j]===i+1?' selected':'')+'>Op '+(i+1)+'</option>').join('')+'</select></label>'}).join('')+'</div>';
  h+=mini([['Credits used',cost(plan)+' / '+m().budget],['Customer takt',fmt(takt(m()))+' s'],['Bottleneck cycle',cycle===null?'Invalid':fmt(cycle)+' s'],['Standard WIP limit',plan.people+plan.buffer*(plan.people-1)+' units']]);
  if(errors.length)h+=note(errors.join('<br>'),'sw-error');else h+=note(cycle<=takt(m())?'Planned bottleneck meets customer takt. Verify first-pass yield and actual shift output.':'Planned cycle exceeds takt. Try balancing tasks, using overlap or improving walking. A capacity gap must be escalated.',cycle<=takt(m())?'sw-ok':'sw-note');
  h+='<div class="sw-actions">'+btn('next','Train operators →',true,errors.length>0)+'</div>';
 }else if(stage===3){
  h=title(3,'Teach the standard with TWI','Job Instruction is not just handing over a work sheet. Apply all four steps to a new operator. Incorrect decisions need correction before independent production.');
  h+='<div class="sw-mini"><div>Instruction steps completed<b>'+answers.length+' / 4</b></div><div>Standard sequence<b>'+plan.people+' operators</b></div></div>';
  if(answers.length===4){h+=note('All four TWI steps completed correctly. The model now applies lower human-work variation and a lower defect probability. The 18-second automatic test remains unchanged.','sw-ok');h+='<div class="sw-actions">'+btn('next','Validate trained shift →',true)+'</div>'}
  else{const q=TWI[question];h+='<h3>'+String(question+1).padStart(2,'0')+' · '+q.name+'</h3><p>'+q.prompt+'</p><div class="sw-answers">'+q.options.map((t,i)=>'<button class="sw-option'+(feedback&&i===q.correct?' correct':'')+'" data-answer="'+i+'">'+t+'</button>').join('')+'</div>';if(feedback)h+=note(feedback,'sw-error');}
  h+='<p class="sw-hint">The Job Instruction breakdown in the workbook links important step, key point and reason.</p>';
 }else if(stage===4){
  h=title(4,'Validate the improved work','Run your redesigned and trained line using the same net time, demand and source seed as the baseline. Compare conforming units, yield, WIP and planned capacity.');
  h+='<div class="sw-actions">'+btn('run-validate',lastResult?'Replay trained shift':'Run trained shift',true)+'</div>';
  if(lastResult){h+=metricsMini(lastResult)+note('Good output '+(lastResult.good-base.good>=0?'+':'')+(lastResult.good-base.good)+' units vs baseline. Score '+score(lastResult,plan,m())+' / 100. '+(lastResult.good>=m().demand?'Customer demand met in this seeded shift.':'Actual output fell short; investigate the capacity gap before claiming success.'),lastResult.good>=m().demand?'sw-ok':'sw-note');}
  h+='<div class="sw-actions">'+btn('revise','Revise design')+btn('next','Test change in demand →',true,!lastResult)+'</div>';
 }else if(stage===5){
  h=title(5,'Sustain under changed demand','A customer changes the order quantity to '+m().revised+' units. Recalculate takt and test the existing approved standard. Never remove a quality or safety check to chase demand.');
  h+=mini([['Previous takt',fmt(takt(m()))+' s'],['New takt',fmt(takt(m(),true))+' s'],['Demand',m().revised+' units'],['Available net time',m().time+' s']]);
  h+='<div class="sw-actions">'+btn('run-surge',surge?'Replay revised shift':'Run revised-demand shift',true)+'</div>';
  if(surge){h+=metricsMini(surge);if(!finished){h+='<h3>Supervisor response</h3><p>What will you do with this result?</p><div class="sw-answers"><button class="sw-option" data-sustain="0">Skip the leak test or extend the automatic test override to boost output.</button><button class="sw-option" data-sustain="1">Document the result, review capacity and loss evidence with the team, maintain safe controls, revalidate any redesign and agree the plan with production leadership.</button><button class="sw-option" data-sustain="2">Release excess WIP into the aisle and let the operators find a way.</button></div>';if(feedback)h+=note(feedback,'sw-error');}else{const n=score(lastResult,plan,m());h+=note('Mission completed · '+n+' / 100. Best score '+best[mission]+' / 100. '+(surge.good>=m().revised?'Revised demand met. Monitor the method and confirm again.':'The revised demand was not met: escalate the capacity gap and plan a safe improvement.'),'sw-ok');h+='<p>Score components: service 45, FPY 20, cycle-to-takt fit 15, WIP 10, credit use 5, training 5. Safety and TWI are mandatory.</p><div class="sw-actions">'+btn('revise','Try another design')+btn('next-mission',mission===2?'Restart first mission':'Next mission →',true)+'</div>';}}
 }
 $('stage').innerHTML=h;
}
function table(head,rows){return '<div class="sw-table-wrap"><table class="sw-table"><thead><tr>'+head.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function drawWorkbook(){
 const p=stage===0?baselinePlan():plan,sc=schedule(p,m());const tt=takt(m(),!!surge),max=sc?Math.max(tt,...sc.map(x=>x.cycle)):tt,order=orderFor(p);
 document.querySelectorAll('[data-sheet]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sheet===sheet)));
 let h='';
 if(sheet==='combo'){
  h='<h3>Combination table · manual, walking, automatic and operator wait</h3><p>Time bars share one scale. Gold and blue occupy the operator. Green occupies the automatic tester and may overlap independent work. The dashed takt line is customer pace.</p>';
  if(!sc){h+=note('Correct operator assignments to create a valid timing chart.','sw-error')}
  else{
    h+='<div class="sw-legend"><span><b style="background:#bc9b57"></b>Manual</span><span><b style="background:#6b9cb5"></b>Walking</span><span><b style="background:#67af91"></b>Machine automatic</span><span><b style="background:#b97765"></b>Wait</span></div><div class="sw-chart">'+sc.map(s=>'<div class="station-bar"><div class="station-bar-head"><span>Operator '+s.station+'</span><span>'+fmt(s.cycle)+' s · takt '+fmt(tt)+' s</span></div><div class="sw-timeline" role="img" aria-label="Operator '+s.station+' planned cycle '+fmt(s.cycle)+' seconds">'+s.segments.map(x=>'<span class="seg '+x.kind+'" title="'+TASKS.find(t=>t.id===x.id).short+' · '+x.kind+' '+fmt(x.to-x.from)+' s" style="left:'+100*x.from/max+'%;width:'+100*(x.to-x.from)/max+'%"></span>').join('')+'<div class="taktline" style="left:'+Math.min(99.8,tt/max*100)+'%"></div></div></div>').join('')+'</div>';
    h+=table(['Operator','Manual (s)','Walk (s)','Machine (s)','Wait (s)','Cycle (s)'],sc.map(s=>[s.station,fmt(s.manual),fmt(s.walk),fmt(s.segments.filter(x=>x.kind==='auto').reduce((a,x)=>a+x.to-x.from,0)),fmt(s.wait),fmt(s.cycle)]));
    h+=note('Do not add the full machine time to manual + walking when independent work overlaps. Waiting for safe completion is included only when necessary.');
  }
 }else if(sheet==='chart'){
  h='<h3>Standardized work chart · location, sequence and standard WIP</h3><p>Follow the planned operation sequence on the physical route. The model permits one in-process unit per occupied station and '+p.buffer+' transfer FIFO unit(s) per gap.</p>';
  h+='<div class="sw-route">'+Array.from({length:p.people},(_,i)=>'<article><b>Operator '+(i+1)+'</b><small>'+order.filter(id=>p.assignment[TASKS.findIndex(t=>t.id===id)]===i+1).map(id=>TASKS.find(t=>t.id===id).short).join(' → ')+'</small><small>WIP: 1 working unit'+(i<p.people-1?' · FIFO ≤ '+p.buffer:' · dispatch')+'</small></article>').join('')+'</div>';
  h+=mini([['Maximum standard WIP',p.people+p.buffer*(p.people-1)+' units'],['Takt',fmt(tt)+' s']]);h+=note('Standard WIP is the minimum necessary for safe repeatable operation, not a target to maximize. The configured maximum is a teaching limit; actual average and peak are measured during the finite shift.');
 }else if(sheet==='sheet'){
  h='<h3>Standard work sheet · '+m().product+'</h3><p>Three elements: customer takt, agreed work sequence and necessary standard WIP. The sheet is an instructional draft requiring qualified plant approval.</p>';
  h+=table(['Sequence','Important work','Station / operator','Location'],order.map((id,i)=>{const t=TASKS.find(x=>x.id===id);return [i+1,t.name,p.assignment[TASKS.indexOf(t)],t.station]}));h+=note('Required checks cannot be omitted. The actual torque, pressure limits, interlock and PPE are controlled by local engineering and safety documents.');
 }else if(sheet==='ji'){
  h='<h3>TWI Job Instruction breakdown</h3><p>Teach one important step at a time. Explain the key point and the reason before the worker tries out the operation and explains it back.</p>'+table(['Important step','Key point','Reason'],order.map(id=>{const t=TASKS.find(x=>x.id===id);return [t.name,t.key,t.reason]}));h+=note('Prepare → Present → Try out → Follow up. Never substitute a quiz score for hands-on qualified training.');
 }else{
  h='<h3>Verified before / after evidence</h3><p>Every row comes from the finite-shift model run. Predicted capacity is an idealized calculation, not necessarily the quantity shipped.</p>';
  if(!base)h+=note('Run the baseline to populate evidence.');
  else{
   const measures=[['Demand',r=>r.demand],['Good units',r=>r.good],['Rejects',r=>r.reject],['Unfinished WIP',r=>r.wip],['First-pass yield',r=>pc(r.fpY)],['Customer takt (s)',r=>fmt(r.takt)],['Bottleneck cycle (s)',r=>fmt(r.cycle)],['Ideal capacity (units)',r=>r.predictedCapacity],['Average WIP',r=>fmt(r.averageWip)],['Peak WIP',r=>r.peak],['Blocked station seconds',r=>fmt(r.blockedSeconds)],['Mean labor utilization*',r=>pc(r.utilization)],['Within-station duration CV*',r=>pc(r.cv)],['Assumed reject probability',r=>pc(r.defect)]];
   h+=table(['Measure','Baseline','Trained plan','Revised demand'],measures.map(([l,f])=>[l,f(base),lastResult?f(lastResult):'—',surge?f(surge):'—']));h+='<p>* Labor utilization = sum of planned manual + walking time ÷ (operators × bottleneck cycle), not actual uptime. Duration CV normalizes sampled service durations by each station’s own observed mean before pooling (includes services started near the shift boundary); it is not a formal process capability estimate. Model variation and quality parameters are illustrative.</p>';
  }
 }
 $('workbook').innerHTML=h;
}
function draw(){const current=MISSIONS[mission];$('mission').value=String(mission);$('mission-brief').textContent=current.brief+(best[mission]?' · Best '+best[mission]+'/100':'');drawSteps();drawStage();drawWorkbook();showStats();scene?.setPlan(plan);$('line-status').innerHTML='<span>'+plan.people+' assigned operators</span><span>Work: '+(plan.labelAfter?'automatic overlap':'label before test')+'</span><span>FIFO ≤ '+plan.buffer+' per gap</span><span>'+ (plan.trained?'TWI verified':'TWI not verified')+'</span>'}
function runReplay(result,label){const token=++replayToken;replay={elapsed:0};$('scene-status').textContent='Replay running';let last=performance.now();function tick(now){if(token!==replayToken)return;let dt=Math.min(100,now-last);last=now;if(!paused)replay.elapsed+=dt;const ratio=Math.min(1,replay.elapsed/16000);const time=m().time*ratio;const events=result.outcome.filter(x=>x.time<=time),good=events.filter(x=>x.ok).length;const lastEvent=result.events.findLast(x=>x.time<=time);scene?.setProgress(ratio,lastEvent?.station);$('scene-run-label').textContent=label+' · '+Math.floor(time/60)+' min · '+good+' good';if(ratio<1)requestAnimationFrame(tick);else{$('scene-status').textContent='Replay finished';$('scene-run-label').textContent=label+' · '+result.good+' good · '+result.reject+' rejects'}}requestAnimationFrame(tick)}
function invalidate(){answers=[];question=0;plan.trained=false;lastResult=null;surge=null;finished=false;furthest=Math.min(furthest,2);feedback='';replayToken++;$('scene-status').textContent='Ready';$('scene-run-label').textContent='Cell ready'}
function resetMission(i=mission){mission=i;stage=0;furthest=0;plan=baselinePlan();base=null;observed=[];measOK=false;taktInput='';answers=[];question=0;feedback='';lastResult=null;surge=null;finished=false;sheet='combo';replayToken++;$('scene-status').textContent='Ready';$('scene-run-label').textContent='Cell ready';scene?.setProgress(0);draw()}
$('mission').innerHTML=MISSIONS.map((x,i)=>'<option value="'+i+'">'+(i+1)+'. '+x.name+'</option>').join('');
$('mission').addEventListener('change',e=>resetMission(+e.target.value));$('reset').addEventListener('click',()=>resetMission());
$('steps').addEventListener('click',e=>{const b=e.target.closest('[data-stage]');if(b&&!b.disabled)setStage(+b.dataset.stage)});
$('stage').addEventListener('change',e=>{
 const el=e.target;if(el.id==='people'){plan.people=+el.value;plan.assignment=plan.people===2?[1,1,1,1,2,2,2,2,2]:[1,1,1,1,2,2,2,3,3];invalidate();draw()}
 else if(el.id==='overlap'){plan.labelAfter=el.value==='after';invalidate();draw()}
 else if(el.id==='buffer'){plan.buffer=+el.value;invalidate();draw()}
 else if(el.dataset.option){plan[el.dataset.option]=el.checked;invalidate();draw()}
 else if(el.dataset.assign!==undefined){plan.assignment[+el.dataset.assign]=+el.value;invalidate();draw()}
 else if(el.id==='takt-answer')taktInput=el.value;
});
$('stage').addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el||el.disabled)return;
 if(el.id==='run-baseline'){base=simulate(baselinePlan(),m());draw();runReplay(base,'Baseline');return}
 if(el.id==='record'&&observed.length<3){observed.push(observation(m(),observed.length));draw();return}
 if(el.id==='check-takt'){taktInput=$('takt-answer').value;measOK=taktInput.trim()!==''&&Math.abs(Number(taktInput)-takt(m()))<=.12;feedback=measOK?'Correct: '+fmt(takt(m()))+' seconds per good unit.':'Recheck net time divided by customer demand.';draw();return}
 if(el.id==='next'){if(stage===2&&validatePlan(plan,m()).length)return;next();return}
 if(el.dataset.answer!==undefined&&stage===3&&answers.length<4){const q=TWI[question],i=+el.dataset.answer;if(i===q.correct){answers.push(i);question++;feedback='';if(answers.length===4)plan.trained=true}else feedback=q.feedback+' Choose the safe instruction approach.';draw();return}
 if(el.id==='run-validate'&&plan.trained&&answers.length===4){lastResult=simulate(plan,m());surge=null;finished=false;draw();runReplay(lastResult,'Trained shift');return}
 if(el.id==='revise'){invalidate();setStage(2);return}
 if(el.id==='run-surge'&&lastResult){surge=simulate(plan,m(),true);draw();runReplay(surge,'Revised demand');return}
 if(el.dataset.sustain!==undefined&&surge){if(+el.dataset.sustain===1){finished=true;saveBest(score(lastResult,plan,m()));feedback=''}else feedback='Unsafe or uncontrolled changes are not acceptable. Preserve the test, guarding and FIFO limit; investigate and revalidate.';draw();return}
 if(el.id==='next-mission')resetMission((mission+1)%3);
});
document.querySelectorAll('[data-sheet]').forEach(b=>b.addEventListener('click',()=>{sheet=b.dataset.sheet;drawWorkbook()}));
$('print-sheet').addEventListener('click',()=>window.print());
document.querySelectorAll('[data-camera]').forEach(b=>b.addEventListener('click',()=>scene?.setCamera(b.dataset.camera)));
$('pause').addEventListener('click',()=>{paused=!paused;$('pause').setAttribute('aria-pressed',String(paused));$('pause').textContent=paused?'Resume motion':'Pause motion';scene?.pause(paused)});
const scenePanel=document.querySelector('.sw-scene');function expand(value){scenePanel.classList.toggle('expanded',value);$('expand').textContent=value?'Return to game':'Expand view';$('expand').setAttribute('aria-expanded',String(value));scene?.resize()}$('expand').addEventListener('click',()=>expand(!scenePanel.classList.contains('expanded')));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&scenePanel.classList.contains('expanded'))expand(false)});
function themeButton(){let l=document.documentElement.dataset.theme==='light';$('theme-btn').textContent=l?'☾ Dark':'☀ Light';$('theme-btn').setAttribute('aria-label',l?'Switch to dark theme':'Switch to light theme')}themeButton();
$('theme-btn').addEventListener('click',()=>{let l=document.documentElement.dataset.theme==='light',t=l?'dark':'light';if(l)delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme='light';try{localStorage.setItem('pk-theme',t)}catch(e){}themeButton()});
draw();
try{const {createScene}=await import('./scene.mjs?v=1');scene=createScene($('scene'),$('fallback'));scene.setPlan(plan);if(matchMedia('(prefers-reduced-motion: reduce)').matches){paused=true;scene.pause(true);$('pause').textContent='Resume motion';$('pause').setAttribute('aria-pressed','true')}}catch(e){$('scene').hidden=true;$('fallback').hidden=false}
