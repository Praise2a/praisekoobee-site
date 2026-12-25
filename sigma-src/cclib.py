"""Control chart calculations used by the Black lessons and the Excel template. Limits are computed point by point, so they step when the sample size or area changes.
Constants d2 and d3 are the standard tabulated values; c4 is exact."""
import math
import numpy as np
from scipy.special import gamma

D2 = {2: 1.128, 3: 1.693, 4: 2.059, 5: 2.326, 6: 2.534, 7: 2.704, 8: 2.847, 9: 2.970, 10: 3.078, 11: 3.173, 12: 3.258, 13: 3.336, 14: 3.407, 15: 3.472, 16: 3.532, 17: 3.588, 18: 3.640, 19: 3.689, 20: 3.735, 21: 3.778, 22: 3.819, 23: 3.858, 24: 3.895, 25: 3.931}
D3 = {2: 0.853, 3: 0.888, 4: 0.880, 5: 0.864, 6: 0.848, 7: 0.833, 8: 0.820, 9: 0.808, 10: 0.797, 11: 0.787, 12: 0.778, 13: 0.770, 14: 0.763, 15: 0.756, 16: 0.750, 17: 0.744, 18: 0.739, 19: 0.734, 20: 0.729, 21: 0.724, 22: 0.720, 23: 0.716, 24: 0.712, 25: 0.708}
def c4(n): return math.sqrt(2 / (n - 1)) * gamma(n / 2) / gamma((n - 1) / 2)
def c5(n): return math.sqrt(1 - c4(n) ** 2)
def consts(n):
    d2, d3, k4, k5 = D2[n], D3[n], c4(n), c5(n)
    return dict(n=n, d2=d2, d3=d3, c4=k4, c5=k5, A2=3 / (d2 * math.sqrt(n)), D3=max(0, 1 - 3 * d3 / d2), D4=1 + 3 * d3 / d2, A3=3 / (k4 * math.sqrt(n)), B3=max(0, 1 - 3 * k5 / k4), B4=1 + 3 * k5 / k4)

def xbar_r(groups):
    n = [len(g) for g in groups]; xb = [float(np.mean(g)) for g in groups]; r = [float(max(g) - min(g)) for g in groups]
    sig = float(np.mean([ri / D2[ni] for ri, ni in zip(r, n)])); cl = float(sum(a * b for a, b in zip(n, xb)) / sum(n))
    ux = [cl + 3 * sig / math.sqrt(ni) for ni in n]; lx = [cl - 3 * sig / math.sqrt(ni) for ni in n]
    cr = [D2[ni] * sig for ni in n]; ur = [(D2[ni] + 3 * D3[ni]) * sig for ni in n]; lr = [max(0.0, (D2[ni] - 3 * D3[ni]) * sig) for ni in n]
    return dict(n=n, x=xb, r=r, sig=sig, cl=cl, ux=ux, lx=lx, cr=cr, ur=ur, lr=lr)
def xbar_s(groups):
    n = [len(g) for g in groups]; xb = [float(np.mean(g)) for g in groups]; s = [float(np.std(g, ddof=1)) for g in groups]
    sig = float(np.mean([si / c4(ni) for si, ni in zip(s, n)])); cl = float(sum(a * b for a, b in zip(n, xb)) / sum(n))
    ux = [cl + 3 * sig / math.sqrt(ni) for ni in n]; lx = [cl - 3 * sig / math.sqrt(ni) for ni in n]
    cs = [c4(ni) * sig for ni in n]; us = [(c4(ni) + 3 * c5(ni)) * sig for ni in n]; ls = [max(0.0, (c4(ni) - 3 * c5(ni)) * sig) for ni in n]
    return dict(n=n, x=xb, s=s, sig=sig, cl=cl, ux=ux, lx=lx, cs=cs, us=us, ls=ls)
def imr(x):
    x = [float(v) for v in x]; mr = [abs(b - a) for a, b in zip(x, x[1:])]; mrb = float(np.mean(mr)); cl = float(np.mean(x)); sig = mrb / 1.128
    return dict(x=x, mr=mr, mrb=mrb, cl=cl, sig=sig, ui=cl + 3 * sig, li=cl - 3 * sig, umr=3.267 * mrb)
def p_chart(n, d):
    pb = sum(d) / sum(n); p = [a / b for a, b in zip(d, n)]
    u = [min(1.0, pb + 3 * math.sqrt(pb * (1 - pb) / ni)) for ni in n]; l = [max(0.0, pb - 3 * math.sqrt(pb * (1 - pb) / ni)) for ni in n]
    return dict(pbar=pb, p=p, ucl=u, lcl=l)
def np_chart(n, d):
    pb = sum(d) / sum(n); cl = [ni * pb for ni in n]; sd = [math.sqrt(ni * pb * (1 - pb)) for ni in n]
    return dict(pbar=pb, np=list(d), cl=cl, ucl=[a + 3 * b for a, b in zip(cl, sd)], lcl=[max(0.0, a - 3 * b) for a, b in zip(cl, sd)])
def c_chart(c):
    cb = float(np.mean(c)); return dict(cbar=cb, ucl=cb + 3 * math.sqrt(cb), lcl=max(0.0, cb - 3 * math.sqrt(cb)))
def u_chart(c, a):
    ub = sum(c) / sum(a); u = [x / y for x, y in zip(c, a)]
    return dict(ubar=ub, u=u, ucl=[ub + 3 * math.sqrt(ub / ai) for ai in a], lcl=[max(0.0, ub - 3 * math.sqrt(ub / ai)) for ai in a])
