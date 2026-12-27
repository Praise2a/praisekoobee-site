const table=(h,rows)=>'<div class="scroll"><table><thead><tr>'+h.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const cards=items=>'<div class="metrics">'+items.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div>'
const btn=(label,cmd)=>'<button onclick="'+cmd+'">'+label+'</button>',opts=(arr,i)=>arr.map((v,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+v+'</option>').join('')
const $=id=>document.getElementById(id),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const money=v=>'$'+Math.round(v).toLocaleString('en-CA'),pct=(n,d=1000)=>(100*n/d).toFixed(1)+'%',note=(v,w=false)=>'<div class="note '+(w?'warn':'')+'">'+v+'</div>'
const link=name=>'<a href="https://praisekoobee.com/lean-games/'+name+'-lab/" target="_blank" rel="noopener">'
const key='northline-rca-v1',method=()=>$('method').value
let id=0,c,s,db={},wide=false,running=false,at=0,storageOK=true
try{db=JSON.parse(localStorage.getItem(key)||'{}');if(!db||typeof db!=='object'||Array.isArray(db))throw Error()}catch{db={};storageOK=false}
function save(){
 if(s.example){$('storage').textContent='Separate worked example. Use Save JSON to keep edits or Return to draft to exit.';return}
 db[c.id]=s
 try{localStorage.setItem(key,JSON.stringify(db));storageOK=true}catch{storageOK=false}
 $('storage').textContent=(storageOK?'Draft saved in this browser. ':'Storage unavailable. ')+ 'Use Save JSON to keep a portable copy of this investigation. Training records require site review before operational use.'
}
function migrateMethod(v){
 if(['DMAIC','PDCA'].includes(v?.method))v.method='8D'
 if(['DMAIC','PDCA'].includes(v?.doc))v.doc='8D'
}
function load(i){
 migrateMethod(db[cases[i].id])
 id=i;c=cases[i];s=db[c.id]||fresh(c);wide=false;$('view').textContent='Full facility'
 $('method').value=s.method||'8D';$('cases').value=i
 draw();paint(true)
}
window.paint=(focus=false)=>{
 if(focus)window.plant?.focus(wide?'plant':c.cam)
 sampleMill()
}
// Illustrative instrument samples only. Never write display values into the case record.
function sampleMill(){
 if(!window.plant||document.hidden)return
 const t=performance.now()/1000
 const wave=Math.sin(t*1.7)+0.4*Math.sin(t*3.1)
 const stable=s.fixed||s.verified
 const load=running?1.04:1
 const force=(44+wave*.3-(id===0&&!stable?3.6*(1+Math.sin(t*1.3)):0)).toFixed(1)
 const values={
  tension:(12+wave*.4).toFixed(1),speed:(20*load+wave*.5).toFixed(1),
  power:Math.round(180*load+wave*3),force,temp:Math.round(850+wave*4),
  flow:Math.round(48*load+wave*2),length:(6+wave*.002).toFixed(3),
  rpm:Math.round(500*load+Math.sin(t*1.94)*8+Math.sin(t*4.2)*3),pressure:(3+wave*.2).toFixed(1)
 }
 // Show squeeze force on the weld console for the weld integrity case.
 if(id===0)delete values.power
 const reading=id===0?force+' kN':Math.round(65+wave*3)+' scans/min'
 window.plant.update({call:!stable&&!s.hold?'case-'+c.cam:'',running,crewChecks:!quietMill.matches,rate:1.2,values,unsafe:false,reading,readouts:id===0?{welder:reading}:{},crossing:at})
 const samples=[reading,values.length+' m',Math.round(65+wave*3)+' scans/min',values.speed+' m/min',values.rpm+' rpm',values.temp+' °C',Math.round(12+wave*2)+' trips/h',Math.round(22+wave*3)+' min']
 const mode=$('mode')
 mode.textContent='Sim · '+samples[id]
 mode.title=window.plant.mode+' mill · Simulated '+['squeeze force','cut length','scan rate','line speed','spindle speed','furnace temperature','crossing rate','queue time'][id]
}
const quietMill=matchMedia("(prefers-reduced-motion: reduce)")
setInterval(sampleMill,450)
function visit(n){if(running)return;s.step=n;draw()}
function jump(n){visit(n);$('tabs').scrollIntoView({block:'start',behavior:'smooth'})}
function file(name){s.doc=name;jump(7)}
function tool(name){return btn(name,"file('"+name+"')")}
function msg(v){s.feedback=v;$('msg').textContent=v;save()}
const names=['Operator interview','Maintenance & change records','Independent measurement','Control plan audit']
function evidence(i){return [c.voice,c.log,c.check,c.escape][i]}
function choices(values,k){let a=values.map((text,i)=>({text,i}));let shift=(id+k)%a.length;return a.slice(shift).concat(a.slice(0,shift))}
function choose(values,key,k){return '<select aria-label="'+key+'" id="'+key+'"><option value="">Select a response…</option>'+choices(values,k).map(v=>'<option value="'+v.i+'">'+esc(v.text)+'</option>').join('')+'</select>'}
function choice(k){if(!$(k).value){msg('Choose a response before continuing.');$(k).focus();$(k).setCustomValidity('Select an option.');$(k).reportValidity();$(k).onchange=()=>$(k).setCustomValidity('');return null}return +$(k).value}
function fields(group,labels,print=false,type='fields'){
 return '<div class="fields">'+labels.map((l,i)=>{
 let k=group+'-'+i,v=s[type][k]||''
 return print?'<div class="record"><b>'+l+'</b>\n'+esc(v||'—')+'</div>':'<label>'+l+'<textarea maxlength="'+(group.startsWith('A3')?260:2000)+'" rows="2" data-store="'+type+'" data-key="'+esc(k)+'">'+esc(v)+'</textarea></label>'
 }).join('')+'</div>'
}
function nextStep(){return !s.defined?0:!s.hold?1:s.seen.length<4?2:!s.proven?3:!s.fixed?4:!s.verified?5:!s.closed?6:7}
// Candidate 6M explanations, indexed by scenario and linked to evidence records.
const maps=[
 ['Shift setup differences','Squeeze pressure drift','Setpoint-only release','Heat chemistry variation','UT repeatability','Ambient temperature change',1,'Actual force falls below the command during welding','Regulator overhaul was deferred','Overdue service did not trigger a formal risk review','Actual squeeze force','Continuous load-cell trace and first-off UT check'],
 ['Setup handover gap','Saw positioning drift','Previous trim offset retained','Short incoming stock','Laser drift','Thermal expansion',2,'The saw uses the previous diameter offset','The changeover routine retained a stale setting','Recipe changes lacked independent offset validation','Trim allowance','First-off length and trim reconciliation'],
 ['Label handling error','Printer queue caching','Parent heat reused on split','Label stock damage','Scanner misread','Poor tag visibility',2,'The printed heat belongs to the parent order','Reopening a split order reused the cached key','The release workflow lacked an independent match','Physical heat versus child order','Independent physical-tag scan and order comparison'],
 ['Service handover gap','Restricted cooling flow','Extended service interval','Filter loading','Temperature sensor bias','High ambient temperature',1,'Restricted flow reduces cooling during long runs','Filter differential pressure rose after the interval change','Maintenance interval changes lacked a condition check','Filter differential pressure','Differential pressure trend and alarm challenge'],
 ['Restart procedure variation','Worn insert','Insert counter reset','Hardness variation','Ring gauge bias','Thermal expansion',2,'The insert stays in service beyond its intended life','Job restart clears the counter for the same insert','Cut history was tied to job rather than insert identity','Pitch diameter and accumulated cuts','Calibrated thread gauge and insert history check'],
 ['Restart practice variation','Damper actuator fault','Standby command retained','Grade mix','Meter scaling error','Outside air temperature',2,'Excess exhaust persists during production','The standby command remains after the run signal','Transition testing did not cover standby recovery','Energy per tonne by grade','Meter reconciliation and damper state log'],
 ['Route briefing gap','Barrier relocation','Change review bypass','Sign visibility','Observer coding error','Blind corner on detour',5,'The temporary route exposes pedestrians to a transfer zone','A barrier moved without a revised traffic plan','Temporary changes bypassed independent traffic review','Positive route separation','Authorized EHS barrier and route inspection'],
 ['Shared assignment overlap','Cart unavailable','Conflicting cart reservations','Bundle mix','Scan delay','Aisle congestion',2,'Packing waits for the shared cart','Two stations reserve the same resource simultaneously','Scheduling did not check shared equipment capacity','Queue age and cart availability','Queue timestamps and reservation conflict check']
]
const toolTips={
 '8D':'Review D0–D3 for the boundary and containment. Use D4 to separate occurrence from escape, D5–D6 to record the pilot and D7–D8 for prevention and sign-off.',
 'A3':'Read down the left side for the gap and causes, then the right for actions and follow-up. Confirm an owner and date before printing.',
 '5W2H':'Confirm the affected population, time period and business impact. Keep causal assumptions out of the problem statement.',
 'Is / Is Not':'“Is not” shows the comparison group, which may still have findings. Replace Check, Compare and Confirm prompts with verified observations and record the source.',
 '5 Whys':'Trace occurrence, escape and system gaps separately. Stop at the last supported answer. Later questions are prompts for further evidence.',
 '6M fishbone':'Review three hypotheses on each of the six branches. Select a branch to edit its evidence and disposition. Only a successful reversal trial confirms an occurrence mechanism in this exercise.',
 'CAPA':'Check the action, accountable person, dates and effectiveness evidence. Record a pending decision if formal approval has not occurred.',
 'Control plan':'Confirm the characteristic, specification, sampling frequency and reaction plan. Obtain actual tolerances from the approved process document.',
 'Benefits':'After verification, enter comparable annual volume and recurring expense. Calculate the estimate and route it to Finance for independent review.'
}
function comparisonRows(){
 const high=Math.round(c.count*.83),low=c.count-high
 const area=['Line 2 weld station','Heavy-wall saw operation','Bundle labeling station','Forming drive','Second threading cell','Annealing furnace','Restricted transfer zone','Packing and dispatch'][id]
 return [
  [c.defect,(1000-c.count)+' '+c.unit+' without this finding',c.issue,'Last review period',c.id+' · case brief and baseline'],
  [area,'Check whether a comparable area was unaffected.','Compare the same product or activity across locations.','Check when the issue first appeared here.',c.id+' · case brief. Obtain location records.'],
  [c.is,c.isnt,'The finding rate is higher '+c.is+'.','Confirm the onset against dated records.',c.id+' · comparison groups, 500 each'],
  [high+' / 500 '+c.is,low+' / 500 '+c.isnt,((high-low)/5).toFixed(1)+' percentage points higher in the first group','Same review period, equal group sizes',c.id+' · '+c.count+' findings in 1,000 '+c.unit]
 ]
}
function draftFields(){
 if(s.example||s.guided===false||s.closed)return
 if(!s.generated||typeof s.generated!=='object'||Array.isArray(s.generated))s.generated={}
 function put(k,v){
 if(v==null||v==='')return
 if(!Object.hasOwn(s.fields,k)||(!s.fields[k]?.trim()&&!s.cleared?.[k])||(Object.hasOwn(s.generated,k)&&s.fields[k]===s.generated[k])){
 s.fields[k]=String(v);s.generated[k]=String(v)
 }}
 function row(n,i,...vs){vs.forEach((v,j)=>put(n+'-'+i+'-'+j,v))}
 const m=maps[id],goal=c.safe?'Zero observed incursions. EHS review required.':'≤ 20 findings per 1,000 in each of three follow-up windows'
 const gap=s.defined||c.issue,base=c.count+' / 1,000 '+c.unit+' ('+pct(c.count)+')',area=c.name+' · '+c.cam,impact=c.safe?'Potential pedestrian exposure. No financial valuation.':money(c.count*c.loss)+' estimated baseline cost per 1,000 '+c.unit
 const h=Math.round(c.count*.83),contrast=h+'/500 '+c.is+' versus '+(c.count-h)+'/500 '+c.isnt
 const held=s.hold?c.contain:'',all=s.seen.length===4,ev=s.seen.includes(3)?'E04 · '+c.escape:''
 const rep=s.attempts.find(t=>t.pass),proof=rep?c.causes[0]+' · '+[rep.x,rep.y,rep.z].join(' → ')+' findings per 200 (A–B–A).':''
 const fix=s.fixed?c.fixes[0]:'',gate=s.fixed?c.detect:'',both=fix&&fix+'. '+gate
 const pilot=s.runs.at(-1),trial=pilot?'Pilot '+s.runs.length+' · '+pilot.count+'/500 findings, '+pilot.missed+'/20 detection misses. '+(pilot.ok?'Accepted.':'Revise and repeat.'):''
 const result=s.verified?s.windows.join(', ')+' findings per 1,000. All three windows met target.':''
 const owner=c.safe?'EHS lead':'Quality lead',review='Proposed · '+owner+' to audit after 30 days.',release='Keep controls in place until '+owner+' verifies affected scope, disposition and written release authority.'
 const systemic=s.proven?'Working hypothesis · '+m[9]+'. Verify against revision history.':''
 row('5W2H',0,c.issue,area,'Last review period',c.safe?'Pedestrians and transfer crews':'Production and downstream customers',impact,'Review of '+c.unit,base)
 row('8D',0,c.id+' · '+c.issue,held)
 row('8D',1,null,'Proposed · '+owner,'Proposed · operations, quality, maintenance and the affected work team')
 row('8D',2,gap,'Investigate '+area+'. Compare '+c.is+' and '+c.isnt,goal,base+' · last review period')
 if(s.hold)row('8D',3,held,null,null,release)
 comparisonRows().forEach((values,i)=>row('Is / Is Not',i,...values))
 if(all){
 put('evidence-0',contrast);put('evidence-1','E03 · '+c.check)
 branches.forEach((b,i)=>{
 let cause=m[i],primary=i===m[6],ref=['E01 · '+c.voice,'E02 · '+c.log,'E04 · '+c.escape,'No material-specific test recorded.','E03 · '+c.check,'No direct environmental measurement recorded.'][i]
 if(primary)ref='E02 · '+c.log
 if(id===0&&i===3)ref='E03 · Matched coils reproduce the pattern.'
 let status=primary&&proof?'Verified in simulation · '+proof:i===2&&ev?'Escape review · '+ev:'Candidate only. Check against matched records before drawing a conclusion.'
 if(id===0&&i===3&&s.attempts.some(t=>t.a===1))status='Not supported by the heat restriction trial.'
 if(id===0&&i===0)status='Less likely. Both crews reported the same symptom.'
 if(id===0&&i===4)status='Reference checks passed. Review the complete measurement study.'
 row('6M fishbone',i,cause,ref,status)
 })
 }
 const rejected=s.attempts.filter(t=>!t.pass).map(t=>c.causes[t.a]+' · '+t.x+' → '+t.y+' → '+t.z+' per 200. No reversal.').join(' ')
 row('8D',4,proof,ev,systemic,rejected)
 if(s.proven){
 ;[systemic,review,release].forEach((v,i)=>put('handover-'+i,v))
 }
 row('8D',5,rejected,fix,gate,'Test 500 units plus 20 known exceptions. Require zero misses.')
 row('8D',6,trial,result)
 row('8D',7,gate,both&&'Proposed · train affected teams and observe a complete check.',s.verified?review:'')
 row('8D',8,proof&&'Verify the occurrence and escape mechanisms separately.',null,null,result&&'Monitor recurrence. Formal release remains pending.')
 ;[c.issue,base,goal,proof,both,s.fixed?'Proposed · '+owner+' to verify the change before release.':'',result,result&&review].forEach((v,i)=>row('A3',i,v))
 row('CAPA',0,gap,held,proof,'Corrective',both,c.safe?'Safety review required':'Review priority with quality lead','Proposed · '+owner,null,s.verified?'Verification passed in simulation. Approval pending.':trial?'Pilot review':'Open',null,trial,goal,result)
 row('Control plan',0,area,null,c.id+'-01',c.defect,m[10],null,null,m[11],null,null,gate,'Proposed · '+owner,held,release)
 if(!c.safe)row('Benefits',0,base,money(c.loss)+' per finding · model assumption',null,null,null,money(s.spent)+' · investigation expenditure')
}
function walk(){
 let n=nextStep(),i=s.step
 if(s.example)return ''
 if(s.guided===false)return btn('Turn on walkthrough','toggleWalk(true)')
 let prompts=[
 'Choose the statement with a count, denominator and time period. Review the 5W2H draft below.',
 'Select the response that protects everyone affected. Review the interim boundary before moving on.',
 'Open all four records. Compare the two groups of 500 and check whether the measuring system could explain the difference.',
 'Review the six branches. Compare E02 with E03, select a mechanism and run the reversal trial.',
 'Use the action that corrects the verified cause. Pair it with a release check that catches the gap in E04.',
 'Run the three fresh windows. Compare each with the target before transferring control.',
 'Review the handover and both registers. Complete the highlighted gaps, including ownership, timing and release status. Use “Pending” for outstanding approval. Never invent a sign-off.',
 'Review the case file and export your records.'
 ]
 let action=n===4&&!s.fixed?'<p><b>Occurrence</b> · '+c.fixes[0]+'</p><p><b>Escape</b> · '+c.detect+'</p>':''
 let tip=i===7?toolTips[s.doc]:i===n?prompts[n]:'Next · '+prompts[n]
 let nav=n!==i?btn('Continue → '+stages[n],'jump(nextStep())'):''
 if(i===4&&n===4)nav+=btn('Select suggested actions','suggestActions()')
 if(i===7){
 let list=Object.keys(forms),k=list.indexOf(s.doc)
 nav+=btn('Next record → '+list[(k+1)%list.length],"file('"+list[(k+1)%list.length]+"')")
 }
 return '<aside class="walk"><small>GUIDED REVIEW · '+esc(i===7?s.doc:stages[n])+'</small><p>'+tip+'</p>'+((i===3||i===4)&&n===4?action:'')+'<div class="row">'+nav+'<button id="missing" onclick="findBlank()">Next blank</button>'+btn('Hide walkthrough','toggleWalk(false)')+'</div><p id="hint"></p></aside>'
}
function suggestActions(){
 if(!s.proven||s.fixed)return
 $('fix').value='0';$('guard').value='0'
 $('fix').scrollIntoView({block:'center',behavior:'smooth'})
 msg('Review both choices, then run the pilot to check occurrence and detection.')
}
function toggleWalk(v){s.guided=v;draw()}
function findBlank(){
 let all=[...document.querySelectorAll('#work [data-store="fields"]:not(#controlPF *)')],blank=all.filter(t=>!t.value.trim())
 if(!blank.length){$('hint').textContent='No blank worksheet fields on this step. Review the entries before continuing.';return}
 let t=blank[0];if(t.closest('details'))t.closest('details').open=true
 t.focus();t.scrollIntoView({block:'center',inline:'center'})
 $('hint').textContent=blank.length+' blank fields. Enter verified information or explain why a field does not apply.'
}
function branchList(){
 return '<div class="branchlist"><b>Effect · '+c.defect+'</b>'+forms['6M fishbone'].map(([b],i)=>{
 let v=j=>esc(s.fields['6M fishbone-'+i+'-'+j]||'')
 return '<details><summary><strong>'+b+'</strong><span>'+(v(0)||'Review hypothesis')+'</span></summary><p>'+v(1)+'</p><p>'+v(2)+'</p></details>'
 }).join('')+'</div>'
}

function draw(){
 seedFish()
 draftFields()
 if(s.doc==='A3'&&s.guided!==false&&!s.example)proposePlan()
 if(['A3','5 Whys'].includes(s.doc))guideWhys()
 let n=nextStep()
 $('example').textContent=s.example?'Return to draft':'Worked example';$('reset').hidden=!!s.example;$('cases').disabled=!!s.example
 $('tag').textContent=c.id+'   /   '+method()+' · '+phases[$('method').selectedIndex][s.step]+'   /   '+(s.closed?'SIMULATION COMPLETE':'OPEN')
 $('subject').textContent=c.name;$('brief').textContent=c.issue
 $('stats').innerHTML=cards([['Baseline',pct(c.count)],['Target',c.safe?'0 observed':'≤ 2.0%'],['Case cost',money(s.spent)]])
 $('next').textContent=(n===s.step?'Current · ':'Continue → ')+stages[n]
 $('msg').textContent=s.feedback||'Start with the measured gap. Keep suspected causes out of the problem statement.'
 $('line').textContent=s.closed?'Review complete':s.verified?'Verified':s.hold?'Contained':'On hold'
 $('tabs').innerHTML=stages.map((v,i)=>'<button aria-pressed="'+(s.step===i)+'" onclick="visit('+i+')">'+(i<n?'✓ ':i+1+' · ')+v+'</button>').join('')
 let page=s.step
 $('work').innerHTML=page>n&&page!==7?note('Finish '+stages[n]+' before starting '+stages[page]+'. You can still open all forms in Case file.')+btn('Go to '+stages[n],'jump('+n+')'):[define,contain,investigate,root,correct,verify,control,documents][page]()
 $('work').insertAdjacentHTML('afterbegin',walk())
 document.querySelectorAll('#work td textarea, #work .implementation td input').forEach(t=>t.parentElement.dataset.label=t.getAttribute('aria-label'))
 if($('missing')&&!$('work').querySelector('[data-store="fields"]'))$('missing').hidden=true
 if(s.feedback&&s.step!==7)$('work').insertAdjacentHTML('afterbegin',note(esc(s.feedback)))
 controlProgress();save();paint()
}
function define(){
 return '<small>INCIDENT INTAKE · LAST 1,000 '+c.unit.toUpperCase()+'</small><h2>State the gap before explaining it</h2><p>In the last review period the audit team recorded '+c.count+' '+c.defect+' in 1,000 '+c.unit+'. '+(c.safe?'The target is zero incursions. Review recorded footage and virtual trials only.':'The interim training target is 20 or fewer per 1,000. Each affected unit carries an estimated '+money(c.loss)+' of avoidable cost.')+'</p>'+
 (s.defined?note(esc(s.defined)):choose([c.count+' '+c.defect+' per 1,000 '+c.unit+' in the last review period.','The operator needs more training.','The process is unreliable and needs a new machine.'],'statement',1)+btn('Confirm problem','confirmGap()'))+
 '<h3>5W2H · Problem definition</h3>'+worksheet('5W2H')+tool('Is / Is Not')+tool(method())
}
function confirmGap(){
 let a=choice('statement');if(a===null)return
 if(a){msg('Separate observation from blame. Select a measurable outcome with a denominator and period.');draw();return}
 s.defined=$('statement').selectedOptions[0].textContent;msg('Gap recorded. Define the affected boundary before testing.');jump(1)
}
function contain(){
 return '<h2>Protect the customer and the team</h2><p>Choose an interim response while the investigation proceeds. The simulated cost of an incomplete review is $350. No live release is permitted.</p>'+
 (s.hold?note(c.contain):choose([c.contain,'Record the concern and wait for the monthly review.','Review a single recent record and close the finding.'],'hold',2)+btn('Evaluate containment','hold()'))+
 worksheet('8D',false,3)
}
function hold(){
 let a=choice('hold');if(a===null)return
 if(a){s.spent+=350;s.actions.push('Containment rejected · '+$('hold').selectedOptions[0].textContent);msg('Exposure remains uncontrolled. Review cost +$350. Select a response that covers the full boundary.');draw();return}
 s.hold=true;s.spent+=850;s.actions.push('Interim containment · '+c.contain);msg('Containment recorded · $850. Obtain four independent records.');jump(2)
}
function split(){
 let high=Math.round(c.count*.83)
 return table(['Condition','Inspected','Findings','Rate'],[[c.is,500,high,pct(high,500)],[c.isnt,500,c.count-high,pct(c.count-high,500)]])
}
function pareto(){
 let n=c.count,a=Math.round(n*.46),b=Math.round(n*.28),d=Math.round(n*.17),cum=0
 return '<h3>Pareto · first point of detection</h3><p>Each finding is counted once. Detection location helps prioritize review but cannot establish a cause.</p>'+table(['Record source','Count','Relative frequency','Cumulative'],[a,b,d,n-a-b-d].map((v,i)=>{cum+=v;return [(c.safe?['Camera review','Observer log','Route audit','Team report']:['Final audit','In-process check','Shift review','Trace audit'])[i],v,'<div class="pareto-frequency"><div class="pareto-frequency-bar" aria-hidden="true"><span style="width:'+v/n*100+'%"></span></div><b>'+pct(v,n)+'</b></div>',pct(cum,n)]}))
}
function investigate(){
 return '<h2>Collect and challenge evidence</h2><p>Open each source. Record what supports or contradicts your initial theory. Each review costs $120 once.</p><div class="branch">'+names.map((v,i)=>'<div><b>E0'+(i+1)+' · '+v+'</b>'+(s.seen.includes(i)?'<p>'+evidence(i)+'</p>':btn('Review record','inspectRecord('+i+')'))+'</div>').join('')+'</div><div class="pair"><div><h3>Is / Is Not · matched exposure</h3>'+split()+tool('Is / Is Not')+'</div><div>'+pareto()+'</div></div>'+fields('evidence',['Observed differences and timing','Counterevidence / questions still open'])+ (s.seen.length===4?btn('Test a hypothesis →','jump(3)'):'')
}
function inspectRecord(i){
 if(!s.seen.includes(i)){s.seen.push(i);s.spent+=120}
 msg(s.seen.length+'/4 records collected. '+(s.seen.length===4?'Compare explanations in Root cause.':'Check the other sources.'));draw()
}
function openFish(){
 if(running)return
 file('6M fishbone')
 $('diagram').scrollIntoView({block:'start'})
}
// Preserve the original six worksheet keys for saved investigations.
const alternatives=[
 'Missed force check|Incorrect roll alignment|Worn squeeze rolls|Unstable weld power|Late first-piece check|Wrong weld recipe|Strip edge scale|Strip thickness spread|Force sensor bias|UT probe offset|Coolant temperature|Mill vibration',
 'Wrong length entered|Missed stop check|Blade deflection|Stop backlash|Wrong cut allowance|Datum not reset|Bent stock|Burred ends|Encoder slip|Rounding error|Swarf at stop|Saw bed vibration',
 'Labels exchanged|Skipped ID check|Duplicate print job|Feed roller slip|No label purge|Batch prints mixed|Weak tag adhesive|Low ink contrast|Stale scan record|ID truncation|Glare at station|Damp storage',
 'Missed filter check|Valve left closed|Pump wear|Fan belt slip|Wrong flush cycle|No flow check|Coolant deposits|Wrong fluid grade|Flow meter bias|Loose sensor|Blocked air intake|Hot air recirculation',
 'Wrong tool fitted|Missed wear check|Spindle runout|Loose tool holder|Wrong feed rate|Skipped first-off check|Surface scale|Oversized blanks|Worn gauge|Debris on gauge|Coolant warming|Machine vibration',
 'Manual override left|Missed mode check|Leaking duct|Fan drive fault|Wrong purge time|Overlapping cycles|Wet charge|Variable load mass|Wrong meter boundary|Clock mismatch|Crosswinds|Open bay doors',
 'Unbriefed visitors|Missed hand signal|Beacon failure|Gate latch fault|No crossing check|Shared entry times|Faded floor tape|Damaged cones|Double counting|Missed crossings|Low lighting|High noise',
 'Late dispatch call|Unclear cart owner|Wheel damage|Battery depletion|Large transfer lots|No return priority|Unstable stacks|Damaged pallets|Clock mismatch|Duplicate wait logs|Blocked staging bay|Long detour'
].map(v=>v.split('|'))
const fishName='6M fishbone'
for(let k=1;k<3;k++)branches.forEach(b=>forms[fishName].push([b+' · '+(k+1),...forms[fishName][0].slice(1)]))
function seedFish(){
 branches.forEach((b,i)=>{
  const options=[maps[id][i],...alternatives[id].slice(i*2,i*2+2)]
  options.forEach((v,k)=>{
   const key=fishName+'-'+(i+k*6)+'-0'
   if(!Object.hasOwn(s.fields,key)&&!s.cleared?.[key])s.fields[key]=v
  })
 })
}
function bone(i,x,y,d){
 const label=branches[i]
 const paths=[0,1,2].map(k=>{
  const value=s.fields[fishName+'-'+(i+k*6)+'-0']||'Add a hypothesis'
  const end=155+25*k,level=52+48*k
  const lines=value.replace(/\s+/g,' ').match(/.{1,20}(?:\s|$)|.{1,20}/g)||[]
  if(lines.length>2)lines[1]=lines[1].slice(0,18)+'…'
  const base=d*level-6
  const idx=i+k*6
 return '<g class="cause" role="button" tabindex="0" aria-label="Trace 5 Whys · '+esc(hypothesis(idx)).replaceAll('"','&quot;')+'" onclick="traceWhy('+idx+')" onkeydown="if(event.key===&quot;Enter&quot;||event.key===&quot; &quot;){event.preventDefault();traceWhy('+idx+')}"><rect x="0" y="'+(d*level-36)+'" width="'+end+'" height="40" fill="transparent"/><title>'+esc(value)+'</title><path d="M2 '+d*level+'H'+end+'" stroke="#508b88" stroke-width="1.6"/><circle cx="'+end+'" cy="'+d*level+'" r="3" fill="#096962"/>'+lines.slice(0,2).map((v,j)=>'<text x="2" y="'+(base+(j-(lines.length>1?1:0))*16)+'">'+esc(v)+'</text>').join('')+'</g>'
 }).join('')
 return '<g transform="translate('+x+' '+y+')"><path d="M130 '+4*d+'L230 '+196*d+'" stroke="#096962" stroke-width="2.5"/><rect x="68" y="-13" width="124" height="26" rx="5" fill="#d9f2ec"/><text x="130" y="5" text-anchor="middle" font-weight="bold" fill="#075d55">'+label+'</text>'+paths+'</g>'
}
function whyIndex(){
 return Number.isInteger(s.whyIndex)&&s.whyIndex>=0&&s.whyIndex<18?s.whyIndex:-1
}
function sheetKey(name){
 return name==='5 Whys'&&whyIndex()>=0?'WhyBranch'+whyIndex():name
}
function hypothesis(i){
 return i<0?'Case overview':branches[i%6]+' · '+(s.fields[fishName+'-'+i+'-0']||'Unnamed hypothesis')
}
function traceWhy(i){
 if(running)return
 s.whyIndex=i
 if(s.step===7&&s.doc==='A3'){
  guideWhys()
  $('inlineWhy').innerHTML=inlineWhy()
  save()
 }else{
  s.doc='5 Whys'
  visit(7)
 }
 $('whyGuide').scrollIntoView({block:'start'})
}
function whyGuide(){
 const i=whyIndex(),key=fishName+'-'+i+'-'
 const options=[-1,...Array.from({length:18},(_,j)=>j%3*6+Math.floor(j/3))]
 const facts=i<0?c.issue:[s.fields[key+1],s.fields[key+2]].filter(Boolean).join(' · ')||'No evidence recorded for this branch yet. Compare affected and unaffected units.'
 return '<section id="whyGuide"><label>Fishbone hypothesis<select onchange="traceWhy(Number(this.value))">'+options.map(j=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+esc(hypothesis(j))+'</option>').join('')+'</select></label><p>'+esc(facts)+'</p>'+(s.doc==='A3'?btn('Back to diagram','document.getElementById(&quot;a3Fish&quot;).scrollIntoView()'):btn('Back to fishbone','openFish()'))+'<p>Each hypothesis has its own notes. Start with occurrence, then check why detection failed and which system control needs review. Use the previous answer for the next question. Stop when the evidence runs out.</p></section>'
}
function guideWhys(){
 const i=whyIndex(),m=maps[id],base=sheetKey('5 Whys')+'-'
 const trial=s.attempts.find(t=>t.pass)
 const linked=i===m[6]&&(s.fields[fishName+'-'+i+'-0']===m[i]||(s.example&&id===0&&s.fields[fishName+'-'+i+'-0']==='Pressure regulator drift'))
 const supported=trial&&(i<0||linked)
 const label=i<0?c.defect:hypothesis(i)
 const starts=[i<0?'Why did we observe '+c.defect+'?':'How could “'+label+'” lead to '+c.defect+'?', 'Why did the release check miss '+c.defect+'?', 'Which system control could have prevented this gap?']
 const checks=['Compare affected and unaffected units. Look for a repeatable change when the suspected condition is removed.','Review E04 and compare the release rule with the actual process condition.','Review the control plan, revision history and assigned owner.']
 s.generated??={}
 function suggest(k,v){
  if(s.cleared?.[k]||s.fields[k]&&s.fields[k]!==s.generated[k])return
  if(v)s.fields[k]=s.generated[k]=v.slice(0,2000)
  else if(Object.hasOwn(s.generated,k)){delete s.fields[k];delete s.generated[k]}
 }
 for(let j=0;j<15;j++){
  const group=Math.floor(j/5),depth=j%5,k=base+j+'-',prev=s.fields[base+(j-1)+'-1']
  let q=depth===0?starts[group]:prev?'Why did this happen? “'+prev.slice(0,250)+'”':'What explains the previous link in the '+['occurrence','escape','system'][group]+' chain?'
  let a='',e=depth?'Identify a record or test that could confirm or contradict the previous answer.':checks[group]
  if(j===0&&i>=0)e=s.fields[fishName+'-'+i+'-1']||e
  if(j===0&&supported){a=m[7];e=c.causes[0]+' · '+[trial.x,trial.y,trial.z].join(' → ')+' findings per 200 in the simulated A–B–A trial.'}
  if(j===1&&supported&&prev===m[7]){a='Possible explanation · '+m[8];e='E02 · '+c.log+' Check timing and confirm the causal link.'}
  if(j===5&&s.seen.includes(3)){a=c.escape;e='E04 · Control audit. Check applicability to this hypothesis.'}
  if(j===10&&supported){a='Working hypothesis · '+m[9];e=checks[2]}
  suggest(k+0,q);suggest(k+1,a);suggest(k+2,e)
 }
}

function phoneFish(){
 return '<figure class="phoneFish"><figcaption>6M · Cause and effect</figcaption><svg viewBox="0 0 248 1330" role="group" aria-label="Potential causes by category"><path d="M230 214V1310H124v18" stroke="#174961" stroke-width="3" fill="none"/>'+branches.map((_,i)=>bone(i,0,18+i*216,1)).join('')+'</svg><div class="effect"><small>EFFECT</small>'+esc(c.defect)+'</div></figure>'
}
function fish(){
 return '<p>Select a cause on the diagram to trace its 5 Whys. Record your findings separately for each hypothesis.</p>'+phoneFish()+branchList()+'<div class="scroll fishwrap"><svg class="fish" viewBox="0 0 975 440" role="group" aria-label="Six category fishbone diagram"><path d="M4 220H788" stroke="#174961" stroke-width="3"/><rect x="784" y="188" width="187" height="64" rx="8" fill="#15394b"/><text x="877" y="225" text-anchor="middle" fill="white">'+esc(c.defect)+'</text>'+branches.map((_,i)=>bone(i,6+i%3*252,i<3?24:416,i<3?1:-1)).join('')+'</svg></div>'
}
function trialTable(){
 return table(['Hypothesis','Exposed / 200','Removed / 200','Reintroduced / 200','Interpretation'],s.attempts.map(t=>[c.causes[t.a],t.x,t.y,t.z,t.pass?'Reproduced':'No clear reversal']))
}
function root(){
 return '<h2>Can you reproduce the mechanism?</h2>'+fish()+tool('6M fishbone')+tool('5 Whys')+
 '<p>Use the records to choose a hypothesis. The virtual A–B–A trial holds other conditions constant across three groups of 200 '+c.unit+'. We require at least a 70% reduction on removal and a rebound to at least 80% of the initial count. These are teaching criteria. Do not recreate hazardous conditions on site.</p>'+split()+
 (s.proven?note('Occurrence verified · '+c.causes[0]):'<div class="trialAction"><label for="cause">Choose a potential cause to test</label>'+choose(c.causes,'cause',1)+btn('Run virtual trial · $600','testCause()')+'</div>')+trialTable()+
 '<h3>Evidence log</h3>'+names.map((v,i)=>'<p><b>E0'+(i+1)+'</b> '+evidence(i)+'</p>').join('')+worksheet('8D',false,4)+(s.proven?btn('Choose permanent actions','jump(4)'):'')
}
function animate(done){
 if(running)return
 running=true;at=performance.now();paint();$('line').textContent='Virtual trial'
 let controls=[...document.querySelectorAll('button,select,input,textarea')];controls.forEach(t=>t.disabled=true)
 msg('Simulating controlled observations…')
 setTimeout(()=>{running=false;controls.forEach(t=>t.disabled=false);done();draw()},1450)
}
function testCause(){
 let a=choice('cause');if(a===null)return
 animate(()=>{
 let x=Math.round(c.count*.31),y=a?x-2:Math.floor(x*.12),z=x+1
 s.proven=y<=.3*x&&z>=.8*x;s.attempts.push({a,x,y,z,pass:s.proven});s.spent+=600
 msg(s.proven?'The simulated response reversed. Now address the escape point.':'The response persisted. Review E02 before funding a correction.')
 })
}
function correct(){
 return '<h2>Prevent occurrence and escape</h2>'+note('Occurrence · '+c.causes[0]+'<br>Escape · '+c.escape)+
 (s.fixed?note('Pilot accepted. Validate on fresh observations.'):('<h3>1 · Process correction</h3>'+choose(c.fixes,'fix',2)+'<h3>2 · Detection control</h3>'+choose([c.detect,'Add a weekly reminder without a release check.','Repeat the current check without changing its coverage.'],'guard',1)+'<p>Run a 500-unit pilot and challenge the detection control with 20 known exceptions. Each iteration costs $1,500.</p>'+btn('Run pilot','pilot()')))+
 table(['Process action','Findings / 500','Missed / 20','Decision'],s.runs.map(v=>[c.fixes[v.a],v.count,v.missed,v.ok?'Accepted':'Revise']))+worksheet('8D',false,5)+tool('CAPA')+(s.fixed?btn('Verify on new data','jump(5)'):'')
}
function pilot(){
 let a=choice('fix'),g=choice('guard');if(a===null||g===null)return
 animate(()=>{
 let count=a?Math.floor(c.count*.48):c.safe?0:5,missed=g?6:0
 s.fixed=count<=(c.safe?0:10)&&!missed;s.spent+=1500;s.runs.push({a,g,count,missed,ok:s.fixed})
 msg(a?'The correction left the occurrence mechanism in place.':g?'The detector missed six challenges. Keep containment active.':'Both checks passed. Run three follow-up windows.')
 })
}
function results(){
 let n=s.windows.reduce((a,b)=>a+b,0),rate=n/3000
 return table(['Period','Units','Findings','Rate'],[['Baseline',1000,c.count,pct(c.count)],...s.windows.map((v,i)=>['Follow-up '+(i+1),1000,v,pct(v)]),['Combined',3000,n,pct(n,3000)]])+note(c.safe?'No incursions observed in 3,000 simulated crossings. Zero observations cannot establish zero risk. Independent EHS authorization is still required.':'Estimated avoided cost per 1,000 units = '+money((c.count-rate*1000)*c.loss)+'. This assumes the baseline would persist. Case expenditure is '+money(s.spent)+'. Recurring control expense and finance approval are still required.')
}
function verify(){
 return '<h2>Check sustained performance</h2><p>Use three separate simulated windows of 1,000 '+c.unit+'. Every window must meet the target and every detection challenge must pass. Pilot observations are excluded.</p>'+(s.verified?trend()+results():btn('Run three verification windows · $900','validateRun()'))+worksheet('8D',false,6)+tool('Benefits')+(s.verified?btn('Build the control plan','jump(6)'):'')
}
function validateRun(){animate(()=>{s.windows=c.safe?[0,0,0]:[8+id,12+id,7+id];s.spent+=900;s.verified=s.windows.every(v=>v<=(c.safe?0:20))&&s.runs.at(-1).missed===0;msg('Three windows passed. Assign a control owner and define the response.')})}
function emptyRegister(){
 return ['CAPA','Control plan'].find(name=>s.rows[name]===0)
}
function controlProgress(){
 if(!$('coverage'))return
 const fields=[...document.querySelectorAll('#work textarea[data-store="fields"]:not(#controlPF *)')]
 const blanks=fields.filter(t=>!t.value.trim())
 fields.forEach(t=>t.classList.toggle('needed',!t.value.trim()))
 if(emptyRegister()){
  $('coverage').textContent='Select Add row in '+emptyRegister()+' to continue. Each register needs an entry for closure.'
  $('nextGap').hidden=true
  return
 }
 const done=fields.length-blanks.length
 $('coverage').textContent=Math.floor(100*done/fields.length)+'% filled · '+done+' of '+fields.length+' fields · '+(blanks.length?blanks.length+' remaining':'Review entries before checking closure')
 $('nextGap').hidden=!blanks.length
}
function nextGap(){
 const t=document.querySelector('#work textarea.needed')
 if(t){t.focus();t.scrollIntoView({block:'center',inline:'center'})}
}
function guideControl(){
 if(emptyRegister()){
  const add=document.querySelector('#work [data-add="'+emptyRegister()+'"]')
  add?.focus()
  add?.scrollIntoView({block:'center'})
  return
 }
 const dialog=$('controlGuide')
 const blank=[...document.querySelectorAll('#work textarea.needed')]
 const field=blank[0]
 if(!field){
  dialog.innerHTML='<h2 id="guideTitle">All fields filled</h2><p>Review the handover, actions and control plan. Training closure checks completeness only. Pending approvals still require review.</p><button onclick="this.closest(\'dialog\').close()">Review tables</button> <button class="primary" onclick="this.closest(\'dialog\').close();closeTraining()">Check closure readiness</button>'
 }else{
  field.scrollIntoView({block:'center',inline:'center'})
  const parts=field.dataset.key.split('-'),group=parts.slice(0,-1).join('-'),col=Number(parts.at(-1))
  const action=group.startsWith('CAPA')
  const title=group==='handover'?field.parentElement.firstChild.textContent:field.getAttribute('aria-label')
  const suggestion=controlDraft()[group]?.[col]||''
  const hints=group==='handover'?['Describe the system gap and proposed change.','Name a reviewer and review date.','State when containment can end and who authorizes it.']:action?
  ['Identify the finding and its source.','Describe the immediate protection.','Link the cause to trial results.','Classify the action.','Describe the corrective change.','Record the risk assessment or mark it pending.','Name the person or role responsible.','Set a proposed deadline.','Record actual progress.','Use the actual completion date or mark it pending.','Cite the pilot results.','Set a measurable acceptance target.','Record follow-up findings and review timing.','Describe what could still fail.','Record the actual reviewer or leave verification pending.','Never invent a signature. Record pending approval until authorized.']:
  ['Identify the operation.','Name the equipment that controls this characteristic.','Use the characteristic reference from the plan.','Name the product outcome being checked.','Identify the process variable to monitor.','Use the approved classification or mark it pending.','Use approved limits only. Flag unavailable limits for review.','Specify the instrument or inspection method.','State how many units to check.','State when to check.','Describe the control and record.','Assign the responsible role.','Explain what to isolate and who to notify.','Identify the authorized release role or mark it pending.']
  dialog.innerHTML='<small>'+esc(group.split('-')[0])+' · '+blank.length+' remaining</small><h2 id="guideTitle">'+esc(title)+'</h2><p>'+hints[col]+'</p><label>'+(suggestion?'Suggested entry · edit as needed':'Enter details for this additional row')+'<textarea id="guideValue" required rows="3" maxlength="'+field.maxLength+'"></textarea></label><button class="primary" id="acceptGuide">Save and continue</button> <button id="exitGuide">Return to field</button>'
  const input=$('guideValue')
  input.value=suggestion
  $('exitGuide').onclick=()=>{dialog.close();field.focus()}
  $('acceptGuide').onclick=()=>{
   if(!input.value.trim()){input.value='';input.reportValidity();return}
   field.value=input.value.trim()
   field.dispatchEvent(new Event('input',{bubbles:true}))
   guideControl()
  }
 }
 if(!dialog.open)dialog.showModal()
 dialog.querySelector('button').focus()
}
function controlDraft(){
 if(!s.verified||s.closed)return
 const m=maps[id],owner=c.safe?'EHS lead':'Quality lead'
 const [equipment,sample,frequency]=[
 ['HF weld squeeze stand','Every weld','Continuous force monitoring'],
 ['Cutoff saw','First cut after each change','Each recipe change'],
 ['Label printer and scanner','Every split bundle','Before dispatch'],
 ['Drive cooling circuit','All operating cycles','Continuous monitoring'],
 ['Threading lathe','First part after restart or insert change','Each restart and tool change'],
 ['Furnace and exhaust controls','Every production campaign','Each shift and mode change'],
 ['Pedestrian crossing barriers','Every designated crossing','Before route changes and each shift'],
 ['Shared transfer cart','Every cart request','Each dispatch']
 ][id]
 const trial=s.attempts.find(t=>t.pass),run=s.runs.at(-1)
 const rows={
 'handover':['Review '+m[9]+'. '+c.fixes[0],'Proposed · '+owner+' in 30 days','Maintain containment until '+owner+' reviews evidence and obtains written site authorization.'],
 'CAPA-0':[s.defined||c.issue,c.contain,c.causes[0]+(trial?' · '+[trial.x,trial.y,trial.z].join(' → ')+' per 200':''),'Corrective',c.fixes[0]+' · '+c.detect,'Pending site risk assessment','Proposed · '+owner,'Proposed · Day 10','Verified in simulation only','Pending confirmation',run?run.count+' findings per 500 · '+run.missed+' missed per 20':'Review pilot record',c.safe?'Zero observed incursions':'≤20 findings per 1,000 in each window',s.windows.join(', ')+' per 1,000 · Review date pending','Recurrence possible if controls fail. Reassess on site.','Pending independent review','Pending approval'],
 'Control plan-0':[c.name,equipment,c.id+'-01',c.defect,m[10],'Pending site classification','Confirm approved site limits before use',m[11],'Proposed · '+sample,'Proposed · '+frequency,c.detect,'Proposed · '+owner,c.contain,'Pending written site authorization']
 }
 return rows
}
function autoControl(){
 if(emptyRegister()){
  const add=document.querySelector('#work [data-add="'+emptyRegister()+'"]')
  add?.focus()
  add?.scrollIntoView({block:'center'})
  return
 }
 const rows=controlDraft()
 if(!rows)return
 for(const [group,values] of Object.entries(rows))values.forEach((value,j)=>{
  const k=group+'-'+j
  if(!s.fields[k]?.trim()){s.fields[k]=value;delete s.cleared?.[k]}
 })
 draw()
}
function control(){
 return '<h2>Transfer ownership and prevent recurrence</h2>'+note(c.detect)+
 '<div class="note" id="controlTools"><strong id="coverage" role="status"></strong><p>Draft the handover and first rows of CAPA and the control plan. Existing entries stay unchanged. Review proposed details and pending approvals. Complete or remove extra rows.</p>'+(s.closed?'':btn('Auto-fill Control Plan and CAPA','autoControl()'))+' <button id="nextGap" onclick="nextGap()">Next blank field</button></div>'+
 '<p>Complete the first CAPA and control-plan rows below. Document a systemic cause, a review date and the authority for removing containment. Training closure does not approve equipment restart or product release.</p>'+
 fields('handover',['Systemic cause and process change','Next review date and owner','Containment removal criteria and authority'])+
 '<h3>Corrective and preventive actions</h3>'+register('CAPA',false)+
 '<div id="controlPF"><h2>PFMEA</h2><p>This worksheet is shared with 8D · D7. Review ratings separately from the Control completion check.</p>'+pfSheet(false,true)+'</div>'+
 '<h3>Control plan</h3>'+register('Control plan',false)+
 (s.closed?note('Training review completed. Retain authorization records separately.'):'<dialog id="controlGuide" aria-labelledby="guideTitle"></dialog><button class="primary" onclick="guideControl()">Guide me</button> '+btn('Check closure readiness','closeTraining()'))+tool('PFMEA')+tool('8D')+tool('A3')
}
function closeTraining(){
 if(emptyRegister()){
  const add=document.querySelector('#work [data-add="'+emptyRegister()+'"]')
  add?.focus()
  add?.scrollIntoView({block:'center'})
  return
 }
 if($('controlGuide')&&document.querySelector('#work textarea.needed'))return guideControl()
 if(s.guided!==false&&document.querySelector('#missing')&&[...document.querySelectorAll('#work [data-store="fields"]:not(#controlPF *)')].some(t=>!t.value.trim())){findBlank();return}
 if(!s.verified)return
 for(let i=0;i<3;i++)if(!s.fields['handover-'+i]?.trim())return alert('Complete the three handover fields.')
 for(let name of ['CAPA','Control plan'])for(let i=0;i<s.rows[name];i++)for(let j=0;j<forms[name].length;j++){
 let v=s.fields[sheetKey(name)+'-'+i+'-'+j]
 if(!v?.trim())return alert('Complete '+name+' row '+(i+1)+' · '+forms[name][j]+'. Record N/A with a reason where appropriate.')
 }
 s.closed=true;msg('Training review complete. Field presence checked. Approval and effectiveness require human review.');jump(7)
}
function rowButton(name,i,count){
 const action='Remove row'
 return '<button class="removeRow" aria-label="'+action+' '+name+' row '+(i+1)+'" onclick="removeRow(\''+name+'\','+i+')">'+action+'</button>'
}
function removeRow(name,index){
 const plan=name==='Implementation',count=plan?planCount():s.rows[name]
 if(running||index<0||index>=count)return
 const cols=plan?planCols:forms[name]
 const key=plan?planKey:(i,j)=>name+'-'+i+'-'+j
 if(cols.some((_,j)=>s.fields[key(index,j)]?.trim())&&!confirm('Remove'+' '+name+' row '+(index+1)+' and its entries?'))return
 s.cleared??={}
 for(let i=index;i<count;i++)cols.forEach((_,j)=>{
  const k=key(i,j),next=key(i+1,j)
  for(const data of [s.fields,s.generated,s.cleared]){
   if(!data)continue
   if(i+1<count&&Object.hasOwn(data,next))data[k]=data[next]
   else delete data[k]
  }
  if(i===0&&!s.fields[k]){s.fields[k]='';s.cleared[k]=true}
 })
 if(plan){
  const ids=planSources()
  ids.splice(index,1)
  s.planSources=ids.length?ids:[-1]
  s.planCount=count-1
 }else{
  s.rows[name]=count-1
  s.closed=false
 }
 draw()
}
function planSources(){
 return Array.from({length:planCount()},(_,i)=>Array.isArray(s.planSources)?s.planSources[i]??-1:i<3?i:-1)
}
function register(name,print){
 let labels=forms[name]
 return (!print&&!s.rows[name]?note('No rows. Select Add row to start a new entry.'):'')+table(['ID',...labels],Array.from({length:s.rows[name]},(_,i)=>[''+(i+1)+(print?'':rowButton(name,i,s.rows[name])),...labels.map((v,j)=>{
 let k=name+'-'+i+'-'+j
 return print?esc(s.fields[k]||'—'):'<textarea aria-label="'+esc(v)+' row '+(i+1)+'" maxlength="1200" data-store="fields" data-key="'+esc(k)+'">'+esc(s.fields[k])+'</textarea>'
 })]))+(print?'':'<button data-add="'+name+'" onclick="addRow(this.dataset.add)">Add row</button>'+btn('Export register CSV',"csv('"+name+"')"))
}
function addRow(n){if(s.rows[n]>=100)return alert('This register holds 100 rows.');s.rows[n]++;s.closed=false;draw()}
function matrix(name){
 let rows=forms[name],cols=rows[0].slice(1)
 return table([name,...cols],rows.map(([title,...labels],i)=>[title,...labels.map((_,j)=>esc(s.fields[sheetKey(name)+'-'+i+'-'+j]||'—'))]))
}
function trend(){
 let vals=[c.count,...s.windows],labels=['Baseline','Window 1','Window 2','Window 3'],y=n=>110-n*80/c.count
 return '<svg viewBox="0 0 480 145" role="img" aria-label="Findings per thousand by window"><g font-family="Arial" font-size="12" fill="#163f55">'+vals.map((v,j)=>'<rect x="'+(36+110*j)+'" y="'+y(v)+'" width="58" height="'+(110-y(v))+'" fill="'+(j?'#087164':'#af5525')+'"/><text text-anchor="middle" x="'+(65+110*j)+'" y="'+(y(v)-5)+'">'+v+'</text><text x="'+(65+110*j)+'" y="129" text-anchor="middle">'+labels[j]+'</text>').join('')+'<path d="M15 '+y(c.safe?0:20)+'H460" stroke="#922d1c" stroke-dasharray="5 3"/><text x="464" y="'+y(c.safe?0:20)+'">'+(c.safe?0:20)+'</text></g></svg>'
}
const planCols=['Action','Owner','Due date','Status']
function planCount(){return Number.isInteger(s.planCount)&&s.planCount>=0&&s.planCount<=50?s.planCount:3}
function planKey(i,j){return i===0&&j===0?'A3-5-0':'Plan-'+i+'-'+j}
function planRows(){
 return Array.from({length:planCount()},(_,i)=>planCols.map((_,j)=>s.fields[planKey(i,j)]||''))
}
const planTeam=['Marcus Reed','Daniel Ortiz','Aisha Bello','Emily Chen','Noah Singh','Sofia Reyes','James Okafor','Grace Kim','Maya Patel','Avery Brooks']
function validPlanDate(v){
 return /^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v
}
function planDate(days){
 if(!validPlanDate(s.planStart)){
  const now=new Date()
  s.planStart=validPlanDate(s.meta.Date)?s.meta.Date:new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 }
 const date=new Date(s.planStart)
 date.setUTCDate(date.getUTCDate()+days)
 return date.toISOString().slice(0,10)
}
function proposePlan(){
 const owner=planTeam[id], reviewer=planTeam[c.safe?9:8]
 const proposed=[
 [s.proven?c.fixes[0]:'Confirm the cause of '+c.defect+' before selecting the process change',owner,planDate(10),s.fixed?'Pilot passed':'Proposed'],
 [s.proven?c.detect:'Review the current check for '+c.defect+' and identify what it misses',reviewer,planDate(10),s.fixed?'Detection test passed':'Proposed'],
 ['Verify three groups of 1,000 '+c.unit+' against the target of '+(c.safe?'zero findings':'≤ 20 findings per group'),reviewer,planDate(40),s.verified?'Target met in simulation':'Pending verification']
 ]
 s.generated??={}
 planSources().forEach((source,i)=>proposed[source]?.forEach((v,j)=>{
  const k=planKey(i,j)
  if(!s.cleared?.[k]&&(!s.fields[k]||s.generated[k]===s.fields[k]))s.fields[k]=s.generated[k]=v
 }))
}
function planHelp(){
 if(!planCount())return 'Select Add action to start a new plan.'
 const missing=planRows().flatMap((row,i)=>row.map((v,j)=>(j===2?validPlanDate(v):v.trim())?null:[i,j]).filter(Boolean))[0]
 return missing?'Complete row '+(missing[0]+1)+' · '+planCols[missing[1]]+'. '+['Describe one specific change.','Enter the full name of the person responsible.','Enter the agreed deadline.','Record current progress and the evidence needed to close.'][missing[1]]:'All rows filled. Confirm each owner and deadline before accepting the plan.'
}

function planTable(print){
 const rows=planRows().map((row,i)=>row.map((v,j)=>{
  if(print)return esc(v||'—')
  const attrs=' aria-label="'+planCols[j]+' row '+(i+1)+'" data-store="fields" data-key="'+planKey(i,j)+'"'
  if(j===1)return '<input type="text" list="planNames" placeholder="Full name" maxlength="160"'+attrs+' value="'+esc(v)+'">'
  if(j===2)return '<input type="date"'+attrs+' value="'+(validPlanDate(v)?v:'')+'">'+(v&&!validPlanDate(v)?'<small class="oldDue">Previous entry · '+esc(v)+'</small>':'')
  return '<textarea rows="3" maxlength="1200"'+attrs+'>'+esc(v)+'</textarea>'
 }))
 if(!print)rows.forEach((row,i)=>row[0]+=rowButton('Implementation',i,rows.length))
 return '<div class="implementation">'+(print?'<p>Training draft · Confirm owners and deadlines.</p>':'<p>Choose a fictional team member or enter a full name. Suggested deadlines are 10 or 40 days after '+planDate(0)+'.</p><datalist id="planNames">'+planTeam.map(name=>'<option value="'+name+'"></option>').join('')+'</datalist><div class="note" id="planHelp" role="status">'+planHelp()+'</div>')+table(planCols,rows)+(print||planCount()===50?'':btn('Add action','addAction()'))+'</div>'
}
function addAction(){
 s.planCount=Math.min(50,planCount()+1)
 draw()
 document.querySelector('.implementation tr:last-child textarea').focus()
}

function inlineWhy(){
 return '<h3>5 Whys</h3>'+whyGuide()+worksheet('5 Whys')
}
function causePanel(print,notes){
 const chart='<div id="a3Fish"><h3>6M fishbone</h3>'+fish()+'</div>'
 if(print)return chart+notes+'<b>5 Whys · '+esc(hypothesis(whyIndex()))+' · See attached analysis</b>'
 return chart+'<div id="inlineWhy">'+inlineWhy()+'</div><details><summary>Mechanism and trial evidence</summary>'+notes+'</details>'
}
function a3Extra(i){
 if(i===1)return split()
 if(i===3&&s.attempts.length)return trialTable()
 if(i===6&&s.verified)return trend()
 return ''
}
function costReview(){
 if(c.safe)return note('Report safety outcomes independently of financial estimates. Do not assign monetary value to exposure or injury.')
 if(!s.verified)return note('Complete the verification windows before projecting benefits.')
 let saved=(c.count-s.windows.reduce((a,b)=>a+b,0)/3)*c.loss
 return '<h3>Estimated financial impact</h3><p>'+money(saved)+' per 1,000 '+c.unit+' at the simulated cost basis. Enter comparable annual volume and annual recurring costs to model first-year net benefit.</p><div class="row"><label>Annual units<input type="number" id="volume" min="1"></label><label>Recurring expense · CAD<input type="number" id="annual" min="0"></label>'+btn('Calculate estimate','estimate()')+'</div>'
}
function estimate(){
 let v=$('volume').valueAsNumber,a=$('annual').valueAsNumber
 if(!Number.isInteger(v)||v<1||!Number.isFinite(a)||a<0)return alert('Enter positive whole units and a non-negative annual expense.')
 let gross=v/1000*(c.count-s.windows.reduce((a,b)=>a+b,0)/3)*c.loss
 let values=['Baseline 1,000 '+c.unit,money(c.loss)+' per affected unit · training model',String(v),money(gross),money(a),money(s.spent),money(gross-a-s.spent)+' first year assuming stable rate, mix and unit costs. Excludes additional capital.']
 if(values.some((_,i)=>s.fields['Benefits-0-'+i])&&!confirm('Replace the current financial estimates?'))return
 values.forEach((v,i)=>s.fields['Benefits-0-'+i]=v);s.closed=false;draw()
}

const pfHeader=['FMEA type','Item / process','Model year / product family','Process responsibility','Key date','Core team','FMEA number','Page / total','Prepared by','Original date','Revision date']
const pfCols=['Process step / function and requirements','Potential failure mode','Potential effects of failure','SEV','Classification','Potential causes','OCC','Current prevention controls','Current detection controls','DET','RPN','Recommended actions','Responsibility','Actions taken','SEV','OCC','DET','RPN','Planned completion date','Actual completion date']
// Preserve the stored field numbers in existing case files.
const pfOrder=[0,1,2,3,4,5,6,7,8,9,10,11,12,18,13,19,14,15,16,17]
forms.PFMEA=[]
toolTips.PFMEA='Review the failure mode and effects. Separate prevention from detection, then document each action and verify its result.'
function pfCount(){return Number.isInteger(s.pfCount)&&s.pfCount>=0&&s.pfCount<=100?s.pfCount:1}
function pfDate(value){
 if(validPlanDate(value))return value
 const day=/^(?:Proposed · )?Day (\d{1,4})$/i.exec(value)
 return day?planDate(Number(day[1])):''
}
function pfSeed(){
 for(let i=0;i<pfCount();i++){
  for(const j of [12,13]){
   const k='pf-'+i+'-'+j,d='pf-'+i+'-'+(j+6)
   const match=s.fields[k]?.match(/ · ((?:Proposed · )?Day \d{1,4}|\d{4}-\d{2}-\d{2})( \(simulation\))?$/i)
   if(match&&!Object.hasOwn(s.fields,d)&&pfDate(match[1])){
    s.fields[d]=pfDate(match[1])
    s.fields[k]=s.fields[k].slice(0,match.index)+(match[2]||'')
   }
  }
 }
 const m=maps[id],demo=s.example&&id===0
 const values=['Process FMEA',c.name,s.meta['Process / product'],'','','',c.id+'-PFMEA','1 / 1',s.meta['Prepared by']]
 if(demo)Object.assign(values,{3:'Welding engineering',4:'Day 10',5:'Production, maintenance, controls and quality',8:'Training team',9:'Day 1',10:'Day 40'})
 function set(k,v){if(v&&!Object.hasOwn(s.fields,k))s.fields[k]=v}
 values.forEach((v,j)=>set('pfm-'+j,v))
 if(!pfCount()||s.pfManual)return
 const requirements=['Weld seam to specification','Cut to specified length','Maintain heat traceability','Maintain drive cooling','Meet thread specification','Control energy per tonne','Separate pedestrians from vehicles','Supply carts on time']
 const effects=['Weak seam may reach the customer','Scrap and lost yield','Wrong heat identity at customer','Drive shutdown and lost production','Mating part may fail to fit','Excess energy cost','Potential serious injury','Late dispatch']
 const row=[requirements[id],c.defect,effects[id],'','',s.proven?c.causes[0]:'','','',s.seen.includes(3)?c.escape:'','','',s.proven?c.fixes[0]+' · '+c.detect:'',s.fields['CAPA-0-6']||planTeam[id],s.fixed?c.fixes[0]+' · Simulated pilot.':'']
 row[18]=pfDate(s.fields['CAPA-0-7'])||s.fields[planKey(0,2)]||''
 if(!validPlanDate(row[18]))row[18]=''
 if(demo)Object.assign(row,{3:'8',6:'6',7:'Scheduled regulator service',8:'Setpoint check only',9:'7',12:planTeam[0],18:planDate(10),13:'Regulator rebuilt and force interlock tested (simulation)',19:planDate(10),14:'8',15:'3',16:'2'})
 row.forEach((v,j)=>set('pf-0-'+j,v))
}
function pfValue(i,j){
 const get=k=>s.fields['pf-'+i+'-'+k]||''
 if(j!==10&&j!==17)return get(j)
 const ratings=(j===10?[3,6,9]:[14,15,16]).map(get)
 return ratings.every(v=>/^(10|[1-9])$/.test(v))?ratings.reduce((a,b)=>a*Number(b),1):''
}
function pfRemove(i){
 if(pfCols.some((_,j)=>pfValue(i,j))&&!confirm('Remove PFMEA row '+(i+1)+'?'))return
 const count=pfCount()
 for(let r=i;r<count;r++)pfCols.forEach((_,j)=>{
  const k='pf-'+r+'-'+j,src='pf-'+(r+1)+'-'+j
  if(r+1<count&&Object.hasOwn(s.fields,src))s.fields[k]=s.fields[src]
  else delete s.fields[k]
 })
 if(i===0)s.pfManual=true
 s.pfCount=count-1
 draw()
}
function pfSheet(print,inline=false){
 pfSeed()
 const head=pfHeader.map((label,j)=>{
  const k='pfm-'+j,v=esc(s.fields[k])
  return '<label>'+label+(print?' · '+(v||'—'):'<input maxlength="180" data-store="fields" data-key="'+k+'" value="'+v+'">')+'</label>'
 }).join('')
 const body=Array.from({length:pfCount()},(_,i)=>'<tr>'+pfOrder.map(j=>{
  const label=pfCols[j]
  const v=pfValue(i,j),score=[3,6,9,14,15,16].includes(j),risk=j===10||j===17
  const attrs=' data-store="fields" data-key="pf-'+i+'-'+j+'" aria-label="Row '+(i+1)+' '+(j>=13&&j!==18?'after action ':'')+label+'"'
  let cell=esc(v)||'—'
  if(!print){
   if(risk)cell='<output id="risk-'+i+'-'+j+'">'+cell+'</output>'
   else if(j===18||j===19)cell='<input type="date"'+attrs+' value="'+esc(v)+'">'
   else if(score)cell='<select'+attrs+'><option value="">—</option>'+Array.from({length:10},(_,x)=>'<option '+(+v===x+1?'selected':'')+'>'+(x+1)+'</option>').join('')+'</select>'
   else cell='<textarea maxlength="1200" rows="5"'+attrs+'>'+esc(v)+'</textarea>'
   if(j===0)cell+=btn('Remove row','pfRemove('+i+')')
  }
  return '<td data-label="'+(j>=13&&j!==18?'After action · ':'')+label+'" class="'+(risk?'pfRisk':score?'pfScore':'')+'">'+cell+'</td>'
 }).join('')+'</tr>').join('')
 return '<section class="pf"><h3>Process failure mode and effects analysis</h3><div class="pfHead">'+head+'</div><p>Use one row per failure cause. Rate severity, occurrence and detection from 1 to 10 using your approved criteria. Higher DET means harder to detect. RPN = SEV × OCC × DET. Reassess after verifying actions. Review high severity even with a low RPN.</p>'+(s.example?note('Example ratings are illustrative training assumptions.'):'')+
 '<div class="scroll"><table><colgroup>'+pfOrder.map(j=>'<col class="'+([3,6,9,10,14,15,16,17].includes(j)?'pfScore':'')+'">').join('')+'</colgroup><thead><tr><th colspan="11">Current process risk</th><th colspan="3">Action plan</th><th colspan="6">Action results</th></tr><tr>'+pfOrder.map(j=>'<th class="'+([3,6,9,10,14,15,16,17].includes(j)?'pfScore':'')+'">'+pfCols[j]+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>'+
 (print?'':(pfCount()<100?btn('Add row','s.pfCount=pfCount()+1;draw()'):'')+(inline?btn('Export PFMEA CSV',"csv('PFMEA')")+btn('Print PFMEA / PDF',"printDoc('PFMEA')"):tool('Control plan')+btn('Return to D7','backD7()')))+'</section>'
}
function backD7(){
 s.doc='8D';visit(7)
 const d=$('pfLink').closest('details')
 if(d)d.open=true
 $('pfLink').scrollIntoView({block:'center'})
}
function worksheet(name,print=false,only=-1){
 if(name==='PFMEA')return pfSheet(print)
 if(Object.hasOwn(s.rows,name))return register(name,print)
 if(print&&['Is / Is Not','5 Whys','6M fishbone'].includes(name))return (name==='5 Whys'?'<h2>'+esc(hypothesis(whyIndex()))+'</h2>':'')+matrix(name)
 return '<div class="'+(name==='A3'?'a3':'formbody')+'">'+forms[name].map(([label,...cols],i)=>{
 if(only>=0&&i!==only)return ''
 let content=fields(sheetKey(name)+'-'+i,cols,print)+(name===fishName&&!print?btn('Trace 5 Whys','traceWhy('+i+')'):'')+(name==='A3'?a3Extra(i):'')
 if(name==='8D'&&i===7&&!print)content='<button class="primary" id="pfLink" onclick="file(&quot;PFMEA&quot;)">Open PFMEA</button> '+tool('Control plan')+content
 if(name==='A3'&&i===5)content=planTable(print)
 if(name==='A3'&&i===3)content=causePanel(print,content)
 if(print||name==='A3'||only>=0||name==='5W2H')return '<article><h3>'+label+'</h3>'+content+'</article>'
 return '<details '+(i===0?'open':'')+'><summary>'+label+'</summary>'+content+'</details>'
 }).join('')+'</div>'
}
function fillReport(){
 let put=(name,i,j,value)=>{let k=name+'-'+i+'-'+j;if(!s.fields[k]?.trim()&&value&&!s.cleared?.[k])s.fields[k]=value}
 let gap=s.defined||c.issue,goal=c.safe?'Zero observed incursions':'≤ 20 findings per 1,000 in each of three windows'
 let proof=s.proven?c.causes[0]+' · '+s.attempts.filter(t=>t.pass).map(t=>[t.x,t.y,t.z].join(' → ')).join('')+' per 200':''
 let result=s.verified?'Findings per 1,000 · '+s.windows.join(', ')+' · 0/20 exceptions missed in pilot.':''
 let action=s.fixed?c.fixes[0]+' · '+c.detect:''
 let n=s.doc
 if(n==='A3')proposePlan()
 if(n==='A3')[c.issue,gap,goal,proof,action,s.fields['CAPA-0-6']&&('Owner '+s.fields['CAPA-0-6']+' · Due '+(s.fields['CAPA-0-7']||'TBD')),result,s.fields['handover-1']].forEach((v,i)=>put(n,i,0,v))
 if(n==='8D'){
 put(n,0,0,c.id);put(n,2,0,gap);put(n,2,3,'Last review period · 1,000 '+c.unit)
 if(s.hold)put(n,3,0,c.contain)
 put(n,4,0,proof);if(s.seen.includes(3))put(n,4,1,c.escape)
 put(n,4,2,s.fields['handover-0']);if(s.fixed){put(n,5,1,c.fixes[0]);put(n,5,2,c.detect)}
 put(n,6,1,result);put(n,6,2,s.fields['handover-2']);put(n,7,0,s.fields['Control plan-0-10']);put(n,7,2,s.fields['handover-1'])
 }
 if(n==='5W2H'){put(n,0,0,c.issue);put(n,0,2,'Last review period');put(n,0,6,gap)}
 if(n==='Is / Is Not')comparisonRows().forEach((values,i)=>values.forEach((v,j)=>put(n,i,j,v)))
 if(n==='5 Whys')guideWhys()
 if(n==='CAPA'){put(n,0,0,gap);if(s.hold)put(n,0,1,c.contain);put(n,0,2,proof);put(n,0,4,action);put(n,0,11,goal);put(n,0,12,result)}
 if(n==='Control plan'){put(n,0,0,c.name);put(n,0,3,c.defect);if(s.fixed)put(n,0,10,c.detect)}
 if(n==='Benefits'){put(n,0,0,'Baseline 1,000 '+c.unit);put(n,0,1,c.safe?'No monetary valuation of safety events':money(c.loss)+' per finding · simulated');put(n,0,5,money(s.spent)+' as of this review')}
 if(n==='6M fishbone'&&s.seen.length===4&&s.guided===false){put(n,2,1,c.escape);put(n,1,1,c.log);put(n,0,1,c.voice);put(n,4,1,c.check)}

 msg('Available findings copied into blank fields. Verify dates, owners and evidence before review.');draw()
}
function record(){
 return '<h3>Investigation history</h3>'+note(esc(s.defined||c.issue)+' · Case cost '+money(s.spent))+
 s.actions.map(v=>'<p>'+esc(v)+'</p>').join('')+s.seen.map(i=>'<p>E0'+(i+1)+' · '+evidence(i)+'</p>').join('')+
 (s.attempts.length?trialTable():'')+s.runs.map((r,i)=>'<p>Pilot '+(i+1)+' · '+c.fixes[r.a]+' · '+r.count+'/500 findings · '+r.missed+'/20 exceptions missed.</p>').join('')+(s.verified?results():'')
}
function documents(){
 let n=s.doc
 return '<div class="casebar"><strong>Investigation records</strong>'+btn('Copy available findings','fillReport()')+btn('Print / PDF','printDoc()')+btn('Export worksheet CSV',"csv(s.doc)")+'</div><div class="row"><label>Record<select id="doc" onchange="s.doc=this.value;draw()">'+Object.keys(forms).map(v=>'<option '+(v===n?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div>'+
 note('Training draft · '+c.id+' · '+(s.closed?'Simulation complete':'Investigation open')+'. Copy findings again after each stage. Existing entries are retained. Save JSON preserves all worksheets.')+
 '<details><summary>Document control · site, revision, team and authorization</summary>'+metadata()+'</details>'+
 '<h2>'+n+'</h2>'+(n==='6M fishbone'?'<div id="diagram">'+fish()+'</div>':'')+(n==='Benefits'?costReview():'')+(n==='5 Whys'?whyGuide():'')+worksheet(n)+
 '<details><summary>Evidence and trial history</summary>'+record()+'</details>'+btn('Return to investigation','jump(nextStep())')
}
function metadata(){return '<div class="fields">'+meta.map(k=>'<label>'+k+'<input maxlength="160" data-store="meta" data-key="'+k+'" value="'+esc(s.meta[k])+'"></label>').join('')+'</div>'}
function printDoc(n=s.doc){
 let wide=['PFMEA','A3','6M fishbone','Is / Is Not','5 Whys'].includes(n)||s.rows[n]
 let el=document.createElement('div');el.id='paper'
 el.innerHTML='<style>@page{size:'+(wide?'A3 landscape':'A4 portrait')+';margin:12mm}</style><small>TRAINING DRAFT · '+c.id+' · '+(s.closed?'EXERCISE COMPLETE':'OPEN')+'</small><h1>'+n+' · '+c.name+'</h1><div class="record">'+meta.map(k=>'<b>'+k+'</b> '+esc(s.meta[k]||'—')).join(' &nbsp; | &nbsp; ')+'</div>'+(n==='6M fishbone'?fish():'')+worksheet(n,true)+(n==='8D'?'<div class="evidence">'+record()+'</div>':'')
 if(n==='A3')el.insertAdjacentHTML('beforeend','<section style="break-before:page"><h1>'+c.id+' · 4 · Cause analysis · 5 Whys</h1>'+worksheet('5 Whys',true)+'</section>')
 document.body.append(el);try{window.print()}finally{el.remove()}
}
function download(filename,content,type){
 let a=document.createElement('a');a.download=filename;a.href=URL.createObjectURL(new Blob([content],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function csv(n){
 let rows=[['Case',c.id,n,'Training draft'],...meta.map(k=>[k,s.meta[k]||''])]
 if(n==='A3'||n==='5 Whys')rows.push(['Fishbone hypothesis',hypothesis(whyIndex())])
 if(n==='PFMEA'){
  pfSeed()
  rows.push(...pfHeader.map((label,j)=>[label,s.fields['pfm-'+j]||'']),pfOrder.map(j=>(j>=13&&j!==18?'After action · ':'')+pfCols[j]),...Array.from({length:pfCount()},(_,i)=>pfOrder.map(j=>pfValue(i,j))))
 }
 else if(Object.hasOwn(s.rows,n))rows.push(['ID',...forms[n]],...Array.from({length:s.rows[n]},(_,i)=>[i+1,...forms[n].map((v,j)=>s.fields[sheetKey(n)+'-'+i+'-'+j]||'')]))
 else rows.push(['Section','Field','Entry'],...forms[n].flatMap(([title,...labels],i)=>n==='A3'&&i===5?[]:labels.map((v,j)=>[title,v,s.fields[sheetKey(n)+'-'+i+'-'+j]||''])))
 if(n==='A3')rows.push(['6 · Implementation plan'],planCols,...planRows(),['Section','Field','Entry'])
 if(n==='A3')for(const form of [fishName,'5 Whys'])forms[form].forEach(([title,...cols],i)=>cols.forEach((col,j)=>rows.push([form+' · '+title,col,s.fields[sheetKey(form)+'-'+i+'-'+j]||''])))
 const cell=v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
 download(c.id+'-'+n+'.csv','\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n'),'text/csv')
}
function help(){
 $('work').innerHTML='<h2>Lead the investigation</h2><p><a href="help.html">Open the complete Help Guide, with a worked case</a>.</p><p>Use the highlighted next step to move from a measured gap to containment, evidence, virtual tests and a control plan. The eight cases use scripted training data. A trial teaches the logic of verification. It cannot validate changes on real equipment.</p><h3>Choose a reporting method</h3><p>8D supports a formal corrective action response. A3 gives a single-sheet management summary. Change methods without losing the underlying case.</p><p>Use Case file to edit an individual form, copy evidence into empty fields and print it. Record approval references only after review. These are general training templates. Use the applicable customer form and site rating rules for formal submissions.</p><h3>Companion labs · open separately</h3>'+[['msa','Check the measurement system'],['spc','Monitor stability'],['inference','Select a statistical test'],['doe','Design a confirmation experiment'],['reliability','Review failure modes and PFMEA'],['supply-chain','Investigate material flow'],['monte-carlo','Quantify uncertainty']].map(([slug,title])=>'<p>'+link(slug)+title+'</a></p>').join('')+'<h3>Method references</h3>'+[['eight-disciplines-8d','8D'],['fishbone','Fishbone']].map(([href,label])=>'<a target="_blank" rel="noopener" href="https://asq.org/quality-resources/'+href+'">ASQ · '+label+'</a>').join(' &nbsp; ')+ '<p>'+btn('Return to case','draw()')+'</p>'
 $('tabs').scrollIntoView()
}
$('work').addEventListener('change',e=>{
 if(!['A3','5 Whys'].includes(s.doc)||!e.target.dataset.key?.startsWith(sheetKey('5 Whys')+'-'))return
 guideWhys()
 $('work').querySelectorAll('textarea[data-key]').forEach(t=>{
  if(t.dataset.key.startsWith(sheetKey('5 Whys')+'-'))t.value=s.fields[t.dataset.key]||''
 })
 save()
})
$('work').oninput=e=>{
 let {store,key}=e.target.dataset
 if(!store)return
 s[store][key]=e.target.value
 if(e.target.nextElementSibling?.matches('.oldDue'))e.target.nextElementSibling.remove()
 if(key.startsWith('pf-')){
  const i=key.split('-')[1]
  for(const j of [10,17])$('risk-'+i+'-'+j).textContent=pfValue(i,j)||'—'
 }
 if(store==='fields'){if(s.generated)delete s.generated[key];s.cleared??={};s.cleared[key]=!e.target.value.trim()}
 if(s.closed&&(key.startsWith('CAPA-')||key.startsWith('Control plan-')||key.startsWith('handover-'))){s.closed=false;$('tag').textContent=c.id+' · REVIEW REOPENED';$('next').textContent='Continue → Control';$('line').textContent='Verified'}
 controlProgress()
 if($('planHelp'))$('planHelp').textContent=planHelp()
 if($('diagram'))$('diagram').innerHTML=fish()
 save()
}
$('cases').innerHTML=opts(cases.map(x=>x.name),0)
$('cases').onchange=()=>load(+$('cases').value)
$('method').onchange=()=>{s.method=method();s.doc=method();draw()}
$('next').onclick=()=>jump(nextStep())
$('files').onclick=()=>file(method())
$('view').onclick=()=>{wide=!wide;$('view').textContent=wide?'Station':'Full facility';paint(true)}
$('help').onclick=help
$('save').onclick=()=>download(c.id+'-investigation.json',JSON.stringify({case:id,version:1,state:s},null,2),'application/json')
$('restore').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return
 try{
 if(f.size>3000000)throw Error()
 let {case:i,version,state:v}=JSON.parse(await f.text())
 const num=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
 const check=t=>{if(!t)throw Error()}
 migrateMethod(v)
 check(version===1&&num(i,7)&&num(v.step,7)&&Object.hasOwn(forms,v.doc)&&methods.includes(v.method||'8D')&&num(v.spent,100000000))
 for(let k of ['rows','fields','meta'])check(v[k]&&Object.getPrototypeOf(v[k])===Object.prototype)
 for(let k of ['fields','meta'])check(Object.values(v[k]).every(t=>typeof t==='string'&&t.length<=2000))
 check(Object.keys(v.rows).length===2&&['CAPA','Control plan'].every(k=>num(v.rows[k],100)))
 check(v.defined==null||typeof v.defined==='string'&&v.defined.length<=2000)
 check(Array.isArray(v.seen)&&v.seen.every(x=>num(x,3))&&new Set(v.seen).size===v.seen.length&&Array.isArray(v.actions)&&v.actions.every(t=>typeof t==='string'))
 check(Array.isArray(v.attempts)&&v.attempts.every(t=>num(t.a,2)&&[t.x,t.y,t.z].every(x=>num(x,200))))
 check(Array.isArray(v.runs)&&v.runs.every(t=>num(t.a,2)&&num(t.g,2)&&num(t.count,500)&&num(t.missed,20)))
 if(v.verified)check(Array.isArray(v.windows)&&v.windows.length===3&&v.windows.every(t=>num(t,1000)))
 if(v.example){alert('Open the built-in example to review its original findings. Your imported copy will stay separate.');s=v;id=i;c=cases[i];$('method').value=s.method||'8D';$('cases').value=i;draw();paint(true);return}
 if(!running&&confirm('Replace the saved '+cases[i].name+' investigation with this draft?')){db[cases[i].id]=v;load(i)}
 }catch{alert('Choose an unmodified JSON case file exported by this lab.')}
}
$('reset').onclick=()=>{if(confirm('Clear this investigation and all its worksheets?')){delete db[c.id];load(id)}}
function example(){
 if(running||!confirm('Open a separate worked weld example? Your active case will remain saved.'))return
 let prev=id;id=0;c=cases[0];s=fresh(c);s.origin=prev;s.example=true;s.method='8D';$('method').value='8D';$('cases').value=0
 Object.assign(s,{step:7,defined:'86 UT rejects in 1,000 tubes on line 2 in the last review period. Two lots reached the customer.',hold:true,seen:[0,1,2,3],proven:true,fixed:true,verified:true,windows:[8,12,7],attempts:[{a:1,x:27,y:25,z:28,pass:false},{a:0,x:27,y:3,z:28,pass:true}],runs:[{a:0,g:1,count:5,missed:6,ok:false},{a:0,g:0,count:5,missed:0,ok:true}],spent:6430,actions:[c.contain],feedback:'Worked example · fictional evidence. Approval and closure intentionally pending.'})
 s.meta['Document number']='NL-101 · Worked example';s.meta['Team leader']='Quality engineer';s.meta['Process / product']='Line 2 · welded tube';s.meta['Prepared by']='Training team'
 const write=(name,i,vals)=>vals.forEach((v,j)=>s.fields[sheetKey(name)+'-'+i+'-'+j]=v)
 write('handover',0,['Change approval omitted a check of the control plan against the actual sensor channel. Add a joint maintenance and quality sign-off.','Day 60 · quality engineer','Quality manager to review challenge results, traceability and customer disposition before removal.'])
 write('8D',0,['NL-101 · UT audit','Hold all suspect lots back to the last verified check. Assign a traceability lead.','Notify customer quality on day 1. Request lot status and written acknowledgement.'])
 write('8D',1,['Operations manager','Quality engineer','Production lead · lot trace. Maintenance · force trace. Inspector · independent recheck. Customer quality · disposition.'])
 write('8D',2,[s.defined,'Line 2 after the electrode change. Use earlier production as a comparison.','Training goal ≤ 20 UT rejects per 1,000. Product disposition requires the applicable drawing and inspection standard.','Last review window · 1,000 tubes. E03 supports repeatable inspection.'])
 write('8D',3,[c.contain,'Reconcile on-site and shipped inventory against the two affected lots. Document each disposition before release.','Production lead · day 1',s.fields['handover-2']])
 write('8D',4,['E01 chatter and E02 pressure loss. Removing drift reduced findings from 27 to 3 per 200. Reintroduction returned 28.','E04 · '+c.escape,s.fields['handover-0'],'Heat restriction left 25 findings versus 27 before and 28 after. No clear reversal.'])
 write('8D',5,['A reminder missed six of 20 challenges. Choose a measured-force release check.',c.fixes[0],c.detect,'Challenge false accepts and false stops. Obtain engineering approval before physical implementation.'])
 write('8D',6,['Simulated pilot on day 10 · 5/500 findings and zero missed exceptions out of 20.','8, 12 and 7 rejects per 1,000 in three fresh windows. All meet the training target.','Pending review. Keep interim controls active.'])
 write('8D',7,['Revise the PFMEA detection control and link the current sensor channel in the control plan.','Train the crew on the revised response. Verify understanding on both shifts.','Audit similar stands on day 60.'])
 write('8D',8,['Validate a physical response separately from the commanded setting.','Recognize the operator who reported chatter at the team review.','Pending customer confirmation.','Monitor wear, recheck false accepts and obtain release authorization.'])
 write('CAPA',0,['NL-101 · repeat seam findings',c.contain,'E02 + A–B–A force trial','Corrective',c.fixes[0],'High · shipped lots','Maintenance lead','Day 10','Simulated verification complete','Day 10','Pilot 2 · 5/500','≤ 20 per 1,000 in all three windows','Day 40 · 8, 12, 7','Regulator wear may recur','Quality engineer · exercise','Pending'])
 s.rows.CAPA=2
 write('CAPA',1,['NL-101 · escape','Retain independent screening',c.escape,'Systemic prevention',c.detect,'High','Controls engineer','Day 10','Awaiting release','Day 10','20 simulated exceptions detected','Zero misses out of 20','Day 10 · passed','Sensor drift','Inspection lead · exercise','Pending'])
 write('Control plan',0,['20 · welding','Squeeze stand','CTQ-W2','Seam integrity','Actual squeeze force','Subject to engineering review','Approved recipe limits for each grade','Calibrated load cell','Every tube','Continuous plus restart verification','Force trace and release interlock','Shift supervisor','Hold production since last good trace. Escalate to quality and maintenance.','Authorized quality manager'])
 ;[['Rebuild the pressure regulator',planTeam[0],planDate(10),'Completed in simulation'],['Verify the release interlock',planTeam[5],planDate(10),'Pilot passed'],['Review three verification windows',planTeam[8],planDate(40),'Target met']].forEach((r,i)=>r.forEach((v,j)=>s.fields[planKey(i,j)]=v))
 write('A3',7,['Quality reviews comparable stands on day 60. Maintain containment until customer disposition and formal authorization.'])
 write('6M fishbone',1,['Pressure regulator drift','E02 · measured pressure sag','Confirmed in virtual reversal trial'])
 write('6M fishbone',2,['Setpoint-only release','E04 · measured force omitted','Add independent force check'])
 write('6M fishbone',3,['High carbon heat','E03 · matched coils','No reversal in first trial'])
 write('6M fishbone',4,['UT repeatability','E03 · reference checks pass','Unlikely explanation'])
 write('6M fishbone',0,['Shift setting differences','Same symptom on both shifts','Review setup logs'])
 write('6M fishbone',5,['Ambient conditions','No direct measurement','Unresolved'])
 for(let name of ['A3','Is / Is Not','5W2H','5 Whys','Benefits']){s.doc=name;fillReport()}
 s.doc='8D';s.feedback='Worked example · fictional evidence. Approval and closure intentionally pending.';wide=false;$('view').textContent='Full facility';draw();paint(true)
}

$('example').onclick=()=>s.example?load(Number.isInteger(s.origin)&&cases[s.origin]?s.origin:id):example()
load(0)
