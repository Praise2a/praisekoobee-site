"""Isolated browser checks for Release 11. No user profile or real data used."""
from pathlib import Path
import argparse,csv,functools,http.server,threading,json,os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
site=root/'praisekoobee-github-pages'
meta=json.loads((site/'dashboard/curriculum.json').read_text())
catalog=json.loads((site/'simulators/catalog.json').read_text())
out=root/'docs/transformation-20261231'
widths=(320,375,390,430,768,1024,1366,1440,1920)
T=1775005200000
c=meta['lean'][0];l=c['lessons'][0]
belt=meta['sixSigma'][0];sl=belt['lessons'][0]
def j(x):return json.dumps(x,separators=(',',':'))
fixture={
 c['key']:j({'v':1,'lessons':{l['id']:T},'levels':{'1':{'best':85,'attempts':2,'passed':True,'last':75,'history':[{'t':T,'pct':85}],'weak':[]}},'mastery':{l['id']:{'best':.85,'last':.75}},'activities':{'1':True},'practice':{},'capstone':{'best':85,'attempts':1,'passed':True,'last':85,'parts':{}},'scenarios':[],'created':T}),
 'pk-ssl-v1':j({'v':1,'lessons':{sl['id']:T},'migrated':True}),
 'pk-ssz-v1':j({'v':1,'lessons':{},'last':{},'hist':{}}),
 'pk-ssp-v1:yellow':j({'v':1,'hist':{'forms':[],'seq':1,'lastSeen':{}},'cur':None,'past':[{'at':'2026-04-01T09:00:00Z','label':'Practice','mode':'timed','correct':8,'total':10,'byDomain':{},'full':False}]}),
 'sel.progress':j([0,1,2]),'sel.assessments.v1':j({'history':[{'level':0,'name':'PRIVATE-LAB-FIXTURE','date':'2026-04-01T09:00:00Z','results':[],'score':80,'pass':True}]}),
 'pk.simCenter.favorites.v1':j([catalog['entries'][0]['id']]),'pk.simCenter.recent.v1':j([{'id':catalog['entries'][0]['id'],'at':T}]),
 'rw.campaign.1':j({'v':1,'h':5,'done':[0,1],'academy':{'0':{'conceptPassed':True,'evidence':{'notes':'synthetic','competency':{'passed':True}}}}}),
 'erw.campaign.v1':j({'format':'erw-idb-v1','index':4,'revision':5,'archiveKey':'fictional'}),
 'pk-ssz-cert-name':'PRIVATE-CERT-FIXTURE','separate-app-key':'untouched'
}
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_port)
def snapshot(page):return page.evaluate('()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)]))')
def ready(page):page.wait_for_selector('#dash-content:not([hidden])',timeout=25000)
rows=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BROWSER','/workspace/scratch/db3d9b0a5ede/browser-bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 ctx=b.new_context(viewport={'width':1440,'height':960},accept_downloads=True)
 p=ctx.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 for theme in ('light','dark'):
  p.goto(base+'/dashboard/');ready(p)
  p.evaluate('(x)=>{for(const [k,v] of Object.entries(x))localStorage.setItem(k,v)}',fixture)
  p.evaluate('theme=>localStorage.setItem("pk-theme",theme)',theme)
  p.reload();ready(p)
  origin=snapshot(p); assert p.locator('#course-list .dash-course').count()==16
  for width in widths:
   p.set_viewport_size({'width':width,'height':900})
   p.locator('#continue').scroll_into_view_if_needed()
   p.wait_for_timeout(60)
   info=p.evaluate('''()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,theme:document.documentElement.dataset.theme||'dark',cards:[...document.querySelectorAll('.dash-course,.dash-tile,.dash-panel')].filter(el=>el.offsetWidth>0).length,controls:[...document.querySelectorAll('.dash button:not([hidden]),.dash input:not([type=checkbox]),.dash select')].filter(el=>el.offsetWidth>0).every(el=>el.getBoundingClientRect().height>=40),links:[...document.querySelectorAll('.dash a')].filter(el=>el.offsetWidth>0).every(el=>el.getBoundingClientRect().right<=innerWidth+2&&el.getBoundingClientRect().left>=-2)})''')
   assert info['scroll']<=width+2,(theme,width,info)
   assert info['theme']==theme,(theme,width,info)
   assert info['controls'] and info['links'],(theme,width,info)
   assert '2 / 783' in p.locator('#summary').inner_text()
   assert '85%' in p.locator('#scores').inner_text()
   assert '1 / 26' in p.locator('#certificate-list').inner_text()
   assert 'PRIVATE' not in p.locator('#dash-content').inner_text()
   assert snapshot(p)==origin,(theme,width,'existing storage changed')
   rows.append((theme,width,info['scroll'],info['cards'],'PASS'))
   if (theme,width) in [('light',1440),('dark',390)]:
    p.evaluate('window.scrollTo(0,0)')
    path=Path('/tmp')/f'dashboard-r6-{theme}-{width}.png';p.screenshot(path=str(path))
  print('PASS 9 widths',theme,flush=True)
 # Filters, data summary download and search.
 p.locator('#coursefilter').select_option('started');assert p.locator('#course-list .dash-course').count()==2
 p.locator('#coursefilter').select_option('all');assert p.locator('#course-list .dash-course').count()==16
 p.locator('#lesson-query').fill(l['title']);assert p.locator('#completed-lesson-list li').count()==1
 p.locator('#lesson-query').fill('nonexistent');assert 'No matching' in p.locator('#completed-lesson-list').inner_text()
 p.locator('#lesson-query').fill('')
 with p.expect_download() as dl:p.locator('#export-summary').click()
 downloaded=Path(dl.value.path()).read_text();summary=json.loads(downloaded)
 assert summary['browserLocal'] and summary['summary']['lessonCount']==2 and 'PRIVATE' not in downloaded
 with p.expect_download() as dl:p.locator('#backup-download').click()
 backup=Path(dl.value.path()).read_bytes();backup_obj=json.loads(backup)
 assert 'PRIVATE' not in backup.decode() and 'rw.campaign.1' not in [r['key'] for r in backup_obj['records']]
 assert snapshot(p)==origin
 print('PASS course filters, recorded lesson search, summary and compact backup exports; no source writes',flush=True)
 # Count-only IDB probe; generated fixture records and no actual app archive data.
 p.evaluate('''async()=>{let open=indexedDB.open('rw.campaign.vault.2',1);await new Promise((yes,no)=>{open.onupgradeneeded=()=>{open.result.createObjectStore('campaigns',{keyPath:'key'});open.result.createObjectStore('settings')};open.onsuccess=yes;open.onerror=no});let db=open.result;await new Promise((yes,no)=>{let t=db.transaction('campaigns','readwrite');t.objectStore('campaigns').put({key:'fixture',state:{large:'x'.repeat(900000)}});t.oncomplete=yes;t.onerror=no});db.close();IDBObjectStore.prototype.get=function(){throw Error('must not read archive state')};IDBObjectStore.prototype.getAll=function(){throw Error('must not retrieve archives')};}''')
 p.locator('#refresh').click();p.wait_for_function("document.querySelector('#archive-note').textContent.includes('1 ReliabilityWorks archived campaign record counted')")
 assert p.evaluate("indexedDB.databases().then(a=>a.some(x=>x.name==='rw.active.campaign.2'))")==False
 print('PASS archive counted without retrieving payload or creating nonexistent database',flush=True)
 assert snapshot(p)==origin
 # Sim center favorites, recent and native campaign evidence links visible.
 assert catalog['entries'][0]['title'] in p.locator('#favorites').inner_text()
 assert 'revision 5' in p.locator('#campaign-list').inner_text()
 assert '1 mastered' in p.locator('#sim-progress').inner_text()
 # True user launch from dashboard records only namespaced visit key.
 launch=p.locator('#continue-list a[data-launch]').first
 # First exercise the actual dashboard launch click while preventing navigation in the test only.
 p.evaluate("document.addEventListener('click',e=>{if(e.target.closest('[data-launch]'))e.preventDefault()},{once:true})")
 target=launch.get_attribute('href');launch.click();p.wait_for_function("localStorage.getItem('pk.dashboard.visits.v1')!==null")
 new=snapshot(p)
 assert json.loads(new['pk.dashboard.visits.v1'])[0]['url']==target
 for k in fixture:assert new[k]==fixture[k],(target,k)
 # Now navigate through the same real launch. Native destination may open a workspace
 # and write its own lesson record; it must preserve all unrelated/current progress.
 launch.click();p.wait_for_url(base+target);p.wait_for_timeout(250)
 dest=snapshot(p)
 for k in fixture:
  if k=='pk-ssz-v1' and '/six-sigma-sensei/' in target:
   prior=json.loads(fixture[k]);actual=json.loads(dest[k]);assert all(actual['lessons'].get(i)==r for i,r in prior['lessons'].items())
  else:assert dest[k]==fixture[k],(target,k)
 p.go_back();ready(p);assert 'Launch clicked in this dashboard' in p.locator('#activity-history').inner_text()
 print('PASS launch preserves source keys and records only new dashboard visit',flush=True)
 # Restore preview into different isolated destination profile. Existing value skipped.
 d=b.new_context(accept_downloads=True,viewport={'width':390,'height':844}).new_page();d.on('pageerror',lambda e:errors.append(str(e)))
 d.goto(base+'/dashboard/');ready(d)
 d.evaluate('(k)=>{localStorage.setItem(k,"PRESERVED EXISTING RAW");localStorage.setItem("unrelated","stay")}',c['key'])
 before=snapshot(d)
 d.locator('#restore-file').set_input_files({'name':'progress.json','mimeType':'application/json','buffer':backup})
 d.wait_for_function("!document.querySelector('#restore-confirm').disabled")
 assert 'skip existing' in d.locator('#restore-preview').inner_text()
 assert snapshot(d)==before
 d.locator('#restore-confirm').click();d.wait_for_function("document.querySelector('#restore-note').textContent.includes('missing records restored')")
 after=snapshot(d);assert after[c['key']]=='PRESERVED EXISTING RAW' and after['unrelated']=='stay'
 assert after['pk-ssl-v1']==fixture['pk-ssl-v1']
 # Corrupt or unsafe JSON rejected before changes.
 bad=json.loads(backup);bad['records'].append({'key':'unrelated','raw':'"replace"'})
 d.locator('#restore-file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':j(bad).encode()})
 d.wait_for_function("document.querySelector('#restore-note').textContent.includes('Nothing was restored')")
 assert d.locator('#restore-confirm').is_disabled()
 assert snapshot(d)==after
 print('PASS validate/preview/skip-existing/restore/malicious rejection',flush=True)
 assert not errors,errors
 d.context.close();ctx.close();b.close()
with (out/'dashboard-legacy-browser-r6.csv').open('w',newline='') as f:
 writer=csv.writer(f);writer.writerow(['theme','viewport','documentWidth','visibleCards','result']);writer.writerows(rows)
print('PASS all browser checks; 18 viewport/theme combinations, zero page errors',flush=True)
