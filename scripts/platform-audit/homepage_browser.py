from pathlib import Path
from playwright.sync_api import sync_playwright
import os,http.server,threading,functools,csv
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(s.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 out=[]
 for theme in ['dark','light']:
  for width in [320,375,390,430,768,1024,1366,1440,1920]:
   c=b.new_context(viewport={'width':width,'height':844 if width<1024 else 900});p=c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)));p.goto(base+'/?theme='+theme,wait_until='domcontentloaded');p.wait_for_timeout(200)
   assert p.locator('#h-hero').inner_text()=='Strategy that reaches the shift that runs it.'
   assert p.locator('.pk-metrics b').all_inner_texts()==['8','1,200+','$20M+','8']
   assert p.locator('.pk-metnote').inner_text()=='These achievements reflect my leadership experience at a Canadian steel and tubular manufacturer. Financial savings were reported by Finance.'
   assert p.locator('.pk-paths .pk-path').count()==(3 if p.locator('.pk-home-destinations').count() else 4)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   primary=p.locator('.pk-hero .cta .btn-solid').bounding_box();portrait=p.locator('.pk-heroph').bounding_box()
   if width<=820:
    assert primary['y']+primary['height']<844,(theme,width,primary)
    assert primary['y']<portrait['y'] and primary['height']>=44,(theme,width)
   for link in p.locator('.pk-hero .cta a, .pk-hero-learning a,.pk-paths .pk-path').all():
    target=link.get_attribute('href');assert p.request.get(base+target.split('#')[0]).ok if target.startswith('/') else p.locator(target).count()==1,target
   # Preserve original primary contact action target. Exercise actual navigation and return on representative widths.
   if width in (390,1440):
    p.screenshot(path=f'/tmp/pk-home-after-{theme}-{width}.png')
    p.locator('.pk-hero-learning a').first.click();assert '/learning-hub/' in p.url
    p.go_back();assert p.locator('#h-hero').is_visible()
   assert not errs,errs
   out.append([theme,width,round(primary['y']),round(primary['height']),round(portrait['y']),0])
   print(theme,width,'PASS',out[-1],flush=True);c.close()
 b.close()
 with open('/tmp/pk-home-qa.csv','w',newline='') as f:
  wr=csv.writer(f);wr.writerow(['theme','width','primary_cta_top','primary_cta_height','portrait_top','page_errors']);wr.writerows(out)
