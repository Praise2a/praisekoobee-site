"""Small SVG figure helpers for lessons. Original drawings, no outside assets. Every figure comes with a text description
(figcaption) so it can be read without seeing the picture. Colours use CSS variables so both themes work."""
import math, re
from esc import escape as E

W, H = 560, 300
# Figure panels are dark in both themes, so the drawing uses fixed light colours (never the page theme variables).
INK = '#EDE6D8'; MUTED = '#B9B0A0'; ACC = '#C9A66B'; LINE = '#5A5348'; PANEL = '#1B1917'
_VARMAP = {'paper': INK, 'ink': INK, 'muted': MUTED, 'accent': ACC, 'line': LINE, 'bg': '#111111'}

def _fix(svg): return re.sub(r'var\(--([a-z]+),\s*(#[0-9a-fA-F]{3,6})\)', lambda m: _VARMAP.get(m.group(1), m.group(2)), svg)

def _tilt_pad(svg):
    """Extra room on the left for tilted category names, so the first one is never cut off at the edge of the figure."""
    pad = 0.0
    for m in re.finditer(r'<text transform="translate\(([-\d.]+),([-\d.]+)\) rotate\(-35\)"[^>]*font-size="([\d.]+)"[^>]*>([^<]*)</text>', svg):
        x, size, t = float(m.group(1)), float(m.group(3)), re.sub(r'&[a-z#0-9]+;', 'x', m.group(4))
        pad = max(pad, len(t) * size * 0.56 * math.cos(math.radians(35)) - x + 10)
    return int(math.ceil(pad)) if pad > 0 else 0

def _wrap(svg, title, caption, w=W, h=H):
    svg = _fix(svg); pad = _tilt_pad(svg)
    if pad: w2 = w + pad; return ('<figure class="ss-fig"><svg viewBox="%d 0 %d %d" role="img" aria-label="%s" xmlns="http://www.w3.org/2000/svg" style="width:100%%;max-width:%dpx;height:auto;font-family:inherit">%s</svg><figcaption><b>%s.</b> %s</figcaption></figure>') % (-pad, w2, h, E(title), w2, svg, E(title), E(caption))
    return ('<figure class="ss-fig"><svg viewBox="0 0 %d %d" role="img" aria-label="%s" xmlns="http://www.w3.org/2000/svg" style="width:100%%;max-width:%dpx;height:auto;font-family:inherit">%s</svg>'
            '<figcaption><b>%s.</b> %s</figcaption></figure>') % (w, h, E(title), w, svg, E(title), E(caption))

