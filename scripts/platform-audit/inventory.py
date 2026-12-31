#!/usr/bin/env python3
"""Source and optional production baseline; never writes learner data."""
import argparse,csv,hashlib,html,os,re,subprocess,urllib.parse,urllib.request,concurrent.futures
from pathlib import Path
from lxml import html as LH
ROOT=Path(__file__).resolve().parents[2]
PUBLIC=ROOT/'praisekoobee-github-pages'
OUT=ROOT/'docs/platform-audit'
DOMAIN='https://praisekoobee.com'
def route(p):
    s=p.relative_to(PUBLIC).as_posix()
    return '/'+(s[:-10] if s.endswith('index.html') else s)
def resolve(url,base):
    v=urllib.parse.urlsplit(urllib.parse.urljoin(DOMAIN+base,url))
    if v.netloc!='praisekoobee.com' or v.scheme not in ('http','https'):return None
    p=PUBLIC/urllib.parse.unquote(v.path).lstrip('/')
    if p.is_dir():p=p/'index.html'
    return p,v.fragment
def clean(s):return ' '.join(s.split())
def write(name,rows,fields=None):
    with (OUT/name).open('w',newline='',encoding='utf-8') as f:
        w=csv.DictWriter(f,fieldnames=fields or list(rows[0]),lineterminator="\n");w.writeheader();w.writerows(rows)
def get_live(row):
    try:
        with urllib.request.urlopen(DOMAIN+row['route']+'?audit=20261231',timeout=25) as r:
            data=r.read();return str(r.status), 'exact' if hashlib.sha256(data).hexdigest()==row['source_sha256'] else 'different',r.geturl()
    except Exception as e:return 'failed',str(e),''
def main():
    ap=argparse.ArgumentParser();ap.add_argument('--live',action='store_true');args=ap.parse_args()
    OUT.mkdir(parents=True,exist_ok=True)
    paths=sorted(PUBLIC.rglob('*.html')); rows=[]; issues=[]; deps=[]; docs={}
    for p in paths:
        d=LH.fromstring(p.read_bytes());docs[p]=d
    for p,d in docs.items():
        r=route(p); title=clean(d.xpath('string(//title)')); desc=clean(d.xpath('string(//meta[@name="description"]/@content)')); canon=d.xpath('string(//link[@rel="canonical"]/@href)')
        h1=[clean(x.text_content()) for x in d.xpath('//h1')]
        storage=[]; dep=[]; related=[]; functionality=[]
        assets=d.xpath('//script[@src]/@src | //link[@rel="stylesheet"]/@href | //img[@src]/@src | //iframe[@src]/@src')
        for u in assets:
            target=resolve(u,r)
            if not target:
                dep.append(u);continue
            q,_=target
            dep.append(route(q) if q.is_file() else u)
            if not q.is_file():issues.append({'source':r,'type':'missing asset','target':u})
            elif q.suffix in ('.js','.mjs'):
                s=q.read_text(errors='replace')
                storage.extend(re.findall(r'(?:localStorage|sessionStorage)\s*\.\s*(?:getItem|setItem|removeItem)\s*\(\s*[\x27\x22]([^\x27\x22]+)',s))
                if 'indexedDB' in s:storage.append('IndexedDB (inspect adapter)')
        inline='\n'.join(x.text or '' for x in d.xpath('//script[not(@src)]'))
        storage.extend(re.findall(r'(?:localStorage|sessionStorage)\s*\.\s*(?:getItem|setItem|removeItem)\s*\(\s*[\x27\x22]([^\x27\x22]+)',inline))
        if re.search(r'localStorage|sessionStorage',inline) and not storage:storage.append('dynamic key (inspect source)')
        links=d.xpath('//a[@href]/@href')
        for u in links:
            if u.startswith(('mailto:','tel:','javascript:','#')):continue
            target=resolve(u,r)
            if not target:continue
            q,fragment=target
            if q.is_file():
                if q.suffix=='.html':related.append(route(q))
            else:issues.append({'source':r,'type':'missing internal link','target':u})
        if d.xpath('//form'):functionality.append('form')
        if d.xpath('//canvas'):functionality.append('canvas')
        if d.xpath('//table'):functionality.append('table')
        if d.xpath('//a[@download]'):functionality.append('download')
        if d.xpath('//script[@src]') or inline:functionality.append('scripted')
        if d.xpath('//details'):functionality.append('disclosures')
        if d.xpath('//button'):functionality.append('buttons')
        if storage:functionality.append('local/session storage reference')
        deficiencies=[]
        for flag,cond in [('missing title',not title),('missing description',not desc),('missing canonical',not canon),('no static H1',not h1),('multiple H1',len(h1)>1)]:
            if cond:deficiencies.append(flag)
        group=r.strip('/').split('/')[0] or 'homepage'
        typ='lesson' if group=='six-sigma-sensei' and r.count('/')>=6 else 'guide' if p.name=='help.html' else 'application/lesson' if group in ('lean-games','reliabilityworks','lean-sensei','six-sigma-sensei') else 'content'
        rows.append({'route':r,'title':title,'canonical':canon,'purpose':desc or (h1[0] if h1 else title),'category':group,'type':typ,'functionality':'; '.join(functionality),'related_resources':' ; '.join(sorted(set(related))), 'storage_references':' ; '.join(sorted(set(storage))), 'dependencies':' ; '.join(sorted(set(dep))), 'source_sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'deficiencies':'; '.join(deficiencies),'recommendation':'Review listed deficiencies in appropriate release' if deficiencies else 'Preserve functionality and review contextual integration','regression':'HTTP / rendered UI / links / responsive'+(' / storage persistence' if storage else ''),'live_http':'not checked','live_source_match':'not checked','live_resolved_url':''})
    if args.live:
        with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
            for row,result in zip(rows,pool.map(get_live,rows)):
                row['live_http'],row['live_source_match'],row['live_resolved_url']=result
    write('inventory.csv',rows);write('source-link-findings.csv',issues,['source','type','target'])
    print('Pages',len(rows),'live status',__import__('collections').Counter(x['live_http'] for x in rows),'hashes',__import__('collections').Counter(x['live_source_match'] for x in rows),'link findings',len(issues))
if __name__=='__main__':main()
