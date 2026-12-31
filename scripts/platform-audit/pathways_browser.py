from pathlib import Path
from playwright.sync_api import sync_playwright
import csv, json, http.server, threading, functools, os
from urllib.parse import urlsplit
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages';audit=root/'docs/platform-audit'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=s.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(s.server_port)
seed={'wf.progress.v1':{'v':1,'lessons':{'1.3':1700000000000,'unrelated':1700000000000}},'fs.progress.v1':{'v':1,'lessons':{'1.1':0}},'pk-ssl-v1':{'v':1,'lessons':{'green.iii-e.can-the-gauge-be-trusted':1700000000000}},'pk-ssz-v1':{'v':1,'lessons':{'legacy-only':{'status':'complete'}},'last':{},'hist':{}},'pk-theme':'dark','pw-unrelated':'unchanged'}
routes={}
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 rows=[]
 for theme in ['dark','light']:
  for width in [320,375,390,430,768,1024,1366,1440,1920]:
   c=b.new_context(viewport={'width':width,'height':844 if width<1024 else 900})
   p=c.new_page();errors=[];p.on('pageerror', lambda e: errors.append(str(e)))
   p.goto(base+'/?theme='+theme)
   p.evaluate('(seed)=>Object.entries(seed).forEach(([k,v])=>localStorage.setItem(k,typeof v==="string"?v:JSON.stringify(v)))',seed)
   p.goto(base+'/learning-hub/?theme='+theme+'#pathways',wait_until='domcontentloaded')
   p.locator('#path-beginners .path-progress').wait_for(state='visible',timeout=15000)
   assert p.locator('h1').inner_text()=='Find it, learn it, practise it.'
   assert p.locator('#pathways .path-card').count()==11
   assert p.locator('#pathways .path-sequence>li').count()==57
   assert p.locator('#path-beginners .path-progress').inner_text().startswith('1 recorded lesson mark')
   assert p.locator('#path-quality .path-progress').inner_text().startswith('1 recorded lesson mark')
   assert p.locator('#path-beginners .path-mark').count()==1 and p.locator('#path-beginners a[data-pathway-lesson="1.1"] + .path-mark').count()==0
   assert p.evaluate('''()=>Object.entries(localStorage).filter(([k,v])=>['wf.progress.v1','fs.progress.v1','pk-ssl-v1','pk-ssz-v1','pw-unrelated'].includes(k)).length''')==5
   for k,v in seed.items():
    if k=='pk-theme':continue
    expected=v if isinstance(v,str) else json.dumps(v,separators=(',',':'))
    assert p.evaluate('(k)=>localStorage.getItem(k)',k)==expected,k
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,width,'closed')
   if width in [390,1440] and theme=='dark':
    p.locator('#pathways .path-selector').scroll_into_view_if_needed()
    p.screenshot(path=f'/tmp/pathways-overview-{width}.png')
   details=p.locator('#pathways .path-details')
   for d in details.all():
    d.locator('summary').click()
    assert d.get_attribute('open') is not None
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,width,'opened')
   # Selector actual anchor and keyboard interaction.
   p.locator('nav.path-selector a[href="#path-beginners"]').click()
   assert p.evaluate('location.hash')=='#path-beginners'
   p.locator('#path-beginners summary').focus()
   p.keyboard.press('Enter'); assert p.locator('#path-beginners details').get_attribute('open') is None
   p.keyboard.press('Enter'); assert p.locator('#path-beginners details').get_attribute('open') is not None
   if width in [390,1440] and theme=='light':
    p.locator('#path-beginners .path-start').scroll_into_view_if_needed()
    p.screenshot(path=f'/tmp/pathways-expanded-{width}.png')
   if width==1440 and theme=='dark':
    for a in p.locator('#pathways a[href]').all():
     u=a.get_attribute('href');assert u
     if u.startswith('#'):
      assert p.locator(u).count()==1,u
     elif u not in routes:
      res=p.request.get(base+u.split('#')[0]);assert res.ok,(u,res.status);routes[u]=res.status
    # Actual representative link clicks, including original course and exact lesson hashes.
    for ident,sel in [('beginners','.path-start a'),('ci','.path-sequence a[href="/lean-games/rca-lab/"]'),('engineers','a[data-pathway-key="oee.progress.v1"]'),('operations','.path-sequence a[href="/lean-games/plant-manager/"]'),('leaders','.path-sequence a[href="/lean-games/run-the-funnel/"]'),('quality','a[data-pathway-lesson="green.iii-e.can-the-gauge-be-trusted"]'),('reliability','.path-sequence a[href="/reliabilityworks/"]'),('supervisors','.path-sequence a[href="/lean-games/jidoka-andon/"]'),('industrial','.path-sequence a[href="/lean-games/monte-carlo-lab/"]'),('sixsigma','.path-sequence a[href="/lean-games/statistical-engineering-lab/"]'),('instructors','.path-sequence a[href="/lean-games/help.html"]')]:
     p.goto(base+'/learning-hub/?theme=dark#path-'+ident)
     p.locator('#path-'+ident+' details summary').click()
     target=p.locator('#path-'+ident+' '+sel).first
     href=target.get_attribute('href')
     target.click();p.wait_for_load_state('domcontentloaded')
     got,want=urlsplit(p.url),urlsplit(href)
     assert got.path==want.path and (not want.fragment or got.fragment==want.fragment),(ident,href,p.url)
     assert len(p.locator('body').inner_text())>40,(ident,p.url)
   rows.append([theme,width,11,57,0,len(errors),'PASS' if not errors else 'FAIL'])
   if errors: raise AssertionError((theme,width,errors))
   print(theme,width,'PASS',flush=True);c.close()
 # Empty/malformed storage should show no marks and leave data untouched.
 c=b.new_context();p=c.new_page();p.goto(base+'/learning-hub/')
 assert p.locator('.path-progress:visible').count()==0
 p.evaluate("localStorage.setItem('wf.progress.v1','bad');localStorage.setItem('fs.progress.v1',JSON.stringify({v:7,lessons:{'1.1':1700000000000}}))")
 p.reload();p.wait_for_load_state('domcontentloaded')
 assert p.locator('.path-progress:visible').count()==0
 assert p.evaluate("localStorage.getItem('wf.progress.v1')")=='bad'
 b.close();c.close() if False else None
 with (audit/'pathways-viewports.csv').open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(['theme','width','cards','sequence_steps','overflow','page_errors','status']);wr.writerows(rows)
 with (audit/'pathways-routes.csv').open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(['route','http']);wr.writerows(routes.items())
 print(len(rows),'width/theme checks',len(routes),'unique resource links; 11 actual browser launches; saved-progress non-destructive tests PASS')
