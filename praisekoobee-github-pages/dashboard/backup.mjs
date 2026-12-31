import {FAVORITES,RECENT,VISITS,object,integer,at,pct,frac,leanShape,currentShape,legacyShape,practiceShape,createRegistry,finite} from './model.mjs';
export const LIMIT=2_000_000, ENTRY_LIMIT=600_000, FORMAT='pk.learning.backup.v1';
const encoder=new TextEncoder(), bytes=s=>encoder.encode(s).length;
const exact=(v,keys)=>object(v)&&Object.keys(v).every(k=>keys.includes(k));
const everyMap=(v,predicate)=>object(v)&&Object.entries(v).every(([k,x])=>predicate(k,x));
const idMap=(v,ids,predicate)=>everyMap(v,(k,x)=>ids.has(k)&&predicate(x));
const dateString=v=>typeof v==='string'&&at(Date.parse(v))>0;
const count=v=>integer(v,0,10_000_000);
const safeID=v=>typeof v==='string'&&v.length>0&&v.length<=180;
const timestamp=v=>v===0||at(v)>0;
// Native UI stores plain JSON. Reject dangerous keys and potential markup from
// externally imported files, while retaining exact valid strings on restoration.
function safeTree(root){
  let nodes=0;
  function visit(v,depth){
    if(++nodes>80_000||depth>24)return false;
    if(v===null||typeof v==='boolean')return true;
    if(typeof v==='number')return Number.isFinite(v);
    if(typeof v==='string')return v.length<=50_000&&!/<\s*[a-z!\/?]/i.test(v)&&!/[\u0000\u000b\u000c]/.test(v)&&!/(?:javascript\s*:|data\s*:\s*text\/html)/i.test(v);
    if(Array.isArray(v))return v.length<=15_000&&v.every(x=>visit(x,depth+1));
    if(!object(v)||Object.keys(v).length>15_000)return false;
    return Object.keys(v).every(k=>k.length<=180&&!['__proto__','prototype','constructor'].includes(k)&&!/[<>\u0000-\u001f]/.test(k)&&visit(v[k],depth+1));
  }
  return visit(root,0);
}
function leanValidator(c){
  const lessons=new Set(c.lessons.map(l=>l.id)), levels=new Set(Array.from({length:c.levels},(_,i)=>String(i+1)));
  return v=>leanShape(v)&&exact(v,['v','lessons','levels','mastery','activities','practice','capstone','scenarios','created'])&&at(v.created)>0&&idMap(v.lessons,lessons,x=>at(x)>0)
      &&idMap(v.levels,levels,r=>exact(r,['best','attempts','passed','last','history','weak'])&&count(r.attempts)&&pct(r.best)!==null&&pct(r.last)!==null&&typeof r.passed==='boolean'&&Array.isArray(r.history)&&r.history.length<=20&&r.history.every(h=>exact(h,['t','pct'])&&at(h.t)>0&&pct(h.pct)!==null)&&Array.isArray(r.weak))
      &&everyMap(v.mastery,(id,r)=>lessons.has(id)&&exact(r,['best','last'])&&frac(r.best)!==null&&frac(r.last)!==null)
      &&everyMap(v.activities,(k,x)=>safeID(k)&&typeof x==='boolean')&&everyMap(v.practice,(k,x)=>safeID(k)&&typeof x==='boolean')
      &&(v.capstone===null||(exact(v.capstone,['best','attempts','passed','last','parts'])&&pct(v.capstone.best)!==null&&pct(v.capstone.last)!==null&&count(v.capstone.attempts)&&typeof v.capstone.passed==='boolean'))
      &&v.scenarios.length<=30;
}
const validAttempt=a=>object(a)&&dateString(a.at)&&typeof a.label==='string'&&typeof a.mode==='string'&&integer(a.correct)&&integer(a.total,1,100_000)&&a.correct<=a.total&&object(a.byDomain)&&typeof a.full==='boolean';
function practiceBackup(v){return practiceShape(v)&&exact(v,['v','hist','cur','past'])&&exact(v.hist,['forms','seq','lastSeen'])&&Array.isArray(v.hist.forms)&&count(v.hist.seq)&&object(v.hist.lastSeen)&&v.past.length<=500&&v.past.every(validAttempt)&&(v.cur===null||(v.cur.submitted===true&&object(v.cur.result)&&integer(v.cur.result.correct)&&integer(v.cur.result.total,1)&&v.cur.result.correct<=v.cur.result.total));}
export function registry(meta,catalogData){
  const {catalog,resourceByUrl}=createRegistry(meta,catalogData),ss=new Set(meta.sixSigma.flatMap(b=>b.lessons.map(l=>l.id)));
  const r=new Map(meta.lean.map(c=>[c.key,{label:c.title+' progress',validate:leanValidator(c)}]));
  const add=(k,label,validate)=>r.set(k,{label,validate});
  add('pk-ssl-v1','Six Sigma lesson completion',v=>currentShape(v)&&exact(v,['v','lessons','migrated'])&&(v.migrated===undefined||typeof v.migrated==='boolean')&&idMap(v.lessons,ss,timestamp));
  add('pk-ssz-v1','Six Sigma reviewed lesson work (may include typed work)',v=>legacyShape(v)&&exact(v,['v','lessons','last','hist'])&&idMap(v.lessons,ss,x=>object(x)&&typeof x.status==='string'&&['in_progress','submitted','complete'].includes(x.status)));
  for(const b of meta.sixSigma)add('pk-ssp-v1:'+b.id,b.title+' submitted practice history',practiceBackup);
  add('sel.progress','Applied Statistics method checks',v=>Array.isArray(v)&&v.length<=meta.statisticsMethodCount&&new Set(v).size===v.length&&v.every(x=>integer(x,0,meta.statisticsMethodCount-1)));
  add('pcx-progress-v1','Poka-Yoke completion',v=>exact(v,['best','done'])&&pct(v.best)!==null&&typeof v.done==='boolean');
  add('hj-v1','Heijunka scores and compact saved runs',v=>exact(v,['diff','done','best','saved'])&&typeof v.diff==='string'&&everyMap(v.done,(k,x)=>integer(+k,1,10)&&String(+k)===k&&typeof x==='boolean')&&everyMap(v.best,(k,x)=>integer(+k,1,10)&&String(+k)===k&&pct(x)!==null)&&Array.isArray(v.saved)&&v.saved.length<=500&&v.saved.every(x=>object(x)&&integer(x.round,1,10)));
  add('pk-5s-hist','5S completed attempt history',v=>Array.isArray(v)&&v.length<=500&&v.every(x=>object(x)&&at(x.ts)>0&&typeof x.level==='string'&&pct(x.total)!==null&&typeof x.pass==='boolean'&&Array.isArray(x.stages)));
  add(FAVORITES,'Simulation Center favorites',v=>Array.isArray(v)&&v.length<=catalog.size&&new Set(v).size===v.length&&v.every(x=>typeof x==='string'&&catalog.has(x)));
  add(RECENT,'Simulation Center recent launches',v=>Array.isArray(v)&&v.length<=35&&new Set(v.map(x=>x?.id)).size===v.length&&v.every(x=>exact(x,['id','at'])&&catalog.has(x.id)&&at(x.at)>0));
  add(VISITS,'Dashboard launch history',v=>Array.isArray(v)&&v.length<=60&&new Set(v.map(x=>x?.url)).size===v.length&&v.every(x=>exact(x,['url','at'])&&resourceByUrl.has(x.url)&&at(x.at)>0));
  return r;
}
function checkRaw(raw,rule){
  if(typeof raw!=='string'||bytes(raw)>ENTRY_LIMIT)throw Error('Record too large or not text.');
  let data;try{data=JSON.parse(raw)}catch{throw Error('Malformed record JSON.')}
  if(!safeTree(data)||!rule.validate(data))throw Error('Unsupported, unsafe or unfinished native record.');
  return true;
}
export function prepareBackup(storage,meta,catalogData,keys){
  const allowed=registry(meta,catalogData);
  const chosen=keys===undefined?[...allowed.keys()]:Array.isArray(keys)?keys:[];
  const records=[],skipped=[];let size=0;
  for(const key of [...new Set(chosen)]){
    const rule=allowed.get(key);if(!rule){skipped.push({key,reason:'Not allowlisted'});continue;}
    try{
      const raw=storage.getItem(key);if(raw===null)continue;
      checkRaw(raw,rule);
      const total=bytes(JSON.stringify({key,raw}));
      if(size+total>LIMIT-500){skipped.push({key,reason:'Total backup size limit'});continue;}
      records.push({key,raw});size+=total;
    }catch(e){skipped.push({key,reason:e.message||'Unavailable'});}
  }
  const envelope={format:FORMAT,version:1,exported:new Date().toISOString(),origin:'https://praisekoobee.com',records};
  if(bytes(JSON.stringify(envelope))>LIMIT)throw Error('Backup exceeds size limit.');
  return {envelope,skipped};
}
export function inspectBackup(text,storage,meta,catalogData){
  if(typeof text!=='string'||bytes(text)>LIMIT)throw Error('The backup file is larger than 2 MB or not JSON text.');
  let v;try{v=JSON.parse(text)}catch{throw Error('Invalid JSON file.')}
  if(!exact(v,['format','version','exported','origin','records'])||v.format!==FORMAT||v.version!==1||v.origin!=='https://praisekoobee.com'||!dateString(v.exported)||!Array.isArray(v.records))throw Error('Expected a Praise Koobee learning backup (v1).');
  const allowed=registry(meta,catalogData);
  if(v.records.length>allowed.size)throw Error('Too many records.');
  const seen=new Set(),plan=[];
  for(const record of v.records){
    if(!exact(record,['key','raw'])||typeof record.key!=='string'||!allowed.has(record.key)||seen.has(record.key))throw Error('Unexpected or duplicate backup key.');
    seen.add(record.key);
    const rule=allowed.get(record.key);
    checkRaw(record.raw,rule);
    let existing;try{existing=storage.getItem(record.key)}catch{throw Error('Browser storage cannot be read. No records restored.')}
    plan.push({key:record.key,label:rule.label,bytes:bytes(record.raw),action:existing===null?'restore':'skip existing'});
  }
  return {created:v.exported,plan,restoreCount:plan.filter(x=>x.action==='restore').length,skipCount:plan.filter(x=>x.action!=='restore').length};
}
// Re-validate complete file at commit and re-check missing keys. Never replace
// any existing record, even a malformed record; native apps own their state.
export function restoreBackup(text,storage,meta,catalogData){
  const view=inspectBackup(text,storage,meta,catalogData),v=JSON.parse(text);
  const restored=[],skipped=[],written=[];
  const planned=new Set(view.plan.filter(x=>x.action==='restore').map(x=>x.key));
  try{
    for(const e of v.records){
      if(!planned.has(e.key)||storage.getItem(e.key)!==null){skipped.push(e.key);continue}
      // setItem is a synchronous browser storage operation; record only writes that succeeded.
      storage.setItem(e.key,e.raw);written.push(e);restored.push(e.key);
      if(storage.getItem(e.key)!==e.raw)throw Error('Restored record could not be verified.');
    }
    return {ok:true,restored,skipped};
  }catch(e){
    const unresolved=[];
    for(const r of written.reverse()){
      try{
        if(storage.getItem(r.key)===r.raw){storage.removeItem(r.key);if(storage.getItem(r.key)!==null)unresolved.push(r.key);}
        else unresolved.push(r.key); // another tab's newer data must not be removed
      }catch{unresolved.push(r.key)}
    }
    return {ok:false,restored:[],skipped,unresolved,error:'Restore stopped. '+(unresolved.length?'New or concurrent records could not all be rolled back; existing values were not replaced.':'All new writes were rolled back. Existing values were not replaced.')};
  }
}
