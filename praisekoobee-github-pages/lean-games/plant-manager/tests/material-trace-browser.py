"""Exercise actual material traceability controls and a shared campaign shift."""
import os, json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':1000});page.add_init_script('let x=171; Math.random=()=>{x=x*16807%2147483647;return x/2147483647}')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-02');page.click('#begin')
 page.locator('.fyQuickNav button[data-jump="fyTraceability"]').click()
 assert page.locator('#fyTraceability').is_visible()
 assert 'N-C0000001' in page.locator('#fyTraceability').inner_text()
 assert 'Opening balance · heat unknown' in page.locator('#fyTraceability').inner_text()
 page.locator('.fyQuickNav button[data-jump="fyEnterprise"]').click();page.check('#fyManagedSupply');page.select_option('#fyPOSupplier','0');page.select_option('#fyPOQty','240');page.click('#fyCreatePO')
 for target in [1,2,3]:
  for i in range(35):
   if page.locator('#go').count(): break
   if page.locator('.fiscal button[data-response="0"]').count():page.locator('.fiscal button[data-response="0"]').first.click()
   elif page.locator('#fyAck').count():page.click('#fyAck')
   elif page.locator('#reviewHandover').count():page.click('#reviewHandover')
   elif page.locator('#normal').count():page.click('#normal')
   else:
    active=int(page.locator('.fyPortfolio button[aria-pressed="true"]').get_attribute('data-mill'));page.locator(f'.fyPortfolio button[data-mill="{1-active}"]').click()
  assert page.locator('#go').count()
  page.select_option('#fyspeed','432000');page.click('#go');page.wait_for_function("(target)=>JSON.parse(localStorage.getItem('erw.campaign.v1')).index===target",arg=target,timeout=20000)
  if target==1:
   page.locator('.fyPortfolio button[data-mill="0"]').click()
 state=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 for plant in state['mills']:assert all(r['trace']['status']=='Reconciled' for r in plant['history'])
 assert state['mills'][0]['trace']['prefix']=='N' and state['mills'][1]['trace']['prefix']=='S'
 page.locator('.fyPortfolio button[data-mill="0"]').click();page.locator('.fyQuickNav button[data-jump="fyTraceability"]').click()
 assert 'Balanced' in page.locator('#fyTraceability').inner_text()
 first=state['mills'][0]['history'][0]['trace']['batches'][0]
 query=first['inputs'][0]['coil'];page.fill('#fyTraceSearch',query);page.locator('#fyTraceFind').click()
 assert first['id'] in page.locator('#fyTraceability').inner_text()
 # The coil table must align both headers and cells by data type, and keep
 # long references contained without forcing the dashboard wider on mobile.
 def check_layout(width):
  page.set_viewport_size({'width':width,'height':1000})
  table=page.locator('#fyTraceability .fyEnterpriseBlock').filter(has=page.locator('h3',has_text='Coil store')).locator('table')
  table.wait_for()
  assert table.locator('th').nth(1).evaluate("(e)=>getComputedStyle(e).textAlign")=='left'
  assert table.locator('th').nth(2).evaluate("(e)=>getComputedStyle(e).textAlign")=='left'
  assert table.locator('th').nth(4).evaluate("(e)=>getComputedStyle(e).textAlign")=='right'
  assert table.locator('tbody tr').first.locator('td').nth(2).evaluate("(e)=>getComputedStyle(e).textAlign")=='left'
  assert table.locator('tbody tr').first.locator('td').nth(4).evaluate("(e)=>getComputedStyle(e).textAlign")=='right'
  assert table.evaluate("(e)=>getComputedStyle(e).whiteSpace")=='normal'
  assert table.evaluate("(e)=>e.parentElement.getBoundingClientRect().right<=window.innerWidth+1")
  assert table.evaluate("(e)=>e.parentElement.scrollWidth>=e.parentElement.clientWidth")
  if width>1000: assert table.evaluate("(e)=>e.parentElement.scrollWidth<=e.parentElement.clientWidth+1")
  else: assert table.evaluate("(e)=>getComputedStyle(e.parentElement).overflowX=='auto'")
 check_layout(1440)
 check_layout(390)
 page.set_viewport_size({'width':1440,'height':1000})
 with page.expect_download() as dl:page.locator('#fyTraceExport').click()
 downloaded=dl.value.path().read_text();assert query in downloaded and first['id'] in downloaded
 if os.getenv('TRACE_SCREENSHOT'):
  page.locator('#fyTraceability').evaluate('(e)=>e.scrollIntoView({block:"start"})');page.screenshot(path=os.environ['TRACE_SCREENSHOT'])
 page.locator('.fyPortfolio button[data-mill="1"]').click();assert 'South Mill' in page.locator('#fyTraceability').inner_text()
 assert not errors,errors
 print('PASS: actual trace panel, opening stock provenance, both mill shift closes, independent IDs, lookup and genealogy CSV download',flush=True);b.close()
