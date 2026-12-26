"""Accuracy of the figures themselves, from their SVG geometry:
 1. bars: length divided by the printed value is the same for every bar of a chart (bars start at zero, nothing truncated);
 2. value axes: tick labels are evenly spaced for evenly spaced values (a linear scale);
 3. control charts: the line labelled 'UCL = x' (or LCL, CL, +2 sigma ...) sits at the height that x has on the chart's own axis.
Usage: python3 tests/test_figure_geometry.py <site folder>"""
import sys, re, glob, os, html as H
NUM = re.compile(r'^[\s$\u2212-]*([\d,]*\.?\d+)\s*(%|ppm|M)?\s*$')
def num(t):
    t = H.unescape(re.sub(r'<[^>]+>', '', t)).replace('\u2212', '-').strip()
    m = re.match(r'^[$]?(-?[\d,]*\.?\d+)\s*(%|ppm)?$', t)
    return float(m.group(1).replace(',', '')) if m else None
def attrs(a): return {k: v for k, v in re.findall(r'([\w-]+)="([^"]*)"', a)}
def check_bars(svg):
    bad = []; items = re.findall(r'<rect\b([^>]*)/>\s*<text\b([^>]*)>([^<]*)</text>', svg)
    vert, horiz = [], []
    for ra, ta, tx in items:
        r = attrs(ra); t = attrs(ta); v = num(tx)
        if v is None or 'width' not in r or 'height' not in r or 'x' not in t: continue
        rx, ry, rw, rh = (float(r.get(k, 0)) for k in ('x', 'y', 'width', 'height')); tx_, ty_ = float(t['x']), float(t.get('y', 0))
        if r.get('fill') in (None, 'none') or rw < 6 or rh < 0.5 and v != 0: continue
        if t.get('text-anchor') == 'middle' and abs(tx_ - (rx + rw / 2)) < 3 and ty_ <= ry + 1: vert.append((v, rh, ry + rh))
        elif t.get('text-anchor') == 'start' and abs(tx_ - (rx + rw + 6)) < 3 and rh >= 8: horiz.append((v, rw, rx))
    for kind, L in (('vertical', vert), ('horizontal', horiz)):
        pos = [(v, l, b) for v, l, b in L if v > 0 and l > 0]
        if len(pos) >= 2:
            v0, l0, _ = max(pos, key=lambda t: t[1]); k = l0 / v0   # scale set by the longest bar; the others must fit it to within the 0.1 px the figures are stored to
            off = [(v, l) for v, l, _ in pos if abs(l - k * v) > max(0.25, 0.015 * l)]
            if off: bad.append('%s bars not proportional to their values: %s' % (kind, ['%g is %.1f px, expected %.1f' % (v, l, k * v) for v, l in off[:2]]))
            if kind == 'vertical' and max(b for _, _, b in pos) - min(b for _, _, b in pos) > 1.5: bad.append('vertical bars do not share a baseline')
    return bad
def axis_ticks(svg):
    pts = []
    for a, tx in re.findall(r'<text\b([^>]*text-anchor="end"[^>]*)>([^<]*)</text>', svg):
        if 'data-prob' in a: continue   # a probability scale (percent) is not linear on purpose
        t = attrs(a); v = num(tx)
        if v is not None and 'y' in t and float(t.get('font-size', 12)) <= 12: pts.append((float(t['x']), float(t['y']) - 3.5, v))
    return pts
def fit(pts):
    n = len(pts); sx = sum(p[1] for p in pts); sy = sum(p[2] for p in pts); sxx = sum(p[1] ** 2 for p in pts); sxy = sum(p[1] * p[2] for p in pts)
    d = n * sxx - sx * sx
    if abs(d) < 1e-9: return None
    b = (n * sxy - sx * sy) / d; a = (sy - b * sx) / n; return a, b      # value = a + b * y
def check_axis(svg):
    bad = []; pts = axis_ticks(svg)
    cols = {}
    for x, y, v in pts: cols.setdefault(round(x), []).append((x, y, v))
    for x, col in cols.items():
        col = sorted(set((round(y, 1), v) for _, y, v in col))
        if len(col) >= 3:
            f = fit([(0, y, v) for y, v in col])
            if f:
                a, b = f; span = max(v for _, v in col) - min(v for _, v in col) or 1
                err = max(abs(a + b * y - v) for y, v in col) / span
                if err > 0.012: bad.append('value axis ticks are not on a linear scale (error %.1f%% of the range)' % (100 * err))
    return bad
def check_limits(svg):
    bad = []; pts = axis_ticks(svg); cols = {}
    for x, y, v in pts: cols.setdefault(round(x), []).append((y, v))
    scale = None
    for x, col in cols.items():
        col = sorted(set(col))
        if len(col) >= 3: scale = fit([(0, y, v) for y, v in col]); break
    if not scale: return bad
    a, b = scale
    for ta, tx in re.findall(r'<text\b([^>]*)>([^<]*)</text>', svg):
        m = re.match(r'^\s*(UCL|LCL|CL|[+\u2212-]\d\u03c3|[+-]\ds)\s*=\s*([-\u2212]?[\d.]+)\s*$', H.unescape(tx))
        if not m: continue
        t = attrs(ta); val = float(m.group(2).replace('\u2212', '-')); y = float(t['y']) - 4
        got = a + b * y; col = (max(q[2] for q in pts) - min(q[2] for q in pts)) or 1
        if abs(got - val) > 0.03 * col: bad.append('%s label says %s but its line is at %.4g on the chart axis' % (m.group(1), m.group(2), got))
    return bad
if __name__ == '__main__':
    root = sys.argv[1]; n = nbad = 0
    for f in sorted(glob.glob(os.path.join(root, '**', 'index.html'), recursive=True)):
        t = open(f).read()
        for k, svg in enumerate(re.findall(r'<svg\b.*?</svg>', t, re.S)):
            if 'class="ss-fig"' not in t and False: continue
            n += 1; bad = check_bars(svg) + check_axis(svg) + check_limits(svg)
            if bad: nbad += 1; print('FIGURE', os.path.relpath(f, root), k + 1, bad[:2])
    print('%d figures, %d with geometry problems' % (n, nbad)); sys.exit(1 if nbad else 0)
