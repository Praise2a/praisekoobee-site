#!/usr/bin/env python3
"""Puts the Lab look (navy, teal, pale blue-grey, white cards, system sans) on every page except the Engineering Lab.
Idempotent. Adds /labtheme.css, forces the light theme and drops the light/dark toggle script.
Run:  python3 -I nav-src/apply_lab_theme.py praisekoobee-github-pages        (--undo removes the theme link; the header wrapper is removed with git checkout)
"""
import os, re, sys, hashlib
ROOT = sys.argv[1]
VER = hashlib.md5(open(os.path.join(ROOT, 'labtheme.css'), 'rb').read()).hexdigest()[:8]   # busts the browser cache whenever labtheme.css changes
UNDO = '--undo' in sys.argv
MARK = '<!-- pk-lab-theme -->'
BLOCK = MARK + '<link rel="stylesheet" href="/labtheme.css?v='+VER+'"><script>document.documentElement.setAttribute("data-theme","light")</script>'
CTA = '<p class="ft-cta"><a class="ft-btn" href="/#contact" data-contact>Get in Touch</a><a href="mailto:brief@praisekoobee.com">brief@praisekoobee.com</a><a href="https://www.linkedin.com/in/praisekoobee/" rel="me noopener" target="_blank">LinkedIn</a></p>'
ICON = '<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="icon" type="image/x-icon" href="/favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png"><link rel="icon" type="image/png" sizes="192x192" href="/favicon-192x192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">'
OLD_ICON = re.compile(r'<link rel="icon" href="data:image/svg\+xml[^"]*">')
# Engineering Lab (someone else's work): never touched
SKIP_DIRS = ('learning-hub/engineering-lab', 'lean-games/statistical-engineering-lab', 'lean-games/plant-manager')
def skip(rel):
    if rel == 'learning-hub/engineering-lab/index.html': return False   # landing page only (Praise, 2026-12-28); the labs and help pages stay untouched
    d = os.path.dirname(rel)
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
            if 'class="ft-cta"' not in s and 'class="ft-brand"' in s:   # footer: Get in Touch button, email and LinkedIn (links already on the site)
                s = re.sub(r'(<div class="ft-brand">.*?</p>)', lambda m: m.group(1) + CTA, s, count=1, flags=re.S)
            if MARK not in s:
                s = s.replace('</head>', BLOCK + '</head>', 1)
            s = re.sub(r'href="/labtheme\.css(\?v=\w+)?"', 'href="/labtheme.css?v=' + VER + '"', s)
            s = s.replace('<script src="/theme.js"></script>', '<!-- pk-theme-js-removed -->')
        if s != o:
            open(p, 'w', encoding='utf-8').write(s); n += 1
print('changed', n)
