/* Standardized work combination table: one operator, one repeated cycle.
   All duration values here are seconds. The calculation is independent of the UI. */
const nonnegative = value => {
  const n=Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
const elapsed=(start,end)=>Math.max(0,end-start);
const format=value=>Number.isFinite(value)?new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(value):'—';

export function calculateCombination(state){
  const rows=Array.isArray(state?.rows)?state.rows:[];
  const net=nonnegative(state?.meta?.shiftMinutes)*60;
  const demand=nonnegative(state?.meta?.demand);
  const takt=net>0&&demand>0?net/demand:null;
  const machines=new Map(),steps=[];
  let cursor=0,manual=0,automatic=0,walk=0,explicitWait=0,machineWait=0,lockedWait=0;
  rows.forEach((row,index)=>{
    const h=nonnegative(row.manual),a=nonnegative(row.auto),w=nonnegative(row.walk),idle=nonnegative(row.wait);
    const label=String(row.machine??'').trim();
    // Unnamed resources are distinct by row; named resources are exclusive.
    const key=label?'machine:'+label.toLocaleLowerCase('en-US'):'element:'+index;
    const segments=[],start=cursor;
    const push=(type,s,e)=>{if(e>s)segments.push({type,start:s,end:e})};
    // Named machine is not available to begin manual work until its previous run finishes.
    const available=machines.get(key)||0,ready=Math.max(cursor,available);
    push('machineWait',cursor,ready);machineWait+=ready-cursor;cursor=ready;
    const manualStart=cursor,manualEnd=manualStart+h;push('manual',manualStart,manualEnd);cursor=manualEnd;
    const autoStart=manualEnd,autoEnd=autoStart+a;
    // Auto activity may overlap with operator work, but never overlaps another run on the same machine.
    if(a>0){push('auto',autoStart,autoEnd);machines.set(key,autoEnd)}
    if(row.waitForAuto&&autoEnd>cursor){push('lockedWait',cursor,autoEnd);lockedWait+=autoEnd-cursor;cursor=autoEnd}
    push('explicitWait',cursor,cursor+idle);cursor+=idle;explicitWait+=idle;
    push('walk',cursor,cursor+w);cursor+=w;
    manual+=h;automatic+=a;walk+=w;
    steps.push({id:row.id,index:index+1,name:row.name||'Work element '+(index+1),machine:label,start,manualStart,manualEnd,autoStart,autoEnd,end:cursor,manual:h,auto:a,walk:w,wait:idle,waitForAuto:Boolean(row.waitForAuto),machineWait:ready-start,lockedWait:row.waitForAuto?a:0,segments});
  });
  const operatorEnd=cursor;
  const latestMachine=Math.max(0,...machines.values());
  const cycle=Math.max(cursor,latestMachine),tailWait=elapsed(cursor,cycle);
  if(tailWait>0)steps.push({index:null,id:'cycle-close',name:'Wait for final machine completion',machine:'',start:operatorEnd,end:cycle,segments:[{type:'tailWait',start:operatorEnd,end:cycle}]});
  const waitTime=explicitWait+machineWait+lockedWait+tailWait;
  const margin=takt===null||cycle===0?null:takt-cycle;
  return {steps,manual,automatic,walk,wait:waitTime,explicitWait,machineWait,lockedWait,tailWait,operatorEnd,cycle,takt,margin,netSeconds:net,demand,utilization:takt!==null&&cycle>0?100*cycle/takt:null};
}
export const calculate=calculateCombination;

const segmentLabels={manual:'Manual work',auto:'Automatic machine time',walk:'Walking / return',explicitWait:'Explicit waiting',lockedWait:'Waiting for required machine completion',machineWait:'Waiting for machine availability',tailWait:'Final machine completion wait'};
const waitTypes=new Set(['explicitWait','lockedWait','machineWait','tailWait']);
function scaleTick(max){
 const base=Math.pow(10,Math.floor(Math.log10(max/7)));
 const step=max/7/base;
 return [1,2,2.5,5,10].find(v=>v>=step)*base;
}
function chart(result,esc){
 const {steps,cycle,takt}=result;
 if(!steps.length)return '<p class="sw-note">Add a work element to draw the timeline.</p>';
 // Plot a fixed-viewBox original SVG. The surrounding region can scroll on narrow screens.
 const width=920,left=218,right=30,top=52,rowH=42,bottom=39;
 const max=Math.max(cycle,takt??0,1);
 const tick=scaleTick(max),limit=Math.ceil(max/tick)*tick;
 const height=top+steps.length*rowH+bottom;
 const x=t=>left+(width-left-right)*t/limit;
 const f=n=>Math.round(n*100)/100;
 const label=(s,n)=>String(s).length>n?String(s).slice(0,n-1)+'…':String(s);
 const grid=[];
 for(let i=0;i<=Math.ceil(limit/tick);i++){
  const t=i*tick,xx=f(x(t));
  grid.push('<line x1="'+xx+'" y1="'+(top-12)+'" x2="'+xx+'" y2="'+(height-bottom+4)+'" stroke="currentColor" opacity=".13"/><text x="'+xx+'" y="28" text-anchor="middle" fill="currentColor" font-size="12">'+esc(format(t))+'</text>');
 }
 const items=steps.map((step,index)=>{
  const yy=top+index*rowH+rowH/2,baseY=yy-10;
  const bands=index%2?'<rect x="0" y="'+(yy-rowH/2)+'" width="'+width+'" height="'+rowH+'" fill="currentColor" opacity=".035"/>':'';
  const text='<text x="12" y="'+(yy-3)+'" fill="currentColor" font-size="12" font-weight="600">'+esc((step.index===null?'':step.index+'. ')+label(step.name,28))+'</text><text x="12" y="'+(yy+12)+'" fill="currentColor" opacity=".7" font-size="10">'+esc(step.machine?label(step.machine,28):step.index===null?'All machines ready':'Work element')+'</text>';
  const tracks=step.segments.map(s=>{
   const sx=f(x(s.start)),ex=f(x(s.end)),duration=s.end-s.start;
   const title='<title>'+esc(segmentLabels[s.type]+': '+format(duration)+' s ('+format(s.start)+'–'+format(s.end)+' s)')+'</title>';
   if(s.type==='auto')return '<g>'+title+'<line x1="'+sx+'" y1="'+(baseY+21)+'" x2="'+ex+'" y2="'+(baseY+21)+'" stroke="#5798ce" stroke-dasharray="7 3" stroke-width="2.7"/><line x1="'+ex+'" y1="'+(baseY+17)+'" x2="'+ex+'" y2="'+(baseY+25)+'" stroke="#5798ce" stroke-width="2"/></g>';
   if(s.type==='manual')return '<g>'+title+'<line x1="'+sx+'" y1="'+baseY+'" x2="'+ex+'" y2="'+baseY+'" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></g>';
   if(s.type==='walk'){
    const d=ex-sx,count=Math.max(1,Math.min(200,Math.ceil(d/7)));
    let path='M '+sx+' '+baseY;
    for(let i=0;i<count;i++){
     const a=sx+d*i/count,b=sx+d*(i+1)/count,c=(a+b)/2;
     path+=' Q '+f(c)+' '+(baseY+(i%2===0?5:-5))+' '+f(b)+' '+baseY;
    }
    return '<g>'+title+'<path d="'+path+'" fill="none" stroke="#299c94" stroke-width="2.7" stroke-linecap="round"/></g>';
   }
   if(waitTypes.has(s.type))return '<g>'+title+'<rect x="'+sx+'" y="'+(baseY-6)+'" width="'+Math.max(.65,ex-sx)+'" height="12" fill="#eab24b" fill-opacity=".20" stroke="#cf9229" stroke-dasharray="2 2" stroke-width="1.25"/><line x1="'+sx+'" y1="'+baseY+'" x2="'+ex+'" y2="'+baseY+'" stroke="#cf9229" stroke-width="2" stroke-dasharray="2 3"/></g>';
   return '';
  }).join('');
  return '<g>'+bands+text+'<line x1="0" y1="'+(yy+rowH/2)+'" x2="'+width+'" y2="'+(yy+rowH/2)+'" stroke="currentColor" opacity=".08"/>'+tracks+'</g>';
 }).join('');
 const taktLine=takt!==null?'<line x1="'+f(x(takt))+'" y1="36" x2="'+f(x(takt))+'" y2="'+(height-bottom+3)+'" stroke="#e05c5c" stroke-width="2"/><text x="'+f(x(takt))+'" y="41" fill="#e05c5c" font-size="11" font-weight="700" text-anchor="'+(x(takt)>width-110?'end':'middle')+'">TAKT '+esc(format(takt))+' s</text>':'';
 const cycleLine=cycle>0?'<line x1="'+f(x(cycle))+'" y1="'+(top-5)+'" x2="'+f(x(cycle))+'" y2="'+(height-bottom+8)+'" stroke="currentColor" stroke-dasharray="3 4" opacity=".7"/><text x="'+f(x(cycle))+'" y="'+(height-bottom+22)+'" font-size="12" font-weight="700" fill="currentColor" text-anchor="'+(x(cycle)>width-100?'end':'middle')+'">Cycle '+esc(format(cycle))+' s</text>':'';
 return '<div class="sw-table-wrap" role="region" aria-label="Scrollable combination table timeline" tabindex="0"><svg role="img" aria-label="Work-element timeline showing manual, automatic, walking and waiting segments and comparison against takt" viewBox="0 0 '+width+' '+height+'" style="display:block;width:100%;min-width:660px;max-width:none" xmlns="http://www.w3.org/2000/svg"><text x="12" y="28" fill="currentColor" font-size="12" font-weight="700">ELEMENT / MACHINE</text><text x="'+(width-14)+'" y="14" text-anchor="end" fill="currentColor" font-size="10">SECONDS</text>'+grid.join('')+items+taktLine+cycleLine+'</svg></div>';
}

export function sheet(state){
 const r=calculateCombination(state);
 return [
  ['STANDARDIZED WORK COMBINATION TABLE — Form 2'],
  ['Process',state.meta?.process??'','Area',state.meta?.area??'','Product',state.meta?.product??''],
  ['Revision',state.meta?.revision??'','Date',state.meta?.date??'','Prepared',state.meta?.prepared??'','Approved',state.meta?.approved??''],
  ['Net shift time (min)',nonnegative(state.meta?.shiftMinutes),'Required finished units / shift',r.demand,'Takt (s)',r.takt??'Not set'],
  ['Manual (s)',r.manual,'Automatic (s)',r.automatic,'Walking (s)',r.walk,'Total waiting (s)',r.wait],
  ['Cycle (s)',r.cycle,'Takt less cycle (s)',r.margin??'Not set','Cycle / takt (%)',r.utilization??'Not set'],
  [],
  ['Element','Work element','Machine','Manual (s)','Automatic (s)','Walk (s)','Explicit wait (s)','Wait for auto?','Wait for machine (s)','Blocked by auto (s)','Manual starts at (s)','Manual ends at (s)','Auto starts at (s)','Auto ends at (s)','Operator ends at (s)'],
  ...r.steps.filter(s=>s.index!==null).map(s=>[s.index,s.name,s.machine,s.manual,s.auto,s.walk,s.wait,s.waitForAuto?'Yes':'No',s.machineWait,s.lockedWait,s.manualStart,s.manualEnd,s.autoStart,s.autoEnd,s.end]),
  ...(r.tailWait>0?[['','Final machine completion wait','','','','',r.tailWait,'','','',r.operatorEnd,'','','',r.cycle]]:[]),
  [],
  ['Timeline segments','Element','Start (s)','End (s)','Duration (s)'],
  ...r.steps.flatMap(s=>s.segments.map(v=>[segmentLabels[v.type],s.name,v.start,v.end,v.end-v.start])),
  [],
  ['Assumptions','One operator performs a sequential cycle. Automatic work may overlap independent subsequent work when waiting is unchecked. An identically named machine is exclusive. The next unit is not released until all automatic work for this cycle is complete. Walking occurs after the work element, including return after the final element. This schedule is illustrative; validate with actual observations and safety review.']
 ];
}
export function render(root,ctx){
 const s=ctx.state,r=calculateCombination(s),esc=ctx.escape;
 const num=(value)=>esc(String(nonnegative(value)));
 const textInput=(row,i,key,label)=>'<input type="text" data-row="'+i+'" data-key="'+key+'" aria-label="'+esc(label+' '+(i+1))+'" value="'+esc(String(row[key]??''))+'">';
 const numInput=(row,i,key,label)=>'<input type="number" inputmode="decimal" min="0" step="any" data-row="'+i+'" data-key="'+key+'" aria-label="'+esc(label+' for element '+(i+1))+'" value="'+num(row[key])+'" style="min-width:70px;width:100%">';
 const metric=(name,value,unit,sub='')=>'<div class="sw-kpi"><span>'+esc(name)+'</span><strong>'+esc(value)+(unit?' <small style="display:inline;font-size:.72em;color:inherit;white-space:nowrap">'+esc(unit)+'</small>':'')+'</strong>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div>';
 const marginText=r.margin===null?'—':format(Math.abs(r.margin))+' s'+(Math.abs(r.margin)<1e-9?' at takt':r.margin>0?' under':' over');
 const resultText=r.takt===null?'Set net available time and required output above to calculate takt.':r.cycle===0?'Enter work durations to compare against takt.':Math.abs(r.margin)<1e-9?'Cycle meets takt exactly; it has no nominal buffer.':r.margin>0?'Cycle is below takt by '+format(r.margin)+' s. Nominal demand can be met under the stated assumptions.':'Cycle exceeds takt by '+format(-r.margin)+' s. Investigate bottlenecks, walking, waiting, safe concurrency and process design.';
 root.innerHTML='<div id="swct-form"><div class="sw-card"><h2>Form 2 · Standardized Work Combination Table</h2><p>Observe and sequence one operator cycle. Show manual work, automatic processing, walking and waiting against the required pace. This form shares work elements and data with the other standardized-work forms.</p><details><summary>Helper Guide · How to use the combination table</summary><ol><li>Set net production minutes per shift and required finished units per shift in the project header. Takt = net minutes × 60 ÷ required finished units. One completed cycle is assumed to produce one finished unit; enter times covering the full finished-unit cycle, including repeated component work when applicable.</li><li>Enter observed manual and automatic times for each work element. Name each physical machine consistently; the schedule prevents overlap of operations on that resource.</li><li>Enter walking time after each element, including return after the last. Enter only intentional additional waiting in the wait column.</li><li>Check Wait for auto if the operator must remain until that machine completes. Otherwise independent work may overlap it. If a subsequent element requires this machine’s finished part, check the wait box. Only permit concurrency that is verified safe and achievable in your actual process.</li><li>Compare cycle to takt. Cycle = total manual + walking + explicit idle + required machine waiting + machine availability waiting + final automatic completion wait. Automatic durations are NOT simply added again when they overlap.</li><li>Use Standardized Work Chart for layout and travel; verify with observation, including safe reach, machine guarding, quality, staffing and actual downtime.</li></ol><p class="sw-note">Conservative model: one unit/cycle, one operator, named machines are exclusive, blank machine names are independent. A cycle only completes when all automatic work on its unit is complete. No cross-cycle work-in-process or multiple-operator scheduling is assumed. A zero takt or zero work cycle is not a capacity conclusion.</p></details></div>'+
 '<div class="sw-card"><div class="sw-kpis">'+metric('Manual',format(r.manual),'s')+metric('Machine / auto',format(r.automatic),'s','May overlap')+metric('Walking',format(r.walk),'s')+metric('Waiting',format(r.wait),'s','Includes required waits')+metric('Cycle',r.cycle?format(r.cycle):'—','s')+metric('Takt',r.takt===null?'—':format(r.takt),'s')+metric('Vs takt',marginText,'')+'</div><p class="sw-note" role="status">'+esc(resultText)+' Waiting breakdown: '+esc(format(r.explicitWait))+' s explicit, '+esc(format(r.lockedWait))+' s required auto, '+esc(format(r.machineWait))+' s machine availability, '+esc(format(r.tailWait))+' s final completion.</p></div>'+
 '<div class="sw-card"><h3>Work sequence and measured times</h3><div class="sw-table-wrap" role="region" aria-label="Editable work sequence" tabindex="0"><table class="sw-table" style="min-width:820px"><thead><tr><th scope="col">#</th><th scope="col">Work element</th><th scope="col">Machine / resource</th><th scope="col">Hand (s)</th><th scope="col">Auto (s)</th><th scope="col">Walk (s)</th><th scope="col">Wait (s)</th><th scope="col">Wait for auto?</th><th scope="col">Cycle position (s)</th><th scope="col">Actions</th></tr></thead><tbody>'+
 s.rows.map((row,i)=>{const step=r.steps[i];return '<tr><th scope="row">'+(i+1)+'</th><td>'+textInput(row,i,'name','Work element')+'</td><td>'+textInput(row,i,'machine','Machine name')+'</td><td>'+numInput(row,i,'manual','Manual time')+'</td><td>'+numInput(row,i,'auto','Automatic time')+'</td><td>'+numInput(row,i,'walk','Walking time after work')+'</td><td>'+numInput(row,i,'wait','Extra waiting')+'</td><td style="text-align:center"><input type="checkbox" data-row="'+i+'" data-key="waitForAuto" aria-label="Wait until automatic processing of element '+(i+1)+' completes" '+(row.waitForAuto?'checked':'')+'></td><td>'+esc(format(step?.start??0))+'–'+esc(format(step?.end??0))+'</td><td><button type="button" class="sw-btn" data-remove="'+i+'" aria-label="Remove element '+(i+1)+'">Remove</button></td></tr>'}).join('')+
 '</tbody></table></div><div class="sw-row-actions"><button type="button" class="sw-btn" data-add>+ Add work element</button></div><p class="sw-note">Walking is time after the element; include return to the starting location in the final row. Mill or assembly machine time is counted as automatic only while independent processing occurs. Check the wait box if the operator must stay until processing finishes.</p></div>'+
 '<div class="sw-card"><h3>Combination timeline</h3><p class="sw-note">Time increases left to right. Each line is a work element; lower dashed tracks can run concurrently with another element when permitted.</p>'+chart(r,esc)+'<div style="display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:12px" aria-label="Timeline legend"><span>━━ Manual</span><span><b aria-hidden="true" style="color:#5798ce">┅┅</b> Automatic</span><span><b aria-hidden="true" style="color:#299c94">﹏</b> Walking</span><span><b aria-hidden="true" style="color:#af7413">┄</b> Waiting</span><span><b aria-hidden="true" style="color:#e05c5c">│</b> Takt</span><span>┆ Cycle end</span></div><p class="sw-note">Reference: if 30 s is manual, 7 s walking and an automatic 6 s must be attended, cycle is 43 s. With takt of 45 s, the cycle is 2 s under takt. When the automatic run is safe to overlap, the cycle may be shorter. The total machine time is a measure of processing activity, not operator workload.</p></div></div>';
 const panel=root.querySelector('#swct-form');
 panel.addEventListener('change',e=>{
  const target=e.target.closest('[data-row][data-key]');if(!target)return;
  const idx=Number(target.dataset.row),key=target.dataset.key;
  const value=target.type==='checkbox'?target.checked:target.type==='number'?nonnegative(target.value):target.value;
  ctx.update(d=>{if(d.rows[idx])d.rows[idx][key]=value;});
 });
 panel.addEventListener('click',e=>{
  const add=e.target.closest('[data-add]'),remove=e.target.closest('[data-remove]');
  if(add)ctx.addRow();
  if(remove){const row=ctx.state.rows[Number(remove.dataset.remove)];if(row)ctx.removeRow(row.id);}
 });
}
