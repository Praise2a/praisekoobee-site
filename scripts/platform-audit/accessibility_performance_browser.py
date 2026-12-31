#!/usr/bin/env python3
"""Representative local lab audit, not WCAG certification or real-user telemetry.

Isolated Chromium/WebGL fallback, no real progress. Measures actual browser
PerformanceObserver LCP/CLS/event timing and user-action-to-visible-result
wall time. Re-run from latest merged release before deployment.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,os,functools,http.server,threading,csv,time,json
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages';OUT=ROOT/'docs/platform-audit'
parser=argparse.ArgumentParser();parser.add_argument('--stage',default='current');parser.add_argument('--quick',action='store_true');parser.add_argument('--constrained-only',action='store_true');opt=parser.parse_args()
WIDTHS=[320,375,390,430,768,1024,1366,1440,1920] if not opt.quick else [390,1440]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
 def copyfile(self,source,out):
  try:super().copyfile(source,out)
  except (BrokenPipeError,ConnectionResetError):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(SITE)));threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
OBS=r"""(()=>{
 window.__pkQuality={lcp:null,shifts:[],events:[]};
 const observe=(type,callback,options={})=>{try{new PerformanceObserver(l=>l.getEntries().forEach(callback)).observe({type,buffered:true,...options})}catch(e){}};
 observe('largest-contentful-paint',e=>window.__pkQuality.lcp=e.startTime);
 observe('layout-shift',e=>{if(!e.hadRecentInput)window.__pkQuality.shifts.push({t:e.startTime,v:e.value})});
 observe('event',e=>{if(e.interactionId)window.__pkQuality.events.push({id:e.interactionId,d:e.duration})},{durationThreshold:16});
})()"""
METRIC=r"""()=>{
 const q=window.__pkQuality||{}, shifts=(q.shifts||[]).sort((a,b)=>a.t-b.t);let cls=0,value=0,start=0,last=0;
 for(const s of shifts){if(!value||s.t-last>1000||s.t-start>5000){value=s.v;start=s.t}else value+=s.v;last=s.t;cls=Math.max(cls,value)}
 const res=performance.getEntriesByType("resource");
 return {lcp:q.lcp??null,cls,events:(q.events||[]).length,max_event:Math.max(0,...(q.events||[]).map(e=>e.d)),resources:res.length,transfer_bytes:res.reduce((a,e)=>a+e.transferSize,0),images:res.filter(e=>e.name.includes('/img/simulators/')).length,app_engine_requests:res.filter(e=>/\/(?:lean-games|reliabilityworks)\/.*\.(?:js|mjs)(?:\?|$)/.test(e.name)).length}
}"""
CONTRAST=r"""e=>{
 const parse=v=>{const a=v.match(/rgba?\(([^)]+)\)/);if(!a)return null;return a[1].split(',').map(Number)};
 const fg=parse(getComputedStyle(e).color);if(!fg)return {result:'unknown foreground'};
 let el=e,bg=null;
 for(;el;el=el.parentElement){let s=getComputedStyle(el);if(s.backgroundImage&&s.backgroundImage!=='none')return {result:'background image/gradient; manual review'};
 const c=parse(s.backgroundColor);if(c&&(c.length===3||c[3]===1)){bg=c;break}if(c&&c[3]>0&&c[3]<1)return{result:'translucent background; manual review'}}
 if(!bg)bg=[255,255,255];
 if(fg.length>3&&fg[3]!==1)return {result:'translucent foreground; manual review'};
 const l=c=>c.slice(0,3).reduce((sum,x,i)=>sum+[.2126,.7152,.0722][i]*(x/255<=.04045?x/255/12.92:((x/255+.055)/1.055)**2.4),0);
 const a=l(fg),b=l(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),s=getComputedStyle(e),large=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.66&&Number(s.fontWeight)>=700),threshold=large?3:4.5;
 return {result:ratio>=threshold?'pass':'review',ratio:Math.round(ratio*100)/100,threshold,fg:s.color,bg:bg.join(','),text:e.textContent.trim().slice(0,80)}
}"""
LABELS=r"""()=>{
 const vis=e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&!e.closest('[hidden]')};
 const elems=[...document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button]')].filter(vis);
 const name=e=>e.getAttribute('aria-label')||((e.getAttribute('aria-labelledby')||'').split(/\s+/).filter(Boolean).map(id=>document.getElementById(id)?.textContent||'').join(' '))||(e.labels&&[...e.labels].map(l=>l.textContent).join(' '))|| e.textContent.trim()||e.getAttribute('title')||(['submit','button','reset'].includes(e.type)?e.value:'')||'';
 return {visible:elems.length,unnamed:elems.filter(e=>!name(e).trim()&&!e.getAttribute('aria-hidden')).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,80)})).slice(0,25),missingCanvasDescription:[...document.querySelectorAll('canvas')].filter(e=>vis(e)&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.closest('[aria-label]')).length}
}"""
matrix=[];samples=[];contrasts=[];labels=[];perf=[];shots=OUT/'screenshots';shots.mkdir(exist_ok=True)
def page_go(b,path,width,theme,throttle=False):
 c=b.new_context(viewport={'width':width,'height':844 if width<1000 else 900},reduced_motion='reduce');p=c.new_page();p.set_default_timeout(15000);p.add_init_script(OBS);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 if throttle:
  ses=c.new_cdp_session(p);ses.send('Network.enable');ses.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':200000,'uploadThroughput':93750,'connectionType':'cellular4g'});ses.send('Emulation.setCPUThrottlingRate',{'rate':4})
 u=base+path
 if '#' in path:
  host,frag=u.split('#',1);u=host+('&' if '?' in host else '?')+'theme='+theme+'#'+frag
 else:u+=('&' if '?' in u else '?')+'theme='+theme
 res=p.goto(u,wait_until='domcontentloaded',timeout=45000);assert res and res.ok,(path,res.status)
 return c,p,errors
def metric_row(p,route,width,theme,mode,action='',wall=None,initial=None):
 d=p.evaluate(METRIC)
 perf.append([route,width,theme,mode,action,round(wall,1) if wall is not None else '',d['lcp'],round(d['cls'],5),d['events'],d['max_event'] or '',d['resources'],d['transfer_bytes'],(initial or d)['images'],(initial or d)['app_engine_requests']])
def inspect(p,route,width,theme,state,selectors,errors):
 horizontal=p.evaluate('Math.max(0,document.documentElement.scrollWidth-innerWidth)')
 info=p.evaluate(LABELS)
 labels.append([route,width,theme,state,info['visible'],len(info['unnamed']),json.dumps(info['unnamed']),info['missingCanvasDescription'],'; '.join(errors)])
 for sel in selectors:
  target=p.locator(sel).first
  if target.count() and target.is_visible():
   q=target.evaluate(CONTRAST);contrasts.append([route,width,theme,state,sel,q.get('result'),q.get('ratio',''),q.get('threshold',''),q.get('fg',''),q.get('bg','')])
 return horizontal
def action(p,fn,settle):
 t=time.perf_counter();fn();settle();p.wait_for_timeout(100);return (time.perf_counter()-t)*1000
def rows(name,head,data):
 with (OUT/f'quality-{opt.stage}-{name}.csv').open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(head);wr.writerows(data)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 # Full nine widths on actual editorial routes and repaired lesson/app.
 for theme in (() if opt.constrained_only else ('light','dark')):
  for width in WIDTHS:
   for route,selector,state,checks in [
    ('/','h1','landing',['.pk-hero-learning a']),
    ('/learning-hub/','h1','landing',['#find h2']),
    ('/simulators/','#sim-discovery','catalog',['.sim-label']),
    ('/search/?q=OEE','#hx-list a','results',['#hx-count','#hx-list .hx-t']),
    ('/lean-sensei/jishuken/#/lesson/1.1','#jd-main','lesson',['#jd-main a[href*="17410381011063987"]']),
    ('/lean-games/heijunka-production-leveling/','.hj-title','game',['.hj-title'])]:
    c,p,errs=page_go(b,route,width,theme);p.locator(selector).first.wait_for();p.wait_for_timeout(200)
    overflow=inspect(p,route,width,theme,state,checks,errs)
    matrix.append([route,width,theme,state,overflow,len(errs),p.locator('h1').count()])
    if route=='/lean-sensei/jishuken/#/lesson/1.1':
     assert overflow<=1,(theme,width,overflow)
     assert p.locator('#jd-main a[href*="17410381011063987"]').count()==1
    if route=='/lean-games/heijunka-production-leveling/':
     assert p.locator('h1.hj-title').count()==1
    if width in (390,1440) and route in ('/','/simulators/','/search/?q=OEE'):
     metric_row(p,route,width,theme,'local')
    if route in ('/lean-sensei/jishuken/#/lesson/1.1','/lean-games/heijunka-production-leveling/','/search/?q=OEE') and width in (320,390,1440):
     from PIL import Image
     import io
     token={'/lean-sensei/jishuken/#/lesson/1.1':'jishuken','/lean-games/heijunka-production-leveling/':'heijunka','/search/?q=OEE':'search'}[route]
     Image.open(io.BytesIO(p.screenshot())).convert('RGB').save(shots/f'quality16-{token}-{theme}-{width}.webp',quality=82)
    c.close()
   print('matrix',theme,width,'complete',flush=True)
 # Real opened interactions; representative desktop + phone in each theme.
 for theme in (() if opt.constrained_only else ('light','dark')):
  for width in (390,1440):
   c,p,errs=page_go(b,'/simulators/',width,theme);p.locator('#sim-discovery').wait_for();p.wait_for_timeout(400);initial=p.evaluate(METRIC)
   assert p.locator('.sim-card img[loading="lazy"]').count()==35
   q=p.locator('#sim-query');wall=action(p,lambda:q.fill('OEE'),lambda:p.locator('#oee-lab:visible').wait_for())
   overflow=inspect(p,'/simulators/',width,theme,'filtered',['.sim-label','#sim-results-status'],errs)
   metric_row(p,'/simulators/',width,theme,'local','filter OEE',wall,initial);samples.append(['/simulators/',width,theme,'filter OEE',overflow,len(errs),'result visible; screenshot lazy; no simulator engine requested initially' if not initial['app_engine_requests'] else 'Review unexpected initial engine request'])
   c.close()
   c,p,errs=page_go(b,'/search/',width,theme);p.locator('#hx-q').wait_for()
   wall=action(p,lambda:p.locator('#hx-q').fill('OEE'),lambda:p.locator('#hx-list a').first.wait_for())
   q=p.locator('#hx-q');q.focus();p.keyboard.press('ArrowDown');assert p.evaluate("document.activeElement.matches('#hx-list a')")
   overflow=inspect(p,'/search/',width,theme,'results/keyboard',['#hx-count','#hx-list mark'],errs)
   metric_row(p,'/search/',width,theme,'local','search OEE',wall);samples.append(['/search/',width,theme,'search OEE/keyboard',overflow,len(errs),'result and keyboard focus'])
   c.close()
   c,p,errs=page_go(b,'/lean-games/heijunka-production-leveling/',width,theme);p.locator('#hj-help').wait_for()
   wall=action(p,lambda:p.locator('#hj-help').click(),lambda:p.locator('#hj-helpd[open]').wait_for())
   overflow=inspect(p,'/lean-games/heijunka-production-leveling/',width,theme,'help dialog',['#hj-ht','#hj-helpd p'],errs)
   assert p.locator('#hj-helpd').get_attribute('aria-labelledby')=='hj-ht';p.keyboard.press('Escape');assert p.locator('#hj-helpd[open]').count()==0
   samples.append(['/lean-games/heijunka-production-leveling/',width,theme,'open help/Escape',overflow,len(errs),'labelled native dialog closes'])
   metric_row(p,'/lean-games/heijunka-production-leveling/',width,theme,'local','open help dialog',wall)
   p.locator('#hj-cmpb').click();p.locator('#hj-cmp[open]').wait_for()
   overflow=inspect(p,'/lean-games/heijunka-production-leveling/',width,theme,'compare dialog',['#hj-ct','#hj-cmp th'],errs)
   p.keyboard.press('Escape');samples.append(['/lean-games/heijunka-production-leveling/',width,theme,'open Compare/Escape',overflow,len(errs),'comparison headings/table sampled'])
   c.close()
   c,p,errs=page_go(b,'/reliabilityworks/',width,theme);p.locator('#strip button').first.wait_for()
   # RW uses a separate native theme control, preserve app preference.
   desired=theme=='light';actual=p.evaluate("document.documentElement.getAttribute('data-rw-theme')==='light'")
   if actual!=desired:
    btn=p.locator('#rwThemeToggle')
    if btn.count() and btn.is_visible():btn.click()
   wall=action(p,lambda:p.locator('nav button[data-v="Help Guide"]').click(),lambda:p.locator('#rwGuide').wait_for())
   p.locator('#rwGuideSearch').fill('vibration');assert p.locator('[data-guide-card]:visible').count()>0
   overflow=inspect(p,'/reliabilityworks/',width,theme,'help search',['#rwGuide h2','#rwGuideDirectory h3','#rwGuide label'],errs)
   metric_row(p,'/reliabilityworks/',width,theme,'local','open helper guide',wall);samples.append(['/reliabilityworks/',width,theme,'help guide search',overflow,len(errs),'guide search and headings'])
   c.close()
   c,p,errs=page_go(b,'/lean-games/doe-lab/',width,theme);p.locator('main').first.wait_for()
   # Find a real visible lesson control; the base app exposes lesson data-action buttons.
   candidates=p.locator('button[data-act="lesson"],button[data-action="lesson"],button[data-a="lesson"]').all()
   visible=[x for x in candidates if x.is_visible()]
   if not visible:
    visible=[x for x in p.get_by_role('button',name='Lesson',exact=False).all() if x.is_visible()]
   if visible:
    wall=action(p,lambda:visible[0].click(),lambda:p.locator('dialog[open]').first.wait_for())
    dlg=p.locator('dialog[open]').first;assert dlg.get_attribute('aria-labelledby')
    overflow=inspect(p,'/lean-games/doe-lab/',width,theme,'lesson dialog',['#dialogTitle','dialog[open] p'],errs)
    metric_row(p,'/lean-games/doe-lab/',width,theme,'local','open lesson dialog',wall);samples.append(['/lean-games/doe-lab/',width,theme,'lesson dialog',overflow,len(errs),'native labelled dialog'])
   else:
    overflow=inspect(p,'/lean-games/doe-lab/',width,theme,'initial app',['#station h2'],errs);samples.append(['/lean-games/doe-lab/',width,theme,'initial view only',overflow,len(errs),'lesson control not available in initial scenario'])
   c.close()
   print('opened interactions',theme,width,'complete',flush=True)
 # Cold, reproducible constrained-network/CPU lab samples. These are lab values,
 # not real-user field INP or production network timings.
 if not opt.quick or opt.constrained_only:
  for route,ready in [('/','h1'),('/simulators/','#sim-discovery'),('/search/?q=OEE','#hx-list a'),('/lean-games/statistical-engineering-lab/','h1'),('/reliabilityworks/','#strip button')]:
   for theme in ('light','dark'):
    c,p,errs=page_go(b,route,390,theme,throttle=True)
    p.locator(ready).first.wait_for(timeout=45000);p.wait_for_timeout(1200)
    metric_row(p,route,390,theme,'cold synthetic 150ms latency / 1.6 Mbps / 4x CPU')
    print('constrained',route,theme,p.evaluate(METRIC),flush=True);c.close()
 b.close()
rows('viewport-matrix',['route','width','theme','state','horizontal_overflow_px','uncaught_errors','h1_count'],matrix)
rows('opened-interactions',['route','width','theme','action','horizontal_overflow_px','uncaught_errors','evidence'],samples)
rows('contrast-samples',['route','width','theme','state','selector','result','ratio','threshold','foreground','background'],contrasts)
rows('label-screen',['route','width','theme','state','visible_controls','suspected_unnamed_sample_count','suspected_unnamed_sample','canvas_without_nearby_name','pageerrors'],labels)
rows('performance',['route','width','theme','mode','interaction','action_to_result_ms_approx','lcp_ms_observed','cls_observed','event_entries','max_event_duration_ms','resource_requests','transfer_bytes','initial_sim_screenshot_requests','initial_sim_engine_script_requests'],perf)
print('Completed',len(matrix),'viewport checks,',len(samples),'opened samples,',len(contrasts),'contrast samples and',len(perf),'performance samples.')
