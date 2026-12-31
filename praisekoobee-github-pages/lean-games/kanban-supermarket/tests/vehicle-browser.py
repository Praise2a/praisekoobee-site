"""Exercise the actual 3D movement through game controls, not synthetic animation."""
import os,http.server,threading,time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
SITE=ROOT.parents[1]
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(SITE),**kwargs)
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/lean-games/kanban-supermarket/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1440,'height':960})
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(base);p.wait_for_function("document.querySelector('#scene-status').textContent.includes('drag to orbit')")
 stage=p.locator('#stage');stage.screenshot(path='/tmp/kanban-traffic-parked.png')
 # Step until first legitimate dispatch. Step through more hours during the
 # same trip to trigger a pending movement rather than restarting the tug.
 for _ in range(8):
  p.locator('#step').click();p.wait_for_timeout(100)
  if stage.get_attribute('data-tug-phase') in ('Loading','Delivering'):break
 else:raise AssertionError('No dispatched route')
 p.wait_for_function("document.querySelector('#stage').dataset.tugPhase==='Delivering'")
 stage.screenshot(path='/tmp/kanban-traffic-deliver.png')
 for _ in range(3):p.locator('#step').click()
 phases=[]
 deadline=time.monotonic()+18
 while time.monotonic()<deadline:
  phase=stage.get_attribute('data-tug-phase')
  if not phases or phases[-1]!=phase:phases.append(phase)
  if phase=='Returning':stage.screenshot(path='/tmp/kanban-traffic-return.png');break
  p.wait_for_timeout(100)
 assert 'Returning' in phases,phases
 assert 'Loading' not in phases[:-1],phases
 # Use the actual reset and verify suspended jobs do not resume old movement.
 p.once('dialog',lambda d:d.accept());p.locator('#reset').click()
 p.wait_for_function("document.querySelector('#stage').dataset.tugPhase==='Parked' && document.querySelector('#stage').dataset.forkPhase==='Parked'")
 p.wait_for_timeout(600)
 assert stage.get_attribute('data-tug-phase')=='Parked' and stage.get_attribute('data-fork-phase')=='Parked'
 assert not errors,errors
 p.locator('#switch-map').click();assert p.locator('#traffic-status').is_hidden()
 p.locator('#switch-map').click();assert p.locator('#traffic-status').is_visible()
 print('PASS actual dispatch, uninterrupted route during fast stepping, returning, reset and 2D status')
 b.close()
