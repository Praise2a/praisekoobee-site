from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 result=p.evaluate("""async()=>{
 const $=id=>document.getElementById(id)
 let blob,fail=[],n=0
 URL.createObjectURL=b=>{blob=b;return 'blob:check'}
 HTMLAnchorElement.prototype.click=()=>{}
 $('fieldOpen').click()
 for(const f of [...$('family').options]){
  $('family').value=f.value;$('family').onchange()
  for(const opt of [...$('exercise').options]){
   $('exercise').value=opt.value;$('exercise').onchange()
   const field=$('fieldwork').querySelector('[data-note]')
   field.value='Tube 441 <script>test</script> & risk'
   blob=null;$('reportEntry').click()
   const html=await blob.text()
   const doc=new DOMParser().parseFromString(html,'text/html')
   if(!doc.body.textContent.includes(field.value)||doc.querySelector('input,button,textarea,script,select')||!doc.querySelector('a[href^="https://support.minitab.com"]')||doc.querySelectorAll('svg').length!==$('fieldwork').querySelectorAll('svg').length)fail.push(opt.value)
   n++
  }
 }
 return {n,fail}
 }""")
 print(result)
 assert result=={'n':127,'fail':[]}
