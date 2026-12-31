#!/usr/bin/env python3
"""Regression for actual header-control intersections, including enlarged text."""
from pathlib import Path
import csv,functools,http.server,os,threading
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
paths=['/','/about/','/advisory/','/frameworks/','/learning-hub/','/simulators/','/search/','/dashboard/','/portfolio/','/lean-games/','/learning-hub/engineering-lab/','/lean-sensei/','/six-sigma-sensei/','/lean-sensei/standard-work/','/six-sigma-sensei/green-belt/','/library/','/library/industry-metrics/','/learning-hub/articles/when-a-good-oee-hides-a-bad-week/']
widths=[320,375,390,430,768,980,983,1024,1099,1100,1200,1239,1240,1280,1366,1440,1600,1920,2560]
rows=[]
def geometry(p):
 return p.evaluate("""()=>{const nav=document.querySelector('.nav[data-pk-nav-enhanced]'),wrap=nav.querySelector('.wrap'),edge=wrap.getBoundingClientRect(),s=getComputedStyle(wrap);const left=edge.left+parseFloat(s.paddingLeft),right=edge.right-parseFloat(s.paddingRight);const items=[...wrap.querySelectorAll(':scope > a,:scope > button,:scope > ul > li')].map(x=>({label:x.querySelector('a.link')?.textContent||x.getAttribute('aria-label')||x.textContent.trim(),r:x.getBoundingClientRect()})).filter(x=>x.r.width>0&&x.r.height>0).sort((a,b)=>a.r.left-b.r.left);let bad=items.filter((x,i)=>x.r.left<left-1||x.r.right>right+1||(i&&x.r.left<items[i-1].r.right-1)).map(x=>x.label);return {compact:nav.hasAttribute('data-pk-nav-compact'),count:items.length,errors:bad,links:items.map(x=>x.label)}}""")
def check(p,path,theme,width,scale):
 p.set_viewport_size({'width':width,'height':900});p.wait_for_timeout(35)
 g=geometry(p);assert not g['errors'],(path,theme,width,scale,g)
 # Menu controls remain accessible and desktop links do not overlap.
 assert p.locator('#navtoggle').is_visible()==g['compact'],(path,g)
 if g['compact']:
  assert p.locator('.pk-search-shortcut').is_visible() and not p.locator('.nav .navcta').is_visible()
 else:
  assert p.locator('.nav .navcta').is_visible() and p.locator('.nav .wrap > ul > li').count()==8
 rows.append([path,theme,width,scale,'compact' if g['compact'] else 'desktop',g['count'],'PASS'])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in ['light','dark']:
  context=b.new_context(viewport={'width':1440,'height':900})
  context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=context.new_page()
  for path in paths:
   p.goto(base+path+'?theme='+theme,wait_until='domcontentloaded')
   p.locator('.nav[data-pk-nav-enhanced] .themetoggle').wait_for()
   p.evaluate('document.fonts.ready')
   for width in widths:check(p,path,theme,width,'100%')
   if path=='/':
    # Enlarged navigation font and forced font substitution reproduce the
    # user's narrow effective layout regardless of display/zoom/device pixel ratio.
    for scale in [1.25,1.5,2]:
     p.evaluate("""scale=>{const root=document.documentElement;root.style.setProperty('font-size',(16*scale)+'px','important');dispatchEvent(new Event('resize'))}""",scale)
     for width in [983,1240,1366,1440,1920,2560]:check(p,path,theme,width,str(scale))
     p.evaluate("document.documentElement.style.removeProperty('font-size');dispatchEvent(new Event('resize'))")
   print(theme,path,'PASS',flush=True)
  p.goto(base+'/?theme='+theme,wait_until='domcontentloaded');p.locator('.nav .themetoggle').wait_for()
  p.set_viewport_size({'width':983,'height':900});p.locator('#navtoggle').click()
  assert p.locator('#menu a.m[href="/dashboard/"]').is_visible()
  assert p.locator('#menu a[data-contact]').is_visible()
  p.locator('#menu button[aria-controls="m-hub"]').click()
  assert p.locator('#m-hub a[href="/simulators/"]').is_visible()
  p.keyboard.press('Escape');assert p.locator('#menu').get_attribute('hidden') is not None
  p.locator('#navtoggle').click();p.set_viewport_size({'width':1920,'height':900});p.wait_for_timeout(100)
  assert p.locator('#menu').get_attribute('hidden') is not None and not p.locator('body').evaluate("(b)=>b.classList.contains('locked')")
  p.locator('.nav .caret[aria-controls="dd-hub"]').focus();p.keyboard.press('ArrowDown');assert p.locator('#dd-hub').is_visible()
  p.keyboard.press('Escape')
  p.locator('.nav .wrap>ul>li>a.link[href="/simulators/"]').click();p.wait_for_url('**/simulators/')
  p.locator('.nav .wrap>ul>li>a.link[href="/dashboard/"]').click();p.wait_for_url('**/dashboard/')
  p.set_viewport_size({'width':983,'height':900});p.locator('.pk-search-shortcut').click();p.wait_for_url('**/search/')
  context.close()
 b.close()
out=root/'docs/platform-audit/nav-fit-regression.csv'
with out.open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['route','theme','width','text_scale','mode','visible_controls','result']);w.writerows(rows)
print(f'PASS {len(rows)} actual header geometry cases; compact/desktop dropdowns, resize, focus, dashboard, simulator and search navigation.')
