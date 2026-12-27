"""Actual production flow UI: staged coil identity, cross-shift strip buffer, demand and planning."""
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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyProductionFlow')


 jump('fyProductionFlow');assert 'STANDARD MATERIAL FLOW' in page.locator('#fyProductionFlow').inner_text()
 page.check('#fyFlowEnabled');page.select_option('#fyFlowCapacity','200');page.click('#fySaveFlow')
 assert 'Waiting for one actual reconciled opening shift' in page.locator('#fyProductionFlow').inner_text();assert state()['mills'][0]['flow']['enabled']
 close(1);assert state()['mills'][0]['trace']['version']==1;assert 'MANAGED STRIP BUFFER' in page.locator('#fyProductionFlow').inner_text()
 jump('fyScada');page.check('#fyLineHold');jump('fyProductionFlow')
 assert 'Scheduled to slitting / buffer' in page.locator('#fyProductionFlow').inner_text()
 if os.getenv('FLOW_HERO_SCREENSHOT'):page.locator('#fyProductionFlow .fyEnterpriseBlock').first.screenshot(path=os.environ['FLOW_HERO_SCREENSHOT'])
 close(2);m=state()['mills'][0];assert m['history'][1]['flow']['active'];assert m['history'][1]['gross']==0;assert m['history'][1]['flow']['closingT']>0;assert m['flow']['staged']
 ids={x['id'] for x in m['flow']['staged']};assert ids
 assert 'Opening line-side strip' in page.locator('#fyProductionFlow').inner_text()
 if os.getenv('FLOW_STAGE_SCREENSHOT'):
  page.set_viewport_size({'width':1440,'height':1400});page.locator('#fyProductionFlow .fyEnterpriseBlock').nth(1).screenshot(path=os.environ['FLOW_STAGE_SCREENSHOT']);page.set_viewport_size({'width':1440,'height':980})
 page.uncheck('#fyFlowEnabled');page.click('#fySaveFlow');assert 'Cannot reduce or disable' in page.locator('#fyProductionFlow').inner_text()
 page.uncheck('#fyFlowStage');page.click('#fySaveFlow');jump('fyScada');page.uncheck('#fyLineHold');jump('fyProductionFlow');close(3);m=state()['mills'][0];r=m['history'][2];assert r['gross']>0;assert all(v['coil'] in ids for b in r['trace']['batches'] for v in b['inputs']);assert r['flow']['stagedT']==0;assert abs(r['flow']['openingT']-r['gross']-r['flow']['closingT'])<1e-5
 assert 'Two-line corporate production plan' in page.locator('#fyProductionFlow').inner_text()
 if os.getenv('FLOW_MRP_SCREENSHOT'):
  page.set_viewport_size({'width':1440,'height':1400});page.locator('#fyProductionFlow .fyEnterpriseBlock').nth(3).screenshot(path=os.environ['FLOW_MRP_SCREENSHOT']);page.locator('#fyProductionFlow .fyEnterpriseBlock').last.screenshot(path=os.environ['FLOW_CORP_SCREENSHOT']);page.set_viewport_size({'width':1440,'height':980})
 with page.expect_download() as dl:page.click('#fyFlowCSV')
 csv=dl.value.path().read_text();assert 'Warehouse to strip buffer' in csv and 'Strip to rolling' in csv and 'MRP requirement' in csv
 page.reload();page.locator('#fyClock').wait_for();jump('fyProductionFlow');assert state()['mills'][0]['flow']['enabled'];assert not state()['mills'][0]['flow']['autoStage']
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyProductionFlow').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1');assert page.locator('#fyProductionFlow .flowTable').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
 assert not errors,errors;print('PASS: actual coil staging and hold, cross-shift WIP identity, drain policy, corporate planning, CSV, mobile and reload',flush=True);b.close()
