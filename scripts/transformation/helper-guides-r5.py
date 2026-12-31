#!/usr/bin/env python3
"""Every named guide, actual discovery controls, native course / lab links.
Uses isolated guest Chromium, no real user records or production writes."""
from pathlib import Path
from urllib.parse import urlsplit,urljoin,unquote
import csv,functools,http.server,json,os,threading
from lxml import html
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
E=json.loads((SITE/'simulators/catalog.json').read_text())['entries']
assert len(E)==35 and len({e['guide']['url'] for e in E})==len(E)
GAME_COUNT=sum(e['type']=='Lean Game' for e in E)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,source,outputfile):
  try:super().copyfile(source,outputfile)
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(SITE)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
def file(path):
 p=SITE/unquote(path).lstrip('/');return p/'index.html' if p.is_dir() else p
def local_links(path):
 d=html.fromstring(file(path).read_bytes())
 for href in d.xpath('//a/@href'):
  url=urlsplit(urljoin('https://praisekoobee.com'+path,href))
  if url.scheme=='https' and url.netloc=='praisekoobee.com':
   assert file(url.path).exists(),(path,href)
 return d
for e in E:
 g=local_links(e['guide']['url']);assert g.xpath('//h1'),e['id']
 assert file(urlsplit(e['url']).path).is_file()
 assert g.xpath('//a[contains(@href,"/simulators/guides/")]'),e['id']
