#!/usr/bin/env python3 -I
"""Build the Lean Glossary: content/*.txt -> data files and page. Usage: build.py <site root>"""
import sys,os,re,json,glob,html
sys.dont_write_bytecode=True
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
from catalog import CATS,build as catalog
from refs import REFS
SITE=sys.argv[1]
SYSKEYS=['org','acro','hist','philo','princ','struct','ci','tools','lead','engage','perf','strat','qual','cust','appl','distinct','tps','verified','comp','solve','innov','std','deploy']
CLASSES=["Tool","Technique","Method","Principle","Metric","Framework","Management System","Practice","Manufacturing Concept","Historical Term","Production System","Business Operating System"]
CAT_DESC={
1:"Keeping the workplace ordered so that normal and abnormal conditions can be seen at a glance, from 5S to boards and dashboards.",
2:"Seeing and measuring waste: how work, material and information actually move, and how much of the time adds value.",
3:"Shaping the flow of product through cells and lines: one-piece flow, balancing, bottlenecks and the arithmetic of capacity.",
4:"Producing only what the next process has used: kanban, supermarkets, replenishment rules and the inventory logic behind them.",
5:"Smoothing the mix and volume of work over time so that demand does not whip the shop floor around.",
6:"Defining the best known way to do a job, measuring the work, and teaching it: standardized work, time study and TWI.",
7:"Stopping defects where they start: jidoka, poka-yoke, inspection at the source and the quality metrics that follow.",
8:"Keeping equipment able to run when it is needed: TPM, OEE and its losses, failure measures and condition-based maintenance.",
9:"Cutting changeover time so that small batches are affordable: SMED and the methods around it.",
10:"Structured problem solving, from PDCA and A3 to the quality tools used to find and check causes.",
11:"Improvement as a daily habit and as a managed event: kaizen forms, kata, reflection and the systems that keep gains.",
12:"How leaders run a lean system: standard work for leaders, tiered meetings, policy deployment and coaching at the gemba.",
13:"The measures lean systems use to steer by: time, flow, quality, delivery, cost, people and equipment metrics.",
14:"Applying lean outside the plant walls: deliveries, supplier relationships, material presentation and handling.",
15:"The wider system and its complementary methods: TPS, product development, lean automation, digital tools and strategy-level ideas.",
16:"Corporate lean production systems and business operating systems, such as TPS and company systems built on lean thinking, described from public sources."}
req=['short','detail','purpose','how','when','apply','example','benefits','limits','mistakes','ref']
def split(v,sep=';'): return [x.strip() for x in v.split(sep) if x.strip()]
def parse_all():
    concepts=[]
    for f in (sorted(glob.glob(HERE+'/content/*.txt'))+sorted(glob.glob(HERE+'/enrich/*.txt'))):
        cur=None
        for ln,line in enumerate(open(f,encoding='utf8'),1):
            line=line.rstrip('\n')
            if not line.strip() or line.startswith('#!'): continue
            if line.startswith('+ '):
                tid=line[2:].strip(); cur=[c for c in concepts if c['id']==tid]
                assert cur,('enrich unknown id',tid); cur=cur[0]; continue
            if line.startswith('## '):
                p=[x.strip() for x in line[3:].split('|')]
                assert len(p)==6,(f,ln,line)
                cur=dict(id=p[0],n=p[1],nums=[int(x) for x in p[2].split(',') if x.strip().isdigit()],cat=int(p[3]),cls=p[4],sec=[int(x) for x in p[5].split(',')] if p[5]!='-' else [],src=os.path.basename(f))
                concepts.append(cur); continue
            m=re.match(r'^([a-z]+):\s?(.*)$',line)
            assert m and cur,(f,ln,line[:60])
            cur[m.group(1)]=m.group(2).strip()
    return concepts
def refobj(k):
    if k.startswith('lex:'):
        slug=k[4:]; return {'t':'Lean Enterprise Institute, Lean Lexicon term: '+slug.replace('-',' ').title(),'u':'https://www.lean.org/lexicon-terms/'+slug+'/'}
    assert k in REFS,'unknown ref '+k
    v=REFS[k]
    if isinstance(v,(tuple,list)): return {'t':v[0],'u':v[1]}
    return {'t':v}
