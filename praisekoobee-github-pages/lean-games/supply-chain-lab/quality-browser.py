"""Actual supply chain lab workflow regression. Set SIMULATOR_URL for local server."""
import os, json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
 page.set_default_timeout(120000)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('dialog',lambda d:d.accept())
 page.goto(os.environ['SIMULATOR_URL']+'?flat=1')
 page.locator('#tabs button').first.wait_for()
 assert page.locator('a.helpLink').count()==1
 page.click('#step')
 state=page.evaluate('()=>({d:s.day,stock:s.stock,score:score(s),po:s.po.length})')
 assert state['d']==1 and state['stock']==[272,163,104] and state['po']==2
 assert abs(state['score']['cost']-3087.5901369863)<1e-6
 page.get_by_role('button',name='Purchasing',exact=True).click()
 page.select_option('#buyGrade','2');page.select_option('#buyLane','1');page.fill('#buyQty','40')
 page.get_by_role('button',name='Release order',exact=True).click()
 assert page.evaluate('s.po.at(-1).qty')==40
 page.locator('button',has_text='Expedite').first.click()
 assert page.evaluate('s.po[0].eta===s.day+1&&s.po[0].rush>0')
 with page.expect_download() as dl:page.get_by_role('button',name='Export POs').click()
 assert 'Committed CAD' in dl.value.path().read_text()
 page.get_by_role('button',name='Inventory',exact=True).click()
 # Blank trigger must not silently become a zero reorder trigger.
 trigger=page.get_by_role('spinbutton',name='H36 rop')
 old=trigger.input_value();trigger.fill('');trigger.press('Tab')
 assert page.get_by_role('spinbutton',name='H36 rop').input_value()==old
 page.select_option('#supplier0','1');assert page.evaluate('p.items[0].qty===80')
 page.get_by_role('button',name='Forecast & EOQ').click()
 assert 'Legal batch' in page.locator('#work').inner_text()
 page.get_by_role('button',name='Apply to H36 & use daily review').click()
 assert page.evaluate('p.mode===0&&p.items[0].lane===1')
 page.click('#week')
 assert page.evaluate('s.day')==8
 page.get_by_role('button',name='Policy optimizer').click()
 page.get_by_role('button',name='Run 456 simulated quarters').click()
 page.wait_for_function('ranking.length===38')
 page.get_by_role('button',name='Use plan').first.click()
 assert page.evaluate('s.day===0&&s.po.length===0')
 page.click('#end')
 assert page.evaluate('s.day')==90
 page.get_by_role('button',name='Cost & audit').click()
 assert 'Stock reconciliation' in page.locator('#work').inner_text()
 assert page.evaluate('grades.every((g,i)=>g.stock+sum(s.po.filter(o=>o.i===i&&o.received).map(o=>o.qty))-sum(s.orders.filter(o=>o.i===i).map(o=>o.q-o.left))===s.stock[i])')
 with page.expect_download() as dl:page.get_by_role('button',name='Daily CSV').click()
 assert len(dl.value.path().read_text().strip().splitlines())==91
 page.set_viewport_size({'width':390,'height':844})
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),page.evaluate('[document.documentElement.scrollWidth,innerWidth]')
 page.click('a.helpLink')
 page.locator('h1').wait_for()
 assert page.url.endswith('help.html')
 assert page.locator('nav.sidebar a').count()>=7
 assert page.evaluate("Array.from(document.querySelectorAll('nav.sidebar a')).every(a=>document.querySelector(a.hash))")
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 page.locator('header a').click()
 page.locator('#tabs button').first.wait_for()
 assert not errors,errors
 print('PASS: default seed, manual order/expedite/CSV, blank trigger validation, route lot correction, EOQ apply, optimizer replay, full-quarter reconciliation, mobile and help links')
 b.close()
