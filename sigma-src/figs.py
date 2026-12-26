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

def cat_labels(cats, centers, bw, y, size=12, gap=22, ink=None):
    """Category names under a bar chart. Each name is wrapped inside its own column with at least `gap` px between neighbours;
    if any word is wider than the column the names are tilted instead. Returns (svg, height_below_y)."""
    ink = ink or INK; cw = size * 0.55; fit = max(int((bw - gap) / cw), 1)
    def wrap(t):
        out = []; cur = ''
        for w in str(t).split():
            if cur and len(cur) + 1 + len(w) > fit: out.append(cur); cur = w
            else: cur = (cur + ' ' + w).strip()
        return out + [cur]
    lines = [wrap(c) for c in cats]
    tilt = fit < 5 or any(len(w) > fit for ln in lines for l in ln for w in l.split())
    if tilt:
        svg = ''.join('<text transform="translate(%.1f,%d) rotate(-35)" fill="%s" font-size="%d" text-anchor="end">%s</text>' % (cx + 4, y, ink, size, E(str(c))) for c, cx in zip(cats, centers))
        return svg, int(max(len(str(c)) for c in cats) * cw * 0.6) + 14
    svg = ''.join('<text x="%.1f" y="%d" fill="%s" font-size="%d" text-anchor="middle">%s</text>' % (cx, y, ink, size, ''.join('<tspan x="%.1f" dy="%d">%s</tspan>' % (cx, 0 if j == 0 else size + 3, E(t)) for j, t in enumerate(ln))) for ln, cx in zip(lines, centers))
    return svg, (size + 3) * (max(len(l) for l in lines) - 1) + 14

def pareto(title, cats, vals, caption, ylabel='Count'):
    tot = sum(vals); x0, y0, x1, y1 = 62, 24, 504, 232; n = len(vals); bw = (x1 - x0) / n
    ymax = tot or 1; s = stat_frame(x0, y0, x1, y1, '', ylabel)
    for t in nice_ticks(0, tot, 5):   # left axis: counts; right axis: the same scale as a percent of the total
        yy = y1 - (y1 - y0) * t / ymax
        if t > 0: s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s"/>' % (x0, yy, x1, yy, S_GRID)
        s += '<text x="%d" y="%.1f" fill="%s" font-size="11" text-anchor="end">%s</text>' % (x0 - 5, yy + 4, S_MUTED, sfmt(t))
    for pc in (0, 20, 40, 60, 80, 100):
        s += '<text x="%d" y="%.1f" fill="%s" font-size="11">%d%%</text>' % (x1 + 5, y1 - (y1 - y0) * pc / 100.0 + 4, S_MUTED, pc)
    cum = 0; pts = []; ls, lh = cat_labels(cats, [x0 + i * bw + bw * .15 + bw * .35 for i in range(n)], bw, y1 + 17, 11.5, ink=S_INK)
    s += ls
    for i, (c, v) in enumerate(zip(cats, vals)):
        hh = (y1 - y0) * v / ymax; x = x0 + i * bw + bw * .15
        s += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s" stroke="%s"/>' % (x, y1 - hh, bw * .7, hh, S_BAR, S_EDGE)
        inside = hh >= 22
        s += '<text x="%.1f" y="%.1f" fill="%s" font-size="13" font-weight="700" text-anchor="middle">%d</text>' % (x + bw * .35, (y1 - hh + 16) if inside else (y1 - hh - 5), S_INK, v)
        cum += v; pts.append((x + bw * .35, y1 - (y1 - y0) * cum / tot))
    s += '<polyline fill="none" stroke="%s" stroke-width="1.5" points="%s"/>' % (S_RED, ' '.join('%.1f,%.1f' % p for p in pts))
    for px, py in pts: s += '<circle cx="%.1f" cy="%.1f" r="3.5" fill="%s" stroke="#fff" stroke-width=".8"/>' % (px, py, S_RED)
    y80 = y1 - (y1 - y0) * .8
    s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-dasharray="1 4" stroke-linecap="round"/>' % (x0, y80, x1, y80, S_ZONE)
    return stat_wrap(s, title, caption, 'Bars: count. Red line: cumulative percent. Dotted line: 80%', h=max(H, y1 + 17 + lh + 6))

