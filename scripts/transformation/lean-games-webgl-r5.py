"""Desktop WebGL creation and frame smoke tests, without touching game stores."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,functools,os,json
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_address[1])
games={'lean-factory-floor':'lf','one-piece-flow':'of','smed-changeover':'sd','jidoka-andon':'jg','value-stream-map':'vm','5s-workplace':'fs','run-the-funnel':'rf','heijunka-production-leveling':'hj','poka-yoke':'pcx','takt-time-challenge':'hk'}
records=[]
chrome=os.environ.get('CHROMIUM',str(root.parents[1]/'browser-bin/chromium'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage'])
 for name,key in games.items():
  c=b.new_context(viewport={'width':1000,'height':740},reduced_motion='reduce')
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>setTimeout(()=>raf(cb),500);""")
  # Capture actual WebGL draw calls from the application's own renderer, not
  # a test-created canvas, even if software renderer is used.
  p.add_init_script("""window.__gameDraws=0;for(const C of [window.WebGLRenderingContext,window.WebGL2RenderingContext]){if(!C)continue;for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){const f=C.prototype[k];if(typeof f!=='function')continue;C.prototype[k]=function(...a){window.__gameDraws++;return f.apply(this,a)}}}""")
  p.goto(base+'/lean-games/'+name+'/?theme=dark',wait_until='domcontentloaded',timeout=90000)
  if key=='fs':p.locator('[data-lvl="1"]').click(timeout=90000)
  p.wait_for_function('window.__gameDraws>0',timeout=90000)
  draws=p.evaluate('window.__gameDraws')
  if key!='fs':assert p.locator('#'+key+'-nogl').count()==1 and p.locator('#'+key+'-nogl').is_hidden(),name
  assert not errors,(name,errors)
  r={'game':name,'width':1000,'height':740,'software_webgl_draws':draws,'js_errors':0};records.append(r);print(r,flush=True);c.close()
 b.close()
server.shutdown()
Path('/tmp/lean-games-webgl-r5.json').write_text(json.dumps(records,indent=2))
