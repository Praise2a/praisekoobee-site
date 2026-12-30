from playwright.sync_api import sync_playwright
import sys
url,chrome=sys.argv[1:3]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 for theme in ('light','dark'):
  c=b.new_context(viewport={'width':1440,'height':900});page=c.new_page();errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url+'?theme='+theme);page.wait_for_selector('nav button')
  assert page.evaluate('document.documentElement.dataset.rwTheme')==theme
  def tab(t):page.locator('nav button[data-v="'+t+'"]').click()
  def rx(t):page.locator('[data-a="rx'+t+'"]').first.click()
  def fill(i,v):page.locator('#'+i).fill(v)
  def check(i):page.locator('#'+i).check()
  def state():return page.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
  def work():page.locator('[data-a="work"][data-v="1"]').click()
  tab('Work orders');page.locator('[data-a="request"]').first.click();work();assert state()['orders'][0]['state']==1
  tab('Safety');page.get_by_text('Declare simulated hazard scenario before authorization',exact=True).click()
  check('rxdeclare1');check('rxdeclare2');fill('rxdeclareevidence','Simulated electrical and stored-energy review');rx('declareHazards')
  assert state()['orders'][0]['safetyHazards']==[1,2]
  tab('Work orders');check('ok1');work();assert state()['orders'][0]['state']==1
  tab('Safety');page.select_option('#rxpermittype','1');rx('setPermitType')
  fill('rxjsa','Simulated job review');fill('rxhazards','Simulated hazard review')
  for j in range(6):check('rxpermit'+str(j))
  rx('savePermit');assert not state()['rwRisk']['permits']
  # The rejected attempt retains the form. Required secondary permit cannot be omitted.
  check('rxhazard2');check('rxhazardok2');rx('savePermit')
  assert state()['rwRisk']['permits'][0]['extraTypes']==[2]
  tab('Work orders');check('ok1');work();assert state()['orders'][0]['state']==2
  tab('Safety');fill('rxholdevidence','Simulated emergency response');rx('raiseHold')
  assert not state()['rwRisk']['safetyHolds'][0]['released']
  tab('Work orders');work();assert state()['orders'][0]['state']==2
  tab('Safety');fill('rxreleaseevidence','Independent simulated response review');rx('releaseHold')
  assert not state()['rwRisk']['safetyHolds'][0]['released']
  for j in range(3):check('rxrelease'+str(j))
  rx('releaseHold');assert state()['rwRisk']['safetyHolds'][0]['released']
  tab('Work orders');work();assert state()['orders'][0]['state']==3
  tab('Safety');page.set_viewport_size({'width':390,'height':844})
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  page.reload();page.wait_for_selector('nav button');tab('Safety');assert state()['orders'][0]['safetyHazards']==[1,2]
  assert not errors,errors
  print('PASS',theme,'desktop workflow and mobile/persisted hazard, wrong permit, emergency hold, clearance and start')
  c.close()
 b.close()
