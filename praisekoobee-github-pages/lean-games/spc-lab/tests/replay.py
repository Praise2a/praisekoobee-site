import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
    p=b.new_page(ignore_https_errors=True)
    p.goto(sys.argv[1],wait_until='domcontentloaded')
    p.wait_for_selector('#step')
    p.select_option('#duration','30')
    for i,control in enumerate(['step','run','quick']):
        p.select_option('#plan',index=i)
        p.evaluate("""()=>{for(let i=0;i<30;i++)document.getElementById('step').click()}""")
        p.locator('nav:not(.nav) button').nth(1).click()
        assert p.inner_text('#count')=='30 / 30'
        assert 'Shift complete' in p.inner_text('#status')
        assert not p.locator('#run:disabled,#quick:disabled,#step:disabled').count()
        p.click('#'+control)
        if control!='step':
            p.wait_for_function("document.getElementById('count').textContent==='1 / 30'",timeout=6000)
            if p.is_disabled('#step'):p.click('#run')
        assert p.inner_text('#count')=='1 / 30'
        assert p.eval_on_selector('#plan','e=>e.selectedIndex')==i
        p.click('#hold')
        assert p.is_disabled('#run') and p.is_disabled('#step')
        p.click('#release')
        p.click('#step')
        assert p.inner_text('#count')=='2 / 30'
    print('Passed all three sampling plans, manual and automatic replay, hold and release')
    b.close()
