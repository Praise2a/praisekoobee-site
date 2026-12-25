"""Black Belt tools workbook: worked tabs for the data, analysis and improvement lessons added after the first Black release.
Inputs (yellow) are the lesson's own simulated numbers; every result is a live formula. Each tab has a native chart."""
import math
import numpy as np
import scipy.stats as S
import green_course, black_course
import yb13 as T, yb14 as C, yb15 as K
from mbx import *


def write(outdir):
    steps = ['Distributions: normal probability plots with the correlation, the hypergeometric, exponential, lognormal and Weibull calculations, and the critical values the lessons use.',
             'Metrology: calibration drift, forecast bias, how precisely a sample estimates Cpk, capability from a defect rate, and agreement between two appraisers.',
             'Correlation: an interval and a test for a correlation, a partial correlation, and a difference that is significant and tiny.',
             'Multivariate: the correlation matrix for five measurements and a risk register scored by likelihood times impact.',
             'Experiments: a completely randomized design, a randomized block design and a Latin square, each with its analysis of variance.',
             'Kaizen: the changeover steps before and after moving work outside the stoppage, and the yearly saving.',
             'Fault tree: gate probabilities for a top event, and a Pareto of observed waste with its yearly cost.',
             'Kano: counts for each feature turned into a category and the satisfaction coefficients.',
             'Check sheet: a location by defect-type check sheet with totals, a Pareto and the share of burrs at the edges.']
    x = new(outdir, 'black-tools-workbook.xlsx', 'Black Belt tools workbook (simulated data)', steps); H, B_, IN = x.H, x.B, x.IN

    # ---- Distributions
    s = x.sheet('Distributions', 'Probability plots and other distributions', {'A:A': 8, 'B:C': 18, 'D:D': 28, 'E:E': 18, 'F:G': 3, 'H:H': 46, 'I:I': 24, 'J:K': 16, 'L:L': 38})
    for j, hd in enumerate(['Rank', 'Thickness, sorted', 'Normal score z', 'Repair time (h), sorted', 'Normal score z']): s.write(2, j, hd, H)
    for i in range(25):
        r = 4 + i
        s.write_formula(r - 1, 0, '=ROW()-3', x.B, i + 1); s.write(r - 1, 1, float(T.VN[i]), IN); s.write_formula(r - 1, 2, '=NORM.S.INV((A%d-0.5)/COUNT($B$4:$B$28))' % r, x.N2, float(T.ZN[i]))
        s.write(r - 1, 3, float(T.VS[i]), IN); s.write_formula(r - 1, 4, '=NORM.S.INV((A%d-0.5)/COUNT($D$4:$D$28))' % r, x.N2, float(T.ZS_[i]))
    kv(x, s, 29, 0, [('r, thickness', F('=CORREL(B4:B28,C4:C28)', T.RN, 'n4')), ('r, repair times', F('=CORREL(D4:D28,E4:E28)', T.RS, 'n4'))]); s.set_column('A:A', 24)
    kv(x, s, 2, 7, [('Lot size N', T.N_), ('Defectives in the lot K', T.K_), ('Sample size m', T.M_), ('P(no defective in the sample), hypergeometric', F('=HYPGEOMDIST(0,I5,I4,I3)', T.HYP0, 'n4')),
                    ('Same, binomial approximation', F('=(1-I4/I3)^I5', T.BIN0, 'n4')), ('P(at least one defective)', F('=1-I6', T.HYP1P, 'n4'))])
    kv(x, s, 9, 7, [('MTBF (hours)', T.MTBF), ('Mission time (hours)', 100), ('Reliability R(t)', F('=EXP(-I11/I10)', T.REL100, 'n4')), ('Probability of failure', F('=1-I12', T.PF, 'n4'))])
    kv(x, s, 14, 7, [('Median repair time (hours)', 4.0), ('Log standard deviation', T.LN_S), ('Time (hours)', 6.0), ('P(repair within that time), lognormal', F('=LOGNORMDIST(I17,LN(I15),I16)', T.PLN6, 'n4'))])
    kv(x, s, 19, 7, [('t, 97.5% point, 9 df', F('=TINV(0.05,9)', T.TC, 'n4')), ('t, 97.5% point, 20 df', F('=TINV(0.05,20)', T.T20, 'n4')), ('z, 97.5% point', F('=NORM.S.INV(0.975)', T.ZC, 'n4')),
                     ('F, 97.5% point, 9 and 9 df', F('=FINV(0.025,9,9)', T.FC, 'n4')), ('F, 95% point, 4 and 12 df', F('=FINV(0.05,4,12)', T.F5, 'n4'))])
    grid(x, s, 32, 7, ['Shape beta', 'Characteristic life eta', 'Time', 'P(failure by t)', 'Meaning'], [[b, T.ETA, 500, F('=WEIBULL(J%d,H%d,I%d,TRUE)' % (34 + i, 34 + i, 34 + i), T.PW[b], 'n4'), T.WB[b]] for i, b in enumerate(T.WB)])

    # ---- Metrology
    s = x.sheet('Metrology', 'Calibration drift, forecast bias, Cpk precision, attribute capability and agreement', {'A:A': 40, 'B:D': 14, 'E:E': 36, 'F:I': 14})
    grid(x, s, 2, 0, ['Months since set', 'Error vs 25.000 mm block (mm)'], [[m, float(b_)] for m, b_ in zip(T.MON, T.BIASM)]); s.set_row(2, 48)
    kv(x, s, 10, 0, [('Slope (mm a month)', F('=SLOPE(B4:B9,A4:A9)', T.SLOPE, 'n4')), ('Tolerance (mm)', T.TOLB), ('Allowed drift: half the tolerance (mm)', F('=0.5*B12', T.LIMIT, 'n4')), ('Months until the limit', F('=B13/B11', T.MONTHS, 'n2'))])
    grid(x, s, 2, 4, ['Month', 'Actual', 'Forecast', 'Error', 'Absolute error (%)'], [[i + 1, a, f, F('=G%d-F%d' % (4 + i, 4 + i), f - a, 'b'), F('=ABS(H%d)/F%d*100' % (4 + i, 4 + i), abs(f - a) / a * 100, 'n2')] for i, (a, f) in enumerate(T.FCST)])
    kv(x, s, 10, 4, [('Bias (mean error)', F('=AVERAGE(H4:H9)', T.BIASF, 'n2')), ('Mean absolute percent error', F('=AVERAGE(I4:I9)', T.MAPE, 'n2'))])
    kv(x, s, 14, 0, [('Cpk estimated', T.CPKD), ('z for 95% confidence', F('=NORM.S.INV(0.975)', T.ZC, 'n4'))])
    grid(x, s, 17, 0, ['Parts measured', 'Lower', 'Upper', 'Width'], [[n, F('=$B$15-$B$16*SQRT(1/(9*A%d)+$B$15^2/(2*(A%d-1)))' % (19 + i, 19 + i), T.CIS[n][0], 'n2'), F('=$B$15+$B$16*SQRT(1/(9*A%d)+$B$15^2/(2*(A%d-1)))' % (19 + i, 19 + i), T.CIS[n][1], 'n2'), F('=C%d-B%d' % (19 + i, 19 + i), T.CIS[n][1] - T.CIS[n][0], 'n2')] for i, n in enumerate(T.CIS)])
    kv(x, s, 24, 0, [('Defects found', 25), ('Parts inspected', T.NB), ('Defect rate p', F('=B25/B26', T.PB, 'n4')), ('DPMO (one opportunity per part)', F('=B27*1000000', T.DPMO, 'n2')), ('Z of the defect rate', F('=NORM.S.INV(1-B27)', T.Z_BEN, 'n2')),
                     ('Process sigma (with the 1.5 shift)', F('=B29+1.5', T.SIGL, 'n2')), ('Equivalent Cpk', F('=B29/3', T.CPK_EQ, 'n2'))])
    grid(x, s, 17, 4, ['Two appraisers, 50 parts', 'Appraiser 2 passes', 'Appraiser 2 fails'], [['Appraiser 1 passes', 38, 5], ['Appraiser 1 fails', 3, 4]])
    kv(x, s, 21, 4, [('Parts judged', F('=SUM(F19:G20)', T.n_, 'b')), ('Observed agreement', F('=(F19+G20)/F22', T.AGR, 'n2')), ('Appraiser 1 pass rate', F('=(F19+G19)/F22', T.P1, 'n2')), ('Appraiser 2 pass rate', F('=(F19+F20)/F22', T.P2, 'n2')),
                     ('Agreement expected by chance', F('=F24*F25+(1-F24)*(1-F25)', T.PE, 'n4')), ('Kappa', F('=(F23-F26)/(1-F26)', T.KAP, 'n4'))])

    # ---- Correlation
    s = x.sheet('Correlation', 'A confidence interval for r, a partial correlation and a tiny significant difference', {'A:A': 10, 'B:C': 18, 'D:D': 3, 'E:E': 36, 'F:F': 14, 'G:G': 3, 'H:J': 14, 'K:L': 3, 'M:M': 40, 'N:N': 14})
    for j, hd in enumerate(['Reading', 'Temperature (C)', 'Defects per coil']): s.write(2, j, hd, H)
    for i in range(30):
        s.write_formula(3 + i, 0, '=ROW()-3', x.B, i + 1); s.write(3 + i, 1, float(C.TEMP[i]), IN); s.write(3 + i, 2, float(C.DEF[i]), IN)
    kv(x, s, 2, 4, [('Readings', F('=COUNT(B4:B33)', C.N9, 'b')), ('Correlation r', F('=CORREL(B4:B33,C4:C33)', C.R9, 'n4')), ('Fisher z', F('=FISHER(F4)', C.ZF, 'n4')), ('Standard error of z', F('=1/SQRT(F3-3)', C.SE9, 'n4')), ('Lower limit of r (95%)', F('=FISHERINV(F5-1.96*F6)', C.LO9, 'n4')),
                    ('Upper limit of r (95%)', F('=FISHERINV(F5+1.96*F6)', C.HI9, 'n4')), ('t statistic', F('=F4*SQRT((F3-2)/(1-F4^2))', C.T9, 'n2')), ('p value', F('=TDIST(ABS(F9),F3-2,2)', C.P9, 'b')), ('r squared', F('=F4^2', C.R9 ** 2, 'n4'))])
    for j, hd in enumerate(['x', 'y', 'Common cause z']): s.write(2, 7 + j, hd, H)
    for i in range(60): s.write(3 + i, 7, float(C.XA[i]), IN); s.write(3 + i, 8, float(C.YA[i]), IN); s.write(3 + i, 9, float(C.SPD[i]), IN)
    kv(x, s, 2, 12, [('r(x, y)', F('=CORREL(H4:H63,I4:I63)', C.RXY, 'n4')), ('r(x, z)', F('=CORREL(H4:H63,J4:J63)', C.RXZ, 'n4')), ('r(y, z)', F('=CORREL(I4:I63,J4:J63)', C.RYZ, 'n4')), ('Partial r(x, y given z)', F('=(N3-N4*N5)/SQRT((1-N4^2)*(1-N5^2))', C.PART, 'n4'))])
    kv(x, s, 8, 12, [('Difference in means', C.DIFF), ('Standard deviation (each group)', C.SDV), ('Sample per group', C.NA), ('t statistic', F('=N9/(N10*SQRT(2/N11))', float(C.TA), 'n2')), ('p value', F('=TDIST(ABS(N12),2*N11-2,2)', float(C.PA), 'b')), ('Standardized difference d', F('=N9/N10', C.CD, 'n2'))])

    # ---- Multivariate
    s = x.sheet('Multivariate', 'Correlation matrix of five measurements and a scored risk register', {'A:A': 8, 'B:F': 13, 'G:H': 3, 'I:I': 40, 'J:N': 14})
    for j, hd in enumerate(['Run'] + C.VARS): s.write(2, j, hd, H)
    for i in range(C.N10):
        s.write_formula(3 + i, 0, '=ROW()-3', x.B, i + 1)
        for j in range(5): s.write(3 + i, 1 + j, float(C.M10[i, j]), IN)
    s.write(2, 8, 'Correlation', H)
    for j, v in enumerate(C.VARS): s.write(2, 9 + j, v, H)
    last = 3 + C.N10
    for i, vi in enumerate(C.VARS):
        s.write(3 + i, 8, vi, H)
        for j in range(5):
            ci, cj = 'BCDEF'[i], 'BCDEF'[j]; s.write_formula(3 + i, 9 + j, '=CORREL(%s4:%s%d,%s4:%s%d)' % (ci, ci, last, cj, cj, last), x.N2, float(C.CORR[i, j]))
    s.merge_range('I10:N12', 'Principal components, discriminant analysis and MANOVA use matrix routines that Excel does not have as functions. Use Minitab or the Analysis ToolPak for them; the lesson gives the values.', x.wb.add_format({'text_wrap': True, 'valign': 'top', 'italic': True, 'font_color': '#5C574D'}))
    grid(x, s, 11, 8, ['Risk', 'Likelihood (1-5)', 'Impact (1-5)', 'Score'], [[n, l, i, F('=J%d*K%d' % (13 + k, 13 + k), l * i, 'b')] for k, (n, l, i) in enumerate(C.RISKS)])
    kv(x, s, 19, 8, [('Risks scoring 15 or more', F('=COUNTIF(L13:L18,">=15")', C.NHI, 'b'))])

    # ---- Experiments
    s = x.sheet('Experiments', 'Completely randomized, randomized block and Latin square designs', {'A:A': 40, 'B:G': 14, 'H:K': 8})
    for j, g in enumerate(C.GR): s.write(2, 1 + j, g, H)
    s.write('A3', 'Run (completely randomized)', H)
    for r_ in range(6):
        s.write(3 + r_, 0, 'Run %d' % (r_ + 1), B_)
        for j, g in enumerate(C.GR): s.write(3 + r_, 1 + j, float(C.CRD[g][r_]), IN)
    s.write('A10', 'Mean', H)
    for j, c in enumerate('BCDE'): s.write_formula('%s10' % c, '=AVERAGE(%s4:%s9)' % (c, c), x.N2, float(np.mean(C.CRD[C.GR[j]])))
    ssw = '=DEVSQ(B4:B9)+DEVSQ(C4:C9)+DEVSQ(D4:D9)+DEVSQ(E4:E9)'; tot_c = float(np.sum((np.concatenate(list(C.CRD.values())) - np.concatenate(list(C.CRD.values())).mean()) ** 2))
    grid(x, s, 12, 0, ['Source', 'SS', 'df', 'MS', 'F', 'p'], [['Between treatments', F('=DEVSQ(B4:E9)-B15', C.SSB, 'n2'), F('=COUNTA(B3:E3)-1', C.DFB, 'b'), F('=B14/C14', C.SSB / C.DFB, 'n2'), F('=D14/D15', C.FCRD, 'n2'), F('=FDIST(E14,C14,C15)', C.PCRD, 'n4')],
                                            ['Within (error)', F(ssw, C.SSW, 'n2'), F('=COUNT(B4:E9)-COUNTA(B3:E3)', C.DFW, 'b'), F('=B15/C15', C.MSE, 'n2')], ['Total', F('=DEVSQ(B4:E9)', tot_c, 'n2'), F('=COUNT(B4:E9)-1', C.DFB + C.DFW, 'b')]])
    kv(x, s, 16, 0, [('Least significant difference (5%)', F('=TINV(0.05,C15)*SQRT(2*D15/COUNT(B4:B9))', C.LSD, 'n2'))])
    for j, g in enumerate(C.GR): s.write(19, 1 + j, g, H)
    s.write('A20', 'Block (randomized block design)', H); s.write('F20', 'Block mean', H)
    for b_ in range(5):
        s.write(20 + b_, 0, 'Lot %d' % (b_ + 1), B_)
        for j in range(4): s.write(20 + b_, 1 + j, float(C.RBD[b_, j]), IN)
        s.write_formula(20 + b_, 5, '=AVERAGE(B%d:E%d)' % (21 + b_, 21 + b_), x.N2, float(C.RBD[b_].mean()))
    s.write('A26', 'Treatment mean', H)
    for j, c in enumerate('BCDE'): s.write_formula('%s26' % c, '=AVERAGE(%s21:%s25)' % (c, c), x.N2, float(C.RBD[:, j].mean()))
    sst_r = float(((C.RBD - C.RBD.mean()) ** 2).sum()); dft, dfbl, dfe = 3, 4, 12
    ssbl_ = float(4 * ((C.RBD.mean(1) - C.RBD.mean()) ** 2).sum()); sstr_ = float(5 * ((C.RBD.mean(0) - C.RBD.mean()) ** 2).sum()); sse_r = sst_r - ssbl_ - sstr_
    ftr = (sstr_ / dft) / (sse_r / dfe); ptr = float(S.f.sf(ftr, dft, dfe))
    grid(x, s, 27, 0, ['Source', 'SS', 'df', 'MS', 'F', 'p'], [['Treatments', F('=COUNT(B21:B25)*DEVSQ(B26:E26)', sstr_, 'n2'), F('=COUNT(B21:E21)-1', dft, 'b'), F('=B29/C29', sstr_ / dft, 'n2'), F('=D29/D31', ftr, 'n2'), F('=FDIST(E29,C29,C31)', ptr, 'b')],
                                            ['Blocks', F('=COUNT(B21:E21)*DEVSQ(F21:F25)', ssbl_, 'n2'), F('=COUNT(B21:B25)-1', dfbl, 'b'), F('=B30/C30', ssbl_ / dfbl, 'n2')],
                                            ['Error', F('=B32-B29-B30', sse_r, 'n2'), F('=C29*C30', dfe, 'b'), F('=B31/C31', sse_r / dfe, 'n2')], ['Total', F('=DEVSQ(B21:E25)', sst_r, 'n2'), F('=COUNT(B21:E25)-1', 19, 'b')]])
    kv(x, s, 33, 0, [('F for treatments if the blocks are ignored', F('=(D29)/((B30+B31)/(C30+C31))', C.FNB, 'n2')), ('p value if the blocks are ignored', F('=FDIST(B34,C29,C30+C31)', C.PNB, 'n4'))])
    s.write('A38', 'Latin square: value', H); s.write('G38', 'Treatment in each cell', H)
    for r_ in range(4):
        s.write(38 + r_, 0, 'Row %d' % (r_ + 1), B_)
        for c_ in range(4):
            s.write(38 + r_, 1 + c_, float(C.LSV[r_, c_]), IN); s.write(38 + r_, 6 + c_, C.GR[C.LS[r_][c_]], IN)
        s.write_formula(38 + r_, 5, '=AVERAGE(B%d:E%d)' % (39 + r_, 39 + r_), x.N2, float(C.LSV[r_].mean()))
    s.write('F38', 'Row mean', H); s.write('A43', 'Column mean', H)
    for j, c in enumerate('BCDE'): s.write_formula('%s43' % c, '=AVERAGE(%s39:%s42)' % (c, c), x.N2, float(C.LSV[:, j].mean()))
    s.write('A44', 'Treatment', H); s.write('A45', 'Treatment mean', H)
    for j, g in enumerate(C.GR):
        c = 'BCDE'[j]; s.write(43, 1 + j, g, H)
        s.write_formula('%s45' % c, '=SUMIF($G$39:$J$42,%s44,$B$39:$E$42)/COUNTIF($G$39:$J$42,%s44)' % (c, c), x.N2, float(np.mean([C.LSV[r_, c_] for r_ in range(4) for c_ in range(4) if C.LS[r_][c_] == j])))
    gml_ = float(C.LSV.mean()); sstl = float(((C.LSV - gml_) ** 2).sum()); ssr_ = float(4 * ((C.LSV.mean(1) - gml_) ** 2).sum()); ssc_ = float(4 * ((C.LSV.mean(0) - gml_) ** 2).sum())
    grid(x, s, 46, 0, ['Source', 'SS', 'df', 'MS', 'F', 'p'], [['Treatments', F('=COUNT(B39:E39)*DEVSQ(B45:E45)', C.SST_L, 'n2'), F('=COUNT(B39:E39)-1', 3, 'b'), F('=B48/C48', C.SST_L / 3, 'n2'), F('=D48/D51', C.FL, 'n2'), F('=FDIST(E48,C48,C51)', C.PL, 'n4')],
                                             ['Rows', F('=COUNT(B39:E39)*DEVSQ(F39:F42)', ssr_, 'n2'), F('=COUNT(B39:E39)-1', 3, 'b'), F('=B49/C49', ssr_ / 3, 'n2')], ['Columns', F('=COUNT(B39:B42)*DEVSQ(B43:E43)', ssc_, 'n2'), F('=COUNT(B39:B42)-1', 3, 'b'), F('=B50/C50', ssc_ / 3, 'n2')],
                                             ['Error', F('=B52-B48-B49-B50', C.SSEL, 'n2'), F('=C52-C48-C49-C50', 6, 'b'), F('=B51/C51', C.SSEL / 6, 'n2')], ['Total', F('=DEVSQ(B39:E42)', sstl, 'n2'), F('=COUNT(B39:E42)-1', 15, 'b')]])

    # ---- Kaizen
    s = x.sheet('Kaizen', 'Changeover before and after moving work outside the stoppage', {'A:A': 46, 'B:D': 18})
    ext = [n for n, _m, _t in C.SM_BEFORE][:3]
    rows = [[n, m, 'Yes' if n in ext else 'No', C.IMPR.get(n, m)] for n, m, _t in C.SM_BEFORE]
    grid(x, s, 2, 0, ['Step', 'Minutes today', 'Done while the line runs? (Yes or No)', 'Minutes after improving the stoppage steps'], rows); s.set_row(2, 48)
    kv(x, s, 12, 0, [('Stoppage today (minutes)', F('=SUM(B4:B11)', C.T_BEFORE, 'b')), ('After moving the outside work (minutes)', F('=SUMIF(C4:C11,"No",B4:B11)', C.T_MOVE, 'b')), ('After improving the stoppage steps (minutes)', F('=SUMIF(C4:C11,"No",D4:D11)', C.T_AFTER, 'b')),
                     ('Minutes saved per changeover', F('=B13-B15', C.SAVE_MIN, 'b')), ('Changeovers a year', C.CHG_YR), ('Cost of an hour of stoppage ($)', C.HR_COST), ('Saving a year ($)', F('=B16/60*B18*B17', C.SAVE_YR, 'm'))])

    # ---- Fault tree
    s = x.sheet('Fault tree', 'Gate probabilities and a Pareto of observed waste', {'A:A': 52, 'B:E': 16, 'E:E': 52})
    kv(x, s, 2, 0, [('Dull knife', C.PB1), ('Set-up error', C.PB2), ('Edge defect in the coil', C.PB3), ('Incoming inspection misses it', C.PMISS), ('Tension too high', C.PB4),
                    ('Cutting damage: dull knife OR set-up error', F('=1-(1-B3)*(1-B4)', C.PG1, 'n4')), ('Material defect not caught: defect AND missed', F('=B5*B6', C.PG2, 'n4')), ('Top event: coil rejected for edge crack', F('=1-(1-B8)*(1-B9)*(1-B7)', C.PTOP, 'n4')),
                    ('Share of the top event from cutting damage (%)', F('=B8/B10*100', C.SHARE_G1, 'n2'))])
    tw = float(sum(w[1] for w in C.WSTE)); run = 0.0; rows = []
    for i, (n, m, what) in enumerate(C.WSTE):
        run += m / tw; r = 15 + i
        rows.append([n, m, F('=B%d/SUM($B$15:$B$22)' % r, m / tw, 'p'), F('=SUM(C$15:C%d)' % r, run, 'p'), what])
    grid(x, s, 13, 0, ['Waste (minutes in one shift)', 'Minutes', 'Share', 'Running total', 'What was seen'], rows)
    kv(x, s, 23, 0, [('Total minutes of waste', F('=SUM(B15:B22)', C.TOTW, 'b')), ('Shift length (minutes)', C.SHIFTMIN), ('Share of the shift (%)', F('=B24/B25*100', C.TOTW / C.SHIFTMIN * 100, 'n2')), ('Cost of a minute ($)', C.RATEW), ('Days a year', C.DAYS), ('Cost a year for one operator ($)', F('=B24*B27*B28', C.YRC, 'm'))])

    # ---- Kano
    s = x.sheet('Kano', 'Kano categories and satisfaction coefficients', {'A:A': 46, 'B:G': 8, 'H:H': 16, 'I:J': 18})
    grid(x, s, 2, 0, ['Feature', 'M', 'O', 'A', 'I', 'R', 'Q', 'Category', 'Satisfaction (0 to 1)', 'Dissatisfaction (0 to -1)'],
         [[r[0]] + [r[1][c] for c in 'MOAIRQ'] + [F('=INDEX($B$3:$E$3,MATCH(MAX(B%d:E%d),B%d:E%d,0))' % ((4 + i,) * 4), r[2], 'b'), F('=(C%d+D%d)/SUM(B%d:E%d)' % ((4 + i,) * 4), r[3], 'n2'), F('=-(B%d+C%d)/SUM(B%d:E%d)' % ((4 + i,) * 4), r[4], 'n2')] for i, r in enumerate(K.KRES)])
    s.set_row(2, 34)
    s.write('A10', 'M must-be, O one-dimensional, A attractive, I indifferent, R reverse, Q questionable. Counts are customers out of 40.', x.wb.add_format({'italic': True, 'font_color': '#5C574D'}))

    # ---- Check sheet
    s = x.sheet('Check sheet', 'Location by defect type', {'A:A': 30, 'B:F': 14})
    grid(x, s, 2, 0, ['Location'] + K.TYP + ['Total'], [[K.LOC[i]] + [int(v) for v in K.CNT15[i]] + [F('=SUM(B%d:E%d)' % (4 + i, 4 + i), int(K.BYLOC[i]), 'b')] for i in range(5)])
    s.write('A9', 'Total', H)
    for j, c in enumerate('BCDE'): s.write_formula('%s9' % c, '=SUM(%s4:%s8)' % (c, c), x.B, int(K.BYTYP[j]))
    s.write_formula('F9', '=SUM(F4:F8)', x.B, K.TOT15)
    cum = 0.0; rows = []
    for k_, j in enumerate(K.ORD15):
        cum += K.BYTYP[j] / K.TOT15
        rows.append([K.TYP[j], F('=%s9' % 'BCDE'[j], int(K.BYTYP[j]), 'b'), F('=B%d/$F$9' % (13 + k_), K.BYTYP[j] / K.TOT15, 'p'), F('=SUM(C$13:C%d)' % (13 + k_), cum, 'p')])
    grid(x, s, 11, 0, ['Defect type, largest first', 'Count', 'Share', 'Running total'], rows)
    kv(x, s, 17, 0, [('Burrs on the left and right edges', F('=D4+D5', K.EDGE_BURR, 'b')), ('Burrs as a share of all defects (%)', F('=D9/F9*100', K.SHARE_B, 'n2')), ('Share of burrs on the two edges (%)', F('=B18/D9*100', K.EDGE_SHARE, 'n2'))])

    k = kit_of(x, 'Black tools')
    k.scatter(k.ws('Distributions'), 'N3', 'Normal probability plot, thickness', 'Distributions', '$B$4:$B$28', '$C$4:$C$28', xt='Thickness', yt='Normal score z', size=(520, 300), trend=True, eq=False)
    k.scatter(k.ws('Distributions'), 'N20', 'Normal probability plot, repair times', 'Distributions', '$D$4:$D$28', '$E$4:$E$28', xt='Hours', yt='Normal score z', size=(520, 300), trend=True, eq=False)
    k.scatter(k.ws('Metrology'), 'K3', 'Calibration drift of a micrometer', 'Metrology', '$A$4:$A$9', '$B$4:$B$9', xt='Months', yt='Error (mm)', size=(520, 300))
    k.multi_chart(k.ws('Metrology'), 'K20', 'Interval for Cpk by number of parts', 'Metrology', '$A$19:$A$22', [('Lower', '$B$19:$B$22', GREY), ('Upper', '$C$19:$C$22', GOLD)], xt='Parts measured', yt='Cpk', size=(520, 300), yfmt='0.00')
    k.scatter(k.ws('Correlation'), 'P3', 'Defects against temperature', 'Correlation', '$B$4:$B$33', '$C$4:$C$33', xt='Temperature (C)', yt='Defects per coil', size=(520, 300))
    k.scatter(k.ws('Multivariate'), 'P3', 'Hardness against tensile strength', 'Multivariate', '$D$4:$D$43', '$E$4:$E$43', xt='Hardness', yt='Tensile', size=(480, 300), eq=False)
    k.col_chart(k.ws('Multivariate'), 'P20', 'Risk score by risk', 'Multivariate', '$I$13:$I$18', '$L$13:$L$18', name='Score', yt='Likelihood times impact', size=(560, 300), yfmt='0', ymin=0)
    k.col_chart(k.ws('Experiments'), 'M3', 'Mean response by treatment, completely randomized', 'Experiments', '$B$3:$E$3', '$B$10:$E$10', name='Mean', yt='Mean response', size=(480, 300), yfmt='0.0', ymin=0)
    k.col_chart(k.ws('Experiments'), 'M20', 'Mean response by treatment, randomized block', 'Experiments', '$B$20:$E$20', '$B$26:$E$26', name='Mean', yt='Mean response', size=(480, 300), yfmt='0.0', ymin=0)
    k.col_chart(k.ws('Kaizen'), 'F3', 'Stoppage minutes: today, outside work moved, improved', 'Kaizen', '$A$13:$A$15', '$B$13:$B$15', name='Minutes', yt='Minutes', size=(560, 300), yfmt='0', ymin=0)
    k.pareto(k.ws('Fault tree'), 'G3', 'Observed waste in one shift (minutes)', 'Fault tree', '$A$15:$A$22', '$B$15:$B$22', '$D$15:$D$22', yt='Minutes', size=(620, 330))
    k.scatter(k.ws('Kano'), 'A13', 'Kano map: satisfaction against dissatisfaction', 'Kano', '$J$4:$J$8', '$I$4:$I$8', xt='Dissatisfaction coefficient (absent)', yt='Satisfaction coefficient (present)', size=(560, 320), trend=False, eq=False)
    k.pareto(k.ws('Check sheet'), 'H3', 'Defects by type', 'Check sheet', '$A$13:$A$16', '$B$13:$B$16', '$D$13:$D$16', yt='Count', size=(560, 320))
    def ex(xs_):
        L = Lay(xs_)
        st = [('Fetch tools', 8, 8), ('Pre-set the gap', 10, 10), ('Remove old part', 12, 9), ('Fit new part', 14, 10), ('Check and adjust', 16, 11)]
        a = L.put(0, 'Changeover steps (minutes)', ['Step', 'Today', 'After', 'Saved'], [[n, b_, a_, Ans(b_ - a_, 'Today minus after.', 'int', f=lambda r: '=B%d-C%d' % (r, r))] for n, b_, a_ in st], fmts={1: 'int', 2: 'int'})
        xy = [(1, 2.1), (2, 2.9), (3, 3.2), (4, 4.4), (5, 4.6), (6, 5.9)]
        b = L.put(8, 'Six readings', ['x', 'y'], [[p_, q_] for p_, q_ in xy], fmts={0: 'int', 1: '2'})
        rr = float(np.corrcoef([p_ for p_, _ in xy], [q_ for _, q_ in xy])[0, 1])
        q = xs_.questions(2, 15, 'Answers', [('Total minutes saved', Ans(sum(b_ - a_ for _n, b_, a_ in st), 'Add the five savings.', 'int', f=lambda r: '=SUM($D$5:$D$9)')), ('Correlation r of x and y', Ans(rr, 'CORREL of the two columns.', '4', f=lambda r: '=CORREL($I$5:$I$10,$J$5:$J$10)'))])
        xs_.box(9, 15, 'Which step would you attack first, and what would you check before moving work outside the stoppage? (3 to 4 sentences)', 2, 5)
        return dict(a=a, q=q)
    ex.widths = E.WID
    def ch(k_, ws, R, tag): k_.col_chart(ws, 'A4', 'Minutes saved by step (your answers)', tag, R['a'].rng(0), R['a'].rng(3), name='Saved', yt='Minutes', size=(520, 290), yfmt='0', ymin=0)
    _xy = np.array([(1, 2.1), (2, 2.9), (3, 3.2), (4, 4.4), (5, 4.6), (6, 5.9)]); _r = float(np.corrcoef(_xy[:, 0], _xy[:, 1])[0, 1])
    finish(k, ex, ch, 'The five steps save 12 minutes in total, and r is %.2f for the six readings.' % _r, 'Black tools', len(steps))
    cov('tools', 'data-types-scales-probability-plots-and-more-distributions', 'metrology-measurement-systems-capability-design-and-attribute-capability', 'correlation-intervals-estimators-and-practical-significance',
        'multivariate-tools-and-types-of-risk', 'planning-experiments-and-one-factor-designs', 'kaizen-blitz-and-smed', 'fault-trees-a3-five-whys-and-waste-analysis', 'kano-model-worked-through', 'check-sheets-and-the-data-collection-plan')

if __name__ == '__main__':
    import sys; write(sys.argv[1] if len(sys.argv) > 1 else '/tmp/gap2')
