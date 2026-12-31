/* Local portfolio schema and validation. No DOM, network or other app storage. */
export const KEY='pk.learningPortfolio.v1';
export const VERSION=1;
export const FORMAT='pk.learningPortfolio.backup';
export const MAX_ENTRIES=120;
export const MAX_REFERENCES=8;
export const MAX_BACKUP_BYTES=4*1024*1024;
export const CATEGORIES=Object.freeze({
 lean:'Lean improvement', dmaic:'Six Sigma / DMAIC', msa:'Measurement system analysis (MSA)',
 spc:'Statistical process control (SPC)', capability:'Process capability', doe:'Design of experiments (DOE)',
 reliability:'Reliability and maintenance', rca:'Root cause analysis (RCA)', plant:'Plant management', finance:'Operational and financial assessment',
 other:'Other professional learning'
});
export const CONTEXTS=Object.freeze({simulated:'Simulated / learning exercise',real:'Real-world experience (self-reported)'});
export const STATUSES=Object.freeze({
 draft:'Draft / not assessed',
 reviewed:'Self-reviewed',
 feedbackRequested:'Feedback requested',
 feedbackRecorded:'Feedback recorded (self-reported)',
 sourceAssessed:'Assessment evidence recorded (self-reported)'
});
export const REFERENCE_KINDS=Object.freeze({
 report:'Exported report / PDF', workbook:'Workbook / CSV', screenshot:'Screenshot / chart',
 sourceRecord:'Source record or observation', other:'Other reference'
});
const STRING_FIELDS=['problem','objective','methodology','source','results','recommendations','financial','feedback'];
const RECORD_KEYS=['id','title','category','context','date','sourceApp','status',...STRING_FIELDS,'references','createdAt','updatedAt'];
const REFERENCE_KEYS=['kind','title','locator','notes'];
const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
const fail=m=>{throw new Error(m);};
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
function exactKeys(x,keys,what){
 if(!plain(x))fail(what+' must be an object.');
 for(const k of Object.keys(x))if(!keys.includes(k))fail(what+' contains an unsupported field.');
 if(keys.some(k=>!own(x,k)))fail(what+' is missing a required field.');
}
function text(x,max,what,required=false){
 if(typeof x!=='string')fail(what+' must be text.');
 if(x.length>max)fail(what+' is longer than '+max+' characters.');
 if(required&&!x.trim())fail(what+' is required.');
 // Reject NUL and non-printable controls other than tabs and line breaks.
 if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(x))fail(what+' contains unsupported control characters.');
 return x;
}
function enumVal(x,allowed,what){if(typeof x!=='string'||!own(allowed,x))fail('Invalid '+what+'.');return x;}
function date(x){
 if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x)||x<'1900-01-01'||x>'2100-12-31')fail('Enter a valid project date.');
 const d=new Date(x+'T00:00:00Z');if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==x)fail('Enter a valid project date.');
 return x;
}
function timestamp(x,what){
 if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x))fail(what+' must be a valid timestamp.');
 const d=new Date(x);if(!Number.isFinite(d.getTime())||d.toISOString()!==x)fail(what+' must be a valid timestamp.');return x;
}
function token(x,what,min=1,max=100){
 if(typeof x!=='string'||x.length<min||x.length>max||!/^[-A-Za-z0-9_]+$/.test(x)||['__proto__','constructor','prototype'].includes(x))fail('Invalid '+what+'.');
 return x;
}
export function validateReference(ref){
 exactKeys(ref,REFERENCE_KEYS,'Report reference');
 return {kind:enumVal(ref.kind,REFERENCE_KINDS,'reference kind'),title:text(ref.title,150,'Reference title',true),locator:text(ref.locator,400,'Reference locator',true),notes:text(ref.notes,500,'Reference notes')};
}
export function validateEntry(row){
 exactKeys(row,RECORD_KEYS,'Project record');
 const out={
  id:token(row.id,'project ID',8,80),
  title:text(row.title,140,'Project title',true),
  category:enumVal(row.category,CATEGORIES,'practice category'),
  context:enumVal(row.context,CONTEXTS,'experience type'),
  date:date(row.date),
  sourceApp:row.sourceApp===''?'':token(row.sourceApp,'source application ID'),
  status:enumVal(row.status,STATUSES,'review status')
 };
 for(const k of STRING_FIELDS)out[k]=text(row[k],2000,k[0].toUpperCase()+k.slice(1));
 if(!Array.isArray(row.references)||row.references.length>MAX_REFERENCES)fail('Each project may have up to '+MAX_REFERENCES+' references.');
 out.references=row.references.map(validateReference);
 out.createdAt=timestamp(row.createdAt,'Created date');out.updatedAt=timestamp(row.updatedAt,'Updated date');
 if(out.updatedAt<out.createdAt)fail('Updated date cannot precede creation date.');
 return out;
}
export function validateEntries(entries){
 if(!Array.isArray(entries)||entries.length>MAX_ENTRIES)fail('A portfolio may contain up to '+MAX_ENTRIES+' entries.');
 const ids=new Set();
 return entries.map(entry=>{
   const x=validateEntry(entry);if(ids.has(x.id))fail('Duplicate project ID in portfolio; import rejected.');ids.add(x.id);return x;
 });
}
export function readStored(raw){
 if(raw===null||raw===undefined)return [];
 if(typeof raw!=='string'||raw.length>MAX_BACKUP_BYTES)fail('Stored portfolio is too large or invalid.');
 let parsed;try{parsed=JSON.parse(raw);}catch{fail('Stored portfolio is not readable JSON.');}
 exactKeys(parsed,['version','entries'],'Stored portfolio');
 if(parsed.version!==VERSION)fail('This stored portfolio version is not supported.');
 return validateEntries(parsed.entries);
}
export function encodeStored(entries){
 const clean=validateEntries(entries);
 // Guarantee that anything accepted by storage is exportable under the same
 // backup capacity, including non-ASCII text and pretty-print overhead.
 encodeBackup(clean,'2000-01-01T00:00:00.000Z');
 return JSON.stringify({version:VERSION,entries:clean});
}
export function encodeBackup(entries,now=new Date().toISOString()){
 const clean=validateEntries(entries);
 const raw=JSON.stringify({format:FORMAT,version:VERSION,exportedAt:timestamp(now,'Backup date'),entries:clean},null,2);
 if(new TextEncoder().encode(raw).length>MAX_BACKUP_BYTES)fail('Portfolio backup is too large; reduce long notes or references.');
 return raw;
}
export function parseBackup(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_BACKUP_BYTES)fail('Backup exceeds the 4 MB limit.');
 let parsed;try{parsed=JSON.parse(raw);}catch{fail('Backup is not valid JSON. Choose a portfolio backup created here.');}
 exactKeys(parsed,['format','version','exportedAt','entries'],'Backup');
 if(parsed.format!==FORMAT||parsed.version!==VERSION)fail('This is not a supported portfolio backup.');
 timestamp(parsed.exportedAt,'Backup date');
 return validateEntries(parsed.entries);
}
export function planMerge(existing,incoming){
 const current=validateEntries(existing), next=validateEntries(incoming);
 const map=new Map(current.map(x=>[x.id,x]));
 const added=[],same=[],conflicts=[],overLimit=[];
 for(const row of next){
   if(map.has(row.id)){
     if(JSON.stringify(map.get(row.id))===JSON.stringify(row))same.push(row);
     else conflicts.push(row);
   }else if(current.length+added.length>=MAX_ENTRIES)overLimit.push(row);
   else added.push(row);
 }
 // Avoid a partial import at the capacity boundary: caller must explicitly
 // reduce/choose another backup, not accidentally drop tail entries.
 return {entries:overLimit.length?current:[...current,...added],added,same,conflicts,overLimit,allowed:!overLimit.length};
}
export function filterEntries(entries,query='',category='',context='',status='',sort='updated'){
 const words=String(query).trim().normalize('NFKC').toLocaleLowerCase().split(/\s+/).filter(Boolean);
 const result=entries.filter(r=>(!category||r.category===category)&&(!context||r.context===context)&&(!status||r.status===status)&&
 words.every(w=>[r.title,CATEGORIES[r.category],CONTEXTS[r.context],STATUSES[r.status],r.date,r.sourceApp,...STRING_FIELDS.map(k=>r[k]),...r.references.flatMap(x=>[x.title,x.locator,x.notes])].join(' ').normalize('NFKC').toLocaleLowerCase().includes(w)));
 result.sort((a,b)=>sort==='title'?a.title.localeCompare(b.title):sort==='date'?b.date.localeCompare(a.date)||b.updatedAt.localeCompare(a.updatedAt):b.updatedAt.localeCompare(a.updatedAt));
 return result;
}
export function evidenceCount(row){
 // Descriptive field coverage, never a competency or assessment score.
 return ['problem','objective','methodology','source','results','recommendations','financial'].filter(k=>row[k].trim()).length;
}
export function blankProject(now=new Date()){
 const localDate=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const row={title:'',category:'lean',context:'simulated',date:localDate,sourceApp:'',status:'draft',references:[]};
 for(const k of STRING_FIELDS)row[k]='';
 return row;
}
export function newID(cryptoObject=globalThis.crypto){
 if(cryptoObject?.randomUUID)return cryptoObject.randomUUID();
 if(cryptoObject?.getRandomValues)return 'pf-'+Array.from(cryptoObject.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 fail('Secure random IDs are unavailable in this browser; local project creation is not supported.');
}
