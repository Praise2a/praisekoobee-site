#!/usr/bin/env python3
"""Builds the Industry Metrics dictionary at /library/industry-metrics/.

Run from the repo root:  python3 -I kpi-src/build.py praisekoobee-github-pages
Then nav-src/build_all.sh picks the page up for the menu, Learning Hub search and sitemap.

Records live in kpi-src/content/*.txt (one KPI per "## id" block). Shared guidance for a group of
KPIs lives in content/00-families.txt and is inherited where a record leaves a field out.
References, benchmarks, connections, comparisons and steel process areas each have their own file.
The build stops with an error list if a record is incomplete, refers to an unknown id, or its
worked example does not evaluate. It also writes kpi-src/REPORT.md, the completeness report.
"""
import hashlib
import os, re, sys, json, ast, math, html, glob, datetime
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from taxonomy import *  # noqa
LIBAREAS = {'%s.%s' % (L[0], a[0]) for L in LIBS for a in L[3]}
LIBROOTS = {L[0] for L in LIBS}
EXTRA = {}

ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
OUT = os.path.join(ROOT, 'library', 'industry-metrics')
LISTF = {'lib', 'who', 'aka', 'cat', 'sq', 'freq', 'dept', 'src', 'ind', 'fx', 'bad', 'act', 'mis', 'rel', 'ref', 'bm', 'req', 'k', 'diff', 'sim', 'gl'}
ERR = []


def err(m):
    ERR.append(m)


# ------------------------------------------------------------------ parsing
def parse(path):
    """Returns a list of (id, fields) blocks. Fields: key -> str or list; 'v' and 'st' are lists of rows."""
    blocks, cur, defaults = [], None, {}
    for ln, raw in enumerate(open(path, encoding='utf-8'), 1):
        line = raw.rstrip('\n')
        if not line.strip() or line.lstrip().startswith('//'):
            continue
        if line.startswith('@set '):
            k, _, v = line[5:].partition(':'); defaults[k.strip()] = v.strip(); continue
        if line.startswith('@clear'):
            defaults = {}; continue
        if line.startswith('## '):
            cur = [line[3:].strip(), dict(defaults), '%s:%d' % (os.path.basename(path), ln)]
            blocks.append(cur); continue
        if cur is None:
            err('%s:%d text outside a record' % (path, ln)); continue
        if ':' not in line:
            err('%s:%d no key in line: %s' % (path, ln, line[:60])); continue
        k, _, v = line.partition(':')
        k = k.strip(); v = v.strip()
        f = cur[1]
        if k in ('v', 'st', 'cmp', 'row', 'p', 'li', 'tile'):
            f.setdefault(k, []).append([x.strip() for x in v.split('|')])
        elif k in f and k not in defaults:
            err('%s:%d key %s given twice in %s' % (path, ln, k, cur[0]))
        else:
            f[k] = v
    out = []
    for bid, f, where in blocks:
        for k in list(f):
            if k in LISTF and isinstance(f[k], str):
                f[k] = [x.strip() for x in f[k].split('|') if x.strip()]
        f['_where'] = where
        out.append((bid, f))
    return out


# ------------------------------------------------------------------ safe arithmetic
FUN = {'min': min, 'max': max, 'sqrt': math.sqrt, 'abs': abs, 'ln': math.log, 'exp': math.exp}


def evaluate(expr, env):
    node = ast.parse(expr.replace('^', '**'), mode='eval').body

    def ev(n):
        if isinstance(n, ast.BinOp):
            a, b = ev(n.left), ev(n.right)
            if isinstance(n.op, ast.Add): return a + b
            if isinstance(n.op, ast.Sub): return a - b
            if isinstance(n.op, ast.Mult): return a * b
            if isinstance(n.op, ast.Div):
                if b == 0: raise ZeroDivisionError(ast.unparse(n.right))
                return a / b
            if isinstance(n.op, ast.Pow): return a ** b
            raise ValueError('operator')
        if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.USub): return -ev(n.operand)
        if isinstance(n, ast.Constant) and isinstance(n.value, (int, float)): return float(n.value)
        if isinstance(n, ast.Name):
            if n.id not in env: raise NameError(n.id)
            return env[n.id]
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id in FUN:
            return FUN[n.func.id](*[ev(a) for a in n.args])
        raise ValueError('not allowed: ' + ast.dump(n)[:60])
    return ev(node)


