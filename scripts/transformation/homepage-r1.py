from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,functools,subprocess,os,json,time
from lxml import html
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
baseline=subprocess.check_output(['git','show','9fd5cfe:praisekoobee-github-pages/index.html'])
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/__baseline'):
   self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers();self.wfile.write(baseline);return
  return super().do_GET()
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(s.server_port)
records=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=str((root.parent.parent/'browser-bin/chromium').resolve()),args=['--no-sandbox','--disable-webgl'])
 for theme in ['dark','light']:
  for width in [320,375,390,430,768,1024,1366,1440,1920]:
   h=850 if width<1024 else 900
   c=b.new_context(viewport={'width':width,'height':h}); c.add_init_script("localStorage.setItem('pk-theme',"+json.dumps(theme)+")")
   p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   if width==390:
    p.goto(base+'/__baseline',wait_until='domcontentloaded');p.wait_for_timeout(200);before=p.evaluate('document.documentElement.scrollHeight')
   p.goto(base+'/?theme='+theme,wait_until='domcontentloaded');p.wait_for_timeout(250)
   assert p.locator('#h-hero').inner_text()=='Strategy that reaches the shift that runs it.'
   assert p.locator('.pk-metrics b').all_inner_texts()==['8','1,200+','$20M+','8']
   assert p.locator('.pk-metnote').inner_text()=='These achievements reflect my leadership experience at a Canadian steel and tubular manufacturer. Financial savings were reported by Finance.'
   assert p.locator('.pk-home-destinations .pk-path').count()==3
   assert p.locator('main > section').count()==8
   assert p.locator('#method .pk-fw').count()==8
   assert p.locator('.pk-home-gates li').count()==6
   assert p.locator('.pk-home-simulations>.wrap>.pk-sim-grid article').count()==4
   assert p.locator('#enquireform').count()==1 and p.locator('#signupform').count()==1
   dims=p.evaluate('({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,theme:document.documentElement.getAttribute("data-theme"), main:document.querySelector("main").getBoundingClientRect().height})')
   assert dims['width']<=width+1,(theme,width,dims)
   primary=p.locator('.pk-hero .cta .btn-solid').bounding_box();portrait=p.locator('.pk-heroph').bounding_box()
   if width<=820:
    assert primary['y']+primary['height']<h,(theme,width,primary)
    assert primary['y']<portrait['y'] and primary['height']>=44,(theme,width)
   if width in (390,1440):
    for im in p.locator(".pk-home-simulations>.wrap>.pk-sim-grid img").all():
     im.scroll_into_view_if_needed();assert im.evaluate("e=>e.complete&&e.naturalWidth>0") or p.wait_for_function("Array.from(document.querySelectorAll('.pk-home-simulations>.wrap>.pk-sim-grid img')).some(i=>i.complete&&i.naturalWidth>0)")
    p.locator(".pk-home-bio-portrait img").scroll_into_view_if_needed();p.wait_for_timeout(150)
    bb=p.locator(".pk-home-bio-portrait img").bounding_box();assert abs(bb['height']/bb['width']-901/720)<0.03,bb
    p.evaluate("window.scrollTo(0,0)")
    p.screenshot(path=f'/tmp/transformation-home-{theme}-{width}.png',full_page=True)
    p.locator('#method .pk-fw').nth(4).focus();assert p.locator('.pk-detail h3').inner_text().startswith('G2 Readiness Filter')
    p.locator('#method .pk-fw').nth(7).focus();assert p.locator('.pk-detail h3').inner_text()=='SCALE'
    p.locator('details#learning-hub > summary').click();assert p.locator('.lean-picker').is_visible()
    p.locator('.lean-picker details summary').click();assert p.locator('.lean-picker a[href="/lean-games/takt-time-challenge/"]').is_visible()
    p.locator('details#learning-hub > summary').click()
    p.locator('details#home-credentials > summary').click();assert p.locator('#credentials').is_visible()
    p.locator('details#home-credentials > summary').click()
    p.locator('details').filter(has=p.locator('#shift-preview')).locator('summary').first.click();p.wait_for_timeout(100)
    if p.locator('#shift-preview').is_visible():
     assert p.locator('#change-time').is_visible()
     val=p.locator('[data-good]').inner_text();p.locator('#change-time').fill('20');assert p.locator('[data-good]').inner_text()!=val
    p.goto(base+'/#contact');p.wait_for_timeout(250)
    assert p.locator('#contact').is_visible()
    p.locator('#enquireform button').click();assert p.locator('#enquiremsg').is_visible()
    p.goto(base+'/#credentials');p.wait_for_timeout(100);assert p.locator('#credentials').is_visible()
    p.goto(base+'/?theme='+theme);p.wait_for_timeout(100)
    p.locator('.pk-hero-learning a').first.click();assert '/learning-hub/' in p.url
   assert not errors,(theme,width,errors)
   print(theme,width,'PASS',dims,'CTA',round(primary['y']), 'baseline',before if width==390 else '-',flush=True)
   records.append({'theme':theme,'width':width,'height':h,'document_height':dims['height'],'screens':round(dims['height']/h,2),'baseline':before if width==390 else None,'cta_top':round(primary['y'])})
   c.close()
 b.close()
Path('/tmp/transformation-home-qa.json').write_text(json.dumps(records,indent=2))
# Verify links and IDs from original main preserved; added links all resolve to real targets.
old=html.fromstring(baseline);new=html.fromstring((root/'index.html').read_bytes())
for tag,attr in [('a','href'),('img','src')]:
 a=set(old.xpath('//main//'+tag+'/@'+attr));z=set(new.xpath('//main//'+tag+'/@'+attr));assert not a-z,(tag,a-z)
assert not set(old.xpath('//main//*[@id]/@id'))-set(new.xpath('//main//*[@id]/@id'))
for v in set(new.xpath('//main//a/@href')):
 if v.startswith('#'):assert new.xpath('//*[@id=$id]',id=v[1:]),v
 elif v.startswith('/'):
  a=v.split('#')[0].split('?')[0];file=root/a.lstrip('/')
  assert file.exists(),v
print('All original main links and image paths and IDs retained; all local paths valid.')
