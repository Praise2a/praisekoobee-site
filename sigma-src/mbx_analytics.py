"""Master Black Belt analytics workbook: Domain VI tabs."""
import math
from mbx import *
import ymb8 as A

import numpy as np
from scipy import stats as _ss

class _R: pass
def _anova():
    r = _R(); Y = np.array(A.Y); r.Y = Y; NP_, NO_, NR_ = 10, 3, 2
    r.gm = Y.mean(); r.pm = Y.mean((1, 2)); r.om = Y.mean((0, 2)); r.cm = Y.mean(2)
    r.SSP = NO_ * NR_ * ((r.pm - r.gm) ** 2).sum(); r.SSO = NP_ * NR_ * ((r.om - r.gm) ** 2).sum()
    r.SSPO = NR_ * ((r.cm - r.pm[:, None] - r.om[None, :] + r.gm) ** 2).sum(); r.SSE = ((Y - r.cm[:, :, None]) ** 2).sum()
    r.MSP, r.MSO, r.MSPO, r.MSE = r.SSP / 9, r.SSO / 2, r.SSPO / 18, r.SSE / 30
    r.VREP = r.MSE; r.VINT = max((r.MSPO - r.MSE) / 2, 0); r.VOP = max((r.MSO - r.MSPO) / 20, 0); r.VPART = max((r.MSP - r.MSPO) / 6, 0)
    r.VGRR = r.VREP + r.VOP + r.VINT; r.VTOT = r.VGRR + r.VPART; r.PCT_SV = 100 * np.sqrt(r.VGRR / r.VTOT); r.PCT_C = 100 * r.VGRR / r.VTOT; r.NDC = int(1.41 * np.sqrt(r.VPART / r.VGRR))
    return r
R = _anova()

