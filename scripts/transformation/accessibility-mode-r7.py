"""Keyboard theme switch: label/state persistence and reduced motion."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,http.server,threading,functools,json
root=Path(__file__).resolve().parents[2]/'praisekoobee-github-pages'
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)));threading.Thread(target=s.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(s.server_address[1]);records=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM',str(root.parents[1]/'browser-bin/chromium')),args=['--no-sandbox'])
 for w in [390,1440]:
  for start in ['dark','light']:
   c=b.new_context(viewport={'width':w,'height':844},reduced_motion='reduce')
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   p=c.new_page();p.goto(base+'/?theme='+start,wait_until='domcontentloaded')
   t=p.locator('.nav .themetoggle').first;t.wait_for(state='visible');assert t.get_attribute('aria-pressed')==str(start=='light').lower()
   assert ('Switch to dark' if start=='light' else 'Switch to light') in t.get_attribute('aria-label')
   t.focus();p.keyboard.press('Enter');end='dark' if start=='light' else 'light'
   assert p.evaluate('localStorage.getItem("pk-theme")')==end
   assert t.get_attribute('aria-pressed')==str(end=='light').lower()
   assert ('Switch to dark' if end=='light' else 'Switch to light') in t.get_attribute('aria-label')
   p.goto(base+'/advisory/',wait_until='domcontentloaded')
   assert p.evaluate('document.documentElement.getAttribute("data-theme")==="light"')==(end=='light')
   assert p.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
   records.append({'width':w,'start':start,'end':end,'keyboard_label_and_persistence':True});c.close()
 b.close()
s.shutdown();Path('/tmp/accessibility-mode-r7.json').write_text(json.dumps(records,indent=2));print('PASS',len(records),'mode-switch keyboard/persistence cases')
