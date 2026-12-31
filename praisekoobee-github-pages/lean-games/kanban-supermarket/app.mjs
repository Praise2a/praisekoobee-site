import {MISSIONS,SKU,makeState,config,recommendation,inventory,stats,step,run,feedback} from './engine.mjs';
const $=id=>document.getElementById(id);
const fields=['mode','capacity','safety','interval','routeCapacity','fastSupplier','pa','pb','wa','wb'];
let mission=MISSIONS[0],state,timer=null,scene=null,mapMode=false,sceneReady=false,stored={};let activeIndex=0;
const STORAGE='pk.kanbanSupermarket.v1';
try{const q=JSON.parse(localStorage.getItem(STORAGE)||'{}');if(q&&typeof q==='object')for(const m of MISSIONS){let x=q[m.id];if(x&&Number.isFinite(x.score)&&x.score>=0&&x.score<=100)stored[m.id]={score:Math.round(x.score),passed:x.passed===true}}}catch{}
function num(id){return Number($(id).value)}
function read(){
 return config(mission,{mode:$('mode').value,capacity:num('capacity'),safety:num('safety'),interval:num('interval'),routeCapacity:num('routeCapacity'),fastSupplier:$('fastSupplier').checked,cards:[num('pa'),num('pb')],withdraw:[num('wa'),num('wb')]});
}
function fill(p){for(let id of ['mode','capacity','safety','interval','routeCapacity'])$(id).value=String(p[id]);$('fastSupplier').checked=p.fastSupplier;$('pa').value=p.cards[0];$('pb').value=p.cards[1];$('wa').value=p.withdraw[0];$('wb').value=p.withdraw[1]}
const money=n=>'$'+n.toFixed(0);const pct=n=>(n*100).toFixed(1)+'%';const nf=n=>n.toLocaleString('en-CA',{maximumFractionDigits:1});
function choose(i,force=false){
 if(timer)pause();if(state&&state.t&&!state.complete&&!force&&!window.confirm('Start a new mission? The unfinished shift will be replaced.'))return;
 activeIndex=i;mission=MISSIONS[i];fill(config(mission));state=makeState(mission,read());$('compare-output').replaceChildren();$('feedback').replaceChildren();setMission();draw();
}
function setMission(){
 $('missions').innerHTML='';MISSIONS.forEach((m,i)=>{let b=document.createElement('button');b.textContent=m.title;b.type='button';b.className=(i===activeIndex?'active ':'')+(stored[m.id]?.passed?'passed':'');b.setAttribute('aria-pressed',i===activeIndex?'true':'false');if(stored[m.id])b.title='Best score '+stored[m.id].score+'/100';b.addEventListener('click',()=>choose(i));$('missions').append(b)});
 $('mission-title').textContent=mission.title;$('mission-story').textContent=mission.story;$('target').textContent='Target: '+Math.round(mission.serviceTarget*100)+'% immediate service · operating cost ≤ '+money(mission.costTarget)+' · '+mission.hours+' simulated hours · '+mission.slots+' upstream starts/hour';
}
function sizing(p){
 const S=p.safety/100,C=p.capacity;
 $('sizing-inputs').textContent='Baseline rates '+mission.rates.join(' / ')+' units/h · production lead '+p.lead+' h · withdrawal cover '+(p.interval+1)+' h · safety '+p.safety+'%.';
 $('formula-rows').innerHTML=SKU.map((id,i)=>'<div class="formula-row"><b>'+id+' · '+mission.rates[i]+' u/h</b><span>Production '+recommendation(mission.rates[i],p.lead,S,C)+' · withdrawal '+recommendation(mission.rates[i],p.interval+1,S,C)+'</span></div>').join('');
 const transport=p.routeCapacity*C/p.interval,upstream=mission.slots*C;
 const demand=mission.rates[0]+mission.rates[1],peak=Math.max(demand,...mission.ramp.map(x=>x.rates[0]+x.rates[1]));
 const cap=$('capacity-message');cap.classList.toggle('bad',transport<peak||upstream<peak);
 cap.textContent='Route capacity '+nf(transport)+' units/h · upstream starts '+upstream+' units/h · baseline demand '+demand+' u/h'+(peak>demand?' · peak nominal '+peak+' u/h':'')+'. '+((transport<peak||upstream<peak)?'A capacity gap cannot be solved by cards alone.':'Capacity appears feasible before random variation and disruption.');
}
function planChange(){if(state.t)return;const p=read();state=makeState(mission,p);draw()}
fields.forEach(id=>$(id).addEventListener('change',()=>{if(state.t)return;let p=read();fill(p);planChange()}));
$('recommended').addEventListener('click',()=>{if(state.t)return;let p=read();SKU.forEach((_,i)=>{p.cards[i]=recommendation(mission.rates[i],p.lead,p.safety/100,p.capacity);p.withdraw[i]=recommendation(mission.rates[i],p.interval+1,p.safety/100,p.capacity)});fill(p);planChange()});
function updateLocks(){
 const locked=state.t>0||!!timer;
 fields.forEach(id=>$(id).disabled=locked);$('recommended').disabled=locked;$('lockstatus').textContent=locked?'Locked':'Editable';
 $('run').disabled=state.complete;$('step').disabled=state.complete||!!timer;$('finish').disabled=state.complete;$('extra').disabled=state.complete||state.extraRoutes>=4;$('expedite').disabled=state.complete||state.expedites>=3;
 $('compare').disabled=!state.complete;$('next').disabled=!state.complete||activeIndex===MISSIONS.length-1;
 $('run').textContent=state.complete?'✓ Complete':timer?'❚❚ Pause':state.t?'▶ Resume':'▶ Run shift';$('run-light').classList.toggle('running',!!timer);
 $('status-text').textContent=state.complete?'Shift complete':timer?'Running':state.t?'Paused':'Plan the shift';
 $('progress-clock').textContent='Hour '+state.t+' / '+mission.hours;$('hour-text').textContent='Hour '+state.t+' / '+mission.hours;
 $('board-status').textContent=state.config.mode==='pull'?'Pull signals':'Forecast push';
}
function startPlan(){if(!state.t)state=makeState(mission,read())}
function pause(){clearInterval(timer);timer=null;if(state)updateLocks()}
function advance(action={}){if(state.complete)return;startPlan();step(state,action);if(state.complete){pause();finishRecord()}draw()}
function play(){if(timer){pause();return}if(state.complete)return;startPlan();timer=setInterval(()=>advance(),num('speed'));updateLocks();draw()}
$('run').addEventListener('click',play);$('step').addEventListener('click',()=>{if(!timer)advance()});$('finish').addEventListener('click',()=>{pause();startPlan();while(!state.complete)step(state);finishRecord();draw()});
$('extra').addEventListener('click',()=>{pause();advance({extra:true})});$('expedite').addEventListener('click',()=>{pause();advance({expedite:true})});
$('speed').addEventListener('change',()=>{if(timer){pause();play()}});
$('reset').addEventListener('click',()=>{if(state.t&&!state.complete&&!window.confirm('Reset this unfinished shift? Your best completed score is retained.'))return;pause();state=makeState(mission,read());$('compare-output').replaceChildren();$('feedback').replaceChildren();draw()});
$('next').addEventListener('click',()=>{if(activeIndex<MISSIONS.length-1)choose(activeIndex+1,true)});
function finishRecord(){const a=stats(state),old=stored[mission.id];stored[mission.id]={score:Math.max(a.score,old?.score||0),passed:a.passed||old?.passed||false};try{localStorage.setItem(STORAGE,JSON.stringify(stored));$('save-note').textContent='Best completed score saved on this browser: '+stored[mission.id].score+'/100.'}catch{$('save-note').textContent='Browser storage unavailable; current scores remain for this session.'}setMission()}
function compareRun(){
 if(!state.complete)return;let p={...state.config,mode:state.config.mode==='pull'?'push':'pull'};let other=run(mission,p),a=stats(state),b=stats(other);
 let rows=[['Customer demand',a.demand,b.demand],['Units served',a.served,b.served],['Immediate service',pct(a.service),pct(b.service)],['Missed orders',a.lost,b.lost],['Average inventory',nf(a.avg)+' u',nf(b.avg)+' u'],['Ending inventory',a.end+' u',b.end+' u'],['Upstream output',a.production+' u',b.production+' u'],['Pipeline containers',a.pipeline,b.pipeline],['Holding cost',money(a.holding),money(b.holding)],['Missed-order cost',money(a.lostCost),money(b.lostCost)],['Regular route cost',money(a.routeCost),money(b.routeCost)],['Premium lane',money(a.premium),money(b.premium)],['Emergency cost',money(a.emergency),money(b.emergency)],['Total operating cost',money(a.cost),money(b.cost)],['Mission score',a.score,b.score]];
 $('compare-output').innerHTML='<table class="comparison"><thead><tr><th>Metric</th><th>Played · '+state.config.mode+'</th><th>Alternative · '+other.config.mode+'</th></tr></thead><tbody>'+rows.map(r=>'<tr><th>'+r[0]+'</th><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>').join('')+'</tbody></table><p class="subtle">Both runs faced '+a.demand+' units of the same seeded customer orders. '+(a.extra||a.expedites?'The played run includes emergency actions; the alternative does not.':'Neither run used emergency actions.')+'</p>';
}
$('compare').addEventListener('click',compareRun);
function drawBoard(){
 let p=state.config,rows=SKU.map((id,i)=>{
 let x=state.skus[i],q=inventory(state,i);
 return '<div class="board-sku '+id.toLowerCase()+'"><div class="sku-title">'+id+'<small>'+(i?'Bronze housing':'Blue housing')+'</small></div><div>Production<small>Queued / WIP / inbound</small><strong>'+q.queue+' / '+q.production+' / '+x.inbound.length+'</strong><small>'+(p.mode==='pull'?p.cards[i]+' production cards':'Uncapped forecast releases')+'</small></div><div>Supermarket<strong>'+q.supermarket+' u</strong><small>'+x.super+' full containers</small></div><div>Withdrawal<small>Empty signals waiting</small><strong>'+q.withdrawal+'</strong><small>'+x.delivery.length+' in transit</small></div><div>Line-side<strong class="'+(q.line===0?'red':'')+'">'+q.line+' u</strong><small>'+x.line.length+' of '+p.withdraw[i]+' bin positions</small><small>'+x.lost+' missed</small></div></div>'
 });$('board').innerHTML=rows.join('');
 $('board-note').textContent=p.mode==='pull'?'Production cards: supermarket + queue + WIP + inbound = installed cards. Withdrawal cards: line bins + waiting signals + transit = installed cards.':'Push releases forecast batches every four hours. The withdrawal loop is unchanged; production card limits do not restrict push.';
 $('audit').innerHTML='<table><thead><tr><th>SKU</th><th>Conservation</th><th>Balance</th></tr></thead><tbody>'+state.skus.map((x,i)=>{let q=inventory(state,i),line=x.line.length+x.request.length+x.delivery.length,prod=x.super+x.queue.length+x.jobs.length+x.inbound.length;
 return '<tr><th>'+x.id+' physical</th><td>'+x.initial+' initial + '+x.produced+' made = '+q.total+' current + '+x.served+' served</td><td>✓</td></tr><tr><th>'+x.id+' withdrawal</th><td>'+x.line.length+' at line + '+x.request.length+' signal + '+x.delivery.length+' transit = '+line+' cards</td><td>✓</td></tr><tr><th>'+x.id+' production</th><td>'+(p.mode==='pull'?x.super+' full + '+x.queue.length+' queue + '+x.jobs.length+' WIP + '+x.inbound.length+' inbound = '+prod+' cards':prod+' containers full or authorized; forecast not capped')+'</td><td>'+(p.mode==='pull'?'✓':'—')+'</td></tr>'}).join('')+'</tbody></table>';
}
function drawChart(){
 const c=$('chart'),w=c.clientWidth||500,h=c.clientHeight||165,r=Math.min(devicePixelRatio||1,2);c.width=w*r;c.height=h*r;const g=c.getContext('2d');g.scale(r,r);const cs=getComputedStyle(document.documentElement),line=cs.getPropertyValue('--line'),muted=cs.getPropertyValue('--muted'),accent=cs.getPropertyValue('--accent2'),green=cs.getPropertyValue('--green');
 const data=state.history,max=Math.ceil(Math.max(10,...data.map(x=>Math.max(x.inventory,x.served)))/10)*10,px=38,py=12,pb=h-24;
 g.font='11px system-ui';g.strokeStyle=line;g.fillStyle=muted;g.lineWidth=1;
 for(let i=0;i<=4;i++){let y=pb-(pb-py)*i/4;g.beginPath();g.moveTo(px,y);g.lineTo(w-7,y);g.stroke();g.fillText(String(Math.round(max*i/4)),3,y+4)}
 for(let i=0;i<=4;i++){let x=px+(w-45)*i/4;g.fillText(Math.round(mission.hours*i/4)+'h',x-8,h-6)}
 for(let [key,col] of [['inventory',accent],['served',green]]){g.strokeStyle=col;g.lineWidth=2;g.beginPath();data.forEach((d,i)=>{let x=px+(w-45)*d.hour/mission.hours,y=pb-(pb-py)*d[key]/max;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
}
function draw(){
 let a=stats(state),p=state.config;updateLocks();sizing(p);
 $('service').textContent=state.t?pct(a.service):'—';$('demand-label').textContent=a.served+' / '+a.demand+' units served';$('lost').textContent=a.lost;$('lost').style.color=a.lost?'var(--red)':'';$('physical').textContent=a.end;$('avg-label').textContent='Mean '+nf(a.avg)+' units';$('pipeline').textContent=a.pipeline;$('cost').textContent=money(a.cost);$('score').textContent=state.t?a.score+'/100':'—';
 $('intervention').textContent='Extra circuits '+state.extraRoutes+'/4 · expedites '+state.expedites+'/3 · emergency cost '+money(state.costEmergency);
 $('events').innerHTML=state.events.length?state.events.slice(0,24).map(x=>'<p class="'+x.tone+'"><b>H'+String(x.h).padStart(2,'0')+'</b> '+x.text+'</p>').join(''):'<p>Start or step to observe real consumption and signals.</p>';
 drawBoard();drawChart();
 const qs=state.skus.map((_,i)=>inventory(state,i));$('map-prod').textContent=qs.reduce((n,x)=>n+x.queue+x.production+x.inbound/ p.capacity,0)+' containers authorized or inbound';$('map-super').textContent='A: '+qs[0].supermarket+' u · B: '+qs[1].supermarket+' u';$('map-line').textContent='A: '+qs[0].line+' u · B: '+qs[1].line+' u';$('map-customer').textContent=a.served+' served · '+a.lost+' missed';
 if(state.complete){
  $('feedback').innerHTML='<div class="result '+(a.passed?'pass':'fail')+'"><strong>'+ (a.passed?'Mission target achieved':'Try another design')+'</strong><p>Service '+pct(a.service)+' / '+Math.round(mission.serviceTarget*100)+'% · cost '+money(a.cost)+' / '+money(mission.costTarget)+'.</p></div><ul class="feedback">'+feedback(state).map(x=>'<li>'+x+'</li>').join('')+'</ul>';
 }else{$('feedback').replaceChildren()}
 if(scene&&!mapMode)scene.update(state,qs);
}
function setMap(on){mapMode=on;$('traffic-status').style.display=on?'none':'';$('map').hidden=!on;$('scene').style.display=on?'none':'block';$('switch-map').textContent=on?'3D view':'2D view';$('switch-map').disabled=!sceneReady;
 document.querySelectorAll('[data-view], #zoom-in, #zoom-out').forEach(b=>b.disabled=on||!sceneReady);$('scene-status').textContent=on?'2D material flow':sceneReady?'3D · drag to orbit':'Loading 3D view';if(scene){scene.setVisible(!on);if(!on)draw()}}
$('switch-map').addEventListener('click',()=>{if(sceneReady)setMap(!mapMode)});
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{scene?.view(b.dataset.view);document.querySelectorAll('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}));
$('zoom-in').addEventListener('click',()=>scene?.zoom(.82));$('zoom-out').addEventListener('click',()=>scene?.zoom(1.22));
const stage=$('stage'),expand=$('fullscreen');
function syncExpand(){let open=document.fullscreenElement===stage||stage.classList.contains('expanded');expand.textContent=open?'Return to game':'Expand';scene?.resize()}
expand.addEventListener('click',async()=>{if(document.fullscreenElement===stage){await document.exitFullscreen();return}if(stage.classList.contains('expanded')){stage.classList.remove('expanded');syncExpand();return}try{if(stage.requestFullscreen){await stage.requestFullscreen();return}}catch{}stage.classList.add('expanded');syncExpand()});
document.addEventListener('fullscreenchange',syncExpand);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('expanded')){stage.classList.remove('expanded');syncExpand()}});
function themeText(){let isLight=document.documentElement.dataset.theme==='light';$('theme').querySelector('span').textContent=isLight?'Dark':'Light';$('theme').setAttribute('aria-label',isLight?'Switch to dark theme':'Switch to light theme')}
$('theme').addEventListener('click',()=>{let isLight=document.documentElement.dataset.theme==='light';if(isLight)delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme='light';try{localStorage.setItem('pk-theme',isLight?'dark':'light')}catch{}themeText();drawChart()});
new ResizeObserver(()=>drawChart()).observe($('chart'));themeText();choose(0,true);
function use2D(){sceneReady=false;setMap(true);$('scene-status').textContent='2D material flow · WebGL unavailable'}
(async()=>{try{if(new URLSearchParams(location.search).get('view')==='2d'){use2D();return}let {createScene}=await import('./scene.mjs?v=traffic1');scene=createScene(stage,$('scene'));sceneReady=true;setMap(false)}catch(e){console.info('3D view unavailable; using 2D material board.',e.message);use2D()}})();
