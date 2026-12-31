import {KEY,MAX_ENTRIES,MAX_REFERENCES,MAX_BACKUP_BYTES,CATEGORIES,CONTEXTS,STATUSES,REFERENCE_KINDS,
 blankProject,newID,validateEntry,readStored,encodeStored,encodeBackup,parseBackup,planMerge,filterEntries,evidenceCount} from './portfolio-model.mjs?v=1';

const $=id=>document.getElementById(id);
const node=(tag,txt='',cls='')=>{const el=document.createElement(tag);el.textContent=txt;if(cls)el.className=cls;return el;};
const button=(label,klass,handler)=>{const el=node('button',label,'pf-btn '+klass);el.type='button';el.addEventListener('click',handler);return el;};
const anchor=(label,path)=>{const a=node('a',label,'pf-btn pf-btn-outline');a.href=path;a.target='_blank';a.rel='noopener noreferrer';return a;};
const validLocalUrl=url=>typeof url==='string'&&/^\/(?:lean-games\/|lean-sensei\/|six-sigma-sensei\/|reliabilityworks\/|assessment\/)[A-Za-z0-9_./#-]*$/.test(url)&&!url.includes('..');
const form=$('pf-form');
const field=name=>form.elements.namedItem(name);
const fields=['title','category','context','date','sourceApp','status','problem','objective','methodology','source','results','recommendations','financial','feedback'];
const labels={problem:'Problem statement',objective:'Objective',methodology:'Methodology',source:'Evidence provenance',results:'Results and evidence',recommendations:'Recommendations',financial:'Financial implications',feedback:'Review comments / assessment evidence'};
let entries=[],raw=null,storageMode='persistent',storageReason='',selected=null,editId=null,dirty=false,pendingImport=null,catalogReady=false,memoryChanges=false;
const apps=new Map();
const RECOMMENDED={
 lean:['lean-factory-floor','one-piece-flow','value-stream-map','5s-workplace','smed-changeover','heijunka-production-leveling','poka-yoke','course-lean'],
 dmaic:['statistical-engineering-lab','inference-lab','spc-lab','rca-lab','course-six-sigma'],
 msa:['msa-lab','statistical-engineering-lab','course-six-sigma'],
 spc:['spc-lab','statistical-engineering-lab','course-six-sigma'],
 capability:['spc-lab','statistical-engineering-lab','course-six-sigma'],
 doe:['doe-lab','precision-launch','inference-lab','course-six-sigma'],
 reliability:['reliabilityworks','reliability-lab','oee-lab','embedded-total-productive-maintenance','monte-carlo-lab'],
 rca:['rca-lab','poka-yoke','jidoka-andon','embedded-jishuken'],
 plant:['plant-manager','oee-lab','reliabilityworks','embedded-theory-of-constraints'],
 finance:['plant-manager','reliabilityworks','oee-lab','monte-carlo-lab','run-the-funnel'],
 other:['course-lean','course-six-sigma','self-assessment']
};
const COURSE_SOURCES=[
 {id:'course-lean',title:'Lean Sensei (courses)',url:'/lean-sensei/',guide:null,type:'Training'},
 {id:'course-six-sigma',title:'Six Sigma Sensei (courses)',url:'/six-sigma-sensei/',guide:null,type:'Training'},
 {id:'self-assessment',title:'Operational Excellence Maturity Self-Assessment',url:'/assessment/',guide:null,type:'Assessment'}
];
COURSE_SOURCES.forEach(app=>apps.set(app.id,app));

function announce(msg){$('pf-feedback').textContent=msg;}
function warning(msg){const el=$('pf-storage-warning');el.hidden=!msg;el.textContent=msg;}
function error(msg){const el=$('pf-form-error');el.hidden=!msg;el.textContent=msg;}
function setStorageWarning(){
 if(storageMode==='persistent')warning('');
 else if(storageMode==='conflict')warning('Another tab changed this portfolio. Saving and importing in this tab are paused to protect the newer records. Download a backup if needed, then reload before editing.');
 else warning((storageReason||'Browser storage is unavailable.')+' Changes are held in memory for this visit only. Download a backup before leaving. Existing stored data, if any, is not overwritten.');
}
function load(){
 try{raw=localStorage.getItem(KEY);}
 catch{storageMode='memory';storageReason='Browser storage is blocked or unavailable.';setStorageWarning();return;}
 try{entries=readStored(raw);}
 catch(e){storageMode='memory';storageReason='An older or damaged portfolio could not be read. '+e.message;entries=[];setStorageWarning();}
}
function persist(next){
 if(storageMode==='conflict'){error('Reload before saving to prevent overwriting another tab.');announce('No changes saved: another tab updated this portfolio.');return false;}
 let encoded;try{encoded=encodeStored(next);}catch(e){error(e.message);announce(e.message);return false;}
 if(storageMode==='persistent'){
  try{
   if(localStorage.getItem(KEY)!==raw){storageMode='conflict';setStorageWarning();error('Reload before saving to protect the newer portfolio.');announce('No changes saved.');return false;}
  }catch{storageMode='memory';storageReason='Browser storage became unavailable.';}
  if(storageMode==='persistent'){
   try{localStorage.setItem(KEY,encoded);raw=encoded;}
   catch{storageMode='memory';storageReason='Browser storage could not save (possibly full or blocked). The previous stored copy was not replaced.';}
  }
 }
 entries=next;if(storageMode==='memory')memoryChanges=true;setStorageWarning();return true;
}
function saveMessage(msg){announce(msg+(storageMode==='memory'?' Session only — download a backup before closing.':''));}

function fillOptions(sel,obj){
 for(const [value,label] of Object.entries(obj)){const option=node('option',label);option.value=value;sel.append(option);}
}
fillOptions($('pf-category-filter'),CATEGORIES);fillOptions($('pf-category'),CATEGORIES);
fillOptions($('pf-status-filter'),STATUSES);fillOptions($('pf-status'),STATUSES);
function appTitle(id){return id?(apps.get(id)?.title||'Unavailable linked application ('+id+')'):'No linked application';}
function refreshAppOptions(preserve=field('sourceApp').value){
 const sel=field('sourceApp'),preferred=RECOMMENDED[field('category').value]||[];
 sel.replaceChildren();const blank=node('option','No linked application / other source');blank.value='';sel.append(blank);
 const suggest=node('optgroup');suggest.label='Recommended for selected method';
 const others=node('optgroup');others.label='Other published learning resources';
 for(const id of preferred){
   const rec=apps.get(id);if(!rec)continue;const opt=node('option',rec.title);opt.value=id;suggest.append(opt);
 }
 [...apps.values()].sort((a,b)=>a.title.localeCompare(b.title)).forEach(rec=>{
   if(preferred.includes(rec.id))return;const opt=node('option',rec.title);opt.value=rec.id;others.append(opt);
 });
 if(suggest.childElementCount)sel.append(suggest);if(others.childElementCount)sel.append(others);
 if(preserve&&!apps.has(preserve)){const opt=node('option','Unavailable source ID: '+preserve);opt.value=preserve;sel.append(opt);}
 sel.value=preserve||'';
 renderSourceActions();
}
function appendAppLinks(host,appId){
 const rec=apps.get(appId);if(!rec)return;
 host.append(anchor('Open '+rec.title+' ↗',rec.url));
 if(rec.guide?.kind==='page'&&validLocalUrl(rec.guide.url))host.append(anchor('Open Help Guide ↗',rec.guide.url));
 else if(rec.guide&&validLocalUrl(rec.guide.url)){
   const guide=anchor('Open guide/course ↗',rec.guide.url);host.append(guide);
   if(rec.guide.control)host.append(node('span','In the source: '+rec.guide.control,'pf-hint'));
 }
}
function renderSourceActions(){
 const actions=$('pf-source-actions');actions.replaceChildren();
 appendAppLinks(actions,field('sourceApp').value);
 $('pf-app-hint').textContent=catalogReady?'Choose a source app to see its published launch and guide. No completion or results are imported.':'Application list may be unavailable. You can record provenance and file references manually, or choose a course.';
}
async function loadCatalog(){
 try{
  const r=await fetch('/simulators/catalog.json',{cache:'no-cache'});
  if(!r.ok)throw new Error('Catalog unavailable');
  const d=await r.json();
  if(d.schemaVersion!==1||!Array.isArray(d.entries))throw new Error('Unknown catalog version');
  for(const x of d.entries){
   if(typeof x.id!=='string'||!/^[-A-Za-z0-9_]{1,100}$/.test(x.id)||typeof x.title!=='string'||!validLocalUrl(x.url))continue;
   const guide=x.guide&&validLocalUrl(x.guide.url)?{kind:x.guide.kind,url:x.guide.url,control:typeof x.guide.control==='string'?x.guide.control:''}:null;
   apps.set(x.id,{id:x.id,title:x.title,url:x.url,guide,type:x.type});
  }
  catalogReady=true;
 }catch{catalogReady=false;}
 refreshAppOptions();renderList();if(selected)showDetail(selected,false);
}

function stats(){
 $('pf-count').textContent=String(entries.length);
 $('pf-sim-count').textContent=String(entries.filter(x=>x.context==='simulated').length);
 $('pf-real-count').textContent=String(entries.filter(x=>x.context==='real').length);
 $('pf-reviewed-count').textContent=String(entries.filter(x=>['reviewed','feedbackRecorded','sourceAssessed'].includes(x.status)).length);
}
function visibleEntries(){return filterEntries(entries,$('pf-search').value,$('pf-category-filter').value,$('pf-context-filter').value,$('pf-status-filter').value,$('pf-sort').value);}
function badge(label,cls=''){return node('span',label,'pf-badge '+cls);}
function badges(row){
 const el=node('div','','pf-badges');
 el.append(badge(CONTEXTS[row.context],row.context==='simulated'?'pf-simulated':'pf-real'),badge(STATUSES[row.status]));
 return el;
}
function snippet(row){const s=row.results||row.objective||row.problem||row.source||'No project narrative entered yet.';return s.length>220?s.slice(0,217)+'…':s;}
function renderList(){
 stats();const list=$('pf-list');list.replaceChildren();
 const results=visibleEntries();
 $('pf-list-count').textContent=results.length+' of '+entries.length+' project'+(entries.length===1?'':'s')+(entries.length>=MAX_ENTRIES?' · Portfolio capacity reached':'');
 $('pf-empty').hidden=results.length!==0;
 if(!results.length){
  $('pf-empty-heading').textContent=entries.length?'No matching projects':'Start your first project';
  $('pf-empty-description').textContent=entries.length?'Change or clear the filters to see your saved entries.':'Choose a simulation or professional learning activity, record what you did, and reference your exported evidence.';
  $('pf-empty-new').hidden=!!entries.length;
 }
 for(const row of results){
  const card=node('article','','pf-card');card.dataset.projectId=row.id;
  card.append(badges(row),node('h3',row.title),node('p',CATEGORIES[row.category]+' · '+row.date,'pf-meta'),
    node('p',snippet(row),'pf-summary'),node('p',evidenceCount(row)+' of 7 evidence fields recorded · '+row.references.length+' supporting reference'+(row.references.length===1?'':'s'),'pf-hint'));
  const actions=node('div','','pf-action-row');
  actions.append(button('View project','pf-btn-primary',()=>{if(confirmDiscard())showDetail(row.id,true);}),
   button('Edit','pf-btn-outline',()=>openEditor(row.id)),
   button('Delete','pf-btn-danger',()=>deleteEntry(row.id)));
  card.append(actions);list.append(card);
 }
 $('pf-new').disabled=entries.length>=MAX_ENTRIES;
 $('pf-export').disabled=!entries.length;
 $('pf-print').disabled=!results.length;
 if(selected&&!entries.some(x=>x.id===selected))hideDetail();
}
function addDataSection(host,title,txt){
 const div=node('section','','pf-data-section');div.append(node('h4',title),node('p',txt.trim()||'Not recorded.','pf-preserve'));host.append(div);
}
function renderEntry(row,host,print=false){
 const top=node('header','','pf-record-header');
 top.append(badges(row),node(print?'h2':'h3',row.title),node('p',CATEGORIES[row.category]+' · Evidence date '+row.date,'pf-meta'));
 host.append(top);
 if(row.context==='real')host.append(node('p','Real-world experience is user-entered and not independently verified. No employer or professional endorsement is implied.','pf-note'));
 else host.append(node('p','Simulated or educational work. This is not observed commercial-plant performance.','pf-note'));
 const appSection=node('div','','pf-source-block');appSection.append(node('h4','Related application'),node('p',appTitle(row.sourceApp)));
 if(!print){const ctl=node('div','','pf-action-row');appendAppLinks(ctl,row.sourceApp);appSection.append(ctl);}
 host.append(appSection);
 const grid=node('div','','pf-detail-grid');
 for(const [k,label] of Object.entries(labels))addDataSection(grid,label,row[k]);
 host.append(grid);
 const refs=node('section','','pf-data-section pf-supporting');refs.append(node('h4','Supporting references'));
 if(!row.references.length)refs.append(node('p','No supporting report references entered.'));
 else{
  const ul=node('ul','','pf-ref-list');
  for(const ref of row.references){
    const li=node('li');li.append(node('strong',ref.title),node('span',REFERENCE_KINDS[ref.kind],'pf-meta'),node('p',ref.locator,'pf-preserve'));
    if(ref.notes.trim())li.append(node('p',ref.notes,'pf-preserve pf-hint'));
    ul.append(li);
  }
  refs.append(ul);
 }
 host.append(refs,node('p','Created '+row.createdAt.slice(0,10)+' · Updated '+row.updatedAt.slice(0,10)+' · Evidence coverage '+evidenceCount(row)+' / 7 fields (not a score). Assessment status is self-recorded. No accreditation or source verification implied.','pf-hint pf-record-foot'));
}
function focusScroll(el){el.scrollIntoView({block:'start',behavior:'instant'});el.focus({preventScroll:true});}
function hideDetail(){selected=null;$('pf-detail').hidden=true;}
function showDetail(id,move=true){
 const row=entries.find(x=>x.id===id);if(!row)return;
 if(move)hideEditor();selected=id;const host=$('pf-detail');host.replaceChildren();
 const heading=node('h2','Project evidence');heading.id='pf-detail-title';heading.tabIndex=-1;
 const bar=node('div','','pf-editor-heading');bar.append(heading,button('Close details','pf-btn-outline',()=>{
  hideDetail();const matching=[...$('pf-list').querySelectorAll('[data-project-id]')].find(el=>el.dataset.projectId===id);
  (matching?.querySelector('button')||$('pf-new')).focus();
 }));
 host.append(bar);renderEntry(row,host);
 const actions=node('div','','pf-action-row');
 actions.append(button('Edit project','pf-btn-primary',()=>openEditor(id)),button('Print this project','pf-btn-outline',()=>printEntries([row])),
  button('Delete project','pf-btn-danger',()=>deleteEntry(id)));
 host.append(actions);host.hidden=false;if(move)focusScroll(heading);
}

function confirmDiscard(){
 return !dirty||window.confirm('Discard unsaved project changes? Your last saved portfolio is unchanged.');
}
function hideEditor(){dirty=false;editId=null;$('pf-editor').hidden=true;error('');}
function renderReference(ref){
 const area=node('div','','pf-reference-row');
 const heading=node('div','','pf-reference-heading');heading.append(node('strong','Report reference'),
  button('Remove reference','pf-btn-danger',()=>{area.remove();dirty=true;updateReferenceLimit();renumberReferences();}));
 area.append(heading);
 const grid=node('div','','pf-form-grid');
 function input(name,label,value,max,required,isSelect=false){
  const box=node('div');const lab=node('label',label);
  let el;
  if(isSelect){el=node('select');fillOptions(el,REFERENCE_KINDS);}
  else{el=node('input');el.type='text';el.maxLength=max;el.autocomplete='off';}
  el.dataset.refField=name;el.required=required;el.value=value;
  box.append(lab,el);grid.append(box);
 }
 input('kind','Reference type *',ref.kind,0,true,true);
 input('title','Reference title *',ref.title,150,true);
 input('locator','File name / record locator *',ref.locator,400,true);
 input('notes','Notes',ref.notes,500,false);
 area.append(grid);$('pf-references').append(area);renumberReferences();updateReferenceLimit();return area;
}
function renumberReferences(){
 [...$('pf-references').children].forEach((row,i)=>{
  row.querySelector('.pf-reference-heading strong').textContent='Report reference '+(i+1);
  row.querySelector('.pf-reference-heading button').setAttribute('aria-label','Remove report reference '+(i+1));
  for(const el of row.querySelectorAll('[data-ref-field]')){
   el.id='pf-ref-'+i+'-'+el.dataset.refField;el.previousElementSibling.htmlFor=el.id;
  }
 });
}
function updateReferenceLimit(){$('pf-add-reference').disabled=$('pf-references').childElementCount>=MAX_REFERENCES;}
function openEditor(id=null){
 if(!confirmDiscard())return;
 hideDetail();editId=id;const saved=id?entries.find(x=>x.id===id):null;
 if(!saved&&entries.length>=MAX_ENTRIES){announce('Portfolio is full. Back up and remove an entry before adding another.');return;}
 const row=saved||blankProject();
 for(const name of fields)if(name!=='sourceApp')field(name).value=row[name];
 refreshAppOptions(row.sourceApp);
 $('pf-references').replaceChildren();row.references.forEach(renderReference);updateReferenceLimit();
 error('');dirty=false;
 $('pf-editor-title').textContent=id?'Edit project':'New project';
 $('pf-save').textContent=id?'Save project changes locally':'Save project locally';
 $('pf-editor').hidden=false;focusScroll(field('title'));
}
function cancelEditor(){if(!confirmDiscard())return;const id=editId;hideEditor();if(id)showDetail(id);else $('pf-new').focus();}
function formRecord(){
 const now=new Date().toISOString();const existing=editId?entries.find(x=>x.id===editId):null;
 const row={id:existing?.id||newID(),createdAt:existing?.createdAt||now,updatedAt:now};
 for(const name of fields)row[name]=field(name).value;
 row.title=row.title.trim();
 row.references=[...$('pf-references').children].map(area=>{
  const obj={};for(const input of area.querySelectorAll('[data-ref-field]'))obj[input.dataset.refField]=input.value;
  return obj;
 });
 return validateEntry(row);
}
form.addEventListener('submit',evt=>{
 evt.preventDefault();error('');
 if(!form.checkValidity()){
  error('Please complete all required fields and enter a valid date. Each supporting reference needs a title and locator.');
  form.reportValidity();return;
 }
 try{
  const row=formRecord();
  const next=editId?entries.map(x=>x.id===editId?row:x):[...entries,row];
  if(!persist(next))return;
  renderList();hideEditor();showDetail(row.id);saveMessage('Project saved.');
 }catch(e){error(e.message);$('pf-form-error').scrollIntoView({block:'center'});}
});
form.addEventListener('input',()=>{dirty=true;error('');});
form.addEventListener('change',()=>{dirty=true;error('');});
field('category').addEventListener('change',()=>refreshAppOptions());
field('sourceApp').addEventListener('change',renderSourceActions);
$('pf-add-reference').addEventListener('click',()=>{
 if($('pf-references').childElementCount>=MAX_REFERENCES)return;
 const area=renderReference({kind:'report',title:'',locator:'',notes:''});dirty=true;area.querySelector('[data-ref-field="title"]').focus();
});
$('pf-new').addEventListener('click',()=>openEditor());
$('pf-empty-new').addEventListener('click',()=>openEditor());
$('pf-cancel').addEventListener('click',cancelEditor);$('pf-cancel-bottom').addEventListener('click',cancelEditor);

function deleteEntry(id){
 const row=entries.find(x=>x.id===id);if(!row)return;
 if(editId===id&&dirty&&!confirmDiscard())return;
 if(!window.confirm('Delete "'+row.title+'" from this portfolio? This does not delete source app files or reports. Restore is possible only from a backup you saved.'))return;
 if(!persist(entries.filter(x=>x.id!==id)))return;
 if(editId===id)hideEditor();if(selected===id)hideDetail();renderList();saveMessage('Project deleted. Source application records unchanged.');$('pf-new').focus();
}
function download(data,name){
 const file=new Blob([data],{type:'application/json;charset=utf-8'});const url=URL.createObjectURL(file);const el=node('a');
 el.href=url;el.download=name;document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
$('pf-export').addEventListener('click',()=>{
 try{download(encodeBackup(entries),'PraiseKoobee_Portfolio_'+new Date().toISOString().slice(0,10)+'.json');announce('Backup download prepared. Keep the file somewhere you control.');}
 catch(e){announce(e.message);}
});
$('pf-import').addEventListener('click',()=>{if(!confirmDiscard())return;hideEditor();$('pf-file').click();});
$('pf-file').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>MAX_BACKUP_BYTES)throw new Error('Backup exceeds the 4 MB limit.');
  pendingImport=parseBackup(await file.text());renderImportPreview();
 }catch(e){pendingImport=null;$('pf-import-preview').hidden=true;announce('Import rejected: '+e.message);}
});
function renderImportPreview(){
 const plan=planMerge(entries,pendingImport||[]);
 $('pf-import-summary').textContent=plan.added.length+' new · '+plan.same.length+' identical · '+plan.conflicts.length+' conflicting existing IDs'+(plan.overLimit.length?' · '+plan.overLimit.length+' over capacity. No entries can be added until the backup is reduced.':'.');
 const items=$('pf-import-items');items.replaceChildren();
 const ul=node('ul');
 const previewRows=[...plan.added.map(x=>({row:x,action:'New entry'})),...plan.conflicts.map(x=>({row:x,action:'Skip conflicting ID'})),...plan.same.map(x=>({row:x,action:'Skip identical entry'}))];
 for(const {row,action} of previewRows.slice(0,24))ul.append(node('li',action+': '+row.title+' · '+CONTEXTS[row.context]));
 items.append(ul);if(previewRows.length>24)items.append(node('p','And '+(previewRows.length-24)+' more entries.','pf-hint'));
 $('pf-merge').disabled=!plan.allowed||!plan.added.length||storageMode==='conflict';
 $('pf-import-preview').hidden=false;
 const h=$('pf-import-heading');h.tabIndex=-1;focusScroll(h);
}
$('pf-merge').addEventListener('click',()=>{
 if(!pendingImport)return;
 // Recompute against current records. The import never overwrites a project.
 const plan=planMerge(entries,pendingImport);
 if(!plan.allowed||!plan.added.length){announce('No new projects added.');return;}
 if(!persist(plan.entries))return;
 pendingImport=null;$('pf-import-preview').hidden=true;renderList();saveMessage(plan.added.length+' new project(s) imported; '+(plan.same.length+plan.conflicts.length)+' existing entries skipped.');$('pf-import').focus();
});
$('pf-import-cancel').addEventListener('click',()=>{pendingImport=null;$('pf-import-preview').hidden=true;announce('Import cancelled; no records changed.');$('pf-import').focus();});
function printEntries(rows){
 if(!rows.length){announce('There are no projects in this print selection.');return;}
 const area=$('pf-print-area');area.replaceChildren();
 const intro=node('header','','pf-print-heading');intro.append(node('h1','Professional learning portfolio'),node('p','Self-maintained personal record · Generated '+new Date().toISOString().slice(0,10)),node('p','Simulated and self-reported experience is clearly labeled. This is not an accredited award or independently verified professional credential.'));area.append(intro);
 for(const row of rows){const item=node('article','','pf-print-record');renderEntry(row,item,true);area.append(item);}
 window.print();
}
$('pf-print').addEventListener('click',()=>printEntries(visibleEntries()));
for(const id of ['pf-search','pf-category-filter','pf-context-filter','pf-status-filter','pf-sort'])$(id).addEventListener(id==='pf-search'?'input':'change',renderList);
$('pf-clear').addEventListener('click',()=>{for(const id of ['pf-search','pf-category-filter','pf-context-filter','pf-status-filter'])$(id).value='';$('pf-sort').value='updated';renderList();$('pf-search').focus();});
window.addEventListener('storage',e=>{if(e.key===KEY&&e.newValue!==raw&&storageMode==='persistent'){storageMode='conflict';setStorageWarning();}});
window.addEventListener('beforeunload',e=>{if(dirty||memoryChanges){e.preventDefault();e.returnValue='';}});
load();refreshAppOptions();$('pf-app').hidden=false;renderList();loadCatalog();
