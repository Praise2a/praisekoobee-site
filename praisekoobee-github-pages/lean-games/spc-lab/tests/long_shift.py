import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
    p=b.new_page(ignore_https_errors=True)
    p.goto(sys.argv[1],wait_until='domcontentloaded')
    p.wait_for_selector('#duration')
    assert p.input_value('#duration')=='72' and p.input_value('#pauses')=='off'
    for n in [72,144,48,30]:
        p.select_option('#duration',str(n))
        p.evaluate("""n=>{
          $('run').click()
          for(let i=0;i<n;i++){
            if(!timer)throw Error('unexpected stop '+i)
            step()
          }
          if(timer||shift()!==n||!events.length||$('duration').disabled||document.querySelector('progress').position!==1)throw Error('completion')
        }""",n)
        assert p.inner_text('#count')==f'{n} / {n}'
    p.evaluate("""()=>{
        $('pauses').value='all'
        $('run').click()
        while(timer)step()
        if(shift()===shiftLength())throw Error('no alarm')
        $('reset').click()
        $('pauses').value='spec'
        $('run').click()
        while(timer)step()
        if(shift()===shiftLength()||!rows.at(-1).x.some(bad))throw Error('spec pause')
        $('run').click()
        step()
        if(!timer)throw Error('repeat stop')
        $('hold').click()
        if(!held||timer)throw Error('hold')
    }""")
    print('All four durations, continuous alerts, every alarm, spec misses and manual hold passed')
    b.close()
