"""XY figure for the Master lessons: points and/or lines, labelled axes with round tick values, series names in the right margin. Same dark-panel colours as figs.py."""
import math
from html import escape as E
import figs
from figs import INK, MUTED, ACC, LINE, _wrap, _axes, side_labels
BLUE, RED, GREEN = '#7FB2E5', '#E8706A', '#7FC08C'
def _nice(lo, hi, n=5):
    if hi <= lo: hi = lo + 1
    raw = (hi - lo) / n; mag = 10 ** math.floor(math.log10(raw)); step = min((m * mag for m in (1, 2, 2.5, 5, 10) if m * mag >= raw), default=mag)
    a = math.floor(lo / step + 1e-9) * step; b = math.ceil(hi / step - 1e-9) * step
    t = []; v = a
    while v <= b + step * 1e-6: t.append(round(v, 10)); v += step
    return a, b, t
def _fmt(v): return ('%g' % v) if abs(v) < 1e5 else '%.0e' % v
def xy(title, series, caption, xlabel, ylabel, xlim=None, ylim=None, ybase0=False):
    """series: list of dict(name, x, y, kind='line'|'pts'|'both', color). Axes get round limits; series names sit in the right margin level with the last point."""
    X0, Y0, X1, Y1 = 66, 18, 440, 232
    allx = [v for s in series for v in s['x']]; ally = [v for s in series for v in s['y']]
    xa, xb, xt = _nice(*(xlim or (min(allx), max(allx)))); ya, yb, yt = _nice(*(ylim or ((0 if ybase0 else min(ally)), max(ally))))
    px = lambda v: X0 + (v - xa) / (xb - xa) * (X1 - X0 - 6) + 3; py = lambda v: Y1 - (v - ya) / (yb - ya) * (Y1 - Y0 - 6) - 3
    s_ = _axes(X0, Y0, X1, Y1, xlabel, ylabel)
    for v in yt: s_ += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-width=".5" opacity=".45"/><text x="%d" y="%.1f" fill="%s" font-size="11.5" text-anchor="end">%s</text>' % (X0, py(v), X1, py(v), LINE, X0 - 5, py(v) + 4, MUTED, _fmt(v))
    for v in xt: s_ += '<text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%s</text>' % (px(v), Y1 + 15, MUTED, _fmt(v))
    labs = []
    for s in series:
        col = s.get('color', ACC); kind = s.get('kind', 'both'); pts = [(px(a), py(b)) for a, b in zip(s['x'], s['y'])]
        if kind in ('line', 'both') and len(pts) > 1: s_ += '<polyline fill="none" stroke="%s" stroke-width="%s" points="%s"/>' % (col, s.get('width', 2), ' '.join('%.1f,%.1f' % p for p in pts))
        if kind in ('pts', 'both'):
            for (a, b) in pts: s_ += '<circle cx="%.1f" cy="%.1f" r="%s" fill="%s" opacity=".9"/>' % (a, b, s.get('r', 3.8), col)
        if s.get('name'): labs.append((pts[-1][1], s['name'], col))
    s_ += side_labels(X1 + 10, labs, Y0, Y1)
    return _wrap(s_, title, caption)

def hbars(title, cats, vals, caption, xlabel, fmt='%g'):
    """Horizontal bars that may be negative: a zero line, names at the left, values at the bar ends."""
    n = len(cats); lw = min(240, max(150, int(max(len(c) for c in cats) * 6.4) + 12)); x0, x1 = lw + 14, 520; rowh = 34; y = 12
    lo = min(0, min(vals)); hi = max(0, max(vals)); span = (hi - lo) or 1; pad = 40
    zx = x0 + (-lo) / span * (x1 - x0 - pad)
    s = ''
    for c, v in zip(cats, vals):
        w = abs(v) / span * (x1 - x0 - pad); xs = zx if v >= 0 else zx - w; cy = y + rowh / 2
        s += '<text x="%d" y="%.1f" fill="%s" font-size="12" text-anchor="end">%s</text>' % (lw, cy + 4, INK, E(c))
        s += '<rect x="%.1f" y="%.1f" width="%.1f" height="18" fill="%s"/>' % (xs, cy - 9, w, ACC if v >= 0 else RED)
        s += '<text x="%.1f" y="%.1f" fill="%s" font-size="13" font-weight="700" text-anchor="start">%s</text>' % ((xs + w + 6) if v >= 0 else (zx + 6), cy + 5, INK, fmt % v)   # a negative value is written to the right of the zero line, clear of the names
        y += rowh
    s += '<line x1="%.1f" y1="8" x2="%.1f" y2="%d" stroke="%s"/>' % (zx, zx, y, MUTED)
    s += '<text x="%d" y="%d" fill="%s" font-size="12" text-anchor="middle">%s</text>' % ((x0 + x1) // 2, y + 22, MUTED, E(xlabel))
    return _wrap(s, title, caption, h=y + 34)
