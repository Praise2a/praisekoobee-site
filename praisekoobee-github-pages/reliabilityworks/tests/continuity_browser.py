from playwright.sync_api import sync_playwright
import json,sys
from pathlib import Path
url=sys.argv[1];browser=sys.argv[2];longsave=sys.argv[3]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=browser,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 p=b.new_page(viewport={'width':1440,'height':900});errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 p.goto(url,wait_until='domcontentloaded');p.wait_for_selector('#strip button');p.set_default_timeout(20000)
 nav=lambda name:p.locator('nav button[data-v="'+name+'"]').click()
 click=lambda a,v=None:p.locator('[data-a="'+a+'"]'+('[data-v="'+str(v)+'"]' if v is not None else '')).first.click()
 def state():return p.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
 # Real case selection, synchronized sites and minute display.
 nav('Corporate portfolio');click('mgPlant');click('mgSiteManage',1)
 assert 'SOUTHLINE' in p.inner_text('#siteLabel')
 p.select_option('#span','0.25');p.click('#advance');p.wait_for_function("document.querySelector('#clock').textContent.includes('07:15')")
 p.select_option('#span','1');p.click('#advance');p.wait_for_function("document.querySelector('#clock').textContent.includes('08:15')")
 assert state()['h']==1 and state()['management']['portfolio'][0]['campaign']['h']==1
 nav('Corporate portfolio');click('mgSiteManage',0);assert 'NORTHLINE' in p.inner_text('#siteLabel')
 nav('Baseline comparison');click('mgCaptureBaseline');p.select_option('#span','1');p.click('#advance')
 p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h===2")
 click('mgReplayBaseline');p.wait_for_selector('text=Actual versus counterfactual · 1 simulated hours')
 nav('Guided day');click('mgGuidedStart');p.wait_for_selector('text=06:45 · Shift handover')
 click('mgGuidedReview');assert '07:00 · Morning maintenance meeting' in p.inner_text('#page')
 click('mgGuidedReview');assert '07:15 · Overnight failures' in p.inner_text('#page')
 # Opening benchmark in a separate mode, preserving prior archived runs.
 nav('Home');click('mgNewMode','open')
 p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).enterprise.openingBenchmark===true")
 s=state();assert len(s['orders'])==84 and abs(s['nominalRate']*10*8760-150000)<1e-6
 # All recent and newly introduced screens at the narrow phone width.
 p.set_viewport_size({'width':320,'height':700})
 for name in ['Home','Guided day','Baseline comparison','Reports','Scorecard','Career','Challenges','Instructor','Campaigns','Corporate portfolio','Production','Help Guide']:
  nav(name);p.wait_for_timeout(60);assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
 p.set_viewport_size({'width':1440,'height':900});nav('Campaigns');p.once('dialog',lambda d:d.accept())
 p.set_input_files('#restore',longsave)
 p.wait_for_function("localStorage.getItem('rw.campaign.idb.2')==='1'",timeout=60000)
 p.reload();p.wait_for_selector('#strip button',timeout=60000)
 assert 'H87600' in p.inner_text('#clock')
 nav('Condition monitoring');assert 'archived observations' in p.inner_text('#page')
 with p.expect_download(timeout=30000) as dl:click('historyCSV')
 assert len(Path(dl.value.path()).read_text().splitlines())>=3651
 assert not errs,errs
 print('Continuity: site switch, synchronized clocks, guided day, baseline, benchmark, 320px, actual 10-year IndexedDB restore and 3650-reading CSV PASS')
 b.close()
