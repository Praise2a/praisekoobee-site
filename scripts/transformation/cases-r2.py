#!/usr/bin/env python3
"""R2 case pages: responsive layouts, accessibility checks, local links, original narrative preservation."""
import asyncio,csv,functools,http.server,threading,os,subprocess,re
from pathlib import Path
from urllib.parse import urlsplit,unquote
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
routes=['/leadership-case-studies/']+['/leadership-case-studies/'+i+'/' for i in ['strategy-deployment','portfolio-management','team-development']]
rows=[];fail=[];links=set()
contrast=r"""() => {
 const rgb=s=>s.match(/[\d.]+/g)?.map(Number);
 const L=a=>a.slice(0,3).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0)
 const bg=e=>{while(e){const v=rgb(getComputedStyle(e).backgroundColor);if(v&&(!v[3]&&v.length===3||v[3]===1))return v;e=e.parentElement}return [255,255,255]}
 let min=30,bad=[]
 for(const e of document.querySelectorAll('.case-main :is(h1,h2,h3,p,dt,dd,a,li,small,b,strong,span,caption,th,td)')){
 if(!e.getClientRects().length||!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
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
    result='pass';ratio='';height='';anchor='n/a';details=''
    try:
     await p.set_viewport_size({'width':w,'height':844 if w<768 else 900})
     assert (await p.goto(base+r+'?theme='+t,wait_until='domcontentloaded')).ok
     assert await p.evaluate("document.documentElement.dataset.theme==='light'")== (t=='light')
     assert await p.locator('main h1').count()==1
     assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
     height=await p.locator('main').evaluate('(e)=>Math.round(e.getBoundingClientRect().height)')
     if r==routes[0]:
      assert await p.locator('.case-directory a').count()==3
      assert height<=4*844 if w<768 else True
     else:
      assert await p.locator('.case-facts dt').count()==10
      assert await p.locator('.case-visual').count()==2
      for sel in ['#method-case-heading','#case-detail','#case-references']:
       await p.locator(f'.case-jump a[href="{sel}"]').focus();await p.keyboard.press('Enter')
       await p.wait_for_url("**"+sel,timeout=5000)
       assert p.url.endswith(sel) and await p.locator(sel).count()==1,(r,t,w,sel,p.url)
      anchor='pass'
     c=await p.evaluate(contrast);ratio=round(c['min'],2);assert not c['bad'],c['bad']
     for href in await p.locator('main a').evaluate_all('(a)=>a.map(x=>x.getAttribute("href"))'):
      links.add((r,href))
     assert not err,err
    except Exception as e:
     result='fail';details=str(e);fail.append((r,t,w,details));print('FAIL',r,t,w,details,flush=True)
    rows.append((r,t,w,result,height,ratio,anchor,' | '.join(err),details));p.remove_listener('pageerror',fn);q.task_done()
   await ctx.close()
  await asyncio.gather(*(worker() for _ in range(4)))
  # Local destinations and actual id anchors, checked on distinct main hrefs
  ctx=await b.new_context();p=await ctx.new_page()
  for r,h in sorted(links):
   u=urlsplit(h)
   if u.scheme or u.netloc:continue
   path=u.path or r
   res=await p.goto(base+path,wait_until='domcontentloaded');assert res.ok,(r,h,res.status)
   if u.fragment:
    assert await p.evaluate('(x)=>!!document.getElementById(x)',unquote(u.fragment)),(r,h)
  await b.close()
 # Original published paragraphs, external links and IDs still exist as exact markup.
 for r in routes:
  path='praisekoobee-github-pages'+r+'index.html'
  old=subprocess.check_output(['git','show','80bb5111fe5559818a9c3a10d858a32355f32a3c:'+path],cwd=root,text=True)
  new=(root/path).read_text()
  om=old.split('<main id="main">')[1].split('</main>')[0]
  # Owner factual correction 31 Dec: engineering hiring/onboarding in both provinces.
  if r.endswith('/team-development/'):
   om=om.replace('hired and onboarded engineers for the operational excellence team in Alberta','hired and onboarded engineers for the operational excellence team in Saskatchewan and Alberta')
   assert 'hired and onboarded engineers in Saskatchewan and Alberta' in new
  for para in re.findall(r'<p(?: [^>]*)?>.*?</p>',om):
   if 'method-context-note' not in para and 'method-eyebrow' not in para: assert para in new,(r,para)
  for href in re.findall('href="([^"]+)"',om): assert 'href="'+href+'"' in new,(r,href)
  for id in re.findall(' id="([^"]+)"',om): assert 'id="'+id+'"' in new,(r,id)
 out=root/'docs/transformation-20261231/cases-r2.csv'
 with out.open('w',newline='') as f:
  wr=csv.writer(f,lineterminator="\n");wr.writerow(['route','theme','width','result','main_height','min_text_contrast','anchor_keyboard','pageerrors','details']);wr.writerows(sorted(rows))
 print('Checks',len(rows),'failures',len(fail),'distinct main links',len(links),'external links retained',flush=True)
 assert len(rows)==72 and not fail,fail
asyncio.run(main())
