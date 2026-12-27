"""Exercise real shared campaign career role, transfer, board and promotion workflow."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1380,'height':980});page.add_init_script('let x=171; Math.random=()=>{x=x*16807%2147483647;return x/2147483647}')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 page.locator('.fyQuickNav button[data-jump="fyCareer"]').click();page.click('#fySendOrder');state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert state['transfers'][0]['type']=='Production order';assert any(o['id']==900000000 for o in state['mills'][1]['mill']['orders']);assert not any(o['id']==state['transfers'][0]['source'] for o in state['mills'][0]['mill']['orders'])
 page.click('#fyEnableCareer');assert page.locator('#fySendKit').is_disabled()
 page.select_option('#fyproject','2');assert 'exceeds delegated capital authority' in page.locator('#fyCareer').inner_text()
 page.locator('button[data-objective="oee"]').click();page.select_option('#fyCapJob','1');page.locator('#fyCapBenefit').fill('15000');page.click('#fySubmitCapital');page.locator('button[data-capreview]').click()
 state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert state['mills'][0]['project']==2 and state['executive']['requests'][0]['status']=='Approved'
 if os.getenv('CAREER_SCREENSHOT'):page.click('#fyWorkspaceToggle');page.locator('#fyCareer').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['CAREER_SCREENSHOT'])
 for target in [1,2,3]:
  for i in range(35):
   if page.locator('#go').count():break
   if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
   elif page.locator('#fyAck').count():page.click('#fyAck')
   elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
   elif page.locator('#normal').count():page.click('#normal')
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
  assert page.locator('#go').count();page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(target)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===target",arg=target,timeout=20000)
  if page.locator('button[data-interview="1"]').count():break
 assert page.locator('button[data-interview="1"]').count();page.locator('button[data-interview="1"]').click();state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert state['profile']['level']==1;assert state['executive']['requests'][0]['status']=='Installed';assert state['mills'][0]['history'][0]['investment']==18000
 assert 'Shift Supervisor' in page.locator('#fyCareer .fyCareerHero').inner_text()
 page.locator('#fyCareerRecipient').fill('Training participant')
 with page.expect_download() as dl:page.locator('button[data-careercert]').last.click()
 assert dl.value.suggested_filename.endswith('.png')
 # Test the PNG emitted by the actual UI and the role/plant identity stamped at promotion.
 assert state['profile']['awards'][0]['plant'] in (0,1)
 assert ('North Mill' if state['profile']['awards'][0]['plant']==0 else 'South Mill') in page.locator('button[data-careercert]').last.inner_text()
 from PIL import Image
 with Image.open(dl.value.path()) as im:assert im.size==(1800,1200)
 if os.getenv('CERT_PREVIEW_DIR'):
  os.makedirs(os.environ['CERT_PREVIEW_DIR'],exist_ok=True)
  # Illustrative records only: use the rendered PNG path, not any stored career changes.
  for level,plant,person,filename in [(1,0,'Praise Koobee','shift-supervisor.png'),(7,None,'Sample Participant','director-example.png')]:
   with page.expect_download() as example:
    page.evaluate("""async ([level,plant,person])=>{const {certificate,careerAward}=await import('./career.js?v=cert1');certificate(careerAward(level,80,level===1?3:240,'2026-12-26',plant),person)}""",[level,plant,person])
   example.value.save_as(os.path.join(os.environ['CERT_PREVIEW_DIR'],filename))
 if os.getenv('CAREER_SCREENSHOT'):page.locator('#fyCareer').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['CAREER_SCREENSHOT'])
 page.click('#exit');page.locator('dialog.unifiedCampaign').wait_for(state='detached',timeout=30000);page.click('#portfolio');page.wait_for_function("document.querySelector('#fyCareer')?.open",timeout=30000);assert 'Shift Supervisor' in page.locator('#fyCareer .fyCareerHero').inner_text()
 assert not errors,errors
 print('PASS: open-practice transfer, graded role restriction, board capital approval and actual cost, development objective and promotion interview',flush=True);b.close()
