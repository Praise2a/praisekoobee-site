// Read curated content definitions in a sandboxed Node context, with no browser I/O.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(process.argv[2]||'praisekoobee-github-pages');
const context=vm.createContext({window:{},document:{currentScript:{src:''}}});
for(const p of ['library/glossary/ld/ld-index.js','library/industry-metrics/km/km-data.js'])
 vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),context,{filename:p});
const {LD,KM}=context.window;
const base=path.join(root,'lean-sensei'),courses=[];
for(const dir of fs.readdirSync(base).sort()){
 const dirpath=path.join(base,dir);
 if(!fs.statSync(dirpath).isDirectory())continue;
 const sub=fs.readdirSync(dirpath).find(d=>['ls','jd','lb'].includes(d));
 if(!sub)continue;
 const html=fs.readFileSync(path.join(dirpath,'index.html'),'utf8');
 const scripts=Array.from(html.matchAll(/<script\b[^>]*src=["']([^"']+)["']/gi),m=>m[1].split('?')[0]).filter(s=>s.startsWith(sub+'/'));
 const last=scripts.findLastIndex(s=>/content[0-9]+\.js$/.test(s));
 const ctx=vm.createContext({console});
 for(const f of scripts.slice(0,last+1)){
  vm.runInContext(fs.readFileSync(path.join(dirpath,f),'utf8'),ctx,{filename:f,timeout:45000});
 }
 const meta=(ctx.JD||ctx.LB)?.content;
 if(!meta?.levels)throw Error('Missing curriculum: '+dir);
 const result={slug:dir,levels:[]};
 for(const [level,x] of Object.entries(meta.levels)){
  const lessons=(x.lessons||[]).map(l=>{
   const blocks=l.blocks||(l.case&&Array.isArray(meta.cases?.[l.case])?meta.cases[l.case].flatMap(s=>s.blocks||[]):[]);
   // Headings and explicit block names, not all body copy which would swamp relevance.
   const headings=blocks.filter(b=>b.t==='h').map(b=>b.x);
   const opening=blocks.find(b=>b.t==='p')?.x||'';
   const tools=blocks.filter(b=>['sim','widget','calc','rpwtool','method','practice','rca','topic','tool'].includes(b.t)).map(b=>({type:b.t,id:b.id,title:b.title,kind:b.kind}));
   return {id:l.id,title:l.title,headings,opening,tools};
  });
  result.levels.push({level,title:x.title,lessons});
 }
 courses.push(result);
}
process.stdout.write(JSON.stringify({glossary:LD.c.map(c=>({id:c.id,n:c.n,alt:c.alt,short:c.short,jp:c.jp})),metrics:KM.k.map(k=>({id:k.id,n:k.n,ab:k.ab,d:k.def,f:k.f})),courses}));
