#!/usr/bin/env python3
"""Puts the Lab look (navy, teal, pale blue-grey, white cards, system sans) on every page except the Engineering Lab.
Idempotent. Adds /labtheme.css, forces the light theme and drops the light/dark toggle script.
Run:  python3 -I nav-src/apply_lab_theme.py praisekoobee-github-pages        (--undo removes the theme link; the header wrapper is removed with git checkout)
"""
import os, re, sys, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = sys.argv[1]
VER = hashlib.md5(open(os.path.join(ROOT, 'labtheme.css'), 'rb').read()).hexdigest()[:8]   # busts the browser cache whenever labtheme.css changes
UNDO = '--undo' in sys.argv
MARK = '<!-- pk-lab-theme -->'
BLOCK = MARK + '<link rel="stylesheet" href="/labtheme.css?v='+VER+'"><script>document.documentElement.setAttribute("data-theme","light")</script>'
from labfooter import CTA, ICON, BAND, BOT, new_footer
OLD_ICON = re.compile(r'<link rel="icon" href="data:image/svg\+xml[^"]*">')
# Engineering Lab (someone else's work): never touched
SKIP_DIRS = ('learning-hub/engineering-lab', 'lean-games/statistical-engineering-lab', 'lean-games/plant-manager')
def skip(rel):
    if rel == 'learning-hub/engineering-lab/index.html': return False   # landing page only (Praise, 2026-12-28); the labs and help pages stay untouched
    d = os.path.dirname(rel)
    if rel == 'lean-games/doe-lab/index.html': return False   # the DOE Lab page is built on the site theme (theme.css), so it takes the Lab look; its help guide has its own styles
    return any(d == s or d.startswith(s + '/') for s in SKIP_DIRS) or re.match(r'lean-games/[a-z-]+-lab(/|$)', d)
n = 0
def wrap_head(s):
    '''Wraps the breadcrumb, eyebrow, h1 (and a lede right after it) of .pg pages in a header block, so the page gets the navy band.'''
    if 'class="lab-head"' in s: return s
    m = re.search(r'(<(?:section|article) class="pg"><div class="wrap">\s*)(<p class="pg-crumb">.*?</h1>(?:\s*<p class="lede[^>]*>.*?</p>)?)', s, re.S)
    if not m: return s
    return s[:m.end(1)] + '<div class="lab-head">' + m.group(2) + '</div>' + s[m.end():]
for r, ds, fs in os.walk(ROOT):
    for f in fs:
        if not f.endswith('.html'): continue
        p = os.path.join(r, f); rel = os.path.relpath(p, ROOT)
        s = open(p, encoding='utf-8').read(); o = s
        if not UNDO and OLD_ICON.search(s):
            s = OLD_ICON.sub(lambda m: ICON, s)
            if skip(rel):
                open(p, 'w', encoding='utf-8').write(s); n += 1; continue
        if skip(rel): continue
        if not UNDO: s = s.replace('<meta name="theme-color" content="#131110">', '<meta name="theme-color" content="#0c2433">')
        if UNDO:
            s = re.sub(re.escape(MARK) + r'<link rel="stylesheet" href="/labtheme\.css[^"]*"><script>document.documentElement.setAttribute\("data-theme","light"\)</script>', '', s).replace(MARK, '')
            s = re.sub(r'<div class="lab-head">(.*?)</div>(?=\s*(?:<p|<h2|<section|<div|<ul|<figure))', r'\1', s, count=1, flags=re.S) if False else s
            if 'src="/theme.js"' not in s and '<!-- pk-theme-js-removed -->' in s:
                s = s.replace('<!-- pk-theme-js-removed -->', '<script src="/theme.js"></script>')
        else:
            s = wrap_head(s)
            s = new_footer(s)
            if MARK not in s:
                s = s.replace('</head>', BLOCK + '</head>', 1)
            s = re.sub(r'href="/labtheme\.css(\?v=\w+)?"', 'href="/labtheme.css?v=' + VER + '"', s)
            s = s.replace('<script src="/theme.js"></script>', '<!-- pk-theme-js-removed -->')
        if s != o:
            open(p, 'w', encoding='utf-8').write(s); n += 1
print('changed', n)
