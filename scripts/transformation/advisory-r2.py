"""Advisory Phase 4 regression. Local read-only browser, no submission."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from lxml import html
import http.server, threading, functools, subprocess, json, os
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
old=html.fromstring(subprocess.check_output(['git','show','80bb511:praisekoobee-github-pages/advisory/index.html']))
new=html.fromstring((root/'advisory/index.html').read_bytes())
assert not set(old.xpath('//main//*[@id]/@id'))-set(new.xpath('//main//*[@id]/@id'))
assert not set(old.xpath('//main//a/@href'))-set(new.xpath('//main//a/@href'))
assert new.xpath('//main/section/@id')==['intro','where-to-start','services','evidence','engagement','how-i-work','enquire']
for href in set(new.xpath('//main//a/@href')):
 if href.startswith('/'):
  route,*fragment=href.split('#'); path=root/route.lstrip('/')
  assert path.exists(),href
  if fragment:
   index=path/'index.html' if path.is_dir() else path
   assert html.parse(str(index)).xpath('//*[@id=$id]',id=fragment[0]),href
 elif href.startswith('#'): assert new.xpath('//*[@id=$id]',id=href[1:]),href
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_address[1]}'
widths=[320,375,390,430,768,1024,1366,1440,1920]
results=[]
chromium=os.environ.get('CHROMIUM',str(root.parents[1]/'browser-bin/chromium'))
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=chromium,args=['--no-sandbox','--disable-dev-shm-usage'])
 for theme in ['light','dark']:
  for width in widths:
   c=browser.new_context(viewport={'width':width,'height':850},device_scale_factor=1,reduced_motion='reduce')
   page=c.new_page(); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
   page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(base) else route.abort())
   page.goto(base+'/advisory/?theme='+theme,wait_until='domcontentloaded');page.wait_for_timeout(130)
   loc=page.locator
   assert loc('#intro h1').is_visible()
   def measure():
    dims=page.evaluate('''()=>({scroll:document.documentElement.scrollWidth, viewport:innerWidth, main:document.querySelector('main').getBoundingClientRect().height, total:document.documentElement.scrollHeight})''')
    assert dims['scroll']<=width+1,(theme,width,dims)
    return dims
   dims=measure()
   if width==390: assert 7<=dims['main']/850<=9,(theme,dims)
   # Contrast of the two editorial hero headings against actual intro surface.
   ratios=page.evaluate(r'''()=>{const rgb=v=>v.match(/[\d.]+/g).slice(0,3).map(x=>Number(x)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);const lum=v=>rgb(v).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);const bg=lum(getComputedStyle(document.querySelector('#intro')).backgroundColor);return ['#intro h1','#intro h1 em'].map(q=>{const fg=lum(getComputedStyle(document.querySelector(q)).color);return (Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)})}''')
   assert min(ratios)>=4.5,(theme,width,ratios)
   for i in range(6):
    details=loc('.adv-route').nth(i); details.locator('summary').click()
    assert details.get_attribute('open') is not None
    assert loc('.adv-route[open]').count()==1
    details.locator('dt').all_text_contents()
    assert details.locator('dt').count()==5
    assert details.locator('.adv-route__action').is_visible()
    dest=details.locator('.adv-route__action').get_attribute('data-inquiry-area')
    assert dest
    for link in details.locator('dd a').all(): assert link.is_visible()
    measure()
    if width in (390,1440):
     details.locator('.adv-route__action').click();assert loc('#eq-area').input_value()==dest,(theme,width,dest)
   loc('.adv-route[open] summary').click()
   for i in range(3):
    details=loc('#services details').nth(i); details.locator('summary').click();assert details.get_attribute('open') is not None;measure()
    assert details.locator('.adv-det').is_visible()
    details.locator('summary').click()
   assert loc('#engagement .adv-stage-output').count()==4
   if width in [390,1440]:
    page.evaluate('scrollTo(0,0)');page.screenshot(path=f'/tmp/advisory-r2-{theme}-{width}.png',full_page=True)
   if width==390:
    for section in loc('main>section').all():
     print(theme,section.get_attribute('id'),round(section.bounding_box()['height']))
   assert not errors,(theme,width,errors)
   results.append({'theme':theme,'width':width,'main_height':round(dims['main']),'total_height':dims['total'],'main_screens':round(dims['main']/850,2),'total_screens':round(dims['total']/850,2),'challenge_reveals':6,'service_disclosures':3,'hero_contrast':ratios,'js_errors':len(errors)})
   print(theme,width,results[-1],flush=True);c.close()
 browser.close()
server.shutdown()
Path('/tmp/advisory-r2-results.json').write_text(json.dumps(results,indent=2))
print('PASS: 18 theme/width runs; 108 challenge reveals, 54 service disclosures, all original links and main anchors preserved.')
