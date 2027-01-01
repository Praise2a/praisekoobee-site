#!/usr/bin/env python3
"""Source-faithful font/photo checks, progressive editorial 3D WebGL/fallback, responsive image."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,csv,hashlib,json,os,re,subprocess
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages';OUT=ROOT/'docs/transformation-20261231'
metadata=json.loads((OUT/'editorial-fonts-r7-assets.json').read_text())
paths=list(csv.DictReader((OUT/'editorial-fonts-r7-pages.csv').open()))
assert len(paths)==307
for row in paths:
 f=SITE/row['path'];s=f.read_text()
 assert '/fonts/'+row['new local stylesheet']+'?v=r7' in s,row['path']
 assert row['existing source font CSS'] not in s,row['path']
 assert not row['path'].startswith('lean-games/takt-time-challenge/')
for url,a in metadata['assets'].items():
 b=(SITE/a['local'].lstrip('/')).read_bytes();assert b[:4]==b'wOF2' and len(b)==a['bytes'] and hashlib.sha256(b).hexdigest()==a['sha256']
assert subprocess.run(['git','diff','--quiet','b849065','--','praisekoobee-github-pages/lean-games/takt-time-challenge'],cwd=ROOT).returncode==0
for file,count in [('editorial-fonts.css',43),('editorial-fonts-certificate.css',49)]:
 s=(SITE/'fonts'/file).read_text();assert len(re.findall('@font-face',s))==count and 'fonts.gstatic.com' not in s
 assert len(re.findall('font-display: swap',s))==count
assert hashlib.sha256((SITE/'img/praise-koobee-portrait-3.jpg').read_bytes()).hexdigest()=='8d8007aaa385426c9edef22f8946fa3fb5295ce23d210cb8c806d49b661d1cb2'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
BROWSER=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium'))
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=BROWSER,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 for route in ['/','/learning-hub/','/frameworks/','/lean-sensei/','/six-sigma-sensei/','/lean-games/5s-workplace/']:
  for theme in ['dark','light']:
   c=b.new_context(viewport={'width':390,'height':850})
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=c.new_page();requests=[];p.on('request',lambda r:requests.append(r.url));p.goto(base+route+'?theme='+theme,wait_until='domcontentloaded')
   p.evaluate("""async()=>{await document.fonts.load('400 20px "Cormorant Garamond"','Practice Ž');await document.fonts.load('500 20px "IBM Plex Sans"','Practice Ž');await document.fonts.ready}""")
   if route=='/six-sigma-sensei/':p.evaluate("""async()=>{await document.fonts.load('400 20px "Great Vibes"','Certificate')}""")
   assert not any('fonts.googleapis.com' in u or 'fonts.gstatic.com' in u for u in requests),route
   assert p.evaluate("""()=>document.fonts.check('400 20px "Cormorant Garamond"')&&document.fonts.check('500 20px "IBM Plex Sans"')""")
   assert any('/fonts/editorial/' in u for u in requests)
   assert p.evaluate('document.documentElement.scrollWidth-innerWidth')<=1,(route,theme)
   if route=='/':
    img=p.locator('.pk-heroph img');assert img.evaluate('e=>e.currentSrc').endswith('-240.jpg')
    img.evaluate('e=>e.decode()');assert img.evaluate('e=>e.complete&&e.naturalWidth>0')
    assert p.locator('.pk-funnel').first.is_visible()
    assert not any('/vendor/three/' in u for u in requests)
    p.locator('.pk-fwrap').first.scroll_into_view_if_needed();p.wait_for_timeout(200)
    assert p.locator('.pk-funnel').first.is_visible()
    assert not any('/vendor/three/' in u for u in requests)
   rows.append([route,theme,390,'self-hosted font variants + source-preserved layout','PASS']);c.close()
 # No JS: original SVG and static links visible.
 c=b.new_context(java_script_enabled=False,viewport={'width':390,'height':850});p=c.new_page();p.goto(base+'/#method');assert p.locator('.pk-funnel').first.is_visible();assert p.locator('canvas.pk-f3d').first.is_hidden();assert p.locator('#method a[href="/frameworks/"]').count()>=1
 rows.append(['/#method','default',390,'no-JS SVG and original links','PASS']);c.close();b.close()
 # Actual software WebGL2. Lazy initial home load, scrolling and keyboard focus.
 b=pw.chromium.launch(executable_path=BROWSER,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for width in [390,1440]:
  for route in ['/','/frameworks/','/#method']:
   c=b.new_context(viewport={'width':width,'height':850});c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=c.new_page();requests=[];errors=[];p.on('request',lambda r:requests.append(r.url));p.on('pageerror',lambda e:errors.append(str(e)));p.goto(base+route,wait_until='domcontentloaded')
   if route=='/':
    assert p.locator('.pk-funnel').first.is_visible()
    p.wait_for_timeout(400);assert not any('/vendor/three/' in u for u in requests)
   box0=p.locator('.pk-fwrap').first.bounding_box()
   p.locator('.pk-fwrap').first.scroll_into_view_if_needed()
   p.wait_for_function("document.querySelector('.pk-map').classList.contains('has3d')",timeout=25000)
   canvas=p.locator('canvas.pk-f3d').first;assert canvas.is_visible() and canvas.evaluate("e=>e.getContext('webgl2')!==null")
   box1=p.locator('.pk-fwrap').first.bounding_box()
   assert abs(box1['height']-box0['height'])<=1 and abs(box1['width']-box0['width'])<=1,(route,width,box0,box1)
   canvas.focus();canvas.press('ArrowRight');canvas.press('ArrowLeft');canvas.press('Home')
   p.locator('.pk-map .pk-fw').nth(4).focus();assert p.locator('.pk-map').first.get_attribute('data-focus')=='-0.33,-0.06'
   assert not errors,errors
   rows.append([route,'default',width,'actual WebGL2 lazy/anchor, keyboard, reserved geometry','PASS']);c.close()
 b.close()
with (OUT/'performance-visual-r7.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['route','theme','width','check','result']);w.writerows(rows)
print('PASS',len(rows),'visual/asset checks; 307 exact head substitutions, 22 source-identical WOFF2 files, frozen Takt unchanged.')