def main():
    cat=catalog(); cons=parse_all()
    byname={n:(c,nm) for n,c,nm in cat}
    ids=set()
    for c in cons:
        assert c['id'] not in ids,'dup id '+c['id']; ids.add(c['id'])
    out=[];det={}
    for c in cons:
        o=dict(id=c['id'],n=c['n'],nums=c['nums'],cat=c['cat'],cls=c['cls'],sec=c['sec'])
        if c.get('alt'): o['alt']=split(c['alt'])
        if c.get('jp'): o['jp']=c['jp']
        if c.get('org'): o['org']=c['org']; o['acro']=c.get('acro','')
        o['short']=c.get('short','')
        o['rel']=c.get('rel','').split()
        o['learn']=c.get('learn','').split(); o['play']=c.get('play','').split()
        out.append(o)
        d={k:c.get(k,'') for k in ['detail','purpose','how','when','example','benefits','limits']}
        for k in SYSKEYS:
            if c.get(k): d[k]=c[k]
        d['apply']=split(c.get('apply',''))
        d['mistakes']=split(c.get('mistakes',''))
        if c.get('formula'): d['formula']=c['formula'].replace(' // ','\n')
        if c.get('worked'): d['worked']=c['worked'].replace(' // ','\n')
        if c.get('note'): d['note']=c['note']
        d['refs']=[refobj(k) for k in c.get('ref','').split()]
        if c.get('org') or c['cls']=='Historical Term': pass
        elif len(c.get('detail',''))<200 or len(c.get('benefits',''))+len(c.get('limits',''))<50 or len(c.get('example',''))<60 or len(c.get('how',''))<40 or len(c.get('purpose',''))<30 or not c.get('apply'): d['brief']=True
        det.setdefault(c['cat'],{})[c['id']]=d
    num2c={}
    for c in cons:
        for n in c['nums']: num2c.setdefault(n,[]).append(c['id'])
    catalog_rows=[[n,nm,cc,(num2c.get(n) or [''])[0]] for n,cc,nm in cat]
    ver=str(abs(hash(json.dumps(out,sort_keys=True)))%10**6) if False else __import__('hashlib').md5(json.dumps([out,det],sort_keys=True).encode()).hexdigest()[:8]
    FIGS=json.loads(re.search(r'var F=(\{.*?\});window',open(HERE+'/app/ld-fig.js',encoding='utf8').read(),re.S).group(1)).keys()
    idx={'figs':sorted(FIGS),'redir':(json.load(open(HERE+'/redirects.json')) if os.path.exists(HERE+'/redirects.json') else {}),'ver':ver,'classes':CLASSES,'cats':[[i,n,CAT_DESC[i]] for i,n in CATS],'catalog':catalog_rows,'c':out}
    d=SITE+'/library/glossary/ld'; os.makedirs(d,exist_ok=True)
    for f in glob.glob(d+'/ld-*.js'): os.remove(f)
    js='(function(){var s=document.currentScript;window.LD=Object.assign('+json.dumps(idx,ensure_ascii=False,separators=(',',':'))+',{det:{},base:s?s.src.replace(/[^\\/]*$/,\'\'):\'ld/\'});})();'
    open(d+'/ld-index.js','w',encoding='utf8').write(js)
    for cat_id,dd in det.items():
        open(d+'/ld-d%02d.js'%cat_id,'w',encoding='utf8').write('(function(){var D=window.LD.det,x='+json.dumps(dd,ensure_ascii=False,separators=(',',':'))+';for(var k in x)D[k]=x[k];})();')
    for fn in ['ld.js','ld.css','ld-fig.js']: open(d+'/'+fn,'w',encoding='utf8').write(open(HERE+'/app/'+fn,encoding='utf8').read())
    page()
    print('concepts',len(cons),'catalog',len(catalog_rows),'unmapped',[n for n,_,_,c in catalog_rows if not c])
