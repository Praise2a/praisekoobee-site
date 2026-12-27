"""Real campaign UI: safety KPI classification, posted exposure, corporate comparison, targets and CSV."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu']);page=b.new_page(viewport={'width':1440,'height':980},accept_downloads=True);page.add_init_script('Math.random=()=>.99');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle')
 def jump(id):page.locator('button[data-jump="'+id+'"]').first.click()
 def mill(i):page.locator(f'.fyPortfolio button[data-mill="{i}"]').click()
 def state():return page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 def close(n):
  for _ in range(35):
   if page.locator('#go').count():break
   if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
   elif page.locator('#fyAck').count():page.click('#fyAck')
   elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
   elif page.locator('#normal').count():page.click('#normal')
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));mill(1-active)
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyHSE')

 jump('fyHSE');page.click('#fyEnableHSE')
 def report(case,outcome):
  page.select_option('#fyHSEType',case);page.select_option('#fyHSEOutcome',outcome);page.click('#fyReportHSE')
 report('traffic','potential-sif');report('guard','recordable')
 assert '2 pending report(s)' in page.locator('#fySafetyScorecard').inner_text()
 assert 'No exposure' in page.locator('#fySafetyScorecard').inner_text()
 guard=next(x for x in state()['mills'][0]['hse']['cases'] if x['type']=='guard')['id'];page.locator('button[data-hseanswer="'+guard+'|1"]').click();page.locator('button[data-hseassign="'+guard+'"]').click()
 mill(1);jump('fyHSE');page.click('#fyEnableHSE');report('housekeeping','near-miss');report('accountability','sif')
 assert 'Site hold' in page.locator('#fyHSE .fyTraceKpis').inner_text()
 if os.getenv('SCORE_FORM_SCREENSHOT'):page.locator('#fyHSE .fyEnterpriseBlock').filter(has_text='Report a simulated observation or incident').first.screenshot(path=os.environ['SCORE_FORM_SCREENSHOT'])
 close(1)
 s=state()
 assert s['mills'][0]['history'][0]['hse']['scorecard']['workedHours']==156
 assert s['mills'][1]['history'][0]['hse']['scorecard']['workedHours']==156
 assert [v['outcome'] for v in s['mills'][0]['history'][0]['hse']['scorecard']['incidents']]==['potential-sif','recordable']
 assert [v['outcome'] for v in s['mills'][1]['history'][0]['hse']['scorecard']['incidents']]==['near-miss','sif']
 assert '0 pending report(s)' in page.locator('#fySafetyScorecard').inner_text()
 row=page.locator('#fySafetyScorecard tbody tr').filter(has_text='Combined company').first
 assert '1,282.05' in row.inner_text() and '312' in row.inner_text() and '25%' in row.inner_text() and '1/4 completed' in row.inner_text()
 assert '50%' in page.locator('#fySafetyScorecard .safetyScoreCards').inner_text()
 page.fill('#fyRIFRTarget','0.75');page.fill('#fyNearMissTarget','4');page.click('#fySaveSafetyTargets')
 assert state()['safetyTargets']=={'rifr':.75,'nearMiss':4}
 assert 'Target ≤ 0.75' in page.locator('#fySafetyScorecard').inner_text()
 if os.getenv('SCORE_SCREENSHOT'):
  page.set_viewport_size({'width':1440,'height':1450});page.locator('#fySafetyScorecard').screenshot(path=os.environ['SCORE_SCREENSHOT']);page.set_viewport_size({'width':1440,'height':980})
 with page.expect_download() as dl:page.click('#fySafetyScoreCSV')
 csv=dl.value.path().read_text();assert '"Combined company"' in csv and '"0.75"' in csv and '"312"' in csv and '"Corrective action completion %"' in csv
 close(2);assert state()['mills'][0]['history'][1]['hse']['scorecard']['incidents']==[]
 page.reload();page.locator('#fyClock').wait_for();jump('fyHSE')
 assert 'Target ≤ 0.75' in page.locator('#fySafetyScorecard').inner_text()
 assert 'Combined company' in page.locator('#fySafetyScorecard').inner_text()
 page.set_viewport_size({'width':390,'height':844})
 assert page.locator('#fyHSE').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1')
 assert page.locator('#fySafetyScorecard .scoreScroll').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
 assert not errors,errors
 print('PASS: posted classified outcomes, pending vs actual, site hold, two-mill weighted RIFR, targets, CSV, reload, mobile',flush=True);b.close()
