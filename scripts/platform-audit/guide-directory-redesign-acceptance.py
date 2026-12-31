#!/usr/bin/env python3
"""Verify directory-specific accessibility, responsiveness, search/print and new-game discoverability."""
from pathlib import Path
from urllib.parse import urljoin
import csv,functools,http.server,json,os,re,threading
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
catalog=json.loads((SITE/'simulators/catalog.json').read_text())['entries']
games=[x for x in catalog if x['type']=='Lean Game']
labs=[x for x in catalog if x['type'] in ('Engineering Lab','Management simulator')]
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
def ratio(rgb,bg):
 def lum(s):
  a=[int(x)/255 for x in re.findall(r'\d+',s)[:3]]
  return sum(w*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for w,v in zip((.2126,.7152,.0722),a))
 a,b=sorted((lum(rgb),lum(bg)));return (b+.05)/(a+.05)
rows=[];landing=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 for theme in ('light','dark'):
  for url,items in [('/lean-games/help.html',games),('/learning-hub/engineering-lab/help.html',labs)]:
   p=b.new_page(viewport={'width':1909,'height':966});p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort());errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(base+url+'?theme='+theme,wait_until='domcontentloaded');p.locator('#sg-query').wait_for();assert p.locator('.guide-card').count()==len(items)
   assert p.locator('nav.nav').count()==1 and p.locator('.nav .themetoggle').count()==1
   for e in items:
    card=p.locator('[data-guide-id="'+e['id']+'"]');links=card.locator('.guide-links a').evaluate_all('(xs)=>xs.map(x=>x.getAttribute("href"))')
    assert [urljoin(base+url,x) for x in links]==[base+e['guide']['url'],base+e['url']],(e['id'],links)
   if url=='/lean-games/help.html':
    assert p.locator('.guide-card').first.get_attribute('data-guide-id')=='kanban-supermarket'
    assert p.locator('.guide-card').nth(1).get_attribute('data-guide-id')=='standardized-work-twi'
   for width in (320,390,768,983,1440,1653,1909,1920):
    p.set_viewport_size({'width':width,'height':966});p.wait_for_timeout(35)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,url,width)
    assert p.evaluate('document.documentElement.dataset.theme==="light"')==(theme=='light')
    colors=p.locator('.sg-card-description').evaluate_all('(xs)=>xs.map(x=>[getComputedStyle(x).color,getComputedStyle(x.closest(".sg-card")).backgroundColor])')
    cr=min(ratio(a,z) for a,z in colors);assert cr>=4.5,(theme,url,width,cr)
    assert p.locator('.sg-card .sg-action').evaluate_all('(xs)=>xs.every(x=>x.getBoundingClientRect().height>=43)')
    rows.append([url,theme,width,len(items),round(cr,2),'PASS'])
    if width==1909 and url=='/lean-games/help.html':p.screenshot(path='/tmp/pk-guide-readability-final-'+theme+'.png')
   p.locator('#sg-query').fill('Kanban' if len(items)==12 else 'Precision');assert p.locator('.guide-card:visible').count()>=1
   p.locator('#sg-clear').click();assert p.locator('.guide-card:visible').count()==len(items)
   p.evaluate('()=>{window.testPrint=0;window.print=()=>window.testPrint++}');p.locator('button[data-guide-print]').click();assert p.evaluate('window.testPrint')==1
   p.emulate_media(media='print');assert p.locator('.sg-directory-shot').first.is_hidden();assert p.pdf(prefer_css_page_size=True).startswith(b'%PDF')
   assert not errors,errors;p.close()
  p=b.new_page(viewport={'width':1440,'height':1017});p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort());errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'/lean-games/?theme='+theme,wait_until='domcontentloaded');assert p.locator('.lg-card').count()==12
  assert p.locator('.lg-card').first.get_attribute('href')=='/lean-games/kanban-supermarket/'
  assert p.locator('.lg-card').nth(1).get_attribute('href')=='/lean-games/standardized-work-twi/'
  assert p.locator('.lg-new-release a').count()==2
  for width in (320,390,768,983,1440,1653,1909,1920):
   p.set_viewport_size({'width':width,'height':1017});p.wait_for_timeout(40)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,width)
   assert p.locator('.lg-new-release a').evaluate_all('(xs)=>xs.every(x=>x.getBoundingClientRect().height>=43)')
   landing.append([theme,width,'new cards first, two visible launch links','PASS'])
   if width==1653:p.screenshot(path='/tmp/pk-new-games-top-'+theme+'.png')
  for slug in ('kanban-supermarket','standardized-work-twi'):
   assert p.locator('.lg-new-release a[href="/lean-games/'+slug+'/"]').is_visible()
   p.locator('.lg-new-release a[href="/lean-games/'+slug+'/"]').click();p.wait_for_url(base+'/lean-games/'+slug+'/')
   p.go_back(wait_until='domcontentloaded')
  assert not errors,errors;p.close()
 b.close()
out=ROOT/'docs/platform-audit/new-lean-games'
for fn,head,data in [('guide-directory-contrast.csv',['directory','theme','viewport','cards','minimum_description_contrast','result'],rows),('featured-game-landing.csv',['theme','viewport','check','result'],landing)]:
 with (out/fn).open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(head);wr.writerows(data)
print('PASS',len(rows),'directory cases, minimum contrast',min(x[4] for x in rows),'and',len(landing),'featured landing cases; actual launch, search and print actions.')
