"""Real 3D mobile and landscape expand/restore interactions in fresh profiles."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,http.server,threading,functools,json
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class S(http.server.ThreadingHTTPServer):
 def handle_error(self,*a):pass
s=S(('127.0.0.1',0),functools.partial(H,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(s.server_address[1]);chrome=os.environ.get('CHROMIUM',str(root.parents[1]/'browser-bin/chromium'))
games={'lean-factory-floor':'lf','one-piece-flow':'of','smed-changeover':'sd','jidoka-andon':'jg','value-stream-map':'vm','5s-workplace':'fs','run-the-funnel':'rf','heijunka-production-leveling':'hj','poka-yoke':'pcx','takt-time-challenge':'hk'}
out=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage'])
 for n,k in games.items():
  c=b.new_context(viewport={'width':390,'height':844},has_touch=True,reduced_motion='reduce')
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)));p.set_default_timeout(30000)
  p.add_init_script("""const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>setTimeout(()=>raf(cb),400);window.__gameDraws=0;for(const C of [window.WebGLRenderingContext,window.WebGL2RenderingContext]){if(!C)continue;for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){const f=C.prototype[k];if(typeof f!=='function')continue;C.prototype[k]=function(...a){window.__gameDraws++;return f.apply(this,a)}}}""")
  p.goto(base+'/lean-games/'+n+'/?theme=dark',wait_until='domcontentloaded',timeout=90000)
  q=p.locator
  if k=='fs':q('[data-lvl="1"]').tap(timeout=90000)
  p.wait_for_function('window.__gameDraws>0',timeout=90000)
  for w,h in [(390,844),(844,390)]:
   p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(150)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),(n,w,h)
   app=q('#'+k+'-app')
   if k in ('of','sd','jg'):
    hide=q('.lg-hidebtn');hide.tap()
    assert app.evaluate("e=>e.classList.contains('nopanels')")
    show=q('.lg-showpanels');assert show.is_visible()
    show.tap();assert not app.evaluate("e=>e.classList.contains('nopanels')")
    state='hide/restore panels'
   elif k in ('lf','rf','hj'):
    hide=q('#'+k+'-hide');hide.tap()
    assert app.evaluate("e=>e.classList.contains('nopanels')")
    hide.tap();assert not app.evaluate("e=>e.classList.contains('nopanels')")
    state='hide/restore panels'
   elif k=='vm':
    # Close initial steps if needed; actual map mode then restore plant.
    if q('#vm-left').is_visible():q('#vm-open-left').tap()
    q('#vm-v-map').tap();assert app.evaluate("e=>e.classList.contains('mapfull')")
    q('#vm-v-plant').tap();assert not app.evaluate("e=>e.classList.contains('mapfull')")
    state='full map/restore plant'
   elif k=='fs':
    q('#fs-hidep').tap();assert app.evaluate("e=>e.classList.contains('fs-nop')")
    q('#fs-hidep').tap();assert not app.evaluate("e=>e.classList.contains('fs-nop')")
    state='hide/restore panels'
   elif k=='pcx':
    q('#pcx-fullscreen').tap()
    p.wait_for_function('document.fullscreenElement || document.querySelector("#pcx-stage").classList.contains("pcx-expanded")')
    q('#pcx-fullscreen').tap()
    p.wait_for_function('!document.fullscreenElement && !document.querySelector("#pcx-stage").classList.contains("pcx-expanded")')
    state='full screen/exit'
   else:
    q('#hk-help').tap();assert q('#hk-helpd').is_visible();p.keyboard.press('Escape');assert not q('#hk-helpd').is_visible()
    state='frozen Takt help dialog/exit'
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),(n,w,h,state)
   out.append({'game':n,'width':w,'height':h,'state':state,'draws':p.evaluate('window.__gameDraws'),'errors':len(err)})
   print(out[-1],flush=True)
  assert not err,(n,err)
  c.close()
 b.close()
s.shutdown();Path('/tmp/lean-games-expanded-webgl-r6.json').write_text(json.dumps(out,indent=2))
