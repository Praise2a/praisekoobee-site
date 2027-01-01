from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 report=p.evaluate("""()=>{
 const $=id=>document.getElementById(id),missing=[]
 for(let i=0;i<$('method').options.length;i++){
 $('method').value=i;$('method').onchange()
 const sections=[]
 for(let j=0;j<10;j++){
  $('steps').children[j].click()
  const node=$('brief')
  if(!node.querySelector('h2')||!node.textContent.trim()||/\\bundefined\\b|NaN/.test(node.textContent.replace('undefined kappa','')))missing.push([i,j,node.textContent.slice(-80)])
  if(j===2&&!node.querySelector('math'))missing.push([i,j,'math'])
  if(j===4&&!node.querySelector('a[href^="https://support.minitab.com"]'))missing.push([i,j,'support'])
 }
 if(!$('plot').querySelector('svg')||!$('result').querySelector('table'))missing.push([i,'plot or table'])
 if($('options').children.length<2)missing.push([i,'quiz'])
 }
 return missing
 }""")
 print(report)
 assert not report
