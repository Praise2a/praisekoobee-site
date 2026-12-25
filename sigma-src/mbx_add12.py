"""Master Black Belt workbook tabs for ymb8, ymb12 and ymb13 lessons: regression, fractional factorial, response surface, data audit and tree, concept selection, DMADV gates,
deployment structure, qualitative analysis, portfolio measures, project management, champion scoping and non-belt support. Typed: data and stated inputs. Everything else: live formulas."""
from mbx import *
import ymb8 as M8, ymb12 as A12, ymb13 as D13, itertools
def wf(s, r, c, f, v, fmt): s.write_formula(r, c, f, fmt, float(v) if not isinstance(v, str) else v)

def reg(x):
    H = x.H; s = x.sheet('Regression', 'Multiple regression with two nearly redundant predictors', {'A:D': 12, 'E:E': 14, 'F:F': 3, 'G:G': 46, 'H:K': 14})
    s.set_row(2, 34)
    for j, t in enumerate(['X1', 'X3', 'X2', 'Y', 'Residual, full model']): s.write(2, j, t, H)
    s.write(2, 11, 'Fitted Y, full model', H); s.set_column('L:L', 16)
    b = M8.B3
    for i in range(M8.N_):
        r = 3 + i; s.write(r, 0, float(M8.X1[i]), x.IN); s.write(r, 1, float(M8.X3[i]), x.IN); s.write(r, 2, float(M8.X2[i]), x.IN); s.write(r, 3, float(M8.YY[i]), x.IN)
        wf(s, r, 4, '=D%d-($H$4+$H$5*A%d+$H$6*B%d+$H$7*C%d)' % ((r + 1,) * 4), M8.R3[i], x.N4)
        wf(s, r, 11, '=$H$4+$H$5*A%d+$H$6*B%d+$H$7*C%d' % ((r + 1,) * 3), float(M8.YY[i] - M8.R3[i]), x.N4)
    full = 'LINEST($D$4:$D$39,$A$4:$C$39,TRUE,TRUE)'; red = 'LINEST($D$4:$D$39,$A$4:$B$39,TRUE,TRUE)'
    mp = [('Intercept', 4, 0), ('X1', 3, 1), ('X3', 2, 3), ('X2', 1, 2)]
    rows = [[nm, F('=INDEX(%s,1,%d)' % (full, k), b[j], 'n4'), F('=INDEX(%s,2,%d)' % (full, k), M8.SE3[j], 'n4'), F('=H%d/I%d' % (4 + i, 4 + i), M8.T3[j], 'n2'), F('=TDIST(ABS(J%d),32,2)' % (4 + i), M8.P3[j], 'n4')] for i, (nm, k, j) in enumerate(mp)]
    grid(x, s, 2, 6, ['Term', 'Coefficient', 'Standard error', 't', 'p-value'], rows)
    b2 = M8.B2
    kv(x, s, 8, 6, [('R squared, full model', F('=INDEX(%s,3,1)' % full, M8.R2_3, 'n4')), ('Adjusted R squared, full model', F('=1-(1-H9)*35/32', M8.R2A_3, 'n4')), ('R squared between X1 and X2', F('=RSQ(A4:A39,C4:C39)', M8.R2_12, 'n4')), ('Variance inflation factor', F('=1/(1-H11)', M8.VIF, 'n2')), ('Durbin-Watson of the residuals', F('=SUMXMY2(E5:E39,E4:E38)/SUMSQ(E4:E39)', M8.DW, 'n2')),
                    ('Reduced model: coefficient of X1', F('=INDEX(%s,1,2)' % red, b2[1], 'n4')), ('Reduced model: coefficient of X3', F('=INDEX(%s,1,1)' % red, b2[2], 'n4')), ('Reduced model: intercept', F('=INDEX(%s,1,3)' % red, b2[0], 'n4')), ('Reduced model: R squared', F('=INDEX(%s,3,1)' % red, M8.R2_2, 'n4')), ('Reduced model: adjusted R squared', F('=1-(1-H17)*35/33', M8.R2A_2, 'n4'))])
    def ch(k):
        k.scatter(k.ws('Regression'), 'N3', 'Observed yield against the full model\u2019s fitted yield (points near the line fit well)', 'Regression', '$L$4:$L$39', '$D$4:$D$39', xt='Fitted Y', yt='Observed Y', size=(520, 300), eq=False)
        k.scatter(k.ws('Regression'), 'N20', 'X1 against X2: nearly the same information', 'Regression', '$A$4:$A$39', '$C$4:$C$39', xt='X1', yt='X2', size=(520, 300), eq=False)
    cov('analytics', 'multiple-regression-and-collinearity'); return ch

