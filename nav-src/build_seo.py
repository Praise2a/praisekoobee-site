#!/usr/bin/env python3
"""Technical SEO pass over the whole site. Idempotent. Run after build_nav.py.

Run:  python3 -I nav-src/build_seo.py praisekoobee-github-pages
Does: titles and descriptions for key pages, tidy truncated descriptions, share-image tags, BreadcrumbList,
WebSite data on the home page, robots.txt and sitemap.xml. Edit TITLES and LABELS below, not the pages.
"""
import os, re, sys, json, subprocess, html
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
SITE = 'https://praisekoobee.com'
OG = SITE + '/img/og-share.png'

TITLES = {  # path: (title, description)
 '/': ('Praise Koobee | Operational Excellence and Strategy Execution',
       'Praise Koobee helps organizations turn strategy into measurable operational results, prioritize improvement initiatives and sustain performance. Regina, Saskatchewan.'),
 '/advisory/': ('Operational Excellence Advisory and Strategy Execution | Praise Koobee',
       'Advisory on strategy planning, strategy deployment and execution for organizations with complex operations: improvement portfolios, KPIs, downtime and capital project governance.'),
 '/frameworks/': ('The Koobee Method | Operational Excellence Frameworks',
       'Eight original frameworks for strategy planning, deployment and execution, connected through the Dual-Funnel Stage-Gate System (the G-Framework) and its Asymmetric Funnel.'),
 '/frameworks/dift-index/': ('DIFT Downtime Index | Manufacturing Downtime Prioritization',
       'Scores unscheduled downtime on duration, impact, frequency and trend, so limited engineering and maintenance effort goes to the costliest breakdown, not the loudest.'),
 '/frameworks/g-framework/': ('Dual-Funnel Stage-Gate System (G-Framework) | Praise Koobee',
       'The G-Framework applies the Asymmetric Funnel: stage-gate portfolio governance with a hard WIP limit at G3, so the plant finishes projects instead of starting more.'),
 '/frameworks/profit/': ('One-Page Gate Case (PROFIT) | Capital Project Business Cases',
       'A one-page structure for capital and CI gate reviews: problem, recommendation, options, financial impact, implementation and threats. Powered by PROFIT.'),
 '/frameworks/petrol/': ('G2 Readiness Filter (PETROL) | Project Feasibility at G2',
       'PETROL screens initiatives at G2, so one that is technically sound but operationally unworkable is caught before it takes a scarce execution slot.'),
 '/frameworks/higher-sid/': ('Connected-Plant Maturity Model (H.I.G.H.E.R. S.I.D.)',
       'H.I.G.H.E.R. S.I.D. is a systems-thinking framework of three phases and nine elements for seeing a plant as connected departments, not isolated scorecards.'),
 '/frameworks/post-at-lab/': ('Actionable KPI Architecture (POST AT LAB)',
       'POST AT LAB tests every plant KPI against nine checks, so each has an owner, a target and a decision it triggers, instead of reports nobody trusts.'),
 '/frameworks/4d-approach/': ('4D Capital Revalidation Protocol (4D Approach)',
       'The 4D Approach revalidates a capital program’s requirements with the people who will use the facility: Discover, Design, Decide and Deliver, with a gate after each.'),
 '/frameworks/scale/': ('Mix-Adjusted Yield Targets | SCALE Framework',
       'SCALE is a five-stage method for setting yield targets by product mix: Screen, Calibrate, Agree, Launch and Evaluate, each with a gate. Not an improvement framework.'),
 '/learning-hub/engineering-lab/': ('Engineering Lab | Praise Koobee', 'Run experiments in a virtual steel mill. Explore measurement systems, process capability, hypothesis testing, regression, design of experiments, reliability, supply chain planning, risk and root cause analysis.'),
 '/lean-games/': ('Lean Manufacturing Games | Interactive 3D Simulations',
       'Ten interactive Lean games covering flow, changeover, jidoka, 5S, value stream mapping, production leveling and portfolio management.'),
 '/lean-sensei/': ('Lean Manufacturing Training Online | Lean Sensei Courses',
       'Interactive Lean courses with the arithmetic worked out, 3D simulations and a Gemba challenge in each: flow, 5S, standard work, pull, OEE, jidoka and more.'),
 '/six-sigma-sensei/': ('Six Sigma Training Online | Six Sigma Sensei',
       'Independent Six Sigma training with worked lessons, practice exams and a project for each belt. All four belts, Yellow to Master Black, are open now.'),
 '/six-sigma-sensei/yellow-belt/': ('Six Sigma Yellow Belt Training Online | Six Sigma Sensei',
       'Twenty-five lessons with worked examples and a check, a project with a rubric, and an 80-question practice exam bank. Independent training, not ASQ certification.'),
 '/six-sigma-sensei/green-belt/': ('Six Sigma Green Belt Training Online | Six Sigma Sensei',
       'Thirty lessons with worked examples and a check, a project with a rubric, and a 100-question practice exam drawn from a bank of 314 questions. Independent training, not ASQ certification.'),
 '/library/templates/': ('Free Lean Manufacturing Templates | Audit, A3, RCA, Pugh',
       'Free downloadable templates for audits, A3 problem solving, root cause analysis, Pugh matrix and SWOT, built for use on the shop floor and in the project office.'),
 '/learning-hub/': ('Learning Hub | Courses, Games, Templates and Articles',
       'Lean courses, 3D games, simulations, templates, a glossary and articles for people who run or improve complex operations.'),
 '/consulting/': ('Industry Toolkits | Consulting Frameworks Explained',
       'Consulting frameworks explained in plain English, each with a diagram, when to use it, the steps and a worked example.'),
 '/library/industry-metrics/': ('Industry Metrics | KPI Formulas, Worked Examples and Calculators',
       'A KPI and metrics dictionary across 30 industries: definitions, formulas, worked examples, calculators, comparisons and how each metric connects to the others.'),
 '/library/glossary/': ('Lean Manufacturing Glossary | Terms with Diagrams',
       'A Lean and operational excellence glossary with a picture and a worked definition for each term.'),
}
LABELS = {'frameworks':'The Koobee Method','learning-hub':'Learning Hub','lean-sensei':'Lean Sensei','six-sigma-sensei':'Six Sigma Sensei','yellow-belt':'Yellow Belt','lean-games':'Lean Games','library':'Library',
 'templates':'Templates','glossary':'Glossary','industry-metrics':'Industry Metrics','qa':'Questions and Answers','consulting':'Industry Toolkits','articles':'Articles','case-studies':'Case Studies',
 'advisory':'Advisory','results':'Results','about':'About','assessment':'Self-Assessment'}
