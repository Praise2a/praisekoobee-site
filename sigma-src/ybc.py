"""Shared pieces for the Black Belt deep lessons."""
import numpy as np
from scipy import stats as ss
from scipy.optimize import brentq
import black_course as BC
from yc_base import *
import figs
from ydeep5 import PRAC, guided, indep, cpm, gantt_svg
from ydeep7 import bars_svg
from ygcc import cc_svg
DIFT = '<a href="/frameworks/dift-index/">DIFT Index</a>'; PROFIT = '<a href="/frameworks/profit/">PROFIT</a>'; GFW = '<a href="/frameworks/g-framework/">G-Framework</a>'
OEE = '<a href="/lean-sensei/oee-ooe-and-teep/">OEE, OOE and TEEP course</a>'
_old = {l['slug']: l for l in BC.ALL}
def up(slug, learn_add, **over):
    o = dict(_old[slug]); o['learn'] = o['learn'] + learn_add; o.update(over); return o
def DL(n, what): return '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="/six-sigma-sensei/black-belt/downloads/%s/black-%s-workbook.xlsx" download>Excel workbook</a>: %s</p></div>' % (n, n, what)
def money(x): return ('-' if x < 0 else '') + '${:,.0f}'.format(abs(x))
def npv(rate, flows): return float(sum(f / (1 + rate) ** t for t, f in enumerate(flows)))
def irr(flows): return float(brentq(lambda r: npv(r, flows), -0.9, 10))