def frac(x):
    H = x.H; s = x.sheet('Fraction', 'A half fraction: four factors in eight runs, with D = ABC', {'A:A': 34, 'B:J': 12})
    s.set_row(2, 34)
    for j, t in enumerate(['Run', 'A', 'B', 'C', 'D (= A x B x C)', 'Response', 'A x B', 'C x D', 'A x C', 'B x D']): s.write(2, j, t, H)
    for i, (a, b_, c, d) in enumerate(M8.RUNS):
        r = 3 + i; s.write(r, 0, i + 1, x.B)
        for j, v in enumerate((a, b_, c)): s.write(r, 1 + j, v, x.IN)
        wf(s, r, 4, '=B%d*C%d*D%d' % ((r + 1,) * 3), d, x.B); s.write(r, 5, float(M8.YF[i]), x.IN)
        wf(s, r, 6, '=B%d*C%d' % (r + 1, r + 1), a * b_, x.B); wf(s, r, 7, '=D%d*E%d' % (r + 1, r + 1), c * d, x.B); wf(s, r, 8, '=B%d*D%d' % (r + 1, r + 1), a * c, x.B); wf(s, r, 9, '=C%d*E%d' % (r + 1, r + 1), b_ * d, x.B)
    ef = [('A', 'B', M8.EA), ('B', 'C', M8.EB), ('C', 'D', M8.EC), ('D', 'E', M8.ED), ('A x B', 'G', M8.EAB), ('C x D', 'H', M8.ECD), ('A x C', 'I', M8.EAC), ('B x D', 'J', M8.EBD)]
    rows = [[nm, F('=SUMPRODUCT(%s4:%s11,F4:F11)/4' % (c, c), v, 'n4'), F('=ABS(B%d)' % (15 + i), abs(v), 'n4')] for i, (nm, c, v) in enumerate(ef)]
    grid(x, s, 13, 0, ['Effect', 'Estimate', 'Size (absolute)'], rows)
    s.write(23, 0, 'Alias check', H); s.write_formula(23, 1, '=IF(SUMPRODUCT(--(G4:G11=H4:H11))=8,"A x B and C x D are the same column: the run cannot separate them","A x B and C x D differ")', x.B, 'A x B and C x D are the same column: the run cannot separate them'); s.set_column('B:B', 14)
    def ch(k): k.col_chart(k.ws('Fraction'), 'L3', 'Size of each estimated effect', 'Fraction', '$A$15:$A$22', '$C$15:$C$22', name='Size', yt='Effect', size=(520, 300), yfmt='0.0', ymin=0)
    cov('analytics', 'fractional-factorial-and-aliasing'); return ch

def rsm(x):
    H = x.H; s = x.sheet('Response surface', 'A central composite design in two factors', {'A:E': 11, 'F:F': 11, 'G:G': 3, 'H:H': 46, 'I:I': 16})
    s.set_row(2, 34)
    for j, t in enumerate(['x1', 'x2', 'x1 squared', 'x2 squared', 'x1 times x2', 'Yield']): s.write(2, j, t, H)
    for i, (a, b_) in enumerate(A12.CC):
        r = 3 + i; s.write(r, 0, a, x.IN); s.write(r, 1, b_, x.IN); wf(s, r, 2, '=A%d^2' % (r + 1), a * a, x.N4); wf(s, r, 3, '=B%d^2' % (r + 1), b_ * b_, x.N4); wf(s, r, 4, '=A%d*B%d' % (r + 1, r + 1), a * b_, x.N4); s.write(r, 5, float(A12.YR[i]), x.IN)
    L = 'LINEST($F$4:$F$16,$A$4:$E$16,TRUE,TRUE)'; BR = A12.BR
    rows = [[nm, F('=INDEX(%s,1,%d)' % (L, k), BR[j], 'n4')] for nm, k, j in [('Intercept', 6, 0), ('x1', 5, 1), ('x2', 4, 2), ('x1 squared', 3, 3), ('x2 squared', 2, 4), ('x1 times x2', 1, 5)]]
    grid(x, s, 2, 7, ['Term', 'Coefficient'], rows)
    tr = 2 * BR[3] + 2 * BR[4]; dt = 4 * BR[3] * BR[4] - BR[5] ** 2
    kv(x, s, 10, 7, [('Trace of the curvature matrix', F('=2*I7+2*I8', tr, 'n4')), ('Determinant of the curvature matrix', F('=4*I7*I8-I9^2', dt, 'n4')), ('Stationary point is a', F('=IF(AND(I11<0,I12>0),"maximum",IF(AND(I11>0,I12>0),"minimum","saddle"))', A12.NATURE, 'b')),
                     ('x1 at the stationary point', F('=(-I5*2*I8+I9*I6)/I12', A12.XS[0], 'n4')), ('x2 at the stationary point', F('=(-2*I7*I6+I9*I5)/I12', A12.XS[1], 'n4')), ('Predicted yield there', F('=I4+0.5*(I5*I14+I6*I15)', A12.YS_, 'n2')), ('Residual standard deviation', F('=INDEX(%s,3,2)' % L, A12.S_R, 'n4')),
                     ('R squared', F('=INDEX(%s,3,1)' % L, A12.R2_R, 'n4')), ('Pure-error variance from the centre runs', F('=VAR(F12:F16)', A12.PURE, 'n4')), ('First factor in natural units (60 + 10 x1)', F('=60+10*I14', A12.T1, 'n2')), ('Second factor in natural units (5 + x2)', F('=5+I15', A12.T2, 'n2'))])
    s.set_column('K:N', 12); s.write(2, 10, 'x1', H); RS_Y = []
    for j, v in enumerate((-1, 0, 1)): s.write(2, 11 + j, 'Fitted yield, x2 = %d' % v, H)
    for i in range(13):
        r = 3 + i; x1v = -1.5 + 0.25 * i; s.write(r, 10, x1v, x.B)
        for j, x2v in enumerate((-1, 0, 1)):
            yv = BR[0] + BR[1] * x1v + BR[2] * x2v + BR[3] * x1v ** 2 + BR[4] * x2v ** 2 + BR[5] * x1v * x2v
            wf(s, r, 11 + j, '=$I$4+$I$5*$K%d+$I$6*%d+$I$7*$K%d^2+$I$8*%d^2+$I$9*$K%d*%d' % (r + 1, x2v, r + 1, x2v, r + 1, x2v), float(yv), x.N2)
            RS_Y.append(float(yv))
    def ch(k):
        c = k.wb.add_chart({'type': 'scatter', 'subtype': 'smooth'})
        for j, (nm, colr) in enumerate((('x2 = -1', GREY), ('x2 = 0', INKC), ('x2 = +1', GOLD))):
            c.add_series({'name': nm, 'categories': "='Response surface'!$K$4:$K$16", 'values': "='Response surface'!$%s$4:$%s$16" % (CN(11 + j), CN(11 + j)), 'line': {'color': colr, 'width': 2.0}, 'marker': {'type': 'none'}})
        k._fmt_chart(c, 'Fitted yield against x1, at three settings of x2', 'x1 (coded)', 'Fitted yield', (560, 320), legend='bottom')
        c.set_x_axis({'name': 'x1 (coded)', 'name_font': {'size': 10}, 'min': -1.5, 'max': 1.5, 'major_unit': 0.5, 'crossing': -1.5, 'major_gridlines': {'visible': False}})
        import math
        lo = 5 * math.floor(min(RS_Y) / 5) - 5; hi = 5 * math.ceil(max(RS_Y) / 5) + 5
        c.set_y_axis({'name': 'Fitted yield', 'name_font': {'size': 10}, 'min': lo, 'max': hi, 'major_gridlines': {'visible': True, 'line': {'color': '#D9D9D9', 'width': 0.5}}}); k.ws('Response surface').insert_chart('K19', c)
    cov('analytics', 'response-surface-and-other-design-structures'); return ch

