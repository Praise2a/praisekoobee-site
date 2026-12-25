"""Control-chart SVG helper shared by the Green lessons."""
import math
import figs
def cc_svg(title, ys, cl, ucl, lcl, caption, ylabel='Value', flags=(), ucls=None, lcls=None, xlabel='Subgroup or day', labels=None, zones=False, x_start=1):
    """Control chart: points, centre line, limits (constant or per point), flagged points in the accent colour."""
    x0, y0, x1, y1 = 56, 20, 452, 230; n = len(ys)
    ul = ucls if ucls is not None else [ucl] * n; ll = lcls if lcls is not None else [lcl] * n
    yl = min(min(ys), min(ll)) - 0.12 * (max(ul) - min(ll)); yh = max(max(ys), max(ul)) + 0.12 * (max(ul) - min(ll))
    px = lambda i: x0 + 10 + i * (x1 - x0 - 20) / (n - 1); py = lambda v: y1 - (v - yl) / (yh - yl) * (y1 - y0 - 10)
    s = figs._axes(x0, y0, x1, y1, xlabel, ylabel)
    span = yh - yl; raw = span / 5; mag = 10 ** math.floor(math.log10(raw)); step = next(m * mag for m in (1, 2, 2.5, 5, 10) if m * mag >= raw)
    t = math.ceil(yl / step) * step
    while t <= yh:   # numeric scale on the value axis so every point can be read against the lines
        s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-opacity="0.18"/><text x="%d" y="%.1f" fill="%s" font-size="11" text-anchor="end">%s</text>' % (x0, py(t), x1, py(t), figs.MUTED, x0 - 5, py(t) + 4, figs.MUTED, ('%.4g' % round(t, 6)))
        t += step
    stepped = (ucls is not None and len(set(round(v, 9) for v in ucls)) > 1) or (lcls is not None and len(set(round(v, 9) for v in lcls)) > 1)
    hw = (x1 - x0 - 20) / (n - 1) / 2
    zl = []
    if zones:   # one and two sigma lines, sigma = (UCL - CL) / 3, so the zone rules can be read off the picture; dashed, darker than the grid, lighter than the limits
        sgm = (ucl - cl) / 3.0
        for kk in (-2, -1, 1, 2):
            s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-width="1" stroke-opacity="0.9" stroke-dasharray="0.1 3.5" stroke-linecap="round"/>' % (x0, py(cl + kk * sgm), x1, py(cl + kk * sgm), '#9A958A')
            zl.append((py(cl + kk * sgm), (('+%d' % kk if kk > 0 else '%d' % kk).replace('-', '\u2212') + '\u03c3 = ' + ('%.4g' % (cl + kk * sgm)).replace('-', '\u2212')), '#B4AFA3'))
    for arr, dash in ((ul, '4 3'), (ll, '4 3')):
        if stepped:   # limits that depend on the sample size or area: flat across each sample, then a vertical jump
            pts = ' '.join('%.1f,%.1f %.1f,%.1f' % (max(x0, px(i) - hw), py(v), min(x1, px(i) + hw), py(v)) for i, v in enumerate(arr))
        else: pts = ' '.join('%.1f,%.1f' % (px(i), py(v)) for i, v in enumerate(arr))
        s += '<polyline fill="none" stroke="#E5484D" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" points="%s"/>' % pts
    s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="#5FBF6A" stroke-width="1"/>' % (x0, py(cl), x1, py(cl))   # Minitab colours: green centre line, blue data, red limits, red squares for failing points
    s += '<polyline fill="none" stroke="#6FA8FF" stroke-width="1.5" points="%s"/>' % ' '.join('%.1f,%.1f' % (px(i), py(v)) for i, v in enumerate(ys))
    for i, v in enumerate(ys):
        if i in flags: s += '<rect x="%.1f" y="%.1f" width="7" height="7" fill="#F25C5C" stroke="#1B1917" stroke-width="1"/>' % (px(i) - 3.5, py(v) - 3.5)
        else: s += '<circle cx="%.1f" cy="%.1f" r="3.5" fill="#6FA8FF"/>' % (px(i), py(v))
    for i in range(n):
        if (i + x_start) % 5 == 0 or i == 0: s += '<text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%d</text>' % (px(i), y1 + 14, figs.MUTED, i + x_start)
    for i, tx in (labels or {}).items():   # the number goes above a point that the line reaches from below, below one it reaches from above, and never on a limit line
        up = ys[i] >= cl   # the number sits above a point on or over the centre line and below one under it, so it stays off the centre line and the limits
        ty = py(ys[i]) - 9 if up else py(ys[i]) + 18
        side = False
        if up and abs(ty - py(ul[i])) < 14: side = True
        if not up and abs(ty - py(ll[i])) < 14: ty = py(ys[i]) - 9
        if side: s += '<text x="%.1f" y="%.1f" fill="%s" font-size="11" font-weight="700" text-anchor="end">%s</text>' % (px(i) - 9, py(ys[i]) + 4, '#FF8A8A', tx)
        else: s += '<text x="%.1f" y="%.1f" fill="%s" font-size="11" font-weight="700" text-anchor="middle">%s</text>' % (px(i), ty, '#FF8A8A', tx)
    s += figs.side_labels(x1 + 8, [(py(ul[-1]), 'UCL = %.4g' % ul[-1], figs.INK), (py(ll[-1]), 'LCL = %.4g' % ll[-1], figs.INK)] + ([] if abs(cl - ll[-1]) < 1e-12 else [(py(cl), 'CL = %.4g' % cl, figs.INK)]) + zl, y0, y1)
    if stepped: caption += ' The labels give the limits of the last sample.'
    return figs._wrap(s, title, caption)

