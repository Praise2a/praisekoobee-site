"""Actual keyboard/menu/label/focus and contrast spot checks; no compliance claim."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,http.server,threading,functools,json,math,re
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages';axe=Path(os.environ.get('AXE_JS','/tmp/axe-r7/package/axe.min.js'))
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class S(http.server.ThreadingHTTPServer):
 def handle_error(self,*a):pass
s=S(('127.0.0.1',0),functools.partial(H,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(s.server_address[1]);chrome=os.environ.get('CHROMIUM',str(root.parents[1]/'browser-bin/chromium'));out=[];contrast=[]
def lum(c):
 v=[int(c[i:i+2],16)/255 for i in (1,3,5)];v=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v]
 return sum(a*b for a,b in zip(v,[.2126,.7152,.0722]))
def ratio(a,b):
 x,y=sorted([lum(a),lum(b)]);return (y+.05)/(x+.05)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-webgl'])
 for theme in ['light','dark']:
  c=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=c.new_page();p.set_default_timeout(25000);q=p.locator
  def go(path,w=390):
   p.set_viewport_size({'width':w,'height':844 if w==390 else 900});p.goto(base+path+'?theme='+theme,wait_until='domcontentloaded')
  def key_open(loc):
   loc.focus();p.keyboard.press('Enter')
  def visible_focus(loc):
   v=loc.evaluate('e=>({active:document.activeElement===e,style:getComputedStyle(e).outlineStyle,width:getComputedStyle(e).outlineWidth,color:getComputedStyle(e).outlineColor,shadow:getComputedStyle(e).boxShadow})')
   assert v['active'] and ((v['style']!='none' and float(v['width'].replace('px',''))>=1) or v['shadow']!='none'),v
   return v
  go('/')
  p.wait_for_selector('.nav[data-pk-nav-enhanced]',state='attached');p.keyboard.press('Tab')
  q('#navtoggle').focus();f=visible_focus(q('#navtoggle'));p.keyboard.press('Enter')
  assert q('#navtoggle').get_attribute('aria-expanded')=='true'
  p.keyboard.press('Escape');assert q('#navtoggle').get_attribute('aria-expanded')=='false';assert q('#navtoggle').evaluate('e=>e===document.activeElement')
  out.append({'theme':theme,'case':'mobile nav focus, keyboard enter/escape/return','focus':f})
  go('/',1440);p.wait_for_selector('.nav[data-pk-nav-enhanced]',state='attached')
  t=q('.nav button[aria-controls="dd-method"]');t.focus();p.keyboard.press('ArrowDown')
  assert q('#dd-method a').first.evaluate('e=>e===document.activeElement')
  p.keyboard.press('Escape');assert t.get_attribute('aria-expanded')=='false';assert t.evaluate('e=>e===document.activeElement')
  out.append({'theme':theme,'case':'desktop dropdown arrow keyboard focus and escape return'})
  # Representative gradient/static color pairs independently computed using
  # the darkest/lightest source stops (not claiming all gradients).
  for fg,bg,kind in [('#161513','#937d59','gold CTA darkest gradient stop'),('#f2eee6','#23201c','dark guide footer link'),('#e8e2d6','#1a1917','course 3D fallback'),('#ffffff','#b63d2c','SMED internal'),('#ffffff','#237544','SMED external')]:
   contrast.append({'theme':theme,'sample':kind,'foreground':fg,'background':bg,'ratio':round(ratio(fg,bg),3),'pass_4_5':ratio(fg,bg)>=4.5})
  go('/advisory/');summary=q('.adv-route summary').first;summary.focus();p.keyboard.press('Enter');assert q('.adv-route[open]').count()==1
  p.keyboard.press('Enter');assert q('.adv-route[open]').count()==0
  out.append({'theme':theme,'case':'advisory native disclosure keyboard open/close'})
  go('/lean-games/lean-factory-floor/',1440);p.wait_for_selector('#lf-sw-balance')
  assert p.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches");assert q('#lf-run').inner_text()=='Run'
  out.append({'theme':theme,'case':'reduced-motion initial simulation paused'})
  go('/lean-games/spc-lab/');p.wait_for_selector('.statFrame')
  chart=q('.statFrame').filter(has=q('svg')).first
  assert chart.get_attribute('tabindex')=='0' and chart.get_attribute('role')=='region';chart.focus();visible_focus(chart)
  # Keyboard can scroll the viewport holding the labeled statistical plot.
  chart.evaluate('e=>e.scrollLeft=0');p.keyboard.press('ArrowRight');p.wait_for_timeout(250)
  assert chart.evaluate('e=>e.scrollLeft>0'),chart.evaluate('e=>[e.scrollWidth,e.clientWidth,e.scrollLeft]')
  buttons=q('nav:not(.nav) button');buttons.nth(1).focus();p.keyboard.press('Enter')
  assert buttons.nth(1).get_attribute('aria-pressed')=='true' and 'Process Capability Report' in q('#view').inner_text()
  assert q('#view svg[role="img"][aria-label]').count()>0
  out.append({'theme':theme,'case':'SPC keyboard scroll and analysis view focus/pressed state; named SVG chart'})
  for path,trigger,dialog in [
   ('/lean-games/statistical-engineering-lab/','#catalog','#catalogDialog'),
   ('/lean-games/precision-launch/','#guide','#help'),
   ('/lean-games/poka-yoke/','#pcx-help','#pcx-concepts'),
   ('/lean-games/heijunka-production-leveling/','#hj-help','#hj-helpd'),
   ('/lean-games/takt-time-challenge/','#hk-help','#hk-helpd')]:
   go(path,1440);loc=q(trigger);loc.wait_for(state='visible')
   if trigger=='#catalog':p.wait_for_function('typeof document.querySelector("#catalog").onclick==="function"')
   key_open(loc);dlg=q(dialog);dlg.wait_for(state='visible')
   assert dlg.get_attribute('aria-labelledby') or dlg.get_attribute('aria-label'),path
   assert dlg.evaluate('e=>e.contains(document.activeElement)'),(path,'dialog did not receive focus')
   for _ in range(5):
    p.keyboard.press('Tab');assert dlg.evaluate('e=>e.contains(document.activeElement)||document.activeElement===document.body'),(path,'focus escaped modal')
   p.add_script_tag(path=str(axe))
   ax=p.evaluate("async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},resultTypes:['violations']});return r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))}")
   p.keyboard.press('Escape');assert not dlg.is_visible();assert loc.evaluate('e=>e===document.activeElement'),(path,'focus not returned')
   out.append({'theme':theme,'case':path+' named native dialog keyboard trap/escape/return','axe_open_violations':ax});print(theme,path,'dialog PASS',ax,flush=True)
  c.close()
 b.close()
s.shutdown();Path('/tmp/accessibility-keyboard-r7.json').write_text(json.dumps({'keyboard':out,'contrast':contrast},indent=2));print('Keyboard checks',len(out),'contrast samples',len(contrast))