idx=json.loads((SITE/'search/search-index.json').read_text());records={x['u']:x for x in idx['entries']}
for e in E:assert records[e['guide']['url']]['t']=='Help guide'
sitemap=(SITE/'sitemap.xml').read_text()
assert all('<loc>https://praisekoobee.com'+e['guide']['url']+'</loc>' in sitemap for e in E)
rows=[];links=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 def ready(p,url):
  r=p.goto(base+url,wait_until='domcontentloaded',timeout=30000);assert r.ok,(url,r.status)
 def viewport(p):return p.evaluate('({w:innerWidth,body:document.documentElement.scrollWidth})')
 for theme in ('light','dark'):
  for width in (320,390,983,1440):
   c=b.new_context(viewport={'width':width,'height':900})
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   ready(p,'/simulators/guides/?theme='+theme)
   assert p.locator('[data-guide-id]').count()==len(E)
   assert p.locator('.sg-group').count()==4
   assert p.locator('#sg-query').is_visible()
   assert viewport(p)['body']<=width+1,(theme,width,'directory',viewport(p))
   p.locator('#sg-query').fill('ReliabilityWorks');assert p.locator('[data-guide-id]:visible').count()==1
   p.locator('#sg-clear').click();assert p.locator('[data-guide-id]:visible').count()==len(E)
   if width==1440 and theme=='dark':p.screenshot(path='/tmp/pk-all-guides-directory.png')
   for e in E:
    url=e['guide']['url'];errors.clear();ready(p,url+'?theme='+theme)
    p.locator('h1').first.wait_for()
    if e['id']=='reliabilityworks':p.locator('.rw-guide-screen').first.wait_for()
    assert (len(p.locator('body').inner_text())>900),(e['id'],'empty')
    dim=viewport(p);assert dim['body']<=width+2,(e['id'],theme,width,dim)
    assert not errors,(e['id'],theme,width,errors)
    if e['type']=='Embedded simulator':
     assert p.locator('.sg-chapter').count()>=4
     assert p.locator('.sg-actions a[href="'+e['url']+'"]').count()==2
     assert p.locator('.sg-toc a[href^="#guide-"]').count()==p.locator('.sg-chapter').count()
     if width==1440 and theme=='light':
      p.evaluate('()=>{window.__print=0;window.print=()=>window.__print++}')
      p.locator('button[data-guide-print]').first.click();assert p.evaluate('window.__print')==1
      p.emulate_media(media='print');assert not p.locator('.sg-toc').is_visible()
      assert p.pdf(prefer_css_page_size=True).startswith(b'%PDF')
      p.emulate_media(media='screen')
    rows.append([e['id'],theme,width,url,'PASS'])
   print('Guide renders',theme,width,len(E),'PASS',flush=True);c.close()
 # Shared dropdown links on current home, catalogs and non-core editorial page.
 for width in (390,1440):
  c=b.new_context(viewport={'width':width,'height':900})
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=c.new_page()
  for path in ['/','/about/','/frameworks/','/learning-hub/','/simulators/','/lean-games/','/learning-hub/engineering-lab/','/lean-sensei/','/six-sigma-sensei/','/dashboard/','/search/','/library/industry-metrics/']:
   ready(p,path)
   p.locator('.nav .themetoggle').wait_for()
   if p.locator('#navtoggle').is_visible():
    p.locator('#navtoggle').click()
    p.locator('#menu button[aria-controls="m-simulators"]').click();dest=p.locator('#m-simulators a[href="/simulators/guides/"]')
   else:
    p.locator('.nav .caret[aria-controls="dd-simulators"]').focus();p.keyboard.press('ArrowDown');dest=p.locator('#dd-simulators a[href="/simulators/guides/"]')
   assert dest.count()==1 and dest.is_visible(),(path,width)
   dest.click();p.wait_for_url(base+'/simulators/guides/')
   links.append([path,width,'Simulators dropdown','PASS'])
  # Hub dropdown guide link too; direct page navigation proves it is actionable.
  ready(p,'/')
  if p.locator('#navtoggle').is_visible():
   p.locator('#navtoggle').click();p.locator('#menu button[aria-controls="m-hub"]').click();dest=p.locator('#m-hub a[href="/simulators/guides/"]')
  else:
   p.locator('.nav .caret[aria-controls="dd-hub"]').focus();p.keyboard.press('ArrowDown');dest=p.locator('#dd-hub a[href="/simulators/guides/"]')
  assert dest.is_visible();dest.click();p.wait_for_url(base+'/simulators/guides/');links.append(['/',width,'Learning Hub dropdown','PASS'])
  # Every card in every primary directory has the exact guide destination.
  ready(p,'/simulators/')
  for e in E:
   card=p.locator('[data-sim-id="'+e['id']+'"]')
   assert card.locator('a.sim-help-guide').get_attribute('href')==e['guide']['url']
  ready(p,'/lean-games/');assert p.locator('a.lg-guide-card-link').count()==GAME_COUNT
  ready(p,'/lean-games/help.html');assert p.locator('.guide-card').count()==GAME_COUNT
  ready(p,'/learning-hub/engineering-lab/help.html');assert p.locator('.guide-card').count()==13
  ready(p,'/lean-sensei/');assert p.locator('a.pk-course-guide-link').count()==12
  links.append(['four directories',width,'All cards exact links','PASS'])
  # Each native free simulator has a separate guide link; opening it does not
  # navigate away, mark a lesson or mutate a seeded unrelated record.
  for e in [x for x in E if x['type']=='Embedded simulator']:
   ready(p,e['url']);a=p.locator('a.pk-course-guide-link[href="'+e['guide']['url']+'"]')
   assert a.get_attribute('href')==e['guide']['url'] and a.is_visible()
   p.evaluate('localStorage.setItem("pk-guide-qa-fixture","unchanged")')
   with p.expect_popup() as popup:a.click()
   guide=popup.value;guide.wait_for_load_state('domcontentloaded')
   assert guide.url==base+e['guide']['url']
   assert p.url==base+e['url'] and p.evaluate('localStorage.getItem("pk-guide-qa-fixture")')=='unchanged'
   guide.close();links.append([e['url'],width,'Native simulator opens separate guide','PASS'])
  # Precision native field guide offers the full guide while preserving native dialog.
  ready(p,'/lean-games/precision-launch/');p.locator('#guide').click()
  a=p.locator('#help a[href="help.html"]');assert a.is_visible()
  with p.expect_popup() as popup:a.click()
  g=popup.value;g.wait_for_load_state('domcontentloaded');assert g.url==base+'/lean-games/precision-launch/help.html'
  g.close();links.append(['/lean-games/precision-launch/',width,'Native Field guide plus standalone','PASS'])
  ready(p,'/search/?q=Takt%20Time%20Challenge&category=Help%20guides')
  p.wait_for_selector('#hx-list a[href="/simulators/guides/takt-time-challenge/"]')
  links.append(['/search/',width,'Site search Help guides category','PASS'])
  c.close();print('Native discovery',width,'PASS',flush=True)
 b.close()
out=ROOT/'docs/transformation-20261231'
out.mkdir(exist_ok=True)
for f,head,data in [('guide-render-r5.csv',['app','theme','viewport','guide','result'],rows),('guide-entry-links-r5.csv',['page','viewport','action','result'],links)]:
 with (out/f).open('w',newline='') as h:
  w=csv.writer(h,lineterminator='\n');w.writerow(head);w.writerows(data)
print('PASS',len(rows),'guide renders /',len(links),'actual discovery routes; all',len(E),'source links, search and sitemap checks.')
