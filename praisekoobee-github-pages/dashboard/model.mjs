/* Read-only normalized view over independently owned application storage.
 * No import of simulation engines, no migrations/writes, no account/network sync.
 */
export const FAVORITES='pk.simCenter.favorites.v1';
export const RECENT='pk.simCenter.recent.v1';
export const VISITS='pk.dashboard.visits.v1';
export const MAX_LOCAL=2_000_000;
export const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export const finite=v=>typeof v==='number'&&Number.isFinite(v);
export const at=v=>finite(v)&&v>0&&v<=8.64e15?v:0;
export const isoAt=v=>typeof v==='string'?at(Date.parse(v)):at(v);
export const pct=v=>finite(v)&&v>=0&&v<=100?v:null;
export const frac=v=>finite(v)&&v>=0&&v<=1?v:null;
export const integer=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const own=(o,k)=>object(o)&&Object.hasOwn(o,k)?o[k]:undefined;
const safeEntries=o=>object(o)?Object.entries(o):[];
const safeList=v=>Array.isArray(v)?v:[];
const date=v=>v?new Date(v).toISOString():'';
const scoreText=v=>v==null?'Not measured':Math.round(v*10)/10+'%';
const ids=list=>new Set(list.map(x=>x.id));
const evidence=(label,detail,url,when=0,kind='record')=>({label,detail,url,at:at(when),kind});
const maxTime=xs=>xs.reduce((n,x)=>Math.max(n,x.at||0),0);

function readStorage(storage,issues) {
  const cache=new Map();
  const issue=(key,status)=>{if(!issues.some(x=>x.key===key))issues.push({key,status})};
  function raw(key,limit=MAX_LOCAL) {
    if(cache.has(key))return cache.get(key);
    try {
      const value=storage.getItem(key);
      if(value===null||value===undefined)return {state:'absent',value:null};
      if(typeof value!=='string'){issue(key,'unrecognized');return {state:'invalid',value:null}}
      if(value.length>limit){issue(key,'large save: not loaded');return {state:'large',value:null}}
      const out={state:'ok',value};cache.set(key,out);return out;
    } catch { issue(key,'storage unavailable');return {state:'unavailable',value:null}; }
  }
  function json(key,check=()=>true,limit=MAX_LOCAL) {
    const r=raw(key,limit);if(r.state!=='ok')return {...r,data:null};
    try{const data=JSON.parse(r.value);if(!check(data))throw Error();return {state:'ok',data};}
    catch{issue(key,'unsupported or malformed save');return {state:'invalid',data:null};}
  }
  const exists=key=>{try{return storage.getItem(key)!==null}catch{return false}};
  return {raw,json,issue,exists};
}
export const leanShape=v=>object(v)&&v.v===1&&object(v.lessons)&&object(v.levels)&&object(v.mastery)&&object(v.activities)&&object(v.practice)&&(v.capstone===null||object(v.capstone))&&Array.isArray(v.scenarios);
export const currentShape=v=>object(v)&&v.v===1&&object(v.lessons);
export const legacyShape=v=>object(v)&&v.v===1&&object(v.lessons)&&object(v.last)&&object(v.hist);
export const practiceShape=v=>object(v)&&v.v===1&&object(v.hist)&&(v.cur===null||object(v.cur))&&Array.isArray(v.past);
const available=(state)=>state==='ok'||state==='absent';

