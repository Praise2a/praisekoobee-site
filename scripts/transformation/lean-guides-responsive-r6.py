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
names=['lean-factory-floor','one-piece-flow','smed-changeover','jidoka-andon','value-stream-map','5s-workplace','run-the-funnel','heijunka-production-leveling','poka-yoke','takt-time-challenge'];sizes=[(320,700),(390,844),(430,932),(768,1024),(844,390),(1024,768),(1440,900)]
out=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox'])
 for theme in ['light','dark']:
  for n in names:
   c=b.new_context(viewport={'width':1440,'height':900},has_touch=True,reduced_motion='reduce')
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=c.new_page();e=[];p.on('pageerror',lambda x:e.append(str(x)))
   p.goto(base+('/simulators/guides/takt-time-challenge/' if n=='takt-time-challenge' else '/lean-games/'+n+'/help.html')+'?theme='+theme,wait_until='domcontentloaded')
   for w,h in sizes:
    p.set_viewport_size({'width':w,'height':h})
    v=p.evaluate('''()=>({scroll:document.documentElement.scrollWidth,viewport:innerWidth,tables:[...document.querySelectorAll('table')].filter(t=>t.scrollWidth>t.clientWidth+2||t.getBoundingClientRect().width>innerWidth).map(t=>({width:Math.round(t.getBoundingClientRect().width),parent:t.parentElement.className,parentOverflow:getComputedStyle(t.parentElement).overflowX}))})''')
    assert v['scroll']<=w+2,(n,theme,w,h,v)
    out.append({'guide':n,'theme':theme,'width':w,'height':h,**v})
   assert not e,(n,e);c.close()
   print('PASS',n,theme,flush=True)
 b.close()
s.shutdown();Path('/tmp/lean-guides-responsive-r6.json').write_text(json.dumps(out,indent=2))
print('PASS',len(out),'standalone guide responsive views')
