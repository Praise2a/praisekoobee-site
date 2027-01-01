from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 failures=p.evaluate("""async ()=>{
  let capture,failures=[]
  const $=id=>document.getElementById(id)
  URL.createObjectURL=b=>{capture=b;return 'blob:test'}
  HTMLAnchorElement.prototype.click=()=>{}
  for(let i=0;i<$('method').options.length;i++){
   $('method').value=i;$('method').onchange()
   capture=null
   $('reportFile').click()
   const html=await capture?.text()||''
   if(!html.includes('<svg')||!html.includes('<math')||/NaN|Infinity|[=">]undefined/.test(html))failures.push([i,$('msg').textContent,html.match(/.{0,22}(NaN|Infinity|undefined).{0,22}/)?.[0]])
  }
  return failures
 }""")
 print(failures)
 assert not failures
