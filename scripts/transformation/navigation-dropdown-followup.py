from pathlib import Path
from playwright.sync_api import sync_playwright
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import threading, json
ROOT=Path(__file__).resolve().parents[2];PUBLIC=ROOT/'praisekoobee-github-pages'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(PUBLIC)));threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=str(ROOT.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 cases=[]; errors=[]
 for theme in ['light','dark']:
  for width in [320,390,768,1240,1366,1440,1920]:
   ctx=b.new_context(viewport={'width':width,'height':850});ctx.add_init_script(f"localStorage.setItem('pk-theme','{theme}')")
   page=ctx.new_page()
   for route in ['/','/about/','/learning-hub/','/simulators/','/dashboard/','/lean-sensei/standard-work/']:
    page.goto(f'http://127.0.0.1:{server.server_port}'+route,wait_until='domcontentloaded')
    page.wait_for_selector('#dd-method.pk-nav-grouped',state='attached');page.evaluate('document.fonts.ready')
    small=page.locator('#navtoggle').is_visible()
    for k in ['method','hub','simulators','insights']:
     try:
      if small:
       page.locator('#navtoggle').click();button=page.locator(f'#menu button[aria-controls="m-{k}"]')
       if button.get_attribute('aria-expanded')=='false':button.click()
       panel=page.locator('#m-'+k)
       assert panel.locator('a').first.is_visible()
      else:
       button=page.locator(f'.nav button[aria-controls="dd-{k}"]');button.focus();button.press('ArrowDown');panel=page.locator('#dd-'+k)
       assert panel.locator('a').first.is_visible()
       d=panel.evaluate("""el=>{let p=el.querySelector('.dp'),g=p.querySelector('.pk-nav-columns'),pr=p.getBoundingClientRect(),gr=g.getBoundingClientRect(),r=el.getBoundingClientRect();return {display:getComputedStyle(p).display,panel:pr.width,grid:gr.width,ratio:gr.width/pr.width,left:r.left,right:r.right,cols:[...g.children].map(c=>c.getBoundingClientRect().width),minText:Math.min(...[...g.querySelectorAll('a b,a small')].map(a=>a.getBoundingClientRect().width))}}""")
       assert d['display']=='block' and d['ratio']>.92 and min(d['cols'])>=185 and d['minText']>=130 and d['left']>=-1 and d['right']<=width+1,d
       if route=='/' and width==1440 and theme=='light':page.screenshot(path='/tmp/menu-'+k+'.png')
      cases.append([theme,width,route,k,'compact' if small else 'desktop','PASS'])
     except Exception as e: errors.append([theme,width,route,k,str(e)]);print('FAIL',errors[-1],flush=True)
     finally: page.keyboard.press('Escape')
   ctx.close()
 print('PASS',len(cases),'FAIL',len(errors));Path('/tmp/nav-fix-results.json').write_text(json.dumps({'cases':cases,'errors':errors},indent=2));assert not errors
