"""Check completion, replay and pause/resume on initial and corrected runs."""
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-gpu'])
    page = browser.new_page(ignore_https_errors=True)
    page.goto(sys.argv[1], wait_until='domcontentloaded')
    page.wait_for_selector('nav[aria-label=Study] button')
    for i, action in enumerate([0,1,2,3,4,0,5]):
        page.locator('nav[aria-label=Study] button').nth(i).click()
        for phase in ['Initial','Confirmation']:
            page.evaluate("""phase=>{
                const el=id=>document.getElementById(id)
                function finish(){
                    for(let i=0;i<500&&!el('count').textContent.includes('Complete');i++)el('one').click()
                    if(!el('count').textContent.includes('Complete')||el('auto').disabled||el('one').disabled||document.querySelector('#setup select:disabled')||
                       !el('part').textContent.includes(phase)) throw Error('completion')
                }
                finish()
                el('one').click()
                if(!el('count').textContent.startsWith('1 /')||document.querySelector('#setup select:enabled'))throw Error('manual replay')
                finish()
                const result=el('report').innerText
                el('auto').click()
                if(!el('count').textContent.startsWith('0 /')||el('auto').textContent!=='Pause'||
                   el('report').querySelector('.metrics'))throw Error('replay')
                el('auto').click()
                el('one').click()
                el('auto').click()
                el('auto').click()
                if(!el('count').textContent.startsWith('1 /'))throw Error('resume')
                finish()
                if(result!==el('report').innerText)throw Error('changed results')
            }""",phase)
            if phase=='Initial':
                page.locator('#decision button').nth(action).click()
        if i==0:
            for field in ['parts','ops','reps','tol','method']:
                page.select_option('#'+field,index=2 if field=='method' else 0)
            assert page.inner_text('#count').startswith('0 / 20 ')
            assert not page.locator('#report .metrics').count()
            page.click('#one')
            assert page.inner_text('#count').startswith('1 / 20 ')
    print('Passed replay and resume for all 14 runs')
    browser.close()
