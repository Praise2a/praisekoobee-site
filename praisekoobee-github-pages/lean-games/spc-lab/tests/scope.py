import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
    p=b.new_page(ignore_https_errors=True,viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1],wait_until='domcontentloaded')
    p.wait_for_selector('#duration')
    p.evaluate("""()=>{
        tab=6
        for(let i=0;i<16;i++)step()
        $('hold').click()
        $('cause').selectedIndex=1
        $('diagnose').click()
        $('fix').click()
        for(let i=0;i<56;i++)step()
    }""")
    def tab(i):
        p.locator('nav:not(.nav) button').nth(i).click()
    for i in range(7):
        tab(i)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),i
    tab(0)
    p.click('#scaleChart')
    assert p.eval_on_selector('#view svg','e=>e.viewBox.baseVal.width>1000')
    p.click('#scaleChart')
    p.click('#studioLaunch')
    assert p.input_value('#qc-ends')=='25'
    assert p.input_value('#qc-policy')=='freeze'
    assert not p.inner_text('#qc-error')
    p.click('#qc-close')
    tab(1)
    assert '8 flagged samples · 3 tubes outside specs' in p.inner_text('#scopeInfo')
    print(p.inner_text('#scopeInfo'))
    for scope,size in [('shift',72),('all',97),('after',56)]:
        p.select_option('#scope',scope)
        assert str(size*5) in p.inner_text('.capReport')
        text=p.inner_text('#scopeInfo')
        tab(5)
        assert text==p.inner_text('#scopeInfo')
        tab(1)
    assert "S17–S72 · 56 samples · 280 tubes · 0 flagged samples" in text
    assert 'S17–S72 · 56 samples · 280 tubes · 0 flagged samples' in text
    print(text)
    p.click('#view button')
    assert len(p.input_value('#qc-data').splitlines())==56
    assert not p.inner_text('#qc-error'),p.inner_text('#qc-error')
    p.click('#qc-close')
    p.fill('#spec input:first-of-type >> nth=0','5.2')
    p.click('#spec button')
    assert p.inner_text('#error')
    p.locator('#spec input').first.fill('4.99')
    p.click('#spec button')
    assert p.evaluate("L===4.99&&$('stats').innerText.includes(String(rows.slice(base).flatMap(r=>r.x).filter(bad).length))")
    with p.expect_download() as d:p.click('#csv')
    assert len(d.value.path().read_text().splitlines())==98
    assert not errors,errors
    b.close()
