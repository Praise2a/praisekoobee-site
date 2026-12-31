from playwright.sync_api import sync_playwright
from pathlib import Path
from pypdf import PdfReader
import io,http.server,threading,functools,json
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=s.serve_forever,daemon=True).start()
records=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=str(site.parent.parent/'browser-bin/chromium'),args=['--no-sandbox','--disable-webgl'])
 for name,locator in [('lean-games/plant-manager','#learning-brief'),('reliabilityworks','#rwGuideBrief')]:
  for theme in ('light','dark'):
   c=b.new_context();p=c.new_page()
   p.goto('http://127.0.0.1:'+str(s.server_port)+'/'+name+'/help.html?theme='+theme,wait_until='domcontentloaded');p.locator(locator).wait_for()
   p.emulate_media(media='print');raw=p.pdf(print_background=True,prefer_css_page_size=True)
   doc=PdfReader(io.BytesIO(raw));content=' '.join(page.extract_text() for page in doc.pages)
   assert 'Learning objectives' in content and 'Business problem' in content and 'Exports' in content
   records.append({'app':name,'theme':theme,'pages':len(doc.pages),'bytes':len(raw),'status':'PASS'});print(records[-1],flush=True)
   c.close()
(root/'docs/transformation-20261231/management-print-r5.json').write_text(json.dumps(records,indent=2))