def names_in(expr):
    return {n.id for n in ast.walk(ast.parse(expr.replace('^', '**'), mode='eval')) if isinstance(n, ast.Name) and n.id not in FUN}


# ------------------------------------------------------------------ load everything
IND = dict(INDUSTRIES); CAT = {c[0]: c for c in CATEGORIES}; SQ = dict(SQCDME); DEP = dict(DEPARTMENTS); SRC = dict(SOURCES)


def expand_ind(lst):
    out = []
    for x in lst:
        if x == 'mfg': out += MFG
        elif x == 'process': out += PROCESS
        elif x == 'all': out.append('all')
        else: out.append(x)
    seen = []
    for x in out:
        if x not in seen: seen.append(x)
    return seen


def load():
    C = os.path.join(HERE, 'content')
    fams = {bid: f for bid, f in parse(os.path.join(C, '00-families.txt'))}
    refs = {bid: f for bid, f in parse(os.path.join(C, '01-references.txt'))}
    bms = {bid: f for bid, f in parse(os.path.join(C, '02-benchmarks.txt'))}
    kpis = []
    for p in sorted(glob.glob(os.path.join(C, 'k*.txt'))):
        kpis += parse(p)
    rels = parse(os.path.join(C, '03-connections.txt'))
    cmps = parse(os.path.join(C, '04-comparisons.txt'))
    steel = parse(os.path.join(C, '05-steel-areas.txt'))
    global EXTRA
    EXTRA = {n: (parse(os.path.join(C, f)) if os.path.isfile(os.path.join(C, f)) else []) for n, f in
             (('links', '06-links.txt'), ('guides', '07-guides.txt'), ('dash', '08-dashboards.txt'), ('scen', '09-scenarios.txt'))}
    return fams, refs, bms, kpis, rels, cmps, steel


INHERIT = ['bad', 'act', 'mis', 'src', 'viz', 'freq', 'owner', 'dept', 'type', 'dir', 'cat', 'sq', 'ref']
REQUIRED = ['n', 'def', 'simple', 'why', 'cat', 'sq', 'type', 'dir', 'unit', 'freq', 'owner', 'dept', 'src', 'viz', 'ind', 'f', 'int', 'bad', 'act', 'mis', 'q', 'rel']


def fmt(v, dp):
    if abs(v) >= 1000: s = '{:,.{}f}'.format(v, dp)
    else: s = '{:.{}f}'.format(v, dp)
    if '.' in s: s = s.rstrip('0').rstrip('.') if dp > 0 and float(s.replace(',', '')) == round(v, dp) and s.endswith('0') else s
    return s


