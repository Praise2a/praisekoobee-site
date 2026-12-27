#!/usr/bin/env python3
"""Stops the flat SVG funnel flashing before the 3D one on the home page and /frameworks/ (idempotent).
A tiny script in <head> adds class js3d to <html> when canvas works; CSS (pk.css) then hides the SVG and shows the dark canvas panel
from the first paint, at its final height. If /funnel3d.js has not started within 4 s, fails to load, or throws, js3d is removed and the SVG shows.
Without scripts the class is never added, so the SVG stays. build_pages.py writes the same snippet into the home page head.
Run:  python3 -I nav-src/apply_funnel_first_paint.py praisekoobee-github-pages
"""
import os, sys
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
SNIP = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'funnel_first_paint.html'), encoding='utf-8').read()
for rel in ('index.html', 'frameworks/index.html'):
    p = os.path.join(ROOT, rel)
    s = open(p, encoding='utf-8').read()
    if '<!-- pk-f3d-first-paint -->' in s:
        continue
    s = s.replace('</head>', SNIP + '</head>', 1)
    s = s.replace('<script src="/funnel3d.js" defer></script>', '<script src="/funnel3d.js" defer onerror="document.documentElement.classList.remove(\'js3d\')"></script>', 1)
    open(p, 'w', encoding='utf-8').write(s); print('patched', rel)
