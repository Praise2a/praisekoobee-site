"""Verify the cross-tab engineering handoff in the actual simulator and a linked lab."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 ctx=b.new_context(viewport={'width':1280,'height':960});page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 page.locator('.fyQuickNav button[data-jump="fyLabs"]').click();assert page.locator('.fyLabGrid section').count()==9
 with ctx.expect_page() as new:
  page.locator('.fyLabGrid section').nth(6).get_by_role('link',name='Open lab').click()
 lab=new.value;lab.get_by_text('Send recommendation to mill',exact=True).wait_for(timeout=30000)
 assert 'North Mill' in lab.locator('details').first.inner_text()
 lab.get_by_text('Send recommendation to mill',exact=True).click()
 page.locator('button[data-labapprove="6"]').wait_for(timeout=20000);page.locator('button[data-labapprove="6"]').click();assert 'Request express coils' in page.locator('#fyLabs table').inner_text()
 assert page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1')).mills[0].plan.rush===true")
 assert page.evaluate("!JSON.parse(localStorage.getItem('erw.campaign.v1')).mills[1].plan.rush")
 lab.close()
 page.locator('.fyPortfolio button[data-mill="1"]').click();assert 'South Mill' in page.locator('#fyLabs .fyLabHeader').inner_text();assert 'No engineering decisions recorded yet.' in page.locator('#fyLabs').inner_text()
 # Measurement result handoff uses the existing lab evidence event.
 with ctx.expect_page() as new:
  page.locator('.fyLabGrid section').nth(0).get_by_role('link',name='Open lab').click()
 msa=new.value;send=msa.get_by_text('Send recommendation to mill',exact=True);send.wait_for(timeout=30000);assert send.is_disabled()
 msa.evaluate("window.dispatchEvent(new CustomEvent('mill-evidence',{detail:45}))")
 send.click();page.locator('button[data-labapprove="0"]').wait_for(timeout=20000);page.locator('button[data-labapprove="0"]').click()
 assert page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1')).mills[1].mill.inspectionHold===true")
 assert 'Measurement-system hold: active' in page.locator('#fyLabs').inner_text()
 if os.getenv('ENGINEERING_SCREENSHOT'):page.locator('#fyLabs').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['ENGINEERING_SCREENSHOT'])
 assert not errors,errors
 print('PASS: nine lab links, cross-tab evidence and recommendation, explicit approval, plant isolation, inspection hold and real engine plan',flush=True)
 b.close()