# ---- Statistical figures (histograms, scatter and probability plots, run and control charts): one look for all of them, the
# layout a statistics package uses: a white panel, a title with a subtitle, a framed plot area, blue data, red limits and fitted
# lines, green centre lines, red squares on points that fail a test. Original drawing code, our own data.
S_INK = '#222222'; S_MUTED = '#555555'; S_GRID = '#E6E6E6'; S_FRAME = '#8C8C8C'; S_BLUE = '#1F63C6'; S_BAR = '#82B4E8'; S_EDGE = '#2A5FA8'
S_RED = '#D4202A'; S_GREEN = '#2E9D3A'; S_ZONE = '#7A7A7A'

def nice_ticks(lo, hi, n=5):
    span = hi - lo
    if span <= 0: return [lo]
    raw = span / n; mag = 10 ** math.floor(math.log10(raw))
    step = next(m * mag for m in (1, 2, 2.5, 5, 10) if m * mag >= raw)
    t = math.ceil(lo / step - 1e-9) * step; out = []
    while t <= hi + 1e-9: out.append(round(t, 10)); t += step
    return out

def sfmt(v): return ('%.4g' % v).replace('-', '\u2212')

def tick_text(ticks):
    """Labels for a list of ticks, all with the same number of decimals, so 1000 and 1000.5 are never both written 1000."""
    if not ticks: return []
    step = min([abs(b - a) for a, b in zip(ticks, ticks[1:])] or [abs(ticks[0]) or 1]); dec = 0
    while dec < 6 and abs(step * 10 ** dec - round(step * 10 ** dec)) > 1e-6: dec += 1
    return [('%.*f' % (dec, t)).replace('-', '\u2212') for t in ticks]

