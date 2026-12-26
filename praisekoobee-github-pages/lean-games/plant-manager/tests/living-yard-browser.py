"""Local Chromium smoke test. Serve the repository's website directory first."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':900},accept_downloads=True)
 page.add_init_script('let x=171; Math.random=()=>{x=x*16807%2147483647;return x/2147483647}')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8765/lean-games/plant-manager/')+'?view=campaign');page.locator('#source').wait_for(timeout=20000)
 page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin');page.locator('#fyClock').wait_for()
 page.locator('.fyOperations summary').click();page.select_option('#fySlots','1');page.check('#fyRush')
 c=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert c['mills'][0]['plan']['slots']==1 and c['mills'][0]['plan']['rush'] is True
 buttons=page.locator('.fyOperations button[data-priority]:not([disabled])');order=buttons.first.get_attribute('data-priority');buttons.first.click();c=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert c['mills'][0]['mill']['orders'][0]['id']==int(order)
 page.locator('.fyOperations summary').click()
 for i in range(35):
  if page.locator('#go').count():break
  if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
  elif page.locator('#fyAck').count():page.click('#fyAck')
  elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
  elif page.locator('#normal').count():page.click('#normal')
  else:
   active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
 assert page.locator('#go').count()
 page.locator('#fyVisual summary').click();page.locator('#fyYard canvas').wait_for(timeout=25000)
 page.wait_for_function("document.querySelector('#fyYard canvas').width>500 && document.querySelector('#fyTimeline').textContent.includes('Happening now')",timeout=30000)
 print('High-resolution canvas and timeline:',page.locator('#fyYard canvas').get_attribute('width'),flush=True)
 page.select_option('#fyCamera',index=6);page.select_option('#fyCamera',index=0)
 assert page.locator('#fyDept').inner_text().strip() and page.locator('#fyRadio').inner_text().strip();page.locator('#fyYard').evaluate('(e)=>e.scrollIntoView({block:"center"})')
 if os.getenv('CAPTURE')=='1':page.screenshot(path=os.getenv('YARD_SCREENSHOT','/tmp/living-yard.png'),timeout=60000)
 page.locator('#fyLine summary').click();page.locator('#fyLineHost canvas').wait_for(timeout=30000);page.wait_for_function("document.querySelector('#fyLineStatus').textContent.length>10",timeout=30000);page.select_option('#fyLineCamera','welder');page.wait_for_timeout(600);page.locator('#fyLineHost').evaluate('(e)=>e.scrollIntoView({block:"center"})')
 if os.getenv('CAPTURE')=='1':page.screenshot(path=os.getenv('LINE_SCREENSHOT','/tmp/living-mill.png'),timeout=60000)
 page.locator('#fyLine summary').click();page.locator('#fyVisual summary').click()
 page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("JSON.parse(localStorage.getItem('erw.campaign.v1')).index===1",timeout=20000)
 c=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert all(m['index']==1 and len(m['rows'])==1 for m in c['mills']);assert not errors,errors
 page.locator('dialog.fiscal').evaluate('(el)=>el.scrollTop=0')
 if os.getenv('CAPTURE')=='1':page.screenshot(path=os.getenv('DASHBOARD_SCREENSHOT','/tmp/living-dashboard.png'),timeout=60000)
 print('PASS: operation plan controls, priority, scene/camera, timeline, full-resolution rendering, indoor mill and synchronized shift',flush=True)
 b.close()
