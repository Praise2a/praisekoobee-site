from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.on('pageerror',lambda e: print('ERR',str(e)[:160],flush=True))
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/')
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])',timeout=8000)
 print(p.locator('#method option').count(),flush=True)
 import csv,openpyxl,io
 p.set_default_timeout(4000)
 p.click('#fieldOpen')
 def goto(i):
  p.evaluate("""async i=>{const f=(await import('./fieldwork.js?v=graph29')).fieldwork;document.querySelector('#family').value=f[i][0];document.querySelector('#family').onchange();document.querySelector('#exercise').value=i;document.querySelector('#exercise').onchange()}""",i)
  assert p.locator('#practiceDesk').count(),i
 def op(k):return p.locator('[data-op="'+k+'"]')
 def file(k):
  with p.expect_download() as dl:op(k).click()
  return dl.value.path().read_text()
 goto(121)
 import statistics
 src=list(csv.reader(io.StringIO(file('worksheet'))))
 assert src[0]==['Sample','Shift','Wall_mm','Reference_mm','Decision']
 assert file('macro').splitlines()==['MACRO','PIPESTAT readings','MCOLUMN readings','DESCRIBE readings.','ENDMACRO']
 for j in (3,4):
  op('arg').select_option(str(j-3))
  assert file('save').strip()==f'DESCRIBE C{j}.'
  call=file('call').strip()
  assert call==f'%PIPESTAT C{j}'
  op('script').fill(call)
  op('go').click()
  v=[float(r[j-1]) for r in src[1:]]
  info=op('view').inner_text()
  assert f'{statistics.mean(v):.5f}' in info and f'{statistics.stdev(v):.5f}' in info
  op('script').fill('DESCRIBE $COLUMN.')
 goto(122)
 data=file('sampleExtract')
 for raw,test in [(data,'60 of 60'),(data+'\n900,Pass,4.8','Unknown key'),(data+'\n1,Hold,4.8','Duplicate keys')]:
  op('incoming').set_input_files({'name':'audit.csv','mimeType':'text/csv','buffer':raw.encode()})
  op('go').click()
  p.wait_for_function("s=>document.querySelector('[data-op=feedback]').textContent.includes(s)",arg=test)
 print('Native file structures, preview statistics and extract checks passed')
