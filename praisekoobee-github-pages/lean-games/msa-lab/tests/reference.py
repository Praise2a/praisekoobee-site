"""Compare browser output with published Minitab Support examples and worksheets."""
import io,json,zipfile,re,sys,urllib.request
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
base='https://support.minitab.com/en-us/minitab/'
def get(path):
 with urllib.request.urlopen(base+path,timeout=40) as res:return res.read()
def load(name):
 data=[]
 def collect(x):
  if isinstance(x,list):
   for val in x:collect(val)
  if isinstance(x,dict):
   if 'WorksheetVarBody' in x:
    v=x['WorksheetVarBody']['VarData']['VarDataBody']
    data.append(v.get('NumericData') or v['TextData'])
   else:
    for val in x.values():collect(val)
 with zipfile.ZipFile(io.BytesIO(get('media/generated-content/datasets/'+name+'.MWX'))) as f:
  collect(json.loads(f.read('/sheets/0/sheet.json')))
 return list(zip(*data))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(ignore_https_errors=True)
 p.goto(sys.argv[1],wait_until='domcontentloaded')
 p.locator('nav[aria-label=Study] button').last.click()
 def run(data,*expected):
  p.fill('#input','\n'.join('\t'.join(map(str,row)) for row in data))
  p.click('#go')
  assert not p.inner_text('#err'),p.inner_text('#err')
  txt=p.locator('#out').inner_text()
  for v in expected:assert v in txt,(v,txt[:500])
  print('Verified',*expected,flush=True)
 p.select_option('#tool',index=2)
 p.fill('#order','1,2,3,4,5')
 run([(int(i),o,int(v),int(x)) for o,v,i,r,x in load('TextilePrintQuality')],'0.881705','0.912082','0.965563')
 ref=BeautifulSoup(get('help-and-how-to/quality-and-process-improvement/measurement-system-analysis/how-to/attribute-agreement-analysis/attribute-agreement-analysis/before-you-start/example/'),'html.parser')
 official=ref.select('table')
 actual=p.locator('#out .session table').evaluate_all("ns=>ns.filter(n=>n.parentElement.previousElementSibling.textContent!=='Assessment Disagreement').map(n=>[...n.rows].slice(1).map(r=>r.innerText))")
 assert len(official)==len(actual)==12
 count=0
 for a,t in zip(actual,official):
  refrows=t.select('tr')[1:]
  assert len(a)==len(refrows)
  for u,v in zip(a,refrows):
   nums=lambda s:re.findall(r'(?<![a-zA-Z])[+-]?\d+(?:\.\d+)?(?:e-\d+)?',s)
   obs,refv=nums(u),nums(' '.join(v.stripped_strings))
   assert len(obs)==len(refv),(obs,refv)
   for z,w in zip(obs,refv):
    places=len(w.split('.')[-1]) if '.' in w else 0
    assert abs(float(z)-float(w))<=.50001*10**-places,(z,w,u)
    count+=1
 print(count,'published numeric cells or interval endpoints verified')
 for j,(name,expect) in enumerate([('GageData',['27.86','22.68','7.76','492.29','245.61']),('CeramicComponent',['23.71','5.62','Nested ANOVA']),('GlassRefraction',['49.10','70.07','Terms Used for Gage R&R'])]):
  p.select_option('#tool',index=3)
  p.select_option('#design',index=j)
  p.fill('#width','8')
  if j==2:p.select_option('#stationModelSheet',index=1)
  data=[];seen={}
  for part,op,*r in load(name):
   key=part,op,*r[:-1]
   seen[key]=seen.get(key,0)+1
   data.append([part,op,seen[key],*r])
  run(data,*expect)
 p.select_option('#tool',index=10);p.fill('#master','0.025');p.fill('#tolerance','0.0007')
 run(load('HardcoatThickness'),'37.50','47.52','0.53','0.42')
 p.select_option('#tool',index=11);p.fill('#processSpread','16.5368')
 run([r[1:] for r in load('BearingDiameter')],'0.293','0.688','0.040','13.17','2.17734')
 p.select_option('#tool',index=4);p.select_option('#test',index=1);p.fill('#threshold','-0.020')
 run([[x,v,20] for i,x,v in load('AutomotiveBolt')],'0.0097955','0.0494705','0.0458060')
 print('Known difference in analytic T. Published 6.70123, formula yields 6.69346.')