def page():
    src=open(SITE+'/lean-sensei/index.html',encoding='utf8').read()
    a=src.index('<article class="page" id="view-lean-sensei">')
    head=src[:a]
    foot=src[src.index('<footer>'):src.index('</footer>')+9]
    sc=src.index('<script>\n(function',src.index('</footer>')); sc_end=src.index('</script>',sc)+9
    script=src[sc:sc_end]
    T='Lean Glossary | Praise Koobee'
    D='A searchable A to Z glossary of lean manufacturing terms: 348 catalog entries, definitions, formulas, worked examples and links to the Lean Sensei courses and games.'
    head=head.replace('Lean Sensei. | Praise Koobee',T)
    head=re.sub(r'(<meta name="description" content=")[^"]*',r'\g<1>'+D,head)
    head=re.sub(r'(<meta property="og:description" content=")[^"]*',r'\g<1>'+D,head)
    head=re.sub(r'(<meta name="twitter:description" content=")[^"]*',r'\g<1>'+D,head)
    head=head.replace('https://praisekoobee.com/lean-sensei/','https://praisekoobee.com/library/glossary/')
    head=re.sub(r'<script type="application/ld\+json">.*?</script>','<script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Praise Koobee","item":"https://praisekoobee.com/"},{"@type":"ListItem","position":2,"name":"Library","item":"https://praisekoobee.com/library/glossary/"},{"@type":"ListItem","position":3,"name":"Glossary","item":"https://praisekoobee.com/library/glossary/"}]}</script>',head,count=1,flags=re.S)
    head=head.replace('<body data-route="lean-sensei">','<body data-route="library-glossary">')
    head=head.replace('</head>','<link rel="stylesheet" href="ld/ld.css">\n</head>',1)
    body='''<article class="page" id="view-glossary">
  <div class="wrap">
    <a class="back" href="/">&larr; Home</a>
    <div class="page-head">
      <div class="gl-hero">
        <div>
          <span class="status-label"><i></i>Library &middot; Glossary</span>
          <h1 style="margin-top:20px">Lean <em>Glossary.</em></h1>
          <p class="standfirst">The terms, tools, metrics and Japanese words used on the shop floor and in lean management, defined in plain language with the arithmetic worked out. Search by name, acronym, Japanese term or catalog number, browse A to Z, or explore the sixteen categories. Entries link to the Lean Sensei courses and games that teach them.</p>
        </div>
        <div class="gl-facts" aria-label="At a glance">
          <div><b id="gl-n-terms">0</b><span>unique concepts, each with one authoritative explanation</span></div>
          <div><b id="gl-n-cat">0</b><span>numbered catalog entries, including synonyms and repeats across categories</span></div>
          <div><b id="gl-n-cats">0</b><span>categories, from workplace organization to advanced lean systems</span></div>
        </div>
      </div>
    </div>
    <div id="gl-top" style="scroll-margin-top:90px"></div>
    <noscript><p class="gl-note">The glossary needs JavaScript to search and filter.</p></noscript>
    <div id="gl-app" aria-live="off"></div>
  </div>
</article><section class="crossbar">
  <div class="wrap">
    <p>Running an improvement system that is not holding, or standing one up from scratch?</p>
    <a href="/advisory/">How I work &rarr;</a>
  </div>
</section>

'''
    tail='\n'+script+'\n<script src="ld/ld-index.js"></script>\n<script src="ld/ld.js"></script>\n<script src="/library/industry-metrics/km/gl-link.js" defer></script>\n<script src="/theme.js"></script><script src="/library-nav.js"></script></body></html>\n'
    os.makedirs(SITE+'/library/glossary',exist_ok=True)
    out=head+body+foot+tail
    out=out.replace('href="ld/ld.css"','href="ld/ld.css"')
    open(SITE+'/library/glossary/index.html','w',encoding='utf8').write(out)
    os.makedirs(SITE+'/library',exist_ok=True)
    open(SITE+'/library/index.html','w',encoding='utf8').write('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Library | Praise Koobee</title><meta http-equiv="refresh" content="0; url=/library/glossary/"><link rel="canonical" href="https://praisekoobee.com/library/glossary/"></head><body><p><a href="/library/glossary/">Open the Glossary</a></p></body></html>\n')
main()
