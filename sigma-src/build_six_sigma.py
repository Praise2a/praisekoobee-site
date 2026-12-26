#!/usr/bin/env python3
"""Builds /six-sigma-sensei/ (library, four belt overviews, Green III.A lesson) from sigma-src/courses.py.
Chrome (head, menu, footer) is copied from /learning-hub/. Pages are noindex until Praise approves.
Run:  python3 -I sigma-src/build_six_sigma.py praisekoobee-github-pages
"""
import sys, os, re, json, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import courses as C
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
LAUNCH = [x for x in os.environ.get('SS_LAUNCH', '').split(',') if x]   # belts that are live; empty = private preview of everything
def live(bid): return (not LAUNCH) or bid in LAUNCH
OUT = os.path.join(ROOT, 'six-sigma-sensei')
E = html.escape
BASE = '/six-sigma-sensei/'
NOTICE = 'Six Sigma Sensei is an independent learning resource from Praise Koobee. These original practice questions are for study. ASQ does not sponsor or endorse this programme. Completion does not confer ASQ certification.'
DOMNAME = {'III': 'Measure Phase'}

def lesson_url(belt, dom, sec, les):
    return '%s%s/%s/%s/%s/' % (BASE, belt['slug'], C.section_slug(dom[1]), C.section_slug(sec[1]), les['slug'])

def model():
    """Authoritative tree: belts -> domains -> sections -> lessons."""
    out = []
    for b in C.BELTS:
        bd = dict(id=b['id'], name=b['name'], slug=b['slug'], url=BASE + b['slug'] + '/', domains=[])
        for i, dom in enumerate(b['domains']):
            secs = []
            for (code, title, src) in C.OTHER_SECTIONS.get((b['id'], dom[0]), []):
                ls = []
                for l in C.LESSONS.get((b['id'], dom[0], code), []):
                    ls.append(dict(id=l['id'], title=l['title'], level=l['level'], minutes=l['minutes'], summary=l['summary'], url=lesson_url(b, dom, (code, title, src), l)))
                secs.append(dict(code=code, title=title, src=src, lessons=ls))
            if b['id'] in ('green', 'black', 'master'):
                for (code, title, src) in {'green': C.GREEN_SECTIONS, 'black': C.BLACK_SECTIONS, 'master': C.MASTER_SECTIONS}[b['id']][dom[0]]:
                    ls = []
                    sec = (code, title, src)
                    for l in C.LESSONS.get((b['id'], dom[0], code), []) if code else []:
                        ls.append(dict(id=l['id'], title=l['title'], level=l['level'], minutes=l['minutes'], summary=l['summary'], url=lesson_url(b, dom, sec, l)))
                    secs.append(dict(code=code, title=title, src=src, lessons=ls))
            bd['domains'].append(dict(roman=dom[0], name=dom[1], alloc=b['alloc'][i], insert=b['insert'][i], sections=secs))
        out.append(bd)
    return out

M = model()
def belt(bid): return [b for b in C.BELTS if b['id'] == bid][0]
def mbelt(bid): return [b for b in M if b['id'] == bid][0]

src = open(os.path.join(ROOT, 'learning-hub', 'index.html'), encoding='utf-8').read()
HEAD_END = src.find('<main id="main">'); TAIL = src[src.find('</main>'):]
HEAD0 = src[:HEAD_END]
TAIL = re.sub(r'<script src="/(?:funnel3d|hub-search)\.js"[^>]*></script>\n?', '', TAIL)
TAIL = TAIL.replace('<script src="/theme.js"></script>', '<script src="/theme.js"></script>\n<script src="%sss-data.js"></script>\n<script src="%sss.js"></script>' % (BASE, BASE))

def page(title, desc, path, route, main, body_attr, extra=''):
    import unisup; main = unisup.convert(main.replace('%%', '%'))  # no literal %% from an unformatted string; real sup and sub instead of tiny Unicode ones
    h = HEAD0
    h = re.sub(r'<title>.*?</title>', '<title>%s</title>' % E(title), h, flags=re.S)
    for pat in ['<meta name="description" content="', '<meta property="og:title" content="', '<meta name="twitter:title" content="', '<meta property="og:description" content="', '<meta name="twitter:description" content="']:
        v = title if 'title' in pat else desc
        h = re.sub('(' + re.escape(pat) + ')[^"]*', lambda m: m.group(1) + E(v), h)
    h = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + 'https://praisekoobee.com' + path, h)
    h = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + 'https://praisekoobee.com' + path, h)
    if LAUNCH and any(path.endswith('/%s/' % x) for x in ('manual', 'workbook', 'facilitator-guide')): h = h.replace('content="index, follow, max-snippet:-1, max-image-preview:large"', 'content="noindex, follow"')
    if not LAUNCH: h = h.replace('content="index, follow, max-snippet:-1, max-image-preview:large"', 'content="noindex, nofollow"')
    h = re.sub(r'<script type="application/ld\+json" data-pk="seo">.*?</script>\n?', '', h, flags=re.S)
    h = h.replace('data-route="learning-hub"', 'data-route="six-sigma-sensei" data-ss="%s"' % body_attr)
    h = h.replace('</head>', '<link rel="stylesheet" href="%sss.css">\n</head>' % BASE)
    return h + '<main id="main">\n' + main + '\n' + TAIL.replace('</body>', extra + '</body>')

def crumb(parts):
    return '<nav class="ss-crumb" aria-label="Breadcrumb">' + ' / '.join('<a href="%s">%s</a>' % (u, E(t)) if u else '<span aria-current="page">%s</span>' % E(t) for t, u in parts) + '</nav>'

SAVE = '<div data-ss-save></div><div id="ss-textbox" hidden></div>'

