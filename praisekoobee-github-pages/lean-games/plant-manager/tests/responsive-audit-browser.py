"""Audit actual campaign navigation and panel CSS at representative viewport sizes."""
import os,json
from playwright.sync_api import sync_playwright
url=os.environ['SIMULATOR_URL']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':900})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?view=campaign&flat=1');page.locator('#source').wait_for();page.select_option('#source','fresh');page.fill('#startMonth','2028-01');page.click('#begin')
 nav=page.locator('.fyQuickNav [data-jump]').evaluate_all("(els)=>els.map(e=>[e.dataset.jump,e.textContent])")
 print('nav targets',len(nav),flush=True)
 for width,height in [(1440,900),(820,600),(390,844),(320,640)]:
  page.set_viewport_size({'width':width,'height':height})
  result=page.evaluate("""(nav)=>{const box=document.querySelector('dialog.unifiedCampaign'),missing=nav.filter(([id])=>!document.getElementById(id));return {viewport:[innerWidth,innerHeight],dialog:[box.clientWidth,box.scrollWidth,box.getBoundingClientRect().left,box.getBoundingClientRect().right],missing,overflows:[...box.querySelectorAll('.fyQuickNav, .fyHero, .fyPortfolio, #fyPanel>details')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className,e.clientWidth,e.scrollWidth])}}""",nav)
  print(result,flush=True)
  assert not result['missing'], result
  for id in ['fyCareer','fyFinance','fyProcurement','fyWorkforce','fyHSE','fyCredit','fyStudies','fyEnterprise','fyQuality','fyOperations']:
   # Only open one panel at a time. Allow table-local scrolling, never dialog-level.
   page.evaluate("""(id)=>{for(const d of document.querySelectorAll('#fyPanel>details'))d.open=d.id===id;const e=document.getElementById(id);if(e.tagName==='DETAILS')e.open=true}""",id)
   d=page.evaluate("""(id)=>{const e=document.getElementById(id),box=document.querySelector('dialog.unifiedCampaign');return {id,dialog:[box.clientWidth,box.scrollWidth],panel:[e.clientWidth,e.scrollWidth],bad:[...e.querySelectorAll('button,input,select')].filter(x=>x.offsetWidth&&x.getBoundingClientRect().right>box.getBoundingClientRect().right+2&&!x.closest('.scroll')).map(x=>[x.id,x.textContent.trim().slice(0,70),Math.round(x.getBoundingClientRect().right)])}}""",id)
   assert d['dialog'][1]<=d['dialog'][0]+2 and not d['bad'],d
  if width==390:
   page.screenshot(path='/tmp/qa-logs/mobile-audit.png')
 assert not errors,errors
 b.close()
