#!/usr/bin/env python3
"""Writes the shared navigation, phone menu and footer into every page of the site.

Run:  python3 -I nav-src/build_nav.py praisekoobee-github-pages
It is safe to run again: the generated blocks sit between <!-- pk-nav --> markers and are replaced as a whole.
Edit the lists below, not the pages. Styles are in /nav.css, behaviour in /nav.js.
"""
import os, re, sys

ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'

CARET = '<svg viewBox="0 0 10 10" fill="none" aria-hidden="true"><path d="M1.5 3.5 5 7l3.5-3.5" stroke="currentColor" stroke-width="1.2"/></svg>'

# (label, address, one line of description)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
METHOD = [
    ('Method Overview', '/frameworks/', 'How the eight frameworks connect'),
    ('Portfolio Governance (G-Framework)', '/frameworks/g-framework/', 'Stage-gate control from G0 to G5 with G3 WIP limits'),
    ('Downtime Prioritization (DIFT)', '/frameworks/dift-index/', 'Rank equipment losses by operational impact'),
    ('Gate & Capital Cases (PROFIT)', '/frameworks/profit/', 'One-page business cases for funding decisions'),
    ('Feasibility Filter (PETROL)', '/frameworks/petrol/', 'Gate 2 readiness check before committing capital'),
    ('KPI Architecture (POST AT LAB)', '/frameworks/post-at-lab/', 'Design metrics that drive shift-level action'),
    ('Yield Targeting (SCALE)', '/frameworks/scale/', 'Set realistic yield goals across varying product mixes'),
    ('Capital Revalidation (4D Approach)', '/frameworks/4d-approach/', 'Audit and validate capital program requirements'),
    ('Plant Maturity Model (H.I.G.H.E.R. S.I.D.)', '/frameworks/higher-sid/', 'Align cross-departmental systems thinking'),
]

HUB = [
    ('Learn', [
        ('Lean Sensei', '/lean-sensei/', 'Twelve courses with worked arithmetic'),
        ('Six Sigma Sensei', '/six-sigma-sensei/', 'Belt training with practice exams'),
        ('Industry Toolkits', '/consulting/', '99 consulting frameworks, explained'),
    ]),
    ('Engineering Lab', [
        ('Explore all eight labs', '/learning-hub/engineering-lab/', 'Quality, risk, supply chain and problem solving'),
    ]),
    ('Practice', [
        ('Lean Games', '/lean-games/', 'Ten interactive Lean games'),
        ('Interactive Simulations', '/learning-hub/#simulations', 'Simulators inside the courses and games'),
        ('Templates and Tools', '/library/templates/', 'Audit and A3 templates, free to download'),
        ('Self-Assessment', '/assessment/', 'How mature is your operational excellence system?'),
    ]),
    ('Reference', [
        ('Glossary', '/library/glossary/', 'Lean terms with diagrams'),
        ('Industry Metrics', '/library/industry-metrics/', 'Formulas, examples and what drives each one'),
        ('Questions and Answers', '/library/qa/', 'Short answers to common questions'),
    ]),
]

INSIGHTS = [
    ('Articles and Publications', '/learning-hub/articles/', 'Writing and published work'),
    ('Leadership Case Studies', '/leadership-case-studies/', 'Decisions and results across eight mills'),
    ('The Operating Brief', '/#brief', 'A short newsletter on operational excellence'),
]