def dm(x):
    H = x.H; s = x.sheet('Data audit', 'Five data-quality checks on 500 order records', {'A:A': 50, 'B:C': 16})
    cnt = [int(A12.NR_ - np.isnan(A12.AMT).sum()), len(set(A12.CUST.tolist())), int(((A12.AGE >= 18) & (A12.AGE <= 100)).sum()), int((A12.LAG <= 2).sum()), int(A12.DATEOK.sum())]
    names = ['Completeness (amount present)', 'Uniqueness (distinct order ids)', 'Validity (age between 18 and 100)', 'Timeliness (loaded within 2 days)', 'Conformity (date format valid)']
    kv(x, s, 2, 0, [('Records', A12.NR_)])
    rows = [[names[i], cnt[i], F('=100*B%d/$B$3' % (6 + i), A12.DQ[i][1], 'n2')] for i in range(5)]
    grid(x, s, 4, 0, ['Check', 'Records passing', 'Share passing (%)'], rows)
    s2 = x.sheet('Tree', 'A one-split, two-level tree against a baseline', {'A:D': 10, 'E:E': 3, 'F:K': 10, 'L:L': 3, 'M:M': 48, 'N:N': 14})
    s2.set_row(2, 34)
    for j, t in enumerate(['A', 'B', 'C', 'Failed']): s2.write(2, j, t, H)
    for j, t in enumerate(['A', 'B', 'C', 'Failed', 'Tree says', 'Right']): s2.write(2, 5 + j, t, H)
    th0 = A12.SPL[1]; th1 = A12.TREE[2][1]; th2 = A12.TREE[3][1]
    for i in range(280):
        for j in range(3): s2.write(3 + i, j, float(A12.XT[i][j]), x.IN)
        s2.write(3 + i, 3, int(A12.YT[i]), x.IN)
    pr = []
    for i in range(120):
        r = 3 + i; xt = A12.XT[280 + i]; yt = int(A12.YT[280 + i])
        for j in range(3): s2.write(r, 5 + j, float(xt[j]), x.IN)
        s2.write(r, 8, yt, x.IN)
        p_ = 0 if xt[0] <= th0 else (0 if xt[1] <= th2 else 1); pr.append(p_)
        wf(s2, r, 9, '=IF(F%d<=$N$3,IF(G%d<=$N$4,0,0),IF(G%d<=$N$5,0,1))' % ((r + 1,) * 3), p_, x.B); wf(s2, r, 10, '=IF(J%d=I%d,1,0)' % (r + 1, r + 1), int(p_ == yt), x.B)
    ytr = A12.YT[:280]; nl = int((A12.XT[:280, 0] <= th0).sum()); pl = int(ytr[A12.XT[:280, 0] <= th0].sum()); n = 280; p0 = int(ytr.sum()); nr = n - nl; pr_ = p0 - pl
    g = lambda c, k: 2 * (k / c) * (1 - k / c) if c else 0
    wg = (nl * g(nl, pl) + nr * g(nr, pr_)) / n
    kv(x, s2, 2, 12, [('Root split: A at or below', th0), ('Left branch split: B at or below', th1), ('Right branch split: B at or below', th2), ('Failures in the training rows', F('=SUM(D4:D283)', p0, 'b')), ('Training rows', F('=COUNT(D4:D283)', n, 'b')), ('Impurity before the split', F('=2*(N6/N7)*(1-N6/N7)', A12.G0, 'n4')),
                      ('Rows at or below the root split', F('=COUNTIF(A4:A283,"<="&N3)', nl, 'b')), ('Failures among them', F('=SUMIF(A4:A283,"<="&N3,D4:D283)', pl, 'b')), ('Rows above the split', F('=N7-N9', nr, 'b')), ('Failures among them', F('=N6-N10', pr_, 'b')),
                      ('Impurity after the split', F('=(N9*2*(N10/N9)*(1-N10/N9)+N11*2*(N12/N11)*(1-N12/N11))/N7', wg, 'n4')), ('Impurity removed by the split', F('=N8-N13', A12.GAIN, 'n4')), ('Tree accuracy on the 120 test rows', F('=AVERAGE(K4:K123)', A12.ACC1, 'n4')), ('Baseline: always the common outcome', F('=MAX(AVERAGE(I4:I123),1-AVERAGE(I4:I123))', A12.BASE, 'n4'))])
    s2.write(18, 12, 'The 51-tree vote in the lesson is run in software and is not reproduced here.', x.B)
    def ch(k): k.col_chart(k.ws('Data audit'), 'E3', 'Share of records passing each check (%)', 'Data audit', '$A$6:$A$10', '$C$6:$C$10', name='Share', yt='%', size=(520, 300), yfmt='0', ymin=0, ymax=100)
    cov('analytics', 'data-management-elements-and-predictive-methods'); return ch

