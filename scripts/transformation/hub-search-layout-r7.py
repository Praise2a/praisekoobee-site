#!/usr/bin/env python3
"""Reserved first-paint Learning Hub search: no change to shared ranking, storage or requests."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,os,csv
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
WIDTHS=[320,375,390,430,768,1024,1366,1440,1920]
DEST=['/library/glossary/#/term/oee','/library/industry-metrics/#/kpi/oee','/lean-games/oee-lab/','/lean-games/plant-manager/','/learning-hub/articles/when-a-good-oee-hides-a-bad-week/','/library/templates/a3-problem-solving-report/']
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in ['light','dark']:
  for width in WIDTHS:
   for route in ['/learning-hub/','/search/']:
    c=b.new_context(viewport={'width':width,'height':850});c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    p=c.new_page();req=[];errors=[];p.on('request',lambda r:req.append(r.url));p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(base+route+'?theme='+theme,wait_until='domcontentloaded')
    p.wait_for_function("document.getElementById('hx-q')&&!document.getElementById('hx-q').disabled")
    assert p.locator('.hx-types button').count()==11
    assert p.locator('#hx-q').input_value()==''
    assert p.locator('#hx-list').is_hidden()
    # Existing shared index remains lazy: no index HTTP transfer on an empty query.
    assert not any('/search/search-index.json' in x for x in req),route
    p.evaluate("localStorage.setItem('pk-r7-probe','unchanged')")
    p.locator('#hx-q').fill('OEE');p.wait_for_selector('#hx-list a')
    actual=p.locator('#hx-list a').evaluate_all('(a)=>a.map(e=>e.getAttribute("href"))')
    assert all(d in actual for d in DEST),(route,theme,width)
    assert p.locator('#hx-list li').count()==24
    assert 'OEE = Availability x Performance x Quality' in p.locator('#hx-list').inner_text()
    p.locator('#hx-q').focus();p.keyboard.press('ArrowDown');assert p.evaluate("document.activeElement.matches('#hx-list a')")
    p.keyboard.press('ArrowUp');assert p.evaluate("document.activeElement.id==='hx-q'")
    p.get_by_role('button',name='Templates',exact=True).click()
    assert p.locator('#hx-list a').count()>0 and all('Template' in x for x in p.locator('#hx-list .hx-t').all_text_contents())
    p.get_by_role('button',name='Clear filters').click();assert p.locator('#hx-q').input_value()=='' and p.locator('#hx-list').is_hidden()
    assert p.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
    assert p.evaluate("localStorage.getItem('pk-r7-probe')")=='unchanged'
    assert not errors,errors
    rows.append([route,theme,width,24,6,'keyboard/clear/filter; no eager index; unchanged storage','PASS']);c.close()
   print('PASS',theme,width,flush=True)
 # No-script stays usable and nonfunctional search is hidden.
 c=b.new_context(java_script_enabled=False,viewport={'width':390,'height':850});p=c.new_page();p.goto(base+'/learning-hub/')
 assert not p.locator('#hx-bar').is_visible()
 assert p.locator('a[href="/lean-sensei/"]:visible').count()>=1 and p.locator('a[href="/simulators/"]:visible').count()>=1
 c.close()
 # Search script failure: static disabled controls, status and full-site/native links remain.
 c=b.new_context(viewport={'width':390,'height':850})
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort());c.route('**/hub-search.js*',lambda r:r.abort())
 p=c.new_page();p.goto(base+'/learning-hub/')
 assert p.locator('#hx-bar').is_visible() and p.locator('#hx-q').is_disabled()
 assert p.locator('.hx-types button:disabled').count()==11
 assert p.locator('#hx-count').inner_text().startswith('Preparing')
 assert p.locator('a[href="/search/"]:visible').count()>=1
 for dest in DEST:assert p.request.get(base+dest.split('#')[0]).ok,dest
 c.close();b.close()
with (ROOT/'docs/transformation-20261231/hub-search-layout-r7.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['route','theme','width','OEE results','verified source routes','other checks','result']);w.writerows(rows)
print('PASS',len(rows),'combined width/theme states; no-JS and blocked script fallback.')
