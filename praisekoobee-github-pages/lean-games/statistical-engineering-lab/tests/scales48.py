from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 p.set_default_timeout(5000)
 for i in [30,31,32,33,47,48,162,168]:
  p.select_option('#method',str(i))
  p.click('#edit')
  old=p.locator('#plot').inner_html()
  p.fill('#axisMax','200')
  assert p.locator('#plot').inner_html()!=old,i
  p.fill('#axisMax','-10')
  assert p.inner_text('#axisMessage') and p.locator('#plot').inner_html()==old
  p.click('#axisAuto')
  assert p.locator('#plot').inner_html()==old
  p.locator('#plot circle').first.dispatch_event('click')
  assert p.inner_text('#pointInfo')
 print('Scale controls and point labels passed')
