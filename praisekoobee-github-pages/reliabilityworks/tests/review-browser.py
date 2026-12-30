"""Exact Codex repros through the actual Campaigns -> restore -> Scorecard / Reports UI."""
import sys,tempfile,pathlib,subprocess,json
from playwright.sync_api import sync_playwright
url,chrome=sys.argv[1:3]
root=pathlib.Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
 code="""import {create,kpi} from './engine.mjs';import {initializeYear,annualReview} from './management.mjs';import {enterpriseKPIs,syncFinance,renewBudget} from './enterprise.mjs';import fs from 'node:fs';const s=create('2026-01-01',247);s.assets.forEach(a=>delete a.dueAt);s.budget=1500000;syncFinance(s);initializeYear(s,enterpriseKPIs);function job(id,kind,start,end,crew,closed,due){return{id,i:id-1,kind,at:start,when:start,start,end,duration:end-start,tech:crew[0],helpers:crew.slice(1),startedCrew:crew,state:5,closed,clearance:start,due,part:0,cost:0}}s.orders.push(job(1,'PM',10,14,[0,1,2,3],14,15),job(2,'Repair',20,24,[4],24,20));s.pm=1;s.ontime=1;s.assets[9].dueAt=30;s.h=8759;s.cost[0]=100000;syncFinance(s);fs.writeFileSync(process.argv[1]+'/rw-year1.json',JSON.stringify(s));s.h=8760;annualReview(s,kpi,enterpriseKPIs);renewBudget(s,900000);s.h=8761;s.cost[0]+=1000000;syncFinance(s);fs.writeFileSync(process.argv[1]+'/rw-year2.json',JSON.stringify(s));s.h=17520;annualReview(s,kpi,enterpriseKPIs);fs.writeFileSync(process.argv[1]+'/rw-closed.json',JSON.stringify(s));"""
 subprocess.run(['node','--input-type=module','-e',code,tmp],cwd=root,check=True)
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  p=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True);p.set_default_timeout(25000);errs=[];p.on('pageerror',lambda e:errs.append(str(e)));p.on('dialog',lambda d:d.accept())
  p.goto(url);p.wait_for_selector('nav button')
  nav=lambda name:p.locator('nav button[data-v="'+name+'"]').click()
  def restore(file,h):
   nav('Campaigns');p.set_input_files('#restore',str(pathlib.Path(tmp)/file));p.wait_for_function("JSON.parse(localStorage.getItem('rw.campaign.1')).h==="+str(h))
  def row(label):
   return p.locator('article',has=p.get_by_role('heading',name='Calculation reconciliation',exact=False)).first.locator('tr').filter(has_text=label).first.inner_text()
  restore('rw-year1.json',8759);nav('Scorecard')
  assert '50%' in row('PM compliance') and '1' in row('PM compliance') and '2' in row('PM compliance'),row('PM compliance')
  assert '80%' in row('Planned maintenance person-hours'),row('Planned maintenance person-hours')
  assert '20%' in row('Emergency maintenance person-hours'),row('Emergency maintenance person-hours')
  p.screenshot(path='/workspace/scratch/db3d9b0a5ede/RW-Codex-PM-Corrected.png',full_page=True)
  restore('rw-year2.json',8761);nav('Scorecard')
  t=row('Maintenance expenditure');assert '$900,000' in t and '$1,000,000' in t and '$100,000 over budget' in t,t
  assert '11.11%' in row('Overrun %'),row('Overrun %')
  p.screenshot(path='/workspace/scratch/db3d9b0a5ede/RW-Codex-Budget-Corrected.png',full_page=True)
  restore('rw-closed.json',17520);nav('Reports');p.select_option('#mgReportKind','5');p.fill('#mgReportFrom','8760');p.fill('#mgReportTo','17520');p.locator('[data-a="mgReport"]').click()
  assert p.get_by_text('Management year budget reconciliation',exact=True).count()==1
  assert '$900,000' in p.locator('.mg-report').inner_text() and '11.11%' in p.locator('.mg-report').inner_text()
  with p.expect_download() as dl:p.locator('[data-a="mgReportExport"][data-v="CSV"]').click()
  csv=pathlib.Path(dl.value.path()).read_text();assert '100,000' in csv and '900,000' in csv
  p.fill('#mgReportFrom','0');p.fill('#mgReportTo','8760');p.locator('[data-a="mgReport"]').click()
  text=p.locator('.mg-report').inner_text();assert '50.0%' in text and '80.0%' in text and '20.0%' in text
  p.set_viewport_size({'width':320,'height':740})
  for name in p.locator('nav button').evaluate_all('(els)=>els.map(e=>e.dataset.v)'):
   nav(name);p.wait_for_timeout(40)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),name
  assert not errs,errs
  print('PASS actual restore, year-one PM/labor scorecard, year-two budget/overrun, annual reports and native CSV; all 38 screens 320px.')
  b.close()
