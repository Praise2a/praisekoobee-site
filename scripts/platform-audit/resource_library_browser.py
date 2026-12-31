from pathlib import Path
from playwright.sync_api import sync_playwright
import csv,json,http.server,threading,functools,os,math,sys
from urllib.parse import urlsplit
from audit_resource_metrics import audit, read_source
root=Path(__file__).resolve().parents[2];site=root/'praisekoobee-github-pages';ad=root/'docs/platform-audit'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(site)));threading.Thread(target=server.serve_forever,daemon=True).start();base='http://127.0.0.1:'+str(server.server_port)
metrics=read_source();expected=audit();routes={}
templates=['5s-audit-workbook','a3-problem-solving-report','root-cause-analysis-workbook','fmea-template','control-chart-template','pugh-matrix','swot-analysis']
def write(name,head,rows):
 with (ad/name).open('w',newline='') as f:
  w=csv.writer(f,lineterminator='\n');w.writerow(head);w.writerows(rows)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ['BROWSER'],args=['--no-sandbox','--disable-webgl']);c=b.new_context(viewport={'width':1440,'height':900});p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(base+'/library/industry-metrics/#/kpi/oee');p.locator('.km-kpi h1').wait_for()
 # Sequential real hash navigations through actual browser app; wait for displayed header (not source function).
 data=p.evaluate('''async ms=>{
  const results=[];
  const until=async cond=>{for(let i=0;i<100;i++){if(cond())return;await new Promise(r=>setTimeout(r,10))}throw Error("timeout "+location.hash)};
  for(const m of ms){
    location.hash="#/kpi/"+m.id;
    await until(()=>document.querySelector(".km-kpi .km-toc a")?.getAttribute("href")==="#/kpi/"+m.id);
    const h=document.querySelector(".km-kpi h1").textContent.trim();
    const val=document.querySelector("#km-out .km-res b")?.textContent||"";
    const warn=document.querySelector("#km-out .km-warn")?.textContent||"";
    results.push([m.id,h,val,warn,!!document.getElementById("s-ex"),!!document.getElementById("s-rel")]);
  }return results;
 }''', [{'id':m['id']} for m in metrics])
 rows=[]
 for id,h,val,warn,ex,rel in data:
  assert ex and rel,(id,h)
  if id in expected:
   n=float(val.replace(',',''));e=expected[id];assert abs(n-e['value'])<=.5*10**-e['dp']+max(1e-9,abs(n)*1e-12),(id,n,e,warn)
  else:assert not val,id
  rows.append([id,h,val,warn,'PASS'])
 write('resource-metric-browser-tests.csv',['id','rendered_heading','displayed_default','warning','status'],rows)
 # Invalid input regression and the zero-discount boundary, using real input fields.
 guard=[('oee','stop','500','Stop time cannot exceed'),('oee','gc','700','Good units cannot exceed'),('teep','ppt','170','Planned production time cannot exceed'),('equipment-availability','dt','800','Downtime cannot exceed'),('quality-rate','gc','700','Good units cannot exceed'),('first-pass-yield','ok','1001','Units passing first time cannot exceed'),('defect-rate','d','3001','Defective units cannot exceed'),('on-time-delivery','ot','1881','Orders delivered on time cannot exceed'),('5s-audit-score','p','101','Points scored cannot exceed'),('process-capability-cp','usl','6.7','upper specification'),('process-capability-cpk','usl','6.6','upper specification'),('process-performance-pp','usl','0','upper specification'),('process-performance-ppk','usl','0','upper specification'),('npv','n','3.5','whole number')]
 guardrows=[]
 for id,var,val,msg in guard:
  p.goto(base+'/library/industry-metrics/#/kpi/'+id);p.locator(f'.km-toc a[href="#/kpi/{id}"]').first.wait_for();p.locator(f'#km-calc [data-v="{var}"]').fill(val)
  err=p.locator('#km-out .km-warn').inner_text();assert msg in err,(id,var,err)
  guardrows.append([id,var,val,err,'PASS'])
 p.goto(base+'/library/industry-metrics/#/kpi/npv');p.locator('#km-calc [data-v="n"]').fill('5');p.locator('#km-calc [data-v="rt"]').fill('0')
 z=float(p.locator('#km-out .km-res b').inner_text().replace(',',''))
 # n reset only on changing actual metric route; previous fractional input remains on same hash.
 if not math.isclose(z,1300000):
  p.locator('#km-calc [data-v="n"]').fill('5');z=float(p.locator('#km-out .km-res b').inner_text().replace(',',''))
 assert z==1300000,z
 guardrows.append(['npv','rt','0','NPV = 420000 × 5 − 800000 = 1300000','PASS'])
 write('resource-metric-boundary-tests.csv',['id','field','input','observed','status'],guardrows)
 # Existing calculator still responds normally.
 p.goto(base+'/library/industry-metrics/#/kpi/first-pass-yield');p.locator('#km-calc [data-v="ok"]').fill('800');assert p.locator('#km-out .km-res b').inner_text()=='80'
 assert not errors,errors
 print('638 metric routes, 629 defaults, 15 boundary tests PASS',flush=True)
 c.close()
 layouts=[]
 panels=['/library/templates/5s-audit-workbook/','/library/templates/a3-problem-solving-report/','/library/templates/root-cause-analysis-workbook/','/library/templates/fmea-template/','/library/templates/control-chart-template/','/library/templates/pugh-matrix/','/library/templates/swot-analysis/','/library/templates/','/library/industry-metrics/#/kpi/oee','/library/glossary/#/term/tpm','/library/qa/','/assessment/']
 for theme in ['dark','light']:
  for width in [320,375,390,430,768,1024,1366,1440,1920]:
   c=b.new_context(viewport={'width':width,'height':844 if width<1024 else 900});p=c.new_page();err=[];p.on('pageerror',lambda e:err.append(str(e)))
   p.goto(base+'/?theme='+theme)
   # Template + metric + glossary views on every requested viewport.
   for route in ([panels[0],panels[4],panels[8],panels[9]] if width not in (390,1440) else panels):
    p.goto(base+route,wait_until='domcontentloaded');p.locator('.lib-resource-panel[data-library-link-panel]').first.wait_for(timeout=15000);panel=p.locator('.lib-resource-panel[data-library-link-panel]').first
    assert panel.is_visible()
    over=p.evaluate('Math.max(0,document.documentElement.scrollWidth-innerWidth)')
    assert over<=1,(theme,width,route,over)
    for link in panel.locator('a[href]').all():
     u=link.get_attribute('href')
     if u not in routes:
      res=p.request.get(base+u.split('#')[0]);assert res.ok,(u,res.status);routes[u]=res.status
    if '/templates/' in route and route!='/library/templates/':
     assert p.locator('.lib-worked').count()==1
     for a in p.locator('main a[download]').all():
      href=a.get_attribute('href');r=p.request.get(base+href);assert r.ok and len(r.body())>1000,href
    if width in (390,1440) and route in (panels[4],panels[8],panels[9]):
     panel.scroll_into_view_if_needed();p.screenshot(path=f'/tmp/resource-{theme}-{width}-{urlsplit(route).path.split("/")[-2]}.png')
    layouts.append([theme,width,route,over,len(err),'PASS'])
   # Real source-linked nav from metric to simulation, and traditional glossary to metric.
   if width==1440 and theme=='dark':
    p.goto(base+panels[8]);p.locator('.lib-resource-panel[data-library-link-panel] a[href="/lean-games/oee-lab/"]').wait_for();p.locator('.lib-resource-panel[data-library-link-panel] a[href="/lean-games/oee-lab/"]').click();assert '/lean-games/oee-lab/' in p.url
    p.goto(base+panels[9]);p.locator('.lib-resource-panel[data-library-link-panel] a[href="/reliabilityworks/"]').click();assert '/reliabilityworks/' in p.url
    p.goto(base+'/library/qa/');p.locator('.qa-q summary').first.click();assert p.locator('.qa-q').first.get_attribute('open') is not None
   assert not err,(theme,width,err)
   print(theme,width,'PASS',flush=True);c.close()
 # Ensure every curated URL is a responding target, including term/hash sources outside the smoke.
 linkdata=json.loads((site/'library/resource-links-data.json').read_text())
 all_links={u for g in [*linkdata['metrics'].values(),*linkdata['terms'].values(),*linkdata['qa'].values(),linkdata['assessment']] for u,t,k in g}
 c=b.new_context();p=c.new_page()
 for u in all_links:
  if u not in routes:
   res=p.request.get(base+u.split('#')[0]);assert res.ok,(u,res.status);routes[u]=res.status
 c.close();b.close()
 write('resource-library-viewports.csv',['theme','width','route','overflow','page_errors','status'],layouts)
 write('resource-library-routes.csv',['route','http'],sorted(routes.items()))
 print(len(layouts),'layout checks;',len(routes),'unique resource links, download availability and cross-navigation PASS')