def build():
    global GLN
    GLN = glossary_names()
    fams, refs, bms, raw, rels, cmps, steel = load()
    ids = [b for b, _ in raw]
    dup = {x for x in ids if ids.count(x) > 1}
    for d in dup: err('duplicate KPI id ' + d)
    K = {}
    for bid, f in raw:
        if not re.match(r'^[a-z0-9]+(-[a-z0-9]+)*$', bid): err('bad id ' + bid)
        fam = f.get('fam')
        if fam:
            if fam not in fams: err('%s: unknown family %s' % (bid, fam))
            else:
                for k in INHERIT:
                    if k not in f and k in fams[fam]:
                        f[k] = fams[fam][k]; f.setdefault('_inh', []).append(k)
        K[bid] = f
    # overlay: tags that join existing records to the specialist libraries without copying them
    for oid, o in EXTRA['links']:
        if oid not in K: err('links: unknown KPI %s' % oid); continue
        f = K[oid]
        for k, v in o.items():
            if k.startswith('_'): continue
            if k.endswith('+'):
                base = k[:-1]; add = [x.strip() for x in v.split('|') if x.strip()] if isinstance(v, str) else v
                f[base] = (f.get(base) or []) + [x for x in add if x not in (f.get(base) or [])]
            elif k == 'lib':
                f['lib'] = (f.get('lib') or []) + [x for x in v if x not in (f.get('lib') or [])]
            else:
                f[k] = v
    # names must be unique too (no two records for one metric under different ids)
    seen = {}
    for bid, f in K.items():
        nm = re.sub(r'[^a-z0-9]', '', f.get('n', '').lower())
        if nm in seen: err('two records with the name %s: %s and %s' % (f.get('n'), seen[nm], bid))
        seen[nm] = bid
    calc_n = 0
    for bid, f in K.items():
        w = f['_where']
        for k in REQUIRED:
            if not f.get(k): err('%s (%s): missing %s' % (bid, w, k))
        for c in f.get('cat', []):
            if c not in CAT: err('%s: unknown category %s' % (bid, c))
        for s in f.get('sq', []):
            if s not in SQ: err('%s: unknown SQCDME %s' % (bid, s))
        for d in f.get('dept', []):
            if d not in DEP: err('%s: unknown department %s' % (bid, d))
        for s in f.get('src', []):
            if s not in SRC: err('%s: unknown source %s' % (bid, s))
        if f.get('viz') not in VIZ: err('%s: unknown viz %s' % (bid, f.get('viz')))
        if f.get('type') not in TYPES: err('%s: unknown type %s' % (bid, f.get('type')))
        if f.get('dir') not in DIRS: err('%s: unknown direction %s' % (bid, f.get('dir')))
        for q in f.get('freq', []):
            if q not in FREQ: err('%s: unknown frequency %s' % (bid, q))
        f['ind'] = expand_ind(f.get('ind', []))
        for i in f['ind']:
            if i != 'all' and i not in IND: err('%s: unknown industry %s' % (bid, i))
        for k in [k for k in f if k.startswith('app.')]:
            if k[4:] not in IND: err('%s: application for unknown industry %s' % (bid, k))
            elif 'all' not in f['ind'] and k[4:] not in f['ind']: err('%s: application for %s, which is not in its industry list' % (bid, k[4:]))
        for r in f.get('rel', []):
            if r not in K: err('%s: related id %s does not exist' % (bid, r))
            if r == bid: err('%s: related to itself' % bid)
        for r in f.get('ref', []):
            if r not in refs: err('%s: unknown reference %s' % (bid, r))
        for b in f.get('bm', []):
            if b not in bms: err('%s: unknown benchmark %s' % (bid, b))
        for t in ('def', 'simple', 'why', 'int'):
            if '\u2014' in f.get(t, ''): err('%s: em dash in %s' % (bid, t))
        # calculator
        if f.get('x'):
            vs = f.get('v', [])
            env, vids = {}, []
            for row in vs:
                if len(row) < 4: err('%s: variable row needs id | label | unit | example: %s' % (bid, row)); continue
                vid, lab, unit, ex = row[:4]
                try: env[vid] = float(ex.replace(',', ''))
                except ValueError: err('%s: example value for %s is not a number' % (bid, vid)); continue
                rng = row[4] if len(row) > 4 else '0-'
                m = re.match(r'^(-?[\d.]*)-(-?[\d.]*)$', rng)
                if not m: err('%s: bad range %s' % (bid, rng))
                else:
                    lo = float(m.group(1)) if m.group(1) else None; hi = float(m.group(2)) if m.group(2) else None
                    if (lo is not None and env[vid] < lo) or (hi is not None and env[vid] > hi): err('%s: example %s outside its range' % (bid, vid))
                vids.append(vid)
            steps = []
            for row in f.get('st', []):
                if len(row) < 3: err('%s: step needs id | label | expression' % bid); continue
                sid, lab, ex = row[:3]; su = row[3] if len(row) > 3 else ''
                try:
                    unknown = names_in(ex) - set(env)
                    if unknown: err('%s: step %s uses unknown %s' % (bid, sid, unknown))
                    env[sid] = evaluate(ex, env)
                    steps.append(sid)
                except Exception as e:
                    err('%s: step %s does not evaluate: %r' % (bid, sid, e))
            try:
                unknown = names_in(f['x']) - set(env)
                if unknown: err('%s: expression uses unknown %s' % (bid, unknown))
                res = evaluate(f['x'], env)
                if not math.isfinite(res): err('%s: result is not finite' % bid)
                f['_res'] = res; calc_n += 1
                used = set()
                for s in [f['x']] + [r[2] for r in f.get('st', [])]: used |= names_in(s)
                for v in vids:
                    if v not in used: err('%s: input %s is never used' % (bid, v))
            except Exception as e:
                err('%s: expression does not evaluate: %r' % (bid, e))
            if not f.get('r'): err('%s: calculator needs an interpretation template r:' % bid)
            if not f.get('ex'): err('%s: calculator needs an example context ex:' % bid)
        else:
            if not f.get('nocalc'): err('%s: no calculator and no nocalc: reason' % bid)
            if not f.get('wex'): err('%s: no worked example (wex:) for a KPI without a calculator' % bid)
            if not f.get('req'): err('%s: no required data (req:) for a KPI without a calculator' % bid)
        if f.get('gl') and not isinstance(f['gl'], list): f['gl'] = [f['gl']]
        for l in f.get('lib', []) or []:
            if l not in LIBAREAS: err('%s: unknown library area %s' % (bid, l))
        if f.get('lib') and f.get('std') not in STD: err('%s: library records need std: standard, common or org' % bid)
        if f.get('std') == 'standard' and not f.get('ref'): err('%s: a standard formula needs a reference' % bid)
        for g in f.get('gl', []) or []:
            if GLN and g not in GLN: err('%s: glossary term %s does not exist' % (bid, g))
        if f.get('learn'):
            u = f['learn'].split('|')[0].strip() if isinstance(f['learn'], str) else f['learn'][0]
            if not (u.startswith('/') and u.endswith('/') and os.path.isfile(os.path.join(ROOT, u.strip('/'), 'index.html'))): err('%s: learn link %s has no page' % (bid, u))
    # connections
    edges = []
    for frm, f in rels:
        # "## a > b" ids
        m = re.match(r'^([a-z0-9-]+)\s*>\s*([a-z0-9-]+)$', frm)
        if not m: err('connection id must be "from > to": ' + frm); continue
        a, b = m.groups()
        if a not in K: err('connection from unknown ' + a)
        if b not in K: err('connection to unknown ' + b)
        if f.get('kind') not in ('math', 'corr', 'cause'): err('connection %s: kind must be math, corr or cause' % frm)
        if f.get('sign') not in ('+', '-'): err('connection %s: sign must be + or -' % frm)
        if not f.get('note'): err('connection %s: needs a note' % frm)
        edges.append({'a': a, 'b': b, 'k': f.get('kind'), 's': f.get('sign'), 'n': f.get('note', '')})
    pairs = [(e['a'], e['b']) for e in edges]
    for p in set(pairs):
        if pairs.count(p) > 1: err('connection given twice: %s > %s' % p)
    # comparisons
    comps = []
    for cid, f in cmps:
        for k in f.get('k', []):
            if k not in K: err('comparison %s: unknown KPI %s' % (cid, k))
        for need in ('n', 'k', 'purpose', 'diff', 'sim', 'ex'):
            if not f.get(need): err('comparison %s: missing %s' % (cid, need))
        for k in f.get('k', []):
            if not f.get('use.' + k): err('comparison %s: missing use.%s' % (cid, k))
        for l in f.get('lib', []):
            if l not in LIBAREAS and l not in LIBROOTS: err('comparison %s: unknown library %s' % (cid, l))
        comps.append(dict(id=cid, n=f['n'], k=f['k'], purpose=f['purpose'], diff=f['diff'], sim=f['sim'], ex=f['ex'], lib=f.get('lib', []),
                          use={k: f.get('use.' + k, '') for k in f.get('k', [])}))
    # steel areas
    areas = []
    for aid, f in steel:
        if f.get('route') not in ROUTES: err('steel area %s: unknown route' % aid)
        for k in f.get('k', []):
            if k not in K: err('steel area %s: unknown KPI %s' % (aid, k))
            elif 'steel' not in K[k]['ind'] and 'all' not in K[k]['ind']: err('steel area %s lists %s, which is not tagged steel' % (aid, k))
        for need in ('n', 'route', 'why', 'k'):
            if not f.get(need): err('steel area %s: missing %s' % (aid, need))
        areas.append(dict(id=aid, n=f['n'], route=f['route'], why=f['why'], k=f['k'], note=f.get('note', '')))
    extras(K)
    # references and benchmarks
    R = {}
    for rid, f in refs.items():
        for need in ('t', 'pub', 'year', 'url'):
            if not f.get(need): err('reference %s: missing %s' % (rid, need))
        if not f.get('url', '').startswith('https://'): err('reference %s: url must be https' % rid)
        R[rid] = dict(t=f.get('t'), pub=f.get('pub'), year=f.get('year'), url=f.get('url'), note=f.get('note', ''), checked=f.get('checked', ''))
    B = {}
    for bid, f in bms.items():
        for k in ('ref', 'ind', 'k'):
            if isinstance(f.get(k), list): f[k] = ' | '.join(f[k])
        for need in ('kpi', 'value', 'ind', 'ref', 'date', 'cond'):
            if not f.get(need): err('benchmark %s: missing %s' % (bid, need))
        if f.get('ref') not in R: err('benchmark %s: unknown reference' % bid)
        if f.get('kpi') not in K: err('benchmark %s: unknown KPI' % bid)
        elif bid not in K[f['kpi']].get('bm', []): err('benchmark %s is not listed in KPI %s' % (bid, f['kpi']))
        B[bid] = dict(kpi=f.get('kpi'), value=f.get('value'), ind=f.get('ind'), ref=f.get('ref'), date=f.get('date'), cond=f.get('cond'))
    return K, R, B, edges, comps, areas, fams, calc_n