function leanCourse(c,read,model) {
  const r=read.json(c.key,leanShape), v=r.data||{}, known=ids(c.lessons), levels=v.levels||{};
  const done=c.lessons.filter(l=>at(own(v.lessons,l.id)));
  const validLevels=Array.from({length:c.levels},(_,i)=>i+1);
  const passed=validLevels.filter(i=>own(levels,String(i))?.passed===true);
  const cap=object(v.capstone)&&v.capstone.passed===true;
  const row={kind:'Lean Sensei',id:c.id,title:c.title,url:c.url,done:done.length,total:c.lessons.length,available:available(r.state),started:done.length>0||validLevels.some(i=>integer(own(levels,String(i))?.attempts,1))||object(v.capstone),levelPassed:passed.length,levelTotal:c.levels,capstone:cap,progress:Math.round((40*done.length/c.lessons.length+40*passed.length/c.levels+20*Number(cap))*10)/10,latest:0,next:null,practice:c.practice,related:c.related||[]};
  for(const l of done){const e=evidence(l.title,c.title,l.url,v.lessons[l.id],'Completed lesson');model.completed.push(e);model.activity.push(e);row.latest=Math.max(row.latest,e.at)}
  const firstIncomplete=c.lessons.find(l=>!done.includes(l)&&(l.level===1||passed.includes(l.level-1)));
  const firstUnpassed=validLevels.find(i=>!passed.includes(i)&&(i===1||passed.includes(i-1)));
  if(firstIncomplete)row.next={label:'Continue: '+firstIncomplete.title,url:firstIncomplete.url};
  else if(firstUnpassed)row.next={label:'Open level '+firstUnpassed+' assessment',url:c.url+'#/assess/'+firstUnpassed};
  else if(!cap)row.next={label:'Open course capstone',url:c.url+'#/capstone'};
  else row.next={label:'Review course',url:c.url};
  for(const i of validLevels){
    const s=own(levels,String(i));if(!object(s)||!integer(s.attempts,1))continue;
    const history=safeList(s.history).filter(x=>object(x)&&at(x.t)&&pct(x.pct)!==null);
    const recent=history.length?history.at(-1):null;
    const label=c.title+' · Level '+i;
    model.scores.push({label,kind:'Level assessment',latest:pct(s.last),best:pct(s.best),attempts:s.attempts,outcome:s.passed===true?'Passed':'Pass not recorded',url:c.url+'#/assess/'+i,at:recent?recent.t:0});
    row.latest=Math.max(row.latest,recent?.t||0);
    history.forEach(h=>model.activity.push(evidence(label,'Recorded assessment: '+scoreText(h.pct),c.url+'#/assess/'+i,h.t,'Assessment attempt')));
  }
  if(object(v.capstone)&&integer(v.capstone.attempts,1)){
    model.projects.push({label:c.title+' capstone',detail:cap?'Pass recorded':'Attempt recorded; pass not recorded',url:c.url+'#/capstone',completed:cap});
    model.scores.push({label:c.title+' capstone',kind:'Capstone',latest:pct(v.capstone.last),best:pct(v.capstone.best),attempts:v.capstone.attempts,outcome:cap?'Passed':'Pass not recorded',url:c.url+'#/capstone',at:0});
  }
  const activities=safeEntries(v.activities).filter(([,x])=>x===true).length;
  const practice=safeEntries(v.practice).filter(([,x])=>x===true).length;
  const mastered=safeEntries(v.mastery).filter(([id,s])=>known.has(id)&&object(s)&&frac(s.best)!==null);
  if(activities||practice||mastered.length)model.skills.push({label:c.title,detail:activities+' recorded activity checks · '+practice+' practice checks · '+mastered.length+' lesson-level assessment evidence records',url:c.url});
  for(const [id,s] of mastered){
    const l=c.lessons.find(x=>x.id===id);
    model.mastery.push({label:l.title,detail:c.title+' · best recorded item accuracy '+scoreText(s.best*100),url:l.url});
  }
  return row;
}
function sixCourse(b,current,legacy,read,model) {
  const l=current.data||{}, s=legacy.data||{}, currentDone=l.lessons||{}, legacyDone=s.lessons||{};
  const nativeAvailability=available(current.state)&&available(legacy.state);
  let done=0,certDone=0,derived=0,started=false,latest=0,next=null;
  for(const lesson of b.lessons){
    const hasCurrent=Object.hasOwn(currentDone,lesson.id);
    const currentValue=own(currentDone,lesson.id);
    const actual=at(currentValue);
    const prior=own(legacyDone,lesson.id);
    const cert=object(prior)&&prior.status==='complete';
    if(cert)certDone++;
    // R9 native predicate: an explicit current mark (including 0) wins;
    // absent IDs may use legacy reviewed-completion evidence without a write.
    const represented=hasCurrent?Boolean(currentValue):cert;
    const legacyDate=isoAt(prior?.reviewedAt||prior?.updated||'');
    if(represented){
      done++;
      if(!hasCurrent)derived++;
      const completionDate=actual>1000?actual:legacyDate; // 1 is native no-date sentinel
      const e=evidence(lesson.title,b.title+(hasCurrent?'':' · legacy completed work; native migration pending'),lesson.url,completionDate,'Completed lesson');
      model.completed.push(e);model.activity.push(e);latest=Math.max(latest,e.at);
    } else if(!next) next={label:'Continue: '+lesson.title,url:lesson.url};
    if(object(prior)){
      started=true;
      const when=isoAt(prior.updated)||isoAt(prior.started);
      if(when){model.recentLessons.push(evidence(lesson.title,b.title+' · saved lesson workspace',lesson.url,when,'Workspace activity'));model.activity.push(evidence(lesson.title,'Saved lesson work · '+b.title,lesson.url,when,'Workspace activity'));latest=Math.max(latest,when)}
      if(cert&&hasCurrent&&!represented)model.skills.push({label:lesson.title,detail:b.title+' · reviewed lesson work on legacy record; current lesson completion mark is not set.',url:lesson.url});
    }
  }
  const row={kind:'Six Sigma Sensei',id:b.id,title:b.title,url:b.url,done,total:b.lessons.length,available:nativeAvailability,started:started||done>0,latest,next:next||{label:'Review '+b.title,url:b.url},practice:b.practice,project:b.project,progress:Math.round(1000*done/b.lessons.length)/10,derived};
  model.certificates.push({label:b.title,done,total:b.lessons.length,certDone,available:nativeAvailability,eligible:nativeAvailability&&done===b.lessons.length&&b.lessons.length>0,url:'/six-sigma-sensei/#certificates'});
  const p=read.json('pk-ssp-v1:'+b.id,practiceShape);
  const past=safeList(p.data?.past).filter(x=>object(x)&&integer(x.correct,0)&&integer(x.total,1)&&x.correct<=x.total);
  for(const a of past){
    const when=isoAt(a.at), value=100*a.correct/a.total;
    const label=b.title+' · '+(typeof a.label==='string'?a.label.slice(0,100):'Practice attempt');
    model.scores.push({label,kind:'Practice exam',latest:value,best:null,attempts:1,outcome:a.correct+' / '+a.total+' correct',url:b.practice,at:when});
    if(when)model.activity.push(evidence(label,scoreText(value)+' · submitted practice',b.practice,when,'Assessment attempt'));
    latest=Math.max(latest,when);row.latest=Math.max(row.latest,when);row.started=true;
  }
  if(object(p.data?.cur)&&p.data.cur.submitted===false)model.projects.push({label:b.title+' practice attempt',detail:'Attempt in progress; no submitted score inferred.',url:b.practice,completed:false});
  model.projects.push({label:b.title+' course project',detail:'Project brief/rubric available. Native project page does not record a standalone completion.',url:b.project,completed:false});
  if(certDone)model.skills.push({label:b.title,detail:certDone+' reviewed lesson-work records · '+done+' lesson completion marks (distinct evidence)',url:b.url});
  return row;
}

