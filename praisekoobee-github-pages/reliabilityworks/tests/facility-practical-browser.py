"""Actual app controls: recorded virtual exercise, CMMS draft and live yard/utility projection."""
import os,sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
chrome=os.environ.get('CHROMIUM','/usr/bin/chromium')
with sync_playwright() as w:
 for webgl in (True,False):
  args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] if webgl else ['--no-sandbox','--disable-webgl']
  b=w.chromium.launch(executable_path=chrome,args=args);p=b.new_page(viewport={'width':1440,'height':900})
  p.set_default_timeout(15000);errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
  p.goto(url,wait_until='domcontentloaded');p.wait_for_selector('#facilityExpand')
  def nav(name):p.locator('nav button[data-v="'+name+'"]').click()
  def read_state():return p.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
  p.select_option('#facilityArea','-2')
  assert 'Inbound due ≤24 h · 0' in p.locator('#facilityLogistics').inner_text()
  if webgl:
   assert p.locator('#mill').get_attribute('data-yard-gate')=='closed'
   assert p.locator('#mill').get_attribute('data-moving-trucks')=='0'
  # Real maintenance practical culminating in a draft (no new WO automatically).
  nav('Equipment lab');p.locator('#facilityPartButtons button').nth(0).click();wear=read_state()['assets'][3]['wear']
  p.click('#facilityPracticeStart')
  p.select_option('#facilityInstrument','Vibration analyzer');p.fill('#facilityProbe','5');p.click('#facilityRead')
  assert 'Training reference' in p.locator('#facilityReading').inner_text()
  for j in range(3):p.click('#facilityPracticeGo')
  assert p.get_attribute('#facilityAssemble','aria-pressed')=='true'
  if webgl and os.getenv('PRACTICAL_PREVIEW'):
   p.click('#facilityExpand');p.screenshot(path=os.getenv('PRACTICAL_PREVIEW'));p.click('#facilityExpand')
  p.select_option('#facilityPracticeChoice','replace');p.click('#facilityPracticeGo');p.click('#facilityPracticeGo')
  assert p.get_attribute('#facilityAssemble','aria-pressed')=='false'
  p.click('#facilityPracticeGo');p.wait_for_selector('#rwScope')
  assert 'FP-3-' in p.input_value('#rwScope') and p.input_value('#rwComponent')=='0'
  assert p.input_value('#rwServiceType')=='replace' and p.input_value('#rwMaterial0')=='1'
  assert len(read_state()['orders'])==0 and read_state()['assets'][3]['wear']==wear
  p.locator('#page [data-a="coreSubmitRequest"]').click()
  s=read_state();assert s['orders'][0]['approval']=='Pending' and s['orders'][0]['state']==0 and 'FP-3-' in s['orders'][0]['scope']
  assert s['assets'][3]['wear']==wear
  nav('Equipment lab');assert 'Linked WO 1' in p.locator('#facilityPractical').inner_text()
  # Real expedited requisition and receipt projected onto the yard.
  nav('Purchasing');p.fill('#Quantity','2');p.locator('[data-a="quotes"]').click();p.locator('[data-a="requisition"][data-v="2"]').click();p.locator('[data-a="approve"]').first.click()
  d=read_state()['deliveries'][0];eta=d['eta'];nav('Plant overview');p.select_option('#facilityArea','-2')
  assert 'Inbound due ≤24 h · '+('1' if eta<=24 else '0') in p.locator('#facilityLogistics').inner_text()
  p.uncheck('#interrupt')
  for _ in range(5):
   if read_state()['h']>=eta:break
   old=read_state()['h'];p.select_option('#span','24');p.click('#advance');p.wait_for_function("(h)=>JSON.parse(localStorage.getItem('rw.campaign.1')).h>=h+24",arg=old,timeout=20000)
  assert read_state()['deliveries'][0]['arrived'] is not None
  assert 'Receiving dock · 1' in p.locator('#facilityLogistics').inner_text()
  nav('Purchasing');p.locator('[data-a="releaseLot"]').first.click();assert read_state()['deliveries'][0]['received']
  # Actual production order and shipment; visual staging must not deduct stock.
  nav('Production');assert read_state()['enterprise']['finished'][0]>1
  p.fill('#entCustomer','Facility training customer');p.fill('#entTonnes','1');p.locator('[data-a="entCreateOrder"]').click()
  order=next(o for o in read_state()['enterprise']['orders'] if o['customer']=='Facility training customer');oid=order['id'];before=read_state()['enterprise']['finished'][0];nav('Plant overview');p.select_option('#facilityArea','-2')
  assert 'Dispatch staged · 0' not in p.locator('#facilityLogistics').inner_text(),p.locator('#facilityLogistics').inner_text()
  assert read_state()['enterprise']['finished'][0]==before
  nav('Production');p.fill('#entShip'+str(oid),'1');p.locator('[data-a="entShip"][data-v="'+str(oid)+'"]').click()
  assert any(x['id']==oid and x['tonnes']==1 for x in read_state()['enterprise']['shipments'])
  # Actual utility interruption, with state shown in campus and utility room.
  p.select_option('#entUtilityScenario','3');p.once('dialog',lambda d:d.accept());p.locator('[data-a="entUtilityInject"]').click()
  assert read_state()['enterprise']['utilities']['systems'][3]['failed']
  nav('Plant overview');p.select_option('#facilityArea','15')
  assert 'Unavailable / failed' in p.locator('#facilityUtility').inner_text()
  p.select_option('#facilityArea','-2');assert 'Receipts ≤24 h · 1' in p.locator('#facilityLogistics').inner_text()
  if webgl:
   assert p.locator('#mill').get_attribute('data-moving-trucks')=='2'
   if os.getenv('YARD_PREVIEW'):p.click('#facilityExpand');p.screenshot(path=os.getenv('YARD_PREVIEW'));p.click('#facilityExpand')
  # Yard effects follow recorded receipts / dispatch and actual running state.
  p.click('#facilitySound');p.click('#play')
  p.wait_for_function("document.querySelector('.facility-condition').dataset.audio.includes('truck')")
  p.click('#pause');p.click('#facilitySound')
  p.set_viewport_size({'width':390,'height':830});assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  p.click('#facilityExpand');p.click('#facilityExpand')
  assert not errs,errs
  print('PASS practical + CMMS draft + receipt + utility + responsive', 'WebGL2' if webgl else 'fallback',flush=True);b.close()
