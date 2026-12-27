#!/usr/bin/env python3
"""Adds the resource finder and learning pathways to /learning-hub/. Idempotent (block sits between markers).

Run:  python3 -I nav-src/build_hub_extras.py praisekoobee-github-pages
Titles and blurbs come from each page's own <h1> and description, so nothing is typed twice.
"""
import os, re, sys, json, html
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'

def page(u):
    p = os.path.join(ROOT, u.strip('/'), 'index.html')
    if not os.path.exists(p): return None
    s = open(p, encoding='utf-8').read()
    if 'http-equiv="refresh"' in s: return None
    h = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    d = re.search(r'<meta name="description" content="(.*?)">', s, re.S)
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    title = html.unescape(re.sub(r'<[^>]+>', '', h.group(1))).strip() if h else html.unescape(t.group(1)).split('|')[0].strip()
    title = re.sub(r'\s+', ' ', title).rstrip('.')
    return title, html.unescape(d.group(1)) if d else ''

def listdirs(base):
    b = os.path.join(ROOT, base.strip('/'))
    return sorted(x for x in os.listdir(b) if os.path.isdir(os.path.join(b, x))) if os.path.isdir(b) else []

# (type, base, skip slugs)
SPECS = [('Course', '/lean-sensei/', {'shared'}), ('Game', '/lean-games/', set()), ('Template', '/library/templates/', {'files', 'img'}),
         ('Article', '/learning-hub/articles/', set()), ('Case study', '/learning-hub/case-studies/', set())]
