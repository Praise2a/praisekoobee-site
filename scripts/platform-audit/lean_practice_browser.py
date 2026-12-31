#!/usr/bin/env python3
"""Isolated-browser regression of supplemental links. No real learner profile."""
import asyncio, csv, functools, http.server, json, os, threading
from pathlib import Path
from playwright.async_api import async_playwright

ROOT=Path(__file__).resolve().parents[2]
SITE=ROOT/'praisekoobee-github-pages'
AUDIT=ROOT/'docs/platform-audit'
BROWSER=os.environ['BROWSER']
OUT=AUDIT/'screenshots'
OUT.mkdir(exist_ok=True)
payload=json.loads((SITE/'lean-sensei/shared/practice-links-data.js').read_text().split('window.PKLeanPracticeData=',1)[1].rstrip().rstrip(';'))
COURSES=payload['courses']; RES=payload['resources']
KEYS={x['course']:x['progress_key'] for x in csv.DictReader((AUDIT/'lean-sensei-course-audit.csv').open())}
WIDTHS=[320,375,390,430,768,1024,1366,1440,1920]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(SITE)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{srv.server_port}'
main_selector='#jd-main, #lb-main'
panel='#pk-lean-practice'

async def run():
    async with async_playwright() as w:
        b=await w.chromium.launch(executable_path=BROWSER,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
        sem=asyncio.Semaphore(3)
        size_results=[];route_results=[];progress_results=[]; errors=[]
        async def record_store(page,key):
            return await page.evaluate('(key)=>localStorage.getItem(key)',key)
        async def validate_panel(page,course,lesson_id):
            expected=COURSES[course]['lessons'][lesson_id]['links']
            await page.wait_for_function("([id])=>document.querySelector('#pk-lean-practice')?.dataset.route==='lesson:'+id",arg=[lesson_id],timeout=4500)
            actual=await page.locator(panel+' a').evaluate_all('(as)=>as.map(a=>({href:a.getAttribute("href"),target:a.target,rel:a.rel}))')
            assert [x['href'] for x in actual]==[RES[k]['url'] for k in expected],(course,lesson_id,expected,actual)
            assert all(x['target']=='_blank' and 'noopener' in x['rel'] for x in actual)
            assert await page.locator(panel).count()==1
            assert await page.locator('#mk').is_visible()
        async def course_test(course):
            async with sem:
                # Normal user: no reviewer mode. Marking complete is the
                # existing native control; synthetic profile only.
                c=await b.new_context(viewport={'width':1440,'height':900})
                p=await c.new_page()
                p.on('pageerror',lambda e:errors.append((course,'normal',str(e))))
                ids=list(COURSES[course]['lessons'])
                first=ids[0];locked=next(k for k in ids if k.split('.')[0]=='2')
                path='/lean-sensei/'+course+'/'
                r=await p.goto(BASE+path+'?theme=dark',wait_until='domcontentloaded');assert r.ok
                await p.wait_for_selector(panel,timeout=10000)
                assert await p.locator(panel).get_attribute('data-route')=='overview'
                key=KEYS[course]
                await p.evaluate('(h)=>location.hash=h','#/lesson/'+first)
                await validate_panel(p,course,first)
                before=await record_store(p,key)
                # Verify keyboard focus and actual launch in separate window.
                link=p.locator(panel+' a').first
                await link.focus()
                assert await link.evaluate('(e)=>e===document.activeElement')
                async with p.expect_popup() as pop_info:
                    await link.press('Enter')
                popup=await pop_info.value
                await popup.wait_for_load_state('domcontentloaded')
                href=await link.get_attribute('href')
                assert popup.url.startswith(BASE+href),(course,href,popup.url)
                assert await popup.evaluate('window.opener === null')
                await popup.close()
                assert await record_store(p,key)==before,(course,'optional link changed progress')
                assert p.url.endswith('#/lesson/'+first)
                # Click the unchanged native Mark Complete, confirm stored
                # lesson key, navigate away, return and reload.
                await p.locator('#mk').click()
                after=await record_store(p,key)
                assert json.loads(after)['lessons'].get(first),(course,key,after)
                await p.evaluate('(h)=>location.hash=h','#/lesson/'+locked)
                await p.wait_for_timeout(120)
                assert not await p.locator('#mk').count(),(course,'missing original gate')
                assert not await p.locator(panel).count(),(course,'links displayed in locked lesson')
                assert await record_store(p,key)==after
                await p.evaluate('(h)=>location.hash=h','#/assess/1')
                await p.wait_for_timeout(150)
                assert not await p.locator(panel).count(),(course,'in assessment')
                # Assessment may write its own attempt session on navigation
                # but native lesson completion must remain, not reset.
                assert json.loads(await record_store(p,key))['lessons'].get(first)
                await p.evaluate('(h)=>location.hash=h','#/lesson/'+first)
                await validate_panel(p,course,first)
                await p.reload(wait_until='domcontentloaded')
                await validate_panel(p,course,first)
                assert json.loads(await record_store(p,key))['lessons'].get(first)
                assert 'complete' in (await p.locator('#mk').inner_text()).lower()
                progress_results.append([course,first,locked,key,'pass','pass','pass','pass','pass'])
                print('PROGRESS',course,'PASS',flush=True)
                # Two themes and all nine widths for the actual first lesson.
                for theme in ['dark','light']:
                    await p.goto(BASE+path+'?theme='+theme+'#/lesson/'+first,wait_until='domcontentloaded')
                    await validate_panel(p,course,first)
                    if theme=='light':
                        assert await p.locator('html').get_attribute('data-theme')=='light'
                    for width in WIDTHS:
                        await p.set_viewport_size({'width':width,'height':844 if width<821 else 900})
                        await p.locator(panel).scroll_into_view_if_needed()
                        dims=await p.locator(panel).evaluate('''e=>({panel:e.scrollWidth-e.clientWidth,overflow:document.documentElement.scrollWidth-innerWidth,links:[...e.querySelectorAll('a')].every(a=>a.scrollWidth<=a.clientWidth+1 && a.getBoundingClientRect().height>=44),text:getComputedStyle(e).color,bg:getComputedStyle(e).backgroundColor})''')
                        assert dims['panel']<=1 and dims['links'],(course,theme,width,dims)
                        size_results.append([course,theme,width,dims['panel'],dims['overflow'],'pass',dims['text'],dims['bg']])
                        if course in ('5s-visual-management','oee-ooe-and-teep') and width in (390,1440):
                            await p.locator(panel).evaluate("(e)=>{e.scrollIntoView({block:'start',behavior:'instant'});window.scrollBy({top:-100,behavior:'instant'})}")
                            await p.screenshot(path=str(OUT/f'lean-practice-{course}-{theme}-{width}.png'))
                print('VIEWPORT',course,'18/18 PASS',flush=True)
                await c.close()
                # Existing reviewer mode in a fresh, disposable context allows
                # checking the actual rendering of every original lesson, not
                # unlocking an actual user's course or changing gates.
                rv=await b.new_context(viewport={'width':1366,'height':900})
                # Capture source attribution for any original widget saves.
                await rv.add_init_script('''window.__courseWrites=[];const nativeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){window.__courseWrites.push({key:k,stack:(new Error()).stack});return nativeSet.call(this,k,v)}''')
                q=await rv.new_page()
                q.on('pageerror',lambda e:errors.append((course,'review',str(e))))
                await q.goto(BASE+path+'?review=1#/lesson/'+first,wait_until='domcontentloaded')
                original=await record_store(q,key)
                for lid in ids:
                    try:
                        if lid!=first: await q.evaluate('(h)=>location.hash=h','#/lesson/'+lid)
                        await validate_panel(q,course,lid)
                        changed=await record_store(q,key)!=original
                        writes=await q.evaluate('(k)=>window.__courseWrites.filter(x=>x.key===k)',key)
                        assert not any('practice-links' in x['stack'] for x in writes),(course,lid,'supplemental script wrote progress')
                        note=('Original course widget saved its own state; native source attribution verified' if changed else '')
                        original=await record_store(q,key)
                        route_results.append([course,lid,'pass',len(COURSES[course]['lessons'][lid]['links']),note])
                    except Exception as e:
                        desc=await q.locator(main_selector).inner_text()
                        route_results.append([course,lid,'failed',0,(str(e).splitlines() or [repr(e)])[0]+' | '+desc[:180]])
                await rv.close()
                n=sum(x[0]==course and x[2]=='pass' for x in route_results)
                print('LESSONS',course,n,'/',len(ids),flush=True)
        # Independent course profiles; limit concurrency for native 3D modules.
        settled=await asyncio.gather(*(course_test(c) for c in COURSES),return_exceptions=True)
        for course,result in zip(COURSES,settled):
            if isinstance(result,Exception):errors.append((course,'fatal',str(result)))
        # Verify HTTP delivery for every exact destination stem; glossary
        # and metric fragments were checked with their original datasets.
        ctx=await b.new_context();q=await ctx.new_page()
        links=[]
        for id,record in RES.items():
            response=await q.request.get(BASE+record['url'].split('#')[0])
            links.append([id,record['url'],response.status])
            assert response.ok,(id,response.status)
        await ctx.close()
        await b.close()
        def write(name,header,rows):
            with (AUDIT/name).open('w',newline='') as f:
                x=csv.writer(f,lineterminator="\n");x.writerow(header);x.writerows(rows)
        write('lean-practice-browser-viewports.csv',['course','theme','width','panel_overflow_px','page_overflow_px','links_usable','text_rgb','bg_rgb'],size_results)
        write('lean-practice-browser-lessons.csv',['course','lesson_id','route_result','link_count','note'],route_results)
        write('lean-practice-browser-progress.csv',['course','first_lesson','locked_lesson','progress_key','external_launch','storage_unchanged_by_launch','gate_preserved','assessment_without_links','completion_after_reload'],progress_results)
        write('lean-practice-resource-http.csv',['resource_id','exact_url','http_status'],links)
        write('lean-practice-browser-errors.csv',['course','context','error'],errors)
        print('TOTAL',len(size_results),'viewport checks;',len(route_results),'lesson route checks;',len(progress_results),'course progress checks;',len(links),'destinations;',len(errors),'errors',flush=True)
        assert len(progress_results)==12 and len(size_results)==216 and len(route_results)==595 and all(r[2]=='pass' for r in route_results) and not errors,errors[:10]
asyncio.run(run())
