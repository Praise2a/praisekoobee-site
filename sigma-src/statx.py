"""Small statistics helpers for the figures: the Anderson-Darling normality statistic with the usual
(D'Agostino and Stephens) adjusted p-value, so a probability plot can carry the same legend a statistics package prints."""
import math
import numpy as np
from scipy import stats as S

def ad_normal(values):
    x = np.sort(np.asarray(values, dtype=float)); n = len(x)
    z = (x - x.mean()) / x.std(ddof=1)
    F = np.clip(S.norm.cdf(z), 1e-12, 1 - 1e-12)
    i = np.arange(1, n + 1)
    a2 = -n - float(np.sum((2 * i - 1) * (np.log(F) + np.log(1 - F[::-1]))) / n)
    a = a2 * (1 + 0.75 / n + 2.25 / n ** 2)
    if a >= 0.6: p = math.exp(1.2937 - 5.709 * a + 0.0186 * a * a)
    elif a >= 0.34: p = math.exp(0.9177 - 4.279 * a - 1.38 * a * a)
    elif a > 0.2: p = 1 - math.exp(-8.318 + 42.796 * a - 59.938 * a * a)
    else: p = 1 - math.exp(-13.436 + 101.14 * a - 223.73 * a * a)
    return a2, min(max(p, 0.0), 1.0)

def tukey_letters(means, pvalues, alpha=0.05):
    """Connecting letters as a statistics package prints them under 'Grouping Information': groups are listed from the highest mean down,
    and two groups share a letter when their Tukey p-value is at least alpha. Returns the letters for each group, in the order of `means`."""
    k = len(means); order = sorted(range(k), key=lambda i: -means[i]); sets = []
    for a in range(k):
        b = a
        while b + 1 < k and pvalues[order[a]][order[b + 1]] >= alpha and all(pvalues[order[x]][order[b + 1]] >= alpha for x in range(a, b + 1)): b += 1
        sets.append((a, b))
    keep = [t for t in sets if not any(o != t and o[0] <= t[0] and o[1] >= t[1] for o in sets)]
    keep = sorted(set(keep)); out = {}
    for pos, i in enumerate(order):
        out[i] = ''.join(chr(65 + li) for li, (a, b) in enumerate(keep) if a <= pos <= b)
    return [out[i] for i in range(k)]
