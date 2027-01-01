"""Release 6 navigation: actual browser interactions at nine widths and both themes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading,json,csv,urllib.parse
ROOT=Path(__file__).resolve().parents[2]; PUBLIC=ROOT/'praisekoobee-github-pages'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(PUBLIC)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
widths=[320,375,390,430,768,1024,1366,1440,1920]
routes=['/','/about/','/advisory/','/frameworks/','/learning-hub/','/simulators/','/leadership-case-studies/','/dashboard/','/learning-hub/articles/','/lean-sensei/standard-work/']
results=[]
def open_page(page,url):
 page.goto(base+url,wait_until='domcontentloaded')
 page.wait_for_selector('.nav[data-pk-nav-enhanced]',state='attached')
 page.wait_for_selector('#dd-method.pk-nav-grouped',state='attached')
 page.evaluate('document.fonts.ready')
def fit(page):
 return page.evaluate("""()=>{const nav=document.querySelector('.nav'),wrap=nav.querySelector('.wrap'),edge=wrap.getBoundingClientRect(),sty=getComputedStyle(wrap);
 const l=edge.left+parseFloat(sty.paddingLeft), r=edge.right-parseFloat(sty.paddingRight);
 const rs=[...wrap.querySelectorAll(':scope>a,:scope>button,:scope>ul>li')].map(x=>x.getBoundingClientRect()).filter(r=>r.width&&r.height).sort((a,b)=>a.left-b.left);
 return {valid:rs.every((x,i)=>x.left>=l-2&&x.right<=r+2&&(!i||x.left>=rs[i-1].right-2)),compact:nav.hasAttribute('data-pk-nav-compact'),overflow:document.documentElement.scrollWidth>innerWidth+1}}""")
def verify_menu(page,width):
 nav=page.locator('#navtoggle'); small=nav.is_visible()
 for k,expected in [('method',3),('hub',3),('simulators',3),('insights',2)]:
  panel=page.locator(('#m-' if small else '#dd-')+k)
  assert panel.locator('.mh' if small else '.dh').count()==expected
  if small:
   nav.click()
   if page.locator('.pk-coach-launch').count(): assert not page.locator('.pk-coach-launch').is_visible(), 'chat overlaps menu'
   btn=page.locator(f'#menu button[aria-controls="m-{k}"]')
   if btn.get_attribute('aria-expanded')=='false': btn.click()
   assert panel.locator('a').first.is_visible()
   page.keyboard.press('Escape');assert nav.get_attribute('aria-expanded')=='false'
  else:
   btn=page.locator(f'.nav button[aria-controls="dd-{k}"]')
   btn.focus();btn.press('ArrowDown')
   assert panel.locator('a').first.is_visible()
   assert panel.locator('a').first.evaluate('a=>a===document.activeElement')
   box=panel.bounding_box();assert box['x']>=-1 and box['x']+box['width']<=width+1,(width,k,box)
   page.keyboard.press('Escape');assert btn.get_attribute('aria-expanded')=='false'
  hrefs=panel.locator('a').evaluate_all('(as)=>as.map(a=>a.getAttribute("href"))')
  assert len(hrefs)==len(set(hrefs)),(k,hrefs)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=str(ROOT.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 for theme in ['dark','light']:
  for width in widths:
   ctx=browser.new_context(viewport={'width':width,'height':850})
   ctx.add_init_script(f"localStorage.setItem('pk-theme','{theme}')")
   page=ctx.new_page()
   for url in routes:
    open_page(page,url)
    d=fit(page)
    assert d['valid'],(theme,width,url,d)
    # This script is scoped to nav fit, and separately reports any unrelated content overflow for the later full responsive phase.
    results.append([theme,width,url,d['compact'],d['overflow'],'PASS'])
   open_page(page,'/')
   verify_menu(page,width)
   # Both desktop and mobile include identical group destinations, regardless of viewport.
   for k in ['method','hub','simulators','insights']:
    def links(prefix):return page.locator('#'+prefix+'-'+k+' a').evaluate_all('(as)=>as.map(a=>a.getAttribute("href")).sort()')
    assert links('dd')==links('m'),k
   ctx.close()
   print(theme,width,'PASS',flush=True)
 ctx=browser.new_context(viewport={'width':1440,'height':900});page=ctx.new_page();open_page(page,'/')
 links=page.locator('.nav a[href],#menu a[href]').evaluate_all('(as)=>[...new Set(as.map(a=>a.getAttribute("href")).filter(h=>h?.startsWith("/")))]')
 for href in links:
  parsed=urllib.parse.urlsplit(href);path=parsed.path;anchor=parsed.fragment
  target=PUBLIC/path.lstrip('/')
  if target.is_dir():target=target/'index.html'
  assert target.is_file(),href
  assert page.request.get(base+path).ok,href
 print(len(links),'nav destinations HTTP 200',flush=True)
 # The frozen game stays out of runtime editorial grouping.
 page.goto(base+'/lean-games/takt-time-challenge/',wait_until='domcontentloaded')
 assert page.locator('.pk-nav-grouped').count()==0
 ctx.close();browser.close()
with Path(__import__('os').environ.get('PK_NAV_RESULT_PATH',str(ROOT/'docs/transformation-20261231/navigation-r6.csv'))).open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['theme','width','route','compact','content-overflow','nav-fit']);w.writerows(results)
print(len(results),'responsive nav checks verified')
