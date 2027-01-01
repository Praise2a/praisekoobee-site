"""Check real entry point, restore, challenge worksheet, import/export & mobile use."""
import os,sys,csv,io
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8079/'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE','/usr/bin/chromium'),args=['--no-sandbox'])
    for width,height in [(1440,900),(390,844),(320,780)]:
        p=b.new_page(viewport={'width':width,'height':height},is_mobile=width<500,has_touch=width<500)
        errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('dialog',lambda d:d.accept())
        p.goto(url,wait_until='domcontentloaded');p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])')
        assert p.locator('#method option').count()>=189
        assert p.evaluate('document.documentElement.scrollWidth===innerWidth')
        for id in ['pathOpen','fieldOpen','projectOpen','labOpen']:
            p.locator('#'+id).click()
        p.select_option('#method','6')
        p.locator('#restore').click()
        assert p.locator('#method').input_value()=='6'
        assert '1-sample t' in p.locator('#heading').inner_text().lower() or 'one-sample t' in p.locator('#heading').inner_text().lower(),p.locator('#heading').inner_text()
        p.select_option('#mode',index=2)
        for index,keys in [(30,['Lot','Inspected','Rejected']),(39,['Part','Reading_mm','Operator'])]:
            p.select_option('#case',str(index))
            for key in keys:assert key in p.locator('#sheet thead').inner_text(),p.locator('#sheet thead').inner_text()
            assert p.locator('#sheet tbody input').first.get_attribute('readonly') is not None
            p.select_option('#choice',str(index));p.fill('#reason','The study objective and sampling design determine the analysis.')
            p.click('#submit');p.click('#run')
            assert p.locator('#result').inner_text().strip() and not p.locator('#msg').inner_text().strip()
        p.select_option('#mode',index=0)
        p.locator('#file').set_input_files({'name':'test-data.csv','mimeType':'text/csv','buffer':b'Group,Reading\nA,1\nA,2\nB,3\nB,4\n'})
        p.wait_for_function("document.getElementById('filename').textContent==='test-data.csv'")
        assert p.locator('#size').inner_text()=='4 rows × 2'
        p.select_option('#method','1')
        p.locator('#sheet tbody input').nth(1).fill('10')
        assert not p.locator('#result').inner_text().strip() and 'changed' in p.locator('#msg').inner_text()
        p.click('#run');assert p.locator('#result').inner_text().strip()
        with p.expect_download() as d:p.click('#download')
        exported=list(csv.reader(io.StringIO(d.value.path().read_text())))
        assert exported[1]==['A','10'],exported
        p.locator('#file').set_input_files({'name':'invalid.csv','mimeType':'text/csv','buffer':b'x,x\n1,2\n'})
        p.wait_for_function("document.getElementById('msg').textContent.includes('Import failed')")
        assert p.locator('#filename').inner_text()=='test-data.csv'
        assert not errors,errors
        print(width,'workflow passed',flush=True);p.close()
    b.close()
