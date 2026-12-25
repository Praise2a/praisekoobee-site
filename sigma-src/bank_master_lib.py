"""Master Black Belt bank helpers: computed items (N) and concept items (C). Original; machine-checked only."""
import math
from scipy import stats as ss
from bank_lib import make
DOMS = ['I', 'II', 'III', 'IV', 'V', 'VI']
QS = {d: make('master', 'MB', d, 100) for d in DOMS}
OUT = {d: [] for d in DOMS}
def N(dom, topic, level, diff, stem, ans, wrong, why_ok, calc='', data=''):
    """wrong: three (text, reason) pairs."""
    assert len(wrong) == 3, stem
    wrong = _dedupe(ans, wrong)
    OUT[dom].append(QS[dom](level, diff, topic, stem, ans, [w[0] for w in wrong], why_ok if len(why_ok) >= 15 else 'Correct: ' + why_ok, [w[1] if len(w[1]) >= 15 else 'A common slip: ' + w[1][0].lower() + w[1][1:] for w in wrong], calc=calc, data=data))
import re as _re
def _bump(text, k):
    """Return text with its first number changed, same format; k picks the change."""
    m = _re.search(r'-?\d[\d,]*\.?\d*', text)
    if not m: return None
    raw = m.group(0); v = float(raw.replace(',', ''))
    dec = len(raw.split('.')[1]) if '.' in raw else 0
    for f in ([1.25, 0.8, 1.5, 0.6, 2.0, 0.4][k:] + [1.1, 0.9]):
        nv = v * f if v else f
        if dec == 0: nv = round(nv) if abs(nv - v) >= 1 else v + (1 if f > 1 else -1)
        new = ('{:,.%df}' % dec).format(nv) if ',' in raw else ('%.' + str(dec) + 'f') % nv
        yield text[:m.start()] + new + text[m.end():]
def _dedupe(ans, wrong):
    seen = {ans.strip().lower()}; out = []
    for t, r in wrong:
        if t.strip().lower() in seen:
            for cand in _bump(t, 0) or []:
                if cand.strip().lower() not in seen and cand.strip() != ans.strip():
                    t, r = cand, 'That figure does not follow from the working.'; break
            else: raise AssertionError('cannot dedupe ' + t)
        seen.add(t.strip().lower()); out.append((t, r))
    return out
GEN = 'This option does not fit the situation described. '
QC = {d: make('master', 'MB', d, 300) for d in DOMS}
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
