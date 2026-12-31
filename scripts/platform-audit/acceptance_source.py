"""Source preservation and optional live byte verification; no writes or fetches
to third-party services. Used by final acceptance runner."""
import csv,hashlib,json,os,re,subprocess,urllib.parse,urllib.request,urllib.error,concurrent.futures
from pathlib import Path
from lxml import html
DOMAIN='https://praisekoobee.com'
PREFIX='praisekoobee-github-pages/'
BASELINE='58e9d8a06b3e3310a1088f0efaf11c60b1c4dc17'
FROZEN=PREFIX+'lean-games/takt-time-challenge/'
def git(source,*args):return subprocess.check_output(['git','-C',str(source),*args])
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def blob_hash(p):
 data=p.read_bytes();return hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
def route(p,site):
 s=p.relative_to(site).as_posix();return '/'+(s[:-10] if s.endswith('index.html') else s)
def rows_to(out,name,rows,fields):
 with (out/name).open('w',newline='',encoding='utf-8') as f:
  w=csv.DictWriter(f,fieldnames=fields,lineterminator='\n');w.writeheader();w.writerows(rows)
def git_tree(source,ref):
 entries={}
 for part in git(source,'ls-tree','-r','-z',ref,PREFIX).split(b'\0'):
  if not part:continue
  attr,p=part.decode().split('\t',1);mode,kind,blob=attr.split(' ')
  if kind=='blob':entries[p]=blob
 return entries
def target(site,base,href):
 if not href or href.startswith(('mailto:','tel:','data:','javascript:','blob:','#')):return None
 u=urllib.parse.urlsplit(urllib.parse.urljoin(DOMAIN+base,href))
 if u.netloc!='praisekoobee.com' or u.scheme not in ('http','https'):return None
 path=site/urllib.parse.unquote(u.path).lstrip('/')
 try:path.resolve().relative_to(site.resolve())
 except ValueError:return False
 if path.is_dir():path=path/'index.html'
 return path
def source_audit(source,snapshot,ref,out):
 site=snapshot/'praisekoobee-github-pages';baseline=git_tree(source,BASELINE);final=git_tree(source,ref)
 baseline_html=sorted(p for p in baseline if p.endswith('.html'))
 rows=[];changes=[];bad=[];source_paths={};all_files=sorted(set(baseline)|set(final))
 for p in baseline_html:
  f=snapshot/p;url=route(f,site)
  status='missing' if not f.is_file() else 'identical' if baseline[p]==final.get(p) else 'updated'
  rows.append(dict(route=url,baseline_blob=baseline[p],final_blob=final.get(p,''),final_sha256=sha(f) if f.is_file() else '',status=status))
  if status=='missing':bad.append(dict(source='baseline',type='missing historical HTML route',target=url))
 for p in all_files:
  old,new=baseline.get(p),final.get(p)
  if old==new:continue
  change='added' if old is None else 'deleted' if new is None else 'modified'
  changes.append(dict(path=p,status=change,baseline_blob=old or '',final_blob=new or '',final_sha256=sha(snapshot/p) if (snapshot/p).is_file() else ''))
  if old and new is None and '/tests/' not in p:bad.append(dict(source='baseline',type='prior public file removed',target=p))
  if p.startswith(FROZEN):bad.append(dict(source='frozen game',type='protected Takt Time file changed',target=p))
 for f in sorted(site.rglob('*.html')):
  rel=f.relative_to(snapshot).as_posix();url=route(f,site)
  source_paths[url]=f
  try:d=html.fromstring(f.read_bytes())
  except Exception as e:bad.append(dict(source=url,type='HTML parse error',target=str(e)));continue
  for attr,xpath in [('href','//a[@href]/@href | //link[@href]/@href'),('src','//script[@src]/@src | //img[@src]/@src | //source[@src]/@src | //iframe[@src]/@src | //audio[@src]/@src | //video[@src]/@src')]:
   for href in d.xpath(xpath):
    t=target(site,url,href)
    if t is False or t is not None and not t.is_file():bad.append(dict(source=url,type='missing/escaping local '+attr,target=href))
 # Verify public sitemap routes have existing source. XML validates separately;
 # duplicates are explicit findings, including route alias vs canonical distinction.
 import xml.etree.ElementTree as ET
 sitemap=[]
 try:
  tree=ET.parse(site/'sitemap.xml');locs=[x.text.strip() for x in tree.findall('.//{*}loc') if x.text]
  seen=set()
  for loc in locs:
   f=target(site,'/',loc)
   status='ok' if isinstance(f,Path) and f.is_file() else 'missing/invalid'
   if loc in seen:status='duplicate'
   seen.add(loc);sitemap.append(dict(url=loc,status=status))
   if status!='ok':bad.append(dict(source='sitemap.xml',type=status,target=loc))
 except Exception as e:bad.append(dict(source='sitemap.xml',type='invalid XML',target=str(e)))
 # Explicit static ES module imports, excluding vendored/minified test fixtures.
 patterns=re.compile(r"(?m)^\s*(?:import\s+(?:[^\n;]*?\s+from\s+)?|export\s+[^\n;]*?\s+from\s+)[\x27\x22]([^\x27\x22]+)[\x27\x22]")
 imported=0
 for f in [*site.rglob('*.mjs'),*site.rglob('*.js')]:
  rel=f.relative_to(site).as_posix()
  if '/tests/' in '/'+rel or '/vendor/' in '/'+rel or 'vendor' in f.name or f.name.endswith('.min.js') or f.stat().st_size>700000:continue
  for href in patterns.findall(f.read_text(errors='replace')):
   if not href.startswith(('.','/')):continue
   imported+=1;t=target(site,'/'+rel,href)
   if t is False or t is not None and not t.is_file():bad.append(dict(source='/'+rel,type='missing static JS import',target=href))
 # Stable dedupe; no private records, corpus remains publicly tracked source only.
 bad=list(map(dict,{tuple(x.items()) for x in bad}));bad.sort(key=lambda x:(x['source'],x['type'],x['target']))
 rows_to(out,'baseline-url-continuity.csv',rows,['route','baseline_blob','final_blob','final_sha256','status'])
 rows_to(out,'changed-public-source.csv',changes,['path','status','baseline_blob','final_blob','final_sha256'])
 rows_to(out,'final-source-findings.csv',bad,['source','type','target'])
 rows_to(out,'sitemap-final-check.csv',sitemap,['url','status'])
 summary=dict(baseline_html=len(baseline_html),final_html=len(source_paths),baseline_missing=sum(r['status']=='missing' for r in rows),changed_public_files=len(changes),frozen_file_changes=sum(x['path'].startswith(FROZEN) for x in changes),static_imports_checked=imported,sitemap_urls=len(sitemap),findings=len(bad))
 (out/'source-summary.json').write_text(json.dumps(summary,indent=2)+'\n')
 return summary,bad