def record_json(bid, f):
    o = {'id': bid}
    keep = ['n', 'ab', 'aka', 'def', 'simple', 'why', 'cat', 'sq', 'type', 'dir', 'unit', 'freq', 'owner', 'dept', 'src', 'viz', 'ind',
            'f', 'fx', 'x', 'r', 'ex', 'int', 'learn', 'bad', 'act', 'mis', 'rel', 'alt', 'q', 'ref', 'bm', 'nocalc', 'wex', 'req', 'dp', 'gl', 'ctx', 'var', 'lib', 'std']
    for k in keep:
        if f.get(k) not in (None, '', []): o[k] = f[k]
    if f.get('v'): o['v'] = [dict(id=r[0], l=r[1], u=r[2], e=r[3], rg=(r[4] if len(r) > 4 else '0-')) for r in f['v']]
    if f.get('st'): o['st'] = [dict(id=r[0], l=r[1], x=r[2], u=(r[3] if len(r) > 3 else '')) for r in f['st']]
    apps = {k[4:]: v for k, v in f.items() if k.startswith('app.')}
    if apps: o['app'] = apps
    if f.get('_inh'): o['inh'] = f['_inh']
    return o


# ------------------------------------------------------------------ page shell
def E(s): return html.escape(s, quote=True)


def shell():
    src = open(os.path.join(ROOT, 'lean-sensei', 'index.html'), encoding='utf-8').read()
    a = src.index('<main id="main">') + len('<main id="main">')
    head = src[:a]
    f0 = src.index('<!-- pk-footer:start -->'); f1 = src.index('<!-- pk-footer:end -->') + len('<!-- pk-footer:end -->')
    foot = src[f0:f1]
    sc = src.index('<script>\n(function', f1); script = src[sc:src.index('</script>', sc) + 9]
    return head, foot, script


