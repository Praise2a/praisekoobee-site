"""Shared helpers for the Black Belt gap lessons (batches yb11 to yb14): original wording, invented Prairie Works data, every number from code."""
import math
import numpy as np
from scipy import stats as S
from yc_base import *
import figs
from ygcc import cc_svg

def Q(q, opts, key, fb): return (q, opts, key, fb)
def guided(*items):
    out = '<ol class="ss-guided">'
    for t, hints in items: out += '<li><b>%s</b>%s</li>' % (t, ''.join('<details><summary>Hint%s</summary><p>%s</p></details>' % ((' %d' % (i + 1)) if len(hints) > 1 else '', x) for i, x in enumerate(hints)))
    return out + '</ol>'
def indep(problem, solution): return p(problem) + '<details><summary>Show a full solution</summary>' + solution + '</details>'
def fmt(x, d=0): return ('{:,.%df}' % d).format(x)
def mcq(q, right, wrong1, wrong2, fb_right='Right.', fb1='Not quite.', fb2='Not quite.'):
    """Question with the right answer first (the engine shuffles the order)."""
    return Q(q, [('a', right), ('b', wrong1), ('c', wrong2)], 'a', {'a': fb_right, 'b': fb1, 'c': fb2})
def bars(title, cats, vals, caption, ylabel='Value'):
    return figs.pareto(title, cats, vals, caption, ylabel)
def lesson(out, key, slug, title, summary, hook, scenario, objective, learn, ex_title, example, data, nums, decide, write, form, check, assign, review, terms, guided_, indep_, downloads='', checked='', level='Apply', minutes=60, nums_intro='<p>Use the numbers in the lesson. Whole numbers unless a decimal is asked for.</p>'):
    out.append(dict(key=key, slug=slug, title=title, level=level, minutes=minutes, summary=summary, hook=hook, scenario=scenario, objective=objective, learn=learn, example_title=ex_title, example=example, data=data,
                    nums_intro=nums_intro, nums=nums, checked=checked or 'Numbers computed in code.', decide=decide, write=write, form=form, check=check, assign=assign, review=review, terms=terms, guided=guided_, independent=indep_, downloads=downloads))

def gantt(title, tasks, caption, crit=()):
    """tasks: list of (name, start, duration) in weeks; tasks in crit are drawn in the accent colour."""
    x0, y0, x1 = 170, 16, 540; n = len(tasks); end = max(s + d for _, s, d in tasks); rowh = 22; y1 = y0 + rowh * n + 6
    sx = lambda t: x0 + t * (x1 - x0) / end
    s = '<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s"/>' % (x0, y1, x1, y1, figs.MUTED)
    step = 1 if end <= 14 else 2
    for t in range(0, end + 1, step):
        s += '<line x1="%.1f" y1="%d" x2="%.1f" y2="%d" stroke="%s" stroke-opacity="0.2"/><text x="%.1f" y="%d" fill="%s" font-size="11" text-anchor="middle">%d</text>' % (sx(t), y0, sx(t), y1, figs.MUTED, sx(t), y1 + 14, figs.MUTED, t)
    s += '<text x="%d" y="%d" fill="%s" font-size="12" text-anchor="middle">Week</text>' % ((x0 + x1) // 2, y1 + 32, figs.MUTED)
    for i, (nm, st, du) in enumerate(tasks):
        y = y0 + i * rowh + 3
        s += '<text x="%d" y="%d" fill="%s" font-size="11.5" text-anchor="end">%s</text><rect x="%.1f" y="%d" width="%.1f" height="14" rx="2" fill="%s"/>' % (x0 - 8, y + 12, figs.INK, nm, sx(st), y, sx(st + du) - sx(st), figs.ACC if nm in crit else figs.MUTED)
    return figs._wrap(s, title, caption, w=560, h=y1 + 42)
def critical_path(tasks):
    """tasks: {name: (duration, [predecessors])}. Returns (project length, {name: (ES, EF, LS, LF, float)}, critical names)."""
    order = []; seen = set()
    def visit(n):
        if n in seen: return
        for q in tasks[n][1]: visit(q)
        seen.add(n); order.append(n)
    for n in tasks: visit(n)
    es, ef = {}, {}
    for n in order:
        es[n] = max([ef[q] for q in tasks[n][1]], default=0); ef[n] = es[n] + tasks[n][0]
    end = max(ef.values()); succ = {n: [m for m in tasks if n in tasks[m][1]] for n in tasks}; lf, ls = {}, {}
    for n in reversed(order):
        lf[n] = min([ls[m] for m in succ[n]], default=end); ls[n] = lf[n] - tasks[n][0]
    res = {n: (es[n], ef[n], ls[n], lf[n], ls[n] - es[n]) for n in tasks}
    return end, res, [n for n in order if res[n][4] == 0]
