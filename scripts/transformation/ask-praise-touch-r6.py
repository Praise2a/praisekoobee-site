#!/usr/bin/env python3
"""Actual touch launcher and mobile navigation overlap on local site; no AI call."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,os,csv
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in ('light','dark'):
  c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=1)
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort());c.route('**/learning-hub/ask-praise/host.json*',lambda r:r.fulfill(json={'status':'active','url':'https://coach.example.workers.dev'}))
  p=c.new_page()
  p.goto(base+'/frameworks/dift-index/?theme='+theme,wait_until='domcontentloaded')
  launcher=p.get_by_role('button',name='Ask Praise',exact=True);launcher.wait_for()
  box=launcher.bounding_box();assert round(box['width'])==44 and round(box['height'])==44,box
  assert launcher.locator('.pk-coach-launch-label').is_hidden()
  # Scroll down to the real framework workbench, then tap the compact control.
  p.locator('#technical-workbench').scroll_into_view_if_needed()
  launcher.tap();assert p.locator('.pk-coach-panel').is_visible()
  p.get_by_role('button',name='Close chat').tap();assert p.locator('.pk-coach-panel').is_hidden()
  p.locator('#navtoggle').tap();assert launcher.is_hidden()
  p.locator('#navtoggle').tap();assert launcher.is_visible()
  rows.append([theme,'framework page scrolled',round(box['width']),round(box['height']),'actual tap open/close, menu suppression','PASS'])
  for url in ('/lean-games/plant-manager/','/lean-games/spc-lab/','/lean-games/poka-yoke/','/reliabilityworks/','/lean-sensei/standard-work/#/sim'):
   p.goto(base+url,wait_until='domcontentloaded');p.wait_for_timeout(500)
   if p.locator('script[data-pk-coach-loader]').count():p.locator('[data-lean-coach-root]').wait_for(state='attached')
   assert launcher.is_hidden()
   rows.append([theme,url,0,0,'no floating overlay','PASS'])
  c.close()
 b.close()
with (ROOT/'docs/transformation-20261231/ask-praise-touch-r6.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['theme','route','launcher width','launcher height','touch behavior','result']);w.writerows(rows)
print('PASS',len(rows),'touch and native exclusion checks.')
