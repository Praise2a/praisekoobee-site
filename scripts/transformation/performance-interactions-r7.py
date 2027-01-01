#!/usr/bin/env python3
"""Synthetic action-to-result and Event Timing samples, not field INP."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,time,csv,os
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
BASELINE=Path(os.getenv('PK_R6_SITE','/tmp/pk-r6-baseline/praisekoobee-github-pages'))
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,source,out):
  try:super().copyfile(source,out)
  except (BrokenPipeError,ConnectionResetError):pass
def server(site):
 s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start();return f'http://127.0.0.1:{s.server_port}'
OBS="""()=>{window.pkPerfEvents=[];new PerformanceObserver(l=>{for(const e of l.getEntries())if(e.interactionId)window.pkPerfEvents.push({duration:e.duration,interactionId:e.interactionId,name:e.name})}).observe({type:'event',durationThreshold:16,buffered:true})}"""
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for stage,site in [('baseline',BASELINE),('final',SITE)]:
  base=server(site)
  for width in (390,1440):
   for url in ['/search/','/simulators/','/reliabilityworks/']:
    c=b.new_context(viewport={'width':width,'height':850},reduced_motion='reduce')
    c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
    p=c.new_page();p.add_init_script('('+OBS+')()')
    if width==390:c.new_cdp_session(p).send('Emulation.setCPUThrottlingRate',{'rate':4})
    p.goto(base+url,wait_until='domcontentloaded')
    if url=='/search/':
     ready=p.locator('#hx-q');ready.wait_for()
     action=lambda:ready.fill('OEE')
     finish=lambda:p.locator('#hx-list a').first.wait_for()
     label='Search OEE'
    elif url=='/simulators/':
     p.wait_for_function("!document.querySelector('#sim-discovery').hidden&&!document.querySelector('#sim-filter-form').inert")
     action=lambda:p.locator('#sim-query').fill('OEE')
     finish=lambda:p.locator('#oee-lab:visible').wait_for()
     label='Filter OEE'
    else:
     p.locator('#strip button').first.wait_for()
     action=lambda:p.locator('nav button[data-v="Help Guide"]').click()
     finish=lambda:p.locator('#rwGuide').wait_for()
     label='Open Helper Guide'
    p.wait_for_timeout(300);p.evaluate('window.pkPerfEvents=[]');t=time.perf_counter();action();finish();elapsed=(time.perf_counter()-t)*1000;p.wait_for_timeout(200)
    events=p.evaluate('window.pkPerfEvents')
    rows.append([stage,url,width,'4x CPU' if width==390 else 'unthrottled CPU',label,round(elapsed,1),len(events),max((e['duration'] for e in events),default='not recorded (16ms threshold; interactionId required)'), 'not field INP'])
    print(rows[-1],flush=True);c.close()
 b.close()
with (ROOT/'docs/transformation-20261231/performance-interactions-r7.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['stage','route','viewport','CPU','action','action_to_visible_result_ms','recorded Event Timing entries','max event duration ms (synthetic)','qualification']);w.writerows(rows)
