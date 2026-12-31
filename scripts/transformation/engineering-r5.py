#!/usr/bin/env python3
"""Phase 9 guide/directory responsive and native app interaction audit."""
import asyncio,csv,functools,http.server,threading,os,subprocess,re,json
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,s,o):
  try:super().copyfile(s,o)
  except (BrokenPipeError,ConnectionResetError):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
labs=[e for e in json.loads((site/'simulators/catalog.json').read_text())['entries'] if e['type']=='Engineering Lab']
widths=[320,375,390,430,768,1024,1366,1440,1920]
dirroute='/learning-hub/engineering-lab/'
rows=[];fail=[]
contrast=r"""() => {
 const rgb=s=>s.match(/[\d.]+/g)?.map(Number);
 const L=a=>a.slice(0,3).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0)
 const bg=e=>{while(e){const v=rgb(getComputedStyle(e).backgroundColor);if(v&&(!v[3]&&v.length===3||v[3]===1))return v;e=e.parentElement}return [255,255,255]}
 let min=30,bad=[]
 for(const e of document.querySelectorAll(':is(.pk-lab-study-brief,.eng-quick-categories,.eng-brief-link) :is(h2,p,dt,dd,a,summary,button),.eng-brief-link')){
 if(!e.getClientRects().length||!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
 let a=L(rgb(getComputedStyle(e).color)),b=L(bg(e)),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 const cs=getComputedStyle(e),size=parseFloat(cs.fontSize),limit=size>=24||size>=18.67&&parseInt(cs.fontWeight)>=700?3:4.5;
 min=Math.min(min,r);if(r<limit)bad.push([e.textContent.trim().slice(0,75),r.toFixed(2),cs.color])
 }return {min,bad}
}"""
ready={'statistical-engineering-lab':'#labOpen','msa-lab':'#one','spc-lab':'#scenario','inference-lab':'#analyze','doe-lab':'[data-act="createDesign"]','precision-launch':'#guide','reliability-lab':'#asset','supply-chain-lab':'#scenario','monte-carlo-lab':'#case','oee-lab':'#study','rca-lab':'#cases'}
async def interact(p,slug):
 if slug=='statistical-engineering-lab':
  if await p.locator('#labOpen').is_visible():await p.locator('#labOpen').click()
  await p.locator('#run').click();await p.wait_for_function("document.querySelector('#result').innerText.trim().length>20")
  return 'native Run analysis result'
 if slug=='msa-lab':
  before=await p.locator('#count').inner_text();await p.locator('#one').click()
  await p.wait_for_function("(v)=>document.querySelector('#count').innerText!==v",arg=before)
  return 'one new measurement'
 if slug=='spc-lab':
  before=await p.locator('#count').inner_text();await p.locator('#step').click()
  await p.wait_for_function("(v)=>document.querySelector('#count').innerText!==v",arg=before)
  return 'Next sample changes evidence count'
 if slug=='inference-lab':
  await p.locator('#analyze').click();await p.wait_for_function("document.querySelector('#report').innerText.trim().length>40")
  return 'Analyze renders report'
 if slug=='doe-lab':
  await p.locator('[data-act="createDesign"]').click();d=p.locator('dialog.db');await d.wait_for()
  await d.locator('#db-type').select_option('regular');await d.locator('#db-k').select_option('2');await d.locator('#db-reps').select_option('2');await d.locator('#db-random').uncheck()
  await d.locator('#db-build').click();assert '8 planned runs' in await d.locator('#db-size').inner_text()
  ys=[]
  for row in await d.locator('#db-sheet tbody tr').all():
   cells=await row.locator('td').all_text_contents();a,c=map(float,cells[5:7]);ys.append(20+3*a-2*c+a*c+(1 if len(ys)<4 else -1))
  await d.locator('#db-model').select_option('pairs');await d.locator('#db-y').fill('\n'.join(map(str,ys)));await d.locator('#db-fit').click()
  tx=await d.locator('#db-analysis').inner_text();assert 'Residual SS 8' in tx,tx
  await d.locator('#db-close').click()
  return '8-run DOE synthetic worksheet, residual SS 8'
 if slug=='precision-launch':
  await p.locator('#guide').click();assert await p.locator('#help[open]').count()==1
  assert await p.locator('#help a[href="help.html"]').count()==1;await p.locator('#help button').first.click();assert await p.locator('#help[open]').count()==0
  return 'native Field guide open/close, full guide link (instructional only)'
 if slug=='reliability-lab':
  await p.locator('#asset').select_option(index=1);await p.locator('#expand').click();assert await p.locator('.stage.full').count()==1
  await p.locator('#expand').click();assert await p.locator('.stage.full').count()==0
  return 'asset selection and expanded return'
 if slug=='supply-chain-lab':
  before=await p.locator('#progress').get_attribute('value');await p.locator('#step').click()
  await p.wait_for_function("(v)=>String(document.querySelector('#progress').value)!==v",arg=before or '0')
  return 'advance one day and update ledger clock'
 if slug=='monte-carlo-lab':
  await p.locator('#n').select_option('1000');await p.locator('#run').click();await p.locator('#results').wait_for(state='visible',timeout=30000)
  assert len(await p.locator('#kpi').inner_text())>10
  return '1,000 paired-trial simulation result'
 if slug=='oee-lab':
  await p.locator('#save').click();await p.locator('#scenario').select_option(index=1)
  assert await p.locator('#periodTitle').is_visible()
  return 'save baseline and scenario change'
 if slug=='rca-lab':
  await p.locator('#method').select_option('A3');await p.locator('#files').click()
  assert await p.locator('body').get_by_text('Case file',exact=False).count()>0
  return 'A3 mode and Case file'
 return 'n/a'
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  q=asyncio.Queue()
  for t in ['dark','light']:
   for w in widths:
    q.put_nowait(('directory',dirroute,t,w,''))
    for e in labs:
     q.put_nowait(('guide',e['guide']['url'],t,w,e['id']))
     q.put_nowait(('native',e['url'],t,w,e['id']))
  async def worker():
   while not q.empty():
    try:kind,r,t,w,slug=q.get_nowait()
    except asyncio.QueueEmpty:break
    ctx=await b.new_context(viewport={'width':w,'height':844 if w<768 else 900},reduced_motion='reduce')
    p=await ctx.new_page();p.set_default_timeout(7000)
    await p.route('https://fonts.googleapis.com/**',lambda x:x.abort());await p.route('https://fonts.gstatic.com/**',lambda x:x.abort())
    err=[];p.on('pageerror',lambda e:err.append(str(e)))
    result='pass';ratio='';detail='';height=''
    try:
     assert (await p.goto(base+r+'?theme='+t,wait_until='domcontentloaded',timeout=25000)).ok
     if kind=='directory':
      await p.locator('#eng-tools').wait_for(state='visible');assert await p.locator('.eng-entry:visible').count()==11
      assert await p.locator('.eng-brief-link').count()==11
      assert await p.locator('.eng-quick-categories button').count()==9
      height=await p.locator('main').evaluate('(e)=>Math.round(e.getBoundingClientRect().height)')
      if w<768:assert height<=8*844,('directory main height',height)
      for btn in await p.locator('.eng-quick-categories button').all():
       await btn.click();assert await btn.get_attribute('aria-pressed')=='true';assert await p.locator('.eng-entry:visible').count()>0
      await p.locator('#eng-clear').click();assert await p.locator('.eng-entry:visible').count()==11
      await p.locator('.eng-entry details summary').first.focus();await p.keyboard.press('Enter')
      assert await p.locator('.eng-entry details[open]').count()==1
      detail='11 catalog entries; category/filter, keyboard disclosure'
     elif kind=='guide':
      await p.locator('#study-brief summary').focus();await p.keyboard.press('Enter')
      assert await p.locator('#study-brief details[open]').count()==1
      assert await p.locator('.pk-lab-study-facts dt').count()==13
      for a in await p.locator('.pk-lab-study-facts a').all():
       dest=await a.get_attribute('href');assert await p.locator(dest).count()==1,(r,dest)
      a=p.locator('.pk-lab-study-facts a').last;dest=await a.get_attribute('href');await a.focus();await p.keyboard.press('Enter');await p.wait_for_url('**'+dest)
      assert await p.locator('.pk-lab-study-actions a[href="./"]').count()==1
      detail='13 evidence-linked elements; keyboard disclosure/anchor; original guide launch'
     else:
      await p.locator(ready[slug]).first.wait_for(state='attached',timeout=12000)
      # Existing guide link can be hidden in the native Field guide/dialog; direct page remains valid.
      assert await p.locator('a[href="help.html"]').count()>=1
      if w in (390,1440):detail=await interact(p,slug)
      else:detail='native launch and helper guide link'
     assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),('overflow',await p.evaluate('document.documentElement.scrollWidth-innerWidth'))
     if kind!='native':
      c=await p.evaluate(contrast);ratio=round(c['min'],2);assert not c['bad'],c['bad']
     assert not err,err
    except Exception as e:
     result='fail';detail=str(e);fail.append((kind,r,t,w,detail));print('FAIL',kind,r,t,w,detail,flush=True)
    rows.append((kind,r,t,w,result,height,ratio,' | '.join(err),detail))
    await ctx.close();q.task_done()
  await asyncio.gather(*(worker() for _ in range(5)))
  await b.close()
 for e in labs:
  path='praisekoobee-github-pages'+e['url']+'index.html'
  assert subprocess.check_output(['git','show','7c45456:'+path],cwd=root)==(root/path).read_bytes(),e['id']
  path='praisekoobee-github-pages'+e['guide']['url']
  old=subprocess.check_output(['git','show','7c45456:'+path],cwd=root,text=True);new=(root/path).read_text()
  for href in re.findall('href="([^"]+)"',old):assert 'href="'+href+'"' in new,(e['id'],href)
  for i in re.findall(' id="([^"]+)"',old):assert 'id="'+i+'"' in new,(e['id'],i)
  # All original sections from the first chapter onward unchanged.
  old=old[old.index('<section class="chapter"'):];new=new[new.index('<section class="chapter"'):]
  assert old==new,e['id']
 out=root/'docs/transformation-20261231/engineering-r5.csv'
 with out.open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(['type','route','theme','width','result','main_height','contrast','pageerrors','details']);wr.writerows(sorted(rows))
 print('Checks',len(rows),'failures',len(fail),flush=True)
 assert len(rows)==414 and not fail,fail
asyncio.run(main())
