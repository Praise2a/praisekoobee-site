from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,base64
exe=sys.argv[2] if len(sys.argv)>2 else '/usr/bin/chromium'
url=sys.argv[1]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl'])
 page=browser.new_page(viewport={'width':1440,'height':900})
 errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 page.goto(url,wait_until='domcontentloaded');page.wait_for_selector('nav button')
 def tab(name):page.locator('nav button[data-v="'+name+'"]').click()
 def click(name,value=None):page.locator('[data-a="rx'+name+'"]'+('' if value is None else '[data-v="'+str(value)+'"]')).first.click()
 def fill(i,text):page.locator('#'+i).fill(str(text))
 def check(i):page.locator('#'+i).check()
 def state():return page.evaluate("JSON.parse(localStorage.getItem('rw.campaign.1'))")
 tab('FMEA & RCM')
 fill('rxmitigation','Validated standards and reduced exposure');check('rxverified');click('saveCritical')
 assert len(state()['rwRisk']['criticality']['3']['review'])==1
 click('subpage','fmea');click('saveFMEA')
 assert len(state()['rwRisk']['fmea'])==1
 fill('rxfevidence','Validated simulated condition reading');check('rxfverified');click('saveFMEA')
 assert state()['rwRisk']['fmea'][0]['verified']
 click('subpage','rcm');click('saveRCM')
 assert state()['rwRisk']['rcm'][0]['decision']
 tab('Failure analysis');assert page.locator('svg[aria-label="Ishikawa fishbone diagram of recorded potential causes"]').count()==1;assert page.locator('svg[aria-label="Two-event simplified fault tree with probability calculation"]').count()==1;page.select_option('#rxscenario','1');click('loadScenario');assert 'Synthetic case exercise' in page.inner_text('#rxscenarioEvidence');page.set_input_files('#rxphotoFile',{'name':'test.png','mimeType':'image/png','buffer':base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a9JkAAAAASUVORK5CYII=')});page.wait_for_selector('#rxphotoPreview img');fill('rxevidence','Review measured temperature and vibration');fill('rxphysical','Bearing wear');fill('rxaction','Inspect and implement preventive task');check('rxrcaverified');click('saveRCA')
 assert state()['rwRisk']['investigations'][0]['verified'];assert state()['rwRisk']['investigations'][0]['photo']['name']=='test.png';assert state()['rwRisk']['investigations'][0]['trainingScenario']==1
 tab('TPM');fill('rxtstandard','Daily visual condition check');click('saveTPM')
 assert len(state()['rwRisk']['tpm'])==1
 fill('rxtverify','Observed and checked');click('finishTPM')
 assert state()['rwRisk']['tpm'][0]['done']
 fill('rx5sobs','Workplace inspection');click('save5S')
 assert state()['rwRisk']['fiveS'][0]['score']==60
 fill('rxtag','Visible oil at connection');click('tagWork')
 assert state()['rwRisk']['tags'][0]['wo'] and state()['orders']
 tab('Safety');check('rxstrict');click('strictSafety')
 fill('rxjsa','Simulated job review');fill('rxhazards','Documented training control review')
 for j in range(6):check('rxpermit'+str(j))
 click('savePermit')
 assert state()['rwRisk']['permits'][0]['status']=='Approved'
 fill('rxincidenttext','Simulated near miss observation');fill('rxincidentaction','Investigate and track');click('saveIncident')
 assert len(state()['rwRisk']['incidents'])==1
 fill('rxauditmemo','Simulated audit record');check('rxaudit0');click('saveAudit')
 assert state()['rwRisk']['audits'][0]['score']==17
 tab('Shutdown');click('newShutdown')
 assert len(state()['rwRisk']['shutdown']['rows'])==85
 for j in range(5):check('rxready'+str(j))
 click('readyShutdown')
 for j in range(35):
  sh=state()['rwRisk']['shutdown']
  if sh['finished']:break
  if sh['pending']:click('resolveShutdown','expedite')
  else:click('advanceShutdown','8')
 assert state()['rwRisk']['shutdown']['finished']
 for j in range(4):check('rxreturn'+str(j))
 click('finishShutdown');assert state()['rwRisk']['shutdown']['recommissioned']
 click('runShutdownRisk');assert 'On-time probability' in page.inner_text('#page');assert page.locator('svg[aria-label="Critical path network for 85 turnaround tasks"]').count()==1
 page.reload();page.wait_for_selector('nav button');tab('Shutdown');assert 'Scenario accepted' in page.inner_text('#page')
 page.set_viewport_size({'width':390,'height':844})
 for n in ['FMEA & RCM','Failure analysis','TPM','Safety','Shutdown']:
  tab(n)
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'), n
 assert not errs,errs
 print('PASS stateful risk, FMEA, RCM, RCA, TPM, permits, incident and shutdown browser workflows; mobile layouts')
 browser.close()
