#!/usr/bin/env python3
"""Exercise native engineering/management complex workspaces; local throwaway browser contexts only."""
import asyncio,csv,functools,http.server,threading,os,json
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,s,o):
  try:super().copyfile(s,o)
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
labs=[e for e in json.loads((site/'simulators/catalog.json').read_text())['entries'] if e['type']=='Engineering Lab']
routes=[(e['id'],e['url']) for e in labs]+[('plant-manager','/lean-games/plant-manager/'),('reliabilityworks','/reliabilityworks/'),('engineering-directory','/learning-hub/engineering-lab/')]
sizes=[(320,700),(390,844),(844,390),(1440,900)]
inspect=r"""() => {
 const label=e=>e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+String(e.className?.baseVal??e.className).split(' ').slice(0,2).join('.');
 const visible=e=>e.getClientRects().length&&e.checkVisibility()&&getComputedStyle(e).visibility!=='hidden';
 const viewport=document.documentElement.scrollWidth-innerWidth;
 const modals=[],clips=[],scrolls=[];
 function nearestScroll(e){for(let x=e.parentElement;x&&x!==document.body&&x!==document.documentElement;x=x.parentElement){let s=getComputedStyle(x);if(/auto|scroll/.test(s.overflowX)&&x.scrollWidth>x.clientWidth+2)return x;}return null}
 function rect(e){let r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}
 let roots=[...document.querySelectorAll('dialog[open],.stage.full,#stage.full,#plant.facility-expanded')].filter(visible);
 for(let e of roots){
  let r=e.getBoundingClientRect();modals.push({el:label(e),rect:rect(e),overflow:e.scrollWidth-e.clientWidth,right:r.right>innerWidth+2,left:r.left<-2});
 }
 let scope=roots.at(-1)||document.querySelector('main')||document.body
 for(let e of scope.querySelectorAll('button:not([disabled]),input:not([type=hidden]),select,summary,a[href]')){
  if(!visible(e))continue;let r=e.getBoundingClientRect();if(r.width<1||r.height<1)continue;
  // An explicitly scrollable local table/worksheet or nav strip may have offscreen children.
  let scroll=nearestScroll(e);if(scroll){if(scrolls.length<24)scrolls.push(label(scroll));continue}
  if((r.left<-2||r.right>innerWidth+2)&&clips.length<15)clips.push({el:label(e),text:(e.innerText||e.getAttribute('aria-label')||'').slice(0,55),rect:rect(e)});
 }
 return {viewport,modals,clips,scrolls:[...new Set(scrolls)]};
}"""
rows=[];fail=[]
async def click(p,s):await p.locator(s).first.click(timeout=8000)
async def state(p,app,theme,w,h,st,err):
 await p.wait_for_timeout(80)
 result=await p.evaluate(inspect)
 bad=result['viewport']>2 or any(x['overflow']>2 or x['right'] or x['left'] for x in result['modals']) or result['clips']
 row={'app':app,'theme':theme,'width':w,'height':h,'state':st,'result':'FAIL' if bad else 'PASS','metrics':result}
 rows.append(row)
 if bad: print('LAYOUT',app,theme,w,h,st,json.dumps(result)[:1200],flush=True)
 return result