PARENT = {'library':'/learning-hub/','lean-sensei':'/learning-hub/','six-sigma-sensei':'/learning-hub/','lean-games':'/learning-hub/','consulting':'/learning-hub/'}

import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.abspath(__file__)))
import fw_names as _FN
for _k in _FN.CORE_ORDER + _FN.SUPPORT_ORDER:   # descriptions are the one-liners; SCALE keeps its own
    _u = _FN.url(_k)
    if _u in TITLES and _k != 'scale':
        TITLES[_u] = (TITLES[_u][0], _FN.NAMES[_k]['line'])

def trim_desc(d):
    d = html.unescape(d).strip()
    if d.endswith('\u2026'): d = d[:-1]
    if len(d) <= 165: return d
    cut = d[:165]
    m = max(cut.rfind('. '), cut.rfind('; '))
    if m > 70: return cut[:m + 1].rstrip(';')
    c = cut.rfind(', ')
    if c > 70: return cut[:c].rstrip(',') + '.'
    return cut[:cut.rfind(' ')].rstrip(',;:') + '.'

def esc(s): return html.escape(s, quote=True)

def pages():
    for d, _, fs in os.walk(ROOT):
        for f in fs:
            if f == 'index.html': yield os.path.join(d, f)

def urlof(p):
    r = os.path.relpath(p, ROOT)
    return '/' + r[:-10] if r != 'index.html' else '/'