# ---------------------------------------------------------------- library
def build_library():
    rows = ''
    for b in C.BELTS:
        mb = mbelt(b['id'])
        if not live(b['id']):
            rows += '<div class="ss-belt" data-belt-row="%s"><span class="ss-mark %s" style="--bc:%s" aria-hidden="true"></span><div><h2>%s</h2><p class="ss-role">%s</p></div><dl><div><dt>Final work product</dt><dd>%s</dd></div><div><dt>Domains</dt><dd>%d</dd></div></dl><div class="ss-act"><span class="ss-prep">In preparation</span></div></div>' % (b['id'], b['id'], b['colour'], E(b['name']), E(b['role']), E(b['product']), len(b['domains']))
            continue
        rows += '''<div class="ss-belt" data-belt-row="%s">
  <span class="ss-mark %s" style="--bc:%s" aria-hidden="true"></span>
  <div><h2><a href="%s">%s</a></h2><p class="ss-role">%s</p></div>
  <dl><div><dt>Final work product</dt><dd>%s</dd></div><div><dt>Domains</dt><dd>%d</dd></div><div><dt>Saved progress</dt><dd data-progress>No lessons released yet</dd></div></dl>
  <div class="ss-act"><a class="btn btn-solid ss-sm" data-go href="%s">Start</a><small>%s</small></div>
</div>''' % (b['id'], b['id'], b['colour'], mb['url'], E(b['name']), E(b['role']), E(b['product']), len(b['domains']), mb['url'],
             ('Lessons, project and practice exams' if LAUNCH else 'First lesson released') if any(s['lessons'] for d in mb['domains'] for s in d['sections']) else 'Course outline only so far')
    comp = '<table><thead><tr><th scope="col">Belt</th><th scope="col">Prerequisites</th><th scope="col">Maths expected</th><th scope="col">Project demand</th><th scope="col">Audience</th></tr></thead><tbody>' + ''.join(
        '<tr><th scope="row">%s</th><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % (E(b['name']), E(b['prereq']), E(b['maths']), E(b['project']), E(b['audience'])) for b in C.BELTS) + '</tbody></table>'
    main = '''<header class="pk-page"><div class="wrap">
  %s
  <p class="eyebrow">Learning Hub &middot; Curriculum</p>
  <h1>Six Sigma <em>Sensei</em></h1>
  <p class="lede">Choose the work you want to lead.</p>
  <p class="ss-note" style="margin-top:14px">Four courses, each ending in a work product you can explain to a supervisor. No belt requires another first. %s</p>
  <p class="ss-note"><b>Notice.</b> %s</p>
</div></header>
<section class="pk-sec first"><div class="wrap">
  <div class="ss-row" style="justify-content:space-between"><h2 style="font-size:1.6rem">The four courses</h2><button type="button" class="btn btn-ghost ss-sm" id="ss-compare-toggle" aria-expanded="false" aria-controls="ss-compare">Compare belts</button></div>
  <div id="ss-compare" class="ss-comp" hidden>%s</div>
  <div class="ss-lib">%s</div>
  <div style="margin-top:28px">%s</div>
</div></section>''' % (crumb([('Learning Hub', '/learning-hub/'), ('Six Sigma Sensei', None)]), E(('%s open now.%s' % (' and '.join(n for i, n in (('yellow', 'Yellow Belt'), ('green', 'Green Belt'), ('black', 'Black Belt'), ('master', 'Master Black Belt')) if i in LAUNCH) + (' is' if len(LAUNCH) == 1 else ' are'), (lambda pend: (' %s being written and will open one at a time, each when its lessons, project, materials and question bank are finished.' % (' and '.join(pend) + (' is' if len(pend) == 1 else ' are'))) if pend else '')([n for i, n in (('green', 'Green Belt'), ('black', 'Black Belt'), ('master', 'Master Black Belt')) if i not in LAUNCH]))) if LAUNCH else 'This is a preview: one Green Belt lesson is released so far, and the rest of each outline is marked as in preparation.'), E(NOTICE), comp, rows, SAVE)
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(page('Six Sigma Sensei | Yellow, Green, Black and Master Black Belt training', 'Independent Six Sigma training for four belts, with worked lessons, practice and a work product for each. Preview.', BASE, 'ss', main, 'library'))

# ---------------------------------------------------------------- overview
def tree_html(b):
    mb = mbelt(b['id']); h = ''
    for d in mb['domains']:
        secs = ''
        for s in d['sections']:
            code = ('%s.%s' % (d['roman'], s['code'])) if s['code'] else ''
            ls = ''
            for l in s['lessons']:
                ls += '<li data-lesson="%s" data-search="%s"><a href="%s">%s</a><span class="ss-lv">%s &middot; about %d min</span><span data-status>Not started</span></li>' % (l['id'], E((code + ' ' + l['title'] + ' ' + s['title']).lower()), l['url'], E(l['title']), E(l['level']), l['minutes'])
            secs += '<div class="ss-sect" data-search="%s"><h3>%s%s</h3><p class="ss-src">%s</p>%s%s</div>' % (E((code + ' ' + s['title'] + ' ' + s['src']).lower()), ('<b>%s</b>' % code) if code else '', E(s['title']), E(s['src']),
                ('<ul class="ss-les">%s</ul>' % ls) if ls else '', '' if ls else '<p class="ss-prep">Lessons in preparation.</p>')
        if not secs: secs = '<p class="ss-prep">Topic outline in preparation. The domain name and the practice allocation come from the course brief; the detailed topics will be checked against the source handbook before they are listed.</p>'
        h += '<details class="ss-dom" id="dom-%s" data-search="%s"><summary><span class="ss-rn">%s</span><span class="ss-dn">%s</span><span class="ss-ds" data-dom-state>In preparation</span></summary><div class="ss-dbody">%s</div></details>' % (
            d['roman'].lower(), E((d['roman'] + ' ' + d['name']).lower()), d['roman'], E(d['name']), secs)
    return h


def card_info(bid, l):
    """Objective, calculation labels, practice caption and key terms for one lesson card, read from the course data."""
    import green_course, black_course, yellow_course, master_course
    mod = {'yellow': yellow_course, 'green': green_course, 'black': black_course, 'master': master_course}.get(bid)
    c = mod.content(l['id']) if mod else None
    info = dict(hook=l.get('summary', ''), objective='', calcs=[], practise='', terms=[])
    if c:
        info['objective'] = re.sub(r'<[^>]+>', '', c.get('objective', ''))
        for n in (c.get('nums') or []):
            m = re.match(r'<p>(.*?)\s*<input', n)
            if m: info['calcs'].append(html.unescape(re.sub(r'\s*\([^)]*\)\s*$', '', re.sub(r'<[^>]+>', '', m.group(1)))))
        f = c.get('form') or {}
        info['practise'] = f.get('caption', '')
        info['terms'] = [a for a, _ in (c.get('terms') or [])]
    else:
        import lessons2
        fn = {'yellow.i-a.variation-customer': lessons2.yellow, 'black.vii.interaction': lessons2.black, 'master.iii.pb3-portfolio': lessons2.master}.get(l['id'])
        if fn:
            t = fn()['try_']
            info['calcs'] = [html.unescape(re.sub(r'\s*:?\s*$', '', re.sub(r'\s*\([^)]*\)\s*:?\s*$', '', m))) for m in re.findall(r'<p>([^<]{5,140}?)\s*<input type="number"', t)]
            info['objective'] = l.get('summary', '')
    return info

def catalogue_html(b):
    mb = mbelt(b['id']); cards = ''; pills = ''; n = 0; prep = []
    for d in mb['domains']:
        dl = [(s, l) for s in d['sections'] for l in s['lessons']]
        if not dl:
            prep.append('%s. %s' % (d['roman'], d['name'])); continue
        pills += '<button type="button" aria-pressed="false" data-dom="%s">%s %s</button>' % (d['roman'], d['roman'], E(d['name']))
        for s, l in dl:
            n += 1; code = ('%s.%s' % (d['roman'], s['code'])) if s['code'] else d['roman']; info = card_info(b['id'], l)
            chips = ''.join('<li>%s</li>' % E(t) for t in info['terms'][:3])
            det = ''
            if info['objective']: det += '<div><h4>Objective</h4><p>%s</p></div>' % E(info['objective'])
            if info['calcs']: det += '<div><h4>You will calculate</h4><ul>%s</ul></div>' % ''.join('<li>%s</li>' % E(x) for x in info['calcs'][:6])
            if info['practise']: det += '<div><h4>You will practise</h4><ul><li>%s</li></ul></div>' % E(info['practise'].rstrip('.'))
            if info['terms']: det += '<div><h4>Key terms</h4><ul>%s</ul></div>' % ''.join('<li>%s</li>' % E(x) for x in info['terms'])
            srch = ' '.join([code, l['title'], s['title'], d['name'], info['hook'], info['objective'], ' '.join(info['terms']), ' '.join(info['calcs'])]).lower()
            cards += CARD % (l['id'], d['roman'], E(srch), n, l['minutes'], E(code), E(s['title']), l['url'], E(l['title']), E(info['hook']),
                ('<ul class="lsx-chips" aria-label="Key terms">%s</ul>' % chips) if chips else '',
                ('<details class="lsx-more"><summary>What is inside</summary><div class="lsx-det">%s</div></details>' % det) if det else '', E(l['level']), l['url'])
    bar = ('<div id="ssx-top" style="scroll-margin-top:90px"></div><div class="lsx-bar" role="search"><input id="ssx-q" type="search" placeholder="Search a lesson, term or tool" aria-label="Search lessons">'
           '<div class="lsx-tabs" id="ssx-tabs" role="group" aria-label="Filter by section"><button type="button" aria-pressed="true" data-dom="">All</button>%s</div><span class="lsx-count" id="ssx-count" aria-live="polite">%d lessons</span></div>') % (pills, n)
    tail = '<p class="lsx-none" id="ssx-none" role="status">No lesson matches. Clear the search or choose All.</p>'
    if prep: tail += '<p class="ss-note">In preparation: %s.</p>' % E('; '.join(prep))
    return bar + '<div class="lsx-grid" id="ssx-grid">' + cards + '</div>' + tail, n

CARD = """<article class="lsx-card" data-lesson="%s" data-dom="%s" data-search="%s">
<div class="lsx-top"><span class="lsx-num">%02d</span><span class="lsx-fmt">Lesson &middot; %d min</span></div>
<p class="lsx-track">%s &middot; %s</p>
<h3><a href="%s">%s</a></h3>
<p class="lsx-hook">%s</p>
%s
%s
<p class="lsx-stat"><span data-status>Not started</span> &middot; %s level</p>
<a class="lsx-go" href="%s" tabindex="-1" aria-hidden="true">Open the lesson &rarr;</a>
</article>"""

def build_overview(b):
    mb = mbelt(b['id']); n_les = sum(len(s['lessons']) for d in mb['domains'] for s in d['sections'])
    CATALOGUE, n_cards = catalogue_html(b)
    n_sec = len([d for d in mb['domains'] if any(s['lessons'] for s in d['sections'])])
    FACTS = '<div><b>%d</b><span>lessons with worked examples, practice steps and a check</span></div><div><b>%d</b><span>questions in each full practice exam</span></div><div><b>%d</b><span>sections of the outline, from %s to %s</span></div>' % (n_cards, sum(b['alloc']), n_sec, E(mb['domains'][0]['name']), E(mb['domains'][-1]['name']))
    dom_rows = ''.join('<tr><th scope="row">%s. %s</th><td>%d</td></tr>' % (d['roman'], E(d['name']), d['alloc']) for d in mb['domains'])
    main = '''<header class="pk-page"><div class="wrap" style="--bc:%s">
  %s
  <div class="lsx-hero"><div><p class="eyebrow">%s</p><h1>%s</h1><p class="lede" style="margin-top:8px">%s</p>
    <div class="lsx-actions"><a class="btn btn-solid" id="ss-resume" href="#curriculum">Resume lesson</a><a class="btn btn-ghost" href="#ssx-top">Browse all lessons</a></div></div>
    <div class="lsx-facts" aria-label="At a glance">%s</div></div>
  <div class="ss-meter"><p id="ss-prog" aria-live="polite">&nbsp;</p><div class="ss-track" aria-hidden="true"><i id="ss-bar"></i></div></div>
  <nav class="ss-jump" aria-label="On this page"><a href="#overview">Overview</a><a href="#preparation">Preparation</a><a href="#curriculum">Curriculum</a><a href="#practice">Practice</a><a href="#project">Project</a><a href="#resources">Resources</a></nav>
</div></header>
<div class="wrap" style="--bc:%s">
<section class="ss-sec" id="overview" aria-labelledby="h-ov"><div class="ss-two"><div>
  <h2 id="h-ov">Who this is for and what you will deliver</h2>
  <p><b>Audience.</b> %s</p><p><b>Role after the course.</b> %s</p><p><b>Final work product.</b> %s</p>
  <p class="ss-note">Source and alignment: the outline follows the structure of %s. The section codes, topics and practice counts follow the public ASQ certification outline for this belt, which was compared with the lessons when the course was built. This is an independent course: ASQ does not sponsor or endorse it, it does not confer certification, and it makes no claim of alignment with any exam.</p></div>
  <aside class="ss-side"><h3>Your next task</h3><div id="ss-next"></div>%s</aside></div></section>
<section class="ss-sec" id="preparation" aria-labelledby="h-pr"><h2 id="h-pr">Prior knowledge</h2>
  <p><b>Before you start.</b> %s</p><p><b>Maths expected.</b> %s</p>
  <p class="ss-note">An optional diagnostic with remediation links is planned. It is not built yet, so nothing here tests your prior knowledge.</p></section>
<section class="ss-sec" id="curriculum" aria-labelledby="h-cu"><h2 id="h-cu">Curriculum</h2>
  <p class="ss-note">One list drives this page, the lesson menu and your progress. Open a card for the lesson, or use "What is inside" to see what you will calculate first. Codes such as III.A are the section codes of the public ASQ outline for this belt. Released lessons: %d.</p>
  %s</section>
<section class="ss-sec" id="practice" aria-labelledby="h-pa"><h2 id="h-pa">Practice</h2>
  <p>Each full practice attempt draws %d single-best-answer questions, spread over the domains like this. The counts follow the number of scored questions per topic in the public certification outline for this belt. This is practice for study, not an official or equivalent exam.</p>
  <table class="ss-tab"><caption class="ss-hide">Practice allocation</caption><thead><tr><th scope="col">Domain</th><th scope="col">Questions per attempt</th></tr></thead><tbody>%s</tbody></table>
  <div class="ss-callout"><p>%s</p><p><a class="btn btn-solid ss-sm" href="%spractice/">%s</a></p></div>
  <p class="ss-note"><b>Notice.</b> %s</p></section>
<section class="ss-sec" id="project" aria-labelledby="h-pj"><h2 id="h-pj">Project</h2><p>%s</p>
  <p class="ss-note">Project work is kept separate from practice scores. Rubrics and a model submission are planned.</p></section>
<section class="ss-sec" id="resources" aria-labelledby="h-rs"><h2 id="h-rs">Resources</h2>
  <ul><li>Reference for outline and coverage: %s.</li><li><a href="/library/glossary/">Glossary</a> and <a href="/library/templates/">templates</a> already on this site.</li></ul>
  <p class="ss-note">Handbooks are used as references for coverage only. Nothing in these courses is copied from them. For application, eligibility and fees for any ASQ certification, go to ASQ's own site.</p>
  <div style="margin:16px 0 40px">%s</div></section>
</div>''' % (b['colour'], crumb([('Learning Hub', '/learning-hub/'), ('Six Sigma Sensei', BASE), (b['name'], None)]), 'Course overview', E(b['name']), E(b['tag']), FACTS, b['colour'], E(b['audience']), E(b['role']), E(b['product']), E(b['source']),
              '<p class="ss-dim" style="font-size:.84rem;margin-top:14px">Lessons are saved on this device.</p>', E(b['prereq']), E(b['maths']), n_les, CATALOGUE, sum(b['alloc']), dom_rows, ((('The Green Belt bank holds %d original questions, enough for three full 100-question attempts in a row without a repeat. The arithmetic in each was recomputed by code and duplicates were checked, but no one other than the author has reviewed them yet, and the difficulty labels are provisional.' % len(__import__('bank_green_all').ITEMS)) if LAUNCH else 'A draft bank is being written; it is machine-checked only.') if b['id'] == 'green' else ((('The Yellow Belt bank holds %d original questions, enough for three full 80-question attempts in a row without a repeat. The arithmetic in each was recomputed by code and duplicates were checked, but no one other than the author has reviewed them yet, and the difficulty labels are provisional.' % len(__import__('bank_yellow').ITEMS)) if LAUNCH else 'A draft bank is being written in batches and is machine-checked only. A full practice attempt cannot be drawn until every domain has enough questions, and the practice page says so.') if b['id'] == 'yellow' else ((('The Black Belt bank holds %d original questions, enough for three full 150-question attempts in a row without a repeat. The arithmetic in each was recomputed by code and duplicates were checked, but no one other than the author has reviewed them yet, and the difficulty labels are provisional.' % len(__import__('bank_black_all').ITEMS)) if LAUNCH else 'A draft bank is being written; it is machine-checked only.') if b['id'] == 'black' else 'No questions are released for this belt yet. The practice page shows an empty state until they have been written and checked.'))), mb['url'], 'Open practice', E(NOTICE),
              E(b['product']) + ' Details are being written.' if b['id'] != 'green' else E(b['product']) + ' The Define-to-Control capstone brief is being written; the Measure-phase exercise in lesson III.A is the first piece of evidence you will keep.', E(b['source']), SAVE)
    dom_rows  # noqa
    if b['id'] == 'yellow':
        main = main.replace('An optional diagnostic with remediation links is planned. It is not built yet, so nothing here tests your prior knowledge.', 'An optional eight-question check with links to the lessons that revisit each skill is on the <a href="%syellow-belt/start-here/">Start here</a> page, with the study plan. Nothing is stored.' % BASE)
        main = main.replace('Project work is kept separate from practice scores. Rubrics and a model submission are planned.', 'Project work is kept separate from practice scores. The <a href="%syellow-belt/project/">project page</a> has the brief, the 100-point rubric, a model submission and a borderline one with feedback.' % BASE)
        main = main.replace('<li><a href="/library/glossary/">Glossary</a>', '<li>Course materials: <a href="%syellow-belt/start-here/">Start here</a>, <a href="%syellow-belt/project/">project</a>, <a href="%syellow-belt/facilitator-guide/">facilitator guide</a>, <a href="%syellow-belt/reference/">formulas and glossary</a>, <a href="%syellow-belt/manual/">printable manual</a>, <a href="%syellow-belt/workbook/">printable workbook</a>, and the <a href="%syellow-belt/data/prairie-works-shipments.csv" download>simulated shipment data</a>.</li><li><a href="/library/glossary/">Glossary</a>' % ((BASE,) * 7))
    if b['id'] == 'green':
        main = main.replace('An optional diagnostic with remediation links is planned. It is not built yet, so nothing here tests your prior knowledge.', 'There is no prior-knowledge test for this belt. The <a href="%sgreen-belt/start-here/">Start here</a> page has the study plan.' % BASE)
        main = main.replace('Project work is kept separate from practice scores. Rubrics and a model submission are planned.', 'Project work is kept separate from practice scores. The <a href="%sgreen-belt/project/">project page</a> has the brief, the 100-point rubric, a model submission and a borderline one with feedback.' % BASE)
        main = main.replace('The Define-to-Control capstone brief is being written; the Measure-phase exercise in lesson III.A is the first piece of evidence you will keep.', 'The capstone project runs from Define to Control, and the Measure-phase exercise in lesson III.A is the first piece of evidence you will keep.')
        main = main.replace('<li><a href="/library/glossary/">Glossary</a>', '<li>Course materials: <a href="%sgreen-belt/start-here/">Start here</a>, <a href="%sgreen-belt/project/">project</a>, <a href="%sgreen-belt/facilitator-guide/">facilitator guide</a>, <a href="%sgreen-belt/reference/">formulas and glossary</a>, <a href="%sgreen-belt/manual/">printable manual</a>, <a href="%sgreen-belt/workbook/">printable workbook</a>, and the <a href="%sgreen-belt/data/late-shipments.csv" download>simulated late-shipments data</a>.</li><li><a href="/library/glossary/">Glossary</a>' % ((BASE,) * 7))
    if b['id'] == 'black':
        main = main.replace('An optional diagnostic with remediation links is planned. It is not built yet, so nothing here tests your prior knowledge.', 'There is no prior-knowledge test for this belt. The <a href="%sblack-belt/start-here/">Start here</a> page has the study plan.' % BASE)
        main = main.replace('Project work is kept separate from practice scores. Rubrics and a model submission are planned.', 'Project work is kept separate from practice scores. The <a href="%sblack-belt/project/">project page</a> has the brief, the 100-point rubric, a model submission and a borderline one with feedback.' % BASE)
        main = main.replace('The Define-to-Control capstone brief is being written; the Measure-phase exercise in lesson III.A is the first piece of evidence you will keep.', 'The capstone project runs from Define to Control, and the Measure-phase exercise in lesson III.A is the first piece of evidence you will keep.')
        main = main.replace('<li><a href="/library/glossary/">Glossary</a>', '<li>Course materials: <a href="%sblack-belt/start-here/">Start here</a>, <a href="%sblack-belt/project/">project</a>, <a href="%sblack-belt/facilitator-guide/">facilitator guide</a>, <a href="%sblack-belt/reference/">formulas and glossary</a>, <a href="%sblack-belt/manual/">printable manual</a>, <a href="%sblack-belt/workbook/">printable workbook</a>, and the <a href="%sblack-belt/data/late-shipments.csv" download>simulated late-shipments data</a>.</li><li><a href="/library/glossary/">Glossary</a>' % ((BASE,) * 7))
    if b['id'] == 'master':
        main = main.replace('An optional diagnostic with remediation links is planned. It is not built yet, so nothing here tests your prior knowledge.', 'There is no prior-knowledge test for this belt. The <a href="%smaster-black-belt/start-here/">Start here</a> page has the study plan.' % BASE)
        main = main.replace('Project work is kept separate from practice scores. Rubrics and a model submission are planned.', 'Project work is kept separate from practice scores. The <a href="%smaster-black-belt/project/">performance tasks page</a> has the four tasks with a rubric for each.' % BASE)
        main = main.replace('<li><a href="/library/glossary/">Glossary</a>', '<li>Course materials: <a href="%smaster-black-belt/start-here/">Start here</a>, <a href="%smaster-black-belt/project/">performance tasks</a>, <a href="%smaster-black-belt/facilitator-guide/">facilitator guide</a>, <a href="%smaster-black-belt/reference/">formulas and glossary</a>, <a href="%smaster-black-belt/manual/">manual</a> and <a href="%smaster-black-belt/workbook/">workbook</a>.</li><li><a href="/library/glossary/">Glossary</a>' % ((BASE,) * 6), 1)
    main = main.replace(' Details are being written.', '')
    d = os.path.join(OUT, b['slug']); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page('%s | Six Sigma Sensei' % b['name'], '%s: %s' % (b['name'], b['role']), mb['url'], 'ss', main, 'overview:' + b['id']))