def concept(x):
    H = x.H; s = x.sheet('Concept selection', 'A morphology box: 81 combinations, three that cannot work together', {'A:D': 16, 'E:G': 12, 'H:H': 3, 'I:I': 30, 'J:J': 12, 'K:K': 12, 'L:M': 18})
    s.set_row(2, 34)
    for j, t in enumerate(['Feed', 'Positioning', 'Sealing', 'Inspection', 'Total score', 'Works together (1)', 'Score if feasible']): s.write(2, j, t, H)
    opts = [o for _n, o in A12.MORPH]; combos = list(itertools.product(*opts)); sc = A12.SCORES; bad = A12.BAD
    for j, t in enumerate(['Option', 'Score (1 to 5)']): s.write(2, 8 + j, t, H)
    for i, (nm, v) in enumerate(sc.items()): s.write(3 + i, 8, nm, x.B); s.write(3 + i, 9, v, x.IN)
    for j, t in enumerate(['Cannot be combined', 'with']): s.write(2, 11 + j, t, H)
    for i, (a, b_) in enumerate(bad): s.write(3 + i, 11, a, x.B); s.write(3 + i, 12, b_, x.B)
    for i, c in enumerate(combos):
        r = 3 + i; tot = sum(sc[v] for v in c); okc = int(A12.ok(c))
        for j in range(4): s.write(r, j, c[j], x.B)
        wf(s, r, 4, '=' + '+'.join('SUMIF($I$4:$I$15,%s%d,$J$4:$J$15)' % (cc, r + 1) for cc in 'ABCD'), tot, x.B)
        wf(s, r, 5, '=IF(' + '+'.join('COUNTIF(A%d:D%d,$L$%d)*COUNTIF(A%d:D%d,$M$%d)' % (r + 1, r + 1, 4 + k, r + 1, r + 1, 4 + k) for k in range(3)) + '>0,0,1)', okc, x.B)
        wf(s, r, 6, '=E%d*F%d' % (r + 1, r + 1), tot * okc, x.B)
    best = max((c for c in combos if A12.ok(c)), key=lambda c: sum(sc[v] for v in c)); bi = combos.index(best)
    kv(x, s, 18, 8, [('Combinations', F('=COUNTA(A4:A84)', 81, 'b')), ('Feasible combinations', F('=SUM(F4:F84)', A12.NOK, 'b')), ('Best total score', F('=MAX(G4:G84)', A12.BESTS, 'b')), ('Row of the best combination', F('=MATCH(J21,G4:G84,0)', bi + 1, 'b')), ('Best combination', F('=INDEX(A4:A84,J22)&", "&INDEX(B4:B84,J22)&", "&INDEX(C4:C84,J22)&", "&INDEX(D4:D84,J22)', ', '.join(best), 'b'))])
    s.set_column('J:J', 16)
    s.write(26, 8, 'Axiomatic design: which parameter drives which requirement', H)
    for nm, M_, r0 in (('First design', A12.DM, 28), ('Second design', A12.DM2, 34)):
        s.write(r0, 8, nm, H)
        for j, t in enumerate(['DP1', 'DP2', 'DP3']): s.write(r0, 9 + j, t, H)
        for i in range(3):
            s.write(r0 + 1 + i, 8, A12.FRS[i], x.B)
            for j in range(3): s.write(r0 + 1 + i, 9 + j, int(M_[i][j]), x.IN)
        r1 = r0 + 2
        cells = lambda rr, cc: '%s%d' % (CN(9 + cc), r1 + rr)
        off = '+'.join(cells(i, j) for i in range(3) for j in range(3) if i != j); up = '+'.join(cells(i, j) for i in range(3) for j in range(3) if j > i); lo = '+'.join(cells(i, j) for i in range(3) for j in range(3) if j < i)
        s.write(r0 + 4, 8, 'The design is', H); wf(s, r0 + 4, 9, '=IF(%s=0,"uncoupled",IF(OR(%s=0,%s=0),"decoupled","coupled"))' % (off, up, lo), A12.K1 if r0 == 28 else A12.K2, x.B)
    s.set_column('L:M', 18)
    def ch(k): k.col_chart(k.ws('Concept selection'), 'O3', 'Score of each option', 'Concept selection', '$I$4:$I$15', '$J$4:$J$15', name='Score', yt='Score', size=(560, 300), yfmt='0', ymin=0)
    cov('analytics', 'concept-generation-triz-morphology-and-axiomatic-design'); return ch

