#!/usr/bin/env python3
"""Scope: R6 opened native result workspaces at all nine widths in both themes; actual guide links and source-native results."""
from pathlib import Path
from playwright.async_api import async_playwright
from lxml import html
import asyncio,csv,functools,http.server,json,os,re,subprocess,threading
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
ENTRIES=[x for x in json.loads((SITE/'simulators/catalog.json').read_text())['entries'] if x['type']=='Embedded simulator']
selected=set(os.environ.get('PK_R6_COURSES','').split(','))-{''}
if selected: ENTRIES=[x for x in ENTRIES if x['url'].split('/')[2] in selected]
META={x['id']:x for x in json.loads((SITE/'dashboard/curriculum.json').read_text())['lean']}
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*x):pass
 def copyfile(self,source,outputfile):
  try:super().copyfile(source,outputfile)
  except (BrokenPipeError,ConnectionResetError):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start();BASE=f'http://127.0.0.1:{s.server_port}'
# R6 must preserve published R5 practice briefs, course and guide source.
for e in ENTRIES:
 path=SITE/e['guide']['url'].strip('/')/'index.html'
 original=subprocess.check_output(['git','show','d5da4f8229010c5909c33940a2588b618bf5e457:'+str(path.relative_to(ROOT))],cwd=ROOT)
 assert path.read_bytes()==original,e['id']