def sub1(rx, rep, s):
    return re.sub(rx, lambda m: rep, s, count=1, flags=re.S)

def h1_text(s):
    m = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    return html.unescape(re.sub(r'<[^>]+>', '', m.group(1))).strip() if m else None

def crumbs(u, s):
    segs = [x for x in u.strip('/').split('/') if x]
    items = [('Home', '/')]
    path = ''
    for i, sg in enumerate(segs):
        path += '/' + sg
        if i == 0 and sg in PARENT:
            items.append(('Learning Hub', PARENT[sg]))
        if i == len(segs) - 1:
            lab = re.sub(r'\s+', ' ', h1_text(s) or LABELS.get(sg, sg))
            if len(lab) > 70: lab = LABELS.get(sg, lab[:67] + '...')
        else:
            lab = LABELS.get(sg, sg.replace('-', ' ').title())
        items.append((lab, path + '/'))
    out = []
    for it in items:
        if out and out[-1][1] == it[1]: continue
        # Course hierarchy directories are not always actual published pages.
        # A structured breadcrumb must never point at a nonexistent index.html.
        target = os.path.join(ROOT, it[1].lstrip('/'))
        if not os.path.isfile(os.path.join(target, 'index.html') if os.path.isdir(target) else target):
            continue
        out.append(it)
    return out

def ld(obj):
    return '<script type="application/ld+json" data-pk="seo">\n' + json.dumps(obj, ensure_ascii=False, indent=1) + '\n</script>\n'

def setmeta(s, kind, key, val):
    pat = r'<meta %s="%s" content=".*?">' % (kind, re.escape(key))
    tag = '<meta %s="%s" content="%s">' % (kind, key, esc(val))
    return sub1(pat, tag, s) if re.search(pat, s, re.S) else s

