#!/usr/bin/env python3
"""Copies the site to a folder and turns root-absolute links into relative ones, so it can be opened from any path
(used for private previews; the live site keeps its absolute links).
Run:  python3 -I nav-src/make_preview.py praisekoobee-github-pages /tmp/preview
"""
import os, re, shutil, sys

SRC, DST = sys.argv[1], sys.argv[2]
ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None   # optional: page folders to keep; other links point at the live site
if os.path.exists(DST):
    shutil.rmtree(DST)
shutil.copytree(SRC, DST)
LIVE = 'https://praisekoobee.com'
if ONLY is not None:
    for d, ds, fs in list(os.walk(DST, topdown=False)):
        for f in fs:
            p = os.path.join(d, f)
            rp = os.path.relpath(p, DST)
            top = rp.split(os.sep)[0]
            keep_page = f == 'index.html' and os.path.dirname(rp) in ONLY
            keep_asset = f != 'index.html' and (os.path.dirname(rp) == '' or os.path.dirname(rp) in ONLY or rp.startswith(tuple(a for a in ONLY if a.endswith('*')))
                                               or (os.path.dirname(rp).split(os.sep)[0] + '/*') in ONLY)
            if not (keep_page or keep_asset):
                os.remove(p)

TOP = r'(?:lean-sensei|lean-games|library|consulting|frameworks|learning-hub|advisory)'


def rel(target, fdir):
    """target is root-absolute like /a/b/#x ; fdir is the folder of the file, relative to the site root ('' for root)."""
    path, hashq = re.match(r'([^#?]*)(.*)', target).groups()
    p = path.lstrip('/')
    if ONLY is not None:
        q = p.rstrip('/') if (p == '' or p.endswith('/') or '.' not in os.path.basename(p)) else None
        if q is not None and q not in ONLY:
            return LIVE + target
        if q is None and not os.path.exists(os.path.join(DST, p)):
            return LIVE + target
    if p == '' or p.endswith('/'):
        p += 'index.html'
    elif '.' not in os.path.basename(p):
        p += '/index.html'
    r = os.path.relpath(p, fdir or '.')
    return r + hashq


def fix_attrs(s, fdir):
    def sub(m):
        v = m.group(2)
        if v.startswith('//'):
            return m.group(0)
        return '%s"%s"' % (m.group(1), rel(v, fdir))
    s = re.sub(r'((?:href|src|action)=)"(/[^"]*)"', sub, s)
    # import map entries
    def imp(m):
        v = m.group(2)
        if v.endswith('/'):
            return '%s"%s"' % (m.group(1), rel(v + 'x.js', fdir)[:-4])
        return '%s"%s"' % (m.group(1), rel(v, fdir))
    s = re.sub(r'("(?:three|three/addons/)":)"(/[^"]*)"', imp, s)
    return s


def fix_js_strings(s, fdir):
    def sub(m):
        q, v = m.group(1), m.group(2)
        return '%s%s%s' % (q, rel(v, fdir), q)
    return re.sub(r'(["\'])(/' + TOP + r'(?:/[^"\'\s]*)?)\1', sub, s)


for d, _, fs in os.walk(DST):
    fdir = os.path.relpath(d, DST)
    fdir = '' if fdir == '.' else fdir
    for f in fs:
        p = os.path.join(d, f)
        if f.endswith('.html'):
            s = open(p, encoding='utf-8').read()
            s = fix_attrs(s, fdir)
            s = fix_js_strings(s, fdir)
            open(p, 'w', encoding='utf-8').write(s)
        elif f.endswith('.js') and '/vendor' not in d:
            s = open(p, encoding='utf-8', errors='ignore').read()
            s2 = fix_js_strings(s, fdir)
            if s2 != s:
                open(p, 'w', encoding='utf-8').write(s2)
print('preview written to', DST)
