from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 ans=p.evaluate("""async()=>{
 const m=await import('./attributes.js?v=checks56'),g=await import('./graphics.js?v=checks56')
 let n=0
 function invalid(test){
  try{test()}catch(e){if(e instanceof TypeError||e instanceof ReferenceError)throw e;n++;return}
  throw Error('Invalid input accepted')
 }
 for(let k of [30,31,32,33,47,48]){
  for(const a of ['','*','-1','2.4','Infinity','NaN','1e20','  ']){
   invalid(()=>m.attributes(k,[[a,'8'],['2','7']],0,1,[1]))
  }
  if(k!==32)for(const x of ['0','','-2','NaN'])invalid(()=>m.attributes(k,[['1',x],['2','9']],0,1,[1]))
  if([30,31,47].includes(k))invalid(()=>m.attributes(k,[['9','8'],['2','8']],0,1,[1]))
  invalid(()=>m.attributes(k,[['0','8'],['0','8']],0,1,[1]))
  const a=m.attributes(k,[['1','10'],['4','11'],['1','8']],0,1,[1])
  const svg=m.attributePlot(a,'Test','#005599')
  if((svg.match(/V[^H]+H/g)||[]).length<9||/NaN|Infinity/.test(svg))throw Error('Bad step path')
 }
 for(const k of ['rareG','rareT'])for(const a of [[1,2],[1,3,2],[1,NaN,3],[0,Infinity,4]])invalid(()=>g.monitoring(k,a,0,()=>{},()=>{}))
 const $=id=>document.getElementById(id)
 for(let i of [1,6,27,30,31,32,33,47,48,155,168]){
  $('method').value=i;$('method').onchange()
  const row=$('sheet').querySelector('input[data-row="0"][data-col="'+$('response').value+'"]')
  row.value='NaN';row.dispatchEvent(new Event('input',{bubbles:true}));$('run').click()
  if($('result').textContent||$('plot').querySelector('svg')||!$('msg').textContent)throw Error('Stale or invalid study '+i)
  n++
 }
 return n
 }""")
 print(ans,'invalid inputs rejected')
