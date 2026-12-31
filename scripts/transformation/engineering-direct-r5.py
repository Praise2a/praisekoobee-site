#!/usr/bin/env python3
import asyncio,csv,functools,http.server,threading,os,json
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)))
threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}'
labs=[e for e in json.loads((site/'simulators/catalog.json').read_text())['entries'] if e['type']=='Engineering Lab']
rows=[]
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(executable_path=os.environ.get('BROWSER',str(root.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
  for theme in ['light','dark']:
   for width in [390,1440]:
    c=await b.new_context(viewport={'width':width,'height':844});p=await c.new_page()
    await p.goto(base+'/learning-hub/engineering-lab/?theme='+theme,wait_until='domcontentloaded')
    for e in labs:
     link=p.locator(f'[data-eng-id="{e["id"]}"] .eng-brief-link')
     await link.focus();await p.keyboard.press('Enter');await p.wait_for_url('**#study-brief')
     await p.locator('#study-brief details[open]').wait_for()
     assert await p.locator('.pk-lab-study-facts dt:visible').count()==13
     assert await p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
     rows.append((e['id'],theme,width,'PASS'))
     await p.go_back(wait_until='domcontentloaded')
    await c.close()
  await b.close()
 with (root/'docs/transformation-20261231/engineering-direct-r5.csv').open('w',newline='') as f:
  wr=csv.writer(f,lineterminator='\n');wr.writerow(['lab','theme','width','result']);wr.writerows(rows)
 print('Direct links',len(rows),'PASS',flush=True)
asyncio.run(main())