TITLE = 'Industry Metrics | KPI Formulas, Worked Examples and Calculators'
DESC = 'A KPI and metrics dictionary across 30 industries: definitions, formulas, worked examples, calculators, comparisons and how each metric connects to the others.'


def page(K, R):
    head, foot, script = shell()
    canon = 'https://praisekoobee.com/library/industry-metrics/'
    h = head
    h = re.sub(r'<title>.*?</title>', '<title>%s</title>' % E(TITLE), h, count=1, flags=re.S)
    for pat in ('<meta name="description" content="', '<meta property="og:description" content="', '<meta name="twitter:description" content="'):
        h = re.sub('(' + re.escape(pat) + ')[^"]*', lambda m: m.group(1) + E(DESC), h)
    for pat in ('<meta property="og:title" content="', '<meta name="twitter:title" content="'):
        h = re.sub('(' + re.escape(pat) + ')[^"]*', lambda m: m.group(1) + E(TITLE), h)
    h = h.replace('https://praisekoobee.com/lean-sensei/', canon)
    h = re.sub(r'<script type="application/ld\+json" data-pk="seo">.*?</script>\n', '', h, flags=re.S)
    h = re.sub(r'<script type="application/ld\+json">.*?</script>', '', h, count=1, flags=re.S)
    h = h.replace('<body data-route="lean-sensei">', '<body data-route="industry-metrics">')
    h = h.replace('</head>', '<link rel="stylesheet" href="/library/industry-metrics/km/km.css">\n</head>', 1)
    # static index for readers without script and for search engines
    letters = {}
    for bid, f in sorted(K.items(), key=lambda x: x[1]['n'].lower()):
        letters.setdefault(f['n'][0].upper(), []).append((bid, f))
    st = ''.join('<h3>%s</h3><ul>%s</ul>' % (L, ''.join('<li><a href="#/kpi/%s"><b>%s</b></a>%s: %s</li>' % (bid, E(f['n']), (' (%s)' % E(f['ab'])) if f.get('ab') else '', E(f['def'])) for bid, f in items)) for L, items in sorted(letters.items()))
    body = f'''
<article class="page km" id="view-industry-metrics"><div class="wrap">
<nav class="km-crumb" aria-label="Breadcrumb"><a href="/learning-hub/">Learning Hub</a><span aria-hidden="true">/</span><a href="/library/industry-metrics/" id="km-home-crumb">Industry Metrics</a><span id="km-crumb-tail"></span></nav>
<div id="km-app" aria-live="polite"></div>
<div id="km-static" class="km-static">
<div class="page-head"><span class="status-label"><i></i>Learning Hub &middot; Reference</span>
<h1 style="margin-top:20px">Industry <em>Metrics.</em></h1>
<p class="standfirst">Formulas, worked examples and what drives each one, across 30 industries. This list loads as an interactive dictionary with search, filters and calculators when scripts are on.</p></div>
{st}
</div>
</div></article>
'''
    end = ('</main>\n' + foot + '\n' + script + '\n<script src="/library/industry-metrics/km/km-data.js" defer></script>\n'
           '<script src="/library/industry-metrics/km/km.js" defer></script>\n<script src="/nav.js"></script>\n<script src="/theme.js"></script><script src="/library-nav.js"></script></body></html>\n')
    return h + body + end


