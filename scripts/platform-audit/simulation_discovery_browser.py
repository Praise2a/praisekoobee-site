#!/usr/bin/env python3
"""Release 5 actual browser regression; no access to real user progress."""
import csv, functools, http.server, json, os, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
 def copyfile(self,source,out):
  try:super().copyfile(source,out)
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
catalog=json.loads((site/'simulators/catalog.json').read_text())['entries']
shot=root/'docs/platform-audit/screenshots';shot.mkdir(exist_ok=True)
results=[]
def check_fit(p,theme,width,stage):
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,width,stage)
 assert p.locator('#sim-discovery input:visible,#sim-discovery select:visible,#sim-discovery button:visible').evaluate_all('(nodes)=>nodes.every(e=>{let r=e.getBoundingClientRect();return r.width>0&&r.height>=43&&r.left>=0&&r.right<=innerWidth+1})'),(theme,width,stage,'controls')
def ready(p,url):
 res=p.goto(base+url,wait_until='domcontentloaded');assert res.ok
 p.wait_for_selector('#sim-filter-form:not([inert])',state='visible');assert p.locator('[data-sim-id]').count()==len(catalog)
def control(p,name,value):
 p.locator(name).select_option(value)
def visible_ids(p):
 return p.locator('#sim-results-grid>[data-sim-id]').evaluate_all('(a)=>a.map(x=>x.dataset.simId)')
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in ['dark','light']:
  for width in [320,375,390,430,768,1024,1366,1440,1920]:
   c=b.new_context(viewport={'width':width,'height':900 if width>820 else 844});p=c.new_page();p.set_default_timeout(12000);errors=[]
   p.on('pageerror',lambda ex:errors.append(str(ex)))
   ready(p,'/simulators/?theme='+theme)
   assert p.evaluate("document.documentElement.dataset.theme==='light'")== (theme=='light')
   assert p.locator('#sim-category option').count()==16
   assert p.locator('#sim-level option').count()==4
   assert p.locator('#sim-type option').count()==5
   assert p.locator('.sim-group:visible').count()==4
   assert p.locator('.sim-sequence').count()==5
   assert p.locator('.sim-lesson-level').count()==316
   assert p.locator('.sim-directory iframe,.sim-directory canvas').count()==0
   check_fit(p,theme,width,'default')
   p.locator('#sim-query').fill('OEE')
   assert visible_ids(p)[0]=='oee-lab',visible_ids(p)
   assert 'q=OEE' in p.url
   assert p.locator('.sim-group:visible').count()==0
   assert p.locator('#sim-results-status').inner_text().startswith(str(len(visible_ids(p)))+' of '+str(len(catalog)))
   check_fit(p,theme,width,'search')
   control(p,'#sim-type','Engineering Lab'); assert all(next(x for x in catalog if x['id']==i)['type']=='Engineering Lab' for i in visible_ids(p))
   control(p,'#sim-category','Operational performance'); assert 'oee-lab' in visible_ids(p)
   control(p,'#sim-level','Intermediate'); assert 'oee-lab' in visible_ids(p)
   p.locator('#oee-lab .sim-favorite').click(); assert p.locator('#oee-lab .sim-favorite').get_attribute('aria-pressed')=='true'
   control(p,'#sim-view','favorites'); assert visible_ids(p)==['oee-lab']
   p.reload(wait_until='domcontentloaded');p.wait_for_selector('#sim-filter-form:not([inert])',state='visible')
   assert visible_ids(p)==['oee-lab'];assert p.locator('#sim-query').input_value()=='OEE'
   assert p.locator('#sim-type').input_value()=='Engineering Lab';assert p.locator('#sim-category').input_value()=='Operational performance'
   assert p.locator('#sim-level').input_value()=='Intermediate';assert p.locator('#sim-view').input_value()=='favorites'
   assert p.locator('#oee-lab .sim-favorite').get_attribute('aria-pressed')=='true'
   if width in [390,1440]:
    p.locator('#sim-discovery').evaluate('(e)=>e.scrollIntoView({block:"start",behavior:"instant"})')
    p.screenshot(path=str(shot/f'discovery-{theme}-{width}.png'))
   check_fit(p,theme,width,'filtered/reloaded')
   p.locator('#oee-lab .sim-favorite').click();assert not visible_ids(p)
   assert 'No favorites yet' in p.locator('#sim-empty-results').inner_text()
   p.locator('#sim-clear').click();assert p.locator('.sim-group:visible').count()==4
   assert p.locator('#sim-query').input_value()=='' and p.locator('#sim-view').input_value()=='all'
   assert 'theme='+theme in p.url and 'q=' not in p.url
   p.locator('#sim-query').fill('zzzzunmatchxyz');assert not visible_ids(p)
   assert 'No applications match' in p.locator('#sim-empty-results').inner_text()
   p.locator('#sim-clear').click()
   control(p,'#sim-view','updated');assert visible_ids(p)==[e['id'] for e in sorted((e for e in catalog if e.get('lastMeaningfulUpdate')),key=lambda e:e['lastMeaningfulUpdate'],reverse=True)]
   assert p.locator('#reliabilityworks time').get_attribute('datetime')=='2026-12-30'
   if not p.locator('#reliabilityworks time').is_visible():
    p.locator('#reliabilityworks .sim-details summary').click()
    assert p.locator('#reliabilityworks time').is_visible()
    p.locator('#reliabilityworks .sim-details summary').click()
   p.locator('#sim-clear').click()
   if width in [390,1440]:
    p.locator('#sim-query').fill('time study')
    assert 'embedded-standard-work' in visible_ids(p)
    assert p.locator('#embedded-standard-work .sim-lesson-matches a').count()>0
    # Keyboard-accessible related course lesson and sequence links.
    p.locator('#sim-clear').click();p.locator('.sim-sequence summary').first.focus();p.keyboard.press('Enter')
    assert p.locator('.sim-sequence').first.get_attribute('open') is not None
    p.locator('.sim-sequence a').first.click();assert p.url.endswith('#embedded-eight-wastes-and-flow')
    assert p.locator('.sim-group:visible').count()==4
   assert not errors,errors
   results.append([theme,width,'pass','pass','pass','pass','pass','pass','pass','none'])
   print(theme,width,'PASS',flush=True);c.close()
 # Guest progress keys remain byte-for-byte unchanged while new local state works.
 c=b.new_context(viewport={'width':1440,'height':900},permissions=['clipboard-read','clipboard-write'])
 p=c.new_page();ready(p,'/simulators/')
 seed={'pk-ssz-v1':'{"v":1,"sentinel":"untouched"}','pk-ssl-v1':'{"v":1,"lessons":{"existing":"kept"}}','wf.progress.v1':'{"v":1,"test":"keep"}','rw.campaign.1':'original campaign sentinel'}
 p.evaluate('(keys)=>Object.entries(keys).forEach(([k,v])=>localStorage.setItem(k,v))',seed)
 p.locator('#sim-query').fill('gage R&R');assert visible_ids(p)[0]=='msa-lab'
 control(p,'#sim-category','Measurement systems')
 p.locator('#sim-share').click();p.wait_for_function("document.querySelector('#sim-share-status').textContent.length>0")
 copied=p.evaluate("navigator.clipboard.readText()")
 assert 'category=measurement-systems' in copied and 'q=gage+R%26R' in copied,copied
 assert 'sentinel' not in copied
 p.locator('#msa-lab .sim-favorite').click();p.locator('#msa-lab .sim-details summary').click()
 p.locator('#msa-lab .sim-details a[href="#spc-lab"]').click();assert p.url.endswith('#spc-lab')
 assert p.locator('.sim-group:visible').count()==4
 p.locator('#statistical-engineering-lab .sim-launch').click()
 p.wait_for_url('**/lean-games/statistical-engineering-lab/')
 # Return to the center and verify actual recorded launch. Course progress seed
 # is restored at the directory before inspecting unrelated keys.
 p.go_back(wait_until='domcontentloaded');p.wait_for_selector('#sim-filter-form:not([inert])',state='visible')
 control(p,'#sim-view','recent');assert visible_ids(p)[0]=='statistical-engineering-lab'
 assert p.evaluate('(keys)=>Object.fromEntries(Object.keys(keys).map(k=>[k,localStorage.getItem(k)]))',seed)==seed
 assert p.evaluate("JSON.parse(localStorage.getItem('pk.simCenter.favorites.v1'))").count('msa-lab')==1
 print('Storage namespace preservation, real launch history, shared URL and restored anchor navigation PASS',flush=True)
 c.close()
 # Denied localStorage: no fake persistence, no error, filtering still works.
 c=b.new_context();p=c.new_page();p.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}})")
 ready(p,'/simulators/');assert 'unavailable' in p.locator('#sim-storage-note').inner_text()
 p.locator('#sim-query').fill('msa');p.locator('#msa-lab .sim-favorite').click();control(p,'#sim-view','favorites')
 assert visible_ids(p)==['msa-lab'];assert 'until it closes or reloads' in p.locator('#sim-storage-note').inner_text()
 print('Blocked storage fallback PASS',flush=True);c.close()
 # JS disabled and unavailable catalog: all original links/lesson disclosures stay usable.
 for mode in ['noscript','fetch-failure']:
  c=b.new_context(java_script_enabled=mode!='noscript');p=c.new_page()
  if mode=='fetch-failure':p.route('**/simulators/catalog.json*',lambda route:route.abort())
  p.goto(base+'/simulators/',wait_until='domcontentloaded');assert p.locator('.sim-group:visible').count()==4
  assert p.locator('.sim-launch:visible').count()==len(catalog)
  if mode=='noscript':assert not p.locator('#sim-discovery').is_visible()
  else:
   p.wait_for_function("document.querySelector('#sim-results-status').textContent.includes('unavailable')")
   assert p.locator('#sim-filter-form').get_attribute('inert') is not None
  assert p.locator('.sim-sequence').count()==5
  print(mode,'static fallback PASS',flush=True);c.close()
 b.close()
with (root/'docs/platform-audit/simulation-discovery-viewports.csv').open('w',newline='') as f:
 wr=csv.writer(f,lineterminator='\n');wr.writerow(['theme','width','search','facets','favorites','restored_url','empty_states','clear','fit','pageerrors']);wr.writerows(results)
