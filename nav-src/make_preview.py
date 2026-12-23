#!/usr/bin/env python3
"""Copies the site to a folder and turns root-absolute links into relative ones, so it can be opened from any path
(used for private previews; the live site keeps its absolute links).
Run:  python3 -I nav-src/make_preview.py praisekoobee-github-pages /tmp/preview
"""
import os, re, shutil, sys

SRC, DST = sys.argv[1], sys.argv[2]
if os.path.exists(DST):
    shutil.rmtree(DST)
shutil.copytree(SRC, DST)

TOP = r'(?:lean-sensei|lean-games|library|consulting|frameworks|learning-hub|advisory)'


def rel(target, fdir):
    """target is root-absolute like /a/b/#x ; fdir is the folder of the file, relative to the site root ('' for root)."""
    path, hashq = re.match(r'([^#?]*)(.*)', target).groups()
    p = path.lstrip('/')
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