# ------------------------------------------------------------------ report
def _txt(rows):
    return [' | '.join(r) for r in (rows or [])]


XOUT = {}


def extras(K):
    """Guides, dashboards and scenarios for the specialist libraries."""
    okl = LIBAREAS | LIBROOTS
    G = []
    for gid, f in EXTRA['guides']:
        for need in ('n', 'lib'):
            if not f.get(need): err('guide %s: missing %s' % (gid, need))
        for l in f.get('lib', []):
            if l not in okl: err('guide %s: unknown library %s' % (gid, l))
        for k in f.get('k', []):
            if k not in K: err('guide %s: unknown KPI %s' % (gid, k))
        if not (f.get('p') or f.get('li') or f.get('row')): err('guide %s: no text' % gid)
        for t in _txt(f.get('p')) + _txt(f.get('li')):
            if '\u2014' in t: err('guide %s: em dash' % gid)
        G.append(dict(id=gid, n=f.get('n', ''), lib=f.get('lib', []), p=_txt(f.get('p')), li=_txt(f.get('li')),
                      row=f.get('row', []), k=f.get('k', []), note=f.get('note', '')))
    DB = []
    kinds = {'kpi': 6, 'funnel': 3, 'bars': 4, 'heat': 4, 'gates': 3, 'progress': 4, 'trend': 4}
    for did, f in EXTRA['dash']:
        for need in ('n', 'lib', 'purpose', 'tile'):
            if not f.get(need): err('dashboard %s: missing %s' % (did, need))
        for l in f.get('lib', []):
            if l not in okl: err('dashboard %s: unknown library %s' % (did, l))
        for t in f.get('tile', []):
            if t[0] not in kinds: err('dashboard %s: unknown tile kind %s' % (did, t[0])); continue
            if len(t) < kinds[t[0]]: err('dashboard %s: tile %s needs %d cells' % (did, t[1] if len(t) > 1 else t[0], kinds[t[0]]))
            if t[0] in ('kpi', 'trend') and t[1] not in K: err('dashboard %s: unknown KPI %s' % (did, t[1]))
        DB.append(dict(id=did, n=f.get('n', ''), lib=f.get('lib', []), purpose=f.get('purpose', ''), tile=f.get('tile', []), note=f.get('note', '')))
    SC = []
    for sid, f in EXTRA['scen']:
        if isinstance(f.get('ind'), list): f['ind'] = f['ind'][0] if f['ind'] else ''
        for need in ('n', 'lib', 'ind', 'obj', 'k'):
            if not f.get(need): err('scenario %s: missing %s' % (sid, need))
        for l in f.get('lib', []):
            if l not in okl: err('scenario %s: unknown library %s' % (sid, l))
        if f.get('ind') not in IND: err('scenario %s: unknown industry %s' % (sid, f.get('ind')))
        for k in f.get('k', []):
            if k not in K: err('scenario %s: unknown KPI %s' % (sid, k))
        SC.append({x: f.get(x, '') for x in ('n', 'lib', 'ind', 'obj', 'who', 'k', 'freq', 'data', 'out', 'sus', 'note')} | {'id': sid})
    XOUT.update(guides=G, dash=DB, scen=SC)


