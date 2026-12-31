#!/usr/bin/env python3
"""Guest-only baseline for actual saved progress, routes, dashboard and guides."""
from pathlib import Path
import functools,http.server,threading,os,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start(); base='http://127.0.0.1:'+str(s.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 c=b.new_context(viewport={'width':1440,'height':900});p=c.new_page();p.set_default_timeout(20000);errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 # Actual lesson completion in an isolated guest session.
 lesson='/six-sigma-sensei/yellow-belt/six-sigma-fundamentals/six-sigma-foundations-and-principles/variation-and-the-customer/'
 p.goto(base+lesson);p.get_by_role('button',name='Mark this lesson complete',exact=False).click()
 p.wait_for_function("JSON.parse(localStorage.getItem('pk-ssl-v1')).lessons['yellow.i-a.variation-customer']")
 before=p.evaluate("localStorage.getItem('pk-ssl-v1')");p.reload();assert p.evaluate("localStorage.getItem('pk-ssl-v1')")==before;print('Six Sigma: actual lesson completion survives reload',flush=True)
 p.goto(base+'/six-sigma-sensei/');assert p.evaluate("localStorage.getItem('pk-ssl-v1')")==before;assert 'Certificates of completion' in p.locator('body').inner_text();print('Six Sigma: hub preserves progress and certificate entrance',flush=True)
 p.goto(base+'/learning-hub/engineering-lab/');links=p.locator('a[href]').evaluate_all("(a)=>[...new Set(a.map(e=>e.getAttribute('href')).filter(h=>h==='/reliabilityworks/'||(/^\\/lean-games\\/[^/]+\\/$/.test(h)&&!h.includes('help'))))]")
 print('Catalog links',links,flush=True)
 # Explicit requested 13 endpoints, including any not found in static catalog markup.
 labs=['/lean-games/'+name+'/' for name in ['statistical-engineering-lab','msa-lab','spc-lab','inference-lab','doe-lab','precision-launch','reliability-lab','supply-chain-lab','monte-carlo-lab','plant-manager','oee-lab','rca-lab']]+['/reliabilityworks/']
 for route in labs:
  resp=p.goto(base+route);p.wait_for_timeout(150);assert resp.ok and len(p.locator('body').inner_text())>40,route
  print('Launch checked',route,flush=True)
 # Actual campaign time survives navigation/reload and Help Guide does not mutate it.
 p.wait_for_selector('#strip button');p.select_option('#span','1');p.click('#advance');p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h===1")
 p.reload();p.wait_for_selector('#strip button');assert 'H1' in p.locator('#clock').inner_text()
 p.locator('nav button[data-v="Help Guide"]').click();p.wait_for_selector('#rwGuide');assert p.locator('[data-guide-card]').count()==38;assert 'H1' in p.locator('#clock').inner_text();print('ReliabilityWorks: active campaign survives reload; Help Guide preserves clock',flush=True)
 # Learning hub same-origin navigation must not unset course progress.
 p.goto(base+'/learning-hub/');assert p.evaluate("localStorage.getItem('pk-ssl-v1')")==before
 assert not errs,errs
 print('Preservation smoke passed; no page errors',flush=True);b.close()
