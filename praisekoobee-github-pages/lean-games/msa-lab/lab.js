import {protocol} from './protocol.js?v=nelson58'
import {attach} from './export.js?v=nelson58'
import {graphIndex} from './ui.js?v=nelson58'
import {create,people,seq} from './studies.js?v=nelson58'
import {report} from './reports.js?v=nelson58'
import {$,select,table,plot,csv,f} from './ui.js?v=nelson58'
import {tools} from './tools.js?v=nelson58'
const modes=[
 ['Crossed R&R + EMP','Can the crew agree on thickness?','Each appraiser measures every tube in random order. Separate equipment variation from differences in technique.',10,3,3,0],
 ['Type 1','Check the master','One operator measures a certified 5.000 mm reference. Check repeatability and bias before releasing the gauge.',1,1,50,1],
 ['Linearity & bias','Check the full range','Measure five masters across the working range. A good zero check can hide a span error.',5,1,10,2],
 ['Stability','Monitor the gauge over time','Measure the same master across 40 shifts. Freeze limits after the first 20 and watch for drift.',40,1,1,3],
 ['Attribute agreement','Would you ship this tube?','Compare blinded weld inspection decisions with a certified panel. Look for inconsistent use of defect criteria.',30,3,2,4],
 ['Nested R&R','Inspect destructive coupons','Each appraiser receives distinct lots. Repeat readings use equivalent coupons from the same lot.',5,3,3,0],
 ['Expanded R&R','Compare two stations','Measure each tube at both stations with every operator. Check station variation before standardizing the line.',10,3,2,5]]
