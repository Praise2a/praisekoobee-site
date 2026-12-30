"""End-to-end plant viewer, responsive controls, and fallback."""
import os,sys
from playwright.sync_api import sync_playwright
url=sys.argv[1]
chrome=os.environ.get('CHROMIUM','/usr/bin/chromium')
with sync_playwright() as w:
 for software in (True,False):
  args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] if software else ['--no-sandbox','--disable-webgl']
  b=w.chromium.launch(executable_path=chrome,args=args)
  p=b.new_page(viewport={'width':1440,'height':900});errs=[];p.on('pageerror',lambda x:errs.append(str(x)))
  p.set_default_timeout(15000)
  p.goto(url,wait_until='domcontentloaded');p.wait_for_selector('#facilityExpand')
  assert p.locator('#facilityArea option').count()==36
  p.select_option('#facilityArea','-2');assert 'Facility map' in p.locator('#facilityHeading').inner_text()
  if software and os.getenv('CAMPUS_PREVIEW'):
   p.click('#facilityExpand');p.screenshot(path=os.getenv('CAMPUS_PREVIEW'));p.click('#facilityExpand')
  p.select_option('#facilityArea','20');assert 'Buildings' in p.locator('#facilityHeading').inner_text()
  p.select_option('#facilityArea','3');assert 'Forming section' in p.locator('#facilityHeading').inner_text()
  p.select_option('#facilityLine','4');assert p.locator('#bay').inner_text().startswith('LINE 5')
  p.locator('nav button[data-v="Equipment lab"]').click()
  p.wait_for_selector('#facilityModel')
  assert 'Rolling mill stand' in p.locator('#facilityHeading').inner_text()
  for k in range(14):
   p.select_option('#facilityModel',str(k));assert p.locator('#facilityPartButtons button').count()==5
   p.locator('#facilityPartButtons button').nth(3).click();assert 'Reference inspection point' in p.locator('#facilityPartDetail').inner_text()
  p.click('#facilityAssemble');assert p.get_attribute('#facilityAssemble','aria-pressed')=='true'
  assert p.locator('#facilityMotion').is_disabled();p.click('#facilityAssemble');p.select_option('#facilityModel','8')
  if software:p.click('#facilityMotion');assert p.get_attribute('#facilityMotion','aria-pressed')=='true';p.click('#facilityMotion')
  p.click('#facilityLeft');p.click('#facilityZoomIn');p.click('#facilityZoomOut')
  p.click('#facilityExpand');assert p.locator('#plant').evaluate("e=>e.classList.contains('facility-expanded')")
  p.keyboard.press('Escape');assert not p.locator('#plant').evaluate("e=>e.classList.contains('facility-expanded')")
  p.select_option('#facilityModel','-1');assert 'Current modeled health' in p.locator('#facilityPartDetail').inner_text()
  p.select_option('#facilityInstrument','Reference gauge');p.click('#facilityRead');assert 'Calibration error' in p.locator('#facilityReading').inner_text()
  assert p.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1')).assets[43].facilityChecks.length===1")
  p.set_viewport_size({'width':390,'height':830})
  p.click('#facilityExpand');assert p.locator('#facilityExpand').is_visible();p.click('#facilityExpand')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  p.locator('nav button[data-v="Plant overview"]').click()
  p.select_option('#facilityArea','-2');assert 'Facility map' in p.locator('#facilityHeading').inner_text()
  if software:
   assert not p.locator('.facility-fallback').is_visible()
   if os.getenv('FACILITY_PREVIEW'):p.screenshot(path=os.environ['FACILITY_PREVIEW'])
  else:
   assert p.locator('.facility-fallback').is_visible()
   p.locator('.facility-fallback [data-area="0"]').click();assert 'Raw material receiving' in p.locator('#facilityHeading').inner_text()
  # Request, plan, authorize and start a simulated work order through ordinary app controls.
  p.set_viewport_size({'width':1440,'height':900})
  p.select_option('#facilityArea','-1');p.select_option('#facilityLine','0')
  p.locator('#strip button').nth(3).click()
  p.locator('#page [data-a="request"]').first.click()
  p.locator('#page [data-a="work"]').first.click()
  p.check('#ok1');p.locator('#page [data-a="work"]').first.click()
  p.locator('#page [data-a="work"]').first.click()
  assert 'In progress' in p.locator('#page').inner_text()
  p.locator('nav button[data-v="Plant overview"]').click()
  p.select_option('#facilityArea','-1')
  assert '1 active work / verification record' in p.locator('#facilityWork').inner_text()
  if software:
   assert p.locator('#mill').get_attribute('data-active-work-teams')=='1'
   if os.getenv('WORK_PREVIEW'):
    p.click('#facilityExpand');p.screenshot(path=os.getenv('WORK_PREVIEW'));p.click('#facilityExpand')
  p.uncheck('#interrupt');p.select_option('#span','8');p.click('#advance')
  p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).orders[0].state===4")
  if software:assert p.locator('#mill').get_attribute('data-verify-work-teams')=='1'
  assert '1 active work / verification record' in p.locator('#facilityWork').inner_text()
  assert not errs,errs
  print('PASS', 'WebGL2' if software else 'fallback',flush=True)
  b.close()
