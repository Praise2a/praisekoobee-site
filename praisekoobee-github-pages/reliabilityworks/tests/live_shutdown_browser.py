from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=sys.argv[2],headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
    page=browser.new_page(viewport={'width':1440,'height':900});page.set_default_timeout(45000)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1],wait_until='domcontentloaded');page.wait_for_selector('nav button')
    def tab(name):page.locator('nav button[data-v="'+name+'"]').click()
    def click(name):page.locator('[data-a="rx'+name+'"]').first.click()
    def state():return page.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
    def fill(k,v):page.locator('#'+k).fill(str(v))
    def check(k):page.locator('#'+k).check()
    tab('Shutdown');click('newShutdown');click('bindLiveShutdown')
    assert len(state()['rwRisk']['shutdown']['live']['links'])==85
    assert len(state()['orders'])==85
    click('mobilizeLive');assert len(state()['staff'])==59
    click('liveOT');check('rxreviewall');click('reviewLive');click('reserveLive')
    assert state()['orders'][4]['reserved']
    click('planLive')
    if any(o['state']==0 for o in state()['orders']):
        fill('rxliveextend','48');click('extendLive');click('planLive')
    assert all(o['state']==1 for o in state()['orders'])
    fill('rxlivejsa','Simulated planning and documented permit review')
    for j in range(6):check('rxlivepermit'+str(j))
    click('authorizeLive');assert all(o['state']==2 for o in state()['orders'])
    for j in range(5):check('rxliveready'+str(j))
    click('readyLive');assert state()['rwRisk']['shutdown']['live']['ready']
    click('startLive');assert state()['orders'][0]['state']==3
    page.locator('[data-a="rxadvanceLive"][data-v="8"]').click()
    assert state()['orders'][0]['state']==4
    for j in range(4):check('rxlivecheck'+str(j))
    fill('rxliveevidence','Simulated inspection and documented acceptance')
    click('verifyLive');assert state()['orders'][0]['state']==5
    click('startLive');assert any(o['state']==3 for o in state()['orders'][1:])
    page.reload();page.wait_for_selector('nav button');tab('Shutdown')
    assert '1/85' in page.inner_text('#page')
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    assert not errors,errors
    print('PASS live turnaround browser: 85 separate linked WOs, real crew/review/reserve/schedule/authorize, first live work and actual verified closure, dependency starts, persisted mobile layout')
    browser.close()
