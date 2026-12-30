from playwright.sync_api import sync_playwright
import sys,json
url,browser=sys.argv[1:3]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=browser,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1440,'height':900})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url)
 nav=lambda n:page.locator('nav button[data-v="'+n+'"]').click()
 nav('Asset register');page.wait_for_selector('#rwName')
 page.locator('summary').filter(has_text='Operating environment and practices').click()
 page.fill('#rwMechanicalLoad','140');page.fill('#rwTemperature','55');page.fill('#rwMoisture','90');page.fill('#rwDust','2.5')
 page.locator('[data-a="coreAssetSave"]').first.click()
 page.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).assets[3].master.mechanicalLoad===140")
 state=lambda:page.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
 before=state()['assets'][3];assert before['master']['moisture']==90
 assert 'Deterioration and service evidence' in page.locator('#page').inner_text()
 page.uncheck('#interrupt');page.select_option('#span','1');page.click('#advance')
 page.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h===1")
 after=state()['assets'][3]
 assert after['hours']==before['hours']+1 and after['wear'][0]>before['wear'][0]
 assert after['componentAges'][0]>before['age']
 nav('Equipment lab')
 text=page.locator('#page').inner_text();assert 'Forming stand' in text
 nav('Asset register');assert 'Virtual operating age' in page.locator('#page').inner_text()
 page.reload();nav('Asset register');assert state()['assets'][3]['master']['mechanicalLoad']==140
 page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 assert not errors,errors
 print('Deterioration browser: environment & mechanical loading saved, live clock changed same physical asset wear/age, persistence and mobile layout passed')
 b.close()
