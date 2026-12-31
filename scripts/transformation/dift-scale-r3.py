#!/usr/bin/env python3
"""DIFT/SCALE technical guide R3: calculations, invalid inputs, links, viewports, source preservation."""
import asyncio,csv,functools,http.server,threading,os,subprocess,re
from pathlib import Path
from urllib.parse import urlsplit,unquote
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
routes=['/frameworks/dift-index/','/frameworks/scale/']
rows=[];fail=[];links=set()
contrast=r"""() => {
 const rgb=s=>s.match(/[\d.]+/g)?.map(Number);
 const L=a=>a.slice(0,3).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0)
 const bg=e=>{while(e){const v=rgb(getComputedStyle(e).backgroundColor);if(v&&(!v[3]&&v.length===3||v[3]===1))return v;e=e.parentElement}return [255,255,255]}
 let min=30,bad=[]
 for(const e of document.querySelectorAll('.pk-dp :is(h2,h3,h4,p,dt,dd,a,li,span,label,legend,button,input,select)')){
 if(!e.getClientRects().length||!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim())&&!e.matches('input,select'))continue;
 let a=L(rgb(getComputedStyle(e).color)),b=L(bg(e)),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 const cs=getComputedStyle(e),size=parseFloat(cs.fontSize),limit=size>=24||size>=18.67&&parseInt(cs.fontWeight)>=700?3:4.5;
 min=Math.min(min,r);if(r<limit)bad.push([e.textContent.trim().slice(0,75),r.toFixed(2),cs.color])
 }return {min,bad}
}"""
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  q=asyncio.Queue()
  for route in routes:
   for theme in ['dark','light']:
    for width in [320,375,390,430,768,1024,1366,1440,1920]:q.put_nowait((route,theme,width))
  async def worker():
   ctx=await b.new_context(reduced_motion='reduce');p=await ctx.new_page()
   while not q.empty():
    try:r,t,w=q.get_nowait()
    except asyncio.QueueEmpty:break
    err=[];fn=lambda e:err.append(str(e));p.on('pageerror',fn)
    result='pass';ratio='';details=''
    try:
     await p.set_viewport_size({'width':w,'height':844 if w<768 else 900})
     assert (await p.goto(base+r+'?theme='+t,wait_until='domcontentloaded')).ok
     assert await p.evaluate("document.documentElement.dataset.theme==='light'")== (t=='light')
     assert await p.locator('main h1').count()==1
     assert await p.locator('#decision-guide #technical-guide').count()==1
     assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'overflow'
     for sel in ['#technical-context','#technical-workbench','#technical-method','#technical-decision']:
      await p.locator(f'.dp-toc a[href="{sel}"]').focus();await p.keyboard.press('Enter')
      await p.wait_for_url('**'+sel)
      assert await p.locator(sel).count()==1
     link=p.locator('.method-element-map a').first; target=await link.get_attribute('href')
     await link.focus();await p.keyboard.press('Enter');await p.wait_for_url('**'+target)
     assert await p.locator(target).count()==1
     if r==routes[0]:
      reason=p.locator('[data-reason="Reason A"]')
      assert await reason.get_attribute('data-index')=='4.3'
      assert await p.locator('#dift-results .dp-card').count()==4
      assert await p.locator('svg.dq').count()==1
      assert 'Critical' in await reason.inner_text()
      await p.locator('input[name=h0]').fill('10')
      await p.locator('#dift-form button[type=submit]').click()
      # D=30, I=1, F=2, T=.5 => S 2/4/2/5 => 3.7.
      assert await reason.get_attribute('data-index')=='3.7',await reason.inner_text()
      await p.locator('input[name=h0]').fill('1000');await p.locator('#dift-form button[type=submit]').click()
      assert await p.locator('#dift-error').is_visible()
      assert await p.locator('#dift-results .dp-card').count()==0
      await p.locator('#dift-form button[type=reset]').click();await reason.wait_for()
      assert await reason.get_attribute('data-index')=='4.3'
     else:
      sr=p.locator('#scale-results')
      assert abs(float(await sr.get_attribute('data-expected'))-288.7)<1e-8
      assert abs(float(await sr.get_attribute('data-target'))-96.23333333333)<1e-8
      assert await p.locator('#scale-results .dp-card').count()==2
      await p.locator('[data-day="2"]').click()
      assert abs(float(await sr.get_attribute('data-expected'))-183.9)<1e-8
      assert abs(float(await sr.get_attribute('data-target'))-91.95)<1e-8
      await p.locator('input[name=commit]').uncheck()
      assert await p.locator('#scale-error').is_visible()
      assert await p.locator('#scale-results .dp-card').count()==0
      await p.locator('select[name=step]').select_option('10')
      assert abs(float(await sr.get_attribute('data-target'))-91.5)<1e-8
      await p.locator('input[name=out1]').fill('101')
      await p.locator('#scale-form button[type=submit]').click()
      assert await p.locator('#scale-error').is_visible()
      await p.locator('#scale-form button[type=reset]').click()
      await p.locator('#scale-results .dp-card').first.wait_for()
      assert abs(float(await sr.get_attribute('data-expected'))-288.7)<1e-8
     assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'overflow after interaction'
     c=await p.evaluate(contrast);ratio=round(c['min'],2);assert not c['bad'],c['bad']
     for href in await p.locator('.pk-dp a').evaluate_all('(a)=>a.map(x=>x.getAttribute("href"))'):links.add((r,href))
     assert not err,err
    except Exception as e:
     result='fail';details=str(e);fail.append((r,t,w,details));print('FAIL',r,t,w,details,flush=True)
    rows.append((r,t,w,result,ratio,' | '.join(err),details));p.remove_listener('pageerror',fn);q.task_done()
   await ctx.close()
  await asyncio.gather(*(worker() for _ in range(3)))
  ctx=await b.new_context();p=await ctx.new_page()
  for r,h in sorted(links):
   u=urlsplit(h)
   if u.scheme or u.netloc:continue
   res=await p.goto(base+(u.path or r),wait_until='domcontentloaded');assert res.ok,(r,h)
   if u.fragment: assert await p.evaluate('(x)=>!!document.getElementById(x)',unquote(u.fragment)),(r,h)
  await b.close()
 for r in routes:
  path='praisekoobee-github-pages'+r+'index.html'
  old=subprocess.check_output(['git','show','c8d64fa:'+path],cwd=root,text=True)
  new=(root/path).read_text()
  start=old.index('<main id="main">');end=old.index('</main>',start)
  om=old[start:end];nm=new[new.index('<main id="main">'):new.index('</main>',new.index('<main id="main">'))]
  a=nm.index('<section class="pk-dp"');b=nm.index('</section></section>',nm.index('id="technical-decision"',a))+len('</section></section>')
  # Added outer section ends after inner grid and section; preserve all baseline main bytes by removing only guide.
  gend=nm.index('</section></section>',nm.index('id="technical-decision"',a))+len('</section></section>')
  assert nm[:a]+nm[gend:]==om,(r,nm[gend:gend+45],om[a:a+45])
 out=root/'docs/transformation-20261231/dift-scale-r3.csv'
 with out.open('w',newline='') as f:
  wr=csv.writer(f);wr.writerow(['route','theme','width','result','min_text_contrast','pageerrors','details']);wr.writerows(sorted(rows))
 print('Checks',len(rows),'failures',len(fail),'distinct guide links',len(links),flush=True)
 assert len(rows)==36 and not fail,fail
asyncio.run(main())
