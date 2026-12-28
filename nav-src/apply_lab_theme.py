#!/usr/bin/env python3
"""Puts the Lab look (navy, teal, pale blue-grey, white cards, system sans) on every page except the Engineering Lab.
Idempotent. Adds /labtheme.css, forces the light theme and drops the light/dark toggle script.
Run:  python3 -I nav-src/apply_lab_theme.py praisekoobee-github-pages        (add --undo to reverse)
"""
import os, re, sys
ROOT = sys.argv[1]
UNDO = '--undo' in sys.argv
MARK = '<!-- pk-lab-theme -->'
BLOCK = MARK + '<link rel="stylesheet" href="/labtheme.css"><script>document.documentElement.setAttribute("data-theme","light")</script>'
# Engineering Lab (someone else's work): never touched
SKIP_DIRS = ('learning-hub/engineering-lab', 'lean-games/statistical-engineering-lab', 'lean-games/plant-manager')
def skip(rel):
    d = os.path.dirname(rel)
    return any(d == s or d.startswith(s + '/') for s in SKIP_DIRS) or re.match(r'lean-games/[a-z-]+-lab(/|$)', d)
n = 0
for r, ds, fs in os.walk(ROOT):
    for f in fs:
        if not f.endswith('.html'): continue
        p = os.path.join(r, f); rel = os.path.relpath(p, ROOT)
        if skip(rel): continue
        s = open(p, encoding='utf-8').read(); o = s
        if UNDO:
            s = s.replace(BLOCK, '').replace(MARK, '')
            if 'src="/theme.js"' not in s and '<!-- pk-theme-js-removed -->' in s:
                s = s.replace('<!-- pk-theme-js-removed -->', '<script src="/theme.js"></script>')
        else:
            if MARK not in s:
                s = s.replace('</head>', BLOCK + '</head>', 1)
            s = s.replace('<script src="/theme.js"></script>', '<!-- pk-theme-js-removed -->')
        if s != o:
            open(p, 'w', encoding='utf-8').write(s); n += 1
print('changed', n)
