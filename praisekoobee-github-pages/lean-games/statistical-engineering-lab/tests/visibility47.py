from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 errors=p.evaluate("""()=>{
 const issues=[], $=id=>document.getElementById(id)
 for(let i=0;i<$('method').options.length;i++){
  $('method').value=i;$('method').onchange()
  const stray=[...document.querySelectorAll('#main [hidden]')].filter(t=>t.getClientRects().length).map(t=>t.id||t.textContent.slice(0,25))
  if(stray.length)issues.push([i,stray])
  if($('intervalSwitch').getClientRects().length){
   const before=$('plot').innerHTML;$('alternate').click()
   if(before===$('plot').innerHTML)issues.push([i,'ineffective alternate'])
  }
 }
 return issues
 }""")
 print(errors)
 assert not errors
