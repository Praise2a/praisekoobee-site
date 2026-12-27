"""Verify legacy single-value archives, atomic chunk manifests and missing segment rejection."""
import os,json
from playwright.sync_api import sync_playwright
url=os.getenv('SIMULATOR_URL','http://127.0.0.1:8809/lean-games/plant-manager/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page();page.goto(url+'?view=legacy&flat=1');page.locator('#unified').wait_for()
 result=page.evaluate("""async()=>{
 const m=await import('./campaign-storage.js'),key='archive-unit-test',old={uid:'fixture-old',index:130,revision:1,mills:[{rows:Array.from({length:130},(_,i)=>({i})),history:Array.from({length:130},(_,i)=>({i}))},{rows:[{i:0}],history:[]}]};
 function db(){return new Promise((ok,bad)=>{const r=indexedDB.open('erw-campaign-archive',1);r.onupgradeneeded=()=>r.result.createObjectStore('revisions');r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)})}
 async function access(mode,fn){const d=await db();try{return await new Promise((ok,bad)=>{const t=d.transaction('revisions',mode),s=t.objectStore('revisions'),req=fn(s);let v;req.onsuccess=()=>v=req.result;t.oncomplete=()=>ok(v);t.onerror=()=>bad(t.error)})}finally{d.close()}}
 await access('readwrite',s=>s.put(old,'legacy-unit'));
 localStorage.setItem(key,JSON.stringify({format:m.archiveFormat,uid:old.uid,index:old.index,revision:1,archiveKey:'legacy-unit',previous:null}));
 if((await m.readCampaign(localStorage,key)).mills[0].history.length!==130)throw Error('Legacy single-value read failed');
 const a={...old,revision:2};await m.writeArchive(localStorage,key,a,1);
 const meta=JSON.parse(localStorage.getItem(key));const root=await access('readonly',s=>s.get(meta.archiveKey));
 if(root.format!==m.segmentFormat||root.segments.length!==2||!root.segments.every(x=>x.keys.length===3))throw Error('Unexpected segment layout');
 const full=await m.readCampaign(localStorage,key),prior=await m.readPreviousCampaign(localStorage,key);
 if(full.mills[0].history[129].i!==129||prior.revision!==1)throw Error('Reassembly or prior revision failed');
 const snapshot={...a,revision:3};await m.writeArchive(localStorage,key,snapshot,2);
 const n=JSON.parse(localStorage.getItem(key)),r=await access('readonly',s=>s.get(n.archiveKey));
 await access('readwrite',s=>s.delete(r.segments[0].keys[1]));
 let rejected=false;try{await m.readCampaign(localStorage,key)}catch(e){rejected=e.message.includes('segment')}
 if(!rejected)throw Error('Missing segment was silently accepted');
 const fallback=await m.readPreviousCampaign(localStorage,key);return {legacy:true,segments:root.segments.length,corruptionRejected:rejected,previousRevision:fallback.revision,history:fallback.mills[0].history.length};
 }""")
 assert result=={'legacy':True,'segments':2,'corruptionRejected':True,'previousRevision':2,'history':130},result
 print('PASS: original single-value compatibility, bounded segment reassembly, incomplete revision rejection, previous revision recovery',flush=True);b.close()
