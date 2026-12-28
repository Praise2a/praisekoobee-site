import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
    p=browser.new_page(ignore_https_errors=True)
    p.goto(sys.argv[1],wait_until='domcontentloaded')
    p.wait_for_selector('#wallLimits')
    def paths():
        return p.locator('#view svg path[stroke="#145ba4"][stroke-width="1.9"]').evaluate_all("a=>a.map(x=>x.getAttribute('d'))")
    for plan in range(3):
        p.select_option('#plan',index=plan)
        p.evaluate("""()=>{for(let i=1;i<=12;i++){
          document.getElementById('step').click()
          if(i===4||i===8)document.getElementById('adjust').click()
        }}""")
        lines=paths()
        assert [(d.count('M'),d.count('L')) for d in lines]==[(1,36),(1,35 if plan==2 else 36)],lines
        assert p.locator('#view path[stroke="#777"]').count()>=6
        p.uncheck('#showGates')
        assert paths()==lines
        p.check('#showGates')
        p.select_option('#wallLimits',index=1)
        assert all(d.count('M')==4 for d in paths())
        p.select_option('#wallLimits',index=0)
        assert paths()==lines
    print('Continuous fixed baseline and separate stage estimates verified on all six charts')
    browser.close()
