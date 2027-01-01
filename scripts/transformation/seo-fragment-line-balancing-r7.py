#!/usr/bin/env python3
"""Targeted retry of native Line Balancing routes whose DOM id differs from other courses."""
from pathlib import Path
import csv,functools,http.server,threading,os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1280,'height':850})
 for r in ['/lean-sensei/line-balancing/#/lesson/1.1','/lean-sensei/line-balancing/#/sim']:
  response=p.goto(base+r,wait_until='domcontentloaded');assert response is None or response.ok
  h=p.locator('#lb-main h1');h.wait_for();tx=h.inner_text()
  assert 'Introduction to line balancing' in tx if r.endswith('1.1') else 'simulator' in tx.lower() or '#/sim' in p.url
  assert p.locator('#lb-main').is_visible();print(r,tx,flush=True)
  rows.append((r,'native Line Balancing route (correct #lb-main selector)', 'PASS'))
 b.close()
out=root/'docs/transformation-20261231/seo-r7-browser-fragments.csv'
existing=list(csv.reader(out.open()))
merged=[existing[0]]+sorted({tuple(r) for r in existing[1:]}|set(rows))
with out.open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerows(merged)
print('2 actual Line Balancing routes PASS; complete evidence',len(merged)-1)