def dmadv(x):
    H = x.H; s = x.sheet('DMADV gates', 'Predicted capability of six critical-to-quality characteristics', {'A:A': 28, 'B:H': 14})
    rows = []
    for i, (nm, m, lsl, usl, sd, _k) in enumerate(D13.CTQ):
        r = 4 + i
        rows.append([nm, m, lsl if lsl is not None else '', usl if usl is not None else '', sd,
                     F('=MIN(IF(ISNUMBER(D%d),(D%d-B%d)/(3*E%d),99),IF(ISNUMBER(C%d),(B%d-C%d)/(3*E%d),99))' % ((r,) * 8), D13.CPKS[i], 'n2'),
                     F('=IF(ISNUMBER(D%d),1-NORMDIST((D%d-B%d)/E%d,0,1,TRUE),0)+IF(ISNUMBER(C%d),NORMDIST((C%d-B%d)/E%d,0,1,TRUE),0)' % ((r,) * 8), D13.DEF[i], 'n4'), F('=1-G%d' % r, 1 - D13.DEF[i], 'n4'), F('=IF(F%d>=$B$11,"Pass","Fail")' % r, 'Pass' if D13.CPKS[i] >= D13.GATE else 'Fail', 'b')])
    # blanks for missing limits: write empty strings as blank cells
    grid(x, s, 2, 0, ['Characteristic', 'Predicted mean', 'Lower limit', 'Upper limit', 'Predicted spread', 'Cpk', 'Fraction outside', 'Fraction inside', 'Gate'], rows)
    s.set_column('I:I', 10)
    for i, (nm, m, lsl, usl, sd, _k) in enumerate(D13.CTQ):
        if lsl is None: s.write_blank(3 + i, 2, None, x.IN)
        if usl is None: s.write_blank(3 + i, 3, None, x.IN)
    kv(x, s, 10, 0, [('Cpk needed to pass the gate', D13.GATE), ('Characteristics below the gate', F('=COUNTIF(I4:I9,"Fail")', len(D13.FAIL), 'b')), ('Rolled throughput yield', F('=PRODUCT(H4:H9)', D13.RTYD, 'n4')), ('Defects per million opportunities', F('=1000000*(1-B13)/6', D13.DPMO_T, 'n2')), ('Sigma level, with the 1.5 shift', F('=NORMINV(1-B14/1000000,0,1)+1.5', D13.SIGMA_LVL, 'n2'))])
    def ch(k): k.col_chart(k.ws('DMADV gates'), 'K3', 'Predicted Cpk by characteristic', 'DMADV gates', '$A$4:$A$9', '$F$4:$F$9', name='Cpk', yt='Cpk', size=(520, 300), yfmt='0.0', ymin=0)
    cov('plan', 'dmadv-phase-gates-for-a-new-product'); return ch

