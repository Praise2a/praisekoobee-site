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
 p.click('#fire')
 p.wait_for_function("document.getElementById('result').textContent!=='Ready'")
 p.click('nav [data-page=sheet]')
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
