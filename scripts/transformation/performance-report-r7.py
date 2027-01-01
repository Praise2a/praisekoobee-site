#!/usr/bin/env python3
"""Summarize official raw Lighthouse JSON (raw reports kept outside public site)."""
from pathlib import Path
import csv,json,sys,urllib.parse
ROOT=Path(__file__).resolve().parents[2];SOURCE=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/tmp/pk-r7-lighthouse');OUT=ROOT/'docs/transformation-20261231'
rows=[];details=[]
for stage in ['baseline','revised','pre-hub-layout','final','repeat','rw-options']:
 for file in sorted(SOURCE.glob(stage+'-*-*.json')):
  d=json.loads(file.read_text());a=d['audits'];c=d['categories'];name,device=file.stem[len(stage)+1:].rsplit('-',1)
  def val(k):return a.get(k,{}).get('numericValue')
  reqs=a.get('network-requests',{}).get('details',{}).get('items',[])
  three=[x for x in reqs if '/vendor/three/' in x.get('url','')]
  external=[x for x in reqs if 'fonts.googleapis.com' in x.get('url','') or 'fonts.gstatic.com' in x.get('url','')]
  localfonts=[x for x in reqs if '/fonts/editorial/' in x.get('url','')]
  imgs=[x for x in reqs if '/img/simulators/' in x.get('url','')]
  portrait=[x for x in reqs if '/img/praise-koobee-portrait-' in x.get('url','')]
  row=[stage,name,device,round(c['performance']['score']*100),round(c['accessibility']['score']*100),round(c['seo']['score']*100),val('largest-contentful-paint'),val('cumulative-layout-shift'),val('first-contentful-paint'),val('total-blocking-time'),val('speed-index'),val('total-byte-weight'),len(three),sum(x.get('transferSize',0) for x in three),len(external),sum(x.get('transferSize',0) for x in localfonts),len(imgs),sum(x.get('transferSize',0) for x in imgs),sum(x.get('transferSize',0) for x in portrait)]
  rows.append(row)
  details.append({'stage':stage,'page':name,'device':device,'lighthouse':d['lighthouseVersion'],'fetchTime':d.get('fetchTime'),'configSettings':{k:d.get('configSettings',{}).get(k) for k in ['formFactor','throttlingMethod','throttling','screenEmulation','onlyCategories']},'environment':d.get('environment',{}),'scores':{k:v['score'] for k,v in c.items()},'externalFontRequests':[{'url':x['url'],'statusCode':x.get('statusCode'),'transferSize':x.get('transferSize')} for x in external],'accessibilityAuditsBelowPassing':[{'key':k,'score':v['score'],'title':v.get('title'),'displayValue':v.get('displayValue')} for k,v in a.items() if any(z.get('id')==k for z in c['accessibility']['auditRefs']) and isinstance(v.get('score'),(int,float)) and v['score']<1],'seoAuditsBelowPassing':[{'key':k,'score':v['score'],'title':v.get('title')} for k,v in a.items() if any(z.get('id')==k for z in c['seo']['auditRefs']) and isinstance(v.get('score'),(int,float)) and v['score']<1],'blocking':a.get('render-blocking-insight',{}).get('details',{}).get('items',[]),'mainThread':a.get('mainthread-work-breakdown',{}).get('details',{}).get('items',[]),'cls':a.get('cls-culprits-insight',{}).get('details',{}).get('items',[])})
with (OUT/'performance-lighthouse-r7.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['stage','page','device','performance','accessibility','SEO','LCP_ms','CLS','FCP_ms','TBT_ms','speed_index_ms','total_bytes','three_requests','three_transfer_bytes','external_font_requests','local_editorial_font_bytes','simulator_image_requests','simulator_image_bytes','portrait_transfer_bytes']);w.writerows(rows)
(OUT/'performance-lighthouse-diagnostics-r7.json').write_text(json.dumps(details,indent=2)+'\n')
print('Saved',len(rows),'official Lighthouse audits.')