FOOTER = [
    ('The Koobee Method', [
        ('Method Overview', '/frameworks/'),
        ('Original Frameworks', '/frameworks/#frameworks'),
    ]),
    ('Learning Hub', [
        ('Lean Sensei', '/lean-sensei/'),
        ('Six Sigma Sensei', '/six-sigma-sensei/'),
        ('Lean Games', '/lean-games/'),
        ('Engineering Lab', '/learning-hub/engineering-lab/'),
        ('Industry Toolkits', '/consulting/'),
        ('Templates and Tools', '/library/templates/'),
        ('Glossary', '/library/glossary/'),
        ('Industry Metrics', '/library/industry-metrics/'),
        ('Questions and Answers', '/library/qa/'),
        ('Self-Assessment', '/assessment/'),
    ]),
    ('Insights', [
        ('Articles and Publications', '/learning-hub/articles/'),
        ('Leadership Case Studies', '/leadership-case-studies/'),
        ('The Operating Brief', '/#brief'),
    ]),
    ('Advisory', [
        ('How I Work', '/advisory/'),
        ('Services', '/advisory/#areas-of-work'),
        ('Get in Touch', '/#contact'),
    ]),
    ('About', [
        ('Praise Koobee', '/about/'),
        ('Professional Experience', '/about/#experience'),
        ('Professional Credentials', '/about/#credentials'),
        ('Contact', '/#contact'),
        ('LinkedIn', 'https://www.linkedin.com/in/praisekoobee/'),
    ]),
]


def e(s):
    return s.replace('&', '&amp;')


def drop_link(l, a, d):
    return '<a href="%s"><b>%s</b><small>%s</small></a>' % (a, e(l), e(d))


def nav_html():
    m = ''.join(drop_link(*x) for x in METHOD)
    cols = ''
    groups = HUB
    col1 = groups[0]; col2 = groups[2]
    col3 = [groups[3]]
    def col(parts):
        out = '<div class="dcol">'
        for name, links in parts:
            out += '<p class="dh">%s</p>' % name.upper() + ''.join(drop_link(*x) for x in links)
        return out + '</div>'
    cols = col([col1, groups[1]]) + col([col2]) + col(col3)
    ins = ''.join(drop_link(*x) for x in INSIGHTS)
    return f'''<!-- pk-nav:start -->
<link rel="stylesheet" href="/nav.css">
<a class="skip-link" href="#main">Skip to main content</a>
<nav class="nav" aria-label="Main">
  <div class="wrap">
    <a class="brand" href="/" aria-label="Praise Koobee – Home"><span class="mono" aria-hidden="true">PK</span><span class="bname" aria-hidden="true">Praise<small>Koobee</small></span></a>
    <ul>
      <li><a class="link" data-sec="about" href="/about/">About</a></li>
      <li class="has-drop"><a class="link" data-sec="method" href="/frameworks/">The Koobee Method</a><button class="caret" type="button" aria-expanded="false" aria-controls="dd-method" aria-label="Show The Koobee Method menu">{CARET}</button>
        <div class="drop" id="dd-method"><div class="dp">{m}</div></div>
      </li>
      <li><a class="link" data-sec="advisory" href="/advisory/">Advisory</a></li>
      <li class="has-drop"><a class="link" data-sec="hub" href="/learning-hub/">Learning Hub</a><button class="caret" type="button" aria-expanded="false" aria-controls="dd-hub" aria-label="Show the Learning Hub menu">{CARET}</button>
        <div class="drop wide" id="dd-hub"><div class="dp"><div class="dcols">{cols}</div><hr><a class="all" href="/learning-hub/">Open the Learning Hub &rarr;</a></div></div>
      </li>
      <li class="has-drop"><a class="link" data-sec="insights" href="/learning-hub/articles/">Insights</a><button class="caret" type="button" aria-expanded="false" aria-controls="dd-insights" aria-label="Show the Insights menu">{CARET}</button>
        <div class="drop" id="dd-insights"><div class="dp">{ins}</div></div>
      </li>
    </ul>
    <a class="btn btn-solid navcta" data-contact href="/#contact">Get in Touch</a>
    <button class="navtoggle" id="navtoggle" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open menu"><span></span></button>
  </div>
</nav>
<div class="menu" id="menu" hidden>
  <div class="inner">
    <a class="m" href="/about/">About</a>
    <div class="mrow"><a class="m" href="/frameworks/">The Koobee Method</a><button class="msubt" type="button" aria-expanded="false" aria-controls="m-method" aria-label="Show The Koobee Method links">{CARET}</button></div>
    <div class="msub" id="m-method" hidden>{''.join('<a href="%s">%s<small>%s</small></a>' % (a, e(l), e(d)) for l, a, d in METHOD)}</div>
    <a class="m" href="/advisory/">Advisory</a>
    <div class="mrow"><a class="m" href="/learning-hub/">Learning Hub</a><button class="msubt" type="button" aria-expanded="false" aria-controls="m-hub" aria-label="Show the Learning Hub links">{CARET}</button></div>
    <div class="msub" id="m-hub" hidden>{''.join('<p class="mh">%s</p>' % n.upper() + ''.join('<a href="%s">%s<small>%s</small></a>' % (a, e(l), e(d)) for l, a, d in ls) for n, ls in HUB)}</div>
    <div class="mrow"><a class="m" href="/learning-hub/articles/">Insights</a><button class="msubt" type="button" aria-expanded="false" aria-controls="m-insights" aria-label="Show the Insights links">{CARET}</button></div>
    <div class="msub" id="m-insights" hidden>{''.join('<a href="%s">%s<small>%s</small></a>' % (a, e(l), e(d)) for l, a, d in INSIGHTS)}</div>
    <a class="btn btn-solid" data-contact href="/#contact">Get in Touch</a>
  </div>
</div>
<!-- pk-nav:end -->'''


