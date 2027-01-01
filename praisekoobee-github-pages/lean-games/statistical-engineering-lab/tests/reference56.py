"""Use the published Minitab sample worksheets directly, with no local fixtures."""
import json,io,sys,zipfile,urllib.request
from playwright.sync_api import sync_playwright
root='https://support.minitab.com/en-us/minitab/media/generated-content/datasets/'
def worksheet(name):
 data=[]
 def extract(node):
  if isinstance(node,list):
   for child in node:extract(child)
  if isinstance(node,dict):
   if 'WorksheetVarBody' in node:
    data.append(node['WorksheetVarBody']['VarData']['VarDataBody']['NumericData'])
   else:
    for child in node.values():extract(child)
 with urllib.request.urlopen(root+name+'.MWX',timeout=30) as res:
  with zipfile.ZipFile(io.BytesIO(res.read())) as f:extract(json.loads(f.read('/sheets/0/sheet.json')))
 return data
cases=[
 (30,'UnansweredCalls',[.1516,.0957,.0397],4,[]),
 (31,'DefectiveLightBulbs',[14.75,6.92,0],2,[16]),
 (32,'WallpaperDefects',[54.85,36.68,18.51],2,[12,13]),
 (33,'TranscriptionErrors',[.5308,.2380,0],4,[6,18]),
 (47,'DefectiveRecords',[.01854,.00930,.00005],5,[]),
 (48,'MedicationErrors',[.02549,.00679,0],5,[23])]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(ignore_https_errors=True)
 p.goto(sys.argv[1])
 p.wait_for_selector('.tracks:not([inert]) ~ #analysisArea[aria-busy="false"]:not([inert]) #steps button:not([disabled])')
 for k,name,limits,places,signals in cases:
  cols=worksheet(name)
  y,x=cols if k>=47 else cols[::-1]
  if k in (31,32):x=[500 if k==31 else 1]*len(y)
  rows=[[str(int(v)),str(int(n))] for v,n in zip(y,x)]
  vals,flags,labels=p.evaluate("""async ([k,r])=>{
   const m=await import('./attributes.js?v=checks56'),a=m.attributes(k,r,0,1,[1,2]),q=a.panel
   const svg=new DOMParser().parseFromString(m.attributePlot(a,'Test','blue'),'image/svg+xml')
   return [[q.hi.at(-1),q.center.at(-1),q.lo.at(-1)],q.flags,Array.from(svg.querySelectorAll('text')).map(t=>t.textContent).filter(v=>v.includes('=')).slice(-3)]
  }""",[k,rows])
  assert [round(v,places) for v in vals]==limits and flags==signals,(name,vals,flags)
  assert [float(t.split('=')[1]) for t in labels]==limits,(name,labels)
  print(name,labels,flags)
 for key,name,expected,flags in [('rareG','PostSurgicalInfections',[0,5.63,62.10],[29,30]),('rareT','NeedleSticks',[.01,3.37,23.99],[38])]:
  v=worksheet(name)[0]
  result=p.evaluate("""async ([k,v])=>{const m=await import('./graphics.js?v=checks56'),c=m.monitoring(k,v,0,()=>{},()=>{});return [c.panel.lo[0],c.panel.center[0],c.panel.hi[0],Object.keys(c.panel.hits).map(Number),c.subtitle]}""",[key,v])
  assert [round(z,2) for z in result[:3]]==expected and result[3]==flags,result
  print(name,result)
 rows=list(zip(*worksheet('AutomotiveBolt')))
 result=p.evaluate("""async rows=>{const m=await import('./gauges.js?v=checks56');return m.gaugeStudy('analytic',rows.map(r=>r.map(String)),[2,1,0],-.02,()=>{},()=>{}).chart}""",rows)
 for k,z in [('bias',.0097955),('span',.0494705),('adjusted',.0458060),('r2',.969376),('a',3.10279),('b',104.136)]:
  assert abs(result[k]-z)<=dict(b=.0005,a=.000005,r2=.0000005).get(k,.00000005),(k,result[k])
 print('AutomotiveBolt · known T difference',result['t'], 'published 6.70123')
 assert round(result['t'],5)==6.69346 and result['p']<.05
