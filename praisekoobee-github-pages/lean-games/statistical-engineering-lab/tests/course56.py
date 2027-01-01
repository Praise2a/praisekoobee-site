from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 print(p.evaluate("""()=>{
 const $=id=>document.getElementById(id)
 for(const opt of [...$('method').options]){
  $('method').value=opt.value;$('method').dispatchEvent(new Event('change'))
  for(const btn of $('options').querySelectorAll('button')){
   btn.click()
   if($('feedback').textContent.startsWith('Correct'))break
  }
 }
 $('fieldOpen').click()
 for(const f of [...$('family').options]){
  $('family').value=f.value;$('family').onchange()
  for(const ex of [...$('exercise').options]){
   $('exercise').value=ex.value;$('exercise').onchange()
   for(const b of $('choices').querySelectorAll('button')){
    b.click()
    if($('explain').textContent.startsWith('Correct'))break
   }
   for(const text of $('fieldwork').querySelectorAll('textarea[data-note]')){
    text.value='Automated end-to-end evidence test.';text.oninput()
   }
   if($('reviewed').disabled)throw Error(ex.textContent)
   $('reviewed').click()
  }
 }
 $('pathOpen').click()
 return [$('totalPath').textContent,$('score').textContent,$('fieldCount').textContent,$('portfolioCount').textContent]
 }"""))
 p.reload();p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])')
 p.click('#pathOpen')
 assert p.inner_text('#pathCount')=='236 / 236'
 with p.expect_download() as dl:p.click('#pathExport')
 import csv
 rows=list(csv.reader(open(dl.value.path())))
 assert len(rows)==237 and all(row[-1]=='Yes' for row in rows[1:])
 print('COURSE END TO END PASS')
