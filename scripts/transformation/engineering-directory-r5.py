#!/usr/bin/env python3
"""Focused final directory geometry, filters, and contrast across 18 cases."""
import csv,functools,http.server,threading,os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
rows=[]
contrast=r"""() => {
 const rgb=s=>s.match(/[\d.]+/g)?.map(Number);
 const L=a=>a.slice(0,3).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0)
 const bg=e=>{while(e){const v=rgb(getComputedStyle(e).backgroundColor);if(v&&(!v[3]&&v.length===3||v[3]===1))return v;e=e.parentElement}return [255,255,255]}
 let min=30,bad=[]
 for(const e of document.querySelectorAll('.eng-entry :is(h3,p,span,b,summary,a),.eng-quick-categories button')){
 if(!e.getClientRects().length||!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
 let a=L(rgb(getComputedStyle(e).color)),b=L(bg(e)),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 const cs=getComputedStyle(e),size=parseFloat(cs.fontSize),limit=size>=24||size>=18.67&&parseInt(cs.fontWeight)>=700?3:4.5;
 min=Math.min(min,r);if(r<limit)bad.push([e.textContent.trim().slice(0,75),r.toFixed(2),cs.color])
 }return {min,bad}
}"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for t in ['light','dark']:
  for w in [320,375,390,430,768,1024,1366,1440,1920]:
   p=b.new_page(viewport={'width':w,'height':844 if w<768 else 900})
   p.route('https://fonts.googleapis.com/**',lambda r:r.abort());p.route('https://fonts.gstatic.com/**',lambda r:r.abort())
   p.goto(base+'/learning-hub/engineering-lab/?theme='+t,wait_until='domcontentloaded');p.locator('#eng-tools').wait_for()
   assert p.evaluate("document.documentElement.dataset.theme==='light'")== (t=='light')
   assert p.locator('.eng-entry:visible').count()==11
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   ht=p.locator('main').evaluate('(e)=>Math.round(e.getBoundingClientRect().height)')
   if w<768:assert ht<=8*844,(t,w,ht)
   c=p.evaluate(contrast)
   if c['bad']:print(t,w,c['bad'],flush=True)
   rows.append((t,w,ht,round(c['min'],2),str(c['bad'])))
   p.close()
 b.close()
with (root/'docs/transformation-20261231/engineering-directory-r5.csv').open('w',newline='') as f:
 wr=csv.writer(f,lineterminator='\n');wr.writerow(['theme','width','main_height','minimum_opaque_text_contrast','contrast_failures']);wr.writerows(rows)
assert all(x[-1]=='[]' for x in rows),rows
print('Directory',len(rows),'PASS')
