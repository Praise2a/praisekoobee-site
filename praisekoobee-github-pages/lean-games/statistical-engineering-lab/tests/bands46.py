from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 p.select_option('#method','7')
 p.click('#edit')
 for i,count in enumerate([0,2,2,4]):
  p.select_option('#bands',index=i)
  assert p.locator('#plot polyline').count()==count
 p.fill('#referenceY','5')
 assert 'Ref = 5' in p.inner_text('#plot')
 p.select_option('#level','99')
 assert '99% PI' in p.inner_text('#plot')
 print('CI, PI and reference checks passed')