# Only editorial pages and public directories adopt the expanded header. App
# screens retain their independent navigation sizing and controls. My Learning
# is now available as a browser-local route (Release 11).
def editorial_nav(path):
    rel = str(path).replace(os.sep, '/').lstrip('/')
    return not (rel.startswith('reliabilityworks/') or
                re.match(r'lean-games/[^/]+/', rel))


def enhance_nav_markup(markup):
    """Add the Release 6 direct links idempotently to existing shared markup.

    Used both for newly generated public editorial pages and narrow static
    fallbacks on the main entry pages; do not rewrite existing page footers.
    """
    def add_learning(m):
        if 'data-sec="dashboard"' in m: return m
        m = m.replace('      <li><a class="link" data-sec="search" href="/search/">Search</a></li>', '      <li><a class="link" data-sec="dashboard" href="/dashboard/">My Learning</a></li>\n      <li><a class="link" data-sec="search" href="/search/">Search</a></li>', 1)
        m = m.replace('    <a class="m" data-sec="search" href="/search/">Search</a>', '    <a class="m" data-sec="dashboard" href="/dashboard/">My Learning</a>\n    <a class="m" data-sec="search" href="/search/">Search</a>', 1)
        return m.replace('<a href="/search/">Search</a><a href="/#contact">', '<a href="/dashboard/">My Learning</a><a href="/search/">Search</a><a href="/#contact">', 1)
    if 'data-pk-nav-enhanced' in markup:
        return add_learning(markup)
    markup = markup.replace('Explore all eight labs', 'Explore all 13 applications')
    markup = markup.replace('<nav class="nav" aria-label="Main">', '<nav class="nav" aria-label="Main" data-pk-nav-enhanced>', 1)
    markup = markup.replace('<div class="menu" id="menu" hidden>', '<div class="menu" id="menu" data-pk-nav-enhanced hidden>', 1)
    sim = '      <li><a class="link" data-sec="simulators" href="/simulators/">Simulators</a></li>\n'
    search = '      <li><a class="link" data-sec="search" href="/search/">Search</a></li>\n'
    markup = markup.replace('      <li class="has-drop"><a class="link" data-sec="insights"', sim + '      <li class="has-drop"><a class="link" data-sec="insights"', 1)
    markup = markup.replace('    </ul>\n    <a class="btn btn-solid navcta"', search + '    </ul>\n    <a class="btn btn-solid navcta"', 1)
    markup = markup.replace('    <div class="mrow"><a class="m" href="/learning-hub/articles/">Insights', '    <a class="m" data-sec="simulators" href="/simulators/">Simulators</a>\n    <div class="mrow"><a class="m" href="/learning-hub/articles/">Insights', 1)
    markup = markup.replace('    <a class="btn btn-solid" data-contact href="/#contact">Get in Touch</a>', '    <a class="m" data-sec="search" href="/search/">Search</a>\n    <a class="btn btn-solid" data-contact href="/#contact">Get in Touch</a>', 1)
    # Preserve the previous Learning Hub #simulations anchor. Provide the new
    # Center as its own item in both desktop and mobile practice groups.
    desktop = '<a href="/simulators/"><b>Industrial Simulation Center</b><small>Explore 35 laboratories, games and course simulators</small></a>'
    mobile = '<a href="/simulators/">Industrial Simulation Center<small>Explore 35 laboratories, games and course simulators</small></a>'
    old = re.compile(r'<a href="/learning-hub/#simulations">.*?</a>')
    matches = list(old.finditer(markup))
    if len(matches) >= 2:
        pos = matches[1].end(); markup = markup[:pos] + mobile + markup[pos:]
        pos = matches[0].end(); markup = markup[:pos] + desktop + markup[pos:]
    markup = markup.replace('    <button class="navtoggle"', '    <a class="pk-search-shortcut" data-sec="search" href="/search/" aria-label="Search the website"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></a>\n    <button class="navtoggle"', 1)
    markup = markup.replace('<!-- pk-nav:end -->','<noscript><nav class="pk-nav-fallback" aria-label="Quick links without JavaScript"><a href="/learning-hub/">Learning Hub</a><a href="/simulators/">Simulators</a><a href="/search/">Search</a><a href="/#contact">Get in Touch</a></nav></noscript>\n<!-- pk-nav:end -->',1)
    return add_learning(markup)