def live_check(snapshot,source,ref,out,max_workers=10):
 site=snapshot/'praisekoobee-github-pages';baseline=git_tree(source,BASELINE);final=git_tree(source,ref)
 # Every existing and every newly published HTML entry. Hash all changed/new
 # public production assets excluding test-only source. Hash actual bytes, not
 # merely HTTP status, with a unique release query to avoid stale cached HTML.
 files={p for p in final if p.endswith('.html')}
 files.update(p for p in final if baseline.get(p)!=final[p] and '/tests/' not in p and not p.endswith(('.md','.gitignore')))
 files.update(PREFIX+x for x in ['sitemap.xml','robots.txt'] if (site/x).is_file())
 work=[]
 for p in sorted(files):
  f=snapshot/p
  if f.is_file():work.append((p,route(f,site),sha(f)))
 def get(item):
  p,url,expected=item
  q=urllib.parse.urlsplit(DOMAIN+url)
  escaped=urllib.parse.quote(q.path,safe='/%:@-._~')
  target_url=urllib.parse.urlunsplit((q.scheme,q.netloc,escaped,'acceptance='+ref[:12],''))
  row=dict(path=p,url=DOMAIN+url,http='',expected_sha256=expected,live_sha256='',status='FAIL',detail='')
  try:
   request=urllib.request.Request(target_url,headers={'User-Agent':'PraiseKoobee-Release-Acceptance/1.0','Cache-Control':'no-cache'})
   with urllib.request.urlopen(request,timeout=40) as r:
    row['http']=r.status
    if urllib.parse.urlsplit(r.geturl()).netloc!='praisekoobee.com':raise ValueError('Unexpected live redirect origin')
    h=hashlib.sha256()
    while True:
     buf=r.read(65536)
     if not buf:break
     h.update(buf)
    row['live_sha256']=h.hexdigest()
    row['status']='PASS' if r.status==200 and h.hexdigest()==expected else 'FAIL'
    if row['status']!='PASS':row['detail']='Live bytes differ from audited source'
  except Exception as e:row['detail']=str(e)
  return row
 with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as pool:rows=list(pool.map(get,work))
 rows_to(out,'live-byte-verification.csv',rows,['path','url','http','expected_sha256','live_sha256','status','detail'])
 # Read-only health check separately: no classroom login, credentials or POST.
 health=dict(status='unverified',http=None)
 try:
  with urllib.request.urlopen(DOMAIN+'/reliabilityworks/api/health',timeout=15) as r:
   health['http']=r.status
   try:h=json.loads(r.read(20000));health['service']=h.get('service');health['version']=h.get('version');health['status']='compatible-health-only' if h.get('service')=='ReliabilityWorks Classroom' and h.get('version')==1 else 'incompatible'
   except Exception:health['status']='invalid JSON'
 except urllib.error.HTTPError as e:health['http']=e.code;health['status']='not deployed or unavailable'
 except Exception:health['status']='unavailable'
 result=dict(files=len(rows),passed=sum(x['status']=='PASS' for x in rows),failed=sum(x['status']!='PASS' for x in rows),classroom_health=health)
 (out/'live-summary.json').write_text(json.dumps(result,indent=2)+'\n')
 return result