# ---------------------------------------------------------------- practice
def build_practice(b):
    mb = mbelt(b['id']); has = b['id'] in ('green', 'yellow', 'black', 'master')
    main = '''<header class="pk-page"><div class="wrap" style="--bc:%s">
  %s
  <p class="eyebrow">Practice</p><h1>%s practice</h1>
  <p class="lede" style="margin-top:8px">Questions drawn without repeating recent ones, scored by domain.</p>
</div></header>
<div class="wrap" style="--bc:%s;padding-bottom:60px"><section class="ss-sec" style="border:0"><div id="ssp-root"><p>Loading practice. This page needs JavaScript.</p></div>%s</section></div>''' % (
        b['colour'], crumb([('Learning Hub', '/learning-hub/'), ('Six Sigma Sensei', BASE), (b['name'], mb['url']), ('Practice', None)]), E(b['name']), b['colour'], '')
    d = os.path.join(OUT, b['slug'], 'practice'); os.makedirs(d, exist_ok=True)
    extra = '<script src="%sss-engine.js"></script>\n%s<script src="%sss-practice.js"></script>\n' % (BASE, ('<script src="%sbank-' + b['id'] + '.js"></script>\n') % BASE if has else '', BASE)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page('%s practice | Six Sigma Sensei' % b['name'], 'Practice questions for the %s course, drawn by domain without repeating recent questions. Preview.' % b['name'], mb['url'] + 'practice/', 'ss', main, 'practice:' + b['id'], extra))