def _axes(x0, y0, x1, y1, xlabel='', ylabel=''):
    s = '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s"/><line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s"/>' % (x0, y1, x1, y1, MUTED, x0, y0, x0, y1, MUTED)
    if xlabel: s += '<text x="%d" y="%d" fill="%s" font-size="12" text-anchor="middle">%s</text>' % ((x0 + x1) // 2, y1 + 36, MUTED, E(xlabel))
    if ylabel: s += '<text transform="translate(14,%d) rotate(-90)" fill="%s" font-size="12" text-anchor="middle">%s</text>' % ((y0 + y1) // 2, MUTED, E(ylabel))
    return s

def side_labels(x, items, y0, y1, size=12, gap=14):
    """Labels in a right-hand margin, level with their lines. items: (y, text, fill). Close labels are pushed apart so they never overlap."""
    its = sorted([[y, t, f] for y, t, f in items], key=lambda a: a[0]); pos = [a[0] + size * 0.35 for a in its]
    for i in range(1, len(pos)):
        if pos[i] - pos[i - 1] < gap: pos[i] = pos[i - 1] + gap
    over = pos[-1] - (y1 + 4) if pos else 0
    if over > 0: pos = [p - over for p in pos]
    for i in range(len(pos) - 2, -1, -1):
        if pos[i + 1] - pos[i] < gap: pos[i] = pos[i + 1] - gap
    return ''.join('<text x="%d" y="%.1f" fill="%s" font-size="%d">%s</text>' % (x, pos[i], a[2], size, E(a[1])) for i, a in enumerate(its))

def _lines(t, width, maxlines=3):
    words = t.split(); out = []; cur = ''
    for w in words:
        if cur and len(cur) + 1 + len(w) > width: out.append(cur); cur = w
        else: cur = (cur + ' ' + w).strip()
    out.append(cur)
    return out[:maxlines]

def cat_labels(cats, centers, bw, y, size=12, gap=22):
    """Category names under a bar chart. Each name is wrapped inside its own column with at least `gap` px between neighbours;
    if any word is wider than the column the names are tilted instead. Returns (svg, height_below_y)."""
    cw = size * 0.55; fit = max(int((bw - gap) / cw), 1)
    def wrap(t):
        out = []; cur = ''
        for w in str(t).split():
            if cur and len(cur) + 1 + len(w) > fit: out.append(cur); cur = w
            else: cur = (cur + ' ' + w).strip()
        return out + [cur]
    lines = [wrap(c) for c in cats]
    tilt = fit < 5 or any(len(w) > fit for ln in lines for l in ln for w in l.split())
    if tilt:
        svg = ''.join('<text transform="translate(%.1f,%d) rotate(-35)" fill="%s" font-size="%d" text-anchor="end">%s</text>' % (cx + 4, y, INK, size, E(str(c))) for c, cx in zip(cats, centers))
        return svg, int(max(len(str(c)) for c in cats) * cw * 0.6) + 14
    svg = ''.join('<text x="%.1f" y="%d" fill="%s" font-size="%d" text-anchor="middle">%s</text>' % (cx, y, INK, size, ''.join('<tspan x="%.1f" dy="%d">%s</tspan>' % (cx, 0 if j == 0 else size + 3, E(t)) for j, t in enumerate(ln))) for ln, cx in zip(lines, centers))
    return svg, (size + 3) * (max(len(l) for l in lines) - 1) + 14

def pareto(title, cats, vals, caption, ylabel='Count'):
    tot = sum(vals); x0, y0, x1, y1 = 56, 24, 508, 230; n = len(vals); bw = (x1 - x0) / n
    ymax = tot or 1; s = _axes(x0, y0, x1, y1, '', ylabel)
    cum = 0; pts = []; ls, lh = cat_labels(cats, [x0 + i * bw + bw * .15 + bw * .35 for i in range(n)], bw, y1 + 17, 11.5)
    s += ls
    for i, (c, v) in enumerate(zip(cats, vals)):
        hh = (y1 - y0) * v / ymax; x = x0 + i * bw + bw * .15
        s += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>' % (x, y1 - hh, bw * .7, hh, ACC)
        inside = hh >= 22
        s += '<text x="%.1f" y="%.1f" fill="%s" font-size="13" font-weight="700" text-anchor="middle">%d</text>' % (x + bw * .35, (y1 - hh + 16) if inside else (y1 - hh - 5), '#111111' if inside else INK, v)
        cum += v; pts.append((x + bw * .35, y1 - (y1 - y0) * cum / tot))
    s += '<polyline fill="none" stroke="%s" stroke-width="2" points="%s"/>' % (INK, ' '.join('%.1f,%.1f' % p for p in pts))
    for px, py in pts: s += '<circle cx="%.1f" cy="%.1f" r="3" fill="%s"/>' % (px, py, INK)
    y80 = y1 - (y1 - y0) * .8
    s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-dasharray="4 4"/><text x="%d" y="%.1f" fill="%s" font-size="12">80%%</text>' % (x0, y80, x1, y80, MUTED, x1 + 4, y80 + 4, MUTED)
    s += '<text x="%d" y="%d" fill="%s" font-size="11.5">Bars and line share one scale: the top is the total (100%%)</text>' % (x0 + 6, y0 - 8, MUTED)
    return _wrap(s, title, caption, h=max(H, y1 + 17 + lh + 6))

def histogram(title, edges, counts, caption, xlabel='', lsl=None, usl=None, ylabel='Number of readings', unit=1, label_min=0):
    x0, y0, x1, y1 = 56, 24, 520, 230; n = len(counts); bw = (x1 - x0) / n; ymax = max(counts) * 1.15
    s = _axes(x0, y0, x1, y1, xlabel, ylabel); lo, hi = edges[0], edges[-1]
    for lim, lab in ((lsl, 'LSL'), (usl, 'USL')):   # limit lines first, so bars and their counts are drawn over them
        if lim is not None:
            x = x0 + (lim - lo) / (hi - lo) * (x1 - x0)
            s += '<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-width="2" stroke-dasharray="5 4"/><text x="%.1f" y="%d" fill="%s" font-size="12" text-anchor="middle">%s</text>' % (x, y0, x, y1, INK, x, y0 - 6, INK, lab)
    for i, c in enumerate(counts):
        hh = (y1 - y0) * c / ymax
        s += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s" opacity=".85" stroke="var(--bg,#fff)"/>' % (x0 + i * bw, y1 - hh, bw, hh, ACC)
        if c >= label_min * max(counts): s += '<text x="%.1f" y="%.1f" fill="%s" font-size="12" text-anchor="middle" stroke="%s" stroke-width="3.5" paint-order="stroke">%s</text>' % (x0 + i * bw + bw / 2, y1 - hh - 3, INK, PANEL, ('%d' % c) if unit == 1 else ('%g' % round(c / unit, 1)))
    for i, e in enumerate(edges):
        s += '<text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%g</text>' % (x0 + i * bw, y1 + 14, MUTED, e)
    return _wrap(s, title, caption)

def scatter(title, xs, ys, caption, xlabel, ylabel, fit=None, tickfmt='%g'):
    x0, y0, x1, y1 = 60, 20, 520, 230; xl, xh = min(xs), max(xs); yl, yh = min(ys), max(ys)
    px = lambda v: x0 + (v - xl) / (xh - xl) * (x1 - x0 - 20) + 10; py = lambda v: y1 - (v - yl) / (yh - yl) * (y1 - y0 - 20) - 10
    s = _axes(x0, y0, x1, y1, xlabel, ylabel)
    for xv, yv in zip(xs, ys): s += '<circle cx="%.1f" cy="%.1f" r="4" fill="%s" opacity=".85"/>' % (px(xv), py(yv), ACC)
    if fit:
        a, b = fit; s += '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="2"/>' % (px(xl), py(a + b * xl), px(xh), py(a + b * xh), INK)
    for v in (xl, xh): s += '<text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%s</text>' % (px(v), y1 + 14, MUTED, tickfmt % v)
    for v in (yl, yh): s += '<text x="%d" y="%.1f" fill="%s" font-size="11.5" text-anchor="end">%s</text>' % (x0 - 4, py(v) + 3, MUTED, tickfmt % v)
    return _wrap(s, title, caption)

def runchart(title, ys, caption, xlabel='Day', ylabel='Value', median=None, mark=None):
    x0, y0, x1, y1 = 56, 20, 452, 230; n = len(ys); yl, yh = min(ys) * .9, max(ys) * 1.08
    px = lambda i: x0 + 10 + i * (x1 - x0 - 20) / (n - 1); py = lambda v: y1 - (v - yl) / (yh - yl) * (y1 - y0 - 10)
    s = _axes(x0, y0, x1, y1, xlabel, ylabel)
    s += '<polyline fill="none" stroke="%s" stroke-width="1.5" points="%s"/>' % (INK, ' '.join('%.1f,%.1f' % (px(i), py(v)) for i, v in enumerate(ys)))
    for i, v in enumerate(ys):
        hot = mark and mark[0] <= i + 1 <= mark[1]
        s += '<circle cx="%.1f" cy="%.1f" r="%d" fill="%s"/>' % (px(i), py(v), 5 if hot else 3.5, ACC if hot else INK)
        if (i + 1) % 5 == 0 or i == 0: s += '<text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%d</text>' % (px(i), y1 + 14, MUTED, i + 1)
    if median is not None:
        s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-dasharray="5 4"/>' % (x0, py(median), x1, py(median), MUTED) + side_labels(x1 + 8, [(py(median), 'median %.1f' % median, INK)], y0, y1)
    return _wrap(s, title, caption)

def fishbone(title, effect, bones, caption):
    """bones: list of (category, [causes]) split evenly above and below the spine."""
    w, h = 600, 320; s = '<line x1="30" y1="160" x2="470" y2="160" stroke="%s" stroke-width="2.5"/><polygon points="470,150 490,160 470,170" fill="%s"/>' % (INK, INK)
    s += '<rect x="492" y="136" width="100" height="48" rx="4" fill="none" stroke="%s"/><text x="542" y="157" fill="%s" font-size="11.5" text-anchor="middle">%s</text>' % (ACC, INK, E(effect[0]))
    if len(effect) > 1: s += '<text x="542" y="172" fill="%s" font-size="11.5" text-anchor="middle">%s</text>' % (INK, E(effect[1]))
    top = bones[:len(bones) // 2 + len(bones) % 2]; bot = bones[len(top):]
    for row, sign in ((top, -1), (bot, 1)):
        for i, (cat, causes) in enumerate(row):
            xr = 200 + i * 135; xa = xr - 50
            ya = 160 + sign * 110
            s += '<line x1="%d" y1="%d" x2="%d" y2="160" stroke="%s" stroke-width="1.8"/>' % (xa, ya, xr, INK)
            s += '<text x="%d" y="%d" fill="%s" font-size="12" font-weight="600" text-anchor="middle">%s</text>' % (xa, ya + (-8 if sign < 0 else 18), ACC, E(cat))
            for j, c in enumerate(causes):
                fy = 160 + sign * (28 + j * 26); fx = xr - (xr - xa) * (28 + j * 26) / 110
                s += '<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s"/><text x="%.1f" y="%d" fill="%s" font-size="12" text-anchor="end">%s</text>' % (fx, fy, fx - 18, fy, MUTED, fx - 21, fy + 4, INK, E(c))
    return _wrap(s, title, caption, w, h)

def flowchart(title, steps, caption):
    """steps: list of (kind, label) where kind is 'start', 'step' or 'decision'. Drawn left to right in rows of 3."""
    w = 600; per = 3; rows = math.ceil(len(steps) / per); h = 40 + rows * 96; s = ''; pos = []
    for i, (k, lab) in enumerate(steps):
        r, c = divmod(i, per); c = c if r % 2 == 0 else per - 1 - c
        cx, cy = 100 + c * 200, 52 + r * 96; pos.append((cx, cy))
        if k == 'decision':
            s += '<polygon points="%d,%d %d,%d %d,%d %d,%d" fill="none" stroke="%s" stroke-width="1.6"/>' % (cx, cy - 34, cx + 78, cy, cx, cy + 34, cx - 78, cy, ACC)
        elif k == 'start':
            s += '<rect x="%d" y="%d" width="130" height="44" rx="22" fill="none" stroke="%s" stroke-width="1.6"/>' % (cx - 65, cy - 22, INK)
        else:
            s += '<rect x="%d" y="%d" width="140" height="48" rx="4" fill="none" stroke="%s" stroke-width="1.6"/>' % (cx - 70, cy - 24, INK)
        words = lab.split(); lines = []; cur = ''
        for wd in words:
            if len(cur) + len(wd) + 1 > 18: lines.append(cur); cur = wd
            else: cur = (cur + ' ' + wd).strip()
        lines.append(cur)
        for li, t in enumerate(lines): s += '<text x="%d" y="%.1f" fill="%s" font-size="12" text-anchor="middle">%s</text>' % (cx, cy + 4 - (len(lines) - 1) * 6 + li * 12, INK, E(t))
    for i in range(len(pos) - 1):
        (ax, ay), (bx, by) = pos[i], pos[i + 1]
        if ay == by:
            d = 1 if bx > ax else -1; s += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s"/><polygon points="%d,%d %d,%d %d,%d" fill="%s"/>' % (ax + d * 80, ay, bx - d * 80, by, MUTED, bx - d * 80, by, bx - d * 90, by - 5, bx - d * 90, by + 5, MUTED)
        else:
            s += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s"/><polygon points="%d,%d %d,%d %d,%d" fill="%s"/>' % (ax, ay + 36, bx, by - 38, MUTED, bx, by - 28, bx - 5, by - 38, bx + 5, by - 38, MUTED)
    return _wrap(s, title, caption, w, h)

def checksheet(title, head, rows, caption):
    """A tally form as an HTML table (tallies as strokes), not an SVG."""
    def tally(n): return ('\u007c' * 4 + '\u0338 ') * (n // 5) + '|' * (n % 5)
    t = '<table><thead><tr>%s</tr></thead><tbody>%s</tbody></table>' % (''.join('<th scope="col">%s</th>' % E(x) for x in head), ''.join('<tr>%s</tr>' % ''.join(('<th scope="row">%s</th>' % E(str(c))) if j == 0 else '<td>%s</td>' % c for j, c in enumerate(r)) for r in rows))
    return '<figure class="ss-fig">%s<figcaption><b>%s.</b> %s</figcaption></figure>' % (t, E(title), E(caption))
