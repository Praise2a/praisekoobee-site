"""Black Belt methods workbook: worked tabs for the statistics, lean flow, reliability, design and business lessons added after the first Black release.
Inputs (yellow) are the lesson's own simulated numbers; every result is a live formula. Each tab has a native chart."""
import math
import numpy as np
import scipy.stats as S
import green_course, black_course
import yb16 as A, yb17 as B, yb18 as C
from mbx import *

def ranks(v): return S.rankdata(v, method='average')

def write(outdir):
    steps = ['Nonparametric: ranks, the rank-sum test for two lines, the sign test and the signed-rank test for paired data.',
             'Regression: multiple regression with LINEST, adjusted R squared, the variance inflation factor, and a logistic model with typed coefficients.',
             'Surface: the 13-run central composite fit, the stationary point and the predicted yield there.',
             'Power: sample size from effect size, intervals for individual shafts, and a test for equivalence.',
             'After ANOVA: the one-way table, Tukey and Bonferroni limits and every pair of machines.',
             'Lean flow: takt, kanban count, pitch, Little\'s law and a line balance by positional weight.',
             'Constraint: FMEA before and after, the 5S audit, station capacity and the constraint.',
             'Reliability: MTBF from a test with survivors, availability, system reliability and a Weibull fit.',
             'Design: weighted Pugh concept selection and a tolerance stack by worst case and root sum of squares.',
             'Business: cost of poor quality, a balanced scorecard and earned value.',
             'Box-Cox: the log-likelihood over a grid of lambda, the best value and its interval, and capability on the raw and transformed scale.',
             'Nested: a nested analysis of variance with the correct error terms and the variance components.']
    x = new(outdir, 'black-methods-workbook.xlsx', 'Black Belt methods workbook (simulated data)', steps); H, B_, IN = x.H, x.B, x.IN

    # ---- 1 Nonparametric
    s = x.sheet('Nonparametric', 'Rank tests for two lines and for paired data', {'A:A': 22, 'B:B': 14, 'C:E': 14, 'F:F': 40, 'G:G': 14})
    RA, RB = [float(v) for v in A.RA], [float(v) for v in A.RB]; allr = ranks(RA + RB); RRA, RRB = allr[:12], allr[12:]
    rows = [[RA[i], RB[i], F('=COUNTIF($A$4:$B$15,"<"&A%d)+(COUNTIF($A$4:$B$15,A%d)+1)/2' % (4 + i, 4 + i), float(RRA[i]), 'n2'), F('=COUNTIF($A$4:$B$15,"<"&B%d)+(COUNTIF($A$4:$B$15,B%d)+1)/2' % (4 + i, 4 + i), float(RRB[i]), 'n2')] for i in range(12)]
    grid(x, s, 2, 0, ['Line 1 repair (h)', 'Line 2 repair (h)', 'Rank, line 1', 'Rank, line 2'], rows); s.set_row(2, 34)
    R1 = float(RRA.sum()); U1 = R1 - 12 * 13 / 2; U2 = 144 - U1; Um = min(U1, U2); mu = 72.0; sdu = math.sqrt(12 * 12 * 25 / 12); zu = (Um - mu) / sdu; pu = 2 * S.norm.cdf(-abs(zu))
    kv(x, s, 2, 5, [('Sample size, line 1', F('=COUNT(A4:A15)', 12, 'b')), ('Sample size, line 2', F('=COUNT(B4:B15)', 12, 'b')), ('Rank sum, line 1', F('=SUM(C4:C15)', R1, 'n2')), ('U for line 1', F('=G5-G3*(G3+1)/2', U1, 'n2')),
                    ('U for line 2', F('=G3*G4-G6', U2, 'n2')), ('Smaller U', F('=MIN(G6,G7)', Um, 'n2')), ('Mean of U if no difference', F('=G3*G4/2', mu, 'n2')), ('Standard deviation of U', F('=SQRT(G3*G4*(G3+G4+1)/12)', sdu, 'n4')),
                    ('z', F('=(G8-G9)/G10', zu, 'n2')), ('p value, normal approximation', F('=2*NORM.S.DIST(-ABS(G11),TRUE)', pu, 'b'))])
    BEF, AFT = [float(v) for v in A.BEF], [float(v) for v in A.AFT]; DF = [round(b_ - a_, 1) for b_, a_ in zip(BEF, AFT)]; AB = [abs(v) for v in DF]; RK = ranks(AB)
    rows = [['P%d' % (i + 1), BEF[i], AFT[i], F('=ROUND(B%d-C%d,1)' % (19 + i, 19 + i), DF[i], 'n2'), F('=ABS(D%d)' % (19 + i), AB[i], 'n2'), F('=COUNTIF($E$19:$E$28,"<"&E%d)+(COUNTIF($E$19:$E$28,E%d)+1)/2' % (19 + i, 19 + i), float(RK[i]), 'n2')] for i in range(10)]
    grid(x, s, 17, 0, ['Pair', 'Before', 'After', 'Difference', 'Absolute difference', 'Rank'], rows); s.set_row(17, 34)
    wp = float(sum(r for r, d in zip(RK, DF) if d > 0)); wm = float(sum(r for r, d in zip(RK, DF) if d < 0)); npos = sum(1 for d in DF if d > 0); psign = min(1.0, 2 * S.binom.cdf(min(npos, 10 - npos), 10, 0.5)); wmu = 27.5; wsd = math.sqrt(10 * 11 * 21 / 24); zw = (min(wp, wm) - wmu) / wsd; pw = 2 * S.norm.cdf(-abs(zw))
    kv(x, s, 17, 6, [('Pairs', F('=COUNT(D19:D28)', 10, 'b')), ('W plus (sum of ranks of positive differences)', F('=SUMIF(D19:D28,">0",F19:F28)', wp, 'n2')), ('W minus', F('=SUMIF(D19:D28,"<0",F19:F28)', wm, 'n2')), ('Positive differences', F('=COUNTIF(D19:D28,">0")', npos, 'b')),
                     ('Sign test p value (two-sided, exact)', F('=MIN(1,2*BINOMDIST(MIN(H21,H18-H21),H18,0.5,TRUE))', psign, 'b')), ('Mean of W', F('=H18*(H18+1)/4', wmu, 'n2')), ('Standard deviation of W', F('=SQRT(H18*(H18+1)*(2*H18+1)/24)', wsd, 'n4')),
                     ('z for the smaller of W plus and W minus', F('=(MIN(H19,H20)-H23)/H24', zw, 'n2')), ('Signed-rank p value, normal approximation', F('=2*NORM.S.DIST(-ABS(H25),TRUE)', pw, 'b'))])
    s.set_column('G:G', 44); s.set_column('H:H', 14)

    # ---- 2 Regression
    s = x.sheet('Regression', 'Multiple regression, adjusted R squared, collinearity and a logistic model', {'A:A': 8, 'B:E': 14, 'F:F': 3, 'G:G': 44, 'H:J': 14})
    T2, SP2, HM2, Y2 = [A.T2, A.SP2, A.HM2, A.Y2]; n = 40
    rows = [[i + 1, float(T2[i]), float(SP2[i]), float(HM2[i]), float(Y2[i])] for i in range(n)]
    grid(x, s, 2, 0, ['Coil', 'Temperature (C)', 'Speed (m a min)', 'Humidity (%)', 'Defects per 100 coils'], rows); s.set_row(2, 34)
    X3 = np.column_stack([T2, SP2, HM2]); res = S.linregress  # placeholder for style
    b3 = A.M3['b']; r2_3 = 1 - float(np.sum((Y2 - A.X3 @ b3) ** 2) / np.sum((Y2 - Y2.mean()) ** 2)); adj3 = 1 - (1 - r2_3) * (n - 1) / (n - 4)
    X2 = A.X2f; b2 = A.M2['b']; r2_2 = 1 - float(np.sum((Y2 - X2 @ b2) ** 2) / np.sum((Y2 - Y2.mean()) ** 2)); adj2 = 1 - (1 - r2_2) * (n - 1) / (n - 3)
    aux = np.column_stack([np.ones(n), T2, SP2]); ba = np.linalg.lstsq(aux, HM2, rcond=None)[0]; r2a = 1 - float(np.sum((HM2 - aux @ ba) ** 2) / np.sum((HM2 - HM2.mean()) ** 2)); vif = 1 / (1 - r2a)
    LT_ = lambda r, c: 'INDEX(LINEST($E$4:$E$43,$B$4:$D$43,TRUE,TRUE),%d,%d)' % (r, c)
    sse = float(np.sum((Y2 - A.X3 @ b3) ** 2)); df3 = n - 4; se_h = float(np.sqrt(np.diag(np.linalg.inv(A.X3.T @ A.X3)) * sse / df3)[3]); th = float(b3[3] / se_h); ph = float(2 * S.t.sf(abs(th), df3))
    kv(x, s, 2, 6, [('Coefficient, humidity', F('=' + LT_(1, 1), float(b3[3]), 'n4')), ('Coefficient, speed', F('=' + LT_(1, 2), float(b3[2]), 'n4')), ('Coefficient, temperature', F('=' + LT_(1, 3), float(b3[1]), 'n4')), ('Intercept', F('=' + LT_(1, 4), float(b3[0]), 'n2')),
                    ('Standard error, humidity', F('=' + LT_(2, 1), se_h, 'n4')), ('t for humidity', F('=H3/H7', th, 'n2')), ('Residual degrees of freedom', F('=' + LT_(4, 2), df3, 'b')), ('p value for humidity', F('=TDIST(ABS(H8),H9,2)', ph, 'b')),
                    ('R squared, three terms', F('=' + LT_(3, 1), r2_3, 'n4')), ('Adjusted R squared, three terms', F('=1-(1-H11)*(COUNT(E4:E43)-1)/H9', adj3, 'n4')),
                    ('R squared of humidity on temperature and speed', F('=INDEX(LINEST($D$4:$D$43,$B$4:$C$43,TRUE,TRUE),3,1)', r2a, 'n4')), ('Variance inflation factor for humidity', F('=1/(1-H13)', vif, 'n2')),
                    ('R squared, two terms', F('=INDEX(LINEST($E$4:$E$43,$B$4:$C$43,TRUE,TRUE),3,1)', r2_2, 'n4')), ('Adjusted R squared, two terms', F('=1-(1-H15)*(COUNT(E4:E43)-1)/(COUNT(E4:E43)-3)', adj2, 'n4'))])
    BL = [float(v) for v in A.BL]
    kv(x, s, 19, 6, [('Logistic intercept', BL[0]), ('Coefficient per degree', BL[1]), ('Coefficient per metre a minute', BL[2]), ('Temperature for the example (C)', 650.0), ('Speed for the example', 55.0)])
    lg = BL[0] + BL[1] * (650.0 - 640) + BL[2] * (55.0 - 52); pr_ = 1 / (1 + math.exp(-lg))
    kv(x, s, 25, 6, [('Log-odds at the example (temperature minus 640, speed minus 52)', F('=H20+H21*(H23-640)+H22*(H24-52)', lg, 'n4')), ('Probability of a defective coil', F('=1/(1+EXP(-H26))', pr_, 'n4')), ('Odds ratio per 5 C', F('=EXP(5*H21)', math.exp(5 * BL[1]), 'n2'))])
    k = kit_of(x, 'Black methods')
    k.scatter(k.ws('Regression'), 'L3', 'Defects against temperature', 'Regression', '$B$4:$B$43', '$E$4:$E$43', xt='Temperature (C)', yt='Defects per 100 coils', size=(520, 320))

    # ---- 3 Surface
    s = x.sheet('Surface', 'Central composite design, quadratic fit and the stationary point', {'A:A': 8, 'B:H': 14, 'I:I': 3, 'J:J': 46, 'K:K': 14})
    CD = A.CD; YC = [float(v) for v in A.YC]
    rows = [[i + 1, float(CD[i][0]), float(CD[i][1]), F('=B%d*B%d' % (4 + i, 4 + i), CD[i][0] ** 2, 'n2'), F('=C%d*C%d' % (4 + i, 4 + i), CD[i][1] ** 2, 'n2'), F('=B%d*C%d' % (4 + i, 4 + i), CD[i][0] * CD[i][1], 'n2'), YC[i]] for i in range(13)]
    grid(x, s, 2, 0, ['Run', 'x1 temp (coded)', 'x2 time (coded)', 'x1 squared', 'x2 squared', 'x1 x2', 'Yield (%)'], rows); s.set_row(2, 48)
    Xq = np.column_stack([np.ones(13), [c[0] for c in CD], [c[1] for c in CD], [c[0] ** 2 for c in CD], [c[1] ** 2 for c in CD], [c[0] * c[1] for c in CD]]); bq = np.linalg.lstsq(Xq, np.array(YC), rcond=None)[0]
    LQ = lambda c: '=INDEX(LINEST($G$4:$G$16,$B$4:$F$16,TRUE,TRUE),1,%d)' % c
    b0, b1, b2_, b11, b22, b12 = [float(v) for v in bq]; det = b11 * b22 - (b12 / 2) ** 2; xs1 = -0.5 * (b22 * b1 - (b12 / 2) * b2_) / det; xs2 = -0.5 * (b11 * b2_ - (b12 / 2) * b1) / det; ys = b0 + 0.5 * (b1 * xs1 + b2_ * xs2)
    kv(x, s, 2, 9, [('Intercept', F(LQ(6), b0, 'n2')), ('b1', F(LQ(5), b1, 'n4')), ('b2', F(LQ(4), b2_, 'n4')), ('b11', F(LQ(3), b11, 'n4')), ('b22', F(LQ(2), b22, 'n4')), ('b12', F(LQ(1), b12, 'n4')),
                    ('Determinant of the quadratic part', F('=K6*K7-(K8/2)^2', det, 'n4')), ('Stationary point x1', F('=-0.5*(K7*K4-(K8/2)*K5)/K9', xs1, 'n4')), ('Stationary point x2', F('=-0.5*(K6*K5-(K8/2)*K4)/K9', xs2, 'n4')),
                    ('Predicted yield at that point (%)', F('=K3+0.5*(K4*K10+K5*K11)', ys, 'n2')), ('Centre temperature (C)', A.RT0), ('Temperature step per coded unit (C)', A.RT_STEP), ('Centre time (min)', A.RM0), ('Time step per coded unit (min)', A.RM_STEP),
                    ('Temperature at the stationary point (C)', F('=K13+K14*K10', A.RT0 + A.RT_STEP * xs1, 'n2')), ('Time at the stationary point (min)', F('=K15+K16*K11', A.RM0 + A.RM_STEP * xs2, 'n2'))])
    k.col_chart(k.ws('Surface'), 'M3', 'Yield by run', 'Surface', '$A$4:$A$16', '$G$4:$G$16', name='Yield', yt='Yield (%)', size=(520, 300), yfmt='0', ymin=0, labels=False)

    # ---- 4 Power
    s = x.sheet('Power', 'Sample size, intervals for individual values and equivalence', {'A:A': 50, 'B:B': 16, 'C:C': 3, 'D:D': 16, 'E:E': 16})
    z975, z80 = S.norm.isf(0.025), S.norm.isf(0.2)
    kv(x, s, 2, 0, [('Standard deviation', A.SIG4), ('Difference to detect', A.DEL4), ('Significance level, two-sided', 0.05), ('Power', 0.8), ('Effect size d', F('=B4/B3', A.D4, 'n2')),
                    ('Per group, normal approximation', F('=2*((NORM.S.INV(1-B5/2)+NORM.S.INV(B6))/B7)^2', float(A.N_NORM), 'n2')), ('Per group, rounded up (t adds about one)', F('=ROUNDUP(B8,0)', math.ceil(float(A.N_NORM)), 'b'))])
    kv(x, s, 11, 0, [('Defect rate now', A.P1_), ('Defect rate after', A.P2_), ('Average rate', F('=(B12+B13)/2', A.PBAR, 'n4')),
                     ('Parts per group', F('=(NORM.S.INV(1-B5/2)*SQRT(2*B14*(1-B14))+NORM.S.INV(B6)*SQRT(B12*(1-B12)+B13*(1-B13)))^2/(B12-B13)^2', float(A.NPROP), 'n2')), ('Parts per group, rounded up', F('=ROUNDUP(B15,0)', math.ceil(float(A.NPROP)), 'b'))])
    X4 = [float(v) for v in A.X4]
    grid(x, s, 18, 0, ['Shaft diameter (mm)'], [[v] for v in X4])
    m4 = float(np.mean(X4)); s4 = float(np.std(X4, ddof=1)); t19 = S.t.isf(0.025, 19); ci = (m4 - t19 * s4 / math.sqrt(20), m4 + t19 * s4 / math.sqrt(20)); pi_ = (m4 - t19 * s4 * math.sqrt(1 + 1 / 20), m4 + t19 * s4 * math.sqrt(1 + 1 / 20))
    kv(x, s, 18, 3, [('Shafts', F('=COUNT(A20:A39)', 20, 'b')), ('Mean', F('=AVERAGE(A20:A39)', m4, 'n4')), ('Standard deviation', F('=STDEV(A20:A39)', s4, 'n4')), ('t (97.5%)', F('=TINV(0.05,E19-1)', float(t19), 'n4')),
                     ('Interval for the mean, lower', F('=E20-E22*E21/SQRT(E19)', ci[0], 'n4')), ('Interval for the mean, upper', F('=E20+E22*E21/SQRT(E19)', ci[1], 'n4')),
                     ('Prediction interval, lower', F('=E20-E22*E21*SQRT(1+1/E19)', pi_[0], 'n4')), ('Prediction interval, upper', F('=E20+E22*E21*SQRT(1+1/E19)', pi_[1], 'n4')),
                     ('Tolerance factor k, 95% of shafts, 95% confidence', F('=NORM.S.INV(0.975)*SQRT((E19-1)*(1+1/E19)/CHIINV(0.95,E19-1))', float(A.KTOL), 'n4')), ('Tolerance interval, lower', F('=E20-E27*E21', float(A.TI4[0]), 'n4')), ('Tolerance interval, upper', F('=E20+E27*E21', float(A.TI4[1]), 'n4'))])
    s.set_column('D:D', 50)
    grid(x, s, 31, 3, ['Interval', 'Lower (mm)', 'Upper (mm)'], [['Mean (confidence)', F('=E23', ci[0], 'n4'), F('=E24', ci[1], 'n4')], ['One shaft (prediction)', F('=E25', pi_[0], 'n4'), F('=E26', pi_[1], 'n4')], ['95% of shafts (tolerance)', F('=E28', float(A.TI4[0]), 'n4'), F('=E29', float(A.TI4[1]), 'n4')]])
    s.set_column('F:F', 16)
    def tost_rows(n_, r0):
        se, df, p_, ptest, ci_ = A.tost(n_, 0.06, 0.25)
        return [('Parts per supplier', n_), ('Difference in means (mm)', 0.06), ('Standard deviation (mm)', 0.25), ('Equivalence margin (mm)', A.MAR),
                ('Standard error', F('=B%d*SQRT(2/B%d)' % (r0 + 2, r0), se, 'n4')), ('Degrees of freedom', F('=2*B%d-2' % r0, df, 'b')), ('p value, lower test', F('=TDIST((B%d+B%d)/B%d,B%d,1)' % (r0 + 1, r0 + 3, r0 + 4, r0 + 5), float(S.t.sf((0.06 + A.MAR) / se, df)), 'b')),
                ('p value, upper test', F('=TDIST((B%d-B%d)/B%d,B%d,1)' % (r0 + 3, r0 + 1, r0 + 4, r0 + 5), float(S.t.sf((A.MAR - 0.06) / se, df)), 'b')), ('Equivalence p (larger of the two)', F('=MAX(B%d,B%d)' % (r0 + 6, r0 + 7), p_, 'b'))]
    kv(x, s, 41, 0, tost_rows(30, 42)); kv(x, s, 52, 0, tost_rows(8, 53))
    k.multi_chart(k.ws('Power'), 'G3', 'Three intervals for the shaft diameter (mm)', 'Power', '$D$33:$D$35', [('Lower', '$E$33:$E$35', GREY), ('Upper', '$F$33:$F$35', GOLD)], yt='mm', size=(520, 300), yfmt='0.00')

    # ---- 5 After ANOVA
    s = x.sheet('After ANOVA', 'One-way table and the follow-up comparisons', {'A:A': 34, 'B:G': 12, 'H:H': 3, 'I:I': 42, 'J:J': 14})
    FL = [[float(v) for v in g] for g in A.FILL]
    rows = [[A.MACH[j]] + FL[j] + [F('=AVERAGE(B%d:G%d)' % (4 + j, 4 + j), float(np.mean(FL[j])), 'n2')] for j in range(4)]
    grid(x, s, 2, 0, ['Machine', 'Fill 1', 'Fill 2', 'Fill 3', 'Fill 4', 'Fill 5', 'Fill 6', 'Mean'], rows)
    s.set_column('H:H', 12)
    gm = float(np.mean(np.concatenate(FL))); ssb = 6 * sum((np.mean(g) - gm) ** 2 for g in FL); ssw = sum(float(np.sum((np.array(g) - np.mean(g)) ** 2)) for g in FL); msb = ssb / 3; mse = ssw / 20; fv = msb / mse; pv_ = float(S.f.sf(fv, 3, 20))
    hsd = float(S.studentized_range.isf(0.05, 4, 20)) * math.sqrt(mse / 6); bon = float(S.t.isf(0.05 / 12, 20)) * math.sqrt(2 * mse / 6)
    kv(x, s, 8, 0, [('Grand mean', F('=AVERAGE(B4:G7)', gm, 'n2')), ('Between-machine sum of squares', F('=6*(SUMPRODUCT((H4:H7-B9)^2))', ssb, 'n2')), ('Within-machine sum of squares', F('=DEVSQ(B4:G4)+DEVSQ(B5:G5)+DEVSQ(B6:G6)+DEVSQ(B7:G7)', ssw, 'n2')),
                    ('Mean square between (3 df)', F('=B10/3', msb, 'n2')), ('Mean square within (20 df)', F('=B11/20', mse, 'n2')), ('F', F('=B12/B13', fv, 'n2')), ('p value', F('=FDIST(B14,3,20)', pv_, 'b')),
                    ('Studentized range q for 4 means, 20 df (given)', float(A.QCRIT)), ('Tukey limit, HSD', F('=B16*SQRT(B13/6)', hsd, 'n2')), ('Bonferroni limit, six pairs', F('=TINV(0.05/6,20)*SQRT(2*B13/6)', float(S.t.isf(0.05 / 12, 20)) * math.sqrt(2 * mse / 6), 'n2'))])
    pr = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3)]
    rows = [['%s against %s' % (A.MACH[i].split(' (')[0], A.MACH[j].split(' (')[0]), F('=ABS(H%d-H%d)' % (4 + i, 4 + j), abs(np.mean(FL[i]) - np.mean(FL[j])), 'n2'), F('=IF(B%d>$B$17,"yes","no")' % (22 + k_), 'yes' if abs(np.mean(FL[i]) - np.mean(FL[j])) > hsd else 'no', 'b'),
             F('=IF(B%d>$B$18,"yes","no")' % (22 + k_), 'yes' if abs(np.mean(FL[i]) - np.mean(FL[j])) > bon else 'no', 'b')] for k_, (i, j) in enumerate(pr)]
    grid(x, s, 20, 0, ['Pair', 'Difference of means', 'Beyond Tukey', 'Beyond Bonferroni'], rows)
    k.col_chart(k.ws('After ANOVA'), 'J3', 'Mean fill by machine', 'After ANOVA', '$A$4:$A$7', '$H$4:$H$7', name='Mean', yt='Fill', size=(500, 300), yfmt='0.0', ymin=495)

    # ---- 6 Lean flow
    s = x.sheet('Lean flow', 'Takt, kanban, pitch, Little\'s law and a line balance', {'A:A': 44, 'B:C': 14, 'D:D': 14, 'E:F': 14, 'G:G': 3, 'H:H': 44, 'I:I': 14})
    cover = B.DEM * B.LT * (1 + B.ALW)
    kv(x, s, 2, 0, [('Available time (s a shift)', B.TAKT_A), ('Demand (units a shift)', B.TAKT_B), ('Takt time (s)', F('=B3/B4', B.TAKT_A / B.TAKT_B, 'n2')), ('Demand (units an hour)', B.DEM), ('Replenishment lead time (hours)', B.LT), ('Safety allowance', B.ALW),
                    ('Container quantity', B.CQ), ('Units to cover', F('=B6*B7*(1+B8)', cover, 'n2')), ('Kanban cards', F('=ROUNDUP(B10/B9,0)', B.KAN, 'b')), ('Maximum stock (units)', F('=B11*B9', B.KAN * B.CQ, 'b')), ('Pack-out quantity', 12), ('Pitch (s)', F('=B5*B13', B.TAKT_A / B.TAKT_B * 12, 'n2'))])
    kv(x, s, 16, 0, [('Throughput (units an hour)', B.TH_HR), ('Lead time (hours)', B.LT_HR), ("Work in process, Little's law", F('=B17*B18', B.TH_HR * B.LT_HR, 'n2')), ('Lead time at 60% of that work in process (hours)', F('=0.6*B19/B17', 0.6 * B.TH_HR * B.LT_HR / B.TH_HR, 'n2'))])
    names = [t for t, _, _ in B.TASKS]; tm = {t: d for t, d, _ in B.TASKS}; pre = {t: p for t, _, p in B.TASKS}
    succ = {t: [m for m in names if t in pre[m]] for t in names}
    def desc(t, seen=None):
        out = []
        for m in succ[t]:
            if m not in out: out.append(m)
            for d in desc(m):
                if d not in out: out.append(d)
        return out
    row_of = {t: 25 + i for i, t in enumerate(names)}; stn = {}
    for si, (ts, _) in enumerate(B.BAL):
        for t in ts: stn[t] = si + 1
    rows = []
    for t in names:
        ds = desc(t)
        rows.append([t, tm[t], ', '.join(pre[t]) or '-', F('=B%d' % row_of[t] + ''.join('+B%d' % row_of[d] for d in ds), B.RPW[t], 'b'), stn[t]])
    grid(x, s, 23, 0, ['Task', 'Time (s)', 'Comes after', 'Positional weight', 'Station'], rows); s.set_row(23, 34)
    nst = len(B.BAL)
    rows = [['Station %d' % (i + 1), F('=SUMIF($E$25:$E$%d,%d,$B$25:$B$%d)' % (24 + len(names), i + 1, 24 + len(names)), B.BAL[i][1], 'b')] for i in range(nst)]
    grid(x, s, 23, 7, ['Station', 'Load (s)'], rows)
    kv(x, s, 29, 7, [('Cycle time allowed (s)', B.TAKT_L), ('Total work (s)', F('=SUM(B25:B%d)' % (24 + len(names)), B.TOTAL_T, 'b')), ('Minimum stations', F('=ROUNDUP(I31/I30,0)', B.NMIN, 'b')), ('Stations used', F('=COUNT(I25:I%d)' % (24 + nst), nst, 'b')),
                     ('Longest station load (s)', F('=MAX(I25:I%d)' % (24 + nst), B.LONGEST, 'b')), ('Balance efficiency (%)', F('=I31/(I33*I30)*100', B.EFF, 'n2'))])
    k.col_chart(k.ws('Lean flow'), 'J3', 'Station load against the 60 s cycle (s)', 'Lean flow', '$H$25:$H$%d' % (24 + nst), '$I$25:$I$%d' % (24 + nst), name='Load', yt='Seconds', size=(480, 300), yfmt='0', ymin=0)

    # ---- 7 Constraint
    s = x.sheet('Constraint', 'FMEA before and after, a 5S audit, station capacity and the constraint', {'A:A': 34, 'B:I': 12, 'J:J': 3, 'K:K': 40})
    nf = len(B.FMR)
    rows = [[m, sv, oc, dt, F('=B%d*C%d*D%d' % (4 + i, 4 + i, 4 + i), r0_, 'b'), sv2, oc2, dt2, F('=F%d*G%d*H%d' % (4 + i, 4 + i, 4 + i), r1, 'b')] for i, (m, sv, oc, dt, r0_, sv2, oc2, dt2, r1) in enumerate(B.FMR)]
    grid(x, s, 2, 0, ['Failure mode', 'Severity', 'Occurrence', 'Detection', 'RPN before', 'Severity after', 'Occurrence after', 'Detection after', 'RPN after'], rows); s.set_row(2, 34)
    tb = sum(r[4] for r in B.FMR); ta = sum(r[8] for r in B.FMR); a0 = nf + 5
    kv(x, s, nf + 4, 0, [('Total RPN before', F('=SUM(E4:E%d)' % (3 + nf), tb, 'b')), ('Total RPN after', F('=SUM(I4:I%d)' % (3 + nf), ta, 'b')), ('Reduction (%)', F('=(B%d-B%d)/B%d*100' % (a0, a0 + 1, a0), (tb - ta) / tb * 100, 'n2'))])
    h0 = nf + 9
    steps5 = list(B.AUD.keys()); rows = [[st_] + list(B.AUD[st_]) + [F('=SUM(B%d:F%d)' % (h0 + 2 + i, h0 + 2 + i), B.AUD_S[st_], 'b')] for i, st_ in enumerate(steps5)]
    grid(x, s, h0, 0, ['5S step', 'Check 1', 'Check 2', 'Check 3', 'Check 4', 'Check 5', 'Score (of 20)'], rows)
    kv(x, s, h0 + 7, 0, [('Total score (of 100)', F('=SUM(G%d:G%d)' % (h0 + 2, h0 + 6), B.AUD_TOT, 'b'))])
    c0 = h0 + 11
    cap_rows = [[n_, t_, a_, F('=C%d/B%d' % (c0 + 2 + i, c0 + 2 + i), a_ / t_, 'n2')] for i, (n_, t_, a_) in enumerate(B.ST)]
    grid(x, s, c0, 0, ['Station', 'Minutes a unit', 'Minutes available a shift', 'Capacity (units a shift)'], cap_rows); s.set_row(c0, 34)
    cr1, cr2 = c0 + 2, c0 + 1 + len(B.ST); q0 = cr2 + 2
    kv(x, s, q0 - 1, 0, [('Demand (units a shift)', B.DEMAND_SHIFT), ('Gain at the constraint (%)', 29), ('Constraint capacity (units a shift)', F('=MIN(D%d:D%d)' % (cr1, cr2), B.CONS[1], 'n2')),
                         ('Constraint station', F('=INDEX(A%d:A%d,MATCH(MIN(D%d:D%d),D%d:D%d,0))' % (cr1, cr2, cr1, cr2, cr1, cr2), B.CONS[0], 'b')),
                         ('Load on the constraint (% of capacity)', F('=B%d/B%d*100' % (q0, q0 + 2), B.DEMAND_SHIFT / B.CONS[1] * 100, 'n2')), ('Capacity after the gain (units a shift)', F('=B%d*(1+B%d/100)' % (q0 + 2, q0 + 1), B.CONS[1] * 1.29, 'n2'))])
    k.col_chart(k.ws('Constraint'), 'K3', 'Capacity by station (units a shift)', 'Constraint', '$A$%d:$A$%d' % (cr1, cr2), '$D$%d:$D$%d' % (cr1, cr2), name='Capacity', yt='Units a shift', size=(520, 300), yfmt='0.0', ymin=0)

    # ---- 8 Reliability
    s = x.sheet('Reliability', 'MTBF with survivors, availability, systems and a Weibull fit', {'A:A': 44, 'B:B': 14, 'C:E': 3, 'F:F': 40, 'G:J': 16})
    kv(x, s, 2, 0, [('Failure time 1 (h)', B.FAIL_T[0]), ('Failure time 2 (h)', B.FAIL_T[1]), ('Failure time 3 (h)', B.FAIL_T[2]), ('Survivors', 5), ('Test length for survivors (h)', B.T_CENS),
                    ('Failures', F('=COUNT(B3:B5)', 3, 'b')), ('Total unit-hours', F('=SUM(B3:B5)+B6*B7', B.TOTAL_H, 'b')), ('MTBF (h)', F('=B9/B8', B.MTBF_R, 'n2')),
                    ('Chi-square, 10% upper tail, 2r + 2 df', F('=CHIINV(0.1,2*B8+2)', B.CHI_L, 'n2')), ('Lower 90% bound on MTBF (h)', F('=2*B9/B11', B.MTBF_LB, 'n2')), ('Mission time (h)', 100), ('Reliability at that time', F('=EXP(-B13/B10)', B.R100, 'n4')),
                    ('Reliability at that time, lower bound', F('=EXP(-B13/B12)', B.R100_LB, 'n4')), ('Mean time to repair (h)', B.MTTR_R), ('Hours in a year', 8760), ('Availability', F('=B10/(B10+B16)', B.AVAIL, 'n4')), ('Downtime a year (h)', F('=(1-B18)*B17', B.DOWN_H, 'n2'))])
    grid(x, s, 21, 0, ['Component', 'Reliability'], [['Component %d' % (i + 1), r_] for i, r_ in enumerate(B.RS)])
    kv(x, s, 27, 0, [('Reliability of each unit in a parallel pair', 0.90), ('Series system, all four components', F('=PRODUCT(B23:B26)', B.RSER, 'n4')), ('Two units in parallel', F('=1-(1-B28)*(1-B28)', B.RPAR2, 'n4'))])
    rows = []
    for i in range(B.NW_):
        r = 4 + i
        rows.append([i + 1, float(B.TW[i]), F('=(F%d-0.3)/(COUNT($G$4:$G$13)+0.4)' % r, float(B.MR[i]), 'n4'), F('=LN(G%d)' % r, float(B.XW[i]), 'n4'), F('=LN(-LN(1-H%d))' % r, float(B.YW[i]), 'n4')])
    grid(x, s, 2, 5, ['Rank', 'Failure time (h)', 'Median rank', 'ln(time)', 'ln(-ln(1-F))'], rows)
    kv(x, s, 15, 5, [('Slope: shape beta', F('=SLOPE(J4:J13,I4:I13)', B.BETA_R, 'n4')), ('Intercept', F('=INTERCEPT(J4:J13,I4:I13)', float(B.ICW), 'n4')), ('Characteristic life eta (h)', F('=EXP(-G17/G16)', B.ETA_FIT, 'n2')), ('R squared of the plot', F('=RSQ(J4:J13,I4:I13)', B.R2W, 'n4')),
                     ('Fraction failed for the life estimate', 0.10), ('Life at that fraction (h)', F('=G18*(-LN(1-G20))^(1/G16)', B.B10, 'n2')), ('Time for the reliability estimate (h)', 500), ('Reliability at that time', F('=EXP(-((G22/G18)^G16))', B.RW500, 'n4'))])
    k.scatter(k.ws('Reliability'), 'L3', 'Weibull plot of ten failures', 'Reliability', '$I$4:$I$13', '$J$4:$J$13', xt='ln(time)', yt='ln(-ln(1-F))', size=(520, 320), eq=False)

    # ---- 9 Design
    s = x.sheet('Design', 'Weighted concept selection and a tolerance stack', {'A:A': 30, 'B:F': 14, 'G:G': 3, 'H:H': 44, 'I:K': 14})
    CR = B.CRIT; opts = [o for o in B.PUGH if not o.startswith('Datum')]; nc = len(CR); last = 3 + nc
    grid(x, s, 2, 0, ['Criterion', 'Weight'] + opts, [[c_, w_] + [B.CONC[o][i] for o in opts] for i, (c_, w_) in enumerate(CR)]); s.set_row(2, 48)
    tot = {o: sum(w * B.CONC[o][i] for i, (_, w) in enumerate(CR)) for o in opts}
    assert all(tot[o] == B.PUGH[o][3] for o in opts), (tot, B.PUGH)
    cl = 'CDEF'
    s.write(last + 1, 0, 'Weighted score', x.H)
    for j, o in enumerate(opts): s.write_formula(last + 1, 2 + j, '=SUMPRODUCT($B$4:$B$%d,%s4:%s%d)' % (last, cl[j], cl[j], last), x.B, tot[o])
    stk = B.STK
    grid(x, s, 2, 7, ['Dimension', 'Nominal (mm)', 'Tolerance (+/- mm)', 'Square'], [[n_, nm_, t_, F('=J%d^2' % (4 + i), t_ ** 2, 'n4')] for i, (n_, nm_, t_) in enumerate(stk)])
    kv(x, s, 8, 7, [('Nominal gap (sum of the signed nominals, mm)', F('=SUM(I4:I7)', B.NOMG, 'n2')), ('Worst-case tolerance (+/- mm)', F('=SUM(J4:J7)', B.WC, 'n2')), ('Root-sum-square tolerance (+/- mm)', F('=SQRT(SUM(K4:K7))', B.RSS, 'n4')), ('Lower specification (mm)', B.SPEC_LO), ('Upper specification (mm)', B.SPEC_HI),
                     ('Worst-case low end (mm)', F('=I9-I10', B.NOMG - B.WC, 'n2')), ('Worst-case high end (mm)', F('=I9+I10', B.NOMG + B.WC, 'n2')), ('Standard deviation if the RSS tolerance is 3 sigma', F('=I11/3', B.SD_RSS, 'n4')), ('Cpk', F('=MIN(I13-I9,I9-I12)/(3*I16)', B.CPK_ST, 'n2')),
                     ('Parts outside the specification (ppm, normal model)', F('=(NORM.S.DIST(-(I9-I12)/I16,TRUE)+NORM.S.DIST(-(I13-I9)/I16,TRUE))*1000000', float(B.OUT_RSS), 'n2'))])
    k.col_chart(k.ws('Design'), 'M3', 'Weighted concept scores', 'Design', '$C$3:$F$3', '$C$%d:$F$%d' % (last + 2, last + 2), name='Score', yt='Weighted score', size=(520, 300), yfmt='0')

    # ---- 10 Business
    s = x.sheet('Business', 'Cost of poor quality, a balanced scorecard and earned value', {'A:A': 38, 'B:G': 16, 'H:H': 3, 'I:I': 44, 'J:J': 14})
    ncq = len(B.COQ)
    grid(x, s, 2, 0, ['Category', 'Cost ($ a year)', 'Share of total'], [[n_, v_, F('=B%d/SUM($B$4:$B$%d)' % (4 + i, 3 + ncq), v_ / B.COQT, 'p')] for i, (n_, v_) in enumerate(B.COQ)])
    kv(x, s, 3 + ncq, 0, [('Sales ($ a year)', B.SALES), ('Total cost of quality', F('=SUM(B4:B%d)' % (3 + ncq), B.COQT, 'm')), ('Cost of poor quality (all but prevention)', F('=SUM(B5:B%d)' % (3 + ncq), B.COPQ, 'm')), ('Total as % of sales', F('=B%d/B%d*100' % (5 + ncq, 4 + ncq), B.COQ_PCT, 'n2')),
                           ('Extra prevention spending ($)', B.EXTRA_PREV), ('Reduction in internal failure (%)', 25), ('Reduction in external failure (%)', 30),
                           ('New total ($ a year)', F('=B4+B%d+B5+B6*(1-B%d/100)+B7*(1-B%d/100)' % (8 + ncq, 9 + ncq, 10 + ncq), B.COQ_NEW, 'm')), ('Saving ($ a year)', F('=B%d-B%d' % (5 + ncq, 11 + ncq), B.SAVE, 'm')), ('Saving per dollar of extra prevention', F('=B%d/B%d' % (12 + ncq, 8 + ncq), B.ROI_P, 'n2'))])
    b0 = 3 + ncq + 12
    sc = B.BSC_ROWS
    rows = []
    for i, (pv_, m, kind, act, tgt, w, at) in enumerate(sc):
        r = b0 + 2 + i
        rows.append([pv_, m, kind, act, tgt, w, F('=MIN(1.2,IF(C%d="high",D%d/E%d,E%d/D%d))' % (r, r, r, r, r), at, 'p')])
    grid(x, s, b0, 0, ['Perspective', 'Measure', 'More is better (high) or less (low)', 'Actual', 'Target', 'Weight', 'Attainment'], rows); s.set_row(b0, 48); s.set_column('B:B', 46)
    sr1, sr2 = b0 + 2, b0 + 1 + len(sc)
    kv(x, s, sr2 + 1, 0, [('Sum of weights', F('=SUM(F%d:F%d)' % (sr1, sr2), B.WSUM, 'n2')), ('Weighted index (% of target)', F('=SUMPRODUCT(F%d:F%d,G%d:G%d)/B%d*100' % (sr1, sr2, sr1, sr2, sr2 + 2), B.BSC_IDX, 'n2'))])
    kv(x, s, 2, 8, [('Budget at completion ($)', B.BAC), ('Planned value at week 6 ($)', B.PV6), ('Earned value at week 6 ($)', B.EV6), ('Actual cost at week 6 ($)', B.AC6),
                    ('Cost variance ($)', F('=J5-J6', B.CV, 'm')), ('Schedule variance ($)', F('=J5-J4', B.SV, 'm')), ('Cost performance index', F('=J5/J6', B.CPI, 'n2')), ('Schedule performance index', F('=J5/J4', B.SPI, 'n2')),
                    ('Estimate at completion, cost performance continues ($)', F('=J3/J9', B.EAC, 'm')), ('Estimate to complete ($)', F('=J11-J6', B.ETC, 'm')), ('Variance at completion ($)', F('=J3-J11', B.VAC, 'm')), ('To-complete performance index', F('=(J3-J5)/(J3-J6)', B.TCPI, 'n2')),
                    ('Estimate at completion, one-off cause ($)', F('=J6+(J3-J5)', B.EAC2, 'm'))])
    e0 = 18
    rows = [[w_ + 1, B.PVv[w_], (B.EVv[w_] if w_ < 6 else ''), (B.AC_W[w_] if w_ < 6 else '')] for w_ in range(10)]
    grid(x, s, e0, 8, ['Week', 'Planned value ($)', 'Earned value ($)', 'Actual cost ($)'], rows)
    k.multi_chart(k.ws('Business'), 'L3', 'Planned value, earned value and actual cost ($)', 'Business', '$I$%d:$I$%d' % (e0 + 2, e0 + 11), [('Planned value', '$J$%d:$J$%d' % (e0 + 2, e0 + 11), GREY), ('Earned value', '$K$%d:$K$%d' % (e0 + 2, e0 + 11), INKC), ('Actual cost', '$L$%d:$L$%d' % (e0 + 2, e0 + 11), GOLD)], kind='line', xt='Week', yt='$', size=(560, 320), yfmt='#,##0')
    k.col_chart(k.ws('Business'), 'A%d' % (sr2 + 6), 'Cost of quality by category ($ a year)', 'Business', '$A$4:$A$%d' % (3 + ncq), '$B$4:$B$%d' % (3 + ncq), name='Cost', yt='$', size=(520, 280), yfmt='#,##0', ymin=0)

    # ---- 11 Box-Cox
    s = x.sheet('Box-Cox', 'Box-Cox transformation and capability of skewed curing times', {'A:A': 16, 'B:B': 12, 'C:C': 3, 'D:D': 40, 'E:E': 16, 'F:H': 18, 'I:I': 20})
    cur = [float(v) for v in C.CUR]; nn = len(cur)
    grid(x, s, 2, 0, ['Curing time (min)', 'ln(time)'], [[v, F('=LN(A%d)' % (4 + i), math.log(v), 'n4')] for i, v in enumerate(cur)])
    lo, hi = 4, 3 + nn
    ra, rb = 'A%d:A%d' % (lo, hi), 'B%d:B%d' % (lo, hi)
    mr, sr = float(np.mean(cur)), float(np.std(cur, ddof=1)); ml, sl = float(np.mean(np.log(cur))), float(np.std(np.log(cur), ddof=1))
    nrm = lambda z: float(1 - S.norm.cdf(z))
    kv(x, s, 2, 3, [('Number of readings', F('=COUNT(%s)' % ra, nn, 'int')), ('Sum of ln(time)', F('=SUM(%s)' % rb, float(np.sum(np.log(cur))), 'n4')), ('Upper limit (min)', C.USL_C),
                    ('Mean of the raw times', F('=AVERAGE(%s)' % ra, mr, 'n2')), ('Standard deviation, raw', F('=STDEV(%s)' % ra, sr, 'n2')), ('Mean of ln(time)', F('=AVERAGE(%s)' % rb, ml, 'n4')), ('Standard deviation of ln(time)', F('=STDEV(%s)' % rb, sl, 'n4')),
                    ('Ppk if the raw data are treated as normal', F('=(E5-E6)/(3*E7)', C.PPK_RAW, 'n2')), ('Ppk after the log transformation', F('=(LN(E5)-E8)/(3*E9)', C.PPK_L, 'n2')),
                    ('Parts above the limit, raw model (ppm)', F('=(1-NORM.S.DIST(3*E10,TRUE))*1000000', C.PPM_RAW, 'int')), ('Parts above the limit, log model (ppm)', F('=(1-NORM.S.DIST(3*E11,TRUE))*1000000', C.PPM_L, 'int')),
                    ('Best lambda on the grid', F('=INDEX(D20:D32,MATCH(MAX(F20:F32),F20:F32,0))', C.BEST, 'n2')), ('Highest log-likelihood', F('=MAX(F20:F32)', C.LLMAX, 'n2')), ('Cut-off below the maximum (95%)', F('=CHIINV(0.05,1)/2', float(S.chi2.isf(0.05, 1) / 2), 'n2'))])
    grid(x, s, 18, 3, ['Lambda', 'Variance of the transformed values', 'Log-likelihood', 'Log-likelihood minus its maximum', 'Inside the 95% interval'],
         [[g, F('=IF(D%d=0,VARP(%s),(SUMPRODUCT((%s^D%d)^2)-SUMPRODUCT(%s^D%d)^2/$E$3)/$E$3/D%d^2)' % (20 + i, rb, ra, 20 + i, ra, 20 + i, 20 + i), float(np.var(C.bc(C.CUR, g))), 'n4'),
           F('=-$E$3/2*LN(E%d)+(D%d-1)*$E$4' % (20 + i, 20 + i), C.LLG[i], 'n2'), F('=F%d-$E$15' % (20 + i), C.LLG[i] - C.LLMAX, 'n2'), F('=IF(G%d>=-$E$16,"yes","no")' % (20 + i), 'yes' if C.LLG[i] - C.LLMAX >= -float(S.chi2.isf(0.05, 1) / 2) else 'no', 'b')] for i, g in enumerate(C.GRID)])
    s.set_row(18, 48)
    k.col_chart(k.ws('Box-Cox'), 'K3', 'Log-likelihood minus its maximum, by lambda', 'Box-Cox', '$D$20:$D$28', '$G$20:$G$28', name='Difference', yt='Log-likelihood difference', size=(520, 300), yfmt='0.0', ymin=-12, labels=False)

    # ---- 12 Nested
    s = x.sheet('Nested', 'Nested analysis of variance: lines, batches within lines, samples within batches', {'A:A': 10, 'B:B': 12, 'C:E': 11, 'F:F': 13, 'G:G': 3, 'H:H': 52, 'I:I': 16})
    NE = C.NEST; rows = []
    for li in range(C.NA):
        for bi in range(C.NB):
            r = 4 + li * C.NB + bi
            rows.append([li + 1, bi + 1] + [float(v) for v in NE[li, bi]] + [F('=AVERAGE(C%d:E%d)' % (r, r), float(np.mean(NE[li, bi])), 'n2')])
    grid(x, s, 2, 0, ['Line', 'Batch', 'Sample 1', 'Sample 2', 'Sample 3', 'Batch mean'], rows); s.set_row(2, 34)
    grid(x, s, 29, 0, ['Line', 'Line mean'], [[li + 1, F('=AVERAGE(F%d:F%d)' % (4 + li * C.NB, 3 + (li + 1) * C.NB), float(C.LINEM[li]), 'n2')] for li in range(C.NA)])
    LM = 'B31:B%d' % (30 + C.NA)
    kv(x, s, 2, 7, [('Lines', C.NA), ('Batches within each line', C.NB), ('Samples within each batch', C.NN), ('Grand mean', F('=AVERAGE(C4:E15)', C.GRAND, 'n2')),
                    ('Sum of squares, line', F('=I4*I5*DEVSQ(%s)' % LM, C.SSA, 'n2')), ('Sum of squares, batch within line', F('=I5*(DEVSQ(F4:F7)+DEVSQ(F8:F11)+DEVSQ(F12:F15))', C.SSBA, 'n2')), ('Sum of squares, error', F('=DEVSQ(C4:E15)-I7-I8', C.SSE, 'n2')),
                    ('Degrees of freedom, line', F('=I3-1', C.DFA, 'int')), ('Degrees of freedom, batch within line', F('=I3*(I4-1)', C.DFB, 'int')), ('Degrees of freedom, error', F('=I3*I4*(I5-1)', C.DFE, 'int')),
                    ('Mean square, line', F('=I7/I10', C.MSA, 'n2')), ('Mean square, batch within line', F('=I8/I11', C.MSB, 'n2')), ('Mean square, error', F('=I9/I12', C.MSE, 'n2')),
                    ('F for lines (against batches)', F('=I13/I14', C.FA, 'n2')), ('p for lines', F('=FDIST(I16,I10,I11)', C.PA, 'n4')), ('F for batches (against error)', F('=I14/I15', C.FB, 'n2')), ('p for batches', F('=FDIST(I18,I11,I12)', C.PB, 'n4')),
                    ('F for lines against error (the wrong test)', F('=I13/I15', C.FA_WRONG, 'n2')), ('p for that wrong test', F('=FDIST(I20,I10,I12)', C.PA_WRONG, 'n4')),
                    ('Variance component, line', F('=MAX(0,(I13-I14)/(I4*I5))', C.VA, 'n3')), ('Variance component, batch within line', F('=MAX(0,(I14-I15)/I5)', C.VB, 'n3')), ('Variance component, sample within batch', F('=I15', C.VE, 'n3')),
                    ('Share of variance, line (%)', F('=I22/SUM(I22:I24)*100', C.SHARE[0], 'n1')), ('Share of variance, batch within line (%)', F('=I23/SUM(I22:I24)*100', C.SHARE[1], 'n1')), ('Share of variance, sample within batch (%)', F('=I24/SUM(I22:I24)*100', C.SHARE[2], 'n1'))])
    k.col_chart(k.ws('Nested'), 'K3', 'Share of the total variance (%)', 'Nested', '$H$25:$H$27', '$I$25:$I$27', name='Share', yt='Percent', size=(520, 300), yfmt='0', ymin=0)

    # ---- exercise: three small problems on new data
    def ex(xs_):
        L = Lay(xs_)
        a = L.put(0, 'Kanban sizing', ['Input', 'Value'], [['Demand (units an hour)', 60], ['Lead time (hours)', 2.0], ['Allowance', 0.2], ['Container quantity', 10]], fmts={1: '2'})
        b = L.put(8, 'Earned value at month 3', ['Input', 'Value'], [['Budget at completion ($)', 120000], ['Planned value ($)', 45000], ['Earned value ($)', 36000], ['Actual cost ($)', 48000]], fmts={1: 'int'})
        kan = math.ceil(60 * 2.0 * 1.2 / 10); cpi = 36000 / 48000; eac = 120000 / cpi
        q = xs_.questions(2, 15, 'Answers', [('Kanban cards', Ans(kan, 'Units to cover = demand x lead time x (1 + allowance); divide by the container and round up.', 'int', f=lambda r: '=ROUNDUP($B$5*$B$6*(1+$B$7)/$B$8,0)')),
                                             ('Cost performance index', Ans(cpi, 'Earned value over actual cost.', '2', f=lambda r: '=$J$7/$J$8')), ('Estimate at completion ($)', Ans(eac, 'Budget at completion divided by the CPI.', 'int', f=lambda r: '=$J$5/($J$7/$J$8)'))])
        xs_.box(9, 15, 'The CPI is 0.75 and the SPI is 0.80. What would you ask before choosing a forecast, and why? (3 to 4 sentences)', 2, 5)
        return dict(a=a, b=b, q=q)
    ex.widths = E.WID
    def ch(k_, ws, R, tag): k_.col_chart(ws, 'A4', 'Your answers', tag, R['a'].rng(0), R['a'].rng(1), name='Value', yt='Value', size=(480, 280), yfmt='0.0', ymin=0)
    _eac = 120000 / (36000 / 48000)
    finish(k, ex, ch, 'The kanban count is %d, the CPI is 0.75 and the estimate at completion is $%s.' % (math.ceil(60 * 2.0 * 1.2 / 10), format(round(_eac), ',')), 'Black methods', len(steps))
    cov('methods', 'nonparametric-tests-when-the-data-are-not-normal', 'multiple-and-logistic-regression', 'response-surface-methods-curvature-and-optimum-settings', 'power-sample-size-and-intervals-for-individual-values',
        'after-the-anova-multiple-comparisons-and-unequal-variances', 'pull-kanban-levelling-and-cells-sized-and-balanced', 'mistake-proofing-5s-and-managing-the-constraint-with-numbers', 'reliability-the-bathtub-curve-mtbf-availability-and-systems',
        'design-selection-tools-pugh-triz-and-tolerance-by-simulation', 'cost-of-poor-quality-the-balanced-scorecard-and-earned-value', 'non-normal-data-box-cox-transformations-and-capability', 'nested-designs-fixed-and-random-factors-and-the-doe-vocabulary')

if __name__ == '__main__':
    import sys; write(sys.argv[1] if len(sys.argv) > 1 else '/tmp/gap3')