const catalogRef=(catalog,id,fallback)=>catalog.get(id)||{id,title:fallback||id,url:'/simulators/#'+id};
function simulationEvidence(read,model,meta,catalog){
  const record=(id,detail,kind='Saved progress')=>{const c=catalogRef(catalog,id);model.simulations.push({...c,detail,kind})};
  const stat=read.json('sel.progress',Array.isArray);
  const methods=[...new Set(safeList(stat.data).filter(x=>integer(x,0,meta.statisticsMethodCount-1)))];
  if(stat.state==='ok')record('statistical-engineering-lab',methods.length+' / '+meta.statisticsMethodCount+' method knowledge checks passed');
  if(methods.length)model.skills.push({label:'Applied Statistics & Analytics Lab',detail:methods.length+' correct method knowledge checks (not accreditation)',url:catalogRef(catalog,'statistical-engineering-lab').url});
  const notes=read.json('sel.fieldnotes.v1',object);
  if(notes.state==='ok'&&Object.keys(notes.data).length)model.projects.push({label:'Applied Statistics & Analytics field notes',detail:Object.keys(notes.data).length+' saved worksheet/field-note records; not graded by dashboard.',url:catalogRef(catalog,'statistical-engineering-lab').url,completed:false});
  const exams=read.json('sel.assessments.v1',v=>object(v)&&Array.isArray(v.history));
  for(const a of safeList(exams.data?.history)){
    if(!object(a)||pct(a.score)===null)continue;
    const url=catalogRef(catalog,'statistical-engineering-lab').url,label='Applied Statistics & Analytics · '+(['Yellow Belt','Green Belt','Black Belt','Master Black Belt'][a.level]||'Assessment');
    model.scores.push({label,kind:'Lab assessment',latest:a.score,best:null,attempts:1,outcome:a.pass===true?'Passed':'Pass not recorded',url,at:isoAt(a.date)});
    if(isoAt(a.date))model.activity.push(evidence(label,scoreText(a.score),url,isoAt(a.date),'Assessment attempt'));
  }
  const labPassed=safeList(exams.data?.history).filter(a=>object(a)&&a.pass===true&&pct(a.score)!==null).length;
  if(labPassed)model.certificates.push({label:'Applied Statistics & Analytics lab',labPassed,available:true,url:catalogRef(catalog,'statistical-engineering-lab').url});
  let doeSaved=0,doeGraded=0;
  for(const id of ['1A','1B','2A','2B','2C','2D','3A','3B','4A','4B','4C','5A','5B','6F']){
    const r=read.json('doe1.'+id,v=>object(v)&&integer(v.phase,0,8));
    if(r.state!=='ok')continue;
    doeSaved++;
    if(r.data.graded===true&&pct(r.data.points)!==null){
      doeGraded++;
      model.scores.push({label:'DOE mission '+id,kind:'Lab mission',latest:r.data.points,best:null,attempts:1,outcome:'Graded mission',url:catalogRef(catalog,'doe-lab').url,at:0});
      model.projects.push({label:'DOE mission '+id,detail:'Graded record · '+scoreText(r.data.points),url:catalogRef(catalog,'doe-lab').url,completed:true});
    }
  }
  if(doeSaved)record('doe-lab',doeGraded+' graded / '+doeSaved+' saved missions');
  const rca=read.json('northline-rca-v1',object);
  const cases=meta.rcaCaseIds.filter(x=>object(own(rca.data,x)));
  const closed=cases.filter(x=>rca.data[x].closed===true);
  if(cases.length){record('rca-lab',closed.length+' closed training reviews / '+cases.length+' saved investigations');for(const x of cases)model.projects.push({label:'RCA '+x,detail:closed.includes(x)?'Training review marked closed (not real-world approval)':'Investigation saved',url:catalogRef(catalog,'rca-lab').url,completed:closed.includes(x)});}
  const fmea=read.json('northline-reliability-v1',object);
  const fmeaCount=safeEntries(fmea.data).filter(([k,v])=>/^A\d+$/.test(k)&&object(v)&&object(v.meta)&&Array.isArray(v.rows)).length;
  if(fmeaCount){record('reliability-lab',fmeaCount+' FMEA documents saved');model.projects.push({label:'Reliability Engineering FMEA',detail:fmeaCount+' saved documents · approval not inferred.',url:catalogRef(catalog,'reliability-lab').url,completed:false});}
  const five=read.json('pk-5s-v1',v=>object(v)&&object(v.st)),hist=read.json('pk-5s-hist',Array.isArray);
  const valid=safeList(hist.data).filter(x=>object(x)&&at(x.ts)&&pct(x.total)!==null&&typeof x.pass==='boolean');
  if(five.state==='ok'||valid.length)record('5s-workplace',valid.length+' completed attempts'+(five.state==='ok'?' · active run saved':''));
  for(const a of valid){
    model.scores.push({label:'5S Workplace · '+String(a.level??'attempt').slice(0,50),kind:'Game attempt',latest:a.total,best:null,attempts:1,outcome:a.pass?'Passed':'Not passed',url:catalogRef(catalog,'5s-workplace').url,at:a.ts});
    model.activity.push(evidence('5S Workplace',scoreText(a.total),catalogRef(catalog,'5s-workplace').url,a.ts,'Game attempt'));
  }
  const hj=read.json('hj-v1',v=>object(v)&&object(v.done)&&object(v.best)&&Array.isArray(v.saved));
  if(hj.state==='ok'){
    const rounds=safeEntries(hj.data.done).filter(([x,v])=>/^([1-9]|10)$/.test(x)&&v===true);
    record('heijunka-production-leveling',rounds.length+' completed rounds · '+hj.data.saved.length+' saved runs');
    for(const [x,best] of safeEntries(hj.data.best))if(/^([1-9]|10)$/.test(x)&&pct(best)!==null)model.scores.push({label:'Heijunka round '+x,kind:'Game round',latest:null,best,attempts:null,outcome:own(hj.data.done,x)===true?'Completed':'Completion not recorded',url:catalogRef(catalog,'heijunka-production-leveling').url,at:0});
  }
  const poka=read.json('pcx-progress-v1',v=>object(v)&&typeof v.done==='boolean'&&pct(v.best)!==null);
  if(poka.state==='ok'){record('poka-yoke',poka.data.done?'Completion recorded · best '+scoreText(poka.data.best):'Progress saved');if(poka.data.done)model.scores.push({label:'Poka-Yoke',kind:'Game score',latest:null,best:poka.data.best,attempts:null,outcome:'Completed',url:catalogRef(catalog,'poka-yoke').url,at:0});}
  const takt=read.json('hk-progress-v1',v=>object(v)&&object(v.done));
  if(takt.state==='ok')record('takt-time-challenge',safeEntries(takt.data.done).filter(([id,v])=>/^\d+$/.test(id)&&v===true).length+' recorded levels; game unchanged');
  // Application IDs from existing catalog only; no arbitrary URLs from browser storage.
  const fav=read.json(FAVORITES,Array.isArray),recent=read.json(RECENT,Array.isArray);
  model.favorites=[...new Set(safeList(fav.data).filter(id=>typeof id==='string'&&catalog.has(id)))].map(id=>catalog.get(id));
  const recentMap=new Map();
  for(const v of safeList(recent.data))if(object(v)&&catalog.has(v.id)&&at(v.at)){const prev=recentMap.get(v.id);if(!prev||prev.at<v.at)recentMap.set(v.id,{...catalog.get(v.id),at:v.at});}
  model.recentSim=[...recentMap.values()].sort((a,b)=>b.at-a.at);
  model.recentSim.forEach(x=>model.activity.push(evidence(x.title,'Launch clicked in Simulation Center',x.url,x.at,'Simulation launch')));
}