const remedies=['Standardize the measuring technique','Re-zero against the master','Calibrate across the full span','Stabilize gauge temperature','Retrain with boundary samples','Align both fixtures']
let k=0,P,O,R,T,method,plan,count,clock,first,fixed,plant,change
const nav=document.querySelector('nav[aria-label=Study]')
nav.innerHTML=modes.map(m=>'<button>'+m[0]+'</button>').join('')+'<button>Quality tools &amp; worksheets</button>'
function focus(id){plant?.focus(id)}
$('camera').onchange=()=>focus($('camera').value)
$('expand').onclick=()=>{$('expand').textContent=document.querySelector('.stage').classList.toggle('full')?'Return':'Expand'}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.stage.full'))$('expand').click()})
function choose(i){
 stop()
 nav.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 document.querySelector('.grid').hidden=$('results').hidden=i===7
 $('tools').hidden=i!==7
 if(i===7){tools(plan,count,k);return}
 k=i
 protocol(i)
 const [name,title,task,p,o,r]=modes[k]
 $('label').textContent='Study 0'+(k+1)+' / '+name;$('title').textContent=title;$('task').textContent=task
 const opt=(id,label,a,x)=>select(id,label,a,a.indexOf(x))
 $('setup').innerHTML=(o>1?opt('parts',k===5?'Lots per person':'Parts',k===4?[10,20,30,50]:[5,10,15,20],p)+opt('ops','Appraisers',[2,3],o):'')+
 (k!==3?opt('reps',k===1?'Readings':'Repeats',k===1?[25,50,100]:k===2?[5,10,15]:[2,3,4,5],r):'')+
 ([0,1,5,6].includes(k)?opt('tol','Tolerance width · mm',[.1,.2,.3,.5],.3):'')+
 (k===0?select('method','Analysis',['ANOVA · pool if p > .05','ANOVA · retain interaction','X̄ and R']):k===2?select('method','Bias test',['Sample range','Sample standard deviation']):k===6?select('stationModel','Station effect',['Random · all interactions','Fixed · part × operator and operator × station']):'')
 $('setup').onchange=()=>start()
 start()
}
function start(retest=false){
 plant?.update({call:''})
 stop();fixed=retest
 if(!fixed)first=null
 P=Number($('parts')?.value||modes[k][3]);O=Number($('ops')?.value||modes[k][4]);R=Number($('reps')?.value||modes[k][5])
 T=Number($('tol')?.value||.3);method=$('stationModel')?.selectedIndex?3:$('method')?.selectedIndex||0
 plan=create(k,P,O,R,fixed)
 if(k===5)plan.forEach(t=>{const delta=.006*Math.sin(4*t.i+7*t.j);t.x+=delta;t.y+=delta})
 if(k===6)plan.forEach(t=>t.station??=0)
 if(k===6)plan.sort((a,b)=>a.r-b.r||Math.sin(33*a.i+5*a.j+9*a.station+a.r)-Math.sin(33*b.i+5*b.j+9*b.station+b.r))
 count=0;$('book').open=false;$('report').innerHTML='<p>Choose <b>Run study</b> to collect all '+plan.length+' observations or <b>Measure one</b> to step through. Use Quality tools &amp; worksheets to prepare your own study.</p>'
 $('decision').innerHTML='';$('heading').textContent='Measurement record'
 $('coach').textContent=fixed?'Correction applied. Run a fresh study using the same design.':'The run sheet updates as the crew works. Collect the complete design before interpreting the results.'
 update()
}
function stop(){clearInterval(clock);clock=null;$('auto').textContent='Run study';plant?.update({running:false})}
const value=v=>k===4?(v?'Accept':'Reject'):f(v,4)
const id=t=>(k===5?people[t.j][0]+'–':'')+(k===3?'Shift ':k===1?'Master ':'P')+(t.i+1)
function sheet(){
 return [['Order','Sample','Appraiser','Trial',...(k===6?['Station']:[]),'Reading','Reference'],...plan.slice(0,count).map((t,i)=>[i+1,id(t),people[t.j],t.r+1,...(k===6?[t.station+1]:[]),value(t.y),k===0||k>=5?'—':k===4&&count<plan.length?'Hidden':value(t.x)])]
}
function update(){
 const t=plan[Math.max(0,count-1)],done=count===plan.length
 $('part').textContent=id(t)+' · '+people[t.j]+(k===6?' · Station '+(t.station+1):'')+' · '+(fixed?'Confirmation':'Initial')
 $('display').textContent=count?value(t.y)+(k===4?'':' mm'):'READY'
 $('count').textContent=count+' / '+plan.length+' readings'+(done?' · Complete':'')
 document.querySelector('progress').value=count/plan.length
 $('one').disabled=!!clock;$('csv').disabled=!count
 $('auto').textContent=clock?'Pause':'Run study'
 $('setup').querySelectorAll('select').forEach(e=>e.disabled=!!clock||(count>0&&!done))
 plant?.update({running:!!clock,readingStation:$('camera').value,reading:$('display').textContent,inspect:count?performance.now():0,values:{speed:18},change:!clock&&count?{station:$('camera').value,start:performance.now(),label:$('display').textContent}:null})
 if($('book').open||done||!count)writeSheet()
 if(done)finish()
}
function writeSheet(){const [h,...a]=sheet();$('sheet').innerHTML=table(h,a)}
$('book').ontoggle=()=>{if($('book').open)writeSheet()}
function tick(){if(count<plan.length)count++;if(count===plan.length)stop();update()}
$('auto').onclick=()=>{
 if(clock){stop();update();return}
 if(count===plan.length)start(fixed)
 clock=setInterval(tick,Math.min(340,Math.max(22,7200/plan.length)))
 $('coach').textContent='Collecting measurements. Pause to review individual readings.'
 update()
}
$('one').onclick=()=>{if(count===plan.length)start(fixed);tick()}
$('reset').onclick=()=>start();$('csv').onclick=()=>csv(modes[k][0],sheet())
function finish(){
 const a=report(k,plan,P,O,R,method,T)
 if(k===0&&Number.isFinite(a.score))window.dispatchEvent(new CustomEvent('mill-evidence',{detail:a.score}))
 plant?.update({call:a.issue?'gage':''})
 $('heading').textContent=modes[k][0]+' · '+(fixed?'Confirmation':'Results')
 $('coach').innerHTML='Study complete. Export results before changing settings or starting again. <a href="#results">Review results ↓</a>'
 $('report').innerHTML=(fixed?'<div class="call">'+a.metric+' · Before '+f(first.score)+' → After '+f(a.score)+'. '+(a.score<first.score?'The metric improved.':'No improvement on this metric.')+' Review the remaining risks before release.</div>':'')+'<div class="call">'+a.interpret+'</div>'+a.html+
 (k===4||k===3?'':plot('Gage run chart · reading order (mm)',[plan.map(t=>t.y)],seq(count,i=>i+1)))
 graphIndex($('report'))
 attach($('report'),$('heading').textContent,sheet)
 if(fixed){$('decision').innerHTML='<b>Verification complete.</b> Choose Run study to replay the confirmation or Reset to return to the initial study.';return}
 first=a
 $('decision').innerHTML='<h3>Supervisor decision</h3>Choose the first corrective action to test. Export your readings before starting the confirmation run.<div>'+remedies.map(v=>'<button>'+v+'</button>').join('')+'</div><p role="status"></p>'
 $('decision').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
 if(i===modes[k][6]){start(true);$('desk').scrollIntoView({block:'center'})}
 else $('decision').querySelector('p').textContent=['Compare operator averages and within-part spread.','Check the average offset from the certified value.','A changing bias calls for more than a zero check.','Compare early and late readings on the same standard.','Review which inspector disagrees with the certified examples.','Compare measurements across fixtures.'][modes[k][6]]
 })
}
nav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(i))
choose(0)
import('../doe-lab/factory.js').then(({createFactory})=>{
 plant=createFactory($('floor'),focus);focus($('camera').value);$('mode').textContent=plant.mode+' · Inspection crew'
}).catch(()=>{$('mode').textContent='Inspection station'})
