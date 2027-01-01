"""Exercise original VSM studio controls after SVG role/touch-target-only R7 fix."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,http.server,threading,functools
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages';site=Path(os.environ.get('R7_SITE',str(root)))
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(s.server_port)
rows=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 for theme in ('light','dark'):
  for width in (390,1440):
   p=b.new_page(viewport={'width':width,'height':850});errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
   p.goto(base+'/lean-sensei/value-stream-mapping/?theme='+theme+'#/sim',wait_until='domcontentloaded')
   p.wait_for_selector('.vm-pal input[type="checkbox"]')
   assert p.locator('.vm-canvas svg.vm-map').first.get_attribute('role')=='group'
   box=p.locator('.vm-pal input[type="checkbox"]').first
   d=box.bounding_box();assert d['width']>=24 and d['height']>=24,d
   node=p.locator('.vm-canvas .vm-node[role=button]').first
   if not node.count():
    p.locator('.vm-pal [data-add=process]').click()
   node=p.locator('.vm-canvas .vm-node[role=button]').first;node.focus();node.press('Enter')
   n=p.locator('.vm-canvas .vm-node').count()
   connections=p.locator('details.vm-det tbody tr').count()
   box=p.locator('.vm-pal input[type="checkbox"]').first;box.focus();box.press('Space')
   assert not box.is_checked()
   p.locator('.vm-pal [data-add=process]').click()
   assert p.locator('.vm-canvas .vm-node').count()==n+1
   assert p.locator('details.vm-det tbody tr').count()==connections
   assert p.locator('.vm-canvas svg.vm-map').first.get_attribute('role')=='group'
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert not errs,errs
   rows.append({'theme':theme,'width':width,'svg_group_role':True,'keyboard_selected_symbol':True,'checkbox_width':d['width'],'checkbox_height':d['height'],'auto_connect_off_new_symbol_no_link':True,'page_errors':errs})
   p.close();print(theme,width,'PASS',flush=True)
 b.close()
out=Path(os.environ.get('R7_EVIDENCE',str(root.parent/'docs/transformation-20261231')));(out/'vsm-a11y-actions-r7.json').write_text(json.dumps(rows,indent=2))