def stat_frame(x0, y0, x1, y1, xlabel='', ylabel=''):
    s = '<rect x="%d" y="%d" width="%d" height="%d" fill="none" stroke="%s"/>' % (x0, y0, x1 - x0, y1 - y0, S_FRAME)
    if xlabel: s += '<text x="%d" y="%d" fill="%s" font-size="12" text-anchor="middle">%s</text>' % ((x0 + x1) // 2, y1 + 36, S_INK, E(xlabel))
    if ylabel: s += '<text transform="translate(14,%d) rotate(-90)" fill="%s" font-size="12" text-anchor="middle">%s</text>' % ((y0 + y1) // 2, S_INK, E(ylabel))
    return s

def stat_wrap(svg, title, caption, sub='', w=W, h=H):
    top = 46; svg = _fix(svg); pad = _tilt_pad(svg)
    head = '<rect x="%d" y="-%d" width="%d" height="%d" fill="#fff"/><text x="12" y="-27" fill="%s" font-size="14" font-weight="700">%s</text>' % (-pad, top, w + pad, h + top, S_INK, E(title))
    if sub: head += '<text x="12" y="-10" fill="%s" font-size="11.5">%s</text>' % (S_MUTED, E(sub))
    return ('<figure class="ss-fig ss-stat"><svg viewBox="%d -%d %d %d" role="img" aria-label="%s" xmlns="http://www.w3.org/2000/svg" style="width:100%%;max-width:%dpx;height:auto;font-family:inherit">%s%s</svg>'
            '<figcaption><b>%s.</b> %s</figcaption></figure>') % (-pad, top, w + pad, h + top, E(title), w + pad, head, svg, E(title), E(caption))

def stat_legend(x, y, rows, size=12):
    """Small legend block at the right of the plot, one 'name value' pair per line, like the one a statistics package prints."""
    s = ''
    for i, (k, v) in enumerate(rows):
        s += '<text x="%d" y="%d" fill="%s" font-size="%d">%s</text><text x="%d" y="%d" fill="%s" font-size="%d" font-weight="700">%s</text>' % (x, y + i * 16, S_MUTED, size, E(k), x + 54, y + i * 16, S_INK, size, E(v))
    return s

def histogram(title, edges, counts, caption, xlabel='', lsl=None, usl=None, ylabel='Frequency', unit=1, label_min=0, normal=None, sub=None):
    n = len(counts); total = sum(counts); w = W + (104 if normal else 0)
    x0, y0, x1, y1 = 62, 24, w - 30 - (104 if normal else 0) + (0 if normal else 10), 232
    if normal: x1 = W - 30
    bw = (x1 - x0) / n; lo, hi = edges[0], edges[-1]; ymx = max(counts)
    if normal:
        mu, sd = normal; dens = lambda xv: total * (edges[1] - edges[0]) * math.exp(-((xv - mu) ** 2) / (2 * sd * sd)) / (sd * math.sqrt(2 * math.pi))
        ymx = max(ymx, dens(min(max(mu, lo), hi)))
    yt = nice_ticks(0, ymx * 1.08, 5); ymax = yt[-1] if yt[-1] >= ymx * 1.02 else ymx * 1.08
    s = stat_frame(x0, y0, x1, y1, xlabel, ylabel)
    for t in yt:
        yy = y1 - (y1 - y0) * t / ymax
        if t > 0: s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s"/>' % (x0, yy, x1, yy, S_GRID)
        s += '<text x="%d" y="%.1f" fill="%s" font-size="11" text-anchor="end">%s</text>' % (x0 - 5, yy + 4, S_MUTED, ('%g' % round(t / unit, 1)))
    for lim, lab in ((lsl, 'LSL'), (usl, 'USL')):   # limit lines first, so bars and their counts are drawn over them
        if lim is not None:
            x = x0 + (lim - lo) / (hi - lo) * (x1 - x0)
            s += '<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-width="1.5"/><text x="%.1f" y="%d" fill="%s" font-size="12" font-weight="700" text-anchor="middle">%s</text>' % (x, y0, x, y1, S_RED, x, y0 - 6, S_RED, lab)
    for i, c in enumerate(counts):
        hh = (y1 - y0) * c / ymax
        s += '<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s" stroke="%s"/>' % (x0 + i * bw, y1 - hh, bw, hh, S_BAR, S_EDGE)
        if c >= label_min * max(counts): s += '<text x="%.1f" y="%.1f" fill="%s" font-size="11.5" text-anchor="middle">%s</text>' % (x0 + i * bw + bw / 2, y1 - hh - 4, S_INK, ('%d' % c) if unit == 1 else ('%g' % round(c / unit, 1)))
    step = 2 if len(edges) > 14 else 1
    for i, e in enumerate(edges):
        if i % step == 0: s += '<text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%g</text>' % (x0 + i * bw, y1 + 14, S_MUTED, e)
    if normal:   # fitted normal curve and the legend that goes with it
        pts = ' '.join('%.1f,%.1f' % (x0 + (x1 - x0) * k / 80.0, y1 - (y1 - y0) * min(dens(lo + (hi - lo) * k / 80.0), ymax) / ymax) for k in range(81))
        s += '<polyline fill="none" stroke="%s" stroke-width="1.5" points="%s"/>' % (S_RED, pts)
        s += stat_legend(x1 + 14, y0 + 14, [('Mean', sfmt(mu)), ('StDev', sfmt(sd)), ('N', '%d' % total)])
    return stat_wrap(s, title, caption, sub if sub is not None else 'n = %d' % total, w=w)

def scatter(title, xs, ys, caption, xlabel, ylabel, fit=None, tickfmt='%g', probscale=False, legend=None, sub=None):
    w = W + (110 if legend else 0); x0, y0, x1, y1 = 62, 24, w - 30 - (110 if legend else 0) + (10 if not legend else 0), 232
    if legend: x1 = W - 30
    xl, xh = min(xs), max(xs); yl, yh = min(ys), max(ys)
    if probscale: yl, yh = min(yl, -2.4), max(yh, 2.4)
    px_pad = 0.05 * (xh - xl or 1); py_pad = 0.07 * (yh - yl or 1); xl -= px_pad; xh += px_pad; yl -= py_pad; yh += py_pad
    px = lambda v: x0 + (v - xl) / (xh - xl) * (x1 - x0); py = lambda v: y1 - (v - yl) / (yh - yl) * (y1 - y0)
    s = stat_frame(x0, y0, x1, y1, xlabel, 'Percent' if probscale else ylabel)
    if probscale:
        from statistics import NormalDist
        for pc in (1, 5, 10, 25, 50, 75, 90, 95, 99):
            zz = NormalDist().inv_cdf(pc / 100.0)
            if yl <= zz <= yh: s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s"/><text data-prob="1" x="%d" y="%.1f" fill="%s" font-size="11" text-anchor="end">%d</text>' % (x0, py(zz), x1, py(zz), S_GRID, x0 - 5, py(zz) + 4, S_MUTED, pc)
    else:
        yts = nice_ticks(yl, yh, 5)
        for t, lab in zip(yts, tick_text(yts)):
            s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s"/><text x="%d" y="%.1f" fill="%s" font-size="11" text-anchor="end">%s</text>' % (x0, py(t), x1, py(t), S_GRID, x0 - 5, py(t) + 4, S_MUTED, lab)
    xts = nice_ticks(xl, xh, 6)
    for t, lab in zip(xts, tick_text(xts)):
        s += '<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s"/><text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%s</text>' % (px(t), y0, px(t), y1, S_GRID, px(t), y1 + 14, S_MUTED, lab)
    if fit:
        a, b = fit; xa, xb = xl, xh
        if b != 0:   # keep the fitted line inside the plot area
            ends = sorted(((yl - a) / b, (yh - a) / b)); xa, xb = max(xl, ends[0]), min(xh, ends[1])
        s += '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="%s" stroke-width="1.5"/>' % (px(xa), py(a + b * xa), px(xb), py(a + b * xb), S_RED)
    for xv, yv in zip(xs, ys): s += '<circle cx="%.1f" cy="%.1f" r="3.5" fill="%s" stroke="#fff" stroke-width=".8"/>' % (px(xv), py(yv), S_BLUE)
    if legend: s += stat_legend(x1 + 14, y0 + 14, legend)
    return stat_wrap(s, title, caption, sub if sub is not None else 'n = %d' % len(xs), w=w)

def runchart(title, ys, caption, xlabel='Day', ylabel='Value', median=None, mark=None):
    x0, y0, x1, y1 = 62, 24, 452, 232; n = len(ys); lo, hi = min(ys), max(ys); pad = 0.08 * (hi - lo or 1); yl, yh = lo - pad, hi + pad
    px = lambda i: x0 + 10 + i * (x1 - x0 - 20) / (n - 1); py = lambda v: y1 - (v - yl) / (yh - yl) * (y1 - y0)
    s = stat_frame(x0, y0, x1, y1, xlabel, ylabel)
    yts = nice_ticks(yl, yh, 5)
    for t, lab in zip(yts, tick_text(yts)): s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s"/><text x="%d" y="%.1f" fill="%s" font-size="11" text-anchor="end">%s</text>' % (x0, py(t), x1, py(t), S_GRID, x0 - 5, py(t) + 4, S_MUTED, lab)
    if median is not None: s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-width="1"/>' % (x0, py(median), x1, py(median), S_GREEN)
    s += '<polyline fill="none" stroke="%s" stroke-width="1.5" points="%s"/>' % (S_BLUE, ' '.join('%.1f,%.1f' % (px(i), py(v)) for i, v in enumerate(ys)))
    for i, v in enumerate(ys):
        hot = mark and mark[0] <= i + 1 <= mark[1]
        s += ('<rect x="%.1f" y="%.1f" width="7" height="7" fill="%s" stroke="#fff"/>' % (px(i) - 3.5, py(v) - 3.5, S_RED)) if hot else ('<circle cx="%.1f" cy="%.1f" r="3.5" fill="%s"/>' % (px(i), py(v), S_BLUE))
        if (i + 1) % 5 == 0 or i == 0: s += '<text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%d</text>' % (px(i), y1 + 14, S_MUTED, i + 1)
    if median is not None: s += side_labels(x1 + 8, [(py(median), 'Median = %.1f' % median, S_GREEN)], y0, y1)
    return stat_wrap(s, title, caption, 'n = %d' % n)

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
