"""Closed financial year: no dead navigation, annual appraisal, and continuity."""
import os,pathlib,shutil,tempfile,subprocess
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory(prefix='.year-end-fixture-',dir=pathlib.Path(__file__).resolve().parents[1]) as served,sync_playwright() as p:
 source=pathlib.Path(os.getenv('YEAR_END_FIXTURE',str(pathlib.Path(served)/'generated.json')))
 if not source.exists():subprocess.run(['node',str(pathlib.Path(__file__).with_name('archive-fixture.mjs')),str(source),'yearend'],check=True)
 shutil.copyfile(source,pathlib.Path(served)/'campaign.json')
 url=os.environ['SIMULATOR_URL']
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?view=legacy&flat=1');page.locator('#unified').wait_for()
 page.evaluate("""async url=>{const {writeArchive}=await import('./campaign-storage.js');await writeArchive(localStorage,'erw.campaign.v1',await (await fetch(url)).json(),0)}""",'./'+pathlib.Path(served).name+'/campaign.json')
 page.click('#unified');page.locator('#extendTop').wait_for(timeout=60000)
 assert 'Financial year 1 complete' in page.locator('.fyYearEnd').inner_text()
 for scope in ['Selected date','Rolling week','Year to date','Fiscal quarter','Custom range','Month','Custom range']:
  page.select_option('#lossScope',scope);assert page.locator('#lossScope').count()==1
 with page.expect_download() as dl:page.click('#downloadRange')
 assert dl.value.suggested_filename.endswith('.csv')
 assert page.locator('.fyQuickNav [data-jump]').evaluate_all("els=>els.every(e=>document.getElementById(e.dataset.jump))")
 page.locator('.fyQuickNav [data-jump="fyCareer"]').click()
 page.locator('[data-appraisal="1"]').click()
 assert not page.locator('[data-appraisal="1"]').count()
 page.locator('#extendTop').click();page.locator('#fyClock').wait_for(timeout=60000)
 assert page.locator('#fyClock').inner_text()=='2029-01-01 · 07:00'
 page.wait_for_function("""async()=>{const {readCampaign}=await import('./campaign-storage.js');const c=await readCampaign(localStorage,'erw.campaign.v1');return c.index===732&&c.years===2&&c.mills.every(m=>m.rows.length===732)&&c.executive.appraisals.length===1}""",timeout=60000)
 assert page.locator('.fyQuickNav [data-jump]').evaluate_all("els=>els.every(e=>document.getElementById(e.dataset.jump))")
 assert not errors,errors
 print('PASS: year-end navigation, annual appraisal, continuation and both plants’ history preserved',flush=True)
 b.close()
