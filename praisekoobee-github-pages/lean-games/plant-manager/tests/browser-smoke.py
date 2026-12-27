from playwright.sync_api import sync_playwright
import json, os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':950},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8765/lean-games/plant-manager/')+'?view=campaign')
 page.locator('#source').wait_for(timeout=60000)
 old=page.evaluate("localStorage.getItem('erw.manager.v2')")
 page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 page.locator('#fyClock').wait_for(timeout=10000)
 print('initial',page.locator('#fyClock').inner_text(),flush=True)
 assert page.locator('#fyClock').inner_text()=='2028-02-01 · 07:00'
 page.select_option('#fyspeed','432000')
 # Both sites' preconditions must be acknowledged before run. Choose correct simulation responses from existing panel controls.
 for step in range(25):
  if page.locator('#go').count(): break
  if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
  elif page.locator('#fyAck').count():page.click('#fyAck')
  elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
  elif page.locator('#normal').count():page.click('#normal')
  else:
   active=page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill')
   page.locator(f'.fyPortfolio button[data-mill="{1-int(active)}"]').click()
 assert page.locator('#go').count(),page.locator('.fiscal').inner_text()[:1500]
 page.locator('#fyVisual summary').click();page.wait_for_timeout(1000)
 assert page.locator('#fyYard canvas').count()==1 or 'unavailable' in page.locator('#fyYard').inner_text().lower()
 print('3d:',page.locator('#fyYard').inner_text(), 'canvas',page.locator('#fyYard canvas').count(),flush=True)
 page.locator('#fyVisual summary').click()
 page.click('#go');page.wait_for_function("JSON.parse(localStorage.getItem('erw.campaign.v1')).index===1",timeout=10000)
 c=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 assert [m['index'] for m in c['mills']]==[1,1]
 assert [len(m['rows']) for m in c['mills']]==[1,1]
 assert all(m['rows'][0]['shift']=='Day' for m in c['mills'])
 assert c['mills'][0]['mill']['stock']!=c['mills'][1]['mill']['stock']
 assert page.evaluate("localStorage.getItem('erw.manager.v2')")==old
 print('closed both',page.locator('#fyClock').inner_text(),flush=True)
 page.locator('.fyPortfolio button[data-mill="1"]').click()
 assert page.locator('#fyClock').inner_text()=='2028-02-01 · 19:00'
 with page.expect_download() as download:page.click('#corporateCSV')
 print('download',download.value.suggested_filename,flush=True)
 for scope in ['Selected date','Rolling week','Year to date','Fiscal quarter','Custom range','Month']:
  page.select_option('#lossScope',scope)
  assert page.locator('.fyPareto').count()==1
 page.select_option('#lossScope','Custom range');page.click('#applyDates')
 with page.expect_download() as download:page.click('#downloadRange')
 print('custom range CSV',download.value.suggested_filename,flush=True)
 page.locator('#fyVisual summary').click() if page.locator('#fyVisual').get_attribute('open') is not None else None
 page.screenshot(path=os.getenv('SIMULATOR_SCREENSHOT','/tmp/unified-campaign.png'),full_page=True)
 page.click('#exit');assert page.locator('#legacyBanner').is_visible()
 page.reload();page.locator('#fyClock').wait_for(timeout=12000)
 assert page.locator('#fyClock').inner_text()=='2028-02-01 · 19:00'
 print('reload preserved',flush=True)
 print('PAGE ERRORS',errors,flush=True);assert not errors
 # Original browser save migration in a separate test profile (no real user data).
 seed=b.new_page(viewport={'width':390,'height':844});seed.on('pageerror',lambda e:errors.append(str(e)))
 seed.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8765/lean-games/plant-manager/'));seed.locator('#unified').wait_for()
 raw=seed.evaluate('''async()=>{const {initial,next}=await import('./engine.js');const s=initial();s.cleared=true;const plan={pace:1,extra:0,quality:true,slots:2,delivery:240,project:-1,service:-1,drill:-1,tech:0};const after=next(s,plan,true);after.receivable=12345;after.stock=321;const saved={s:after,plan,site:0,other:{s:initial(),plan,alerts:[]},profile:{level:1,awards:[],moves:[]},alerts:[]};const raw=JSON.stringify(saved);localStorage.setItem('erw.manager.v2',raw);return raw}''')
 seed.reload();old=seed.evaluate("localStorage.getItem('erw.manager.v2')");seed.click('#unified');seed.select_option('#source','legacy');seed.fill('#startMonth','2028-02');seed.click('#begin');seed.locator('#fyClock').wait_for()
 state=seed.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert state['index']==1 and state['mills'][0]['mill']['stock']==321 and state['mills'][0]['mill']['receivable']==12345;assert state['mills'][0]['rows'][0]['index']==0;assert seed.evaluate("localStorage.getItem('erw.manager.v2')")==old
 print('mobile legacy migration verified',flush=True);assert not errors
 b.close()
