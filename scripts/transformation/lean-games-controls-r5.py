"""Representative native decisions/results in all ten games (fresh local profile)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,http.server,threading,functools,json
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_address[1])
chrome=os.environ.get('CHROMIUM',str(root.parents[1]/'browser-bin/chromium'));records=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 names=['lean-factory-floor','one-piece-flow','smed-changeover','jidoka-andon','value-stream-map','5s-workplace','run-the-funnel','heijunka-production-leveling','poka-yoke','takt-time-challenge']
 for n in names:
  ctx=b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce',accept_downloads=True)
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
  p=ctx.new_page();p.set_default_timeout(20000);errors=[];p.on('pageerror',lambda x:errors.append(str(x)))
  p.goto(base+'/lean-games/'+n+'/?theme=dark',wait_until='domcontentloaded')
  q=p.locator
  def btn(name):return p.get_by_role('button',name=name,exact=True)
  def compare(v):return v
  if n=='lean-factory-floor':
   p.wait_for_selector('#lf-sw-balance')
   q('#lf-skip').click();assert q('#lf-done').is_visible()
   baseline=q('#lf-t-shipped').inner_text();assert baseline=='340'
   for k in ['balance','pull','pou','jidoka']:q('#lf-sw-'+k).click()
   q('#lf-skip').click();assert q('#lf-done').is_visible()
   actual=q('#lf-t-shipped').inner_text();assert int(actual)>int(baseline)
   check=f'Baseline {baseline}, all four controls {actual} shipped; finish-shift result displayed'
  elif n=='one-piece-flow':
   p.wait_for_function('!!window.OFTEST')
   q('#of-run').click();q('#of-nopredict').click();q('#of-skip').click()
   assert '4:46' in q('#of-done').inner_text()
   q('#of-reset').click();q('#of-scen button').nth(2).click();q('#of-skip').click()
   assert '90 s' in q('#of-done').inner_text()
   check='Prediction bypass, baseline result 4:46, reset, alternative scenario 90 s'
  elif n=='smed-changeover':
   p.wait_for_function('!!window.SDTEST');q('#sd-skip').click();q('#sd-next1').click()
   q('#sd-check').click();assert '16 left' in q('#sd-sortmsg').inner_text()
   for i in range(1,17):q(f'#sd-sr{i} button[data-k="{ "ext" if 3<=i<=7 else "int" }"]').click()
   q('#sd-check').click();assert '16 of 16' in q('#sd-sortmsg').inner_text()
   q('#sd-next2').click();q('#sd-i-c3').check();q('#sd-i-c4').check()
   q('#sd-next3').click();q('#sd-skip4').click();assert q('#sd-done').is_visible()
   check='Baseline, 16/16 correct sort, dependency plan, improved result displayed'
  elif n=='jidoka-andon':
   p.wait_for_function('!!window.JGSIMAPI')
   if btn('Pause').is_visible():btn('Pause').click()
   btn('Without Jidoka').click();q('input[aria-label="Plant time"]').fill('480')
   assert 'Final:' in q('.jg-read').inner_text()
   btn('Restart').click();q('#jg-tab-ch').click();q('#jg-card input[type=checkbox]').check();btn('Start the shift').click()
   assert q('#jg-card').inner_text()
   check='Without-Jidoka final comparison at 480 minutes; challenge started after restart'
  elif n=='value-stream-map':
   p.wait_for_function('!!window.VMUI')
   q('#vm-go').click();assert 'walk' in q('#vm-body').inner_text().lower()
   # Native testing hook places the accepted current map; exercise the actual
   # reference design, validation, run, review and download buttons.
   p.evaluate('VMUI.fillAllDraw();VMUI.startDesign()')
   q('#vm-ref').click();q('#vm-next').click();q('#vm-run').click()
   assert p.evaluate('VMUI.U.runs.cur.daily.length===40 && VMUI.U.runs.fut.daily.length===40')
   q('#vm-fin').click();assert q('#vm-body').inner_text()
   q('#vm-t-fut').click()
   with p.expect_download() as d:q('#vm-png-btn').click()
   assert d.value.suggested_filename.endswith('.png')
   assert Path(d.value.path()).read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
   p.evaluate('()=>{window.__print=0;window.print=()=>window.__print++}')
   q('#vm-print').click();assert p.evaluate('window.__print')==1
   check='Start walk; accepted-map setup via native test hook; reference design/check, 40-day runs, review, valid PNG and print action'
  elif n=='5s-workplace':
   p.wait_for_function('!!window.FS && !!FS.UI')
   q('[data-lvl="1"]').click();q('#fs-next-item').click()
   best=p.evaluate('FS.Engine.def(FS.UI.sel).best')
   q(f'[data-act="{best}"]').click()
   assert 'Correct.' in q('#fs-fb').inner_text()
   assert p.evaluate('!!localStorage.getItem("pk-5s-v1")')
   p.reload(wait_until='domcontentloaded');q('#fs-resume').click()
   assert p.evaluate('FS.UI.st.stage')==1
   check='Beginner, inspect, correct item decision feedback, save and resume (representative stage 1)'
  elif n=='run-the-funnel':
   p.wait_for_function('!!window.RFUI')
   btn('Start the year').click();q('.rf-lb').filter(has_text='3').first.click()
   assert p.evaluate('RFUI.S.g.limit')==3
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
     if a.count():a.click()
     else:btn('Sign off and move on').click()
    else:q('#rf-card').get_by_role('button',name='Run month',exact=False).click()
   assert p.evaluate('RFUI.S.g.hist.length')==12
   assert 'Your year:' in q('#rf-card').inner_text()
   check=f'G3 limit 3, {count} decisions across all 12 months, year-end result'
  elif n=='heijunka-production-leveling':
   p.wait_for_function('!!window.HJ_TEST')
   for _ in range(25):
    run=q('#hj-left [data-act=run]')
    if run.is_visible():run.click();break
    q('#hj-left [data-act=next]').click()
   p.wait_for_function('!!HJ_TEST.S.res')
   q('#hj-rst').click();q('#hj-step').click();p.wait_for_function('HJ_TEST.S.t>0')
   q('#hj-stepb').click();p.wait_for_function('HJ_TEST.S.t===0')
   check='Round 1 walkthrough, week result, time reset and forward/back replay'
  elif n=='poka-yoke':
   p.wait_for_function('document.documentElement.dataset.pcx==="ready"')
   def click(a,arg=None):q('#pcx-panel [data-act="'+a+'"]'+('[data-arg="'+arg+'"]' if arg is not None else '')).click()
   def run(a,arg=None):click(a,arg);q('#pcx-skip').wait_for(state='visible');q('#pcx-skip').click();p.wait_for_function('!PCXGame.state().running')
   q('.pcx-dots [data-st="c2"]').click();run('watch');click('pick','counter');click('inst')
   click('manual','bad');assert '3 / 4 completed' in q('#pcx-out').inner_text()
   click('manual','good');assert '4 / 4 completed' in q('#pcx-out').inner_text()
   run('test');assert p.evaluate('PCXGame.state().pts.c2')>0
   check='Fixed-value fastener counter: intentional 3/4 error and 4/4 good test, native scored result'
  else:
   p.wait_for_function('!!window.TTGame')
   btn('2 minutes').click();assert q('#hk-say-h').inner_text()=='Too fast'
   btn('3 minutes').click();assert q('#hk-say-h').inner_text()=='Right: 3 minutes'
   btn('Next level: catch every hook').click();btn('Run the shift').click()
   # Existing test-only completion hook; actual choice and run controls used.
   p.evaluate('TTGame.finishNow()');assert 'Missed 30 of 30' in q('#hk-say-h').inner_text()
   btn('Try again').click();q('[data-pass="1:1"]').click();q('[data-pass="2:1"]').click()
   btn('Run the shift').click();p.evaluate('TTGame.finishNow()')
   assert 'All 30 orders caught' in q('#hk-say-h').inner_text()
   check='Frozen Takt Level 1 feedback and Level 2 failed/successful balance using native completion test hook'
  assert not errors,(n,errors)
  records.append({'game':n,'state_test':check,'js_errors':0});print(n,check,flush=True)
  ctx.close()
 b.close()
server.shutdown();Path('/tmp/lean-games-controls-r5.json').write_text(json.dumps(records,indent=2))
