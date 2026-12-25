"""Black Belt bank helpers: computed items (N) and concept items (C). Original; machine-checked only."""
import math
from scipy import stats as ss
from bank_lib import make
DOMS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX']
QS = {d: make('black', 'BB', d, 100) for d in DOMS}
OUT = {d: [] for d in DOMS}
def N(dom, topic, level, diff, stem, ans, wrong, why_ok, calc='', data=''):
    """wrong: three (text, reason) pairs."""
    assert len(wrong) == 3, stem
    OUT[dom].append(QS[dom](level, diff, topic, stem, ans, [w[0] for w in wrong], why_ok, [w[1] for w in wrong], calc=calc, data=data))
GEN = 'This option does not fit the situation described. '
QC = {d: make('black', 'BB', d, 300) for d in DOMS}
OUTC = {d: [] for d in DOMS}
def C(dom, topic, level, diff, stem, ok, bad, why_ok, reasons=None):
    reasons = reasons or [GEN + why_ok] * 3
    OUTC[dom].append(QC[dom](level, diff, topic, stem, ok, bad, why_ok, [r if len(r) >= 15 else GEN + r for r in reasons]))
f1 = lambda x: '%.1f' % x
f2 = lambda x: '%.2f' % x
f3 = lambda x: '%.3f' % x
f4 = lambda x: '%.4f' % x
def money(x): return ('-' if x < 0 else '') + '${:,.0f}'.format(abs(x))
def num(x): return '{:,.0f}'.format(x)
def pct(x, d=1): return ('%.' + str(d) + 'f%%') % (100 * x)
def npv(r, flows): return sum(f / (1 + r) ** t for t, f in enumerate(flows))