# ---------------------------------------------------------------- lesson
def opts(name, items):
    return ''.join('<label><input type="radio" name="%s" value="%s"> %s</label>' % (name, v, E(t)) for v, t in items)

def q(i, text, items, key, expl):
    return '<fieldset class="ss-q" data-q="q%d" data-key="%s"><legend>%d. %s</legend>%s<p class="ss-qfb" role="status" aria-live="polite"></p>%s</fieldset>' % (
        i, key, i, E(text), ''.join('<label><input type="radio" name="q%d" value="%s"> %s</label>' % (i, v, E(t)) for v, t in items),
        ''.join('<span hidden data-e="%s">%s</span>' % (v, E(e)) for v, e in expl.items()))

def add_lnav(main, mb, lid):
    """Back to course and Next lesson at the top and the bottom of a lesson page (Praise, 2026-12-26)."""
    order = [l for d in mb['domains'] for sct in d['sections'] for l in sct['lessons']]
    i = [k for k, l in enumerate(order) if l['id'] == lid][0]
    course = mb['url'] + '#curriculum'
    if i + 1 < len(order):
        nx = order[i + 1]
        nxt = '<a class="btn btn-solid ss-sm" href="%s">Next lesson &rarr;<span class="ss-lnav-t">%s</span></a>' % (nx['url'], E(nx['title']))
    else:
        nxt = '<a class="btn btn-solid ss-sm" href="%spractice/">Practice exam &rarr;</a>' % mb['url']
    top = '<div class="ss-lnav"><a class="btn btn-ghost ss-sm" href="%s">&larr; Back to course</a>%s</div>' % (course, nxt)
    a = '<div class="ss-main">'
    assert main.count(a) == 1
    main = main.replace(a, a + top, 1)
    f = '<div class="ss-foot"><a class="btn btn-ghost ss-sm" href="%s">Back to course</a>' % course
    assert main.count(f) == 1
    return main.replace(f, '<div class="ss-foot"><a class="btn btn-ghost ss-sm" href="%s">Back to course</a>%s' % (course, nxt), 1)

