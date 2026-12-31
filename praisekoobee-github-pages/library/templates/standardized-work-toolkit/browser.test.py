"""Actual toolkit entry and all four forms, browser-only state, real workbook/print exports."""
from pathlib import Path
from io import BytesIO
import os,json,http.server,threading,functools,tempfile
from playwright.sync_api import sync_playwright
from openpyxl import load_workbook
from PIL import Image
SITE=Path(__file__).resolve().parents[3]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(SITE)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}';url=origin+'/library/templates/standardized-work-toolkit/'
def wait_form(p,form):p.wait_for_function(f"document.querySelector('#sw-form').dataset.active==='{form}'")
def click_form(p,form):p.locator(f'#sw-tabs a[href="#{form}"]').click();wait_form(p,form)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 count=0
 for theme in ['light','dark']:
  for width in [320,390,768,1440]:
   p=b.new_page(viewport={'width':width,'height':920});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(url+'?theme='+theme);wait_form(p,'capacity')
   assert p.evaluate("document.documentElement.dataset.theme==='light'")== (theme=='light')
   for form in ['capacity','combination','chart','instruction']:
    click_form(p,form)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(theme,width,form)
    assert p.locator('#sw-form').inner_text().strip()
    count+=1
   assert not errors,errors
   p.close()
 p=b.new_page(viewport={'width':1440,'height':960},accept_downloads=True);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("localStorage.setItem('pk-unrelated-progress','keep')")
 p.goto(url+'?theme=light');wait_form(p,'capacity')
 assert '716' in p.locator('#sw-form').inner_text()
 p.locator('#sw-example').select_option('assembly');p.wait_for_function("document.querySelector('[data-meta=process]').value==='Assemble training pump'")
 click_form(p,'combination');assert '43' in p.locator('#sw-form').inner_text()
 assert '45.00' in p.locator('#sw-takt').inner_text()
 # Edit then click another form without explicitly tabbing out. Verify blur change retained.
 p.locator('[data-row="0"][data-key="name"]').fill('Fit training bushing')
 click_form(p,'capacity')
 p.wait_for_function("document.querySelector('[data-cap-key=name]').value==='Fit training bushing'")
 click_form(p,'chart')
 p.locator('[data-chart-index="0"][data-chart-field="x"]').fill('32');p.locator('[data-chart-index="0"][data-chart-field="x"]').press('Tab')
 p.wait_for_function("JSON.parse(localStorage.getItem('pk.standardizedWorkToolkit.v1')).rows[0].x===32")
 click_form(p,'instruction')
 assert p.locator('[data-step-name]').first.input_value()=='Fit training bushing'
 p.locator('[data-addpoint]').first.click();p.wait_for_function("JSON.parse(localStorage.getItem('pk.standardizedWorkToolkit.v1')).rows[0].keypoints.length===2")
 p.locator('[data-prop="text"]').nth(1).fill('Verify the training fixture')
 p.locator('[data-prop="text"]').nth(1).press('Tab')
 p.locator('[data-prop="reason"]').nth(1).fill('Prevents assembly mismatch')
 p.locator('[data-prop="reason"]').nth(1).press('Tab')
 img=BytesIO();Image.new('RGB',(800,1000),(34,96,110)).save(img,format='PNG')
 p.locator('[data-photo]').first.set_input_files({'name':'fixture.png','mimeType':'image/png','buffer':img.getvalue()})
 p.wait_for_function("JSON.parse(localStorage.getItem('pk.standardizedWorkToolkit.v1')).rows[0].photo.startsWith('data:image/jpeg')")
 assert p.locator('.swi-print-value').first.is_hidden()
 p.locator('#sw-form').screenshot(path='/tmp/sw-toolkit-instruction.png')
 p.evaluate('window.print=()=>{window.printInvoked=true}')
 p.locator('#sw-print').click();assert p.evaluate('window.printInvoked')
 pdf=p.pdf(prefer_css_page_size=True);assert pdf.startswith(b'%PDF') and len(pdf)>10000
 with p.expect_download() as info:p.locator('#sw-export-all').click()
 w=load_workbook(BytesIO(Path(info.value.path()).read_bytes()),data_only=False)
 assert w.sheetnames==['Project','Process Capacity Sheet','Combination Table','Standardized Work Chart','Work Instruction & TWI'],w.sheetnames
 for sheet in w.worksheets:assert sheet.max_row>2 and sheet.max_column>=2
 assert any('Fit training bushing' in str(cell.value) for row in w.worksheets[-1].iter_rows() for cell in row)
 assert all(c.data_type!='f' for sh in w.worksheets for row in sh.iter_rows() for c in row)
 with p.expect_download() as info:p.locator('#sw-backup').click()
 backup=Path(info.value.path()).read_bytes();assert json.loads(backup)['rows'][0]['x']==32
 p.reload();wait_form(p,'instruction')
 assert p.locator('[data-step-name]').first.input_value()=='Fit training bushing'
 assert p.evaluate("localStorage.getItem('pk-unrelated-progress')")=='keep'
 p.on('dialog',lambda d:d.accept())
 p.locator('#sw-example').select_option('blank');p.wait_for_function("document.querySelector('[data-meta=process]').value===''")
 p.locator('#sw-import').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':backup})
 p.wait_for_function("document.querySelector('[data-meta=process]').value==='Assemble training pump'")
 assert p.locator('[data-step-name]').first.input_value()=='Fit training bushing'
 # Print help guide and confirm real direct entry links without running campaigns.
 with p.expect_popup() as pop:p.locator('a[href="help.html"]').first.click()
 g=pop.value;g.wait_for_load_state();assert 'Helper Guide' in g.title();assert g.pdf().startswith(b'%PDF');g.close()
 for path in ['/library/templates/','/lean-sensei/standard-work/','/lean-games/plant-manager/','/reliabilityworks/','/learning-hub/']:
  r=p.request.get(origin+path);assert r.ok and '/library/templates/standardized-work-toolkit/' in r.text(),path
 assert not errors,errors
 print('PASS',count,'form theme/viewport renders, shared cross-form blur edits, chart layout, TWI text/photo, 5-sheet XLSX, PDF, backup/import/reload, 5 entry links, unrelated storage preserved')
 b.close()
