#!/usr/bin/env python3
"""Read-only baseline render checks, isolated guest browsers and no live writes."""
import sys,csv,os,asyncio,functools,threading,http.server,time
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[2]; PUBLIC=ROOT/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(PUBLIC)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
def route(p):
    s=p.relative_to(PUBLIC).as_posix();return '/'+(s[:-10] if s.endswith('index.html') else s)
paths=sorted(PUBLIC.rglob('*.html')); primary=['/','/about/','/advisory/','/frameworks/','/learning-hub/','/lean-sensei/','/six-sigma-sensei/','/consulting/','/learning-hub/engineering-lab/','/lean-games/','/reliabilityworks/','/library/templates/','/assessment/','/library/glossary/','/library/industry-metrics/','/library/qa/','/learning-hub/articles/','/leadership-case-studies/']
extra=[route(p) for p in paths if p.parent.parent.name=='lean-games' and p.name=='index.html']
jobs=[(route(p),1440,900) for p in paths]+[(p,w,900 if w>=1024 else 844) for p in primary+extra for w in (320,375,390,430,768,1024,1366,1920)]
async def main():
    async with async_playwright() as w:
        b=await w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
        queue=asyncio.Queue()
        for job in jobs:queue.put_nowait(job)
        out=ROOT/'docs/platform-audit/browser-baseline.csv'
        with out.open('w',newline='',encoding='utf-8') as f:
            writer=csv.writer(f,lineterminator="\n");writer.writerow(['route','width','http','title','body_text_chars','overflow_px','page_errors','failed_local_requests','elapsed_ms'])
            async def worker():
                c=await b.new_context(viewport={'width':1440,'height':900})
                p=await c.new_page()
                while not queue.empty():
                    try:r,x,y=queue.get_nowait()
                    except asyncio.QueueEmpty:break
                    errs=[];fails=[]
                    fn=lambda e:errs.append(str(e))
                    req=lambda response: fails.append(str(response.status)+' '+response.url.removeprefix(base)) if response.status>=400 and response.url.startswith(base) else None
                    p.on('pageerror',fn);p.on('response',req);st=time.monotonic()
                    status='error';title='';chars=over=-1
                    try:
                        await p.set_viewport_size({'width':x,'height':y});res=await p.goto(base+r,wait_until='domcontentloaded',timeout=20000);status=res.status
                        title=await p.title()
                        chars,over=await p.evaluate('''()=>[document.body?.innerText.length||0,Math.max(0,document.documentElement.scrollWidth-innerWidth)]''')
                    except Exception as ex:errs.append(str(ex))
                    writer.writerow([r,x,status,title,chars,over,' | '.join(errs),' | '.join(fails),round((time.monotonic()-st)*1000)]);f.flush()
                    p.remove_listener('pageerror',fn);p.remove_listener('response',req);queue.task_done()
                await c.close()
            await asyncio.gather(*(worker() for _ in range(4)))
        await b.close()
    print('Completed',len(jobs),'render checks')
asyncio.run(main())