def ewma(x, target, sigma, lam=0.2, L=3.0):
    z = []; prev = target
    for v in x: prev = lam * v + (1 - lam) * prev; z.append(prev)
    w = [L * sigma * math.sqrt(lam / (2 - lam) * (1 - (1 - lam) ** (2 * (i + 1)))) for i in range(len(x))]
    return dict(z=z, ucl=[target + a for a in w], lcl=[target - a for a in w], width=w, steady=L * sigma * math.sqrt(lam / (2 - lam)))
def cusum(x, target, sigma, k=0.5, h=5.0):
    cp, cm, p, m = [], [], 0.0, 0.0
    for v in x:
        p = max(0.0, p + (v - target) / sigma - k); m = max(0.0, m + (target - v) / sigma - k); cp.append(p); cm.append(m)
    return dict(cp=cp, cm=cm, h=h)
def z_short(x, tgt, sig): return [(a - t) / s for a, t, s in zip(x, tgt, sig)]
def first_beyond(vals, ucl, lcl):
    for i, (v, u, l) in enumerate(zip(vals, ucl, lcl)):
        if v > u or v < l: return i
    return None
def nelson(x, cl, sigma):
    """Indices (0-based) where each of the eight Nelson rules is first met; None if never."""
    n = len(x); z = [(v - cl) / sigma for v in x]; out = {}
    out[1] = next((i for i in range(n) if abs(z[i]) > 3), None)
    out[2] = next((i for i in range(8, n) if all(v > 0 for v in z[i - 8:i + 1]) or all(v < 0 for v in z[i - 8:i + 1])), None)
    out[3] = next((i for i in range(5, n) if all(b > a for a, b in zip(z[i - 5:i], z[i - 4:i + 1])) or all(b < a for a, b in zip(z[i - 5:i], z[i - 4:i + 1]))), None)
    out[4] = next((i for i in range(13, n) if all((z[j + 1] - z[j]) * (z[j + 2] - z[j + 1]) < 0 for j in range(i - 13, i - 1))), None)
    out[5] = next((i for i in range(2, n) if sum(1 for v in z[i - 2:i + 1] if v > 2) >= 2 or sum(1 for v in z[i - 2:i + 1] if v < -2) >= 2), None)
    out[6] = next((i for i in range(4, n) if sum(1 for v in z[i - 4:i + 1] if v > 1) >= 4 or sum(1 for v in z[i - 4:i + 1] if v < -1) >= 4), None)
    out[7] = next((i for i in range(14, n) if all(abs(v) < 1 for v in z[i - 14:i + 1])), None)
    out[8] = next((i for i in range(7, n) if all(abs(v) > 1 for v in z[i - 7:i + 1])), None)
    return out


# ---------------------------------------------------------------- Nelson tests for special causes (Nelson 1984, Journal of Quality Technology)
RULE_TEXT = {1: 'One point beyond 3 sigma', 2: 'Nine in a row on one side of the centre line', 3: 'Six in a row steadily rising or falling', 4: 'Fourteen in a row alternating up and down',
             5: 'Two of three beyond 2 sigma on the same side', 6: 'Four of five beyond 1 sigma on the same side', 7: 'Fifteen in a row within 1 sigma', 8: 'Eight in a row beyond 1 sigma, on either side'}
def zscores(vals, cls, ucls):
    """Sigma units from the centre line, using sigma = (UCL - CL) / 3 at each point, so it also works when the limits step."""
    return [None if (v is None or c is None or u is None) else (v - c) / ((u - c) / 3.0) for v, c, u in zip(vals, cls, ucls)]
def nelson_flags(vals, z, on=(1, 2, 3, 4, 5, 6, 7, 8)):
    """Rule numbers broken at each point (the point that completes the pattern). Same logic as the Excel template: window tests need every point present."""
    n = len(z); out = []
    def win(i, k): return z[i - k + 1:i + 1] if i - k + 1 >= 0 and all(a is not None for a in z[i - k + 1:i + 1]) else None
    for i in range(n):
        hit = []
        if z[i] is not None:
            if 1 in on and abs(z[i]) > 3: hit.append(1)
            w = win(i, 9)
            if 2 in on and w and (all(a > 0 for a in w) or all(a < 0 for a in w)): hit.append(2)
            w = win(i, 6)
            if 3 in on and w and all(a is not None for a in vals[i - 5:i + 1]) and (all(vals[j + 1] > vals[j] for j in range(i - 5, i)) or all(vals[j + 1] < vals[j] for j in range(i - 5, i))): hit.append(3)
            w = win(i, 14)
            if 4 in on and w and all((w[j + 1] - w[j]) * (w[j + 2] - w[j + 1]) < 0 for j in range(12)): hit.append(4)
            w = win(i, 3)
            if 5 in on and w and ((z[i] > 2 and sum(1 for a in w if a > 2) >= 2) or (z[i] < -2 and sum(1 for a in w if a < -2) >= 2)): hit.append(5)
            w = win(i, 5)
            if 6 in on and w and ((z[i] > 1 and sum(1 for a in w if a > 1) >= 4) or (z[i] < -1 and sum(1 for a in w if a < -1) >= 4)): hit.append(6)
            w = win(i, 15)
            if 7 in on and w and all(abs(a) < 1 for a in w): hit.append(7)
            w = win(i, 8)
            if 8 in on and w and all(abs(a) > 1 for a in w): hit.append(8)
        out.append(hit)
    return out
def rule_text(hit): return ','.join(str(h) for h in hit)
