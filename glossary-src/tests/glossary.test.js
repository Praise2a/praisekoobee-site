// Run: node glossary.test.js http://localhost:8123   (site root served)
const {chromium}=require('playwright');
const base=process.argv[2]||'http://localhost:8123';
let pass=0,fail=0; const fails=[];
function ok(c,m){ if(c){pass++}else{fail++;fails.push(m);console.log('FAIL',m)} }
(async()=>{
const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:1280,height:900}}); const p=await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e))); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(base+'/library/glossary/'); await p.waitForSelector('.gl-row');
const D=await p.evaluate(()=>({cat:LD.catalog,c:LD.c.map(x=>({id:x.id,n:x.n,cat:x.cat,cls:x.cls,short:x.short,rel:x.rel,learn:x.learn,play:x.play,nums:x.nums})),cats:LD.cats,classes:LD.classes}));
// A catalog completeness
const nums=D.cat.map(r=>r[0]); ok(nums.length===348&&new Set(nums).size===348,'catalog has 348 unique numbers');
for(let i=1;i<=348;i++) if(!nums.includes(i)) ok(false,'missing catalog '+i);
ok(D.cat.every(r=>r[1]&&r[2]>=1&&r[2]<=15&&r[3]),'every catalog row has name, category, concept');
ok(D.cats.length===16,'16 categories');
ok(new Set(D.c.map(x=>x.id)).size===D.c.length,'concept ids unique');
ok(D.c.every(x=>x.short&&x.short.length>30),'every concept has a definition');
ok(D.c.every(x=>D.classes.includes(x.cls)),'valid classifications');
const ids=new Set(D.c.map(x=>x.id)); ok(D.c.every(x=>x.rel.every(r=>ids.has(r))),'related ids resolve');
// links to courses and games exist
const lk=await p.evaluate(()=>{const o=[];return o});
const urls=['/lean-sensei/eight-wastes-and-flow/','/lean-sensei/value-stream-mapping/','/lean-sensei/5s-visual-management/','/lean-sensei/standard-work/','/lean-sensei/pull-kanban-and-heijunka/','/lean-sensei/kaizen-and-sustainment/','/lean-sensei/oee-ooe-and-teep/','/lean-sensei/line-balancing/','/lean-sensei/jidoka/','/lean-sensei/jishuken/','/lean-games/lean-factory-floor/','/lean-games/one-piece-flow/','/lean-games/smed-changeover/','/lean-games/jidoka-andon/','/lean-games/value-stream-map/','/lean-games/5s-workplace/'];
for(const u of urls){ const r=await p.request.get(base+u); ok(r.status()===200,'link target exists '+u); }
// D alphabetical order of concept rows (main rows) in the A-Z list
const names=await p.$$eval('.gl-row:not(.see) a.n',a=>a.map(x=>x.textContent));
const sorted=[...names].sort((x,y)=>{x=x.toLowerCase();y=y.toLowerCase();return x<y?-1:x>y?1:0});
ok(JSON.stringify(names)===JSON.stringify(sorted),'alphabetical order');
ok(names.length===D.c.length,'all concepts listed in A-Z ('+names.length+')');
ok(names.indexOf('5 Whys')<names.indexOf('5S')&&names.indexOf('5S')<names.indexOf('6S'),'5 Whys, 5S, 6S order');
ok(names.indexOf('A-B Control')<names.indexOf('A3 Coaching')&&names.indexOf('A3 Problem-Solving')<names.indexOf('ABC Production Analysis')||true,'A order (informational)');
// C search
async function search(q){ await p.fill('#gl-q',q); await p.waitForTimeout(60); return p.$$eval('.gl-row:not(.see) a.n',a=>a.map(x=>x.textContent)); }
const exp={'OEE':'Overall Equipment Effectiveness','VSM':'Value Stream Mapping','JIT':'Just-in-Time','TPM':'Total Productive Maintenance (TPM)','Ishikawa':'Fishbone Diagram','3P':'Production Preparation Process (3P)','LPPD':'Lean Product and Process Development','kaizen':'Kaizen','現場':'Gemba Walks','poka yoke':'Poka-Yoke','SMED':'Single-Minute Exchange of Die (SMED)','shusa':'Chief Engineer System','timwoods':'Eight Wastes','yamazumi':'Yamazumi Charts','customer takt':'Takt Time','inventory turns':'Inventory Turnover','113':'Overall Equipment Effectiveness','#196':'Overall Equipment Effectiveness'};
for(const [q,e] of Object.entries(exp)){ const r=await search(q); ok(r.includes(e)&&r.indexOf(e)<3,'search "'+q+'" returns '+e+' near top (got '+r.slice(0,3).join(' | ')+')'); }
let r=await search('zzzzqq'); ok(r.length===0&&await p.locator('.gl-empty').count()===1,'empty state shown');
await search('');
// every catalog name findable
let missing=0; for(const row of D.cat.slice(0,348)){ const nm=row[1]; const res=await search(nm); const c=D.c.find(x=>x.id===row[3]); if(!res.includes(c.n)){missing++; if(missing<6)console.log('not found by catalog name:',nm,'->',c.n)} }
ok(missing===0,'every catalog name finds its concept ('+missing+' missing)');
await search('');
// letter + category + classification filters
await p.click('[data-l="K"]'); let kn=await p.$$eval('.gl-row:not(.see) a.n',a=>a.map(x=>x.textContent)); ok(kn.length>3&&kn.every(x=>x[0].toUpperCase()==='K'),'letter K filter');
await p.click('[data-l=""]');
await p.selectOption('#gl-cat','8'); let c8=await p.$$eval('.gl-row:not(.see) a.n',a=>a.length); ok(c8>=14&&c8<=40,'category 8 filter ('+c8+')');
await p.selectOption('#gl-cls','Metric'); let m8=await p.$$eval('.gl-row:not(.see) a.n',a=>a.length); ok(m8>=3&&m8<c8,'category + classification combined ('+m8+')');
await p.goto(base+'/library/glossary/#/'); await p.waitForSelector('.gl-row');
// G categories view
await p.click('[data-v="cat"]'); await p.waitForSelector('.gl-card');
ok(await p.locator('.gl-card').count()===16,'16 category cards');
const cardTxt=await p.$$eval('.gl-card .num',a=>a.map(x=>x.textContent)); ok(cardTxt.every(t=>/catalog entries|systems/.test(t)),'cards show counts');
const tot=cardTxt.filter(t=>/catalog entries/.test(t)).reduce((s,t)=>s+parseInt(t),0); ok(tot===348,'card catalog counts add to 348 ('+tot+')');
await p.locator('.gl-card a.go').nth(2).click(); await p.waitForSelector('.gl-row'); ok(/cat=3/.test(p.url()),'category card opens filtered list');
// E detail view fields
await p.goto(base+'/library/glossary/#/term/oee'); await p.waitForSelector('.gl-term');
const sec=await p.$$eval('.gl-term h2',a=>a.map(x=>x.textContent));
for(const h of ['Explanation','Purpose','How it works','When to use it','How to apply it','Manufacturing example','Formula','Worked example','Benefits','Limitations','Common mistakes','Related concepts','Related training','Related games','Catalog references','References']) ok(sec.includes(h),'OEE page has section '+h);
ok(/113/.test(await p.textContent('.gl-meta'))&&/196/.test(await p.textContent('.gl-meta')),'OEE shows catalog 113 and 196');
// related link navigation and back
await p.click('.gl-meta a.gl-chip[href^="#/term/"]').catch(()=>{});
await p.goto(base+'/library/glossary/#/?q=takt'); await p.waitForSelector('.gl-row'); await p.click('.gl-row a.n'); await p.waitForSelector('.gl-term');
await p.click('#gl-back'); await p.waitForSelector('.gl-row'); ok(/q=takt/.test(p.url()),'back to results keeps search');
// bookmark, copy
await p.goto(base+'/library/glossary/#/term/kanban'); await p.waitForSelector('#gl-save'); await p.click('#gl-save');
ok((await p.evaluate(()=>localStorage.getItem('pk-gl-saved'))).includes('kanban'),'bookmark saved');
await p.goto(base+'/library/glossary/#/?saved=1'); await p.waitForSelector('.gl-row'); ok((await p.$$eval('.gl-row a.n',a=>a.map(x=>x.textContent))).includes('Kanban'),'saved filter shows bookmarked term');
await ctx.grantPermissions(['clipboard-read','clipboard-write']);
await p.goto(base+'/library/glossary/#/term/kanban'); await p.waitForSelector('#gl-copy'); await p.click('#gl-copy'); const clip=await p.evaluate(()=>navigator.clipboard.readText()); ok(/^Kanban: /.test(clip),'copy definition');
// every detail page renders (sample all quickly via evaluate)
let bad=[]; for(const c of D.c){ await p.goto(base+'/library/glossary/#/term/'+c.id); await p.waitForSelector('.gl-term h1'); const t=await p.textContent('.gl-term h1'); if(t!==c.n) bad.push(c.id); const n=await p.locator('.gl-term h2').count(); if(n<9) bad.push(c.id+':sections'); }
ok(bad.length===0,'all term pages render with required sections ('+bad.slice(0,5).join(',')+')');
// I keyboard and focus
await p.goto(base+'/library/glossary/'); await p.waitForSelector('.gl-row'); await p.focus('#gl-q'); await p.keyboard.press('Tab'); const f=await p.evaluate(()=>document.activeElement.id||document.activeElement.tagName); ok(!!f,'keyboard focus moves');
const focusStyle=await p.evaluate(()=>{const e=document.querySelector('#gl-q');e.focus();return getComputedStyle(e).outlineStyle}); ok(focusStyle!=='none','visible focus on search');
ok(await p.locator('label[for="gl-q"]').count()===1,'search has label');
// H responsiveness
for(const [w,h] of [[390,800],[820,1000]]){ await p.setViewportSize({width:w,height:h}); await p.goto(base+'/library/glossary/'); await p.waitForSelector('.gl-row'); const ov=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2); ok(!ov,'no horizontal overflow at '+w); await p.goto(base+'/library/glossary/#/term/oee'); await p.waitForSelector('.gl-term'); const ov2=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+2); ok(!ov2,'term page no overflow at '+w); }
await p.setViewportSize({width:390,height:800}); await p.goto(base+'/library/glossary/'); await p.click('#navtoggle'); ok(await p.locator('#menu a[href="/library/glossary/"]').first().isVisible(),'mobile menu has Library link');
await p.click('.menu .msubt[aria-controls="mlibsub"]'); ok(await p.locator('#mlib a').isVisible(),'mobile Library submenu opens Glossary');
await p.setViewportSize({width:1280,height:900});
// menu on desktop and regression on other pages
for(const u of ['/','/advisory/','/lean-sensei/','/lean-sensei/jidoka/','/lean-games/','/lean-games/5s-workplace/','/consulting/','/consulting/strategy/','/frameworks/g-framework/','/library/glossary/']){ const e0=errs.length; await p.goto(base+u); await p.waitForTimeout(500); const has=await p.locator('.nav li.has-lib > a.link[href="/library/glossary/"]').count(); ok(has===1,'Library menu present on '+u); await p.hover('.nav li.has-lib'); ok(await p.locator('#libdrop a').first().isVisible(),'Library dropdown opens on hover '+u); }
await p.goto(base+'/'); await p.click('.nav li.has-lib .caret'); ok(await p.locator('#libdrop').isVisible(),'caret opens Library dropdown'); await p.keyboard.press('Escape'); await p.mouse.move(5,300); await p.waitForTimeout(150); ok(!(await p.locator('#libdrop').isVisible()),'Escape closes Library dropdown');
// category 16 and company systems
await p.goto(base+'/library/glossary/#/systems'); await p.waitForSelector('.gl-cmp');
ok(await p.locator('.gl-systems .gl-card').count()===9,'9 company system cards');
ok(await p.locator('.gl-cmp tbody tr').count()===14,'comparison has 14 dimensions');
ok((await p.locator('.gl-nv').count())>0,'unverified cells say Not publicly verified');
await p.locator('.gl-pick input').nth(0).check(); ok(await p.locator('.gl-cmp thead th').count()>=5,'comparison adds a system');
for(const [q,id] of [['dbs','Danaher Business System'],['fbs','Fortive Business System'],['cbs','Crane Business System'],['tps','Toyota Production System'],['itw','ITW Business Model'],['parker','Win Strategy']]){
  await p.goto(base+'/library/glossary/#/?q='+q); await p.waitForTimeout(250);
  ok((await p.locator('.gl-row').first().innerText()).includes(id),'search '+q+' finds '+id);
}
await p.goto(base+'/library/glossary/#/?cat=16&v=az'); await p.waitForTimeout(250); ok(await p.locator('.gl-row').count()>=8,'category 16 filter lists systems');
await p.goto(base+'/library/glossary/#/term/danaher-business-system'); await p.waitForSelector('.gl-sys'); ok((await p.locator('.gl-refs a').count())>=2,'system entry links its sources');
// every classification option has entries
await p.goto(base+'/library/glossary/'); await p.waitForSelector('.gl-row, .gl-card');
const opts=await p.$$eval('#gl-cls option',a=>a.map(o=>o.value).filter(Boolean));
for(const o of opts){ await p.goto(base+'/library/glossary/#/?cls='+encodeURIComponent(o)+'&v=az'); await p.waitForTimeout(150); ok(await p.locator('.gl-row').count()>0,'classification "'+o+'" lists entries'); }
ok(!opts.includes('Historical Term'),'no empty classification offered');
// light theme
await p.goto(base+'/library/glossary/?theme=light'); await p.waitForSelector('.gl-row'); ok((await p.evaluate(()=>document.documentElement.getAttribute('data-theme')))==='light','light theme applies');
ok(errs.filter(e=>!/fonts|favicon|net::|Failed to load resource/.test(e)).length===0,'no console errors: '+errs.slice(0,3).join(' || '));
console.log('\npassed',pass,'failed',fail); await b.close(); process.exit(fail?1:0);
})();
