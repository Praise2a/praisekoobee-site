from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 import json
 def instrument(route):
  res=route.fetch()
  route.fulfill(response=res,body=res.text()+"""\nwindow.snapshot=()=>JSON.stringify({name:lessons[k][0],rows,columns,model,y:+$('response').value,x:+$('factor').value,target:$('target').valueAsNumber})""")
 p.route('**/app.js*',instrument)
 p.goto(sys.argv[1])
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])')
 data=p.evaluate("""()=>Array.from(document.querySelector('#method').options,(o,i)=>{let m=document.querySelector('#method');m.value=i;m.onchange();return JSON.parse(snapshot())})""")
 assert len(data)==189 and all(d['model'] for d in data)
 json.dump(data,open(sys.argv[2],'w'))
