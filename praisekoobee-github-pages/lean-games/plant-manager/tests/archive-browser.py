"""Long-campaign browser migration, persistence, guarded revision and lab bridge."""
import os,json,pathlib,subprocess,tempfile,shutil,math
from playwright.sync_api import sync_playwright
fixtures=tempfile.TemporaryDirectory()
def fixture(env,mode):
 path=pathlib.Path(os.getenv(env,str(pathlib.Path(fixtures.name)/(mode+'.json'))))
 if not path.exists():subprocess.run(['node',str(pathlib.Path(__file__).with_name('archive-fixture.mjs')),str(path),mode],check=True)
 return path
short=fixture("ARCHIVE_SHORT","short").read_text();long=fixture("ARCHIVE_LONG","long");short_shifts=json.loads(short)["index"]
# Fetch the large fixture from the local test server instead of transferring a
# nearly 100 MB JSON string through Python, Playwright, CDP and Chromium copies.
# TemporaryDirectory cleans up the served fixture even if the test aborts.
served=tempfile.TemporaryDirectory(prefix=".archive-fixture-",dir=pathlib.Path(__file__).resolve().parents[1]);fixture_path=pathlib.Path(served.name)/"campaign.json";shutil.copyfile(long,fixture_path);fixture_url="./"+pathlib.Path(served.name).name+"/campaign.json"
url=os.getenv('SIMULATOR_URL','http://127.0.0.1:8778/lean-games/plant-manager/')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,headless=True,args=['--no-sandbox','--disable-gpu'])
 ctx=b.new_context(viewport={'width':1280,'height':940});page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto(url+'?view=legacy&flat=1');page.locator('#unified').wait_for()
 legacy=page.evaluate("localStorage.getItem('erw.manager.v2')")
 page.evaluate("(raw)=>localStorage.setItem('erw.campaign.v1',raw)",short)
 page.click('#unified');page.locator('#fyClock').wait_for(timeout=30000)
 page.wait_for_function("JSON.parse(localStorage.getItem('erw.campaign.v1')).format==='erw-idb-v1'",timeout=30000)
 meta=page.evaluate("JSON.parse(localStorage.getItem('erw.campaign.v1'))");assert meta['index']==short_shifts
 data=page.evaluate("async()=>{const m=await import('./campaign-storage.js?v=archive1');const c=await m.readCampaign(localStorage,'erw.campaign.v1');return [c.index,c.mills.map(m=>m.history.length),c.uid]}")
 assert data==[short_shifts,[short_shifts,short_shifts],'archive-test-short'];assert page.evaluate("localStorage.getItem('erw.manager.v2')")==legacy
 page.locator('button[data-jump="fyLabs"]').first.click()
 with ctx.expect_page() as new:page.locator('.fyLabGrid section').nth(6).get_by_role('link',name='Open lab').click()
 lab=new.value;send=lab.get_by_text('Send recommendation to mill',exact=True);send.wait_for(timeout=30000);send.click();page.locator('button[data-labapprove="6"]').wait_for(timeout=30000);page.locator('button[data-labapprove="6"]').click()
 page.wait_for_function("async()=>{const m=await import('./campaign-storage.js?v=archive1');const c=await m.readCampaign(localStorage,'erw.campaign.v1');return c.mills[0].plan.rush===true}",timeout=30000)
 lab.close();page.click('#exit');page.locator('dialog.unifiedCampaign').wait_for(state='detached',timeout=30000)
 page.click('#unified');page.locator('#fyClock').wait_for(timeout=30000);assert 'Saved to browser archive' in page.locator('#fySaveStatus').inner_text() or 'Saving both' in page.locator('#fySaveStatus').inner_text()
 page.click('#exit');page.locator('dialog.unifiedCampaign').wait_for(state='detached',timeout=30000)
 # Two simultaneous writers cannot both publish a current revision.
 result=page.evaluate("""async()=>{const m=await import('./campaign-storage.js?v=archive1');const old=await m.readCampaign(localStorage,'erw.campaign.v1'),rev=old.revision;const a=structuredClone(old),b=structuredClone(old);a.revision=b.revision=rev+1;a.active=0;b.active=1;return (await Promise.allSettled([m.writeArchive(localStorage,'erw.campaign.v1',a,rev),m.writeArchive(localStorage,'erw.campaign.v1',b,rev)])).map(r=>r.status)}""");assert sorted(result)==['fulfilled','rejected'],result
 assert not errors,errors
 ctx.close()
 # New profile: a full 4-year fixture exceeds normal localStorage limits.
 ctx=b.new_context(viewport={'width':1280,'height':940});page=ctx.new_page();page.goto(url+'?view=legacy&flat=1');page.locator('#unified').wait_for()
 page.evaluate("""async(url)=>{const m=await import('./campaign-storage.js?v=archive1');const response=await fetch(url);if(!response.ok)throw Error("Fixture unavailable");await m.writeArchive(localStorage,'erw.campaign.v1',await response.json(),0)}""",fixture_url)
 page.click('#unified');page.locator('#extend').wait_for(timeout=60000);page.click('#extend');page.locator('#fyClock').wait_for(timeout=60000)
 page.wait_for_function("async()=>{const m=await import('./campaign-storage.js?v=archive1');const c=await m.readCampaign(localStorage,'erw.campaign.v1');return c.years===5&&c.index===2922&&c.mills.every(g=>g.history.length===2922)}",timeout=60000)
 with page.expect_download(timeout=60000) as dl:page.click('#campaignBackup')
 path=dl.value.path();export=json.loads(path.read_text());assert export['years']==5 and all(len(m['history'])==2922 for m in export['mills'])
 assert isinstance(export['mills'],list)
 if os.getenv('ARCHIVE_PROCUREMENT')=='1':assert all(m['procurement']['enabled'] and m['procurement']['contracts'] and any(p.get('commercial') for p in m['erp']['orders']) and any(r['procurement']['consumption'] for r in m['history']) and any(c.get('contract') for r in m['history'] for c in r['procurement']['consumption']) and all(abs(r['steel']-r['procurement']['actual'])<1e-5 for r in m['history']) for m in export['mills'])
 if os.getenv('ARCHIVE_INTERLOCKS')=='1':assert all(m['interlocks']['enabled'] and m['interlocks']['trips'] and any(t['status']=='Verified release' for t in m['interlocks']['trips']) and any(r['interlocks']['fee'] for r in m['history']) for m in export['mills'])
 if os.getenv('ARCHIVE_FINISHING')=='1':assert all(m['finishing']['enabled'] and any(r['finishing']['moves'] for r in m['history']) and any(r['finishing']['extraCost'] for r in m['history']) and all(abs(r['finishing']['openingT']+r['good']-r['shipped']-r['finishing']['closingT'])<1e-5 for r in m['history']) for m in export['mills'])
 if os.getenv('ARCHIVE_DISRUPTIONS')=='1':assert all(m['disruptions']['orders'] and any(e['previous'] for e in m['disruptions']['episodes']) and any(r['disruption']['fee'] for r in m['history']) and any(len(r['disruption']['entries'])>1 for r in m['history']) for m in export['mills'])
 if os.getenv('ARCHIVE_TALENT')=='1':assert all(m['talent']['qualifications'] and m['talent']['reviews'] and any(r['workforce'].get('training',{}).get('completed') for r in m['history']) for m in export['mills'])
 if os.getenv('ARCHIVE_STUDIES')=='1':assert all(m['studies']['msa']['result']['rows'] and any(r.get('studies',{}).get('msa') for r in m['history']) for m in export['mills'])
 if os.getenv('ARCHIVE_FACILITY')=='1':assert all(m['weatherOps']['enabled'] and all(r['weatherOps']['version']==1 for r in m['history']) and any(r['weatherOps']['closed'] for r in m['history']) and m['meetings'] and all(x.get('actual') for x in m['meetings']) for m in export['mills'])
 if os.getenv('ARCHIVE_AUX')=='1':assert all(m['auxiliary']['enabled'] and all(len(r['auxiliary']['entries'])==14 for r in m['history']) and any(r['auxiliary']['work'] for r in m['history']) and all(e['closingWear']==m['auxiliary']['wear'][e['id']] for e in m['history'][-1]['auxiliary']['entries']) for m in export['mills'])
 if os.getenv('ARCHIVE_FLOW')=='1':assert all(m['flow']['enabled'] and all(r['flow']['version']==1 for r in m['history']) and any(r['flow'].get('stagedT',0)>0 for r in m['history']) and all(abs(r['flow']['openingT']+r['flow']['stagedT']-r['gross']-r['flow']['closingT'])<1e-5 for r in m['history'] if r['flow']['active']) for m in export['mills'])
 if os.getenv('ARCHIVE_CREDIT')=='1':assert all(m['credit']['enabled'] and all(r['credit']['version']==1 for r in m['history']) and abs(m['mill']['receivable']-m['history'][-1]['credit']['closingAR'])<1e-5 and any(r['credit']['arAccrued']>0 for r in m['history']) and any(r['credit']['apAccrued']>0 for r in m['history']) for m in export['mills'])
 if os.getenv('ARCHIVE_PREDICTIVE')=='1':assert all(m['predictive']['enabled'] and all(r['predictive']['version']==1 for r in m['history']) and any(r['predictive']['generated'] for r in m['history']) and any(r['predictive']['completed'] for r in m['history']) and any(w['status']=='Complete' and w.get('source')=='Predictive condition monitor' for w in m['cmms']['orders']) for m in export['mills'])
 if os.getenv('ARCHIVE_HSE')=='1':assert all(m['hse']['enabled'] and any(x['status']=='Closed' for x in m['hse']['cases']) and m['hse']['training'] and all(r['hse']['version']==1 for r in m['history']) and any(r['hse']['actionSpend']>0 for r in m['history']) for m in export['mills'])
 if os.getenv('ARCHIVE_HSE')=='1':assert all(all(r['hse']['scorecard']['workedHours']>0 for r in m['history']) and sum(len(r['hse']['scorecard']['incidents']) for r in m['history'])==1 for m in export['mills']) and export['mills'][0]['history'][0]['hse']['scorecard']['incidents'][0]['outcome']=='recordable' and export['mills'][1]['history'][0]['hse']['scorecard']['incidents'][0]['outcome']=='potential-sif'
 if os.getenv('ARCHIVE_TREASURY')=='1':assert all(m['treasury']['enabled'] and m['treasury']['loans'] and all(r['financing']['version']==1 for r in m['history']) and abs(math.fsum(r['cashNet'] for r in m['history'])-m['treasury']['cash'])<.005 for m in export['mills'])
 if os.getenv('ARCHIVE_PHYSICAL')=='1':assert any(s['kind']=='coil' and s['status']=='Received' for s in export['physical']['shipments']) and any(s['kind']=='spare' and s['status']=='Received' for s in export['physical']['shipments']) and all('logistics' in m for m in export['mills'])
 if os.getenv('ARCHIVE_SPARES')=='1':assert all(m['parts']['enabled'] and m['history'][0]['parts']['version']==1 and all(r['parts']['version']==1 for r in m['history']) and any(r['parts']['issues'] for r in m['history']) and any(r['parts']['receipts'] for r in m['history']) for m in export['mills'])
 if os.getenv('ARCHIVE_QUALITY')=='1':assert all(m['qa']['enabled'] and any(r['qaInspection']['samples'] for r in m['history']) and all(r['qaInspection']['version']==1 for r in m['history']) for m in export['mills'])
 if os.getenv('ARCHIVE_WORKFORCE')=='1':assert all(m['workforce']['enabled'] and m['history'][0]['workforce']['premium']==1250 and len(m['history'][-1]['workforce']['people'])==15 for m in export['mills'])
 page.click('#exit');page.locator('dialog.unifiedCampaign').wait_for(state='detached',timeout=60000)
 print('PASS: raw migration, two-mill history, linked labs, explicit save/close, revision lease, 4-year archive and portable export',flush=True);b.close()