def build_lesson():
    b = belt('green'); mb = mbelt('green'); dom = b['domains'][2]
    les = C.LESSONS[('green', 'III', 'A')][0]
    url = [l for d in mb['domains'] for s in d['sections'] for l in s['lessons'] if l['id'] == C.LESSON_ID][0]['url']
    toc = '<ol>'
    for d in mb['domains']:
        cur = d['roman'] == 'III'
        toc += '<li%s><span>%s&ensp;%s</span>' % (' class="cur"' if cur else '', d['roman'], E(d['name']))
        if cur:
            toc += '<ol>'
            for s in d['sections']:
                c = ('%s.%s' % (d['roman'], s['code'])) if s['code'] else ''
                if s['lessons']:
                    toc += '<li class="cur"><span>%s&ensp;%s</span><ol>%s</ol></li>' % (c, E(s['title']), ''.join('<li data-lesson="%s"><a href="%s">%s</a><small data-status>Not started</small></li>' % (l['id'], l['url'], E(l['title'])) for l in s['lessons']))
                else:
                    toc += '<li><span>%s</span><small>Lessons in preparation</small></li>' % E(s['title'])
            toc += '</ol>'
        toc += '</li>'
    toc += '</ol>'
    pal_note = 'Simulated data from the fictional manufacturer Prairie Works.'
    learn = '''<section role="tabpanel" id="p-learn" data-step="learn" aria-labelledby="t-learn" class="ss-panel">
<h2>Where does an incomplete shipment escape?</h2>
<p class="ss-sim">%s</p>
<p>A customer reports that a shipment of steel tube arrived without its inspection record. The written release procedure at Prairie Works says every order is packed, its inspection record is verified, and then the shipment is released. You are asked to stop it happening again. You could retrain the packers, add a sign-off line, or first find out whether the procedure is followed.</p>
<fieldset class="ss-q"><legend>Predict before you read on: what would you do first?</legend>
%s<p id="ss-pred-msg" class="ss-qfb" role="status"></p><button type="button" class="btn btn-ghost ss-sm" id="ss-reveal">Reveal</button></fieldset>
<div id="ss-revealed" hidden class="ss-callout"><p>Finding out what happens now comes first. Retraining assumes people are not following a step that exists. A new sign-off line assumes the old check was in place. Neither is known yet. Your answer is not scored; the habit is what matters.</p></div>
<h3>Objective</h3>
<p class="ss-obj">By the end you can draw the route an order actually took, compare it with the written procedure, name the step that was skipped, propose a decision point that closes the gap, and say what one observation cannot tell you. The aligned source objective sits at the Create level, so the check at the end is a work product, not a quiz.</p>
<h3>Why the tool matters, and when it fails</h3>
<p>A written procedure is a claim about how work is done. A process map is a picture of the route work takes. Drawing both, side by side, shows the gap. The map fails when it is drawn from memory, from the manager\u2019s view, or from the procedure itself. It also fails when one observation is read as typical.</p>
<h3>The idea in plain language</h3>
<ul><li><b>Procedure:</b> the written steps. It says what should happen.</li><li><b>Work instruction:</b> the detail of one step, such as how to check a record.</li><li><b>Observed map:</b> the route a real order took, from watching or from records.</li><li><b>Decision point:</b> a question with an exit for each answer, such as \u201cRecord complete?\u201d</li><li><b>Hold:</b> a place where work waits until a condition is met.</li></ul>
<figure class="ss-fig"><div data-map="pack,verify,release" data-title="Written procedure"></div><figcaption>The written procedure: pack, verify the inspection record, release. Text version: three steps in a straight line.</figcaption></figure>
<h3>Three maps, not one</h3>
<p>Keep three apart. The <b>documented</b> map is the procedure. The <b>observed</b> map is what happened. The <b>proposed</b> map is what you want to happen. Improvement starts at the difference between the first two. If you draw only the proposed map, you cannot show anyone what changed.</p>
<p class="ss-acts"><a class="btn btn-solid ss-sm" href="#example" data-goto="example">Next: worked example</a></p></section>''' % (pal_note, opts('pred', [('retrain', 'Retrain the packers.'), ('signoff', 'Add a sign-off line to the procedure.'), ('observe', 'Find out what happens to real orders today.')]))
    example = '''<section role="tabpanel" id="p-example" data-step="example" aria-labelledby="t-example" class="ss-panel" hidden>
<h2>A second setting: delayed invoices</h2>
<p class="ss-sim">Simulated data, fictional accounts payable team.</p>
<p>The written procedure for paying supplier invoices is: receive, match to the purchase order, approve, schedule payment. Suppliers complain that payments are late. A first reading of the procedure suggests approval is the slow step.</p>
<p>An analyst follows six invoices for a week and records what happened. Two invoices received on Friday, both under CAD 500, went straight from receipt to approval. Finance later returned both for a mismatch, and each then went back to the match step.</p>
<figure class="ss-fig"><div data-map="inv_receive,inv_approve!,inv_return,inv_match,inv_approve,inv_pay" data-title="Observed route of one Friday invoice"></div><figcaption>Observed route of one Friday invoice. Text version: receive, approve (skipped the match), returned by Finance, match, approve again, schedule payment.</figcaption></figure>
<h3>The realistic mistake</h3>
<p>Mapping the procedure alone would put the delay in approval. The observed map puts it in a skipped match step followed by a loop back. A fix aimed at approval time would not have touched it.</p>
<h3>The correction</h3>
<p>Propose a decision point after receipt: \u201cPurchase order found?\u201d Yes goes to match and approve. No goes to a hold with a named owner. Then state the limit: two of six tracked invoices in one week cannot say how often the shortcut happens. A count over a defined period can.</p>
<p class="ss-acts"><a class="btn btn-solid ss-sm" href="#try" data-goto="try">Next: try it</a></p></section>'''
    log = '''<table class="ss-log"><caption>Observation log, one afternoon, six orders (simulated)</caption><thead><tr><th scope="col">Time</th><th scope="col">Order</th><th scope="col">What was observed</th></tr></thead><tbody>
<tr><td>09:40</td><td>PW-1041</td><td>Pack, verify inspection record (found), release</td></tr>
<tr><td>11:15</td><td>PW-1043</td><td>Pack, verify inspection record (found), release</td></tr>
<tr><td>13:05</td><td>PW-1046</td><td>Pack, verify inspection record (found), release</td></tr>
<tr class="hit"><td>14:00</td><td>PW-1052</td><td>Urgent order. Pack, then release. No verification step seen.</td></tr>
<tr class="hit"><td>14:20</td><td>PW-1052</td><td>Clerk asks for the missing inspection record. The shipment had already been released.</td></tr>
<tr><td>15:30</td><td>PW-1055</td><td>Pack, verify inspection record (found), release</td></tr></tbody></table>'''
    try_ = '''<section role="tabpanel" id="p-try" data-step="try" aria-labelledby="t-try" class="ss-panel ss-form" hidden>
<h2>Map the release process</h2>
<p class="ss-sim">%s</p>
<p><b>Written procedure (work instruction R-3):</b> Pack, verify inspection record, release.</p>
%s
<p class="ss-acts"><button type="button" class="btn btn-ghost ss-sm" id="ss-log-csv">Download observation log (CSV)</button></p>
<p>You will build the observed route of order PW-1052, compare it with the procedure, propose a control, and state what the evidence can and cannot show. Move steps with the Up and Down buttons; no dragging is needed. A text version of each map sits under its picture. Your work is saved as you go.</p>
<fieldset><legend>Step 1. The observed route of order PW-1052</legend>
<div class="ss-add"><label class="ss-hide" for="ss-obs-pal">Step to add to the observed map</label><select id="ss-obs-pal"></select><button type="button" id="ss-obs-add">Add step</button></div>
<ol class="ss-list" id="ss-obs-list" aria-label="Observed route steps"></ol>
<div class="ss-fig" id="ss-obs-svg"></div><details class="ss-textalt"><summary>Text version of the observed map</summary><p id="ss-obs-text"></p></details></fieldset>
<fieldset><legend>Step 2. Compare with the written procedure</legend>
<p><label for="ss-skipped">Which written step does not appear in the route this order took?</label></p>
<select id="ss-skipped"><option value="">Choose one</option><option value="pack">Pack order</option><option value="verify">Verify inspection record</option><option value="release">Release shipment</option></select>
<p style="margin-top:14px"><label for="ss-gap">In a sentence or two, explain the gap between the procedure and what happened.</label></p>
<textarea id="ss-gap" placeholder="For example: what the log shows, which step is missing, and what followed."></textarea>
<p class="ss-note">Tick \u201cdeparts from procedure\u201d on the step in Step 1 where the order left the written route.</p></fieldset>
<fieldset><legend>Step 3. Propose a control</legend>
<p class="ss-note">Build the proposed route. Add the steps before the control point, then one decision, then give each exit of the decision its steps.</p>
<div class="ss-add"><label class="ss-hide" for="ss-main-pal">Item to add to the main path</label><select id="ss-main-pal"></select><button type="button" id="ss-main-add">Add to main path</button></div>
<ol class="ss-list" id="ss-prop-list" aria-label="Proposed route"></ol>
<div class="ss-add"><label class="ss-hide" for="ss-br-target">Branch</label><select id="ss-br-target"></select><label class="ss-hide" for="ss-br-pal">Step to add to the branch</label><select id="ss-br-pal"></select><button type="button" id="ss-br-add">Add to branch</button></div>
<div class="ss-fig" id="ss-prop-svg"></div><details class="ss-textalt"><summary>Text version of the proposed map</summary><p id="ss-prop-text"></p></details></fieldset>
<fieldset><legend>Step 4. What the evidence can and cannot show</legend>
<div role="radiogroup" aria-labelledby="l-one"><p id="l-one" class="ss-lbl">What does one bypassed order out of six observed show?</p>
%s</div>
<div role="radiogroup" aria-labelledby="l-freq" style="margin-top:14px"><p id="l-freq" class="ss-lbl">Which one observation would let you estimate how often the bypass happens?</p>
%s</div></fieldset>
<div class="ss-acts"><button type="button" class="btn btn-ghost ss-sm" id="ss-hint-btn">Show next hint</button><button type="button" class="btn btn-ghost ss-sm" id="ss-check">Check my map</button><button type="button" class="btn btn-solid ss-sm" id="ss-submit">Submit work</button></div>
<div id="ss-hints" aria-live="polite"></div>
<p id="ss-miss" class="ss-warn" tabindex="-1" role="alert" hidden></p>
<div id="ss-result" hidden aria-live="polite"></div>
<div class="ss-acts"><button type="button" class="btn btn-ghost ss-sm" id="ss-csv">Download CSV of both maps</button><button type="button" class="btn btn-ghost ss-sm" id="ss-evid">Download project evidence</button><button type="button" class="btn btn-ghost ss-sm" id="ss-reset">Reset this exercise</button></div>
<div id="ss-reset-confirm" class="ss-callout" role="alertdialog" aria-labelledby="rc-t" hidden><p id="rc-t"><b>Reset this exercise?</b> This clears both maps, your written explanation, your choices and your hints. It keeps your submission history, your other lessons and your retrieval-check answers.</p>
<button type="button" class="btn btn-solid ss-sm" id="ss-reset-yes">Reset this exercise</button> <button type="button" class="btn btn-ghost ss-sm" id="ss-reset-no">Keep my work</button></div>
<p class="ss-acts"><a class="btn btn-ghost ss-sm" href="#check" data-goto="check">Next: check</a></p></section>''' % (
        pal_note, log,
        opts('oneEvent', [('possible', 'That the route is possible. It does not show how often it happens.'), ('common', 'That bypasses are common, about one in six.'), ('rare', 'That bypasses are rare, because five orders were verified.')]),
        opts('freq', [('count', 'Count the orders released with and without a verified record over a defined period.'), ('again', 'Repeat the 14:00 observation once more.'), ('ask', 'Ask the clerk how often it happens.'), ('assume', 'Assume one order in ten.')]))
    qs = q(1, 'What does a process map drawn from the written procedure tell you?', [('a', 'What happens on the floor.'), ('b', 'What is supposed to happen.'), ('c', 'How often steps are skipped.')], 'b', {'a': 'It shows the intended route. The floor may differ.', 'b': 'The procedure describes intent. Only observation shows what happens.', 'c': 'A map of the procedure has no frequency information.'}) + \
        q(2, 'One urgent order skipped the verification step. What is the best first action?', [('a', 'Retrain everyone on the procedure.'), ('b', 'Work out how often it happens and why.'), ('c', 'Blame the packer on shift.')], 'b', {'a': 'Retraining may be wasted if the cause is the process.', 'b': 'Frequency and cause decide whether a control is needed and what kind.', 'c': 'One event on one shift does not identify a cause.'}) + \
        q(3, 'What must a decision point on a process map have?', [('a', 'A labelled exit for each answer.'), ('b', 'A person\u2019s name.'), ('c', 'A time limit.')], 'a', {'a': 'Without an exit for each answer the question controls nothing.', 'b': 'Owners belong in the control plan, not on the decision.', 'c': 'Time limits may help but are not what makes a decision.'}) + \
        q(4, 'Out of six observed orders, one bypassed verification. Which statement can you defend?', [('a', 'About one in six orders bypass verification.'), ('b', 'The bypass can happen.'), ('c', 'Urgent orders always bypass verification.')], 'b', {'a': 'Six orders on one afternoon do not give a reliable rate.', 'b': 'One event shows possibility, not prevalence.', 'c': 'Always is not supported by one case.'}) + \
        q(5, 'Which is a control rather than a reminder?', [('a', 'A poster saying \u201cCheck the record\u201d.'), ('b', 'A hold that prevents release until the record is marked complete.'), ('c', 'An email to all packers.')], 'b', {'a': 'A poster relies on memory.', 'b': 'A control makes the wrong action hard or impossible.', 'c': 'An email relies on memory and attention.'})
    check = '''<section role="tabpanel" id="p-check" data-step="check" aria-labelledby="t-check" class="ss-panel" hidden>
<h2>Retrieval check</h2><p>Five questions with immediate feedback. These are lesson questions and are kept apart from the practice exam banks.</p>
%s
<h3>Workplace assignment</h3><p>Pick one written procedure in your area. Watch it done three times without telling people what you are looking for. Draw what you saw next to the written steps and note every difference.</p>
<h3>Review prompt for next week</h3><p>Which difference between the written and the observed route would you check first, and what count over what period would you collect?</p></section>''' % qs
    drawer = '''<aside id="ss-drawer" class="ss-drawer" hidden aria-label="Formulas, data and glossary"><h2 style="font-size:1.2rem">Glossary and data</h2>
<dl><dt><b>Process map</b></dt><dd>A picture of the route work takes, step by step.</dd><dt><b>Work instruction</b></dt><dd>The detail of how one step is done.</dd><dt><b>Bypass</b></dt><dd>A route that skips a step the procedure requires.</dd><dt><b>Prevalence</b></dt><dd>How often something happens across all the work, which needs a count over a period.</dd></dl>
<p>No formulas are used in this lesson. See the <a href="/library/glossary/">site glossary</a> for more terms.</p></aside>'''
    est = '<li>About %d minutes (learn 8, example 7, try 20, check 5)</li>' % les['minutes']
    main = '''<div class="wrap" style="--bc:%s;padding-top:34px">
%s
<button type="button" class="btn btn-ghost ss-sm ss-tocbtn" id="ss-toc-btn" aria-expanded="false" aria-controls="ss-toc">Course contents</button>
<div class="ss-wrap">
<nav class="ss-toc" id="ss-toc" aria-label="Course contents"><h2>Green Belt contents</h2>%s</nav>
<div class="ss-main">
<p class="eyebrow">III.A &middot; Process analysis and documentation</p>
<h1>Map the release process</h1>
<ul class="ss-meta"><li>Cognitive level: Create</li>%s<li>Status: <span id="ss-status">Not started</span></li></ul>
<div class="ss-row" style="margin-bottom:14px"><button type="button" class="btn btn-ghost ss-sm" id="ss-drawer-btn" aria-expanded="false" aria-controls="ss-drawer">Glossary and data</button></div>
%s
<div role="tablist" aria-label="Lesson steps" class="ss-tablist"><button role="tab" id="t-learn" data-step="learn" aria-controls="p-learn">Learn</button><button role="tab" id="t-example" data-step="example" aria-controls="p-example">Worked example</button><button role="tab" id="t-try" data-step="try" aria-controls="p-try">Try it</button><button role="tab" id="t-check" data-step="check" aria-controls="p-check">Check</button></div>
%s%s%s%s
<div class="ss-foot"><a class="btn btn-ghost ss-sm" href="%s">Back to course</a><span id="ss-saved">Saved on this device</span><span class="ss-dim">No next lesson released yet</span></div>
<div style="margin-top:20px">%s</div>
<p class="ss-note" style="margin-top:20px"><b>Notice.</b> %s</p>
</div></div></div>''' % (b['colour'], crumb([('Learning Hub', '/learning-hub/'), ('Six Sigma Sensei', BASE), ('Green Belt', mb['url']), ('III Measure', mb['url'] + '#dom-iii'), ('A Process analysis and documentation', None)]), toc, est, drawer, learn, example, try_, check, mb['url'] + '#curriculum', SAVE, E(NOTICE))
    main = add_lnav(main, mb, C.LESSON_ID)
    path = url.replace(BASE, '')
    d = os.path.join(OUT, path); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page('Map the release process | Green Belt III.A | Six Sigma Sensei', 'Green Belt lesson III.A: compare a written release procedure with what happens, and propose a decision point. Simulated data.', url, 'ss', main, 'lesson:green:' + les['id']))

