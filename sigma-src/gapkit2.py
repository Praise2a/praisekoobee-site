"""Compact wrapper over gapkit.lesson for the Black Belt gap lessons of batches 16 and 17."""
from gapkit import *

def quick(out, key, slug, title, summary, hook, scenario, objective, learn, ex_title, example, data, nums, checked,
          decide, write, form, check, assign, review, terms, steps, indep_, level='Apply'):
    q, right, w1, w2, f1, f2, f3 = decide
    dd = ('dd', q, [('a', 'A. ' + right), ('b', 'B. ' + w1), ('c', 'C. ' + w2)], 'a', {'a': f1, 'b': f2, 'c': f3})
    prompt, model, labels = write
    wr = (prompt, p(model), rub3(*[('r%d' % (i + 1), lb, ('No', 'Mentioned', 'Yes')) for i, lb in enumerate(labels)]))
    cap, cols, rows, req = form
    fm = dict(kind='table', caption=cap, cols=cols, rows=rows, req=req)
    ck = [mcq(c[0], c[1], c[2], c[3], 'Right.', c[4] if len(c) > 4 else 'Not quite.', c[5] if len(c) > 5 else 'Not quite.') for c in check]
    lesson(out, key=key, slug=slug, title=title, summary=summary, hook=hook, scenario=scenario, objective=objective, learn=learn, ex_title=ex_title,
           example=example, data=data, nums=nums, decide=dd, write=wr, form=fm, check=ck, assign=assign, review=review, terms=terms,
           guided_=guided(*[(s, [hh]) for s, hh in steps]), indep_=indep(*indep_), checked=checked, level=level)

def lines(title, series, caption, xlabel, ylabel, xticks=None, ylim=None, hline=None):
    """Line chart. series: list of (label, xs, ys, colour). Labels sit in the right margin, level with the last point. hline: (y, text)."""
    x0, y0, x1, y1 = 60, 20, 440, 232; xs_all = [x for _, xs, _, _ in series for x in xs]; ys_all = [y for _, _, ys, _ in series for y in ys]
    xl, xh = min(xs_all), max(xs_all); yl, yh = ylim if ylim else (min(ys_all), max(ys_all)); pxx = lambda v: x0 + (v - xl) / (xh - xl) * (x1 - x0 - 10); pyy = lambda v: y1 - (v - yl) / (yh - yl) * (y1 - y0 - 8)
    s = figs._axes(x0, y0, x1, y1, xlabel, ylabel); items = []
    for t in (xticks or [xl, xh]): s += '<text x="%.1f" y="%d" fill="%s" font-size="11.5" text-anchor="middle">%s</text>' % (pxx(t), y1 + 14, figs.MUTED, ('%g' % t))
    for k in range(5):
        v = yl + (yh - yl) * k / 4; s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-opacity="0.18"/><text x="%d" y="%.1f" fill="%s" font-size="11.5" text-anchor="end">%s</text>' % (x0, pyy(v), x1, pyy(v), figs.MUTED, x0 - 5, pyy(v) + 4, figs.MUTED, ('%g' % round(v, 2)))
    if hline: s += '<line x1="%d" y1="%.1f" x2="%d" y2="%.1f" stroke="%s" stroke-dasharray="5 4"/>' % (x0, pyy(hline[0]), x1, pyy(hline[0]), figs.MUTED); items.append((pyy(hline[0]), hline[1], figs.MUTED))
    for lb, xs, ys, col in series:
        s += '<polyline fill="none" stroke="%s" stroke-width="2" points="%s"/>' % (col, ' '.join('%.1f,%.1f' % (pxx(a), pyy(b)) for a, b in zip(xs, ys))); items.append((pyy(ys[-1]), lb, col))
    s += figs.side_labels(x1 + 4, items, y0, y1)
    return figs._wrap(s, title, caption, w=560, h=y1 + 48)


def hbars_ref(title, cats, vals, refs, caption, xlabel, fmt='%g'):
    """Horizontal bars with names at the left and values at the bar ends, plus vertical reference lines: refs = [(value, label)]. Labels of close lines sit either side of their lines."""
    n = len(cats); lw = min(240, max(130, int(max(len(c) for c in cats) * 6.4) + 12)); x0, x1 = lw + 14, 500; rowh = 30; ytop = 34
    top = max(max(vals), max(r for r, _ in refs)) * 1.18; sx = lambda v: x0 + v / top * (x1 - x0)
    s = ''; y = ytop
    for c, v in zip(cats, vals):
        cy = y + rowh / 2
        s += '<text x="%d" y="%.1f" fill="%s" font-size="12" text-anchor="end">%s</text><rect x="%d" y="%.1f" width="%.1f" height="16" fill="%s" opacity=".9"/>' % (lw, cy + 4, figs.INK, c, x0, cy - 8, sx(v) - x0, figs.ACC)
        s += '<text x="%.1f" y="%.1f" fill="%s" font-size="12.5" font-weight="700" stroke="%s" stroke-width="3.5" paint-order="stroke">%s</text>' % (sx(v) + 6, cy + 4, figs.INK, figs.PANEL, fmt % v)
        y += rowh
    s += '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s"/>' % (x0, ytop - 6, x0, y, figs.MUTED)
    rs = sorted(refs)
    for i, (rv, lab) in enumerate(rs):
        anc = 'middle' if len(rs) == 1 else ('end' if i % 2 == 0 else 'start'); dx = 0 if len(rs) == 1 else (-4 if i % 2 == 0 else 4)
        s += '<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-width="1.5" stroke-dasharray="5 4"/><text x="%.1f" y="%d" fill="%s" font-size="12" text-anchor="%s">%s</text>' % (sx(rv), ytop - 8, sx(rv), y, figs.INK, sx(rv) + dx, ytop - 14, figs.INK, anc, lab)
    s += '<text x="%d" y="%d" fill="%s" font-size="12" text-anchor="middle">%s</text>' % ((x0 + x1) // 2, y + 22, figs.MUTED, xlabel)
    return figs._wrap(s, title, caption, h=y + 34)