def footer_html():
    cols = ''
    for h, ls in FOOTER:
        cols += '<div><p class="fh">%s</p><ul>%s</ul></div>' % (e(h), ''.join(
            '<li><a href="%s"%s>%s</a></li>' % (a, ' data-contact' if a == '/#contact' else (' rel="me noopener" target="_blank"' if a.startswith('http') else ''), e(l)) for l, a in ls))
    return f'''<!-- pk-footer:start -->
<footer>
  <div class="wrap">
    <div class="ft">
      <div class="ft-brand">
        <a class="brand" href="/"><span class="mono">PK</span><span class="bname">Praise<small>Koobee</small></span></a>
        <p>Strategy planning, deployment and execution for organizations that run on complex operations. Based in Regina, Saskatchewan.</p>
      </div>
      {cols}
    </div>
    <div class="fbot">
      <span>&copy; 2027 Praise Koobee</span>
      <span><a href="mailto:brief@praisekoobee.com">brief@praisekoobee.com</a></span>
    </div>
  </div>
</footer>
<!-- pk-footer:end -->'''


def balanced_div_end(s, start):
    """Index just after the </div> that closes the <div> opening at start."""
    depth = 0
    for m in re.finditer(r'<div\b|</div>', s[start:]):
        depth += 1 if m.group(0) != '</div>' else -1
        if depth == 0:
            return start + m.end()
    raise ValueError('unbalanced div')


OLD_SCRIPT_1 = re.compile(r"  document\.querySelectorAll\('\.nav a\.link'\)\.forEach\(function\(l\)\{.*?\n  \}\);\n", re.S)


def patch_script(s):
    """Takes the old dropdown and phone-menu code out of the shared page script (nav.js does that now)."""
    s = OLD_SCRIPT_1.sub('', s, count=1)
    a = s.find("  var toggle = document.getElementById('navtoggle');")
    if a < 0:
        return s
    endmark = "if (window.innerWidth > 980 && !menu.hidden) setMenu(false);\n  });\n"
    b = s.find(endmark, a)
    if b < 0:
        raise ValueError('resize handler not found')
    return s[:a] + '  /* Navigation and phone menu: see /nav.js */\n' + s[b + len(endmark):]


REWRITES = [
    ('href="/#frameworks"', 'href="/frameworks/"'),
    ('href="/#services"', 'href="/learning-hub/"'),
    ('href="/#practice"', 'href="/advisory/"'),
    ('href="/#insights"', 'href="/learning-hub/articles/"'),
]


