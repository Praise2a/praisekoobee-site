#!/usr/bin/env python3
"""R4 insights directory and articles: responsive, category/search, navigation, preservation."""
import asyncio,csv,functools,http.server,threading,os,subprocess,re,html
from pathlib import Path
from urllib.parse import urlsplit,unquote,quote
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
directory='/learning-hub/articles/'
routes=[directory]+[directory+p.parent.name+'/' for p in sorted((site/directory.lstrip('/')).glob('*/index.html'))]
cats=['executive-leadership','strategy-execution','operational-excellence','lean-manufacturing','quality-engineering','reliability-engineering','performance-management','professional-case-studies']
rows=[];fail=[];links=set()
contrast=r"""() => {
 const rgb=s=>s.match(/[\d.]+/g)?.map(Number);
 const L=a=>a.slice(0,3).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0)
 const bg=e=>{while(e){const v=rgb(getComputedStyle(e).backgroundColor);if(v&&(!v[3]&&v.length===3||v[3]===1))return v;e=e.parentElement}return [255,255,255]}
 let min=30,bad=[]
 for(const e of document.querySelectorAll(':is(.pk-insights-directory,.pk-insight-toc,.pk-insight-next,.pk-insight-tags) :is(h2,h3,p,dt,dd,a,li,span,label,button,input)')){
 if(!e.getClientRects().length||!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim())&&!e.matches('input'))continue;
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
   # Existing optional remote fonts are not required; local Inter available. Keep all site resources.
   await p.route('https://fonts.googleapis.com/**',lambda r:r.abort())
   await p.route('https://fonts.gstatic.com/**',lambda r:r.abort())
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
     assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'overflow'
     if r==directory:
      assert await p.locator('.pk-insight-card:visible').count()==27
      assert await p.locator('.pk-insight-card[data-kind="Article"]:visible').count()==12
      for c in cats:
       a=p.locator(f'[data-filter="{c}"]')
       await a.focus();await p.keyboard.press('Enter')
       assert await a.get_attribute('aria-current')=='true'
       assert 'category='+c in p.url
       expected=await p.locator(f'.pk-insight-card[data-category~="{c}"]').count()
       assert expected>0 and await p.locator('.pk-insight-card:visible').count()==expected
      assert await p.locator('.pk-insight-card[data-kind="Professional case study"]:visible').count()==3
      await p.locator('#insight-clear').click()
      await p.locator('#insight-search').fill('OEE')
      assert 0<await p.locator('.pk-insight-card:visible').count()<27
      assert 'q=OEE' in p.url
      await p.locator('#insight-search').fill('no-such-result-xyz')
      assert await p.locator('#insight-empty').is_visible()
      assert await p.locator('.pk-insight-card:visible').count()==0
      await p.locator('#insight-clear').click()
      assert await p.locator('.pk-insight-card:visible').count()==27
     else:
      assert await p.locator('.ar-meta').count()==1 and 'Praise Koobee' in await p.locator('.ar-meta').inner_text()
      assert await p.locator('.pk-insight-tags a').count()>=1
      assert await p.locator('.pk-insight-toc a').count()>=4
      for a in await p.locator('.pk-insight-toc a').all():
       dest=await a.get_attribute('href')
       assert await p.locator(dest).count()==1
      a=p.locator('.pk-insight-toc a').last
      dest=await a.get_attribute('href');await a.focus();await p.keyboard.press('Enter');await p.wait_for_url('**'+dest)
      assert p.url.endswith(dest)
      assert await p.locator('.pk-insight-next a').count()>=3
     assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'overflow after interaction'
     c=await p.evaluate(contrast);ratio=round(c['min'],2);assert not c['bad'],c['bad']
     for href in await p.locator(':is(.pk-insight-card,.pk-insight-toc,.pk-insight-next,.pk-insight-tags,.pk-insight-categories) a').evaluate_all('(a)=>a.map(x=>x.getAttribute("href"))'):links.add((r,href))
     assert not err,err
    except Exception as e:
     result='fail';details=str(e);fail.append((r,t,w,details));print('FAIL',r,t,w,details,flush=True)
    rows.append((r,t,w,result,ratio,' | '.join(err),details));p.remove_listener('pageerror',fn);q.task_done()
   await ctx.close()
  await asyncio.gather(*(worker() for _ in range(5)))
  ctx=await b.new_context();p=await ctx.new_page()
  for c in cats:
   res=await p.goto(base+directory+'?category='+c,wait_until='domcontentloaded');assert res.ok
   assert await p.locator(f'[data-filter="{c}"]').get_attribute('aria-current')=='true'
   assert await p.locator('.pk-insight-card:visible').count()==await p.locator(f'.pk-insight-card[data-category~="{c}"]').count()
  await p.goto(base+directory+'?category=quality-engineering&q=SPC',wait_until='domcontentloaded')
  assert await p.locator('#insight-search').input_value()=='SPC'
  assert await p.locator('.pk-insight-card:visible').count()==1
  # Verify unique local destinations via real navigation including fragments.
  for r,h in sorted(links):
   u=urlsplit(h)
   if u.scheme or u.netloc:continue
   res=await p.goto(base+(u.path or r)+('?' + u.query if u.query else ''),wait_until='domcontentloaded');assert res.ok,(r,h)
   if u.fragment: assert await p.evaluate('(x)=>!!document.getElementById(x)',unquote(u.fragment)),(r,h)
  await b.close()
 for r in routes:
  path='praisekoobee-github-pages'+r+'index.html'
  old=subprocess.check_output(['git','show','84df7e9:'+path],cwd=root,text=True)
  new=(root/path).read_text()
  om=old.split('<main id="main">')[1].split('</main>')[0]
  # Every link, original id, article paragraph and heading text survives.
  for href in re.findall('href="([^"]+)"',om):assert 'href="'+href+'"' in new,(r,href)
  for i in re.findall(' id="([^"]+)"',om):assert 'id="'+i+'"' in new,(r,i)
  for para in re.findall(r'<p(?: [^>]*)?>.*?</p>',om,re.S):assert para in new,(r,para[:90])
  if r!=directory:
   for heading in re.findall(r'<h[123][^>]*>(.*?)</h[123]>',om,re.S):assert '>'+heading+'</h' in new,(r,heading)
   meta=re.search(r'<div class="ar-meta">.*?</div>',om,re.S)[0];assert meta in new,r
   get=lambda s:s.split('<article class="ar-col ar-body">',1)[1].split('</article>',1)[0]
   a=get(old);bb=get(new)
   bb=re.sub(r'<nav class="pk-insight-toc".*?</nav>','',bb,flags=re.S)
   bb=re.sub(r'<aside class="pk-insight-next".*?</aside>','',bb,flags=re.S)
   bb=re.sub(r' id="pk-insight-section-\d+"','',bb)
   assert a==bb,r
 out=root/'docs/transformation-20261231/insights-r4.csv'
 with out.open('w',newline='') as f:
  wr=csv.writer(f,lineterminator="\n");wr.writerow(['route','theme','width','result','min_text_contrast','pageerrors','details']);wr.writerows(sorted(rows))
 print('Checks',len(rows),'failures',len(fail),'distinct new links',len(links),'direct topic links',len(cats),flush=True)
 assert len(rows)==234 and not fail,fail
asyncio.run(main())
