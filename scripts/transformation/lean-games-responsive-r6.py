"""Audit native result, panel, modal and workspace layouts after R5."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,http.server,threading,functools,json
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class Server(http.server.ThreadingHTTPServer):
 def handle_error(self,*a):pass
server=Server(('127.0.0.1',0),functools.partial(H,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_address[1])
chrome=os.environ.get('CHROMIUM',str(root.parents[1]/'browser-bin/chromium'))
names={'lean-factory-floor':'lf','one-piece-flow':'of','smed-changeover':'sd','jidoka-andon':'jg','value-stream-map':'vm','5s-workplace':'fs','run-the-funnel':'rf','heijunka-production-leveling':'hj','poka-yoke':'pcx','takt-time-challenge':'hk'}
sizes=[(320,700),(390,844),(430,932),(768,1024),(844,390),(1024,768),(1440,900)]
report=[]
output=Path(os.environ.get('LEAN_RESPONSIVE_OUTPUT','/tmp/lean-games-responsive-r6.json'))
filter_games=set(os.environ.get('LEAN_RESPONSIVE_GAMES',','.join(names)).split(','))
themes=os.environ.get('LEAN_RESPONSIVE_THEMES','light,dark').split(',')
def collect(p,n,theme,w,h,state):
 data=p.evaluate('''()=>{const doc=document.documentElement;
 const visible=e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
 const path=e=>e.id?'#'+e.id:e.tagName.toLowerCase()+'.'+(typeof e.className==='string'?e.className.split(' ').slice(0,3).join('.'):e.getAttribute('class'));
 const clipped=[],wide=[],internal=[];
 for(const e of document.querySelectorAll('main button, main select, main input, main label, main summary, dialog button, dialog select, dialog label')){
  if(!visible(e)||e.closest('[hidden]'))continue;
  const rect=e.getBoundingClientRect();
  if(e.scrollWidth>e.clientWidth+4&&e.clientWidth>0&&e.textContent.trim()&&e.tagName==='BUTTON')clipped.push({element:path(e),text:e.textContent.trim().slice(0,90),delta:e.scrollWidth-e.clientWidth});
  if(rect.width>innerWidth+2&&!e.closest('.lf-scroll,.vm-mapscroll,.fs-tablewrap,.hj-table-wrap'))wide.push({element:path(e),text:e.textContent.trim().slice(0,70),width:Math.round(rect.width)});
 }
 for(const e of document.querySelectorAll('main div,main aside,main section,dialog div')){
  if(!visible(e)||e.closest('[hidden]')||e.clientWidth<=10)continue;
  if(e.scrollWidth>e.clientWidth+6){const s=getComputedStyle(e);if(['auto','scroll','hidden','clip'].includes(s.overflowX))internal.push({element:path(e),delta:e.scrollWidth-e.clientWidth,overflow:s.overflowX});}
 }
 return {doc:doc.scrollWidth,viewport:innerWidth,clipped:clipped.slice(0,20),wide:wide.slice(0,20),internal:internal.slice(0,30),fullscreen:!!document.fullscreenElement,dialogs:[...document.querySelectorAll('dialog[open]')].map(e=>({id:e.id,width:Math.round(e.getBoundingClientRect().width),height:Math.round(e.getBoundingClientRect().height),scroll:e.scrollHeight,elements:e.querySelectorAll('button').length}))};
 }''')
 report.append({'game':n,'theme':theme,'width':w,'height':h,'state':state,**data})
 if data['doc']>w+2 or data['clipped'] or data['wide']:print('DIAGNOSTIC',n,theme,w,h,state,data,flush=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for theme in themes:
  for n,key in names.items():
   if n not in filter_games:continue
   c=b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce',has_touch=True)
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=c.new_page();p.set_default_timeout(20000);err=[];p.on('pageerror',lambda e:err.append(str(e)))
   p.goto(base+'/lean-games/'+n+'/?theme='+theme,wait_until='domcontentloaded')
   q=p.locator
   def btn(t):return p.get_by_role('button',name=t,exact=True)
   # Reach real result/chart state where available. No score/storage changes
   # outside this disposable local browser context.
   if key=='lf':
    p.wait_for_selector('#lf-sw-balance');q('#lf-skip').click();q('#lf-combo-btn').click()
   elif key=='of':
    p.wait_for_function('!!window.OFTEST');q('#of-run').click();q('#of-nopredict').click();q('#of-skip').click();q('#of-tab-c').click()
   elif key=='sd':
    p.wait_for_function('!!window.SDTEST');q('#sd-skip').click();q('#sd-next1').click()
    for i in range(1,17):q(f'#sd-sr{i} button[data-k="{ "ext" if 3<=i<=7 else "int" }"]').click()
    q('#sd-check').click();q('#sd-next2').click();q('#sd-i-c3').check();q('#sd-next3').click();q('#sd-skip4').click();q('#sd-tab-c').click()
   elif key=='jg':
    p.wait_for_function('!!window.JGSIMAPI')
    if btn('Pause').is_visible():btn('Pause').click()
    btn('Without Jidoka').click();q('input[aria-label="Plant time"]').fill('480')
   elif key=='vm':
    p.wait_for_function('!!window.VMUI')
    q('#vm-go').click();p.evaluate('VMUI.fillAllDraw();VMUI.startDesign()')
    q('#vm-ref').click();q('#vm-next').click();q('#vm-run').click();q('#vm-fin').click()
    q('#vm-t-fut').click();q('#vm-v-map').click()
   elif key=='fs':
    p.wait_for_function('!!window.FS && !!FS.UI');q('[data-lvl="1"]').click()
    # Complete the actual Sort stage via the task-panel buttons.
    for _ in range(100):
     if q('#fs-finish').is_enabled():break
     q('#fs-next-item').click()
     best=p.evaluate('FS.Engine.def(FS.UI.sel).best')
     q(f'[data-act="{best}"]').click()
    q('#fs-finish').click()
    p.wait_for_selector('.fs-tbtn [data-z=max]',state='visible')
   elif key=='rf':
    p.wait_for_function('!!window.RFUI');btn('Start the year').click()
    count=0
    while p.evaluate('RFUI.S.g.phase')!='done':
     count+=1;assert count<250
     phase=p.evaluate('RFUI.S.g.phase')
     if phase=='ideas':
      nocase=p.evaluate('RF.of(RFUI.S.g,"g0")[0].nocase')
      btn('Ask for a business case. It comes back next month.' if nocase else 'Take it to G1').click()
     elif phase=='pull':btn('Pull into G3').first.click()
     elif phase=='close':
      a=btn('Send it back to G2 for proper planning')
      (a if a.count() else btn('Sign off and move on')).click()
     else:q('#rf-card').get_by_role('button',name='Run month',exact=False).click()
   elif key=='hj':
    p.wait_for_function('!!window.HJ_TEST')
    for _ in range(25):
     run=q('#hj-left [data-act=run]')
     if run.is_visible():run.click();break
     q('#hj-left [data-act=next]').click()
    p.wait_for_function('!!HJ_TEST.S.res');q('#hj-rst').click()
   elif key=='pcx':
    p.wait_for_function('document.documentElement.dataset.pcx==="ready"')
    q('.pcx-dots [data-st="c2"]').click()
    q('#pcx-panel [data-act=watch]').click();q('#pcx-skip').click()
    q('#pcx-panel [data-act=pick][data-arg=counter]').click();q('#pcx-panel [data-act=inst]').click()
    q('#pcx-panel [data-act=manual][data-arg=bad]').click()
   else:
    p.wait_for_function('!!window.TTGame');btn('3 minutes').click();btn('Next level: catch every hook').click();btn('Run the shift').click();p.evaluate('TTGame.finishNow()')
   for w,h in sizes:
    p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(80)
    collect(p,n,theme,w,h,'result')
    # Mobile control/results panels can be opened and closed independently.
    for side in ['left','right']:
     a=q('#'+key+'-open-'+side);panel=q('#'+key+'-'+side)
     if a.count() and a.is_visible() and panel.count():
      initial=panel.is_visible()
      a.tap()
      if not panel.is_visible():a.tap()
      assert panel.is_visible(),(n,w,h,side)
      collect(p,n,theme,w,h,side+' panel')
      a.tap()
      assert not panel.is_visible(),(n,w,h,side)
      if initial:a.tap()
    if key=='vm':
     q('#vm-v-map').click();collect(p,n,theme,w,h,'full map')
     q('#vm-v-plant').click();collect(p,n,theme,w,h,'return plant')
     q('#vm-v-split').click()
    elif key=='fs':
     z=q('.fs-tbtn [data-z=max]').first
     if z.is_visible():
      z.click();assert q('.fs-max').count()==1
      collect(p,n,theme,w,h,'expanded comparison')
      z.focus();p.keyboard.press('Escape');assert q('.fs-max').count()==0
    elif key=='hj':
     q('#hj-cmpb').click();assert q('#hj-cmp').is_visible()
     collect(p,n,theme,w,h,'comparison dialog')
     p.keyboard.press('Escape');assert not q('#hj-cmp').is_visible()
    elif key=='pcx':
     p.mouse.move(1,h-1);p.keyboard.press('Escape');q('#pcx-fullscreen').evaluate("e=>e.scrollIntoView({block:'center'})");q('#pcx-fullscreen').tap()
     p.wait_for_function('document.fullscreenElement || document.querySelector("#pcx-stage").classList.contains("pcx-expanded")')
     collect(p,n,theme,w,h,'full screen')
     q('#pcx-fullscreen').tap()
     p.wait_for_function('!document.fullscreenElement && !document.querySelector("#pcx-stage").classList.contains("pcx-expanded")')
    elif key=='hk':
     q('#hk-help').click();collect(p,n,theme,w,h,'help dialog');p.keyboard.press('Escape')
   assert not err,(n,theme,err)
   print('PASS interaction states',n,theme,flush=True)
   output.write_text(json.dumps(report,indent=2))
   c.close()
 b.close()
server.shutdown()
output.write_text(json.dumps(report,indent=2))
print('Observed',len(report),'expanded/control/result states')
