import test from 'node:test';
import assert from 'node:assert/strict';
import {KEY,VERSION,FORMAT,MAX_ENTRIES,MAX_REFERENCES,MAX_BACKUP_BYTES,blankProject,validateEntry,validateEntries,encodeStored,readStored,encodeBackup,parseBackup,planMerge,filterEntries,evidenceCount,newID} from '../../praisekoobee-github-pages/portfolio/portfolio-model.mjs';
const at='2026-12-31T12:00:00.000Z';
const project=(id='test-project-001',extra={})=>({...blankProject(new Date(at)),id,title:'Sample project',createdAt:at,updatedAt:at,...extra});
const ref={kind:'report',title:'Example test report',locator:'report.pdf',notes:'Synthetic data'};
test('versioned local record and private backup round-trip',()=>{
 const input=[project('test-project-001',{sourceApp:'oee-lab',references:[ref],results:'Throughput increased by 5; illustrative example'})];
 assert.deepEqual(readStored(encodeStored(input)),validateEntries(input));
 const text=encodeBackup(input,at),backup=JSON.parse(text);
 assert.equal(backup.format,FORMAT);assert.equal(backup.version,VERSION);assert.deepEqual(parseBackup(text),validateEntries(input));
 assert.equal(KEY,'pk.learningPortfolio.v1');assert.deepEqual(readStored(null),[]);
});
test('required field, exact date, context, category, review status, timestamp and reference schemas',()=>{
 for(const extra of [
  {title:'   '},{title:'a'.repeat(141)},{date:'2026-02-30'},{date:'2026-2-01'},
  {context:'verified-professional'},{category:'invalid'},{status:'accredited'},
  {updatedAt:'2025-12-31T12:00:00.000Z'},{sourceApp:'javascript:alert(1)'},
  {results:'\u0000'},{references:[{...ref,locator:''}]},{references:[{...ref,unknown:true}]},
  {references:Array(MAX_REFERENCES+1).fill(ref)},{feedback:123},{maliciousField:true}
 ])assert.throws(()=>validateEntry(project('test-project-001',extra)));
});
test('corrupt backups, oversized and prototype injection rejected; HTML-like text remains literal',()=>{
 for(const raw of ['{','null','[]','{"version":1,"entries":[],"__proto__":{}}',JSON.stringify({format:'wrong',version:1,exportedAt:at,entries:[]}),JSON.stringify({format:FORMAT,version:2,exportedAt:at,entries:[]}), 'x'.repeat(MAX_BACKUP_BYTES+1)])assert.throws(()=>parseBackup(raw));
 assert.throws(()=>readStored('{'));assert.throws(()=>readStored('{"version":2,"entries":[]}'));
 assert.throws(()=>validateEntry(project('__proto__')));
 assert.throws(()=>parseBackup(JSON.stringify({format:FORMAT,version:1,exportedAt:at,entries:[project(),project()]})));
 const payload=project('test-project-002',{title:'<img src=x onerror=alert(1)>',source:'https://example.invalid/<script>'});
 assert.equal(parseBackup(encodeBackup([payload],at))[0].title,payload.title);
 assert.equal({}.polluted,undefined);
});
test('merge never overwrites and rejects capacity truncation',()=>{
 const a=project('test-project-001');
 const same=project('test-project-001');
 const b=project('test-project-002',{title:'Added project'});
 const old=project('test-project-003',{title:'Keep me'});
 const conflicting=project('test-project-003',{title:'Overwrite attempt'});
 const plan=planMerge([a,old],[same,b,conflicting]);
 assert.equal(plan.same.length,1);assert.equal(plan.added.length,1);assert.equal(plan.conflicts.length,1);assert.equal(plan.allowed,true);
 assert.equal(plan.entries[1].title,'Keep me');assert.equal(plan.entries.length,3);
 const full=Array.from({length:MAX_ENTRIES},(_,i)=>project('sample-project-'+i));
 const remaining=planMerge(full,[b]);assert.equal(remaining.allowed,false);assert.equal(remaining.entries.length,MAX_ENTRIES);assert.equal(remaining.overLimit.length,1);
 assert.throws(()=>validateEntries([...full,b]));
});
test('filters, chronological sorting and descriptive evidence coverage',()=>{
 const rows=[project('test-project-001',{title:'SPC Weld',category:'spc',context:'real',problem:'Weld stability',methodology:'Control chart',status:'reviewed'}),
 project('test-project-002',{title:'OEE loss',category:'plant',results:'Throughput: 15',date:'2025-12-31'}),
 project('test-project-003',{title:'MSA',category:'msa',source:'Gauge study',references:[{...ref,title:'Repeatability report'}]})];
 assert.equal(filterEntries(rows,'weld control','spc','real','reviewed').length,1);
 assert.equal(filterEntries(rows,'repeatability').length,1);
 assert.equal(filterEntries(rows,'','plant')[0].title,'OEE loss');
 assert.equal(filterEntries(rows,'','','','','title')[0].title,'MSA');
 assert.equal(evidenceCount(rows[0]),2);
 assert.equal(evidenceCount(rows[1]),1);
 assert.match(newID(),/^[-A-Za-z0-9_]{8,80}$/);
});