def glossary_names():
    """Term names from the Glossary's own index, so links read as the Glossary names them."""
    p = os.path.join(ROOT, 'library', 'glossary', 'ld', 'ld-index.js')
    out = {}
    if os.path.isfile(p):
        for gid, name in re.findall(r'\{"id":"([a-z0-9-]+)","n":"([^"]+)"', open(p, encoding='utf-8').read()):
            out.setdefault(gid, json.loads('"%s"' % name))
    return out


def report(K, R, B, edges, comps, areas, calc_n):
    by_ind = {i: 0 for i, _ in INDUSTRIES}; uni = 0
    for f in K.values():
        if 'all' in f['ind']: uni += 1
        for i in f['ind']:
            if i in by_ind: by_ind[i] += 1
    by_cat = {c[0]: 0 for c in CATEGORIES}
    for f in K.values():
        for c in f['cat']: by_cat[c] += 1
    by_sq = {s: sum(1 for f in K.values() if s in f['sq']) for s, _ in SQCDME}
    with_ref = sum(1 for f in K.values() if f.get('ref'))
    with_bm = sum(1 for f in K.values() if f.get('bm'))
    inh = sum(1 for f in K.values() if f.get('_inh') and any(k in f['_inh'] for k in ('bad', 'act', 'mis')))
    with_app = sum(1 for f in K.values() if any(k.startswith('app.') for k in f))
    gl = sum(1 for f in K.values() if f.get('gl'))
    flagged = sorted((bid, f['valid']) for bid, f in K.items() if f.get('valid'))
    org = sorted(bid for bid, f in K.items() if f.get('alt'))
    d = dict(total=len(K), calc=calc_n, nocalc=len(K) - calc_n, bm=with_bm, bmrows=len(B), ref=with_ref, refs=len(R), edges=len(edges),
             comps=len(comps), areas=len(areas), uni=uni, by_ind=by_ind, by_cat=by_cat, by_sq=by_sq, inh=inh, app=with_app, gl=gl,
             flagged=flagged, alt=len(org), built=datetime.date.today().isoformat())
    by_lib = {}
    for L in LIBS:
        by_lib[L[0]] = dict(n=sum(1 for f in K.values() if any(x.startswith(L[0] + '.') for x in f.get('lib', []) or [])),
                            areas={a[0]: sum(1 for f in K.values() if L[0] + '.' + a[0] in (f.get('lib') or [])) for a in L[3]},
                            org=sum(1 for f in K.values() if f.get('std') == 'org' and any(x.startswith(L[0] + '.') for x in f.get('lib') or [])))
    d['by_lib'] = by_lib
    L = ['# Industry Metrics: completeness report', '', 'Generated by kpi-src/build.py on %s. Counts are of records that exist in kpi-src/content.' % d['built'], '',
         '| Measure | Count |', '|---|---|',
         '| Unique KPI records | %d |' % d['total'], '| KPIs with a working calculator | %d |' % calc_n,
         '| KPIs with a worked example but no calculator (not meaningfully calculable from a few inputs) | %d |' % d['nocalc'],
         '| KPIs with at least one verified benchmark | %d (%d benchmark rows) |' % (with_bm, len(B)),
         '| KPIs with at least one reference | %d (%d distinct references) |' % (with_ref, len(R)),
         '| KPIs that document an alternative definition or method | %d |' % d['alt'],
         '| KPIs with industry-specific application notes | %d |' % with_app,
         '| KPIs whose causes, actions or mistakes come from their family (shared guidance) rather than their own text | %d |' % inh,
         '| KPIs linked to a Glossary entry | %d |' % gl,
         '| Cross-industry (universal) KPIs | %d |' % uni,
         '| KPI connections | %d |' % len(edges), '| Comparisons | %d |' % len(comps), '| Steel process areas | %d |' % len(areas), '',
         '## KPIs by industry', '', 'Industry-tagged records only. The %d universal records apply to every industry as well and are not counted here.' % uni, '',
         '| Industry | KPIs |', '|---|---|'] + ['| %s | %d |' % (IND[i], n) for i, n in by_ind.items()] + [
         '', '## Specialist libraries', '', '| Library or area | KPIs |', '|---|---|'] + sum([['| **%s** | %d (%d organization-defined) |' % (L[1], by_lib[L[0]]['n'], by_lib[L[0]]['org'])] + ['| %s | %d |' % (a[1], by_lib[L[0]]['areas'][a[0]]) for a in L[3]] for L in LIBS], []) + [
         '', '## KPIs by category', '', '| Category | KPIs |', '|---|---|'] + ['| %s. %s | %d |' % (CAT[c][1], CAT[c][2], n) for c, n in by_cat.items()] + [
         '', '## KPIs by SQCDME dimension', '', '| Dimension | KPIs |', '|---|---|'] + ['| %s | %d |' % (SQ[s], n) for s, n in by_sq.items()] + [
         '', '## Entries that need further validation', '']
    L += ['- %s: %s' % (b, v) for b, v in flagged] or ['- None flagged.']
    L += ['', '## Limits', '', '- Benchmarks are shown only where a public source was read and checked; every other KPI says "No verified benchmark available."',
          '- Worked examples use invented figures and are labelled as illustrative.']
    open(os.path.join(HERE, 'REPORT.md'), 'w').write('\n'.join(L) + '\n')
    return d


