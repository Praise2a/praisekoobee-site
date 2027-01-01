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
 p.on('pageerror',lambda e: errors.append(str(e)))
 errors=[]
 for i in [0,6,9,22,27,30,35,44,49,111,154,162,167,169,173,180,184,188]:
  print(i,flush=True)
  p.select_option('#method',str(i))
  p.evaluate("""()=>{const el=document.querySelector('#chartSub');el.value='Lot <A> & coil';el.oninput()}""")
  with p.expect_download() as event:p.evaluate("document.querySelector('#reportFile').click()")
  html=event.value.path().read_text()
  assert '<svg' in html and '<math' in html and 'Lot &lt;A&gt; &amp; coil' in html and 'NaN' not in html,i
  assert not errors,errors
 print('Report checks passed')