def process(p):
    s = open(p, encoding='utf-8').read(); o = s
    u = urlof(p)
    if u.startswith('/lean-games/takt-time-challenge/'):
        return False  # preserve owner's frozen application
    redirect = 'http-equiv="refresh"' in s
    cur = None
    if u in TITLES and not redirect:
        t, cur = TITLES[u]
        s = sub1(r'<title>.*?</title>', '<title>%s</title>' % esc(t), s)
        s = setmeta(s, 'property', 'og:title', t); s = setmeta(s, 'name', 'twitter:title', t)
    elif not redirect:
        m = re.search(r'<meta name="description" content="(.*?)">', s, re.S)
        cur = trim_desc(m.group(1)) if m else None
    if cur:
        s = setmeta(s, 'name', 'description', cur); s = setmeta(s, 'property', 'og:description', cur); s = setmeta(s, 'name', 'twitter:description', cur)
    if not redirect:
        s = re.sub(r'<!-- PLACEHOLDER: add a real 1200x630.*?-->\n?', '', s, flags=re.S)
        s = re.sub(r'<meta name="twitter:card" content="[^"]*">', '<meta name="twitter:card" content="summary_large_image">', s)
        img = ('<meta property="og:image" content="%s">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
               '<meta property="og:image:alt" content="Praise Koobee: operational excellence and strategy execution">\n') % OG
        s = re.sub(r'<meta property="og:image:(?:width|height|alt)" content="[^"]*">\n?', '', s)
        s = re.sub(r'<meta property="og:image" content="[^"]*">\n?', '', s)
        s = s.replace('<meta property="og:type"', img + '<meta property="og:type"', 1)
        s = re.sub(r'<meta name="twitter:image" content="[^"]*">\n?', '', s)
        s = re.sub(r'(<meta name="twitter:card"[^>]*>)', r'\1\n<meta name="twitter:image" content="%s">' % OG, s, count=1)
    elif 'noindex' not in s:
        if '<meta name="robots"' in s: s = s.replace('<meta name="robots" content="index, follow', '<meta name="robots" content="noindex, follow', 1)
        else: s = s.replace('</title>', '</title>\n<meta name="robots" content="noindex, follow">', 1)
    s = re.sub(r'<script type="application/ld\+json" data-pk="seo">.*?</script>\n', '', s, flags=re.S)
    extra = ''
    if u != '/' and not redirect and 'BreadcrumbList' not in s:
        extra += ld({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + a} for i, (n, a) in enumerate(crumbs(u, s))]})
    if u == '/':
        extra += ld({'@context': 'https://schema.org', '@type': 'WebSite', 'name': 'Praise Koobee', 'url': SITE + '/', 'inLanguage': 'en-CA'})
    if u == '/about/':
        extra += ld({'@context': 'https://schema.org', '@type': 'AboutPage', 'url': SITE + '/about/', 'mainEntity': {
            '@type': 'Person', 'name': 'Praise Koobee', 'jobTitle': 'Operational Excellence Leader',
            'sameAs': ['https://www.linkedin.com/in/praisekoobee/'],
            'memberOf': [{'@type': 'Organization', 'name': 'American Society for Quality'}, {'@type': 'Organization', 'name': 'Association of Professional Engineers and Geoscientists of Saskatchewan'}],
            'honorificSuffix': 'P.Eng.', 
            'address': {'@type': 'PostalAddress', 'addressLocality': 'Regina', 'addressRegion': 'SK', 'addressCountry': 'CA'}}})
    m = re.match(r'^/lean-sensei/([a-z0-9-]+)/$', u)
    if m and not redirect:
        dm = re.search(r'<meta name="description" content="(.*?)">', s, re.S)
        extra += ld({'@context': 'https://schema.org', '@type': 'Course', 'name': h1_text(s) or LABELS.get(m.group(1), m.group(1)),
                     'description': html.unescape(dm.group(1)) if dm else '', 'url': SITE + u,
                     'provider': {'@type': 'Person', 'name': 'Praise Koobee', 'url': SITE + '/about/'}, 'inLanguage': 'en-CA'})
    if u == '/library/qa/':
        qs = re.findall(r'<summary>(.*?)</summary><div class="qa-a">(.*?)</div></details>', s, re.S)
        txt = lambda x: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', x))).strip()
        if qs:
            extra += ld({'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
                {'@type': 'Question', 'name': txt(q), 'acceptedAnswer': {'@type': 'Answer', 'text': txt(a)}} for q, a in qs]})
    if extra: s = s.replace('</head>', extra + '</head>', 1)
    if s != o:
        open(p, 'w', encoding='utf-8').write(s); return True
    return False

print('seo: %d pages updated' % sum(process(p) for p in list(pages())))
open(os.path.join(ROOT, 'robots.txt'), 'w').write('User-agent: *\nAllow: /\n\nSitemap: %s/sitemap.xml\n' % SITE)

def lastmod(p):
    r = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', p], capture_output=True, text=True).stdout.strip()
    return r or None
rows = []
# Include standalone public helper guides as well as directory index pages.
# The path-specific SEO audit repairs missing tags without running this broad generator.
sitemap_pages = [os.path.join(d,f) for d,_,fs in os.walk(ROOT) for f in fs if f.endswith('.html')]
for p in sorted(sitemap_pages):
    s = open(p, encoding='utf-8').read()
    if re.search(r'<meta[^>]+http-equiv=["\']refresh', s, re.I) or re.search(r'<meta[^>]+name=["\']robots["\'][^>]+content=["\'][^"\']*noindex', s, re.I): continue
    u = urlof(p) if p.endswith('index.html') else '/' + os.path.relpath(p, ROOT).replace(os.sep, '/'); pr = '1.0' if u == '/' else ('0.9' if u.count('/') <= 2 else '0.7'); lm = lastmod(p)
    rows.append('  <url><loc>%s%s</loc>%s<priority>%s</priority></url>' % (SITE, u, '<lastmod>%s</lastmod>' % lm if lm else '', pr))
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + '\n'.join(rows) + '\n</urlset>\n')
print('sitemap: %d urls' % len(rows))
