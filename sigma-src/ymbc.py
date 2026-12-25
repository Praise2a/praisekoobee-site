"""Shared pieces for the Master Black Belt lessons. Original wording; invented Prairie Works data; every number is computed here."""
import numpy as np
from scipy import stats as ss
from yc_base import *
import figs
from ydeep5 import PRAC, guided, indep, cpm, gantt_svg
from ydeep7 import bars_svg
from ygcc import cc_svg
DIFT = '<a href="/frameworks/dift-index/">DIFT Index</a>'; PROFIT = '<a href="/frameworks/profit/">PROFIT</a>'; GFW = '<a href="/frameworks/g-framework/">G-Framework</a>'
def money(x): return ('-' if x < 0 else '') + '${:,.0f}'.format(abs(x))
def npv(rate, flows): return float(sum(f / (1 + rate) ** t for t, f in enumerate(flows)))
def DL(n, what): return '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="/six-sigma-sensei/master-black-belt/downloads/%s/master-%s-workbook.xlsx" download>Excel workbook</a>: %s</p></div>' % (n, n, what)
def dd(q, opts, ok, fb):
    """Decision question. opts: list of texts in order a, b, c; ok: index of the correct one; fb: three feedback strings."""
    ks = 'abc'
    return ('dd', q, [(ks[i], '%s. %s' % (ks[i].upper(), t)) for i, t in enumerate(opts)], ks[ok], dict(zip(ks, fb)))
def mcq(q, opts, ok, fb):
    ks = 'abc'
    return (q, [(ks[i], t) for i, t in enumerate(opts)], ks[ok], dict(zip(ks, fb)))
def ML(key, slug, title, level, minutes, summary, hook, scenario, objective, learn, example_title, example, data, nums, checked, decide, write, form, check, assign, review, terms, guided_, independent, dl, nums_intro='<p>Give each answer to the precision shown in the hint.</p>'):
    return dict(key=key, slug=slug, title=title, level=level, minutes=minutes, summary=summary, hook=hook, scenario=scenario, objective=objective, learn=learn,
                example_title=example_title, example=example, data=data, nums_intro=nums_intro, nums=nums, checked=checked, decide=decide, write=write, form=form, check=check,
                assign=assign, review=review, terms=terms, guided=guided_, independent=independent, downloads=dl)
def RUB(*r): return [(k, l, list(a)) for k, l, a in r]