function campaigns(read,model) {
  const marker=read.raw('rw.campaign.idb.2',100);
  if(marker.value==='1')model.campaigns.push({label:'ReliabilityWorks active campaign',detail:'IndexedDB-backed active save indicated. Open ReliabilityWorks for full history; large state not loaded.',url:'/reliabilityworks/'});
  else {
    const r=read.json('rw.campaign.1',v=>object(v)&&v.v===1&&integer(v.h)&&Array.isArray(v.done),600_000);
    if(r.state==='ok'){
      const nums=[...new Set(safeList(r.data.done).filter(x=>integer(x,0,69)))];
      const master=nums.filter(i=>{const a=own(r.data.academy,String(i));return a?.conceptPassed===true&&typeof a.evidence?.notes==='string'&&!!a.evidence.notes&&a.evidence?.competency?.passed===true});
      const h=r.data.h;
      model.campaigns.push({label:'ReliabilityWorks active campaign',detail:'Hour '+h.toLocaleString()+' · active local save',url:'/reliabilityworks/'});
      model.simulations.push({id:'reliabilityworks',title:'ReliabilityWorks',url:'/reliabilityworks/',detail:nums.length+' / 70 numerical modules passed · '+master.length+' mastered with recorded evidence',kind:'Active campaign Academy'});
      if(nums.length||master.length)model.skills.push({label:'ReliabilityWorks Academy',detail:nums.length+' numerical checks passed · '+master.length+' modules meet native mastery predicate',url:'/reliabilityworks/'});
    }else if(r.state==='large')model.campaigns.push({label:'ReliabilityWorks active campaign',detail:'Local save present but too large for dashboard summary. Open simulator.',url:'/reliabilityworks/'});
  }
  const plant=read.json('erw.campaign.v1',v=>object(v)&&integer(v.index)&&integer(v.revision),650_000);
  if(plant.state==='ok')model.campaigns.push({label:'Plant Manager Simulator',detail:'Saved shift index '+plant.data.index+' · revision '+plant.data.revision+(plant.data.format==='erw-idb-v1'?' · archived pointer (no register loaded)':''),url:'/lean-games/plant-manager/'});
  else if(plant.state==='large')model.campaigns.push({label:'Plant Manager Simulator',detail:'Large local save present; dashboard did not load it.',url:'/lean-games/plant-manager/'});
  if(['erw.manager.v2','erw.fiscal.v1.0','erw.fiscal.v1.1'].some(read.exists))model.campaigns.push({label:'Plant Manager legacy save references',detail:'One or more existing legacy records retained; only native simulator resolves them.',url:'/lean-games/plant-manager/'});
}

