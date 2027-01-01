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
 for i in [0,1,2,4,5]:
  goto(i);op('value').fill('4.88');op('project').click();op('undo').click();op('open').click();assert op('value').input_value()=='4.88'
 for i in [3,7,21,28,30]:
  goto(i)
  for j in range(3):
   op('style').select_option(str(j))
   assert p.locator('#practiceDesk svg').count()
   assert 'NaN' not in op('view').inner_html()
  with p.expect_download() as dl:op('save').click()
  assert dl.value.suggested_filename=='wall.svg'
 for i in [6,118]:
  goto(i);op('design').select_option('2');op('go').click();assert 'Paired t' in op('view').inner_text()
 for i in [8,9,17]:
  goto(i)
  with p.expect_download() as dl:op('csv').click()
  path=dl.value.path()
  if i==8:
   wb=openpyxl.Workbook()
   for row in csv.reader(open(path)):wb.active.append(row)
   buf=io.BytesIO();wb.save(buf)
   op('file').set_input_files({'name':'test.xlsx','mimeType':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','buffer':buf.getvalue()})
  else:op('file').set_input_files(path)
  op('read').click()
  p.wait_for_function("""()=>document.querySelector('[data-op=feedback]').textContent.length>0""")
  print(i,op('feedback').inner_text())
  assert 'match row by row' in op('feedback').inner_text()
 goto(11);op('go').click();assert '39' in op('view').inner_text()
 for i in [13,122]:
  goto(i);op('go').click();assert '60 of 60' in op('feedback').inner_text()
  op('error').select_option('1');op('go').click();assert 'Duplicate' in op('feedback').inner_text()
 for i in [119,120,121]:
  goto(i);op('go').click();assert 'Wall_mm' in op('view').inner_text()
  op('script').fill('INVALID.');op('go').click();assert 'only' in op('feedback').inner_text()
 print('All 21 practice panels passed')