def struct(x):
    H = x.H; s = x.sheet('Structure', 'Belts needed for 4,200 people, and the structure to hold them', {'A:A': 46, 'B:E': 18})
    kv(x, s, 2, 0, [('Employees', D13.EMP), ('Employees per Black Belt', D13.BB_RATIO), ('Employees per Green Belt', D13.GB_RATIO), ('Black Belts per Master Black Belt', D13.MBB_PER_BB), ('Projects a year, Black Belt', D13.BB_PROJ), ('Projects a year, Green Belt', D13.GB_PROJ), ('Share of projects completed', D13.COMPL), ('Share of time on projects, Black Belt', D13.BB_TIME), ('Share of time on projects, Green Belt', D13.GB_TIME),
                    ('Black Belts', F('=ROUNDUP(B3/B4,0)', D13.NBB, 'b')), ('Green Belts', F('=ROUNDUP(B3/B5,0)', D13.NGB, 'b')), ('Master Black Belts', F('=ROUNDUP(B12/B6,0)', D13.NMBB, 'b')), ('Completed projects a year', F('=(B12*B7+B13*B8)*B9', D13.PROJ_YR, 'n2')), ('Full-time equivalents tied up', F('=B12*B10+B13*B11+B14*1', D13.FTE_BELT, 'n2'))])
    names = [o[0] for o in D13.OPTS]; crit = list(D13.WT.keys())
    rows = [[c, D13.WT[c]] + [D13.OPTS[j][1][c] for j in range(3)] for c in crit]
    grid(x, s, 19, 0, ['Criterion', 'Weight'] + names, rows); s.set_row(19, 62)
    s.write(25, 0, 'Weighted score', x.H)
    for j in range(3): wf(s, 25, 2 + j, '=SUMPRODUCT($B$21:$B$25,%s21:%s25)' % (CN(2 + j), CN(2 + j)), D13.OSC[j][1], x.N2)
    s.write(26, 0, 'Best structure', x.H); wf(s, 26, 1, '=INDEX(C20:E20,MATCH(MAX(C26:E26),C26:E26,0))', D13.BESTO[0], x.B)
    rows = [[n, e, F('=IF(MOD(B%d/$B$4,1)=0.5,2*ROUND(B%d/$B$4/2,0),ROUND(B%d/$B$4,0))' % ((31 + i,) * 3), bb, 'b')] for i, (n, e, bb) in enumerate(D13.DBB)]
    grid(x, s, 29, 0, ['Division', 'Employees', 'Black Belts (a tie goes to the even number)'], rows); s.set_row(29, 48)
    s.write(35, 0, 'Total Black Belts across divisions', x.H); wf(s, 35, 2, '=SUM(C31:C34)', sum(r[2] for r in D13.DBB), x.B)
    def ch(k): k.col_chart(k.ws('Structure'), 'G3', 'Weighted score of each structure', 'Structure', '$C$20:$E$20', '$C$26:$E$26', name='Score', yt='Score', size=(520, 300), yfmt='0.0', ymin=0)
    cov('deploy', 'deployment-structure-and-belt-ratios'); return ch

def qual(x):
    H = x.H; s = x.sheet('Affinity and force field', 'Twenty comments grouped by theme, and the forces for and against a change', {'A:A': 52, 'B:B': 16, 'C:C': 3, 'D:D': 30, 'E:F': 14})
    rows = [[c, t] for c, t in A12.CMT]; grid(x, s, 2, 0, ['Comment', 'Theme'], rows)
    th = sorted(A12.TH.items(), key=lambda kv_: (-kv_[1], kv_[0]))
    grid(x, s, 2, 3, ['Theme', 'Comments', 'Share (%)'], [[t, F('=COUNTIF($B$4:$B$23,D%d)' % (4 + i), c, 'b'), F('=100*E%d/20' % (4 + i), 100 * c / 20, 'n2')] for i, (t, c) in enumerate(th)])
    n_ = len(th); l0 = 4 + n_
    kv(x, s, 3 + n_ + 1, 3, [('Largest theme', F('=INDEX(D4:D%d,MATCH(MAX(E4:E%d),E4:E%d,0))' % (3 + n_, 3 + n_, 3 + n_), A12.TOPT[0] if th[0][0] == A12.TOPT[0] else th[0][0], 'b')), ('Share of the two largest themes (%)', F('=100*(LARGE(E4:E%d,1)+LARGE(E4:E%d,2))/20' % (3 + n_, 3 + n_), A12.TOP2, 'n2'))])
    f0 = 3 + n_ + 5
    grid(x, s, f0, 3, ['Driving force', 'Strength (1 to 5)'], [[n, w] for n, w in A12.FORCE_D]); fd0 = f0 + 2
    gr = f0 + 2 + len(A12.FORCE_D) + 1
    grid(x, s, gr, 3, ['Restraining force', 'Strength (1 to 5)'], [[n, w] for n, w in A12.FORCE_R]); fr0 = gr + 2
    kv(x, s, gr + 2 + len(A12.FORCE_R) + 1, 3, [('Total driving', F('=SUM(E%d:E%d)' % (fd0, fd0 + len(A12.FORCE_D) - 1), A12.FD, 'b')), ('Total restraining', F('=SUM(E%d:E%d)' % (fr0, fr0 + len(A12.FORCE_R) - 1), A12.FR, 'b'))])
    t0 = gr + 2 + len(A12.FORCE_R) + 1
    s.write(t0 + 2, 3, 'Net force', H); wf(s, t0 + 2, 4, '=E%d-E%d' % (t0 + 1, t0 + 2), A12.NETF, x.B); s.set_column('D:D', 36)
    def ch(k): k.col_chart(k.ws('Affinity and force field'), 'H3', 'Comments by theme', 'Affinity and force field', '$D$4:$D$%d' % (3 + n_), '$E$4:$E$%d' % (3 + n_), name='Comments', yt='Comments', size=(480, 280), yfmt='0', ymin=0)
    cov('deploy', 'qualitative-analysis-affinity-and-force-field'); return ch

