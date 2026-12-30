from playwright.sync_api import sync_playwright
import os,sys
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
    p=b.new_page(viewport={'width':1370,'height':900})
    p.set_default_timeout(10000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(sys.argv[1]+'?theme=dark')
    p.wait_for_selector('nav button')
    p.locator('nav button[data-v="Academy"]').click()
    for theme in ('dark','light'):
        if p.locator('html').get_attribute('data-rw-theme')!=theme:p.click('#rwThemeToggle')
        assert p.locator('html').get_attribute('data-rw-theme')==theme
        for i in range(70):
            p.select_option('#lesson',str(i))
            p.locator('[data-a="lesson"]').click()
            assert p.locator('.academy-card').count()==22,(theme,i)
            assert p.locator('.academy-bar').count()==2
            assert p.locator('.academy-print-summary').is_visible()
            assert 'Module-specific applied dataset' in p.locator('.academy-card').nth(11).inner_text()
            assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1'),(theme,i)
            if i in [0,9,19,29,39,49,59,69]:
                p.locator('.academy-mapping summary').click()
                assert p.locator('.academy-ref').first.is_visible()
                p.locator('.academy-mapping summary').click()
                p.set_viewport_size({'width':390,'height':790})
                assert not p.evaluate('document.documentElement.scrollWidth>innerWidth+1'),(theme,i,'mobile')
                p.set_viewport_size({'width':1370,'height':900})
        p.emulate_media(media='print')
        p.pdf(path='/tmp/academy-'+theme+'-review.pdf',format='Letter',print_background=True)
        p.emulate_media(media='screen')
        print('PASS',theme,'70 modules / 1,540 visible checkpoint sections + representative opened states / mobile + PDF')
    assert not errors,errors
    b.close()
