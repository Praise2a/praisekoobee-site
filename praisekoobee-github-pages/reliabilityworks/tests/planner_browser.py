from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport={'width':1280,'height':1050})
 p.set_default_timeout(6000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1])
 def click(a):p.locator('[data-a="'+a+'"]').first.click()
 def page(name):p.locator('nav button[data-v="'+name+'"]').click()
 click('request');page('Planner')
 click('window')
 p.select_option('#outage','1')
 click('checkSlot')
 assert 'Finish H6' in p.inner_text('#conflictText')
 click('book')
 assert p.locator('.track').count()==1
 click('freeze')
 assert '0 of 1' in p.inner_text('#page')
 p.fill('#StartHour','1')
 p.once('dialog',lambda d:d.accept())
 click('book')
 assert 'Scheduled WO' in p.inner_text('#msg')
 p.select_option('#period','3')
 assert 'Capacity forecast' in p.inner_text('#page')
 p.reload();page('Planner')
 assert '0 of 1' in p.inner_text('#page')
 p.set_viewport_size({'width':375,'height':760})
 assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 assert not errors,errors
 print('Planner passed')