CTRL={
 'eight-wastes-and-flow':('#sm1cmp','Average WIP in the bay (joints)'),
 'value-stream-mapping':('#tabs1tcmp','Takt 2.8 min'),
 '5s-visual-management':('#fs2model','14.6'),
 'standard-work':('Operator balance','Cell cycle 3.3 min'),
 'pull-kanban-and-heijunka':('Loop sizer','Cards: 12 before rounding, 12 after'),
 'kaizen-and-sustainment':('SMED conversion','Machine-stopped time: 186 min before, 64 min after'),
 'oee-ooe-and-teep':('#sm1cmp','Run A against run B, same seed.'),
 'line-balancing':('#simfree-bal','Ranked Positional Weight produced 5 stations.'),
 'jidoka':('#sm1cmp','Good units shipped: 281 against 380.'),
 'jishuken':('Observe: Hydrostatic test','The tester walks to a rack at the other end of the bay'),
 'theory-of-constraints':('#tc-end','79.1'),
 'total-productive-maintenance':('#tp-end','Breakdown downtime by asset (hours)')
}
OUT=[];ISSUES=[]
async def main():
 async with async_playwright() as w:
  b=await w.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  sem=asyncio.Semaphore(4)
  async def check(e,theme,width):
   async with sem:
    slug=e['url'].split('/')[2];key=META[slug]['key'];context=await b.new_context(viewport={'width':width,'height':850 if width<=1024 else 900},reduced_motion='reduce')
    await context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) else r.abort())
    p=await context.new_page();errors=[];p.on('pageerror',lambda err:errors.append(str(err)));p.on('dialog',lambda d:d.accept())
    try:
     # Isolated, disposable profile. Sample completion is pre-seeded, not written to real learner data.
     await p.goto(BASE+'/');seed=json.dumps(dict(v=1,lessons={'1.1':1735000000000},levels={},mastery={},activities={},practice={},capstone=None,scenarios=[]),separators=(',',':'))
     await p.evaluate('([k,v])=>{localStorage.setItem(k,v);localStorage.setItem("pk-r6-protected","retain")}',[key,seed])
     url=e['url'].replace('#','?theme='+theme+'#');r=await p.goto(BASE+url,wait_until='domcontentloaded');assert r.ok
     link=p.locator('a.pk-course-guide-link[href="'+e['guide']['url']+'"]')
     await link.wait_for();assert await link.count()==1
     # Record the native save after load: native stores may normalize their own serialization.
     before=await p.evaluate('(k)=>localStorage.getItem(k)',key)
     async with p.expect_popup() as popup: await link.click()
     g=await popup.value;await g.wait_for_load_state('domcontentloaded');assert g.url==BASE+e['guide']['url']
     assert await g.locator('#guide-practice').count()==1
     assert await g.locator('#guide-practice h3').count()==4
     assert await g.locator('.sg-toc a[href^="#guide-"]').count()==await g.locator('.sg-chapter').count()
     assert await g.locator('html').get_attribute('data-theme')==('light' if theme=='light' else None)
     guideOverflow=await g.evaluate('document.documentElement.scrollWidth-innerWidth')
     assert guideOverflow<=1,('guide overflow',guideOverflow)
     # Reach the added brief from the table of contents, then navigate via the native launch link.
     await g.locator('.sg-toc a[href="#guide-practice"]').click();assert await g.locator('#guide-practice').is_visible()
     # print the guide in one state per app, preserving original print stylesheet.
     if theme=='light' and width==1440:
      await g.emulate_media(media='print');assert (await g.pdf()).startswith(b'%PDF');await g.emulate_media(media='screen')
     await g.close()
     assert await p.evaluate('(k)=>localStorage.getItem(k)',key)==before
     assert await p.evaluate('localStorage.getItem("pk-r6-protected")')=='retain'
     # Source-native representative action and a concrete result for every simulator.
     if slug=='eight-wastes-and-flow': await p.locator('#sm1capB').select_option(label='210 joints')
     selector,result=CTRL[slug]
     button=p.locator(selector) if selector.startswith('#') else p.locator('button').filter(has_text=re.compile('^'+re.escape(selector)+'$')).first
     await button.click()
     if slug=='5s-visual-management':await p.locator('#fs2tG').click()
     await p.wait_for_function("(text)=>document.querySelector('#jd-main,#lb-main')?.innerText.includes(text)",arg=result,timeout=15000)
     main=p.locator('#jd-main,#lb-main').first
     body=await main.inner_text()
     assert result in body,(slug,result,body[-1600:])
     await p.wait_for_timeout(150)
     appOverflow=await p.evaluate('document.documentElement.scrollWidth-innerWidth')
     assert appOverflow<=1,('native overflow',slug,appOverflow)
     after=await p.evaluate('(k)=>localStorage.getItem(k)',key)
     old,new=json.loads(before),json.loads(after)
     if slug=='theory-of-constraints':
      assert len(new.get('simRuns',[]))==len(old.get('simRuns',[]))+1
      assert new['simRuns'][-1]['mode']=='A' and new['simRuns'][-1]['th']==79.1
      new.pop('simRuns');old.pop('simRuns',None)
     elif slug=='total-productive-maintenance':
      assert new['practice'].get('simA') is True
      new['practice'].pop('simA');old['practice'].pop('simA',None)
     assert old==new,('unexpected learner changes',slug,old,new)
     assert not errors,errors
     OUT.append([slug,theme,width,e['url'],e['guide']['url'],selector,result,guideOverflow,appOverflow,'PASS'])
     print('PASS',slug,theme,width,'native overflow',appOverflow,flush=True)
    except Exception as exc:
     ISSUES.append([slug,theme,width,str(exc)])
     print('FAIL',slug,theme,width,str(exc)[:300],flush=True)
    finally: await context.close()
  await asyncio.gather(*(check(e,t,w) for e in ENTRIES for t in ('dark','light') for w in (320,375,390,430,768,1024,1366,1440,1920)))
  await b.close()
asyncio.run(main())
out=ROOT/'docs/transformation-20261231/embedded-course-simulators-r6.csv'
if selected and out.exists():
 with out.open(newline='') as f: old=list(csv.reader(f))[1:]
 OUT=[x for x in old if x[0] not in selected]+OUT
with out.open('w',newline='') as f:
 writer=csv.writer(f,lineterminator='\n');writer.writerow(['course','theme','viewport','native_url','guide_url','control','result_evidence','guide_overflow','native_overflow','result']);writer.writerows(sorted(OUT,key=lambda x:(x[0],x[1],int(x[2]))))
if ISSUES:
 out.with_suffix('.errors.json').write_text(json.dumps(ISSUES,indent=2))
else: out.with_suffix('.errors.json').unlink(missing_ok=True)
print(f'{len(OUT)} PASS / {len(ISSUES)} issues.')
assert len(OUT)==216 and not ISSUES
