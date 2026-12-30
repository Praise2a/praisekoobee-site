import sys
from playwright.sync_api import sync_playwright
url,browser=sys.argv[1:3]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=browser,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':390,'height':844},accept_downloads=True);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(url);p.wait_for_selector('#strip button')
 def nav(name):p.locator('nav button[data-v="'+name+'"]').click()
 def hit(a):p.locator('[data-a="'+a+'"]').first.click()
 def state():return p.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
 nav('Clock & calendar');p.fill('#rwClockHour','0');p.fill('#rwClockMinute','15');p.select_option('#rwClockKind','load');p.fill('#rwClockLoad','75');hit('mgClockSchedule')
 p.select_option('#span','1');p.click('#advance');p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).minute===15")
 assert state()['h']==0 and state()['load']==75
 assert 'Scheduled operational action' in p.locator('#msg').inner_text()
 nav('Corporate portfolio');hit('mgPlant')
 nav('Clock & calendar');p.uncheck('#rwPauseequipment');p.uncheck('#rwPausescheduled');hit('mgClockConfig')
 p.fill('#rwClockMinute','15');p.select_option('#rwClockKind','review');hit('mgClockSchedule')
 p.select_option('#span','0.25');p.click('#advance');p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).minute===30")
 s=state();assert s['management']['portfolio'][0]['campaign']['minute']==30 and s['clockControl']['events'][-1]['closed']
 p.uncheck('#interrupt');p.select_option('#span','24');p.click('#advance');p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h===24")
 nav('Reports');assert 'Daily close' in p.locator('#page').inner_text();hit('mgClockReport')
 assert state()['h']==24
 assert not errors,errors
 assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
 p.set_viewport_size({'width':320,'height':800});nav('Clock & calendar')
 assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
 print('PASS minute action and exact cross-site minute synchronization, independent interruption, daily/final reports, mobile at 320px.')
 b.close()
