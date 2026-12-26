const table=(h,rows)=>'<div class="scroll"><table><thead><tr>'+h.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const cards=items=>'<div class="metrics">'+items.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div>'
const btn=(label,cmd)=>'<button onclick="'+cmd+'">'+label+'</button>',opts=(arr,i)=>arr.map((v,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+v+'</option>').join('')
const $=id=>document.getElementById(id),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const money=v=>'$'+Math.round(v).toLocaleString('en-CA'),pct=(n,d=1000)=>(100*n/d).toFixed(1)+'%',note=(v,w=false)=>'<div class="note '+(w?'warn':'')+'">'+v+'</div>'
const link=name=>'<a href="https://praisekoobee.com/lean-games/'+name+'-lab/" target="_blank" rel="noopener">'
const key='northline-rca-v1',method=()=>$('method').value
let id=0,c,s,db={},wide=false,running=false,at=0,storageOK=true
try{db=JSON.parse(localStorage.getItem(key)||'{}')}catch{storageOK=false}
function save(){
 if(s.example){$('storage').textContent='Separate worked example. Use Save JSON to keep edits or Return to draft to exit.';return}
 db[c.id]=s
 try{localStorage.setItem(key,JSON.stringify(db));storageOK=true}catch{storageOK=false}
 $('storage').textContent=(storageOK?'Draft saved in this browser. ':'Storage unavailable. ')+ 'Use Save JSON to keep a portable copy of this investigation. Training records require site review before operational use.'
}
function load(i){
 id=i;c=cases[i];s=db[c.id]||fresh(c);wide=false;$('view').textContent='Full facility'
 $('method').value=s.method||'8D';$('cases').value=i
 draw();paint(true)
}
window.paint=(focus=false)=>{
 if(focus)window.plant?.focus(wide?'plant':c.cam)
 window.plant?.update({running,rate:1.2,values:{speed:20},unsafe:false,reading:running?'TEST':'HOLD',crossing:at})
}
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
function draw(){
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
 if(s.feedback&&s.step!==7)$('work').insertAdjacentHTML('afterbegin',note(esc(s.feedback)))
 save();paint()
}
function define(){
 return '<small>INCIDENT INTAKE · LAST 1,000 '+c.unit.toUpperCase()+'</small><h2>State the gap before explaining it</h2><p>In the last review period the audit team recorded '+c.count+' '+c.defect+' in 1,000 '+c.unit+'. '+(c.safe?'The target is zero incursions. Review recorded footage and virtual trials only.':'The interim training target is 20 or fewer per 1,000. Each affected unit carries an estimated '+money(c.loss)+' of avoidable cost.')+'</p>'+
 (s.defined?note(s.defined):choose([c.count+' '+c.defect+' per 1,000 '+c.unit+' in the last review period.','The operator needs more training.','The process is unreliable and needs a new machine.'],'statement',1)+btn('Confirm problem','confirmGap()'))+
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
 return '<h3>Pareto · first point of detection</h3><p>Each finding is counted once. Detection location helps prioritize review but cannot establish a cause.</p>'+table(['Record source','Count','Relative frequency','Cumulative'],[a,b,d,n-a-b-d].map((v,i)=>{cum+=v;return [(c.safe?['Camera review','Observer log','Route audit','Team report']:['Final audit','In-process check','Shift review','Trace audit'])[i],v,'<div style="background:#19847a;height:12px;width:'+v/a*100+'%"></div>',pct(cum,n)]}))
}
function investigate(){
 return '<h2>Collect and challenge evidence</h2><p>Open each source. Record what supports or contradicts your initial theory. Each review costs $120 once.</p><div class="branch">'+names.map((v,i)=>'<div><b>E0'+(i+1)+' · '+v+'</b>'+(s.seen.includes(i)?'<p>'+evidence(i)+'</p>':btn('Review record','inspectRecord('+i+')'))+'</div>').join('')+'</div><div class="pair"><div><h3>Is / Is Not · matched exposure</h3>'+split()+tool('Is / Is Not')+'</div><div>'+pareto()+'</div></div>'+fields('evidence',['Observed differences and timing','Counterevidence / questions still open'])+ (s.seen.length===4?btn('Test a hypothesis →','jump(3)'):'')
}
function inspectRecord(i){
 if(!s.seen.includes(i)){s.seen.push(i);s.spent+=120}
 msg(s.seen.length+'/4 records collected. '+(s.seen.length===4?'Compare explanations in Root cause.':'Check the other sources.'));draw()
}
function fish(){
 return '<div class="scroll"><svg class="fish" viewBox="0 0 960 315" role="img" aria-label="Six category fishbone diagram"><path d="M12 156H755" stroke="#174961" stroke-width="3"/><rect x="745" y="124" width="210" height="65" rx="8" fill="#15394b"/><text x="850" y="161" text-anchor="middle" fill="white">'+c.defect+'</text>'+branches.map((b,j)=>{
 let x=12+j%3*228,y=j<3?16:300,dir=j<3?1:-1
 let t=s.fields['6M fishbone-'+j+'-0']||'Add a hypothesis'
 let lines=t.match(/.{1,27}/g)||[]
 return '<path d="M'+(x+105)+' '+(y+dir*63)+'L'+(x+193)+' 156" stroke="#297972" stroke-width="2"/><text x="'+x+'" y="'+y+'" fill="#096962" font-weight="bold">'+b+'</text>'+lines.slice(0,3).map((v,k)=>'<text x="'+x+'" y="'+(y+dir*(19+k*15))+'">'+esc(v)+'</text>').join('')
 }).join('')+'</svg></div>'
}
function trialTable(){
 return table(['Hypothesis','Exposed / 200','Removed / 200','Reintroduced / 200','Interpretation'],s.attempts.map(t=>[c.causes[t.a],t.x,t.y,t.z,t.pass?'Reproduced':'No clear reversal']))
}
function root(){
 return '<h2>Can you reproduce the mechanism?</h2>'+fish()+tool('6M fishbone')+tool('5 Whys')+
 '<p>Use the records to choose a hypothesis. The virtual A–B–A trial holds other conditions constant across three groups of 200 '+c.unit+'. We require at least a 70% reduction on removal and a rebound to at least 80% of the initial count. These are teaching criteria. Do not recreate hazardous conditions on site.</p>'+split()+
 (s.proven?note('Occurrence verified · '+c.causes[0]):choose(c.causes,'cause',1)+btn('Run virtual trial · $600','testCause()'))+trialTable()+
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
function control(){
 return '<h2>Transfer ownership and prevent recurrence</h2>'+note(c.detect)+
 '<p>Complete the first CAPA and control-plan rows below. Document a systemic cause, a review date and the authority for removing containment. Training closure does not approve equipment restart or product release.</p>'+
 fields('handover',['Systemic cause and process change','Next review date and owner','Containment removal criteria and authority'])+
 '<h3>Corrective and preventive actions</h3>'+register('CAPA',false)+'<h3>Control plan</h3>'+register('Control plan',false)+
 (s.closed?note('Training review completed. Retain authorization records separately.'):btn('Check closure readiness','closeTraining()'))+tool('8D')+tool('A3')
}
function closeTraining(){
 if(!s.verified)return
 for(let i=0;i<3;i++)if(!s.fields['handover-'+i]?.trim())return alert('Complete the three handover fields.')
 for(let name of ['CAPA','Control plan'])for(let i=0;i<s.rows[name];i++)for(let j=0;j<forms[name].length;j++){
 let v=s.fields[name+'-'+i+'-'+j]
 if(!v?.trim())return alert('Complete '+name+' row '+(i+1)+' · '+forms[name][j]+'. Record N/A with a reason where appropriate.')
 }
 s.closed=true;msg('Training review complete. Field presence checked. Approval and effectiveness require human review.');jump(7)
}
function register(name,print){
 let labels=forms[name]
 return table(['ID',...labels],Array.from({length:s.rows[name]},(_,i)=>[''+(i+1),...labels.map((v,j)=>{
 let k=name+'-'+i+'-'+j
 return print?esc(s.fields[k]||'—'):'<textarea aria-label="'+esc(v)+' row '+(i+1)+'" maxlength="1200" data-store="fields" data-key="'+esc(k)+'">'+esc(s.fields[k])+'</textarea>'
 })]))+(print?'':btn('Add row',"addRow('"+name+"')")+btn('Export register CSV',"csv('"+name+"')"))
}
function addRow(n){if(s.rows[n]>=100)return alert('This register holds 100 rows.');s.rows[n]++;s.closed=false;draw()}
function matrix(name){
 let rows=forms[name],cols=rows[0].slice(1)
 return table([name,...cols],rows.map(([title,...labels],i)=>[title,...labels.map((_,j)=>esc(s.fields[name+'-'+i+'-'+j]||'—'))]))
}
function trend(){
 let vals=[c.count,...s.windows],labels=['Baseline','Window 1','Window 2','Window 3'],y=n=>110-n*80/c.count
 return '<svg viewBox="0 0 480 145" role="img" aria-label="Findings per thousand by window"><g font-family="Arial" font-size="12" fill="#163f55">'+vals.map((v,j)=>'<rect x="'+(36+110*j)+'" y="'+y(v)+'" width="58" height="'+(110-y(v))+'" fill="'+(j?'#087164':'#af5525')+'"/><text text-anchor="middle" x="'+(65+110*j)+'" y="'+(y(v)-5)+'">'+v+'</text><text x="'+(65+110*j)+'" y="129" text-anchor="middle">'+labels[j]+'</text>').join('')+'<path d="M15 '+y(c.safe?0:20)+'H460" stroke="#922d1c" stroke-dasharray="5 3"/><text x="464" y="'+y(c.safe?0:20)+'">'+(c.safe?0:20)+'</text></g></svg>'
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

function worksheet(name,print=false,only=-1){
 if(s.rows[name])return register(name,print)
 if(print&&['Is / Is Not','5 Whys','6M fishbone'].includes(name))return matrix(name)
 return '<div class="'+(name==='A3'?'a3':'formbody')+'">'+forms[name].map(([label,...cols],i)=>{
 if(only>=0&&i!==only)return ''
 let content=fields(name+'-'+i,cols,print)+(name==='A3'?a3Extra(i):'')
 if(print||name==='A3'||only>=0||name==='5W2H')return '<article><h3>'+label+'</h3>'+content+'</article>'
 return '<details '+(i===0?'open':'')+'><summary>'+label+'</summary>'+content+'</details>'
 }).join('')+'</div>'
}
function fillReport(){
 let put=(name,i,j,value)=>{let k=name+'-'+i+'-'+j;if(!s.fields[k]?.trim()&&value)s.fields[k]=value}
 let gap=s.defined||c.issue,goal=c.safe?'Zero observed incursions':'≤ 20 findings per 1,000 in each of three windows'
 let proof=s.proven?c.causes[0]+' · '+s.attempts.filter(t=>t.pass).map(t=>[t.x,t.y,t.z].join(' → ')).join('')+' per 200':''
 let result=s.verified?'Findings per 1,000 · '+s.windows.join(', ')+' · 0/20 exceptions missed in pilot.':''
 let action=s.fixed?c.fixes[0]+' · '+c.detect:''
 let n=s.doc
 if(n==='A3')[c.issue,gap,goal,proof,action,s.fields['CAPA-0-6']&&('Owner '+s.fields['CAPA-0-6']+' · Due '+(s.fields['CAPA-0-7']||'TBD')),result,s.fields['handover-1']].forEach((v,i)=>put(n,i,0,v))
 if(n==='8D'){
 put(n,0,0,c.id);put(n,2,0,gap);put(n,2,3,'Last review period · 1,000 '+c.unit)
 if(s.hold)put(n,3,0,c.contain)
 put(n,4,0,proof);if(s.seen.includes(3))put(n,4,1,c.escape)
 put(n,4,2,s.fields['handover-0']);if(s.fixed){put(n,5,1,c.fixes[0]);put(n,5,2,c.detect)}
 put(n,6,1,result);put(n,6,2,s.fields['handover-2']);put(n,7,0,s.fields['Control plan-0-10']);put(n,7,2,s.fields['handover-1'])
 }
 if(n==='DMAIC'){put(n,0,1,gap);put(n,0,2,goal);put(n,1,0,c.defect+' per 1,000 '+c.unit);put(n,2,2,proof);put(n,3,1,action);put(n,3,3,result);put(n,4,0,s.fields['handover-1'])}
 if(n==='PDCA'){put(n,0,0,gap);put(n,0,1,goal);put(n,0,2,action);put(n,2,0,result);put(n,3,2,s.fields['handover-1'])}
 if(n==='5W2H'){put(n,0,0,c.issue);put(n,0,2,'Last review period');put(n,0,6,gap)}
 if(n==='Is / Is Not'){put(n,0,0,c.is);put(n,0,1,c.isnt);put(n,3,0,Math.round(c.count*.83)+' / 500');put(n,3,1,(c.count-Math.round(c.count*.83))+' / 500')}
 if(n==='5 Whys'){put(n,0,0,'Why did '+c.defect+' occur?');put(n,0,1,proof);put(n,5,0,'Why was the issue missed?');if(s.seen.includes(3))put(n,5,1,c.escape);put(n,10,0,'What allowed the process gap to persist?')}
 if(n==='CAPA'){put(n,0,0,gap);if(s.hold)put(n,0,1,c.contain);put(n,0,2,proof);put(n,0,4,action);put(n,0,11,goal);put(n,0,12,result)}
 if(n==='Control plan'){put(n,0,0,c.name);put(n,0,3,c.defect);if(s.fixed)put(n,0,10,c.detect)}
 if(n==='Benefits'){put(n,0,0,'Baseline 1,000 '+c.unit);put(n,0,1,c.safe?'No monetary valuation of safety events':money(c.loss)+' per finding · simulated');put(n,0,5,money(s.spent)+' as of this review')}
 if(n==='6M fishbone'&&s.seen.length===4){put(n,2,1,c.escape);put(n,1,1,c.log);put(n,0,1,c.voice);put(n,4,1,c.check)}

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
 '<h2>'+n+'</h2>'+(n==='6M fishbone'?'<div id="diagram">'+fish()+'</div>':'')+(n==='Benefits'?costReview():'')+(n==='5 Whys'?'<p>Follow each chain until evidence stops. Do not invent additional links to reach five.</p>':'')+worksheet(n)+
 '<details><summary>Evidence and trial history</summary>'+record()+'</details>'+btn('Return to investigation','jump(nextStep())')
}
function metadata(){return '<div class="fields">'+meta.map(k=>'<label>'+k+'<input maxlength="160" data-store="meta" data-key="'+k+'" value="'+esc(s.meta[k])+'"></label>').join('')+'</div>'}
function printDoc(){
 let n=s.doc,wide=['A3','6M fishbone','Is / Is Not','5 Whys'].includes(n)||s.rows[n]
 let el=document.createElement('div');el.id='paper'
 el.innerHTML='<style>@page{size:'+(wide?'A3 landscape':'A4 portrait')+';margin:12mm}</style><small>TRAINING DRAFT · '+c.id+' · '+(s.closed?'EXERCISE COMPLETE':'OPEN')+'</small><h1>'+n+' · '+c.name+'</h1><div class="record">'+meta.map(k=>'<b>'+k+'</b> '+esc(s.meta[k]||'—')).join(' &nbsp; | &nbsp; ')+'</div>'+(n==='6M fishbone'?fish():'')+worksheet(n,true)+(n==='8D'||n==='DMAIC'?'<div class="evidence">'+record()+'</div>':'')
 document.body.append(el);try{window.print()}finally{el.remove()}
}
function download(filename,content,type){
 let a=document.createElement('a');a.download=filename;a.href=URL.createObjectURL(new Blob([content],{type}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function csv(n){
 let rows=[['Case',c.id,n,'Training draft'],...meta.map(k=>[k,s.meta[k]||''])]
 if(s.rows[n])rows.push(['ID',...forms[n]],...Array.from({length:s.rows[n]},(_,i)=>[i+1,...forms[n].map((v,j)=>s.fields[n+'-'+i+'-'+j]||'')]))
 else rows.push(['Section','Field','Entry'],...forms[n].flatMap(([title,...labels],i)=>labels.map((v,j)=>[title,v,s.fields[n+'-'+i+'-'+j]||''])))
 const cell=v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
 download(c.id+'-'+n+'.csv','\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n'),'text/csv')
}
function help(){
 $('work').innerHTML='<h2>Lead the investigation</h2><p>Use the highlighted next step to move from a measured gap to containment, evidence, virtual tests and a control plan. The eight cases use scripted training data. A trial teaches the logic of verification. It cannot validate changes on real equipment.</p><h3>Choose a reporting method</h3><p>8D supports a formal corrective action response. A3 gives a single-sheet management summary. DMAIC records a project and its gate reviews. PDCA documents an improvement cycle. Change methods without losing the underlying case.</p><p>Use Case file to edit an individual form, copy evidence into empty fields and print it. Record approval references only after review. These are general training templates. Use the applicable customer form and site rating rules for formal submissions.</p><h3>Companion labs · open separately</h3>'+[['msa','Check the measurement system'],['spc','Monitor stability'],['inference','Select a statistical test'],['doe','Design a confirmation experiment'],['reliability','Review failure modes and PFMEA'],['supply-chain','Investigate material flow'],['monte-carlo','Quantify uncertainty']].map(([slug,title])=>'<p>'+link(slug)+title+'</a></p>').join('')+'<h3>Method references</h3>'+[['eight-disciplines-8d','8D'],['dmaic','DMAIC'],['pdca-cycle','PDCA'],['fishbone','Fishbone']].map(([href,label])=>'<a target="_blank" rel="noopener" href="https://asq.org/quality-resources/'+href+'">ASQ · '+label+'</a>').join(' &nbsp; ')+ '<p>'+btn('Return to case','draw()')+'</p>'
 $('tabs').scrollIntoView()
}
$('work').oninput=e=>{
 let {store,key}=e.target.dataset
 if(!store)return
 s[store][key]=e.target.value
 if(s.closed&&(key.startsWith('CAPA-')||key.startsWith('Control plan-')||key.startsWith('handover-'))){s.closed=false;$('tag').textContent=c.id+' · REVIEW REOPENED';$('next').textContent='Continue → Control';$('line').textContent='Verified'}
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
 check(version===1&&num(i,7)&&num(v.step,7)&&Object.hasOwn(forms,v.doc)&&methods.includes(v.method||'8D')&&num(v.spent,100000000))
 for(let k of ['rows','fields','meta'])check(v[k]&&Object.getPrototypeOf(v[k])===Object.prototype)
 for(let k of ['fields','meta'])check(Object.values(v[k]).every(t=>typeof t==='string'&&t.length<=2000))
 check(Object.keys(v.rows).length===2&&['CAPA','Control plan'].every(k=>num(v.rows[k],100)&&v.rows[k]>0))
 check(Array.isArray(v.seen)&&v.seen.every(x=>num(x,3))&&Array.isArray(v.actions)&&v.actions.every(t=>typeof t==='string'))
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
 const write=(name,i,vals)=>vals.forEach((v,j)=>s.fields[name+'-'+i+'-'+j]=v)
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
 write('A3',5,['Maintenance rebuilds regulator and controls verifies interlock on day 10. Quality reviews three windows by day 40.'])
 write('A3',7,['Quality reviews comparable stands on day 60. Maintain containment until customer disposition and formal authorization.'])
 write('6M fishbone',1,['Pressure regulator drift','E02 · measured pressure sag','Confirmed in virtual reversal trial'])
 write('6M fishbone',2,['Setpoint-only release','E04 · measured force omitted','Add independent force check'])
 write('6M fishbone',3,['High carbon heat','E03 · matched coils','No reversal in first trial'])
 write('6M fishbone',4,['UT repeatability','E03 · reference checks pass','Unlikely explanation'])
 write('6M fishbone',0,['Shift setting differences','Same symptom on both shifts','Review setup logs'])
 write('6M fishbone',5,['Ambient conditions','No direct measurement','Unresolved'])
 for(let name of ['A3','Is / Is Not','5W2H','5 Whys','DMAIC','PDCA','Benefits']){s.doc=name;fillReport()}
 s.doc='8D';s.feedback='Worked example · fictional evidence. Approval and closure intentionally pending.';wide=false;$('view').textContent='Full facility';draw();paint(true)
}

$('example').onclick=()=>s.example?load(Number.isInteger(s.origin)&&cases[s.origin]?s.origin:id):example()
load(0)
