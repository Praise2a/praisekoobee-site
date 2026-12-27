"""Real browser: enable QA, missing quality crew, quarantine, verification, SPC import."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 context=b.new_context(viewport={'width':1440,'height':980},accept_downloads=True);page=context.new_page();page.add_init_script('Math.random=()=>.99')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-04');page.click('#begin');page.click('#fyWorkspaceToggle')
 def jump(id):page.locator('button[data-jump="'+id+'"]').first.click()
 def state():return page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 jump('fyQuality');page.click('#fyEnableQuality');assert 'MANAGED' in page.locator('#fyQuality').inner_text()
 jump('fyWorkforce');page.click('#fyEnableWorkforce');page.select_option('#fyAbsenceEmployee','N-D-08');page.select_option('#fyAbsenceCount','1');page.click('#fyRecordAbsence');jump('fyQuality')
 assert 'Awaiting verification' in page.locator('#fyQuality').inner_text()
 def close(target):
  for _ in range(35):
   if page.locator('#go').count():break
   if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
   elif page.locator('#fyAck').count():page.click('#fyAck')
   elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
   elif page.locator('#normal').count():page.click('#normal')
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=target,timeout=30000);page.locator('.fyPortfolio button[data-mill="0"]').click();jump('fyQuality')
 close(1);assert state()['mills'][0]['qa']['holds'];assert state()['mills'][0]['history'][0]['qaInspection']['samples'][0]['values'] is None;assert page.locator('#fyDisableQuality').is_disabled()
 if os.getenv('QA_HOLD_SCREENSHOT'):page.locator('#fyQuality').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['QA_HOLD_SCREENSHOT'])
 page.locator('button[data-qaverify]').first.click();assert state()['mills'][0]['qa']['pending'];assert '$180' in page.locator('#fyQuality .fyTraceKpis').inner_text();close(2)
 record=state()['mills'][0]['history'][1];assert record['qaInspection']['verified'][0]['status']=='Verified release';assert record['checks']==1030;assert record['qaInspection']['samples'][0]['values']['wall'];assert 'Verified release' in page.locator('#fyQuality').inner_text()
 for target in [3,4,5,6]:close(target)
 # Identify a same-product stream with sufficient recorded evidence; use actual UI controls.
 hist=state()['mills'][0]['history'];counts=[sum(1 for r in hist for s in r.get('qaInspection',{}).get('samples',[]) if s['sku']==i and s['values']) for i in range(3)];sku=max(range(3),key=lambda i:counts[i]);assert counts[sku]>=2,counts
 page.select_option('#fyQASku',str(sku));page.select_option('#fyQAMetric','wall');page.click('#fyQAChart');assert page.locator('#fyQuality .qaChart svg').count()==1
 if os.getenv('QA_SPC_SCREENSHOT'):page.locator('#fyQuality .fyEnterpriseBlock').last.evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['QA_SPC_SCREENSHOT'])
 with page.expect_download() as dl:page.click('#fyQAExport')
 data=dl.value.path().read_text();assert 'Sorted-prime verification' in data and 'Wall thickness' in data and 'N-B0000001' in data
 with page.expect_download() as dl:page.click('#fyQASubgroups')
 assert all(len(line.split(','))==5 for line in dl.value.path().read_text().splitlines())
 with context.expect_page() as new:page.locator('#fyQuality .qaLink').click()
 spc=new.value;spc.on('pageerror',lambda e:errors.append(str(e)));spc.wait_for_load_state();spc.get_by_role('button',name='Analyze posted simulator subgroups').click(timeout=30000);spc.locator('#spcStudio[open]').wait_for();assert 'posted simulated groups' in spc.locator('#qc-source').inner_text();assert len(spc.locator('#qc-data').input_value().splitlines())==counts[sku];assert spc.locator('#qc-lsl').input_value();assert spc.locator('#qc-usl').input_value();assert spc.locator('#qc-apply').is_hidden()
 if os.getenv('QA_LAB_SCREENSHOT'):spc.screenshot(path=os.environ['QA_LAB_SCREENSHOT'])
 spc.close();page.reload();page.locator('#fyClock').wait_for();jump('fyQuality');assert 'MANAGED' in page.locator('#fyQuality').inner_text();page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyQuality').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1');assert page.locator('#fyQuality .qaTableScroll').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
 assert not errors,errors
 print('PASS: managed inspection, roster-caused quarantine, paid verification, posted subgroup CSV and live linked SPC studio, mobile and reload',flush=True);b.close()