def process(path):
    s = open(path, encoding='utf-8').read()
    o = s
    if '<nav' not in s:
        return False
    rel = os.path.relpath(path, ROOT)
    if rel.replace(os.sep, '/').startswith('lean-games/takt-time-challenge/'):
        return False  # frozen by owner; leave file byte-for-byte untouched
    shared_nav = enhance_nav_markup(nav_html()) if editorial_nav(rel) else nav_html()
    # navigation + phone menu
    if '<!-- pk-nav:start -->' in s:
        s = re.sub(r'<!-- pk-nav:start -->.*?<!-- pk-nav:end -->', lambda m: shared_nav, s, count=1, flags=re.S)
    else:
        # Only a page's own site menu (<nav class="nav">) may be replaced. A page's own <nav> (tabs, steps, chapters) is never touched:
        # the 2026-12-27 run took those for the site menu and wrecked the Engineering Lab pages. Pages without a menu go through apply_lab_shell.py.
        i = s.find('<nav class="nav"')
        if i < 0:
            return False
        j = s.find('</nav>', i) + len('</nav>')
        k = s.find('<div class="menu"', j)
        end = balanced_div_end(s, k) if k >= 0 else j
        s = s[:i] + shared_nav + s[end:]
    # main landmark for pages that have none
    if '<main' not in s and '<!-- pk-nav:end -->' in s and '<!-- pk-footer:start -->' in s:
        a = s.index('<!-- pk-nav:end -->') + len('<!-- pk-nav:end -->'); b = s.index('<!-- pk-footer:start -->')
        if a < b:
            s = s[:a] + '\n<main id="main">' + s[a:b].rstrip() + '\n</main>\n' + s[b:]
    # footer
    if '<!-- pk-footer:start -->' in s:
        s = re.sub(r'<!-- pk-footer:start -->.*?<!-- pk-footer:end -->', lambda m: footer_html(), s, count=1, flags=re.S)
    else:
        # Same rule for the footer: replace only a site footer (it holds <div class="ft">), never a page's own <footer> note.
        m = re.search(r'<footer>\s*<div class="wrap">\s*<div class="ft">', s)
        if m:
            i = m.start(); j = s.find('</footer>', i) + len('</footer>')
            s = s[:i] + footer_html() + s[j:]
    s = patch_script(s)
    s = ensure_sharp(path, s)
    for a, b in REWRITES:
        s = s.replace(a, b)
    # stylesheet and script
    if not re.search(r'src="/nav\.js(?:\?[^"]*)?"', s):
        s = s.replace('<script src="/theme.js"></script>', '<script src="/nav.js"></script>\n<script src="/theme.js"></script>', 1)
    if editorial_nav(rel):
        from sync_header import sync
        s = sync(s)
    if s != o:
        open(path, 'w', encoding='utf-8').write(s)
        return True
    return False


SHARP = '<link rel="stylesheet" href="/sharp.css?v=b2">'
SHARP_SKIP = ('lean-games/', 'plant-manager', 'statistical-engineering-lab', 'learning-hub/engineering-lab/')
SHARP_KEEP = ('lean-games/index.html', 'lean-games/help.html')


def ensure_sharp(path, s):
    """sharp.css (option B, 2026-12-30) goes on every page except the Engineering Lab and the game and simulator screens."""
    rel = os.path.relpath(path, ROOT)
    skip = any(x in rel for x in SHARP_SKIP) and rel not in SHARP_KEEP
    s = s.replace(SHARP, '')
    if not skip:
        s = s.replace('<link rel="stylesheet" href="/nav.css">', '<link rel="stylesheet" href="/nav.css">' + SHARP, 1)
    return s


def main():
    n = 0
    for d, _, fs in os.walk(ROOT):
        if '/vendor' in d:
            continue
        for f in fs:
            if f == 'index.html':
                p = os.path.join(d, f)
                if process(p):
                    n += 1
                    print('updated', p)
    print(n, 'pages updated')


if __name__ == '__main__':
    main()
