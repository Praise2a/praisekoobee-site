"""Actual SCADA UI: independent auxiliary condition, pressure/current, posted maintenance and fault escalation."""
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
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(n)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===n",arg=n,timeout=30000);mill(0);jump('fyAuxiliary')


 jump('fyAuxiliary');assert 'STANDARD DUTY ESTIMATES' in page.locator('#fyAuxiliary').inner_text()
 page.check('#fyAuxEnabled');page.uncheck('#fyAuxAuto');page.click('#fySaveAux')
 assert 'INDEPENDENT MONITORING' in page.locator('#fyAuxiliary').inner_text();assert state()['mills'][0]['auxiliary']['enabled'];assert len(state()['mills'][0]['auxiliary']['wear'])==14
 jump('fyPanel');page.uncheck('#fyauto');jump('fyAuxiliary');page.select_option('#fyAuxAsset','compressor');page.click('#fyAuxService');assert state()['mills'][0]['auxiliary']['pending']['asset']=='compressor'
 jump('fyScada');page.locator('[data-scada-asset="compressor"]').click();assert 'Independent auxiliary simulation' in page.locator('#scadaAsset').inner_text();assert 'Motor current' in page.locator('#scadaAsset').inner_text();assert 'Modeled pressure' in page.locator('#scadaAsset').inner_text()
 if os.getenv('AUX_SCADA_SCREENSHOT'):
  page.set_viewport_size({'width':1440,'height':1400});page.locator('#fyScada .scadaSplit').screenshot(path=os.environ['AUX_SCADA_SCREENSHOT']);page.set_viewport_size({'width':1440,'height':980})
 close(1);m=state()['mills'][0];assert m['history'][0]['auxiliary']['serviceCompleted'];assert m['history'][0]['auxiliary']['work'][0]['asset']=='compressor';assert not m['auxiliary']['pending'];assert m['history'][0]['maintenance']>=m['history'][0]['auxiliary']['cost']
 # Separate browser-only test scenario: seed a high-wear tag and a fixed fault
 # roll. The actual engine, UI alarm and record workflow remain unchanged.
 s=state();m=s['mills'][0];m['auxiliary']['wear']['ut']=95;m['auxRolls']={k:(0 if k=='ut' else .99) for k in m['auxiliary']['wear']};m['failureRoll']=.99
 page.evaluate("(s)=>localStorage.setItem('erw.campaign.v1',JSON.stringify(s))",s);page.reload();page.locator('#fyClock').wait_for();jump('fyAuxiliary')
 assert 'Modeled fault' in page.locator('#fyAuxiliary').inner_text();assert 'Inspection hold' in page.locator('#fyAuxiliary').inner_text()
 if os.getenv('AUX_MONITOR_SCREENSHOT'):
  page.set_viewport_size({'width':1440,'height':1400});page.locator('#fyAuxiliary .fyEnterpriseBlock').nth(1).screenshot(path=os.environ['AUX_MONITOR_SCREENSHOT']);page.set_viewport_size({'width':1440,'height':980})
 jump('fyScada');alarm=page.locator('button[data-ackalarm$=":ut:aux-fault"]');assert alarm.count()==1;alarm.click();assert page.locator('#scadaAlarms').get_by_text('Acknowledged').count()>0
 close(2);m=state()['mills'][0];r=m['history'][1];assert r['auxiliary']['failures']>=1;assert r['shipped']==0;assert any(e['asset']=='ut' for e in r['auxiliary']['escalations']);assert any('Ultrasonic inspection' in a['note'] for a in m['actions']);assert any(a['asset']=='ut' and a['ack'] for a in r['scada']['alarms'])
 with page.expect_download() as dl:page.click('#fyAuxCSV')
 csv=dl.value.path().read_text();assert 'Pressure kPa' in csv and 'compressor' in csv and 'ut' in csv
 page.reload();page.locator('#fyClock').wait_for();jump('fyAuxiliary');assert 'INDEPENDENT MONITORING' in page.locator('#fyAuxiliary').inner_text()
 page.set_viewport_size({'width':390,'height':844});assert page.locator('#fyAuxiliary').evaluate('(e)=>e.getBoundingClientRect().right<=window.innerWidth+1');assert page.locator('#fyAuxiliary .auxTable').first.evaluate('(e)=>e.scrollWidth>e.clientWidth')
 assert not errors,errors;print('PASS: independent SCADA grid and telemetry, actual auxiliary PM, actual inspection fault, alarm acknowledgement and handover, export and reload/mobile',flush=True);b.close()