def main():
    K, R, B, edges, comps, areas, fams, calc_n = build()
    if ERR:
        print('\n'.join(ERR[:200])); print('%d errors' % len(ERR)); sys.exit(1)
    rep = report(K, R, B, edges, comps, areas, calc_n)
    os.makedirs(os.path.join(OUT, 'km'), exist_ok=True)
    data = dict(ind=INDUSTRIES, cat=CATEGORIES, sq=SQCDME, dep=DEPARTMENTS, src=SOURCES, viz=VIZ, types=TYPES, dirs=DIRS, routes=ROUTES,
                k=[record_json(b, f) for b, f in sorted(K.items(), key=lambda x: x[1]['n'].lower())], refs=R, bm=B, edges=edges,
                comps=comps, steel=areas, report=rep, gln=glossary_names(), libs=[[L[0], L[1], L[2], [list(a) for a in L[3]]] for L in LIBS], std=STD, **XOUT)
    js = 'window.KM=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n'
    open(os.path.join(OUT, 'km', 'km-data.js'), 'w', encoding='utf-8').write(js)
    for fn in ('km.js', 'km.css'):
        open(os.path.join(OUT, 'km', fn), 'w', encoding='utf-8').write(open(os.path.join(HERE, 'app', fn), encoding='utf-8').read())
    # glossary cross-link map and script
    glmap = {}
    for b, f in K.items():
        for g in f.get('gl', []): glmap.setdefault(g, []).append([b, f['n']])
    gljs = open(os.path.join(HERE, 'app', 'gl-link.js'), encoding='utf-8').read().replace('/*MAP*/{}', json.dumps(glmap, ensure_ascii=False, separators=(',', ':')))
    open(os.path.join(OUT, 'km', 'gl-link.js'), 'w', encoding='utf-8').write(gljs)
    pg = page(K, R)
    for fn in ('km.css', 'km.js', 'km-data.js'):  # version the asset links so a browser never runs new data with an old script
        v = hashlib.sha1(open(os.path.join(OUT, 'km', fn), 'rb').read()).hexdigest()[:10]
        pg = pg.replace('/library/industry-metrics/km/%s"' % fn, '/library/industry-metrics/km/%s?v=%s"' % (fn, v))
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(pg)
    os.makedirs(os.path.join(HERE, 'tests'), exist_ok=True)
    json.dump({b: f['_res'] for b, f in K.items() if '_res' in f}, open(os.path.join(HERE, 'tests', 'expected.json'), 'w'), indent=0)
    # hook the glossary page (idempotent)
    gp = os.path.join(ROOT, 'library', 'glossary', 'index.html')
    g = open(gp, encoding='utf-8').read()
    tag = '<script src="/library/industry-metrics/km/gl-link.js" defer></script>'
    if tag not in g:
        g = g.replace('<script src="ld/ld.js"></script>', '<script src="ld/ld.js"></script>\n' + tag, 1)
        if tag not in g: raise SystemExit('glossary page has no ld.js tag')
        open(gp, 'w', encoding='utf-8').write(g)
    print('industry metrics: %d KPIs, %d calculators, %d benchmarks rows, %d references, %d connections, %d comparisons, %d steel areas, %d glossary links' % (
        rep['total'], calc_n, len(B), len(R), len(edges), len(comps), len(areas), len(glmap)))


if __name__ == '__main__':
    main()
