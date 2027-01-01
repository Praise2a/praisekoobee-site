"""After the R7 presentation-only font/head changes, retest each original course/belt
on every supported viewport and theme. Existing exact-R6 full lesson test remains
the exhaustive route/action verification; this suite verifies the changed layout."""
from pathlib import Path
from playwright.async_api import async_playwright
import os,json,functools,http.server,threading,asyncio,unicodedata
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages';site=Path(os.environ.get('R7_SITE',str(root)))
meta=json.loads((site/'dashboard/curriculum.json').read_text())
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
widths=(320,375,390,430,768,1024,1366,1440,1920)
async def main():
 async with async_playwright() as w:
  b=await w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  sem=asyncio.Semaphore(4)
  records=[]
  async def job(kind,c):
   async with sem:
    context=await b.new_context(viewport={'width':1440,'height':900})
    p=await context.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    # Exact existing curriculum route and original native completion / retrieval widget.
    l=c['lessons'][0];u=l['url'];path,_,frag=u.partition('#')
    for theme in ('light','dark'):
     r=await p.goto(base+path+'?theme='+theme+('#'+frag if frag else ''),wait_until='domcontentloaded')
     assert r.ok
     if kind=='Lean':
      await p.wait_for_function("(id)=>document.querySelector('#pk-lean-practice')?.dataset.route==='lesson:'+id",arg=l['id'])
      assert await p.locator('#mk').is_visible()
      selector='#pk-lean-practice'
     else:
      await p.wait_for_selector('.ss-main h1')
      assert unicodedata.normalize('NFKC',await p.locator('.ss-main h1').inner_text())==unicodedata.normalize('NFKC',l['title'])
      assert await p.locator('[data-ssl-mark]').count()>=1
      selector='.ss-main'
     await p.evaluate('document.fonts.ready')
     for width in widths:
      await p.set_viewport_size({'width':width,'height':850 if width<1024 else 900})
      await p.wait_for_timeout(35)
      d=await p.evaluate('''s=>({documentOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),panelOverflow:Math.max(0,document.querySelector(s).scrollWidth-document.querySelector(s).clientWidth),fontStatus:document.fonts.status,theme:document.documentElement.dataset.theme||'dark'})''',selector)
      assert d['documentOverflow']<=1 and (kind!='Lean' or d['panelOverflow']<=1),(kind,c['id'],theme,width,d)
      assert d['theme']==theme,(theme,d)
      records.append({'kind':kind,'course':c['id'],'lesson':l['id'],'theme':theme,'width':width,**d})
    assert not errors,(kind,c['id'],errors)
    print(kind,c['id'],'18/18 post-change viewport states passed',flush=True);await context.close()
  await asyncio.gather(*(job('Lean',c) for c in meta['lean']),*(job('Six Sigma',c) for c in meta['sixSigma']))
  await b.close()
 out=Path(os.environ.get('R7_EVIDENCE',str(root.parent/'docs/transformation-20261231')));out.mkdir(exist_ok=True);(out/'learner-final-responsive-r7.json').write_text(json.dumps(records,indent=2))
 print(len(records),'post-R7 viewport/theme states passed.')
asyncio.run(main())
