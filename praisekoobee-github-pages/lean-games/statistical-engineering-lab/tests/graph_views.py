from playwright.sync_api import sync_playwright
import sys
w=sync_playwright().start()
b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
p=b.new_page(ignore_https_errors=True)
p.on('pageerror',lambda e:print(e))
p.goto(sys.argv[1]+'lean-games/statistical-engineering-lab/')
p.wait_for_selector('.tracks:not([inert])')
root=p.url
for width in [390,1440]:
 p.set_viewport_size(dict(width=width,height=844))
 p.goto(root+'?study=36')
 p.wait_for_selector('#plot svg')
 assert p.locator('#plot g').count()==16
 assert p.locator('#plot circle').count()==16*120
 assert 'NaN' not in p.locator('#plot').inner_html()
 assert p.evaluate('()=>plot.scrollWidth<=plot.clientWidth+1')
 p.select_option('#fitMode','pick')
 assert p.locator('#plot g').count()==4
 p.click('#graphs')
 p.check('#chartExample')
 for i in ([6,9,13,18,22] if width==390 else range(25)):
    p.locator('#builder select').first.select_option(str(i))
    p.wait_for_function("!document.querySelector('#builder [role=status]').innerText.includes('Drawing')")
    status=p.locator('#builder [role=status]').inner_text()
    assert status.startswith(('96 rows','Stem-and-Leaf')),status
    assert p.locator('#builder .canvas svg,#builder pre').count()>0
    if i!=8:
        assert p.locator("#builder .gtitle").first.text_content()
        assert p.locator("#chartSave").is_visible()
    if i==9:
        assert p.locator("#builder .ytitle").first.text_content()=="Percent"
    assert p.evaluate('()=>builder.scrollWidth<=builder.clientWidth+2'),(i,width)
 p.keyboard.press('Escape')
 assert p.locator('#plot g').count()==4
 print('Passed',width)
b.close()
w.stop()