def perf(x):
    H = x.H; s = x.sheet('Performance', 'Fourteen projects: benefit, schedule, work in process and throughput', {'A:A': 10, 'B:G': 14, 'H:H': 3, 'I:I': 46, 'J:J': 14})
    s.set_row(2, 48)
    for j, t in enumerate(['Project', 'Planned benefit ($ million)', 'Realized benefit ($ million)', 'Planned days', 'Actual days', 'Completed (1)', 'More than 25% late']): s.write(2, j, t, H)
    for i, (n, pb, rb, pd_, ad, done) in enumerate(D13.PJ):
        r = 3 + i; s.write(r, 0, n, x.B); s.write(r, 1, pb, x.IN)
        if rb is not None: s.write(r, 2, rb, x.IN)
        s.write(r, 3, pd_, x.IN)
        if ad is not None: s.write(r, 4, ad, x.IN)
        s.write(r, 5, int(done), x.IN); wf(s, r, 6, '=IF(AND(F%d=1,E%d>1.25*D%d),1,0)' % ((r + 1,) * 3), int(done and ad > 1.25 * pd_), x.B)
    kv(x, s, 2, 8, [('Benefit realized against planned', F('=SUMIFS(C4:C17,F4:F17,1)/SUMIFS(B4:B17,F4:F17,1)', D13.BREAL, 'n4')), ('Share finished on time', F('=SUMPRODUCT((F4:F17=1)*(E4:E17<=D4:D17))/COUNTIF(F4:F17,1)', D13.ONTIME, 'n4')), ('Average actual days (completed)', F('=AVERAGEIF(F4:F17,1,E4:E17)', D13.CYC, 'n2')), ('Average planned days (completed)', F('=AVERAGEIF(F4:F17,1,D4:D17)', D13.CYCP, 'n2')),
                    ('Work in process', F('=COUNTIF(F4:F17,0)', D13.WIP, 'b')), ('Throughput (projects a month, over twelve months)', F('=COUNTIF(F4:F17,1)/12', D13.THR, 'n4')), ('Backlog in months of throughput', F('=J7/J8', D13.BACK, 'n2')), ('Projects more than 25% late', F('=SUM(G4:G17)', len(D13.LATE_RISK), 'b'))])
    def ch(k): k.multi_chart(k.ws('Performance'), 'L3', 'Planned and realized benefit by project ($ million)', 'Performance', '$A$4:$A$17', [('Planned', '$B$4:$B$17', GREY), ('Realized', '$C$4:$C$17', GOLD)], yt='$ million', size=(620, 300), yfmt='0.0', ymin=0)
    cov('portfolio', 'portfolio-performance-measures'); return ch

def pmp(x):
    H = x.H; s = x.sheet('Project management', 'A nozzle project: budget by phase, risk reserve and communication channels', {'A:A': 42, 'B:F': 16})
    grid(x, s, 2, 0, ['Phase', 'Weeks', 'Cost ($ thousand)', 'What it produces'], [[a, b, c, d] for a, b, c, d in D13.PHASES]); s.set_column('D:D', 50)
    s.write(8, 0, 'Budget ($ thousand)', H); wf(s, 8, 2, '=SUM(C4:C8)', D13.BUDGET, x.B)
    rows = []
    for i, (n, p_, im) in enumerate(D13.RISKS):
        r = 13 + i; rows.append([n, p_, im, F('=B%d*C%d' % (r, r), p_ * im, 'n2'), F('=B%d*(1-B%d)*C%d^2' % (r, r, r), p_ * (1 - p_) * im ** 2, 'n2')])
    grid(x, s, 11, 0, ['Risk', 'Probability', 'Impact ($ thousand)', 'Expected cost', 'Variance'], rows)
    kv(x, s, 18, 0, [('Expected total ($ thousand)', F('=SUM(D13:D17)', D13.EXPT, 'n2')), ('Standard deviation ($ thousand)', F('=SQRT(SUM(E13:E17))', D13.SDR, 'n2')), ('Reserve for an 80% chance of staying within it ($ thousand)', F('=B19+NORMINV(0.8,0,1)*B20', D13.RES80, 'n2')), ('Team size', D13.TEAM), ('Communication channels', F('=B22*(B22-1)/2', D13.CHAN, 'b')), ('Channels with four more people', F('=(B22+4)*(B22+3)/2', D13.CHAN2, 'b'))])
    def ch(k): k.col_chart(k.ws('Project management'), 'H3', 'Expected cost of each risk ($ thousand)', 'Project management', '$A$13:$A$17', '$D$13:$D$17', name='Expected', yt='$ thousand', size=(560, 300), yfmt='0', ymin=0)
    cov('portfolio', 'project-management-principles-life-cycle-and-risk-reserve'); return ch

