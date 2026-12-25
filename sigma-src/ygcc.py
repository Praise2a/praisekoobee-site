"""Control-chart SVG helper shared by the Green lessons."""
import figs
def cc_svg(title, ys, cl, ucl, lcl, caption, ylabel='Value', flags=(), ucls=None, lcls=None):
    """Control chart: points, centre line, limits (constant or per point), flagged points in the accent colour."""
    x0, y0, x1, y1 = 56, 20, 520, 230; n = len(ys)
    ul = ucls if ucls is not None else [ucl] * n; ll = lcls if lcls is not None else [lcl] * n
    yl = min(min(ys), min(ll)) - 0.06 * (max(ul) - min(ll)); yh = max(max(ys), max(ul)) + 0.06 * (max(ul) - min(ll))
    px = lambda i: x0 + 10 + i * (x1 - x0 - 20) / (n - 1); py = lambda v: y1 - (v - yl) / (yh - yl) * (y1 - y0 - 10)
    s = figs._axes(x0, y0, x1, y1, 'Subgroup or day', ylabel)
    for arr, dash in ((ul, '4 3'), (ll, '4 3')):
        s += '<polyline fill="none" stroke="%s" stroke-dasharray="%s" points="%s"/>' % (figs.MUTED, dash, ' '.join('%.1f,%.1f' % (px(i), py(v)) for i, v in enumerate(arr)))
    s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s"/>' % (x0, py(cl), x1, py(cl), figs.MUTED)
    s += '<polyline fill="none" stroke="%s" stroke-width="1.5" points="%s"/>' % (figs.INK, ' '.join('%.1f,%.1f' % (px(i), py(v)) for i, v in enumerate(ys)))
    for i, v in enumerate(ys): s += '<circle cx="%.1f" cy="%.1f" r="%d" fill="%s"/>' % (px(i), py(v), 5 if i in flags else 3.5, figs.ACC if i in flags else figs.INK)
    for i in range(n):
        if (i + 1) % 5 == 0 or i == 0: s += '<text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%d</text>' % (px(i), y1 + 14, figs.MUTED, i + 1)
    s += '<text x="%d" y="%.1f" fill="%s" font-size="11.5">UCL %.3g</text><text x="%d" y="%.1f" fill="%s" font-size="11.5">LCL %.3g</text><text x="%d" y="%.1f" fill="%s" font-size="11.5">CL %.3g</text>' % (x1 - 60, py(ul[-1]) - 4, figs.MUTED, ul[-1], x1 - 60, py(ll[-1]) + 13, figs.MUTED, ll[-1], x0 + 4, py(cl) - 4, figs.MUTED, cl)
    return figs._wrap(s, title, caption)

