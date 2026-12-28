from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('#brief h2',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 import numpy as np
 p.set_default_timeout(5000)
 p.click('#fieldOpen')
 p.select_option('#family','DOE')
 p.select_option('#exercise','76')
 p.fill('#replicates','3')
 p.click('#generate')
 t=p.evaluate("""()=>[...document.querySelectorAll('#designResults table')].find(t=>t.innerText.includes('stratum')).innerText""")
 import re
 rows=[row.split('\t') for row in t.splitlines()]
 data=np.array(p.evaluate("""()=>[...document.querySelectorAll('#designTable tbody tr')].map(r=>[...r.querySelectorAll('td')].map(t=>+(t.querySelector('input')?.value||t.textContent)))"""))
 v=data[:,6];wp=data[:,2];means=[v[wp==b].mean() for b in sorted(set(wp))]
 within=sum((v[wp==b]-v[wp==b].mean())@(v[wp==b]-v[wp==b].mean()) for b in set(wp))
 assert int(rows[2][1])==4 and int(rows[-2][1])==12
 assert abs(sum(float(r[2]) for r in rows[1:3])-np.var(means)*len(v))<.0002
 assert abs(sum(float(r[2]) for r in rows[3:-1])-within)<.0005
 p.select_option('#family','Optimization')
 p.select_option('#exercise','90')
 p.evaluate("""()=>{const e=document.querySelector('#designResults>details:last-child');e.querySelectorAll('details input').forEach((t,i)=>{if(i<6&&i%2===0)t.value=0.5});e.querySelector('button').click()}""")
 assert 'No grid points' in p.locator('#designResults').inner_html()
 print('Split plot and infeasible mixture checks passed')