async def work(p,app,record):
 async def C(s):await click(p,s)
 async def R(s):await record(s)
 async def expanded(btn,selector):
  await C(btn);assert await p.locator(selector).count();await R('expanded workspace')
  e=p.locator(btn).first;assert await e.is_visible()
  # Return control must be actually reachable and clickable without horizontal scrolling.
  await e.click();assert not await p.locator(selector).count()
  await C(btn);await p.keyboard.press('Escape');assert not await p.locator(selector).count()
  await R('returned via button and Escape')
 if app=='statistical-engineering-lab':
  await p.locator('#brief h2').wait_for();await C('#catalog');await p.locator('#catalogDialog[open]').wait_for();await R('curriculum modal');await p.keyboard.press('Escape')
  if await p.locator('#labOpen').is_visible():await C('#labOpen')
  await C('#run');await p.locator('#result').wait_for();await R('analysis result and worksheet')
  if await p.locator('#edit').is_visible():await C('#edit');await R('graph editor')
  if await p.locator('#fieldOpen').is_visible():await C('#fieldOpen');await R('practice workspace')
 elif app=='msa-lab':
  await expanded('#expand','.stage.full')
  await C('nav[aria-label=Study] button:nth-child(8)');await C('#go');await R('worksheet generator')
  await C('#simulate');await R('worksheet analysis results')
 elif app=='spc-lab':
  await expanded('#expand','#stage.full')
  await C('#step')
  for n in ['Capability','Run sheet','Attributes','CUSUM & EWMA','Sixpack']:
   await p.get_by_role('button',name=n,exact=True).first.click();await R(n+' chart/table')
  await C('#studioLaunch');await p.locator('#spcStudio').wait_for();await R('chart studio modal')
 elif app=='inference-lab':
  await C('#configure summary');await R('expanded trial controls');await C('#analyze');await R('analysis results')
 elif app=='doe-lab':
  await C('[data-act="createDesign"]');d=p.locator('dialog.db');await d.wait_for();await d.locator('#db-type').select_option('regular');await d.locator('#db-k').select_option('2');await d.locator('#db-reps').select_option('2');await d.locator('#db-random').uncheck();await d.locator('#db-build').click();await R('DOE builder eight-row worksheet')
  ys=[]
  for row in await d.locator('#db-sheet tbody tr').all():
   cells=await row.locator('td').all_text_contents();a,c=map(float,cells[5:7]);ys.append(20+3*a-2*c+a*c+(1 if len(ys)<4 else -1))
  await d.locator('#db-model').select_option('pairs');await d.locator('#db-y').fill('\n'.join(map(str,ys)));await d.locator('#db-fit').click();assert 'Residual SS 8' in await d.locator('#db-analysis').inner_text();await R('DOE analysis dialog');await d.locator('#db-close').click()
 elif app=='precision-launch':
  # UI guidance only; do not run, tune or test the virtual launch mechanism.
  await C('#guide');assert await p.locator('#help[open]').count();await R('instructional guide modal');await p.locator('#help button').first.click();assert not await p.locator('#help[open]').count();await R('guide closed')
 elif app=='reliability-lab':
  await p.locator('#asset').select_option(index=1);await expanded('#expand','.stage.full')
  await R('asset/workspace evidence')
 elif app=='supply-chain-lab':
  await C('#step');await R('running inventory ledger and charts')
  await C('#week');await R('weekly inventory ledger and charts')
 elif app=='monte-carlo-lab':
  if not await p.locator('#setup').evaluate('e=>e.open'):await C('#setup summary')
  await R('expanded assumptions')
  await p.locator('#n').select_option('1000');await C('#run');await p.locator('#results').wait_for(state='visible');await R('paired-trial outcomes')
  await C('#edit');await R('edit inputs after results')
 elif app=='oee-lab':
  await C('#chooseDate');assert await p.locator('#datePicker[open]').count();await R('calendar picker');await C('#cancelDate')
  await C('#save');await p.locator('#scenario').select_option(index=1);await R('scenario comparison results')
 elif app=='rca-lab':
  await p.locator('#method').select_option('A3');await C('#files');await R('A3 case file and evidence')
 elif app=='engineering-directory':
  await C('.eng-entry details summary');await R('expanded catalogue card')
  await C('.eng-quick-categories button');await R('category-selected card')
  await C('#eng-clear')
 elif app=='plant-manager':
  await p.locator('#source').wait_for();await p.locator('#source').select_option('fresh');await p.locator('#startMonth').fill('2028-01');await C('#begin');await p.locator('#fyClock').wait_for()
  await C('#fyWorkspaceToggle');assert await p.locator('dialog.fyWorkspaceExpanded').count();await R('expanded full campaign')
  await C('#fyWorkspaceToggle');assert not await p.locator('dialog.fyWorkspaceExpanded').count()
  for id in ['fyFinance','fyProcurement','fyWorkforce','fyHSE','fyCredit','fyStudies','fyEnterprise','fyQuality','fyOperations']:
   b=p.locator('button[data-jump="'+id+'"]')
   if await b.count():
    await b.first.click();await R(id+' native workspace')
 elif app=='reliabilityworks':
  await p.locator('#facilityExpand').wait_for();await expanded('#facilityExpand','#plant.facility-expanded')
  for name in ['Equipment lab','Condition monitoring','Diagnostic lab','Shift meeting','Work orders','Finance','Reports','Experiments','Help Guide']:
   await C('nav button[data-v="'+name+'"]');await R(name+' native workspace')
   if name=='Equipment lab':await expanded('#facilityExpand','#plant.facility-expanded')
  await C('nav button[data-v="Reports"]');await p.locator('[data-a="mgReport"]').click();await R('rendered report')
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  q=asyncio.Queue();only=os.environ.get('LABS','').split(',') if os.environ.get('LABS') else None
  for app,route in routes:
   if only and app not in only:continue
   for t in ['dark','light']:
    for w,h in sizes:q.put_nowait((app,route,t,w,h))
  async def worker():
   while not q.empty():
    try:app,r,t,w,h=q.get_nowait()
    except asyncio.QueueEmpty:break
    ctx=await b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',accept_downloads=True)
    p=await ctx.new_page();p.set_default_timeout(10000);err=[];p.on('pageerror',lambda e:err.append(str(e)))
    await p.route('**/*',lambda x:x.continue_() if x.request.url.startswith(base) else x.abort())
    try:
     suffix='?theme='+t+('&view=campaign&flat=1' if app=='plant-manager' else '')
     assert (await p.goto(base+r+suffix,wait_until='domcontentloaded',timeout=30000)).ok
     await p.wait_for_timeout(300)
     async def R(st):return await state(p,app,t,w,h,st,err)
     await R('native entry')
     await work(p,app,R)
     assert not err,err
    except Exception as e:
     fail.append((app,t,w,h,repr(e)));print('ERROR',app,t,w,h,repr(e)[:500],flush=True)
    await ctx.close();q.task_done()
  await asyncio.gather(*(worker() for _ in range(5)))
  await b.close()
 out=Path(os.environ.get('REPORT',str(root/'docs/transformation-20261231/native-complex-r6.json')))
 out.write_text(json.dumps({'states':rows,'errors':fail},indent=2))
 print('STATES',len(rows),'LAYOUT FAILURES',sum(x['result']=='FAIL' for x in rows),'ERRORS',len(fail),flush=True)
asyncio.run(main())
