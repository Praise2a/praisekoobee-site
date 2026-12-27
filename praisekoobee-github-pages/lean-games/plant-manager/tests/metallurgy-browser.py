"""Actual simulator browser: managed material scope, assay, process assurance, trace CSV and reload."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-gpu']);page=b.new_page(viewport={'width':1440,'height':980},accept_downloads=True);page.add_init_script('Math.random=()=>.99');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.environ['SIMULATOR_URL']+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle')
 dialog=page.locator('dialog.unifiedCampaign')
 def jump(id):dialog.locator('.fyQuickNav button[data-jump="'+id+'"]').click()
 def mill(i):dialog.locator(f'.fyPortfolio button[data-mill="{i}"]').click()
 def state():return page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 def close(n):
  for _ in range(35):
   if dialog.locator('#go').count():break
   if dialog.locator('button[data-response="0"]').count():dialog.locator('button[data-response="0"]').first.click()
   elif dialog.locator('#fyAck').count():dialog.locator('#fyAck').click()
   elif dialog.locator('#reviewHandover').count():dialog.locator('#reviewHandover').click()
   elif dialog.locator('#normal').count():dialog.locator('#normal').click()
   else:
    active=int(dialog.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));mill(1-active)
  assert dialog.locator('#go').count();dialog.locator('#fyspeed').select_option('432000');dialog.locator('#go').click();page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=60000);mill(0);jump('fyStudies')
 close(1);jump('fyProductionFlow');dialog.locator('#fyFlowEnabled').check();dialog.locator('#fyFlowCapacity').select_option('250');dialog.locator('#fySaveFlow').click();jump('fyStudies')
 dialog.locator('#fyMetallurgyEnabled').check();dialog.locator('#fyApplyMetallurgy').click();assert state()['mills'][0]['studies']['metallurgy']['enabled']
 close(2)
 assert dialog.locator('button[data-heat-review]').count()>0
 heat=dialog.locator('button[data-heat-review]').first.get_attribute('data-heat-review')
 assert '$275' in dialog.locator('button[data-heat-review]').first.inner_text()
 dialog.locator('button[data-heat-review]').first.click();assert heat in state()['mills'][0]['studies']['heatPending']
 close(3)
 g=state()['mills'][0];assay=next(h for h in g['studies']['heats'] if h['heat']==heat)
 assert assay['status']=='Released' and 'composition' in assay['assay']
 assert g['history'][-1]['studies']['fee']==275
 dialog.locator('#fyMetalRecipe').select_option('controlled');dialog.locator('#fySaveMetalRecipe').click();assert state()['mills'][0]['studies']['metallurgy']['recipe']=='controlled'
 close(4)
 g=state()['mills'][0];r=g['history'][-1];assert r['metallurgy']['recipe']=='controlled' and r['metallurgy']['fee']==325
 assert r['metallurgy']['consumedKnown']>0 and r['metallurgy']['batches']
 with page.expect_download() as dl:dialog.locator('#fyMetallurgyCSV').click()
 csv=dl.value.path().read_text();assert 'Heat assay' in csv and 'Consumed batch' in csv and 'CE' in csv
 page.reload();dialog.locator('#fyClock').wait_for();jump('fyStudies');assert state()['mills'][0]['studies']['metallurgy']['enabled']
 page.set_viewport_size({'width':390,'height':844});assert dialog.locator('#fyStudies').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1')
 assert not errors,errors;print('PASS: production-linked heat assay, process control cost/trace, CSV, reload and mobile',flush=True);b.close()