SINGLE = [('Lab', '/learning-hub/engineering-lab/'), ('Reference', '/library/glossary/'), ('Reference', '/library/industry-metrics/'), ('Reference', '/library/qa/'), ('Toolkit', '/consulting/'), ('Self-assessment', '/assessment/'), ('Method', '/frameworks/')]
LEVELS = dict(re.findall(r"^ '(/[^']+/)': \('(\w+)'", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_related.py')).read(), re.M))
def minread(u):
    m = re.search(r'(\d+) min read', open(os.path.join(ROOT, u.strip('/'), 'index.html'), encoding='utf-8').read())
    return m.group(1) + ' min read' if m else ''
items = []
for typ, base, skip in SPECS:
    for slug in listdirs(base):
        if slug in skip: continue
        u = base + slug + '/'; pg = page(u)
        if pg: items.append({'t': 'Lab' if typ == 'Game' and slug.endswith('-lab') else typ, 'n': pg[0], 'd': pg[1], 'u': u, 'l': LEVELS.get(u, ''), 'm': minread(u) if typ in ('Article', 'Case study') else ''})
for typ, u in SINGLE:
    pg = page(u)
    if pg: items.append({'t': typ, 'n': pg[0], 'd': pg[1], 'u': u})
for slug in listdirs('/frameworks/'):
    u = '/frameworks/%s/' % slug; pg = page(u)
    if pg: items.append({'t': 'Method', 'n': pg[0], 'd': pg[1], 'u': u})

def esc(s): return html.escape(s, quote=True)

PATHS = [
 ('Beginners', 'New to Lean and operational excellence.', [
   ('/lean-sensei/eight-wastes-and-flow/', 'Start with the eight wastes and flow'), ('/lean-sensei/5s-visual-management/', 'Learn 5S and visual management'),
   ('/lean-games/lean-factory-floor/', 'Run the Lean Factory Floor'), ('/lean-games/one-piece-flow/', 'Compare one-piece flow with batches'), ('/library/glossary/', 'Keep the glossary open for terms')]),
 ('Continuous improvement practitioners', 'Running kaizen, audits and problem solving.', [
   ('/lean-sensei/kaizen-and-sustainment/', 'Kaizen and sustainment'), ('/lean-sensei/standard-work/', 'Standard work'),
   ('/library/templates/root-cause-analysis-workbook/', 'Root cause analysis workbook'), ('/library/templates/a3-problem-solving-report/', 'A3 problem-solving report'), ('/library/templates/5s-audit-workbook/', '5S audit workbook')]),
 ('Engineers', 'Flow, equipment and constraints.', [
   ('/lean-sensei/oee-ooe-and-teep/', 'OEE, OOE and TEEP'), ('/lean-sensei/line-balancing/', 'Line balancing'), ('/lean-games/smed-changeover/', 'SMED changeover game'),
   ('/lean-sensei/jidoka/', 'Jidoka'), ('/lean-sensei/theory-of-constraints/', 'Theory of Constraints'), ('/lean-sensei/total-productive-maintenance/', 'Total Productive Maintenance'), ('/frameworks/dift-index/', 'DIFT Downtime Index')]),
 ('Operations managers', 'Flow, pull and a standard that holds.', [
   ('/lean-sensei/value-stream-mapping/', 'Value stream mapping'), ('/lean-sensei/pull-kanban-and-heijunka/', 'Pull, kanban and heijunka'),
   ('/lean-games/heijunka-production-leveling/', 'Heijunka production leveling game'), ('/library/templates/5s-audit-workbook/', '5S audit workbook'), ('/assessment/', 'Self-assessment')]),
 ('Senior leaders', 'Portfolio, business cases and results that last.', [
   ('/frameworks/', 'The Koobee Method overview'), ('/frameworks/g-framework/', 'Dual-Funnel Stage-Gate System (G-Framework)'), ('/lean-games/run-the-funnel/', 'Run the Funnel game'),
   ('/learning-hub/articles/why-your-project-list-never-gets-shorter/', 'Why your project list never gets shorter'), ('/learning-hub/articles/what-a-business-case-must-prove/', 'What a business case must prove'), ('/assessment/', 'Self-assessment')]),
]
cards = ''
for name, sub, steps in PATHS:
    lis = ''
    for u, lab in steps:
        if page(u) is None: raise SystemExit('missing page ' + u)
        lis += '<li><a href="%s">%s</a></li>' % (u, esc(lab))
    cards += '<div class="hx-path"><h3>%s</h3><p>%s</p><ol>%s</ol></div>' % (esc(name), esc(sub), lis)

BLOCK = '''<!-- hx:start -->
<section class="pk-sec first" id="find" aria-labelledby="h-find"><div class="wrap">
  <p class="eyebrow">Find a resource</p>
  <h2 id="h-find" style="margin-top:10px">Search the Learning Hub</h2>
  <div class="hx-bar" id="hx-bar" hidden>
    <div class="hx-search"><label for="hx-q">Search by topic or title</label><input type="search" id="hx-q" placeholder="For example: OEE, kanban, A3" autocomplete="off"></div>
    <div class="hx-types" role="group" aria-label="Filter by type"></div>
    <p class="hx-count" id="hx-count" role="status" aria-live="polite"></p>
    <ul class="hx-list" id="hx-list"></ul>
  </div>
  <noscript><p>Search needs JavaScript. The sections below list everything.</p></noscript>
  <script type="application/json" id="hx-data">%(data)s</script>
</div></section>
<section class="pk-sec" id="pathways" aria-labelledby="h-paths"><div class="wrap">
  <p class="eyebrow">Learning pathways</p>
  <h2 id="h-paths" style="margin-top:10px">Where to start, by role</h2>
  <p class="lede" style="max-width:62ch">Suggested sequences, in order. Each one mixes reading, practice and a tool, and you can stop at any step.</p>
  <div class="hx-paths">%(cards)s</div>
</div></section>
<!-- hx:end -->'''

def run():
    p = os.path.join(ROOT, 'learning-hub', 'index.html')
    s = open(p, encoding='utf-8').read()
    block = BLOCK % dict(data=json.dumps(items, ensure_ascii=False).replace('</', '<\\/'), cards=cards)
    if '<!-- hx:start -->' in s:
        s = re.sub(r'<!-- hx:start -->.*?<!-- hx:end -->', lambda m: block, s, flags=re.S)
    else:
        s = s.replace('</header>', '</header>\n' + block, 1)
        s = s.replace('<section class="pk-sec first" id="learn">', '<section class="pk-sec" id="learn">', 1)
    s = s.replace('<a href="#learn">Learn</a>', '<a href="#find">Find</a><a href="#pathways">Pathways</a><a href="#learn">Learn</a>') if 'href="#pathways"' not in s.split('<section')[0] else s
    if 'hub-search.js' not in s:
        s = s.replace('<script src="/theme.js"></script>', '<script src="/hub-search.js" defer></script>\n<script src="/theme.js"></script>', 1)
    open(p, 'w', encoding='utf-8').write(s)
    print('hub: %d resources, %d pathways' % (len(items), len(PATHS)))
run()
