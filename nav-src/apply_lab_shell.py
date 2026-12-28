#!/usr/bin/env python3
"""Gives every Engineering Lab page (the labs, the Plant Manager Simulator and their help guides) the site menu, the site footer,
the site icon and lab-shell.css. The labs keep their own page CSS and markup.
Idempotent: pages that already hold the <!-- pk-nav --> / <!-- pk-footer --> markers are left to build_nav.py, which refreshes those blocks.
Run:  python3 -I nav-src/build_labshell.py praisekoobee-github-pages  then  python3 -I nav-src/apply_lab_shell.py praisekoobee-github-pages
"""
import os, re, sys, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
ROOT = sys.argv[1]
import build_nav
from labfooter import new_footer, ICON
OLD_ICON = re.compile(r'<link rel="icon" href="data:image/svg\+xml[^"]*">')
VER = hashlib.md5(open(os.path.join(ROOT, 'lab-shell.css'), 'rb').read()).hexdigest()[:8]
CSS = '<link rel="stylesheet" href="/lab-shell.css?v=%s">' % VER
DIRS = [os.path.join('lean-games', d) for d in sorted(os.listdir(os.path.join(ROOT, 'lean-games'))) if d.endswith('-lab') or d == 'plant-manager']
DIRS.append(os.path.join('learning-hub', 'engineering-lab'))


def process(rel):
    p = os.path.join(ROOT, rel); s = open(p, encoding='utf-8').read(); o = s
    # head: icon, theme colour, shell stylesheet
    s = OLD_ICON.sub(lambda m: ICON, s)
    s = s.replace('<meta name="theme-color" content="#131110">', '<meta name="theme-color" content="#0c2433">')
    if 'rel="icon"' not in s:
        s = re.sub(r'(</title>)', lambda m: m.group(1) + ICON, s, count=1)
    if 'lab-shell.css' not in s:
        if '</head>' in s: s = s.replace('</head>', CSS + '</head>', 1)
        else:
            # pages without </head>: after the last stylesheet link that sits before <body> / <header>
            cut = min([i for i in (s.find('<body'), s.find('<header')) if i > 0] or [len(s)])
            k = s.rfind('<link rel="stylesheet"', 0, cut)
            k = s.find('>', k) + 1 if k >= 0 else s.find('</title>') + len('</title>')
            s = s[:k] + CSS + s[k:]
    elif 'lab-shell.css?v=' in s:
        s = re.sub(r'/lab-shell\.css\?v=\w+', '/lab-shell.css?v=' + VER, s)
    # main landmark target for the skip link
    m = re.search(r'<main(?![^>]*\bid=)([^>]*)>', s)
    if m and 'id="main"' not in s:
        s = s[:m.start()] + '<main id="main"' + m.group(1) + '>' + s[m.end():]
    # menu (a page that already has the block gets the current one)
    if '<!-- pk-nav:start -->' in s:
        s = re.sub(r'<!-- pk-nav:start -->.*?<!-- pk-nav:end -->', lambda m: build_nav.nav_html(), s, count=1, flags=re.S)
    else:
        m = re.search(r'<body[^>]*>', s)
        block = build_nav.nav_html() + '\n<script defer src="/nav.js"></script>\n'
        if m: s = s[:m.end()] + '\n' + block + s[m.end():]
        else:
            k = s.find('<header'); assert k > 0, rel
            s = s[:k] + block + s[k:]
    # footer
    if '<!-- pk-footer:start -->' in s:
        s = re.sub(r'<!-- pk-footer:start -->.*?<!-- pk-footer:end -->', lambda m: new_footer(build_nav.footer_html()), s, count=1, flags=re.S)
    else:
        f = new_footer(build_nav.footer_html()) + '\n'
        k = s.rfind('</body>')
        if k < 0:
            k = s.rfind('</main>'); k = k + len('</main>') if k >= 0 else len(s)
        s = s[:k] + f + s[k:]
    if s != o:
        open(p, 'w', encoding='utf-8').write(s); return True
    return False


n = 0
for d in DIRS:
    for f in ('index.html', 'help.html'):
        if os.path.exists(os.path.join(ROOT, d, f)):
            if process(os.path.join(d, f)): n += 1; print('updated', d, f)
print(n, 'pages updated')
