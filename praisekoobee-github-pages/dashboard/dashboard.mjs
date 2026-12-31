import {buildDashboard,validResourceUrl,recordVisit,dataSummary,pct,at,integer,createRegistry} from './model.mjs';
import {prepareBackup,inspectBackup,restoreBackup,registry,LIMIT} from './backup.mjs';
import {campaignCounts} from './archives.mjs';
const $=id=>document.getElementById(id);
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=String(text);return e};
function append(parent,...children){for(const c of children.flat())if(c!==null&&c!==undefined)parent.append(typeof c==='string'?document.createTextNode(c):c);return parent}
const formatDate=v=>at(v)?new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'}).format(new Date(v)):'';
const formatScore=v=>pct(v)===null?'Not recorded':Math.round(v*10)/10+'%';
const empty=t=>node('p','dash-empty',t);
let meta,catalog,model,resources,restoreText=null,generation=0;
const storage={getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v),removeItem:k=>window.localStorage.removeItem(k)};
function link(url,label,cls='dash-link'){
  if(!validResourceUrl(url))return node('span','row-title',label);
  const e=node('a',cls,label);e.href=url;
  if(resources?.has(url))e.dataset.launch=url;
  return e;
}
function button(label,handler,cls='btn btn-ghost'){
  const e=node('button',cls,label);e.type='button';e.addEventListener('click',handler);return e;
}
function limited(id,rows,render,emptyText,first=8,more=24){
  const el=$(id);el.replaceChildren();
  if(!rows.length){el.append(empty(emptyText));return}
  let n=Math.min(first,rows.length);const ul=node('ul','dash-list'),controls=node('div','dash-controls'),count=node('span','dash-caption');
  let show;
  function draw(){
    ul.replaceChildren(...rows.slice(0,n).map(x=>render(x)));
    count.textContent='Showing '+n+' of '+rows.length;
    if(show){show.hidden=n>=rows.length;}
  }
  show=button('Show more',()=>{n=Math.min(n+more,rows.length);draw()});
  const all=button('Show all',()=>{n=rows.length;draw();all.hidden=true});
  if(n===rows.length){show.hidden=true;all.hidden=true;}
  append(controls,count,rows.length>first?show:null,rows.length>first?all:null);
  append(el,ul,controls);draw();
}
function evidenceRow(item){
  const li=node('li'),title=item.url?link(item.url,item.label||item.title,'row-title'):node('span','row-title',item.label||item.title);
  append(li,title,node('span','row-detail',item.detail||item.kind||''),at(item.at)?node('time','row-time',formatDate(item.at)):null);
  if(at(item.at))li.querySelector('time').dateTime=new Date(item.at).toISOString();
  return li;
}
function tile(label,value,caption){return append(node('article','dash-tile'),node('span','dash-label',label),node('strong',null,value),node('p',null,caption))}
// Separate the full native next-lesson title from its short call-to-action.
function nextLessonTitle(label){
  return typeof label==='string'&&label.startsWith('Continue: ')?label.slice('Continue: '.length):'';
}
function lessonPreview(label){
  const title=nextLessonTitle(label);
  return title?append(node('p','dash-next-lesson'),node('span','dash-next-label','Next lesson'),node('span','dash-next-title',title)):null;
}
function compactAction(url,label,cls){
  const title=nextLessonTitle(label),action=link(url,title?'Continue lesson':label,cls+' dash-compact-action');
  if(title)action.setAttribute('aria-label','Continue lesson: '+title);
  return action;
}
function courseCard(c){
  const e=node('article','dash-course');
  append(e,node('span','dash-label',c.kind),node('h3',null,c.title));
  if(!c.available)append(e,empty('Some saved evidence is unreadable or unsupported. Open the original course to review it.'));
  else{
    const score=c.done+' / '+c.total+' lessons';
    append(e,node('p','dash-metric',score));
    const bar=node('progress','dash-progress');bar.max=100;bar.value=c.progress;bar.setAttribute('aria-label',c.title+' recorded progress');append(e,bar,node('p','dash-caption',c.kind==='Lean Sensei'?c.progress+'% course progress · '+c.levelPassed+'/'+c.levelTotal+' level passes · '+(c.capstone?'capstone passed':'capstone not marked passed'):c.progress+'% lesson completion'+(c.derived?' · '+c.derived+' legacy completion records pending native migration':'')));
  }
  const actions=node('div','dash-card-actions');
  if(c.available)append(e,lessonPreview(c.next.label));
  append(actions,compactAction(c.available?c.next.url:c.url,c.available?c.next.label:'Open native course','btn btn-solid'),link(c.url,'Course overview'),c.practice?link(c.practice,'Practice'):null);
  append(e,actions);return e;
}
function courseFilter(){
  const type=$('coursefilter').value;
  const rows=model.courses.filter(c=>type==='all'||(type==='started'&&c.started)||(type==='lean'&&c.kind==='Lean Sensei')||(type==='six'&&c.kind==='Six Sigma Sensei'));
  $('course-list').replaceChildren(...(rows.length?rows.map(courseCard):[empty('No started course records on this browser. Browse all courses to begin.')]));
}
function renderCompleted(){
  const q=$('lesson-query').value.trim().toLocaleLowerCase();
  const list=model.completed.filter(x=>(x.label+' '+x.detail).toLocaleLowerCase().includes(q));
  limited('completed-lesson-list',list,evidenceRow,'No matching completed lesson records.',6,24);
}
function cardRecommendation(label,detail,url,cta){
  return append(node('article','dash-panel dash-recommendation-card'),node('span','dash-label','Suggested next step'),node('h3',null,label),node('p',null,detail),lessonPreview(cta),compactAction(url,cta,'btn btn-ghost'));
}
function recommendations(){
  const out=[],started=model.courses.filter(c=>c.started).sort((a,b)=>b.latest-a.latest);
  const add=(label,detail,url,cta='Open resource')=>{if(validResourceUrl(url)&&!out.some(e=>e.url===url))out.push({label,detail,url,cta})};
  for(const c of started){
    const source=[...meta.lean,...meta.sixSigma].find(x=>x.id===c.id&&x.url===c.url);
    const l=source?.lessons.find(x=>x.url===c.next?.url);
    if(c.practice)add(c.title+' practical exercise',c.kind==='Six Sigma Sensei'?'Open native practice; submitted scores will appear once recorded.':'Explore the existing course simulator.',c.practice,'Open practice');
    const related=[...(l?.related||[]),...(source?.related||[])];
    for(const url of related){const item=catalog.entries.find(e=>e.url===url);if(item)add(item.title,'Suggested practical resource connected with '+c.title+'.',item.url,'Launch simulator')}
    if(out.length>=3)break;
  }
  if(!out.length){add('Lean Factory Floor','Start with production flow and improvement decisions.','/lean-games/lean-factory-floor/','Play');add('Applied Statistics & Analytics Lab','Practise with industrial statistical methods.','/lean-games/statistical-engineering-lab/','Launch lab');add('Learning pathways','Choose a route appropriate to your role.','/learning-hub/#pathways','Explore pathways')}
  $('recommendations').replaceChildren(...out.slice(0,3).map(x=>cardRecommendation(x.label,x.detail,x.url,x.cta)));
}
async function refresh(){
  const run=++generation;model=buildDashboard(storage,meta,catalog);
  const summary=model.summary;
  $('summary').replaceChildren(
    tile('Recorded lessons',summary.knownProgress?summary.lessonCount+' / '+summary.lessonTotal:'Partial',summary.knownProgress?'Across the 12 Lean courses and four belts.':'Some course stores are inaccessible; count is not complete.'),
    tile('Courses started',summary.started+' / '+summary.courses,'Native lesson or scored activity evidence observed.'),
    tile('Recorded scored attempts',summary.assessments,'Only scores with a supported submitted attempt count.'),
    tile('Completed project records',summary.projectCount,'Passed capstones, graded missions and closed training reviews.')
  );
  let started=model.courses.filter(c=>c.started&&c.available).sort((a,b)=>b.latest-a.latest);
  let selected=started.filter(c=>c.progress<100).slice(0,3);
  if(selected.length===0)selected=started.slice(0,3);
  if(selected.length===0)$('continue-list').replaceChildren(
    cardRecommendation('Learn Lean fundamentals','Start with the course-based learning pathway, or browse all Lean Sensei courses.','/lean-sensei/','Browse Lean courses'),
    cardRecommendation('Choose a Six Sigma belt','Explore the four existing belt courses and their practical learning requirements.','/six-sigma-sensei/','Browse Six Sigma'),
    cardRecommendation('Practice on a model factory floor','Try an existing simulator. Course credit is not inferred from a launch.','/simulators/','Explore simulators'));
  else $('continue-list').replaceChildren(...selected.map(c=>cardRecommendation(c.title,c.done+' of '+c.total+' lessons recorded · '+c.progress+'% progress',c.next.url,c.next.label)));
  courseFilter();
  renderCompleted();
  limited('lesson-recent',model.recentLessons,evidenceRow,'No recent lesson evidence recorded. Open a course or launch a lesson from here.',6,18);
  const scores=model.scores.map(x=>({...x,detail:x.kind+' · latest '+formatScore(x.latest)+(x.best===null||x.best===undefined?'':' · best '+formatScore(x.best))+(x.attempts===null?'':' · '+x.attempts+' recorded attempt'+(x.attempts===1?'':'s'))+' · '+x.outcome}));
  limited('scores',scores,evidenceRow,'No compatible submitted score records. Start an assessment in its original course.',10,30);
  limited('skills',model.skills,evidenceRow,'No recorded competency indicators yet.',6,24);
  limited('mastery',model.mastery,evidenceRow,'No lesson-level native mastery records yet.',6,24);
  limited('project-done',model.projects.filter(x=>x.completed),evidenceRow,'No supported completed project records on this browser.',5,20);
  limited('project-open',model.projects.filter(x=>!x.completed),evidenceRow,'No saved project workspaces.',5,20);
  $('certificate-list').replaceChildren(...model.certificates.map(c=>{
    const e=node('article','dash-course');
    if(c.labPassed){append(e,node('span','dash-label','Native lab certificates'),node('h3',null,c.label),node('p',null,c.labPassed+' passed assessment records in this browser. Named eligibility must be reviewed inside the lab.'),link(c.url,'Open the lab certificate record','btn btn-ghost'));return e;}
    const eligible=c.available&&c.eligible;
    append(e,node('span','status-pill'+(eligible?' good':''),!c.available?'Evidence unavailable':eligible?'Eligible in native screen':'Not yet eligible'),node('h3',null,c.label),
      node('p',null,c.done+' / '+c.total+' lesson marks · '+c.certDone+' / '+c.total+' reviewed-work records'),
      c.available&&c.done!==c.certDone?node('p','dash-caption','Eligibility follows native lesson completion. Reviewed-work evidence is a separate record; dashboard does not change either.'):null,
      link(c.url,'Open certificate screen','btn btn-ghost'));return e;
  }));
  recommendations();
  limited('sim-progress',model.simulations.map(x=>({...x,label:x.title})),evidenceRow,'No supported saved game/lab progress on this browser.',6,24);
  limited('sim-recent',model.recentSim.map(x=>({...x,label:x.title,detail:'Recorded simulator launch'})),evidenceRow,'Launch a simulation from the Simulation Center or dashboard to see it here.',6,24);
  limited('favorites',model.favorites.map(x=>({...x,label:x.title,detail:x.type||'Saved favorite'})),evidenceRow,'No simulation favorites saved. Add favorites from the Simulation Center.',6,24);
  limited('campaign-list',model.campaigns,evidenceRow,'No current compatible campaign references detected. Use native campaign tools for local saves.',6,24);
  limited('activity-history',model.activity.filter(x=>x.at),evidenceRow,'No dated evidence or supported launch activity recorded yet.',10,30);
  $('compatibility').replaceChildren(...(model.issues.length?[node('p',null,'These stored values were not changed. Some records could not be fully summarized:'),...model.issues.map(x=>node('p','dash-caption',x.key+' · '+x.status))]:[node('p',null,'No inaccessible or unsupported records were reported during this read.')]));
  renderBackupChoices();
  $('dash-loading').hidden=true;$('dash-content').hidden=false;
  $('archive-note').textContent='Checking local archive counts without retrieving records…';
  try{
    const counts=await campaignCounts(window.indexedDB);if(run!==generation)return;
    const parts=[];
    if(counts.vault.count!==null)parts.push(counts.vault.count+' ReliabilityWorks archived campaign record'+(counts.vault.count===1?'':'s')+' counted');
    else parts.push('ReliabilityWorks archive count unavailable in this browser; use Campaigns');
    if(counts.active.count!==null)parts.push(counts.active.count+' IndexedDB active storage slot'+(counts.active.count===1?'':'s')+' counted (not a campaign total)');
    else parts.push('IDB active slot count unavailable');
    $('archive-note').textContent=parts.join(' · ')+'. Counts only; no state or classroom data retrieved.';
  }catch{if(run===generation)$('archive-note').textContent='Local archive count unavailable. Open the native simulator to review saves.'}
}
function download(data,file) {
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=node('a');a.href=url;a.download=file;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function renderBackupChoices(){
  const field=$('backup-choices'),legend=field.querySelector('legend');
  field.replaceChildren(legend);
  let candidates;try{candidates=prepareBackup(storage,meta,catalog)}catch(e){$('backup-note').textContent=e.message;$('backup-download').disabled=true;return}
  const allowed=registry(meta,catalog);
  for(const r of candidates.envelope.records){
    const l=node('label','dash-check'),box=node('input');box.type='checkbox';box.checked=true;box.value=r.key;append(l,box,node('span',null,allowed.get(r.key).label));field.append(l);
  }
  const skipped=candidates.skipped;
  $('backup-note').textContent=candidates.envelope.records.length+' compatible saved records. '+(skipped.length?skipped.length+' excluded (unsupported, unfinished, unsafe or too large; native application data unchanged).':'No compatible records excluded.');
  $('backup-download').disabled=candidates.envelope.records.length===0;
  if(!candidates.envelope.records.length)field.append(empty('No compact compatible progress saved to back up yet.'));
  if(skipped.length){const details=append(node('details'),node('summary',null,'Why records were excluded'),...skipped.map(x=>node('p','dash-caption',x.key+' · '+x.reason)));field.append(details)}
}
function previewRestore(){
  const preview=$('restore-preview');preview.replaceChildren();
  if(!restoreText){$('restore-confirm').disabled=true;return}
  try{
    const v=inspectBackup(restoreText,storage,meta,catalog);
    append(preview,node('p',null,'Backup dated '+formatDate(Date.parse(v.created))+' · '+v.restoreCount+' missing records can be restored · '+v.skipCount+' existing skipped.'),node('ul','dash-list'));
    const list=preview.querySelector('ul');for(const x of v.plan)append(list,append(node('li'),node('span','row-title',x.label),node('span','row-detail',x.action+' · '+Math.ceil(x.bytes/1024)+' KB')));
    $('restore-confirm').disabled=v.restoreCount===0;
    $('restore-note').textContent=v.restoreCount?'Ready. Existing records remain untouched.':'Nothing to restore. Existing records were not changed.';
  }catch(e){$('restore-note').textContent=e.message+' Nothing was restored.';$('restore-confirm').disabled=true;restoreText=null;}
}
async function boot(){
  try{
    const [m,c]=await Promise.all([fetch('/dashboard/curriculum.json?v=1'),fetch('/simulators/catalog.json?v=games35r')]);
    if(!m.ok||!c.ok)throw Error('Could not load verified curriculum or catalog.');
    meta=await m.json();catalog=await c.json();
    if(meta.schemaVersion!==1||!Array.isArray(meta.lean)||!Array.isArray(meta.sixSigma)||!Array.isArray(catalog.entries))throw Error('Unexpected metadata format.');
    resources=createRegistry(meta,catalog).resourceByUrl;
    $('coursefilter').addEventListener('change',courseFilter);
    $('lesson-query').addEventListener('input',renderCompleted);
    $('refresh').addEventListener('click',refresh);
    document.addEventListener('click',ev=>{const a=ev.target.closest('a[data-launch]');if(a)recordVisit(storage,a.dataset.launch,meta,catalog);});
    $('export-summary').addEventListener('click',()=>download(dataSummary(model),'PraiseKoobee-learning-evidence.json'));
    $('backup-download').addEventListener('click',()=>{
      try{
        const keys=[...$('backup-choices').querySelectorAll('input:checked')].map(x=>x.value);
        if(!keys.length){$('backup-note').textContent='Select at least one saved record.';return}
        const result=prepareBackup(storage,meta,catalog,keys);
        if(!result.envelope.records.length){$('backup-note').textContent='No selected records remain compatible. Nothing downloaded.';return;}
        download(result.envelope,'PraiseKoobee-learning-progress-backup.json');
        $('backup-note').textContent=result.envelope.records.length+' exact record(s) included. Keep backup private. '+result.skipped.length+' selected record(s) excluded.';
      }catch(e){$('backup-note').textContent=e.message;}
    });
    $('restore-file').addEventListener('change',async()=>{
      restoreText=null;$('restore-confirm').disabled=true;$('restore-preview').replaceChildren();$('restore-note').textContent='';
      const file=$('restore-file').files[0];if(!file)return;
      if(file.size>LIMIT){$('restore-note').textContent='Backup exceeds 2 MB. No data read or restored.';return}
      try{restoreText=await file.text();previewRestore();}catch{$('restore-note').textContent='Could not read backup. No records restored.';}
    });
    $('restore-confirm').addEventListener('click',()=>{
      if(!restoreText)return;
      $('restore-confirm').disabled=true;
      try{
        const outcome=restoreBackup(restoreText,storage,meta,catalog);
        if(outcome.ok){$('restore-note').textContent=outcome.restored.length+' missing records restored · '+outcome.skipped.length+' existing skipped. Open each native application to continue.';restoreText=null;$('restore-preview').replaceChildren();$('restore-file').value='';refresh();}
        else{$('restore-note').textContent=outcome.error;previewRestore();$('restore-note').textContent=outcome.error;}
      }catch(e){$('restore-note').textContent=e.message+'. Nothing restored.'}
    });
    // Refresh upon returning from a course in this tab or if another tab changes records.
    window.addEventListener('pageshow',ev=>{if(ev.persisted)refresh()});
    window.addEventListener('storage',ev=>{if(ev.key!==VISITS&&ev.key!=='pk-theme')refresh()});
    await refresh();
  }catch(e){$('dash-loading').replaceChildren(node('p',null,'Dashboard unavailable: '+e.message),link('/learning-hub/','Open Learning Hub','btn btn-ghost'));}
}
boot();