def build_lesson2(bid, lid, mod):
    b = belt(bid); mb = mbelt(bid)
    les = None; lurl = None
    for d in mb['domains']:
        for sct in d['sections']:
            for l in sct['lessons']:
                if l['id'] == lid: les, lurl, dom = l, l['url'], d
    assert les, lid
    toc = '<ol>'
    for d in mb['domains']:
        cur = d is dom
        toc += '<li%s><span>%s&ensp;%s</span>' % (' class="cur"' if cur else '', d['roman'], E(d['name']))
        if cur:
            toc += '<ol>'
            for sct in d['sections']:
                for l in sct['lessons']:
                    here = l['id'] == lid
                    toc += '<li data-lesson="%s"%s><a href="%s"%s>%s</a><small data-status>Not started</small></li>' % (l['id'], ' class="cur"' if here else '', l['url'], ' aria-current="page"' if here else '', E(l['title']))
            toc += '</ol>'
        toc += '</li>'
    toc += '</ol>'
    drawer = ('<aside id="ss-drawer" class="ss-drawer" hidden aria-label="Glossary and data"><h2 style="font-size:1.2rem">Glossary and data</h2>'
              + (mod.get('terms_html') or '<dl><dt><b>Variation</b></dt><dd>Differences from one item or event to the next.</dd><dt><b>Standard deviation</b></dt><dd>A typical distance from the average, in the same units.</dd>'
              '<dt><b>Interaction</b></dt><dd>When the effect of one factor depends on the level of another.</dd><dt><b>Experimental unit</b></dt><dd>The thing that was assigned a treatment and repeated.</dd>'
              '<dt><b>Capacity constraint</b></dt><dd>A limit on a resource that applies to the whole set of projects.</dd></dl>') + '<p>See the <a href="/library/glossary/">site glossary</a> for more terms.</p></aside>')
    tabs = ('<div role="tablist" aria-label="Lesson steps" class="ss-tablist"><button role="tab" id="t-learn" data-step="learn" aria-controls="p-learn">Learn</button><button role="tab" id="t-example" data-step="example" aria-controls="p-example">Worked example</button>'
            '<button role="tab" id="t-try" data-step="try" aria-controls="p-try">%s</button><button role="tab" id="t-check" data-step="check" aria-controls="p-check">Check</button></div>') % ('Performance lab' if bid == 'master' else 'Try it')
    main = ('''<div class="wrap" style="--bc:%s;padding-top:34px">
%s
<button type="button" class="btn btn-ghost ss-sm ss-tocbtn" id="ss-toc-btn" aria-expanded="false" aria-controls="ss-toc">Course contents</button>
<div class="ss-wrap"><nav class="ss-toc" id="ss-toc" aria-label="Course contents"><h2>%s contents</h2>%s</nav>
<div class="ss-main"><p class="eyebrow">%s</p><h1>%s</h1>
<ul class="ss-meta"><li>Cognitive level: %s</li><li>About %d minutes (%s)</li><li>Status: <span id="ss-status">Not started</span></li></ul>
<div class="ss-row" style="margin-bottom:14px"><button type="button" class="btn btn-ghost ss-sm" id="ss-drawer-btn" aria-expanded="false" aria-controls="ss-drawer">Glossary and data</button></div>
%s%s%s%s%s%s
<div class="ss-foot"><a class="btn btn-ghost ss-sm" href="%s">Back to course</a><span id="ss-saved">Saved on this device</span><span class="ss-dim">%s</span></div>
<div style="margin-top:20px">%s</div>
<p class="ss-note" style="margin-top:20px"><b>Notice.</b> %s</p></div></div></div>''') % (
        b['colour'], crumb([('Learning Hub', '/learning-hub/'), ('Six Sigma Sensei', BASE), (b['name'], mb['url']), (les['title'], None)]), b['name'], toc, mod['eyebrow'], E(mod['title']), mod['level'], les['minutes'], mod['minutes_text'], drawer, tabs, mod['learn'], mod['example'], mod['try_'], mod['check'], mb['url'] + '#curriculum', ('Simulated data' if LAUNCH else 'Preview lesson: not published'), SAVE, E(NOTICE))
    main = add_lnav(main, mb, lid)
    path = lurl.replace(BASE, '')
    d = os.path.join(OUT, path); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page('%s | %s | Six Sigma Sensei' % (mod['title'], b['name']), ('%s. Lesson with worked example, practice and a check. Simulated data.' if LAUNCH else 'Preview lesson: %s. Simulated data.') % mod['title'], lurl, 'ss', main, 'lab:%s:%s' % (bid, lid), '<script src="%sss-lab.js"></script>\n' % BASE))

def build_data():
    data = dict(version=C.V, belts=[dict(id=b['id'], name=b['name'], url=b['url'], alloc=[x for x in C.BELTS if x['id'] == b['id']][0]['alloc'], domains=[dict(roman=d['roman'], name=d['name'], sections=[dict(code=s['code'], title=s['title'], lessons=s['lessons']) for s in d['sections']]) for d in b['domains']]) for b in M if live(b['id'])])
    open(os.path.join(OUT, 'ss-data.js'), 'w', encoding='utf-8').write('window.SSDATA=' + json.dumps(data, ensure_ascii=False) + ';\n')

def build_banks():
    import bank_green_all, bank_yellow, bank_black_all, bank_master_all
    for belt, items, ver in [x for x in (('green', bank_green_all.ITEMS, 'draft-0.1'), ('yellow', bank_yellow.ITEMS, 'draft-0.1'), ('black', bank_black_all.ITEMS, 'draft-0.1'), ('master', bank_master_all.ITEMS, 'draft-0.1')) if live(x[0])]:
        bank = dict(version=ver, belt=belt, items=items)
        open(os.path.join(OUT, 'bank-%s.js' % belt), 'w', encoding='utf-8').write('window.SSBANK=window.SSBANK||{};window.SSBANK.%s=' % belt + json.dumps(bank, ensure_ascii=False) + ';\n')
build_banks(); build_data(); build_library()
for b in C.BELTS:
    if live(b['id']): build_overview(b); build_practice(b)
if live('green'): build_lesson()
import lessons2
for bid,lid,fn in (('yellow','yellow.i-a.variation-customer',lessons2.yellow),('black','black.vii.interaction',lessons2.black),('master','master.iii.pb3-portfolio',lessons2.master)):
    if live(bid): build_lesson2(bid,lid,fn())
