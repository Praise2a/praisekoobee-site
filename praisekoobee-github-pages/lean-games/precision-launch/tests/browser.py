from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1320,'height':960},ignore_https_errors=True)
 p.set_default_timeout(35000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:print(m.text[:130]) if m.type=='error' else None)
 p.on('dialog',lambda d:d.accept())
 p.goto(sys.argv[1],wait_until='domcontentloaded')
 p.wait_for_selector('#s0')
 print(p.evaluate("!!document.getElementById('field').getContext('webgl2')"),flush=True)
 assert p.locator('#controls input[type=range]:visible').count()==3
 for level,n in [(0,4),(1,8),(2,16),(3,32),(4,64),(5,20)]:
  p.select_option('#level',str(level))
  p.click('nav [data-page=sheet]')
  p.click('#generate')
  assert p.locator('#grid tbody tr').count()==n
  p.click('#batch')
  p.click('nav [data-page=report]')
  p.wait_for_selector('#apply')
  if level==3:
   assert '32 measured rows' in p.inner_text('#analysis')
   p.click('#follow')
   assert p.locator('#grid tbody tr').count()==20
   p.click('#batch')
   p.click('nav [data-page=report]')
   p.click('#apply')
   assert p.locator('#source option').count()==21
   p.select_option('#source','0')
   p.click('#confirmShots')
   p.click('nav [data-page=sheet]')
   with p.expect_download() as dl:p.click('#export')
   assert len(dl.value.path().read_text().splitlines())==58
 p.click('#choose')
 p.locator('#choices input').nth(0).uncheck()
 p.locator('#choices input').nth(5).check()
 p.click('#accept')
 p.click('nav [data-page=sheet]')
 p.click('#generate')
 assert p.locator('input[data-j="0"]').count()==0
 p.click('#batch')
 p.click('nav [data-page=report]')
 p.wait_for_selector('#apply')
 p.select_option('#level','4')
 p.select_option('#mode','2')
 p.click('#pin0')
 p.locator('#dial').press('ArrowRight')
 assert p.input_value('#n0')=='19'
 p.click('#done')
 p.click('#fire')
 p.wait_for_function("document.getElementById('result').textContent!=='Ready'")
 assert p.inner_text('#distance') in p.inner_text('#landingData')
 p.click('#repeat')
 p.wait_for_selector('#repeat:visible')
 assert p.inner_text('#shots')=='2'
 assert p.inner_text('#cash')=='$1480'
 p.click('nav [data-page=sheet]')
 assert p.locator('#grid tbody tr').count()==2
 for kind,n in [('half',32),('surface',50)]:
  p.select_option('#design',kind)
  p.click('#generate')
  p.click('#next')
  p.click('#batch')
  assert p.locator('#grid tbody tr').count()==n
  p.click('nav [data-page=report]')
  p.wait_for_selector('#apply')
  assert p.locator('#analysis svg').count()==6
  p.click('#apply')
  p.click('#confirmShots')
  assert "Observed mean" in p.inner_text("#history")
  print(p.inner_text('#history')[:100],flush=True)
  p.click('nav [data-page=sheet]')
 with p.expect_download() as dl:p.click('#export')
 assert len(dl.value.path().read_text().splitlines())==61
 p.select_option('#mode','1')
 p.set_viewport_size({'width':390,'height':844})
 for tab in ['range','sheet','report','verify']:
  p.click('nav [data-page='+tab+']')
  if tab=='sheet':
   p.select_option('#design','full')
   p.click('#generate')
   p.click('#batch')
  if tab=='report':assert p.locator('#analysis svg').count()==3
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),tab
 assert not errors,errors
 print('PASS')
