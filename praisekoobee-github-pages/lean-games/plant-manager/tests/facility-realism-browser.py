"""Actual shared campaign WebGL: detailed facility, role-task poses and shared clock."""
import json, os
from playwright.sync_api import sync_playwright
base=os.getenv('SIMULATOR_URL','http://127.0.0.1:8817/lean-games/plant-manager/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1100,'height':800});page.set_default_timeout(90000);page.add_init_script('Math.random=()=>.99')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(base+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle');page.evaluate("history.replaceState(null,'',location.pathname+'?view=campaign&flat=0')")
 def jump(id):page.locator('.fyQuickNav button[data-jump="'+id+'"]').first.click()
 def active():return int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'))
 def choose(i):page.locator(f'.fyPortfolio button[data-mill="{i}"]').click()
 def state():return page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 # South mill's initial stock is low enough for planned replenishment.
 choose(1);initial=state()['index'];jump('fyVisual')
 yard=page.locator('#fyYard .fyYardCanvas');yard.locator('canvas').wait_for()
 page.wait_for_function("Number(document.querySelector('.fyYardCanvas')?.dataset.facilityDetails)>100")
 page.wait_for_function("JSON.parse(document.querySelector('.fyYardCanvas')?.dataset.crewTasks||'[]').length===6")
 tasks=json.loads(yard.get_attribute('data-crew-tasks'))
 assert 'handover' in tasks,tasks
 assert state()['index']==initial
 page.select_option('#fyCamera',label='Coil crane');page.wait_for_function("document.querySelector('.fyYardCanvas')?.dataset.cameraView==='1'")
 if os.getenv('REALISM_YARD_SCREENSHOT'):yard.screenshot(path=os.environ['REALISM_YARD_SCREENSHOT'],timeout=90000)
 page.select_option('#fyCamera',label='Yard crew / walkway');page.wait_for_function("document.querySelector('.fyYardCanvas')?.dataset.cameraView==='10'")
 if os.getenv('REALISM_CREW_SCREENSHOT'):yard.screenshot(path=os.environ['REALISM_CREW_SCREENSHOT'],timeout=90000)
 page.locator('#fyVisual summary').evaluate('(e)=>e.click()');jump('fyLine')
 scope=page.locator('#fyLineHost .fyLineCanvas');canvas=scope.locator('canvas')
 canvas.wait_for();page.wait_for_function("!!document.querySelector('#fyLineHost canvas')?.dataset.indoorDetails")
 page.wait_for_function("JSON.parse(document.querySelector('#fyLineHost canvas')?.dataset.crewTasks||'[]').length>0")
 assert 'tool-carts' in canvas.get_attribute('data-indoor-details')
 assert state()['index']==initial
 page.select_option('#fyLineCamera','inspection')
 page.wait_for_timeout(800)
 if os.getenv('REALISM_MILL_SCREENSHOT'):scope.screenshot(path=os.environ['REALISM_MILL_SCREENSHOT'],timeout=90000)
 page.locator('#fyLine summary').click()
 # Enter and exit a camera-only visitor route to verify controls survive.
 jump('fyVisual')
 yard.locator('.visitorWalkToggle').click();assert yard.get_attribute('data-walk-mode')=='active'
 yard.locator('button[data-walk="next"]').click();yard.locator('button[data-walk="exit"]').click()
 assert yard.get_attribute('data-walk-mode')=='inactive' and state()['index']==initial
 assert not errors,errors
 print('PASS: actual WebGL exterior/interior details, role-specific crew projection, unchanged shared shift, camera and walk controls',tasks,flush=True)
 b.close()
