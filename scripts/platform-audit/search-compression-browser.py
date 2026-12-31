#!/usr/bin/env python3
"""Check the exact compressed/canonical search payload and local browser fallbacks."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,gzip,hashlib,os,csv,json,time
ROOT=Path(__file__).resolve().parents[2]; SITE=ROOT/'praisekoobee-github-pages'; OUT=ROOT/'docs/platform-audit'
plain=(SITE/'search/search-index.json').read_bytes(); packed=(SITE/'search/search-index.json.gz').read_bytes()
assert packed==gzip.compress(plain,compresslevel=9,mtime=0)
assert gzip.decompress(packed)==plain
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(SITE)))
threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
rows=[]; measures=[]
OBS="""window.pkPerf={lcp:0,shifts:[]};new PerformanceObserver(l=>l.getEntries().forEach(e=>pkPerf.lcp=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>l.getEntries().filter(e=>!e.hadRecentInput).forEach(e=>pkPerf.shifts.push([e.startTime,e.value]))).observe({type:'layout-shift',buffered:true})"""
CLS="""()=>{let max=0,total=0,start=0,last=0;for(const[t,v]of pkPerf.shifts){if(!total||t-last>1000||t-start>5000){total=v;start=t}else total+=v;last=t;max=Math.max(max,total)}return max}"""
def write(name,header,data):
 with (OUT/name).open('w',newline='') as f:w=csv.writer(f);w.writerow(header);w.writerows(data)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl','--disable-dev-shm-usage'])
 expected=None
 for mode in ('packed','already-decoded','missing','corrupt','unsupported','hub'):
  c=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');p=c.new_page();p.set_default_timeout(15000);requests=[];errors=[]
  p.on('request',lambda r:requests.append(r.url) if 'search-index.json' in r.url else None);p.on('pageerror',lambda e:errors.append(str(e)))
  if mode=='unsupported':p.add_init_script("Object.defineProperty(window,'DecompressionStream',{value:undefined})")
  if mode=='already-decoded':p.route('**/search-index.json.gz?*',lambda r:r.fulfill(status=200,content_type='application/json',body=plain))
  if mode=='missing':p.route('**/search-index.json.gz?*',lambda r:r.fulfill(status=404,body='missing'))
  if mode=='corrupt':p.route('**/search-index.json.gz?*',lambda r:r.fulfill(status=200,body=b'\x1f\x8bnot a valid gzip'))
  assert p.goto(base+('/learning-hub/' if mode=='hub' else '/search/')).ok
  p.locator('#hx-q:enabled').wait_for();p.wait_for_timeout(200);assert not requests,(mode,requests)
  p.locator('#hx-q').fill('OEE');p.locator('#hx-list a').first.wait_for()
  results=p.locator('#hx-list a').evaluate_all('(es)=>es.map(a=>a.getAttribute("href"))')
  if mode=='packed':expected=results
  assert results==expected,(mode,results,expected)
  assert len(results)==24 and '/lean-games/oee-lab/' in results and not errors
  gz=sum('.json.gz?' in r for r in requests);raw=sum('.json?' in r for r in requests)
  assert gz==int(mode!='unsupported') and raw==int(mode in ('missing','corrupt','unsupported')),(mode,requests)
  rows.append([mode,len(results),gz,raw,True,'; '.join(errors)]);c.close()
 for theme in ('light','dark'):
  for mode in ('packed','raw'):
   c=b.new_context(viewport={'width':390,'height':844},reduced_motion='reduce');p=c.new_page();p.add_init_script(OBS)
   if mode=='raw':p.add_init_script("Object.defineProperty(window,'DecompressionStream',{value:undefined})")
   ses=c.new_cdp_session(p);ses.send('Network.enable');ses.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':200000,'uploadThroughput':93750,'connectionType':'cellular4g'});ses.send('Emulation.setCPUThrottlingRate',{'rate':4})
   start=time.perf_counter();assert p.goto(base+'/search/?q=OEE&theme='+theme,wait_until='domcontentloaded').ok
   p.locator('#hx-list a').first.wait_for(timeout=45000);ready=(time.perf_counter()-start)*1000;p.wait_for_timeout(1200)
   res=p.evaluate("""()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('search-index.json')).map(e=>({url:e.name,bytes:e.transferSize,decoded:e.decodedBodySize}))""")
   assert len(res)==1 and res[0]['url'].endswith('.json.gz?v=2' if mode=='packed' else '.json?v=2')
   result=p.locator('#hx-list a').evaluate_all('(es)=>es.map(a=>a.getAttribute("href"))');assert result==expected
   row=[theme,mode,round(ready,1),p.evaluate('pkPerf.lcp'),p.evaluate(CLS),res[0]['bytes'],res[0]['decoded']]
   measures.append(row);print(row,flush=True);c.close()
 b.close()
write('search-compression-fallbacks.csv',['mode','visible_results','gzip_requests','json_requests','exact_order_match','page_errors'],rows)
write('search-compression-cold.csv',['theme','mode','first_result_ms_approx','lcp_ms','cls','payload_transfer_bytes','payload_decoded_bytes'],measures)
print('PASS',len(rows),'lazy/fallback/Hub cases;',len(measures),'cold measurements; canonical sha256',hashlib.sha256(plain).hexdigest(),'bytes',len(plain),'gzip',len(packed),flush=True)
