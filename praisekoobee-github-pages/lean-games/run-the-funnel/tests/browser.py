"""Run the real browser game. Serve repository's website directory before running."""
import os
from playwright.sync_api import sync_playwright
url=os.getenv('FUNNEL_URL','http://127.0.0.1:8920/lean-games/run-the-funnel/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-gpu','--disable-webgl'])
 page=b.new_page(viewport={'width':1440,'height':900});page.set_default_timeout(90000)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?still=1',wait_until='domcontentloaded')
 page.wait_for_function('window.RFUI && RFUI.S.mode==="intro"')
 assert page.locator('#rf-nogl').is_visible()
 page.get_by_role('button',name='Start the year',exact=True).focus();page.keyboard.press('Enter')
 assert page.evaluate('RFUI.S.mode')=='play'
 assert page.locator('.rf-next').inner_text().startswith('Next:')
 assert page.locator('.rf-steps [aria-current=step]').count()==1
 assert page.evaluate("document.activeElement.matches('#rf-card h2')")
 # Keyboard inspection does not require a 3D crate click.
 page.locator('#rf-inspect-pick').select_option('c1')
 assert 'G3 Execution' in page.locator('#rf-inspect-detail').inner_text()
 page.locator('.rf-lb').filter(has_text='3').first.click()
 assert page.evaluate('RFUI.S.g.limit')==3
 assert page.evaluate('document.activeElement.classList.contains("rf-lb")')
 count=0;closed=0;failures=0
 while page.evaluate('RFUI.S.g.phase')!='done':
  count+=1;assert count<250
  phase=page.evaluate('RFUI.S.g.phase')
  if phase=='ideas':
   nocase=page.evaluate('RF.of(RFUI.S.g,"g0")[0].nocase')
   if nocase:page.get_by_role('button',name='Ask for a business case. It comes back next month.',exact=True).click()
   else:page.get_by_role('button',name='Take it to G1',exact=True).click()
  elif phase=='pull':
   page.get_by_role('button',name='Pull into G3',exact=True).first.click()
  elif phase=='close':
   if page.get_by_role('button',name='Send it back to G2 for proper planning',exact=True).count():
    page.get_by_role('button',name='Send it back to G2 for proper planning',exact=True).click();failures+=1
   else:
    # Deliberately skip a handover item on the first closure; replay/restart resets it.
    if closed==0:page.get_by_role('button',name='Knowledge',exact=False).first.click()
    page.get_by_role('button',name='Sign off and move on',exact=True).click();closed+=1
  else:
   forecast=page.evaluate('RF.capacity(RFUI.S.g)')
   if forecast['n'] and forecast['once']>0:
    assert 'G4/G5 activities' in page.locator('#rf-card').inner_text()
   page.locator('#rf-card').get_by_role('button',name='Run month',exact=False).click()
   posted=page.evaluate('RFUI.S.g.hist.at(-1)')
   assert abs(posted['pool']-forecast['pool'])<1e-9 and abs(posted['per']-forecast['per'])<1e-9
 assert page.evaluate('RFUI.S.g.month')==12 and page.evaluate('RFUI.S.g.hist.length')==12
 assert page.locator('#rf-card').inner_text().find('Your year:')>=0
 assert 'NaN' not in page.locator('#rf-card').inner_text()
 print('PASS complete desktop game',count,'decisions',closed,'signoffs',failures,'failed gates',flush=True)
 page.get_by_role('button',name='Watch your year again',exact=True).click()
 page.get_by_role('button',name='Pause',exact=True).click()
 slider=page.locator('#rf-card input[type=range]');slider.focus();page.keyboard.press('Home')
 page.locator('#rf-inspect-pick').select_option('c1')
 assert 'G3 Execution' in page.locator('#rf-inspect-detail').inner_text()
 slider.focus();page.keyboard.press('End')
 f=page.evaluate('RFUI.S.replay.f[RFUI.S.replay.i]')
 assert f['month']==12
 if any(x['id']=='c1' and x['st']=='closed' for x in f['items']):assert 'Closed' in page.locator('#rf-inspect-detail').inner_text()
 page.get_by_role('button',name='Back to start',exact=True).click()
 assert page.evaluate('RFUI.S.mode')=='intro' and page.locator('#rf-sel').inner_text()==''
 page.get_by_role('button',name='Start the year',exact=True).click()
 assert page.evaluate('RFUI.S.g.month')==0 and page.evaluate('RFUI.S.g.hist.length')==0
 print('PASS replay keyboard inspection and reset',flush=True)
 assert not errors,errors
 m=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 merr=[];m.on('pageerror',lambda e:merr.append(str(e)))
 m.goto(url+'?still=1',wait_until='domcontentloaded');m.wait_for_function('window.RFUI&&RFUI.S.mode==="intro"')
 assert m.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 m.get_by_role('button',name='Start the year',exact=True).tap();assert m.evaluate('RFUI.S.mode')=='play'
 m.locator('#rf-open-right').tap();assert m.locator('#rf-open-right').get_attribute('aria-expanded')=='true';assert m.locator('#rf-open-left').get_attribute('aria-expanded')=='false'
 m.locator('#rf-inspect-pick').select_option('c2');assert 'G3 Execution' in m.locator('#rf-inspect-detail').inner_text()
 m.locator('#rf-open-left').tap();assert m.locator('#rf-open-left').get_attribute('aria-expanded')=='true'
 m.get_by_role('button',name='Take it to G1',exact=True).tap()
 assert m.evaluate('RFUI.S.g.p.i1.status')=='g1'
 assert not merr,merr
 print('PASS mobile 390px touch decisions, exclusive panels and inspector',flush=True)
 b.close()
