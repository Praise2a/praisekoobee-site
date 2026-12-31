#!/usr/bin/env python3
import os,http.server,threading,functools,csv,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,s,o):
  try:super().copyfile(s,o)
  except (BrokenPipeError,ConnectionResetError):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl']);rows=[]
 for theme in ['dark','light']:
  for width in [320,375,390,430,768,1024,1366,1440,1920]:
   c=b.new_context(viewport={'width':width,'height':844 if width<1024 else 900});p=c.new_page();errors=[];p.on('pageerror',lambda ex:errors.append(str(ex)))
   p.add_init_script("""localStorage.setItem('pk-ssl-v1','{"v":1,"lessons":{}}');localStorage.setItem('sel.workspace.v1','{"first":false,"digits":3,"history":[]}');""")
   p.goto(base+'/learning-hub/engineering-lab/?theme='+theme);p.wait_for_selector('#eng-tools',state='visible');assert p.locator('.eng-entry:visible').count()==13
   assert p.locator('#eng-resume-list li').count()==1
   assert p.locator('#eng-resume-list a').get_attribute('href')=='/lean-games/statistical-engineering-lab/'
   assert p.locator('h1').inner_text()=='Engineering Lab'
   for card in p.locator('.eng-entry').all():
    card.scroll_into_view_if_needed();assert card.locator('img').evaluate('(img)=>img.decode().then(()=>img.naturalWidth>0)')
    assert p.request.get(base+card.locator('.lg-card').get_attribute('href')).ok
    card.locator('details summary').click()
    for a in card.locator('.eng-supplement a').all():
     assert p.request.get(base+a.get_attribute('href').split('#')[0]).ok,a.get_attribute('href')
    card.locator('details summary').click()
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,width)
   p.locator('#eng-category').select_option('Measurement systems');assert p.locator('.eng-entry:visible').count()>=1;assert p.locator('[data-eng-id="msa-lab"]').is_visible()
   p.locator('#eng-level').select_option('Intermediate');assert p.locator('[data-eng-id="msa-lab"]').is_visible()
   p.locator('#eng-clear').click();assert p.locator('.eng-entry:visible').count()==13
   if width in (390,1440):
    p.locator('#eng-start').evaluate('(e)=>e.scrollIntoView({block:"start",behavior:"instant"})');p.screenshot(path=f'/tmp/pk-eng-{theme}-{width}.png')
    p.locator('[data-eng-id="msa-lab"] .lg-card').click();p.wait_for_url('**/lean-games/msa-lab/');p.go_back();p.wait_for_selector('#eng-tools',state='visible')
    p.locator('#eng-view').select_option('recent');assert p.locator('[data-eng-id="msa-lab"]').is_visible()
   assert p.evaluate("localStorage.getItem('pk-ssl-v1')")== '{"v":1,"lessons":{}}'
   assert p.evaluate("localStorage.getItem('sel.workspace.v1')")=='{"first":false,"digits":3,"history":[]}'
   assert not errors,errors
   rows.append([theme,width,'13 labs, actual screenshots, details, resource links, filters, storage preserved','PASS']);print(theme,width,'PASS',flush=True);c.close()
 # Verify narrow control and real expand/return plus both themes.
 for theme in ['light','dark']:
  for width in [320,375,390]:
   p=b.new_page(viewport={'width':width,'height':844});p.goto(base+'/lean-games/reliability-lab/?theme='+theme);p.wait_for_selector('#asset')
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,width)
   p.locator('#asset').select_option(index=1);p.locator('#expand').click();assert p.locator('.stage.full').count()==1;p.locator('#expand').click();assert p.locator('.stage.full').count()==0
   print('Reliability Lab',theme,width,'asset selector and expanded return PASS',flush=True);p.close()
 b.close()
 with (root/'docs/platform-audit/engineering-directory-tests.csv').open('w',newline='') as f:
  writer=csv.writer(f,lineterminator='\n');writer.writerow(['theme','width','test','result']);writer.writerows(rows)