def champ(x):
    H = x.H; s = x.sheet('Scope and resource', 'Six project requests against a pool of belt hours', {'A:A': 42, 'B:B': 40, 'C:H': 14})
    s.set_row(2, 34)
    kv(x, s, 2, 0, [('Black Belts', 3), ('Hours a year each', 1000), ('Share available', 0.75), ('Share of the year', 0.5), ('Most hours one project may take', D13.MAXH), ('Pool of belt hours', F('=B3*B4*B5*B6', D13.CAP_H, 'n2'))])
    rows = [[n, h_, b_, m, F('=C%d/B%d' % (12 + i, 12 + i), b_ / h_, 'n4'), F('=RANK(E%d,$E$12:$E$17)' % (12 + i), 0, 'b')] for i, (n, h_, b_, m) in enumerate(D13.CAND6)]
    order = sorted(range(6), key=lambda i: -D13.CAND6[i][2] / D13.CAND6[i][1]); rk = {i: k + 1 for k, i in enumerate(order)}
    rows = [[n, h_, b_, m, F('=C%d/B%d' % (12 + i, 12 + i), b_ / h_, 'n4'), F('=RANK(E%d,$E$12:$E$17)' % (12 + i), rk[i], 'b')] for i, (n, h_, b_, m) in enumerate(D13.CAND6)]
    grid(x, s, 10, 0, ['Request', 'Belt hours', 'Benefit ($ million)', 'Months', 'Benefit per hour', 'Rank'], rows); s.set_row(10, 48)
    used = 0.0; sel = []; srows = []
    for k, i in enumerate(order):
        n, h_, b_, m = D13.CAND6[i]; r = 22 + k; take = int(h_ <= D13.MAXH and used + h_ <= D13.CAP_H); used += take * h_
        prev = 'B8' if False else ('0' if k == 0 else 'E%d' % (r - 1))
        srows.append([k + 1, F('=INDEX($A$12:$A$17,MATCH(A%d,$F$12:$F$17,0))' % r, n, 'b'), F('=INDEX($B$12:$B$17,MATCH(A%d,$F$12:$F$17,0))' % r, h_, 'b'), F('=IF(AND(C%d<=$B$7,%s+C%d<=$B$8),1,0)' % (r, prev, r), take, 'b'), F('=%s+D%d*C%d' % (prev, r, r), used, 'b'), F('=D%d*INDEX($C$12:$C$17,MATCH(A%d,$F$12:$F$17,0))' % (r, r), take * b_, 'n2')])
    # the pool is cell B8 (row 8): items start on row 3 so pool of hours is B8
    grid(x, s, 20, 0, ['Rank', 'Request', 'Hours', 'Taken (1)', 'Hours used so far', 'Benefit taken ($ million)'], srows)
    s.write(28, 0, 'Benefit of the selected set ($ million)', H); wf(s, 28, 5, '=SUM(F22:F27)', D13.SELB, x.N2); s.write(29, 0, 'Hours left in the pool', H); wf(s, 29, 5, '=B8-E27', D13.LEFT_H, x.N2); s.write(30, 0, 'Requests above the one-project limit', H); wf(s, 30, 5, '=COUNTIF(B12:B17,">"&B7)', len(D13.OVER), x.B)
    def ch(k): k.col_chart(k.ws('Scope and resource'), 'J3', 'Benefit per belt hour by request ($ million)', 'Scope and resource', '$A$12:$A$17', '$E$12:$E$17', name='Per hour', yt='$ million', size=(560, 300), yfmt='0.0000', ymin=0)
    cov('coaching', 'scope-resource-and-review-with-champions'); return ch

def nonbelt(x):
    H = x.H; s = x.sheet('Non-belts', 'Three layers of support for people who are not belts', {'A:A': 46, 'B:E': 16})
    kv(x, s, 2, 0, [('People joining projects', D13.NB), ('Awareness hours each', D13.AW_H), ('Hourly cost ($)', D13.RATE), ('People getting skills training', D13.SK_N), ('Skills hours each', D13.SK_H), ('People coached on live projects', 18), ('Coaching hours each', D13.COACH_H_), ('Coach hourly cost ($)', 120), ('Share who go on to Green Belt', D13.GB_CONV), ('Green Belt course cost ($)', D13.GB_COURSE), ('Green Belt project hours', 40)])
    grid(x, s, 15, 0, ['Layer', 'Cost ($)'], [['Awareness', F('=B3*B4*B5', D13.AW_COST, 'm')], ['Skills for team members', F('=B6*B7*B5', D13.SK_COST, 'm')], ['Coaching on live projects', F('=B8*B9*B10', D13.CO_COST, 'm')]])
    kv(x, s, 20, 0, [('Total cost ($)', F('=SUM(B17:B19)', D13.TOTAL_NB, 'm')), ('New Green Belts from the group', F('=B3*B11', D13.NEWGB, 'n2')), ('Cost per new Green Belt, through the group ($)', F('=B21/B22', D13.FROM_NB, 'm')), ('Cost per Green Belt, direct training ($)', F('=B12+B13*B5', D13.DIRECT, 'm'))])
    def ch(k): k.col_chart(k.ws('Non-belts'), 'D3', 'Cost of each layer ($)', 'Non-belts', '$A$17:$A$19', '$B$17:$B$19', name='Cost', yt='$', size=(480, 280), yfmt='#,##0', ymin=0)
    cov('coaching', 'coach-non-belt-participants'); return ch
