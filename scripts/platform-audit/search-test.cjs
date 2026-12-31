const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'../..','praisekoobee-github-pages');
const api=require(path.join(root,'hub-search.js')),d=JSON.parse(fs.readFileSync(path.join(root,'search/search-index.json'))),ix=api.compile(d);
assert.equal(new Set(d.entries.map(x=>x.u)).size,d.entries.length);
const counts=Object.fromEntries(['Lean Sensei lesson','Six Sigma lesson','Glossary term','Industry metric','Engineering Lab','Management simulator','Lean Game','Embedded simulator'].map(t=>[t,d.entries.filter(x=>x.t===t).length]));
const entries=JSON.parse(fs.readFileSync(path.join(root,'simulators/catalog.json'))).entries;const simulationCounts=Object.fromEntries(['Engineering Lab','Management simulator','Lean Game','Embedded simulator'].map(t=>[t,entries.filter(x=>x.type===t).length]));assert.deepEqual(counts,{'Lean Sensei lesson':595,'Six Sigma lesson':188,'Glossary term':353,'Industry metric':638,...simulationCounts});
for(const r of d.entries){
 const u=new URL(r.u,'http://localhost');
 assert.equal(u.origin,'http://localhost');
 const f=path.join(root,decodeURIComponent(u.pathname).replace(/^\//,''));
 assert.ok(fs.existsSync(f));
 if(fs.statSync(f).isDirectory())assert.ok(fs.existsSync(path.join(f,'index.html')));
}
const find=(q,g)=>api.rank(ix,q,g).map(r=>r.u);
const must=['/library/glossary/#/term/oee','/library/industry-metrics/#/kpi/oee','/lean-games/oee-lab/','/lean-games/plant-manager/','/learning-hub/articles/when-a-good-oee-hides-a-bad-week/','/library/templates/a3-problem-solving-report/'];
for(const u of must){
 assert.ok(find('OEE').slice(0,24).includes(u),u);
 assert.ok(find('overall equipment effectiveness').slice(0,24).includes(u),u);
}
assert.ok(api.rank(ix,'OEE').slice(0,24).some(r=>r.t==='Lean Sensei lesson'));
assert.ok(api.rank(ix,'OEE').slice(0,24).some(r=>r.t==='Six Sigma lesson'));
assert.ok(d.entries.find(e=>e.u===must[1]).d.includes('OEE = Availability x Performance x Quality'));
assert.ok(find('SPC').includes('/lean-games/spc-lab/'));
assert.ok(find('MSA').includes('/lean-games/msa-lab/'));
assert.ok(find('DMAIC').length>0);
assert.ok(find('xbar').length>0);
assert.ok(find('mean time between failures').some(x=>x.includes('/kpi/mtbf')));
assert.ok(find('kanb').some(x=>x.includes('/term/kanban')));
assert.ok(find('OEE','Templates').includes(must[5]));
assert.ok(api.rank(ix,'OEE','Simulations').every(r=>r.g.includes('Simulations')));
assert.equal(find('zzzznohit').length,0);
assert.equal(find('').length,0);
assert.ok(find('','Frameworks').length>0);
console.log('PASS '+d.entries.length+' unique valid source routes and verified group counts; OEE formula, glossary, courses, labs, article, template; acronym/full name, partial, categories, blank and empty states.');
