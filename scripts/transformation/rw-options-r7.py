#!/usr/bin/env python3
"""Cold-layout option parity and real native clock/guide checks in isolated browser contexts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,csv,os,json
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages';OUT=ROOT/'docs/transformation-20261231'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
rows=[];opts='''[['1','Hour'],['8','Shift · 8 h'],['24','Day'],['168','Week'],['month','Calendar month'],['quarter','Calendar quarter'],['year','Calendar year'],['five','5 calendar years'],['ten','10 calendar years'],['0.25','15 minutes'],['0.016666666666666666','1 minute']]'''
js="()=>[...document.querySelectorAll('#span option')].map(o=>[o.value,o.textContent])"
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 for w in [320,390,1440]:
  for theme in ['light','dark']:
   c=b.new_context(viewport={'width':w,'height':850});p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(base+'/reliabilityworks/?theme='+theme,wait_until='domcontentloaded')
   p.wait_for_function("document.querySelector('#clock').textContent.includes(' · H')")
   assert p.evaluate(js)==p.evaluate(opts)
   initial=p.locator('#clock').inner_text()
   p.select_option('#span','0.016666666666666666');p.click('#advance');p.wait_for_function("document.querySelector('#clock').textContent!=="+json.dumps(initial))
   one=p.locator('#clock').inner_text();assert one!=initial,(initial,one)
   p.select_option('#span','0.25');p.click('#advance');p.wait_for_function("document.querySelector('#clock').textContent!=="+json.dumps(one))
   after=p.locator('#clock').inner_text();assert after!=one and p.locator('#metrics > div').count()==6
   assert p.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
   p.get_by_role('button',name='Help Guide',exact=True).click();p.wait_for_function("document.querySelector('#title').textContent==='Help Guide'")
   assert p.locator('#page').inner_text().strip() and p.evaluate('document.documentElement.scrollWidth-innerWidth')<=1
   assert not errors, errors
   rows.append([w,theme,initial,one,after,'11/11 exact native options, actual 1m/15m advance, 6 metrics, native Help Guide, no horizontal overflow','PASS']);print(rows[-1],flush=True);c.close()
 # Static native options also match before any JS execution.
 c=b.new_context(java_script_enabled=False);p=c.new_page();p.goto(base+'/reliabilityworks/')
 assert p.locator('#span option').count()==11
 assert p.locator('#span').evaluate('e=>e.value')=='1';c.close();b.close()
with (OUT/'rw-options-r7.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['width','theme','initial_clock','after_one_minute','after_fifteen_more','checks','result']);w.writerows(rows)
print('PASS',len(rows),'native viewports + static 11-option default hour parity')
