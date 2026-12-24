"""Invented, simulated data for the model lessons. Everything here is computed, never typed in by hand, so the lesson numbers match the data.
Fictional manufacturer: Prairie Works. Not from any employer or real site."""
import math
from scipy import stats

# ---- Yellow I.A: cut length of 10 tubes before and after a change (target 1000 mm, tolerance +/- 2 mm)
YB = [999.1, 1001.8, 1000.4, 998.3, 1002.1, 1000.9, 999.6, 1001.2, 998.9, 1000.2]
YA = [1000.3, 999.8, 1000.6, 999.5, 1000.1, 1000.7, 999.9, 1000.2, 1000.4, 999.7]
LSL, USL = 998.0, 1002.0
def ystats(x):
    return dict(mean=round(sum(x) / len(x), 2), range=round(max(x) - min(x), 1), out=sum(1 for v in x if v < LSL or v > USL))
YELLOW = dict(before=YB, after=YA, sb=ystats(YB), sa=ystats(YA))

# ---- Black: balanced 2x2, entry method (manual, automated) by shift (day, night), 6 runs per cell. Unit = one production run.
NOISE = [-1.4, 0.6, 1.1, -0.5, 0.9, -0.7]          # sums to zero, sd about 1.0
def rot(v, k): return v[k:] + v[:k]
MEANS = {('manual', 'day'): 12.0, ('auto', 'day'): 8.0, ('manual', 'night'): 15.0, ('auto', 'night'): 14.0}
CELLS = {}
for k, (cell, m) in enumerate(MEANS.items()):
    CELLS[cell] = [round(m + e, 1) for e in rot(NOISE, k)]
def two_way(cells, n=6):
    cm = {c: sum(v) / n for c, v in cells.items()}; N = n * 4; gm = sum(sum(v) for v in cells.values()) / N
    mA = {a: (cm[(a, 'day')] + cm[(a, 'night')]) / 2 for a in ('manual', 'auto')}; mB = {b: (cm[('manual', b)] + cm[('auto', b)]) / 2 for b in ('day', 'night')}
    ssA = 2 * n * sum((mA[a] - gm) ** 2 for a in mA); ssB = 2 * n * sum((mB[b] - gm) ** 2 for b in mB)
    ssAB = n * sum((cm[(a, b)] - mA[a] - mB[b] + gm) ** 2 for a in mA for b in mB)
    sse = sum((x - cm[c]) ** 2 for c, v in cells.items() for x in v); dfe = N - 4; mse = sse / dfe
    out = {}
    for name, ss in (('entry method', ssA), ('shift', ssB), ('entry method x shift', ssAB)):
        F = ss / mse; out[name] = dict(ss=ss, F=F, p=1 - stats.f.cdf(F, 1, dfe))
    se_diff = math.sqrt(2 * mse / n); tcrit = stats.t.ppf(.975, dfe)
    saving = {b: cm[('manual', b)] - cm[('auto', b)] for b in ('day', 'night')}
    ci = {b: (saving[b] - tcrit * se_diff, saving[b] + tcrit * se_diff) for b in saving}
    return dict(cm=cm, gm=gm, anova=out, mse=mse, dfe=dfe, saving=saving, ci=ci, sdcell={c: (sum((x - cm[c]) ** 2 for x in v) / (n - 1)) ** .5 for c, v in cells.items()})
BLACK = two_way(CELLS)

# ---- Master Black: portfolio under a capacity limit
CAP = 1000
PROJ = {'A': (700, 110000), 'B': (500, 85000), 'C': (500, 80000)}
def combos(mandatory=None, cap=CAP):
    out = []
    keys = sorted(PROJ)
    for mask in range(8):
        sel = [k for i, k in enumerate(keys) if mask >> i & 1]
        h = sum(PROJ[k][0] for k in sel); b = sum(PROJ[k][1] for k in sel)
        out.append(dict(sel=sel, hours=h, benefit=b, fits=h <= cap and (mandatory is None or mandatory in sel)))
    return out

if __name__ == '__main__':
    print('yellow', YELLOW['sb'], YELLOW['sa'])
    print('cells', {f'{a}-{b}': v for (a, b), v in CELLS.items()})
    print('means', {k: round(v, 3) for k, v in BLACK['cm'].items()})
    for k, v in BLACK['anova'].items(): print(k, round(v['F'], 2), round(v['p'], 4))
    print('mse', round(BLACK['mse'], 3), 'saving', BLACK['saving'], 'ci', {k: tuple(round(x, 2) for x in v) for k, v in BLACK['ci'].items()})
    assert round(BLACK['cm'][('manual', 'day')], 6) == 12 and round(BLACK['saving']['day'], 6) == 4 and round(BLACK['saving']['night'], 6) == 1
    assert max(c['benefit'] for c in combos() if c['fits']) == 165000 and [c for c in combos('A') if c['fits']][0]['sel'] == ['A']
    print('cap1200', [(c['sel'], c['benefit']) for c in combos(cap=1200) if c['fits']])

# coded-coefficient check used in the Black lesson text (manual=+1, night=+1)
_cm = {k: sum(v) / len(v) for k, v in CELLS.items()}
_ent = ((_cm[('manual','day')] + _cm[('manual','night')]) - (_cm[('auto','day')] + _cm[('auto','night')])) / 4
_int = ((_cm[('manual','night')] + _cm[('auto','day')]) - (_cm[('manual','day')] + _cm[('auto','night')])) / 4
assert abs(_ent - 1.25) < 1e-9 and abs(_int + 0.75) < 1e-9, (_ent, _int)
