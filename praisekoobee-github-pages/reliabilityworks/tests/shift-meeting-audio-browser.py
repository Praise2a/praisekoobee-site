import os,sys,functools,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
if len(sys.argv)>1:base=sys.argv[1]
else:
 class Quiet(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*args):pass
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(Path(__file__).resolve().parents[2])))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 base='http://127.0.0.1:'+str(server.server_port)+'/reliabilityworks/'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('BROWSER','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl','--autoplay-policy=no-user-gesture-required'])
 errors=[]
 for width,height,theme in [(1440,900,'light'),(390,844,'dark')]:
  p=b.new_page(viewport={'width':width,'height':height});p.set_default_timeout(30000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""window.meetingAudioLog={starts:0,decoded:0,suspended:0,resumed:0,closed:0,voices:[]};const L=window.meetingAudioLog;const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){L.starts++;L.voices.push({offset:args[1],length:args[2],duration:this.buffer?.duration});return start.apply(this,args)};const dec=AudioContext.prototype.decodeAudioData;AudioContext.prototype.decodeAudioData=function(...args){L.decoded++;return dec.apply(this,args)};for(const [fn,key] of [['suspend','suspended'],['resume','resumed'],['close','closed']]){const f=AudioContext.prototype[fn];AudioContext.prototype[fn]=function(...args){L[key]++;return f.apply(this,args)}}""")
  p.goto(base);p.wait_for_selector('nav button');p.wait_for_timeout(900)
  if p.locator('html').get_attribute('data-rw-theme')!=theme:p.click('#rwThemeToggle')
  def go(tab):p.locator('nav button[data-v="'+tab+'"]').click()
  go('Shift meeting');assert p.get_by_text('In charge: Jordan · Maintenance supervisor',exact=True).count();assert p.locator('[data-meeting-department]').count()==10
  p.click('#play');p.wait_for_timeout(1300);p.click('#rwMeetingStart')
  p.wait_for_function("document.querySelector('#rwMeetingProgress').textContent.includes('speaker turns')")
  assert p.locator('#play').inner_text()=='▶ Run';clock=p.locator('#clock').inner_text()
  p.wait_for_function('meetingAudioLog.starts>0 && meetingAudioLog.decoded===11')
  p.click('#rwMeetingPause');p.wait_for_function("document.querySelector('#rwMeetingPause').textContent==='Resume voices'")
  assert p.evaluate('meetingAudioLog.suspended')>=1
  p.click('#rwMeetingPause');p.wait_for_function("document.querySelector('#rwMeetingPause').textContent==='Pause voices'")
  seen=set()
  for i in range(51):
   p.click('#rwMeetingNext')
   p.wait_for_function("(n)=>document.querySelector('#rwMeetingProgress').textContent.startsWith(n+' /')",arg=i+2)
   if p.locator('#rwMeetingExact').is_visible():
    seen.add(p.locator('#rwMeetingSpeaker').inner_text());assert p.locator('[data-meeting-department].rw-meeting-active').count()==1
  assert len(seen)==10,seen;assert p.locator('#clock').inner_text()==clock
  assert p.get_by_text('0 / 10 departments reviewed',exact=False).count()
  assert p.evaluate("meetingAudioLog.voices.every(x=>x.offset+x.length<=x.duration+.08)")
  p.click('#rwMeetingNext');p.wait_for_function("document.querySelector('#rwMeetingSpeaker').textContent==='Meeting briefing complete'")
  assert p.evaluate('meetingAudioLog.closed')>=1
  p.locator('[data-meeting-department="Safety"] [data-meeting-audio="department"]').click()
  p.wait_for_function("document.querySelector('#rwMeetingProgress').textContent.startsWith('1 / 7')")
  p.wait_for_function("document.querySelector('#rwMeetingProgress').textContent.startsWith('2 / 7')",timeout=30000)
  p.click('#rwMeetingNext');assert p.locator('#rwMeetingSpeaker').inner_text()=='Safety representative'
  p.click('#rwMeetingStop');assert 'Playback stopped' in p.locator('#rwMeetingProgress').inner_text()
  p.click('#rwMeetingStart');p.wait_for_function("document.querySelector('#rwMeetingProgress').textContent.includes('speaker turns')")
  go('Production');assert p.locator('#rwMeetingAudio').count()==0
  go('Shift meeting');assert p.locator('#rwMeetingProgress').inner_text()=='Ready to listen.'
  p.locator('#entReviewNote0').fill('Check shift production');p.locator('[data-a="entAdvancedEscalateDept"]').first.click()
  assert p.get_by_text('1 / 10 departments reviewed',exact=False).count();assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+3')
  p.select_option('#span','8');p.uncheck('#interrupt');p.click('#advance');p.wait_for_function("document.querySelector('#clock').textContent.includes('H9')||document.querySelector('#clock').textContent.includes('H8')")
  assert 'Acting maintenance supervisor' in p.locator('.rw-meeting-chair').inner_text()
  print(theme,width,'52 speaker turns, ten report voices, audio decoding, pause/resume/stop, individual discussion and next shift passed',flush=True);p.close()
 assert not errors,errors
 b.close()