export function validResourceUrl(url){
  if(typeof url!=='string'||!url.startsWith('/')||url.startsWith('//')||url.includes('\\')||/[\u0000-\u001f]/.test(url))return false;
  try{const base=new URL('https://praisekoobee.com');const u=new URL(url,base);return u.origin===base.origin&&!u.username&&!u.password;}catch{return false}
}
export function createRegistry(meta,catalogData){
  const catalog=new Map((Array.isArray(catalogData?.entries)?catalogData.entries:[]).filter(x=>object(x)&&typeof x.id==='string'&&typeof x.title==='string'&&validResourceUrl(x.url)).map(x=>[x.id,{id:x.id,title:x.title,url:x.url,type:x.type}]));
  const all=new Map();
  for(const c of [...meta.lean,...meta.sixSigma])for(const l of c.lessons)if(validResourceUrl(l.url))all.set(l.url,{label:l.title,url:l.url,kind:'Lesson launch'});
  for(const c of catalog.values()) all.set(c.url,{label:c.title,url:c.url,kind:'Simulation launch'});
  return {catalog,resourceByUrl:all};
}
export function buildDashboard(storage,meta,catalogData) {
  const model={courses:[],completed:[],recentLessons:[],activity:[],scores:[],projects:[],skills:[],mastery:[],simulations:[],favorites:[],recentSim:[],campaigns:[],issues:[],launches:[]};
  const read=readStorage(storage,model.issues);
  const {catalog,resourceByUrl}=createRegistry(meta,catalogData);
  model.courses=meta.lean.map(c=>leanCourse(c,read,model));
  const current=read.json('pk-ssl-v1',currentShape),legacy=read.json('pk-ssz-v1',legacyShape);
  model.certificates=[];
  model.courses.push(...meta.sixSigma.map(b=>sixCourse(b,current,legacy,read,model)));
  simulationEvidence(read,model,meta,catalog);campaigns(read,model);
  const visits=read.json(VISITS,Array.isArray),seen=new Set();
  for(const v of safeList(visits.data).filter(v=>object(v)&&resourceByUrl.has(v.url)&&at(v.at)).sort((a,b)=>b.at-a.at)){
    if(seen.has(v.url))continue;seen.add(v.url);const entry=resourceByUrl.get(v.url);
    const e=evidence(entry.label,'Launch clicked in this dashboard',entry.url,v.at,entry.kind);
    model.launches.push(e);model.activity.push(e);
    if(entry.kind==='Lesson launch')model.recentLessons.push(e);
    if(entry.kind==='Simulation launch'&&!model.recentSim.some(r=>r.url===entry.url&&r.at>=v.at)){
      model.recentSim=model.recentSim.filter(r=>r.url!==entry.url);
      model.recentSim.push({title:entry.label,url:entry.url,at:v.at,id:entry.url});
    }
  }
  model.recentLessons.push(...model.completed.filter(e=>e.at));
  const sortTime=(a,b)=>(b.at||0)-(a.at||0);
  for(const k of ['completed','activity','scores','recentLessons','recentSim'])model[k].sort(sortTime);
  const lessonSeen=new Set();model.recentLessons=model.recentLessons.filter(e=>{if(lessonSeen.has(e.url))return false;lessonSeen.add(e.url);return true});
  model.summary={
    lessonCount:model.courses.reduce((n,c)=>n+c.done,0),
    lessonTotal:model.courses.reduce((n,c)=>n+c.total,0),
    started:model.courses.filter(c=>c.started).length,
    courses:model.courses.length,
    assessments:model.scores.reduce((n,s)=>n+(integer(s.attempts,1)?s.attempts:0),0),
    competencyRows:model.skills.length,
    projectCount:model.projects.filter(p=>p.completed).length,
    knownProgress:model.courses.every(c=>c.available),
    evidenceObserved:model.completed.length>0||model.scores.length>0||model.simulations.length>0||model.courses.some(c=>c.started)
  };
  return model;
}

