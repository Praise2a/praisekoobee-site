"""Real browser campaign: funded project, tender acceptance, consequences, shared pool, CSV and reload."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':980},accept_downloads=True)
 page.set_default_timeout(90000)
 page.add_init_script('Math.random=()=>.24')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8792/lean-games/plant-manager/')+'?view=campaign&flat=1')
 page.locator('#source').wait_for()
 page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle')
 def jump(id):page.locator('.fyQuickNav button[data-jump="'+id+'"]').click()
 def mill(i):page.locator('.fyPortfolio button[data-mill="'+str(i)+'"]').click()
 def state():return page.evaluate("""async()=>{const {readCampaign}=await import('./campaign-storage.js');return await readCampaign(localStorage,'erw.campaign.v1')}""")
 def close(n):
  for _ in range(40):
   if page.locator('#go').count():break
   if page.locator('dialog.unifiedCampaign button[data-response="0"]').count():page.locator('dialog.unifiedCampaign button[data-response="0"]').first.click()
   elif page.locator('#fyAck').count():page.locator('#fyAck').click()
   elif page.locator('#reviewHandover').count():page.locator('#reviewHandover').click()
   elif page.locator('#normal').count():page.locator('#normal').click()
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));mill(1-active)
  assert page.locator('#go').count()
  page.select_option('#fyspeed','432000');page.locator('#go').click()
  page.wait_for_function("""async(n)=>{const {readCampaign}=await import('./campaign-storage.js');return (await readCampaign(localStorage,'erw.campaign.v1')).index===n}""",arg=n,timeout=90000)
 print('Initial campaign ready',flush=True)
 jump('fyTreasury');page.click('#fyEnableTreasury')
 page.select_option('#fyFundingType','Equity');page.fill('#fyFundingAmount','60000');page.click('#fyQueueFunding')
 jump('fyStrategy');page.click('#fyEnableStrategy')
 assert 'Exclusive regional customer tender' in page.locator('#fyStrategy').inner_text()
 page.locator('button[data-strategy-expand="power"]').click()
 assert state()['mills'][0]['strategy']['projects'][0]['cost']==24000
 page.select_option('#fyTenderRate','85');page.click('#fySubmitTender')
 s=state()['mills'][0];assert s['strategy']['bids'][0]['status']=='Won';bid=s['strategy']['bids'][0]
 assert len([o for o in s['mill']['orders'] if o.get('marketTender')==bid['tender']])==1
 assert 'CORPORATE CAPITAL POOL' in page.locator('#fyStrategy').inner_text()
 mill(1);jump('fyStrategy');page.click('#fyEnableStrategy')
 assert page.locator('#fySubmitTender').count()==0
 mill(0);jump('fyStrategy')
 for n in range(1,8):close(n)
 s=state();a=s['mills'][0]
 assert a['strategy']['projects'][0]['status']=='Operational'
 assert a['history'][0]['investment']==24000
 assert a['history'][-1]['strategy']['savings']['energy']>0
 assert abs(a['history'][-1]['energy']-.88*a['history'][-1]['strategy']['savings']['baselineEnergy'])<1e-6
 assert sum(r['strategy']['capex'] for r in a['history'])==24000
 mill(0);jump('fyStrategy')
 if os.getenv('STRATEGY_SCREENSHOT'):page.locator('#fyStrategy').screenshot(path=os.environ['STRATEGY_SCREENSHOT'])
 with page.expect_download() as d: page.click('#fyStrategyCSV')
 assert 'corporate-strategy' in d.value.suggested_filename
 page.reload();page.locator('#fyClock').wait_for();jump('fyStrategy')
 assert state()['mills'][0]['strategy']['projects'][0]['status']=='Operational'
 assert not errors,errors
 print('PASS browser: funded capex, corporate shared tender, actual savings, CSV and durable reload',flush=True)
 b.close()
