#!/usr/bin/env python3
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,subprocess,os,csv,json
ROOT=Path(__file__).resolve().parents[2];SITE=ROOT/'praisekoobee-github-pages'
APP=[('oee-ooe-and-teep','ls/ls.css','#sm1cmp','Run A against run B, same seed.'),('line-balancing','lb/lb.css','#simfree-bal','Ranked Positional Weight produced 5 stations.')]
WIDTHS=[320,375,390,430,768,1024,1366,1440,1920]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*x):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(SITE)));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}'
rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('BROWSER',str(ROOT.parent/'browser-bin/chromium')),args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 for slug,style,control,expected in APP:
  path=SITE/'lean-sensei'/slug/style
  original=subprocess.check_output(['git','show','HEAD:'+str(path.relative_to(ROOT))],cwd=ROOT).decode()
  now=path.read_text();assert now.startswith(original)
  patch=now[len(original):]
  for theme in ('light','dark'):
   c=b.new_context(viewport={'width':1440,'height':900},reduced_motion='reduce')
   c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
   c.route('**/lean-sensei/'+slug+'/'+style+'*',lambda r:r.fulfill(content_type='text/css',body=original))
   p=c.new_page();p.goto(base+'/lean-sensei/'+slug+'/?theme='+theme+'#/sim');p.locator('.pk-course-guide-link').first.wait_for()
   p.locator(control).click()
   p.wait_for_function("(t)=>document.querySelector('#jd-main,#lb-main').innerText.includes(t)",arg=expected)
   def size(width):
    p.set_viewport_size({'width':width,'height':900})
    p.wait_for_timeout(100)
    return p.evaluate('({overflow:document.documentElement.scrollWidth-innerWidth,clipped:[...document.querySelectorAll("body *")].filter(e=>{let x=e.getBoundingClientRect();if(x.right<=innerWidth+2||x.left<0)return false;for(let n=e.parentElement;n&&n!==document.body;n=n.parentElement){if(["auto","scroll","hidden","clip"].includes(getComputedStyle(n).overflowX))return false}return true}).map(e=>e.tagName+":"+e.className+":"+e.id).slice(0,8)})')
   before={width:size(width) for width in WIDTHS}
   if patch:p.add_style_tag(content=patch)
   for width in WIDTHS:
    after=size(width)
    assert expected in p.locator('#jd-main,#lb-main').first.inner_text()
    rows.append([slug,theme,width,before[width]['overflow'],after['overflow'],'; '.join(before[width]['clipped']),'; '.join(after['clipped']),'PASS' if after['overflow']<=1 else 'FAIL'])
    print(slug,theme,width,before[width],after,flush=True)
   c.close()
 b.close()
out=ROOT/'docs/transformation-20261231/embedded-responsive-r5.csv'
with out.open('w',newline='') as f:
 writer=csv.writer(f,lineterminator='\n');writer.writerow(['course','theme','width','baseline overflow','revised overflow','baseline unclipped offenders','revised unclipped offenders','result']);writer.writerows(rows)
assert all(row[-1]=='PASS' for row in rows)
