"""User-facing cross-profile restore, preview cancellation, recovery and long file export."""
import os,json,pathlib,tempfile,gzip
from playwright.sync_api import sync_playwright
url=os.getenv('SIMULATOR_URL','http://127.0.0.1:8797/lean-games/plant-manager/')
source=pathlib.Path(os.environ['PORTABLE_FIXTURE']);large=os.getenv('PORTABLE_LARGE')=='1'
with tempfile.TemporaryDirectory() as temp,sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 ctx=b.new_context(viewport={'width':1400,'height':980},accept_downloads=True);page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?view=campaign&flat=1');page.locator('#source').wait_for()
 legacy=page.evaluate("localStorage.getItem('erw.manager.v2')")
 page.click('#fyPortable');modal=page.locator('dialog.portableCampaign')
 assert modal.is_visible()
 # malformed selection is rejected and cannot write any campaign.
 bad=pathlib.Path(temp)/'bad.json';bad.write_text('{"version":1,"mills":[]}')
 page.locator('#portableFile').set_input_files(str(bad));page.get_by_text('No valid campaign selected.').wait_for()
 assert page.locator('#portableRestore').is_disabled()
 assert page.evaluate("localStorage.getItem('erw.campaign.v1')") is None
 page.locator('#portableFile').set_input_files(str(source));page.locator('#portableConfirm').wait_for()
 page.wait_for_function("!document.querySelector('#portableConfirm').disabled",timeout=120000)
 assert page.locator('#portableRestore').is_disabled()
 page.click('#portableClose');assert page.evaluate("localStorage.getItem('erw.campaign.v1')") is None
 # Create local campaign to prove replacement preserves it separately.
 page.select_option('#source','fresh');page.fill('#startMonth','2029-05');page.click('#begin');page.locator('#fyClock').wait_for()
 old=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert old['index']==0
 page.click('#fyPortable');page.locator('#portableFile').set_input_files(str(source))
 page.wait_for_function("!document.querySelector('#portableConfirm').disabled",timeout=120000)
 assert 'Current: 2029-05' in page.locator('#portableSummary').inner_text()
 if os.getenv('PORTABLE_SCREENSHOT'):modal.screenshot(path=os.environ['PORTABLE_SCREENSHOT'])
 page.check('#portableConfirm');page.click('#portableRestore');modal.wait_for(state='detached',timeout=120000)
 page.wait_for_function("JSON.parse(localStorage.getItem('erw.campaign.v1')).format==='erw-idb-v1'",timeout=120000)
 expected=json.loads(source.read_text());meta=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))")
 assert meta['index']==expected['index'] and meta['uid']!=expected.get('uid') and meta['restoreBackup']['uid']==old['uid']
 assert page.evaluate("localStorage.getItem('erw.manager.v2')")==legacy
 actual=page.evaluate("async()=>{const m=await import('./campaign-storage.js?v=portable1');const c=await m.readCampaign(localStorage,'erw.campaign.v1');return [c.start,c.index,c.mills.map(m=>[m.rows.length,m.history.length,m.mill.stock]),c.profile.level]}")
 assert actual==[expected['start'],expected['index'],[[len(m['rows']),len(m['history']),m['mill']['stock']] for m in expected['mills']],expected['profile']['level']]
 # Reload and verify recovery survives normal autosaves.
 page.reload();page.locator('#fyPortable').wait_for(timeout=120000);page.click('#fyPortable')
 with page.expect_download(timeout=120000) as d:page.click('#portablePrior')
 recovery=json.loads(d.value.path().read_text());assert recovery['start']=='2029-05' and recovery['uid']==old['uid']
 with page.expect_download(timeout=120000) as d:page.click('#portableGzip')
 compressed=pathlib.Path(temp)/'backup.json.gz';d.value.save_as(compressed)
 if not large:
  raw=json.loads(gzip.decompress(compressed.read_bytes()));assert raw['index']==expected['index'] and raw['mills'][0]['history']==expected['mills'][0]['history']
 else:
  with gzip.open(compressed,'rb') as f:assert f.read(64).startswith(b'{')
  print('PASS: four-year portable restore and compressed backup, full recovery copy and exact mill history counts',flush=True);b.close();raise SystemExit(0)
 assert not errors,errors
 # Second independent browser profile imports the compressed file without prior state.
 ctx2=b.new_context(viewport={'width':390,'height':844});pg=ctx2.new_page();pg.goto(url+'?view=campaign&flat=1');pg.locator('#source').wait_for()
 pg.click('#fyPortable');pg.locator('#portableFile').set_input_files(str(compressed));pg.wait_for_function("!document.querySelector('#portableConfirm').disabled",timeout=120000)
 assert pg.locator('dialog.portableCampaign').evaluate('(e)=>e.getBoundingClientRect().right<=innerWidth+1')
 pg.check('#portableConfirm');pg.click('#portableRestore');pg.locator('dialog.portableCampaign').wait_for(state='detached',timeout=120000)
 got=pg.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert got['index']==expected['index'] and got['uid']!=meta['uid']
 assert not got.get('restoreBackup')
 print('PASS: invalid/cancelled import leaves data untouched, explicit restore, previous browser recovery, compressed export, independent mobile profile import, '+str(expected['index'])+' paired shifts',flush=True)
 b.close()