// Only this new dashboard-owned history writes from actual link launches.
export function recordVisit(storage,url,meta,catalogData,when=Date.now()){
  if(!at(when)||!createRegistry(meta,catalogData).resourceByUrl.has(url))return false;
  try{
    const raw=storage.getItem(VISITS),old=raw===null?[]:JSON.parse(raw);
    if(!Array.isArray(old))return false; // preserve malformed entry, don't silently reset it
    const next=[{url,at:when},...old.filter(x=>object(x)&&validResourceUrl(x.url)&&x.url!==url&&at(x.at))].slice(0,60);
    storage.setItem(VISITS,JSON.stringify(next));return true;
  }catch{return false}
}

export function dataSummary(model){
  // Only normalized evidence. No raw workspaces, names, answers, cookie, credential or campaign objects.
  return {format:'pk.learning.summary.v1',exported:new Date().toISOString(),browserLocal:true,summary:model.summary,courses:model.courses.map(({kind,id,title,done,total,progress,levelPassed,levelTotal,capstone,available})=>({kind,id,title,done,total,progress,levelPassed,levelTotal,capstone,available})),completed:model.completed,activity:model.activity,scores:model.scores,projects:model.projects,competency:model.skills,certificates:model.certificates,campaignReferences:model.campaigns,favorites:model.favorites,recentSim:model.recentSim};
}