import yc_base, yellow_course
_secname = {k: v[2] for k, v in yellow_course.CH.items()}
for _les in (yellow_course.yc1.LESSONS + yellow_course.yc2.LESSONS if live('yellow') else []):
    _ = yellow_course.lessons()   # assigns ids
    _m = yc_base.render(dict(_les, eyebrow='Yellow Belt \u00b7 %s.%s \u00b7 %s' % (_les['key'][0], _les['key'][1], _secname[(_les['key'][0], _les['key'][1])]), minutes_text='learn, worked example, practice, check'))
    _m['terms_html'] = yc_base.terms_drawer(_les['terms'])
    build_lesson2('yellow', _les['id'], _m)

# ---------------------------------------------------------------- Yellow supporting pages
import yellow_extras as YX, shipments
def build_yellow_extras():
    mb = mbelt('yellow'); b = belt('yellow'); ybase = BASE + 'yellow-belt/'
    parts = []; lurl = {}
    for dom in mb['domains']:
        ls = [l for sec in dom['sections'] for l in sec['lessons']]
        parts.append(('%s. %s' % (dom['roman'], dom['name']), ls))
        for l in ls: lurl[l['id'].split('.')[-1]] = l['url']
    def content_of(lid):
        if lid == 'yellow.i-a.variation-customer':
            c = lessons2.yellow(); return dict(learn=c['learn'], example=c['example'], write_prompt='In two or three sentences, write what you would tell the customer. Say what changed, in terms of their tolerance.', assign='Pick a measurement from your own area. Write down its target, its tolerance, and how much it varies from run to run.', review='How would your answer change if the customer cared only about the average?')
        c = yellow_course.content(lid); return dict(learn=c['learn'], example=c['example'], write_prompt=c['write'][0], assign=c['assign'], review=c['review'])
    # fall back for lesson urls used by the diagnostic
    for k, v in list(lurl.items()): pass
    for k in ('defects-and-defective-units', 'centre-and-spread', 'six-sigma-metrics', 'the-seven-basic-quality-tools', 'waste-and-flow', 'the-project-charter'):
        if k not in lurl: lurl[k] = ybase + 'start-here/'
    gl = {}
    for les in yellow_course.yc1.LESSONS + yellow_course.yc2.LESSONS:
        for a, d in les['terms']: gl.setdefault(a, d)
    keyed = [(l['title'], l.get('checked', '')) for l in yellow_course.yc1.LESSONS + yellow_course.yc2.LESSONS if l.get('checked')]
    pages = [('start-here', YX.start_here(lurl, parts), 'Prerequisite check, study plan and how long the course takes.'), ('project', YX.project(lurl), 'The one-page Yellow Belt project with a rubric, a model submission and a borderline one with feedback.'),
             ('facilitator-guide', YX.facilitator(parts, keyed), 'Timing, practicals, debrief questions and misconceptions for each part of the Yellow Belt course.'), ('reference', YX.reference(gl), 'Formulas, tool chooser and glossary for the Yellow Belt course.'),
             ('manual', YX.manual(parts, content_of), 'All Yellow Belt lessons in one printable page.'), ('workbook', YX.workbook(parts, content_of), 'Printable workbook with write-up prompts and workplace assignments.')]
    for slug, (title, body), desc in pages:
        main = '<header class="pk-page"><div class="wrap" style="--bc:%s">%s<p class="eyebrow">Yellow Belt</p><h1>%s</h1><p class="lede" style="margin-top:8px">%s</p></div></header><div class="wrap ss-doc" style="--bc:%s;padding-bottom:60px"><p class="ss-sim">%s</p>%s<p class="ss-note"><b>Notice.</b> %s</p></div>' % (
            b['colour'], crumb([('Learning Hub', '/learning-hub/'), ('Six Sigma Sensei', BASE), ('Yellow Belt', mb['url']), (title, None)]), E(title), E(desc), b['colour'], YX.NOTICE_MIN, body, NOTICE)
        d = os.path.join(OUT, 'yellow-belt', slug); os.makedirs(d, exist_ok=True)
        extra = '<script src="%sss-extra.js"></script>\n' % BASE if slug == 'start-here' else ''
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page('%s | Yellow Belt | Six Sigma Sensei' % title, desc, ybase + slug + '/', 'ss', main, 'yellow-extra:' + slug, extra))
    import ydeep1_files
    import fmea_kit, fmea_cases
    os.makedirs(os.path.join(OUT, 'downloads', 'fmea-template'), exist_ok=True)
    fmea_kit.write_template(os.path.join(OUT, 'downloads', 'fmea-template', 'fmea-template.xlsx'), fmea_cases.BLACK)
    import ccxl
    os.makedirs(os.path.join(OUT, 'downloads', 'control-chart-template'), exist_ok=True)
    ccxl.write(os.path.join(OUT, 'downloads', 'control-chart-template', 'control-chart-template.xlsx'))
    ydeep1_files.write(os.path.join(OUT, 'yellow-belt', 'downloads', 'basic-quality-tools'))
    if live('green'):
        import ygd1_files
        ygd1_files.write(os.path.join(OUT, 'green-belt', 'downloads', 'define'))
        import ygd2_files
        ygd2_files.write(os.path.join(OUT, 'green-belt', 'downloads', 'measure'))
        import ygd3_files
        ygd3_files.write(os.path.join(OUT, 'green-belt', 'downloads', 'analyze'))
        import ygd45_files
        ygd45_files.write_improve(os.path.join(OUT, 'green-belt', 'downloads', 'improve'))
        ygd45_files.write_control(os.path.join(OUT, 'green-belt', 'downloads', 'control'))
        ygd45_files.write_overview(os.path.join(OUT, 'green-belt', 'downloads', 'overview'))
    if live('black'):
        import ybd1_files
        ybd1_files.write(os.path.join(OUT, 'black-belt', 'downloads', 'portfolio'))
        import ybd2_files
        ybd2_files.write(os.path.join(OUT, 'black-belt', 'downloads', 'team'))
        import ybd3_files
        ybd3_files.write(os.path.join(OUT, 'black-belt', 'downloads', 'define'))
        import ybd4_files
        ybd4_files.write(os.path.join(OUT, 'black-belt', 'downloads', 'measure'))
        import ybd5_files
        ybd5_files.write(os.path.join(OUT, 'black-belt', 'downloads', 'analyze'))
        import ybd6_files
        ybd6_files.write(os.path.join(OUT, 'black-belt', 'downloads', 'improve'))
        import ybd7_files
        ybd7_files.write(os.path.join(OUT, 'black-belt', 'downloads', 'control'))
        import ybd8_files
        ybd8_files.write(os.path.join(OUT, 'black-belt', 'downloads', 'design'))
        import ybx_gap1, ybx_gap2, ybx_gap3
        ybx_gap1.write(os.path.join(OUT, 'black-belt', 'downloads', 'organize'))
        ybx_gap2.write(os.path.join(OUT, 'black-belt', 'downloads', 'tools'))
        ybx_gap3.write(os.path.join(OUT, 'black-belt', 'downloads', 'methods'))
    if live('master'):
        import mbx_plan, mbx_deploy, mbx_portfolio, mbx_training, mbx_coaching, mbx_analytics
        for _mod, _nm in ((mbx_plan, 'plan'), (mbx_deploy, 'deploy'), (mbx_portfolio, 'portfolio'), (mbx_training, 'training'), (mbx_coaching, 'coaching'), (mbx_analytics, 'analytics')):
            _mod.write(os.path.join(OUT, 'master-black-belt', 'downloads', _nm))
    import ydeep9_files
    ydeep9_files.write(os.path.join(OUT, 'yellow-belt', 'downloads', 'define-and-flow'))
    import ydeep8_files
    ydeep8_files.write(os.path.join(OUT, 'yellow-belt', 'downloads', 'improve-and-select'))
    import ydeep7_files
    ydeep7_files.write(os.path.join(OUT, 'yellow-belt', 'downloads', 'improve-and-control'))
    import ydeep6_files
    ydeep6_files.write(os.path.join(OUT, 'yellow-belt', 'downloads', 'measure-and-analyze'))
    import ydeep2_files
    ydeep2_files.write(os.path.join(OUT, 'yellow-belt', 'downloads', 'yield-and-cost'))
    shipments.write_csv(os.path.join(OUT, 'yellow-belt', 'data', 'prairie-works-shipments.csv'))
    shipments.check_sheet_template(os.path.join(OUT, 'yellow-belt', 'data', 'check-sheet-template.csv'))
if live('yellow'): build_yellow_extras()
import green_course, courses as _C
_gsec = {(d, c): t for d, secs in _C.GREEN_SECTIONS.items() for (c, t, _s) in secs}
for _les in (green_course.ALL if live('green') else []):
    _ = green_course.lessons()
    _m = yc_base.render(dict(_les, eyebrow='Green Belt \u00b7 %s.%s \u00b7 %s' % (_les['key'][0], _les['key'][1], _gsec[(_les['key'][0], _les['key'][1])]), minutes_text='learn, worked example, practice, check'))
    _m['terms_html'] = yc_base.terms_drawer(_les['terms'])
    build_lesson2('green', _les['id'], _m)
import black_course
_bsec = {(d, c): t for d, secs in _C.BLACK_SECTIONS.items() for (c, t, _s) in secs}
for _les in (black_course.ALL if live('black') else []):
    _ = black_course.lessons()
    import mbx as _mbx, ybc as _ybc
    _gdl = {'downloads': _ybc.DL(_mbx.COVERED[_les['slug']], 'the worked tab for this lesson with live formulas and a chart, and an exercise with a solution.')} if (_les['slug'] in _mbx.COVERED and not _les.get('downloads')) else {}
    _m = yc_base.render(dict(_les, **_gdl, eyebrow='Black Belt \u00b7 %s.%s \u00b7 %s' % (_les['key'][0], _les['key'][1], _bsec[(_les['key'][0], _les['key'][1])]), minutes_text='learn, worked example, practice, check'))
    _m['terms_html'] = yc_base.terms_drawer(_les['terms'])
    build_lesson2('black', _les['id'], _m)