def write(outdir):
    steps = ['Gage R&R: readings of 10 parts by 3 operators twice, the two-way ANOVA, variance components with negatives set to zero, % contribution, % study variation and distinct categories.', 'Capability: Cpk from a mean and standard deviation, and its approximate 95 percent interval.',
             'QFD: customer need weights against design characteristics, the scores and each share of the total.', 'Tolerance: worst-case and root-sum-of-squares stacks against a specification.', 'Model check: a confusion matrix from held-out cases, with accuracy, precision, recall and the baseline.']
    x = new(outdir, 'master-analytics-workbook.xlsx', 'Master Black Belt analytics workbook (simulated data)', steps); H, B, IN = x.H, x.B, x.IN
    # ---- Gage
    s = x.sheet('Gage', 'Readings: 10 parts, 3 operators, 2 repeats', {'A:A': 14, 'B:G': 9, 'H:H': 11, 'I:I': 3, 'J:L': 11, 'M:M': 3, 'N:P': 11})
    hd = ['Part', 'Op 1 a', 'Op 1 b', 'Op 2 a', 'Op 2 b', 'Op 3 a', 'Op 3 b', 'Part mean']
    rows = []
    for i in range(10):
        r = 4 + i
        rows.append([i + 1] + [float(R.Y[i][j][k]) for j in range(3) for k in range(2)] + [F('=AVERAGE(B%d:G%d)' % (r, r), float(R.pm[i]), 'n4')])
    grid(x, s, 2, 0, hd, rows)
    s.write('J3', 'Cell mean op 1', H); s.write('K3', 'Cell mean op 2', H); s.write('L3', 'Cell mean op 3', H); s.write('N3', 'Repeat SS op 1', H); s.write('O3', 'Repeat SS op 2', H); s.write('P3', 'Repeat SS op 3', H); s.set_row(2, 34)
    for i in range(10):
        r = 4 + i
        for j, (c1, c2) in enumerate((('B', 'C'), ('D', 'E'), ('F', 'G'))):
            s.write_formula(r - 1, 9 + j, '=AVERAGE(%s%d:%s%d)' % (c1, r, c2, r), x.N4, float(R.cm[i][j]))
            s.write_formula(r - 1, 13 + j, '=(%s%d-%s%d)^2/2' % (c1, r, c2, r), x.N4, float((R.Y[i][j][0] - R.Y[i][j][1]) ** 2 / 2))
    s.write('A15', 'Operator mean', H)
    for j, c in enumerate(('J', 'K', 'L')): s.write_formula(14, 9 + j, '=AVERAGE(%s4:%s13)' % (c, c), x.N4, float(R.om[j]))
    s.write('I15', '', B); s.write('A16', 'Grand mean', H); s.write_formula('B16', '=AVERAGE(B4:G13)', x.N4, float(R.gm))
    labs = [('Sum of squares: part', '=6*SUMPRODUCT((H4:H13-B16)^2)', R.SSP, 'n4'), ('Sum of squares: operator', '=20*SUMPRODUCT((J15:L15-B16)^2)', R.SSO, 'n4'),
            ('Sum of squares: part by operator', '=2*(SUMPRODUCT((J4:J13-H4:H13-J15+B16)^2)+SUMPRODUCT((K4:K13-H4:H13-K15+B16)^2)+SUMPRODUCT((L4:L13-H4:H13-L15+B16)^2))', R.SSPO, 'n4'), ('Sum of squares: repeatability', '=SUM(N4:P13)', R.SSE, 'n4')]
    s.write('A18', 'Source', H); s.write('B18', 'Sum of squares', H); s.write('C18', 'df', H); s.write('D18', 'Mean square', H); s.write('E18', 'F', H); s.write('F18', 'p', H); s.set_row(17, 34)
    dfs = [A.NP_ - 1, A.NO_ - 1, (A.NP_ - 1) * (A.NO_ - 1), A.NP_ * A.NO_ * (A.NR_ - 1)]; mss = [R.MSP, R.MSO, R.MSPO, R.MSE]; names = ['Part', 'Operator', 'Part by operator', 'Repeatability']
    for i, ((lab, fm, v, fk), df, ms, nm) in enumerate(zip(labs, dfs, mss, names)):
        r = 19 + i
        s.write(r - 1, 0, nm, B); s.write_formula(r - 1, 1, fm.replace('=', '=', 1), x.N4, float(v)); s.write_formula(r - 1, 2, '=%d' % df, x.B, df); s.write_formula(r - 1, 3, '=B%d/C%d' % (r, r), x.N4, float(ms))
    s.write_formula('E19', '=D19/D21', x.N2, float(R.MSP / R.MSPO)); s.write_formula('F19', '=FDIST(E19,C19,C21)', x.N4, float(1 - __import__('scipy.stats', fromlist=['f']).f.cdf(R.MSP / R.MSPO, 9, 18)))
    s.write_formula('E20', '=D20/D21', x.N2, float(R.MSO / R.MSPO)); s.write_formula('F20', '=FDIST(E20,C20,C21)', x.N4, float(1 - __import__('scipy.stats', fromlist=['f']).f.cdf(R.MSO / R.MSPO, 2, 18)))
    s.write_formula('E21', '=D21/D22', x.N2, float(R.MSPO / R.MSE)); s.write_formula('F21', '=FDIST(E21,C21,C22)', x.N4, float(1 - __import__('scipy.stats', fromlist=['f']).f.cdf(R.MSPO / R.MSE, 18, 30)))
    vc = [('Repeatability', '=D22', R.VREP), ('Part by operator', '=MAX((D21-D22)/2,0)', R.VINT), ('Operator', '=MAX((D20-D21)/20,0)', R.VOP), ('Part', '=MAX((D19-D21)/6,0)', R.VPART)]
    s.write('A24', 'Variance component', H); s.write('B24', 'Var.', H); s.write('C24', '% of total', H); s.set_row(23, 34)
    for i, (n_, fm, v) in enumerate(vc):
        r = 25 + i; s.write(r - 1, 0, n_, B); s.write_formula(r - 1, 1, fm, x.N4, float(v)); s.write_formula(r - 1, 2, '=100*B%d/$B$30' % r, x.N2, float(100 * v / R.VTOT))
    s.write('A29', 'Gage R&R (repeat + interaction + operator)', H); s.write_formula('B29', '=B25+B26+B27', x.N4, float(R.VGRR)); s.write('A30', 'Total', H); s.write_formula('B30', '=B29+B28', x.N4, float(R.VTOT))
    s.write('A31', '% contribution', H); s.write_formula('B31', '=100*B29/B30', x.N2, float(R.PCT_C)); s.write('A32', '% study variation', H); s.write_formula('B32', '=100*SQRT(B29/B30)', x.N2, float(R.PCT_SV)); s.write('A33', 'Distinct categories', H); s.write_formula('B33', '=INT(1.41*SQRT(B28/B29))', x.B, int(R.NDC)); s.set_column('A:A', 40)
    # ---- Capability
    s = x.sheet('Capability', 'Capability with an interval', {'A:A': 40, 'B:B': 16})
    kv(x, s, 2, 0, [('Sample size', A.CPN), ('Mean', A.CPM_), ('Standard deviation', A.CPS), ('Lower specification limit', 47), ('Upper specification limit', 53), ('Cpk', F('=MIN(B7-B4,B4-B6)/(3*B5)', float(A.CPK_), 'n4')), ('Standard error of Cpk', F('=SQRT(1/(9*B3)+B8^2/(2*(B3-1)))', float(A.SE_), 'n4')), ('Lower 95% limit', F('=B8-1.96*B9', float(A.CK_LO), 'n4')), ('Upper 95% limit', F('=B8+1.96*B9', float(A.CK_HI), 'n4')), ('Target Cpk', 1.33), ('Meets the target with confidence?', F('=IF(B10>=B12,"Yes","No")', 'No', 'b'))])
    grid(x, s, 15, 0, ['Chart data', 'Cpk'], [['Lower limit', F('=B10', float(A.CK_LO), 'n2')], ['Cpk', F('=B8', float(A.CPK_), 'n2')], ['Upper limit', F('=B11', float(A.CK_HI), 'n2')], ['Target', F('=B12', 1.33, 'n2')]])
    # ---- QFD
    s = x.sheet('QFD', 'Customer needs against design characteristics', {'A:A': 34, 'B:E': 20, 'F:F': 12})
    s.set_row(2, 34)
    grid(x, s, 2, 0, ['Need'] + A.CHARS + ['Weight'], [[n] + [int(v) for v in A.REL[i]] + [w] for i, (n, w) in enumerate(A.NEEDS)])
    s.write('A8', 'Score', H); s.write('A9', 'Share of total (%)', H)
    for j, c in enumerate('BCDE'):
        s.write_formula('%s8' % c, '=SUMPRODUCT(%s4:%s7,$F$4:$F$7)' % (c, c), x.B, int(A.QFD[j])); s.write_formula('%s9' % c, '=100*%s8/SUM($B$8:$E$8)' % c, x.N2, float(A.QPCT[j]))
    s.write('A10', 'Highest-scoring characteristic', H); s.write_formula('B10', '=INDEX(B3:E3,MATCH(MAX(B8:E8),B8:E8,0))', B, A.CHARS[int(A.QFD.argmax())])
    # ---- Tolerance
    s = x.sheet('Tolerance', 'Tolerance stack of four parts (plus or minus mm)', {'A:A': 40, 'B:B': 16})
    grid(x, s, 2, 0, ['Part', 'Tolerance'], [[n, t] for n, t in A.TOL])
    kv(x, s, 8, 0, [('Worst-case stack', F('=SUM(B4:B7)', A.WC, 'n4')), ('Root-sum-of-squares stack', F('=SQRT(SUMSQ(B4:B7))', A.RSS, 'n4')), ('Specification (plus or minus mm)', A.SPEC), ('Worst case within the specification?', F('=IF(B9<=B11,"Yes","No")', 'No' if A.WC > A.SPEC else 'Yes', 'b')), ('Root-sum-of-squares within the specification?', F('=IF(B10<=B11,"Yes","No")', 'Yes' if A.RSS <= A.SPEC else 'No', 'b'))])
    grid(x, s, 14, 0, ['Chart data', 'mm'], [['Worst case', F('=B9', A.WC, 'n4')], ['Root-sum-of-squares', F('=B10', A.RSS, 'n4')], ['Specification', F('=B11', A.SPEC, 'n4')]])
    # ---- Model check
    s = x.sheet('Model check', 'Held-out cases: counts of predictions against what happened', {'A:A': 40, 'B:C': 18})
    grid(x, s, 2, 0, ['', 'Failed', 'Did not fail'], [['Predicted to fail', A.TP, A.FP], ['Predicted not to fail', A.FN, A.TN]])
    N = A.TP + A.FP + A.FN + A.TN
    kv(x, s, 7, 0, [('Cases', F('=SUM(B4:C5)', N, 'b')), ('Accuracy', F('=(B4+C5)/B8', float(A.ACC), 'p')), ('Baseline (always predict the common outcome)', F('=MAX(B4+B5,C4+C5)/B8', float(A.BASE), 'p')), ('Precision', F('=B4/(B4+C4)', float(A.PREC), 'p')), ('Recall', F('=B4/(B4+B5)', float(A.REC), 'p')), ('Better than the baseline?', F('=IF(B9>B10,"Yes","No")', 'Yes' if A.ACC > A.BASE else 'No', 'b'))])
    grid(x, s, 15, 0, ['Chart data', 'Share'], [['Accuracy', F('=B9', float(A.ACC), 'p')], ['Baseline', F('=B10', float(A.BASE), 'p')], ['Precision', F('=B11', float(A.PREC), 'p')], ['Recall', F('=B12', float(A.REC), 'p')]])
    import mbx_add10; _chs = [mbx_add10.attr(x), mbx_add10.cap(x), mbx_add10.ts(x), mbx_add10.logit(x)]; import mbx_add11; _chs += [mbx_add11.fit(x), mbx_add11.nested(x), mbx_add11.sim(x), mbx_add11.rel(x)]; import mbx_add12; _chs += [mbx_add12.reg(x), mbx_add12.frac(x), mbx_add12.rsm(x), mbx_add12.dm(x), mbx_add12.concept(x)]
    k = kit_of(x, 'Master analytics')
    k.col_chart(k.ws('Gage'), 'H17', 'Share of total variance by source (%)', 'Gage', '$A$25:$A$28', '$C$25:$C$28', name='%', yt='% of total', size=(480, 280), yfmt='0', ymin=0)
    k.col_chart(k.ws('Capability'), 'D3', 'Cpk and its 95% interval', 'Capability', '$A$17:$A$20', '$B$17:$B$20', name='Cpk', yt='Cpk', size=(440, 280), yfmt='0.00', ymin=0)
    k.col_chart(k.ws('QFD'), 'A12', 'Share of total score by characteristic (%)', 'QFD', '$B$3:$E$3', '$B$9:$E$9', name='%', yt='%', size=(600, 280), yfmt='0', ymin=0)
    k.col_chart(k.ws('Tolerance'), 'D3', 'Stack against the specification (mm)', 'Tolerance', '$A$16:$A$18', '$B$16:$B$18', name='mm', yt='mm', size=(440, 280), yfmt='0.00', ymin=0)
    k.col_chart(k.ws('Model check'), 'E3', 'Model against the baseline', 'Model check', '$A$17:$A$20', '$B$17:$B$20', name='Share', yt='Share', size=(480, 280), yfmt='0%', ymin=0, ymax=1)
    for _c in _chs: _c(k)
    def ex(xs_):
        L = Lay(xs_)
        a = L.put(0, 'QFD relationships', ['Need', 'Weight', 'Strong link to A', 'Strong link to B'], [['Consistent size', 9, 9, 1], ['Fast changeover', 6, 1, 9], ['Low scrap', 8, 3, 3]], fmts={1: 'int', 2: 'int', 3: 'int'})
        sa = 9 * 9 + 6 * 1 + 8 * 3; sb = 9 * 1 + 6 * 9 + 8 * 3
        b = L.put(0, 'Scores', ['Characteristic', 'Score', 'Share of total (%)'], [['A', Ans(sa, 'Weight times link, summed down the column.', 'int', f=lambda r: '=SUMPRODUCT($B$5:$B$7,C$5:C$7)'), Ans(100 * sa / (sa + sb), 'Score over the total score.', '1', f=lambda r: '=100*B%d/(B%d+B%d)' % (r, r, r + 1))], ['B', Ans(sb, 'Weight times link, summed down the column.', 'int', f=lambda r: '=SUMPRODUCT($B$5:$B$7,D$5:D$7)'), Ans(100 * sb / (sa + sb), 'Score over the total score.', '1', f=lambda r: '=100*B%d/(B%d+B%d)' % (r, r - 1, r))]], fmts={})
        tl = [0.05, 0.03, 0.04]; rss = math.sqrt(sum(t * t for t in tl))
        c = L.put(8, 'Tolerances (mm)', ['Part', 'Tol.'], [['P1', 0.05], ['P2', 0.03], ['P3', 0.04]], fmts={1: '3'})
        q = xs_.questions(2, 15, 'Answers', [('Worst-case stack (mm)', Ans(sum(tl), 'Add the tolerances.', '3', f=lambda r: '=SUM($J$5:$J$7)')), ('Root-sum-of-squares stack (mm)', Ans(rss, 'Square root of the sum of squares.', '3', f=lambda r: '=SQRT(SUMSQ($J$5:$J$7))'))])
        xs_.box(9, 15, 'Which characteristic would you design first, and does the tolerance stack hold a 0.10 mm specification? (3 to 4 sentences)', 2, 5)
        return dict(a=a, b=b, q=q)
    ex.widths = E.WID
    def ch(k_, ws, R, tag): k_.col_chart(ws, 'A12', 'Share of total score (your answers)', tag, R['b'].rng(0), R['b'].rng(2), name='%', yt='%', size=(480, 280), yfmt='0', ymin=0)
    finish(k, ex, ch, 'Characteristic A scores a little higher. The root-sum-of-squares stack is well inside 0.10 mm, but the worst case is 0.12, which is outside it, so decide which rule your process justifies.', 'Master analytics', len(steps))
    cov('analytics', 'gage-rr-and-capability-with-intervals', 'design-for-six-sigma-qfd-and-tolerances', 'data-quality-and-a-tested-prediction')

if __name__ == '__main__':
    import sys; write(sys.argv[1] if len(sys.argv) > 1 else '/tmp/mbw/analytics')
