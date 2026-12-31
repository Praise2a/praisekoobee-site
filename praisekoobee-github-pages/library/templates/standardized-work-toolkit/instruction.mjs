/* Form 4 · Work Instruction / Training Within Industry Job Instruction breakdown.
 * All content and photographs are local to the shared toolkit project.
 * This is a training aid, not a substitute for qualified workplace approval.
 */
export const POINT_TYPES=Object.freeze(['Safety','Quality','Technique','Environmental','Other']);
export const MAX_PHOTO_BYTES=8*1024*1024;
export const MAX_PHOTO_DATA=200000;
const MAX_PHOTO_EDGE=640;
const text=v=>v==null?'':String(v);
const filled=v=>text(v).trim().length>0;
export function validPhoto(value){
 return typeof value==='string' && value.length<=MAX_PHOTO_DATA &&
 /^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(value);
}
export function instructionSummary(state){
 const rows=Array.isArray(state?.rows)?state.rows:[];
 let steps=0,keypoints=0,completePoints=0,photos=0,stepsReady=0,safety=0,quality=0;
 for(const row of rows){
  if(!filled(row.name))continue;
  steps++;
  const pts=Array.isArray(row.keypoints)?row.keypoints:[];
  const nonblank=pts.filter(p=>filled(p.text)||filled(p.reason));
  keypoints+=nonblank.length;
  const valid=nonblank.filter(p=>filled(p.text)&&filled(p.reason));
  completePoints+=valid.length;
  safety+=valid.filter(p=>p.type==='Safety').length;
  quality+=valid.filter(p=>p.type==='Quality').length;
  if(nonblank.length && valid.length===nonblank.length)stepsReady++;
  if(validPhoto(row.photo))photos++;
 }
 return{steps,keypoints,completePoints,photos,stepsReady,safety,quality,
  ready:steps>0&&stepsReady===steps};
}
export function sheet(state){
 const m=state.meta||{};
 const s=instructionSummary(state);
 const out=[
  ['Work Instruction & TWI Job Breakdown','Form 4 · Training aid — review and approve before release'],
  ['Operation / job',text(m.process),'Product / part',text(m.product||m.part)],
  ['Area / line',text(m.area),'Part number',text(m.part)],
  ['Prepared by',text(m.prepared),'Approved by',text(m.approved)],
  ['Revision',text(m.revision),'Date',text(m.date)],
  ['Named steps',s.steps,'Complete key point + reason pairs',s.completePoints],
  ['Photographs','Included in the printable page only; workbook records which steps have an image.'],
  [],
  ['Step','Important step (what)','Key point type','Key point (how)','Reason (why)','Photo attached']
 ];
 (state.rows||[]).forEach((row,i)=>{
  const pts=Array.isArray(row.keypoints)&&row.keypoints.length?row.keypoints:[{}];
  pts.forEach((p,j)=>out.push([i+1,text(row.name),text(p.type),text(p.text),text(p.reason),j===0&&validPhoto(row.photo)?'Yes — see printout':'']));
 });
 out.push([],['TWI Job Instruction – coaching sequence'],['1. Prepare the worker','Put the worker at ease, explain the job, learn their current knowledge and place them correctly.'],['2. Present the operation','Show each important step, emphasize each key point and explain its reason.'],['3. Try out performance','Have the worker perform the job and explain the important steps, key points and reasons; correct errors.'],['4. Follow up','Identify a contact for help, encourage questions, check performance and taper coaching as competence is demonstrated.'],['Release reminder','Validate against the actual approved method, tooling specifications, guarding, PPE, risk assessment and local procedures.']);
 return out;
}
// Decode the actual uploaded bitmap, re-encode it as a bounded JPEG, and discard
// metadata. Only local browser APIs are used; no external upload.
export async function normalizePhoto(file){
 if(!file || !['image/jpeg','image/png'].includes(file.type))throw Error('Select a JPEG or PNG photograph.');
 if(file.size===0 || file.size>MAX_PHOTO_BYTES)throw Error('Choose a photograph smaller than 8 MB.');
 const head=new Uint8Array(await file.slice(0,8).arrayBuffer());
 const png=[137,80,78,71,13,10,26,10].every((b,i)=>head[i]===b);
 const jpeg=head[0]===255&&head[1]===216&&head[2]===255;
 if((file.type==='image/png'&&!png)||(file.type==='image/jpeg'&&!jpeg))throw Error('The selected file does not contain a valid JPEG or PNG.');
 const objectURL=URL.createObjectURL(file);
 try{
  const img=await new Promise((resolve,reject)=>{
   const a=new Image();a.onload=()=>resolve(a);a.onerror=()=>reject(Error('This photograph could not be decoded.'));a.src=objectURL;
  });
  if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>40000000)throw Error('Choose a smaller photograph (maximum 40 megapixels).');
  const scale=Math.min(1,MAX_PHOTO_EDGE/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
  canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const cx=canvas.getContext('2d');
  if(!cx)throw Error('Photo processing is unavailable in this browser.');
  cx.fillStyle='#fff';cx.fillRect(0,0,canvas.width,canvas.height);cx.drawImage(img,0,0,canvas.width,canvas.height);
  let data='';
  for(const quality of [.82,.72,.6,.5,.4]){
   data=canvas.toDataURL('image/jpeg',quality);if(validPhoto(data))return data;
  }
  throw Error('The photograph is too detailed to save locally. Try a smaller image.');
 } finally {URL.revokeObjectURL(objectURL);}
}
export function render(root,ctx){
 const state=ctx.state,esc=ctx.escape,meta=state.meta||{},s=instructionSummary(state);
 const rows=state.rows||[];
 const tidy=v=>esc(text(v));
 const kpi=(name,n,help)=>`<div class="sw-kpi"><span>${tidy(name)}</span><strong>${n}</strong><small>${tidy(help)}</small></div>`;
 const options=(value)=>POINT_TYPES.map(v=>`<option value="${v}"${value===v?' selected':''}>${v}</option>`).join('');
 const table=rows.map((r,i)=>{
  const points=Array.isArray(r.keypoints)?r.keypoints:[];
  const tr=points.map((p,j)=>`<div class="swi-point" data-point="${j}">
    <label class="swi-point-type"><span>Type</span><select data-prop="type" aria-label="Step ${i+1}, key point ${j+1} type">${options(p.type)}</select></label>
    <label><span>Key point ${j+1} · How</span><textarea rows="2" data-prop="text" aria-label="Step ${i+1}, key point ${j+1}" placeholder="Safety, quality or the knack">${tidy(p.text)}</textarea></label>
    <label><span>Reason ${j+1} · Why</span><textarea rows="2" data-prop="reason" aria-label="Step ${i+1}, reason ${j+1}" placeholder="Explain why this point matters">${tidy(p.reason)}</textarea></label>
    <button type="button" class="sw-btn swi-delpoint" data-delpoint="${j}" aria-label="Delete key point ${j+1} from step ${i+1}">Remove</button>
   </div>`).join('');
  const photo=validPhoto(r.photo)?`<figure class="swi-photo"><img src="${tidy(r.photo)}" alt="Illustration for step ${i+1}: ${tidy(r.name)}"><figcaption>Step ${i+1} photo</figcaption></figure><button type="button" class="sw-btn swi-remove-photo" data-remove-photo>Remove photo</button>`:'<div class="swi-placeholder">No photo yet<br><small>Optional visual cue</small></div>';
  return `<tr data-row-index="${i}"><th scope="row" class="swi-number">${i+1}</th><td class="swi-step"><label><span>Important step · What</span><textarea rows="3" data-step-name aria-label="Important step ${i+1}" placeholder="One logical segment that advances the job">${tidy(r.name)}</textarea></label><button type="button" class="sw-btn swi-remove-step" data-remove-step aria-label="Remove step ${i+1}">Remove step</button></td>
    <td class="swi-points">${tr||'<p class="swi-empty">No key points yet. Capture what makes or breaks this step.</p>'}<button type="button" class="sw-btn" data-addpoint>+ Key point and reason</button></td>
    <td class="swi-photocell">${photo}<label class="swi-upload"><span>${validPhoto(r.photo)?'Replace':'Add'} photo</span><input type="file" data-photo accept="image/jpeg,image/png" aria-label="Photo for step ${i+1}"></label><small class="swi-photo-msg" aria-live="polite">JPEG / PNG · max 8 MB</small></td></tr>`;
 }).join('');
 root.innerHTML=`<section class="swi-builder" aria-labelledby="swi-heading">
 <style>
 .swi-builder{min-width:0}.swi-builder h2{margin:.25rem 0 .6rem}.swi-meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.65rem;margin:1rem 0}.swi-meta>div{border:1px solid var(--sw-line,#8a99aa55);border-radius:8px;padding:.65rem}.swi-meta small,.swi-meta strong{display:block;overflow-wrap:anywhere}.swi-meta strong{font-size:.98rem}.swi-ready{margin:.75rem 0;padding:.7rem;border:1px solid var(--sw-line,#8a99aa55);border-radius:8px}.swi-scroll{overflow:auto;max-width:100%}.swi-table{width:100%;border-collapse:collapse;table-layout:fixed}.swi-table th,.swi-table td{vertical-align:top;text-align:left;padding:.75rem;border:1px solid var(--sw-line,#8a99aa55);overflow-wrap:anywhere}.swi-table th:first-child{width:5%}.swi-table th:nth-child(2){width:25%}.swi-table th:nth-child(3){width:50%}.swi-table th:nth-child(4){width:20%}.swi-point{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.35fr) minmax(0,1.35fr);gap:.5rem;padding:0 0 .65rem;margin-bottom:.65rem;border-bottom:1px solid var(--sw-line,#8a99aa55)}.swi-point label,.swi-step label{display:block;min-width:0}.swi-point label span,.swi-step label span{font-size:.79rem;font-weight:650;display:block;margin-bottom:.25rem}.swi-builder textarea,.swi-builder select{font:inherit;color:inherit;background:var(--sw-input,var(--sw-bg,transparent));border:1px solid var(--sw-line,#8a99aa);padding:.45rem;border-radius:5px;width:100%;max-width:100%;box-sizing:border-box;min-height:44px}.swi-builder textarea{resize:vertical;line-height:1.45}.swi-builder button{min-height:36px;max-width:100%;white-space:normal;font-size:.82rem}.swi-delpoint{grid-column:3;justify-self:end}.swi-remove-step,.swi-remove-photo{margin-top:.4rem}.swi-photo{margin:0 0 .4rem}.swi-photo img{width:100%;aspect-ratio:4/3;object-fit:contain;max-height:200px;display:block;border-radius:6px;background:#fff}.swi-photo figcaption{font-size:.78rem}.swi-placeholder{border:1px dashed var(--sw-line,#8a99aa);border-radius:6px;min-height:78px;padding:.5rem;display:grid;place-content:center;text-align:center;font-size:.86rem}.swi-upload{display:block;margin-top:.55rem;font-weight:650;font-size:.8rem}.swi-upload input{display:block;font:inherit;max-width:100%;margin-top:.25rem}.swi-photo-msg{display:block;font-size:.74rem;margin-top:.35rem;line-height:1.3}.swi-empty{font-size:.87rem}.swi-method{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.75rem;padding:0;list-style:none}.swi-method li{padding:.7rem;border:1px solid var(--sw-line,#8a99aa55);border-radius:7px}.swi-method strong{display:block;font-size:.92rem}.swi-method p{font-size:.86rem;margin:.5rem 0}.swi-addrow{margin-top:.7rem}
 @media(max-width:850px){.swi-table{table-layout:auto;min-width:880px}.swi-table th:nth-child(2){min-width:180px}.swi-table th:nth-child(3){min-width:475px}.swi-table th:nth-child(4){min-width:150px}.swi-method{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(max-width:520px){.swi-meta{grid-template-columns:repeat(2,minmax(0,1fr))}.swi-method{grid-template-columns:1fr}.swi-table{min-width:0;display:block}.swi-table thead{display:none}.swi-table tbody,.swi-table tr,.swi-table td,.swi-table th{display:block;width:100%!important;min-width:0!important;box-sizing:border-box}.swi-table tr{margin-bottom:1rem;border:1px solid var(--sw-line,#8a99aa);border-radius:8px;overflow:hidden}.swi-table td,.swi-table th{border:0;border-bottom:1px solid var(--sw-line,#8a99aa55)}.swi-number:before{content:'Step '}.swi-point{grid-template-columns:1fr}.swi-delpoint{grid-column:1}.swi-photo img{max-height:240px}.swi-builder button{min-height:42px}}
 @media print{.swi-builder button,.swi-builder input[type=file],.swi-upload,.swi-photo-msg,.swi-screen-only{display:none!important}.swi-builder .swi-scroll{overflow:visible!important}.swi-table{display:table!important;min-width:0!important;font-size:9pt;table-layout:fixed}.swi-table thead{display:table-header-group!important}.swi-table tbody{display:table-row-group!important}.swi-table tr{display:table-row!important;break-inside:avoid}.swi-table td,.swi-table th{display:table-cell!important;border:1px solid #bbb!important;width:auto!important;padding:4px}.swi-table th:first-child{width:5%!important}.swi-table th:nth-child(2){width:24%!important}.swi-table th:nth-child(3){width:53%!important}.swi-table th:nth-child(4){width:18%!important}.swi-point{display:block!important;break-inside:avoid}.swi-point label span,.swi-step label span{font-size:8pt}.swi-print-value{white-space:pre-wrap;overflow-wrap:anywhere;display:block;font-size:9pt;line-height:1.4}.swi-builder textarea,.swi-builder select{display:none!important}.swi-photo img{max-height:110px}.swi-method{display:block}.swi-method li{break-inside:avoid}.swi-meta{grid-template-columns:repeat(3,1fr)}}
 @media screen{.swi-print-value{display:none}}
 </style>
 <div class="sw-card"><p class="sw-kicker">Form 4 · Document and train</p><h2 id="swi-heading">Work Instruction &amp; TWI Job Breakdown</h2><p>Record the important steps (what), key points (how) and reasons (why). The sequence links to the other standardized work forms; a job breakdown is the basis for teaching the method, not a wall of instructions.</p>
 <div class="swi-meta" aria-label="Shared project identification">
  ${[['Operation / job',meta.process],['Product / part',meta.product||meta.part],['Area / line',meta.area],['Prepared by',meta.prepared],['Approved by',meta.approved],['Revision / date',[meta.revision,meta.date].filter(filled).join(' · ')]].map(([l,v])=>`<div><small>${l}</small><strong>${tidy(v||'Not entered')}</strong></div>`).join('')}
 </div>
 <div class="sw-kpis">${kpi('Named steps',s.steps,'important steps')}${kpi('Key points + reasons',s.completePoints+' / '+s.keypoints,'paired and entered')}${kpi('Steps with photos',s.photos,'optional visual aids')}${kpi('Steps with complete breakdown',s.stepsReady+' / '+s.steps,'document completeness only')}</div>
 <p class="swi-ready"><strong>${s.ready?'Breakdown fields complete.':'Draft: add the key points and reasons for every named step.'}</strong> ${s.ready?'Confirm with operators and authorized approvers before training or releasing.':'Completeness is not a safety or competency approval.'} Safety and quality points: ${s.safety} safety · ${s.quality} quality.</p></div>
 <div class="sw-card"><h3>Editable job breakdown sheet</h3><p class="swi-screen-only">Edit steps and paired key points; changes carry into the shared project. Use a clear, close-up photo of the relevant part or operation. Do not include personal information, customer data or unapproved workplace photographs.</p>
 <div class="sw-table-wrap swi-scroll" tabindex="0" aria-label="Job breakdown table; scroll horizontally if needed"><table class="sw-table swi-table"><thead><tr><th scope="col">#</th><th scope="col">Important steps<br><small>What advances the job</small></th><th scope="col">Key points and reasons<br><small>How · why</small></th><th scope="col">Photo<br><small>Optional</small></th></tr></thead><tbody>${table||'<tr><td colspan="4">Start by adding the first important step.</td></tr>'}</tbody></table></div>
 <button type="button" class="sw-btn swi-addrow" data-addstep>+ Add important step</button>
 <p class="sw-note">Photos are resized locally and appear in the Print / PDF view. The Excel export contains the text and records photo presence; it does not embed the photo.</p>
 </div>
 <div class="sw-card"><h3>TWI Job Instruction: coach in four steps</h3><ol class="swi-method">
 <li><strong>1. Prepare the worker</strong><p>Put the worker at ease, state the job, find out what they know, and place them correctly.</p></li>
 <li><strong>2. Present the operation</strong><p>Demonstrate the important steps, emphasize the key points, and explain the reason for each.</p></li>
 <li><strong>3. Try out performance</strong><p>Let the worker perform the job and explain the steps, key points and reasons. Correct errors and check understanding.</p></li>
 <li><strong>4. Follow up</strong><p>Identify who can help, encourage questions, check performance and taper instruction as competence is established.</p></li>
 </ol><p class="sw-note">Before release: verify the work at the actual station, approved instructions, PPE, tooling specifications, guarding, applicable hazards, quality standards, signatures and revision. Revalidate after a change. The form is a learning aid, not an authorized safety procedure, permit or proof of qualification.</p></div>
 </section>`;
 // Static equivalents guarantee long content is not lost in clipped print form fields.
 root.querySelectorAll('textarea,select').forEach(el=>{
  const span=document.createElement('span');span.className='swi-print-value';span.textContent=el.value||'—';el.insertAdjacentElement('afterend',span);
 });
 const rowId=el=>rows[Number(el.closest('[data-row-index]')?.dataset.rowIndex)]?.id;
 const changeRow=(id,fn)=>ctx.update(st=>{const r=st.rows.find(x=>x.id===id);if(r)fn(r);});
 root.querySelectorAll('[data-step-name]').forEach(el=>el.addEventListener('change',()=>changeRow(rowId(el),r=>{r.name=el.value;})));
 root.querySelectorAll('[data-prop]').forEach(el=>el.addEventListener('change',()=>{
  const j=Number(el.closest('[data-point]').dataset.point);
  const field=el.dataset.prop;
  changeRow(rowId(el),r=>{if(r.keypoints?.[j]&&['type','text','reason'].includes(field))r.keypoints[j][field]=el.value;});
 }));
 root.querySelectorAll('[data-addpoint]').forEach(el=>el.addEventListener('click',()=>changeRow(rowId(el),r=>{if(!Array.isArray(r.keypoints))r.keypoints=[];if(r.keypoints.length<25)r.keypoints.push({type:'Technique',text:'',reason:''});})));
 root.querySelectorAll('[data-delpoint]').forEach(el=>el.addEventListener('click',()=>changeRow(rowId(el),r=>{r.keypoints?.splice(Number(el.dataset.delpoint),1);})));
 root.querySelectorAll('[data-addstep]').forEach(el=>el.addEventListener('click',()=>ctx.addRow()));
 root.querySelectorAll('[data-remove-step]').forEach(el=>el.addEventListener('click',()=>ctx.removeRow(rowId(el))));
 root.querySelectorAll('[data-remove-photo]').forEach(el=>el.addEventListener('click',()=>changeRow(rowId(el),r=>{r.photo='';})));
 root.querySelectorAll('[data-photo]').forEach(el=>el.addEventListener('change',async()=>{
  const file=el.files?.[0];if(!file)return;
  const id=rowId(el),msg=el.closest('td')?.querySelector('.swi-photo-msg');
  el.disabled=true;if(msg)msg.textContent='Preparing photograph…';
  try{
   const photo=await normalizePhoto(file);
   changeRow(id,r=>{r.photo=photo;});
  }catch(err){if(msg){msg.textContent=err.message||'Could not prepare the photograph.';msg.setAttribute('role','alert');}el.disabled=false;el.value='';}
 }));
}