import master_course
_msec = {(d, c): t for d, secs in _C.MASTER_SECTIONS.items() for (c, t, _s) in secs}
for _les in (master_course.ALL if live('master') else []):
    _ = master_course.lessons()
    import mbx, ymbc
    _dl = ymbc.DL(mbx.COVERED[_les['slug']], 'the worked tab for this lesson with live formulas and a chart, and an exercise with a solution.') if _les['slug'] in mbx.COVERED else ''
    _m = yc_base.render(dict(_les, downloads=_dl, eyebrow='Master Black Belt \u00b7 %s.%s \u00b7 %s' % (_les['key'][0], _les['key'][1], _msec[(_les['key'][0], _les['key'][1])]), minutes_text='learn, worked example, practice, check'))
    _m['terms_html'] = yc_base.terms_drawer(_les['terms'])
    build_lesson2('master', _les['id'], _m)
import green_extras as GX
def build_green_extras():
    mb = mbelt('green'); b = belt('green'); gbase = BASE + 'green-belt/'
    parts = []; allls = []
    for dom in mb['domains']:
        ls = [l for sec in dom['sections'] for l in sec['lessons']]
        parts.append(('%s. %s' % (dom['roman'], dom['name']), ls)); allls += ls
    gl = {}
    for les in green_course.ALL:
        for a, d in les['terms']: gl.setdefault(a, d)
    keyed = [(l['title'], l.get('checked', '')) for l in green_course.ALL if l.get('checked')]
    def gcontent(lid):
        c = green_course.content(lid)
        return dict(learn=c['learn'], example=c['example'], write_prompt=c['write'][0], assign=c['assign'], review=c['review'])
    mparts = [(n, [l for l in ls if green_course.content(l['id'])]) for n, ls in parts]
    mparts = [(n, ls) for n, ls in mparts if ls]
    pages = [('start-here', GX.start_here(parts), 'Study plan and how long the Green Belt course takes.'), ('project', GX.project({}), 'The Green Belt project from Define to Control, with a rubric, a model submission and a borderline one with feedback.'), ('facilitator-guide', GX.facilitator(parts, keyed), 'Timing, debrief questions, misconceptions and the computed answers for the Green Belt course.'), ('reference', GX.reference(gl), 'Formulas, a test chooser and the glossary for the Green Belt course.'), ('manual', YX.manual(mparts, gcontent), 'All Green Belt lessons except III.A in one printable page.'), ('workbook', YX.workbook(mparts, gcontent), 'Printable workbook with write-up prompts and workplace assignments for the Green Belt lessons.')]
    for slug, (title, body), desc in pages:
        main = '<header class="pk-page"><div class="wrap" style="--bc:%s">%s<p class="eyebrow">Green Belt</p><h1>%s</h1><p class="lede" style="margin-top:8px">%s</p></div></header><div class="wrap ss-prose" style="--bc:%s;padding-bottom:40px"><p class="ss-note">%s</p>%s<p class="ss-note" style="margin-top:20px"><b>Notice.</b> %s</p></div>' % (
            b['colour'], crumb([('Learning Hub', '/learning-hub/'), ('Six Sigma Sensei', BASE), ('Green Belt', mb['url']), (title, None)]), E(title), E(desc), b['colour'], GX.NOTICE_MIN, body, NOTICE)
        d = os.path.join(OUT, 'green-belt', slug); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page('%s | Green Belt | Six Sigma Sensei' % title, desc, gbase + slug + '/', 'ss', main, 'green-extra:' + slug))
    GX.write_csv(os.path.join(OUT, 'green-belt', 'data', 'late-shipments.csv'))
if live('green'): build_green_extras()
import black_extras as BX
def build_black_extras():
    mb = mbelt('black'); b = belt('black'); gbase = BASE + 'black-belt/'
    parts = []
    for dom in mb['domains']:
        ls = [l for sec in dom['sections'] for l in sec['lessons']]
        parts.append(('%s. %s' % (dom['roman'], dom['name']), ls))
    gl = {}
    for les in black_course.ALL:
        for a, d in les['terms']: gl.setdefault(a, d)
    keyed = [(l['title'], l.get('checked', '')) for l in black_course.ALL if l.get('checked')]
    def bcontent(lid):
        c = black_course.content(lid)
        return dict(learn=c['learn'], example=c['example'], write_prompt=c['write'][0], assign=c['assign'], review=c['review'])
    mparts = [(n, [l for l in ls if black_course.content(l['id'])]) for n, ls in parts]
    mparts = [(n, ls) for n, ls in mparts if ls]
    pages = [('start-here', BX.start_here(parts), 'Study plan and how long the Black Belt course takes.'), ('project', BX.project({}), 'The Black Belt project from Define to Control, with a rubric, a model submission and a borderline one with feedback.'), ('facilitator-guide', BX.facilitator(parts, keyed), 'Timing, debrief questions, misconceptions and the computed answers for the Black Belt course.'), ('reference', BX.reference(gl), 'Formulas, a test chooser and the glossary for the Black Belt course.'), ('manual', YX.manual(mparts, bcontent), 'All Black Belt lessons in one printable page.'), ('workbook', YX.workbook(mparts, bcontent), 'Printable workbook with write-up prompts and workplace assignments for the Black Belt lessons.')]
    for slug, (title, body), desc in pages:
        main = '<header class="pk-page"><div class="wrap" style="--bc:%s">%s<p class="eyebrow">Black Belt</p><h1>%s</h1><p class="lede" style="margin-top:8px">%s</p></div></header><div class="wrap ss-prose" style="--bc:%s;padding-bottom:40px"><p class="ss-note">%s</p>%s<p class="ss-note" style="margin-top:20px"><b>Notice.</b> %s</p></div>' % (
            b['colour'], crumb([('Learning Hub', '/learning-hub/'), ('Six Sigma Sensei', BASE), ('Black Belt', mb['url']), (title, None)]), E(title), E(desc), b['colour'], BX.NOTICE_MIN, body, NOTICE)
        d = os.path.join(OUT, 'black-belt', slug); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page('%s | Black Belt | Six Sigma Sensei' % title, desc, gbase + slug + '/', 'ss', main, 'black-extra:' + slug))
    BX.write_csv(os.path.join(OUT, 'black-belt', 'data', 'seal-strength.csv'))
if live('black'): build_black_extras()
import master_extras as MX
def build_master_extras():
    mb = mbelt('master'); b = belt('master'); gbase = BASE + 'master-black-belt/'
    parts = []
    for dom in mb['domains']:
        ls = [l for sec in dom['sections'] for l in sec['lessons']]
        parts.append(('%s. %s' % (dom['roman'], dom['name']), ls))
    gl = {}
    for les in master_course.ALL:
        for a, d in les['terms']: gl.setdefault(a, d)
    keyed = [(l['title'], l.get('checked', '')) for l in master_course.ALL if l.get('checked')]
    def bcontent(lid):
        c = master_course.content(lid)
        return dict(learn=c['learn'], example=c['example'], write_prompt=c['write'][0], assign=c['assign'], review=c['review'])
    mparts = [(n, [l for l in ls if master_course.content(l['id'])]) for n, ls in parts]
    mparts = [(n, ls) for n, ls in mparts if ls]
    pages = [('start-here', MX.start_here(parts), 'Study plan and how long the Master Black Belt course takes.'), ('project', MX.project(dict(pb3=[l['url'] for _n, _ls in parts for l in _ls if l['id'] == 'master.iii.pb3-portfolio'][0] if any(l['id'] == 'master.iii.pb3-portfolio' for _n, _ls in parts for l in _ls) else '../')), 'The four Master Black Belt performance tasks with rubrics.'), ('facilitator-guide', MX.facilitator(parts, keyed), 'Timing, debrief questions, misconceptions and the computed answers for the Master Black Belt course.'), ('reference', MX.reference(gl), 'Formulas, a method chooser and the glossary for the Master Black Belt course.'), ('manual', YX.manual(mparts, bcontent), 'All Master Black Belt lessons in one printable page.'), ('workbook', YX.workbook(mparts, bcontent), 'Printable workbook with write-up prompts and workplace assignments for the Master Black Belt lessons.')]
    for slug, (title, body), desc in pages:
        main = '<header class="pk-page"><div class="wrap" style="--bc:%s">%s<p class="eyebrow">Master Black Belt</p><h1>%s</h1><p class="lede" style="margin-top:8px">%s</p></div></header><div class="wrap ss-prose" style="--bc:%s;padding-bottom:40px"><p class="ss-note">%s</p>%s<p class="ss-note" style="margin-top:20px"><b>Notice.</b> %s</p></div>' % (
            b['colour'], crumb([('Learning Hub', '/learning-hub/'), ('Six Sigma Sensei', BASE), ('Master Black Belt', mb['url']), (title, None)]), E(title), E(desc), b['colour'], MX.NOTICE_MIN, body, NOTICE)
        d = os.path.join(OUT, 'master-black-belt', slug); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page('%s | Master Black Belt | Six Sigma Sensei' % title, desc, gbase + slug + '/', 'ss', main, 'master-extra:' + slug))
if live('master'): build_master_extras()

print('built', OUT)
