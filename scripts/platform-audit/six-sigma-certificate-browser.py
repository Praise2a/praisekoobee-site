#!/usr/bin/env python3
"""Synthetic guest-only certificate eligibility regressions; no real student records."""
import json,os,threading,functools,http.server
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]; SITE=ROOT/'praisekoobee-github-pages'; SS=SITE/'six-sigma-sensei'; OUT=ROOT/'docs/platform-audit'
ss=json.loads((SS/'ss-data.js').read_text().strip().removeprefix('window.SSDATA=').rstrip(';'))
yellow=[l for d in ss['belts'][0]['domains'] for s in d['sections'] for l in s['lessons']]; ids=[l['id'] for l in yellow]; first=yellow[0];last=yellow[-1]
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=srv.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(srv.server_port)
STAMP=1767000000000; ISO='2025-12-29T00:00:00Z'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl'])
 out=[]
 def context():
  c=b.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
  c.add_init_script("window.print=()=>{window.__printCalled=true;};")
  return c,c.new_page()
 def store(p,records):
  p.evaluate("(records)=>{for(const [k,v] of Object.entries(records))localStorage.setItem(k,JSON.stringify(v));}",records)
 def current(p):return p.evaluate("JSON.parse(localStorage.getItem('pk-ssl-v1'))")
 def legacy(p):return p.evaluate("localStorage.getItem('pk-ssz-v1')")
 def page(p):
  p.goto(base+'/six-sigma-sensei/',wait_until='domcontentloaded');p.wait_for_selector('[data-cert="yellow"] .ssc-state')
  return p.locator('[data-cert="yellow"]')
 def mark(p,lesson,want):
  p.goto(base+lesson['url'],wait_until='domcontentloaded');btn=p.locator('[data-ssl-mark]').first;btn.wait_for()
  assert btn.get_attribute('aria-pressed')==('false' if want else 'true')
  snap=legacy(p);btn.click();assert btn.get_attribute('aria-pressed')==('true' if want else 'false');assert legacy(p)==snap,'Mark button must not modify reviewed evidence'
 # 25 current marks, then real lesson action unlocks certificate, not exam credit.
 c,p=context();page(p)
 old={'v':1,'lessons':{last['id']:{'status':'in_progress','answers':{'demo':2},'grade':77,'updated':ISO}},'last':{'yellow':'sentinel'},'hist':{'fixture':[1,2]}}
 exam={'v':1,'hist':{},'cur':None,'past':[{'fixture':85}]}
 store(p,{'pk-ssl-v1':{'v':1,'migrated':True,'lessons':{k:STAMP for k in ids[:-1]}},'pk-ssz-v1':old,'pk-ssp-v1:yellow':exam})
 before=legacy(p);exam_before=p.evaluate("localStorage.getItem('pk-ssp-v1:yellow')")
 tile=page(p);assert tile.locator('.ssc-state').text_content()=='Locked';assert '25 of 26 complete' in tile.inner_text()
 mark(p,last,True);tile=page(p);assert tile.locator('.ssc-state').text_content()=='Unlocked'
 assert current(p)['lessons'][last['id']]>0
 oldnow=json.loads(legacy(p));assert oldnow['lessons'][last['id']]['grade']==77 and oldnow['lessons'][last['id']]['answers']=={'demo':2} and oldnow['hist']==old['hist'] and oldnow['last']==old['last'];assert p.evaluate("localStorage.getItem('pk-ssp-v1:yellow')")==exam_before
 tile.locator('input').fill('Test Learner');p.wait_for_timeout(220)
 with p.expect_download() as dl:tile.get_by_role('button',name='Download PNG').click()
 f=Path(dl.value.path());im=Image.open(f);assert im.size==(1800,1200);assert im.format=='PNG'
 tile.get_by_role('button',name='Print').click();p.wait_for_function("window.__printCalled===true && !!document.querySelector('#ssc-print img')")
 assert p.locator('#ssc-print img').get_attribute('alt')=='Certificate of completion'
 tile.screenshot(path=str(OUT/'six-sigma-certificate-unlocked.png'))
 out.append('Current 25/26 + actual mark -> unlocked; 1800×1200 PNG and print image generated; exam records byte-identical; existing legacy answers, grades, history preserved (normal visit updates timestamp/lab draft).')
 mark(p,last,False);tile=page(p);assert tile.locator('.ssc-state').text_content()=='Locked';assert current(p)['lessons'][last['id']]==0;out.append('Actual unmark -> certificate locked, current zero retained.')
 c.close()
 # Legacy-only completion is migrated; no answer or grade mutation. Explicit zero beats legacy.
 c,p=context();page(p)
 legacy_data={'v':1,'lessons':{id:{'status':'complete','reviewedAt':ISO,'score':82,'answers':{'old':'evidence'}} for id in ids},'last':{},'hist':{}}
 store(p,{'pk-ssl-v1':{'v':1,'migrated':True,'lessons':{}},'pk-ssz-v1':legacy_data})
 old_before=legacy(p);tile=page(p);assert tile.locator('.ssc-state').text_content()=='Unlocked';assert len(current(p)['lessons'])==26;assert legacy(p)==old_before
 mark(p,first,False);tile=page(p);assert tile.locator('.ssc-state').text_content()=='Locked';assert current(p)['lessons'][first['id']]==0;assert all(json.loads(legacy(p))['lessons'][id]['score']==82 and json.loads(legacy(p))['lessons'][id]['answers']=={'old':'evidence'} and json.loads(legacy(p))['lessons'][id]['status']=='complete' for id in ids)
 mark(p,first,True);tile=page(p);assert tile.locator('.ssc-state').text_content()=='Unlocked'
 out.append('Late legacy restore migrated missing 26 entries once; explicit unmark remains zero across reload despite retained completed legacy evidence; re-mark restores certificate.')
 c.close()
 # Legacy record with no date keeps earned completion without creating a synthetic date.
 c,p=context();page(p)
 legacy_data={'v':1,'lessons':{id:{'status':'complete'} for id in ids},'last':{},'hist':{}}
 store(p,{'pk-ssl-v1':{'v':1,'migrated':True,'lessons':{}},'pk-ssz-v1':legacy_data})
 tile=page(p);assert tile.locator('.ssc-state').text_content()=='Unlocked';assert 'completion date not recorded' in tile.inner_text();assert set(current(p)['lessons'].values())=={1};c.close()
 out.append('Undated legacy completion remains earned; sentinel 1 preserves completion without fabricating date.')
 # Certificates independently require all released lessons; no mandatory sequence or exam gate added.
 c,p=context();page(p)
 for belt in ss['belts']:
  ls=[l['id'] for d in belt['domains'] for s in d['sections'] for l in s['lessons']]
  store(p,{'pk-ssl-v1':{'v':1,'migrated':True,'lessons':{k:STAMP for k in ls}}})
  p.reload();p.wait_for_selector('[data-cert="'+belt['id']+'"] .ssc-state');assert p.locator('[data-cert="'+belt['id']+'"] .ssc-state').text_content()=='Unlocked'
  assert p.locator('.ssc-open').count()==1
 out.append('All four independent belt eligibility counts confirmed in synthetic current stores; each unlocks alone with released lesson marks.')
 c.close();b.close()
 (OUT/'six-sigma-certificate-tests.txt').write_text('\n'.join(out)+'\n')
 print('\n'.join(out),flush=True)
