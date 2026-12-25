"""Master Black Belt analytics workbook, tabs for the ymb10 lessons: attribute and destructive measurement, non-normal capability, drift control, time series, logistic regression.
Typed: data and stated inputs (and fitted coefficients, marked as Solver outputs). Every other number is a live formula with its value stored."""
from mbx import *
import ymb10 as A

def wf(s, r, c, f, v, fmt): s.write_formula(r, c, f, fmt, float(v) if not isinstance(v, str) else v)

def attr(x):
    H = x.H; s = x.sheet('Attribute MSA', 'Thirty parts, three appraisers, two trials each (1 = defective)', {'A:A': 40, 'B:K': 12})
    s.set_row(2, 34)
    for j, t in enumerate(['Part', 'Standard', 'Ana trial 1', 'Ana trial 2', 'Ben trial 1', 'Ben trial 2', 'Cho trial 1', 'Cho trial 2']): s.write(2, j, t, H)
    for i in range(A.NP):
        s.write(3 + i, 0, i + 1, x.B); s.write(3 + i, 1, int(A.TRUTH[i]), x.IN)
        for j, nm in enumerate(['Ana', 'Ben', 'Cho']):
            for t in (0, 1): s.write(3 + i, 2 + 2 * j + t, int(A.APP[nm][t][i]), x.IN)
    s.set_row(35, 34)
    for j, t in enumerate(['Appraiser', 'Agrees with self (%)', 'Right on both trials (%)', 'Kappa against the standard']): s.write(35, j, t, H)
    for j, (nm, c1, c2) in enumerate([('Ana', 'C', 'D'), ('Ben', 'E', 'F'), ('Cho', 'G', 'H')]):
        r = 36 + j; R1 = '%s4:%s33' % (c1, c1); R2 = '%s4:%s33' % (c2, c2); B_ = '$B$4:$B$33'
        s.write(r, 0, nm, x.B)
        wf(s, r, 1, '=100*SUMPRODUCT(--(%s=%s))/30' % (R1, R2), A.PCT_W[nm], x.N2)
        wf(s, r, 2, '=100*SUMPRODUCT((%s=%s)*(%s=%s))/30' % (R1, B_, R2, B_), A.PCT_S[nm], x.N2)
        pe = '(AVERAGE(%s)*AVERAGE(%s)+(1-AVERAGE(%s))*(1-AVERAGE(%s)))' % (R1, B_, R1, B_)
        wf(s, r, 3, '=(SUMPRODUCT(--(%s=%s))/30-%s)/(1-%s)' % (R1, B_, pe, pe), A.KAP[nm], x.N2)
    s.write(40, 0, 'All appraisers and trials correct (%)', H); wf(s, 40, 1, '=100*SUMPRODUCT((C4:C33=B4:B33)*(D4:D33=B4:B33)*(E4:E33=B4:B33)*(F4:F33=B4:B33)*(G4:G33=B4:B33)*(H4:H33=B4:B33))/30', A.ALL_AGREE, x.N2)
    # ordinal agreement: Kendall's W
    s.write(43, 0, 'Ratings 1 to 5 of ten parts by three raters', H)
    s.set_row(44, 20)
    s.write(44, 0, 'Rater', H)
    for j in range(10): s.write(44, 1 + j, 'Part %d' % (j + 1), H)
    for i in range(3):
        s.write(45 + i, 0, 'Rater %d' % (i + 1), x.B)
        for j in range(10): s.write(45 + i, 1 + j, int(A.RATE[i][j]), x.IN)
    s.write(49, 0, 'Ranks within each rater (ties share the average)', H)
    from scipy.stats import rankdata
    rk = np.array([rankdata(r) for r in A.RATE]); cnt = [[int((A.RATE[i] == A.RATE[i][j]).sum()) for j in range(10)] for i in range(3)]
    for i in range(3):
        s.write(50 + i, 0, 'Rank, rater %d' % (i + 1), x.B)
        for j in range(10): wf(s, 50 + i, 1 + j, '=_xlfn.RANK.AVG(%s%d,$B%d:$K%d,1)' % (CN(1 + j), 46 + i, 46 + i, 46 + i), rk[i][j], x.N2)
    s.write(54, 0, 'Tied ratings in the same group', H)
    for i in range(3):
        s.write(55 + i, 0, 'Group size, rater %d' % (i + 1), x.B)
        for j in range(10): wf(s, 55 + i, 1 + j, '=COUNTIF($B%d:$K%d,%s%d)' % (46 + i, 46 + i, CN(1 + j), 46 + i), cnt[i][j], x.B)
    s.write(58, 0, 'Rank sum of each part', H)
    for j in range(10): wf(s, 58, 1 + j, '=SUM(%s51:%s53)' % (CN(1 + j), CN(1 + j)), rk[:, j].sum(), x.N2)
    S = float(((rk.sum(0) - rk.sum(0).mean()) ** 2).sum()); T = float(sum(c * c - 1 for r in cnt for c in r))
    s.write(59, 0, 'Sum of squared deviations of the rank sums', H); wf(s, 59, 1, '=DEVSQ(B59:K59)', S, x.N2)
    s.write(60, 0, 'Tie correction', H); wf(s, 60, 1, '=SUMPRODUCT(B56:K58^2-1)', T, x.N2)
    s.write(61, 0, 'Kendall\u2019s W', H); wf(s, 61, 1, '=12*B60/(3^2*(10^3-10)-3*B61)', A.KW, x.N2)
    # destructive and propagation
    s = x.sheet('Destructive and error', 'Twelve batches, two pieces each, tested to destruction', {'A:A': 46, 'B:E': 16})
    rows = [[i + 1, float(A.DEST[i][0]), float(A.DEST[i][1]), F('=AVERAGE(B%d:C%d)' % (4 + i, 4 + i), A.BM[i], 'n4'), F('=(B%d-D%d)^2+(C%d-D%d)^2' % ((4 + i,) * 4), float((A.DEST[i] - A.BM[i]) @ (A.DEST[i] - A.BM[i])), 'n4')] for i in range(A.NB)]
    grid(x, s, 2, 0, ['Batch', 'Piece 1', 'Piece 2', 'Batch mean', 'Within-pair squares'], rows)
    kv(x, s, 16, 0, [('Grand mean', F('=AVERAGE(B4:C15)', A.GM, 'n4')), ('Mean square between batches', F('=2*DEVSQ(D4:D15)/11', A.MSB, 'n4')), ('Mean square within batches', F('=SUM(E4:E15)/12', A.MSW, 'n4')), ('Variance between batches', F('=MAX((B18-B19)/2,0)', A.V_B, 'n4')), ('Variance within batches', F('=B19', A.V_W, 'n4')), ('Share of the variance within batches (%)', F('=100*B21/(B20+B21)', A.PCT_WITH, 'n2'))])
    kv(x, s, 23, 0, [('Mass (g)', A.MASS), ('Standard deviation of mass (g)', A.SDM), ('Volume (mL)', A.VOL), ('Standard deviation of volume (mL)', A.SDV), ('Density (g per mL)', F('=B24/B26', A.RHO, 'n4')), ('Standard deviation of density', F('=B28*SQRT((B25/B24)^2+(B27/B26)^2)', A.SDR, 'n4'))])
    def ch(k):
        k.col_chart(k.ws('Attribute MSA'), 'M3', 'Agreement with the standard on both trials (%)', 'Attribute MSA', '$A$37:$A$39', '$C$37:$C$39', name='Right on both trials', yt='%', size=(480, 280), yfmt='0', ymin=0, ymax=100)
        k.col_chart(k.ws('Destructive and error'), 'G3', 'Batch means', 'Destructive and error', '$A$4:$A$15', '$D$4:$D$15', name='Mean', yt='Value', size=(520, 280), yfmt='0.0')
    cov('analytics', 'attribute-and-destructive-measurement-systems')
    return ch

def cap(x):
    H = x.H; s = x.sheet('Non-normal capability', 'Tear strength: not bell shaped, with a lower specification', {'A:A': 14, 'B:B': 4, 'C:C': 44, 'D:G': 16})
    s.write(2, 0, 'Strength', H)
    for i, v in enumerate(A.WDATA): s.write(3 + i, 0, float(v), x.IN)
    items = [('Lower specification', A.LSL), ('Weibull shape (Solver fit)', A._c), ('Weibull scale (Solver fit)', A._sc), ('Mean', F('=AVERAGE(A4:A253)', A.WDATA.mean(), 'n2')), ('Standard deviation', F('=STDEV(A4:A253)', A.WDATA.std(ddof=1), 'n2')),
             ('Ppk, assuming a normal shape', F('=(D6-D3)/(3*D7)', A.PPK_N, 'n2')), ('Median from the Weibull fit', F('=D5*LN(2)^(1/D4)', A.X50, 'n2')), ('0.135th percentile from the fit', F('=D5*(-LN(1-0.00135))^(1/D4)', A.XL, 'n2')), ('Ppk from the Weibull percentiles', F('=(D9-D3)/(D9-D10)', A.PPK_W, 'n2')),
             ('Below the specification, observed (%)', F('=100*COUNTIF(A4:A253,"<"&D3)/250', A.BELOW_E, 'n2')), ('Below the specification, Weibull (%)', F('=100*(1-EXP(-((D3/D5)^D4)))', A.BELOW_W, 'n2')), ('Below the specification, normal (%)', F('=100*NORMDIST(D3,D6,D7,TRUE)', A.BELOW_N, 'n2'))]
    kv(x, s, 2, 2, items)
    rows = [[n, t, sg, round(t + 1.5 * sg, 2), F('=(D%d-B%d)/C%d' % (19 + i, 19 + i, 19 + i), 1.5 if abs(round(t + 1.5 * sg, 2) - t) / sg - 1.5 < 0.05 else (round(t + 1.5 * sg, 2) - t) / sg, 'n2')] for i, (n, t, sg) in enumerate(A.Z_T)]
    s.set_column('E:E', 16); s.write(16, 2, 'Short-run: the same reading seen in standard units', H)
    for j, t in enumerate(['Product', 'Target', 'Spread', 'A reading', 'Standard units']): s.write(17, 2 + j, t, H)
    for i, (n, t, sg) in enumerate(A.Z_T):
        rd = round(t + 1.5 * sg, 2); s.write(18 + i, 2, n, x.B); s.write(18 + i, 3, t, x.IN); s.write(18 + i, 4, sg, x.IN); s.write(18 + i, 5, rd, x.IN); wf(s, 18 + i, 6, '=(F%d-D%d)/E%d' % (19 + i, 19 + i, 19 + i), (rd - t) / sg, x.N2)
    # APC
    s2 = x.sheet('Drift control', 'Drift and noise with and without a feedback adjustment', {'A:A': 10, 'B:F': 16, 'G:G': 3, 'H:H': 44, 'I:I': 16})
    s2.set_row(2, 34)
    for j, t in enumerate(['Sample', 'Drift', 'Noise', 'Uncontrolled', 'Adjustment so far', 'Controlled']): s2.write(2, j, t, H)
    adj = 0.0
    for i in range(A.N_APC):
        r = 3 + i; con = float(A.DRIFT[i] + A.NOISE[i] - adj)
        s2.write(r, 0, i + 1, x.B); s2.write(r, 1, float(A.DRIFT[i]), x.IN); s2.write(r, 2, float(A.NOISE[i]), x.IN)
        wf(s2, r, 3, '=B%d+C%d' % (r + 1, r + 1), A.UNC[i], x.N4)
        if i == 0: s2.write(r, 4, 0, x.B)
        else: wf(s2, r, 4, '=E%d+$I$3*F%d' % (r, r), adj, x.N4)
        wf(s2, r, 5, '=D%d-E%d' % (r + 1, r + 1), con, x.N4); adj += 0.6 * con
    kv(x, s2, 2, 7, [('Share of each error corrected (gain)', 0.6), ('Standard deviation, uncontrolled', F('=STDEV(D4:D403)', A.SD_U, 'n2')), ('Standard deviation, controlled', F('=STDEV(F4:F403)', A.SD_C, 'n2')), ('Reduction (%)', F('=100*(1-I5/I4)', 100 * (1 - A.SD_C / A.SD_U), 'n2'))])
    def ch(k):
        k.col_chart(k.ws('Non-normal capability'), 'I3', 'Share below the specification (%)', 'Non-normal capability', '$C$12:$C$14', '$D$12:$D$14', name='Share', yt='%', size=(480, 280), yfmt='0.0', ymin=0) if False else None
        k.line_chart(k.ws('Drift control'), 'K3', 'Uncontrolled and controlled output', 'Drift control', '$A$4:$A$403', [('Uncontrolled', '$D$4:$D$403', GREY, False, False), ('Controlled', '$F$4:$F$403', GOLD, False, False)], yt='Deviation', size=(620, 320), yfmt='0.0')
    cov('analytics', 'non-normal-capability-short-run-charts-and-apc')
    return ch

def ts(x):
    H = x.H; s = x.sheet('Time series', 'A furnace temperature every shift: correlation, a fitted AR(1) and a hold-out test', {'A:A': 10, 'B:G': 14, 'H:H': 3, 'I:I': 46, 'J:J': 16})
    s.set_row(2, 48)
    for j, t in enumerate(['Period', 'Reading', 'Training residual', 'AR(1) forecast', 'AR(1) error', 'Naive error', 'Mean error']): s.write(2, j, t, H)
    y = A.Y_TS; m = float(A.TRN.mean()); ph = A.PH_HAT
    for i in range(120):
        r = 3 + i; s.write(r, 0, i + 1, x.B); s.write(r, 1, float(y[i]), x.IN)
        if 1 <= i <= 99: wf(s, r, 2, '=B%d-($J$3+$J$4*(B%d-$J$3))' % (r + 1, r), float(A.RES[i - 1]), x.N4)
        if i >= 100:
            fc = float(A.FC[i - 100]); wf(s, r, 3, '=$J$3+$J$4*(B%d-$J$3)' % r, fc, x.N4)
            wf(s, r, 4, '=ABS(B%d-D%d)' % (r + 1, r + 1), abs(y[i] - fc), x.N4); wf(s, r, 5, '=ABS(B%d-B%d)' % (r + 1, r), abs(y[i] - y[i - 1]), x.N4); wf(s, r, 6, '=ABS(B%d-$J$3)' % (r + 1), abs(y[i] - m), x.N4)
    mean_all = '(AVERAGE($B$4:$B$123))'
    items = [('Training mean (first 100 periods)', F('=AVERAGE(B4:B103)', m, 'n4')), ('Fitted phi', F('=SUMPRODUCT((B4:B102-J3)*(B5:B103-J3))/SUMPRODUCT((B4:B102-J3)^2)', ph, 'n4'))]
    for k_ in (1, 2, 3, 4): items.append(('Autocorrelation at lag %d (all 120)' % k_, F('=SUMPRODUCT((B4:B%d-%s)*(B%d:B123-%s))/DEVSQ(B4:B123)' % (123 - k_, mean_all, 4 + k_, mean_all), A.AC[k_ - 1], 'n4')))
    items += [('Mean absolute error, AR(1)', F('=AVERAGE(E104:E123)', A.MAE_AR, 'n4')), ('Mean absolute error, naive', F('=AVERAGE(F104:F123)', A.MAE_NAIVE, 'n4')), ('Mean absolute error, mean', F('=AVERAGE(G104:G123)', A.MAE_MEAN, 'n4')),
              ('Best forecast', F('=IF(J9=MIN(J9:J11),"AR(1)",IF(J10=MIN(J9:J11),"naive","mean"))', A.BEST_F, 'b')), ('Durbin-Watson of the residuals', F('=SUMXMY2(C6:C103,C5:C102)/SUMSQ(C5:C103)', A.DW_, 'n4')), ('Durbin-Watson of the raw series', F('=SUMXMY2(B5:B103,B4:B102)/DEVSQ(B4:B103)', A.DW_RAW, 'n4'))]
    kv(x, s, 2, 8, items)
    s = x.sheet('Smoothing', 'Exponential smoothing of a drifting level', {'A:A': 10, 'B:E': 14, 'F:F': 3, 'G:G': 44, 'H:H': 16})
    s.set_row(2, 34)
    for j, t in enumerate(['Period', 'Reading', 'Smoothed level', 'Forecast error', 'Change']): s.write(2, j, t, H)
    rw = A.RW; l = float(rw[0]); lv = [l]; errs = []
    for v in rw[1:]: errs.append(float(v - lv[-1])); lv.append(float(A.ALPHA * v + (1 - A.ALPHA) * lv[-1]))
    for i in range(80):
        r = 3 + i; s.write(r, 0, i + 1, x.B); s.write(r, 1, float(rw[i]), x.IN)
        if i == 0: wf(s, r, 2, '=B4', rw[0], x.N4)
        else: wf(s, r, 2, '=$H$3*B%d+(1-$H$3)*C%d' % (r + 1, r), lv[i], x.N4); wf(s, r, 3, '=B%d-C%d' % (r + 1, r), errs[i - 1], x.N4); wf(s, r, 4, '=B%d-B%d' % (r + 1, r), float(rw[i] - rw[i - 1]), x.N4)
    sse = float(sum(e * e for e in errs))
    kv(x, s, 2, 6, [('Smoothing constant (Solver, minimum error)', A.ALPHA), ('Sum of squared forecast errors', F('=SUMSQ(D5:D83)', sse, 'n2')), ('Standard deviation of the readings', F('=STDEV(B4:B83)', A.RWSD, 'n4')), ('Standard deviation of the changes', F('=STDEV(E5:E83)', A.DIFFSD, 'n4'))])
    def ch(k):
        k.line_chart(k.ws('Time series'), 'L3', 'Furnace temperature and the AR(1) forecast', 'Time series', '$A$4:$A$123', [('Reading', '$B$4:$B$123', GREY, False, False), ('AR(1) forecast', '$D$4:$D$123', GOLD, False, False)], yt='Temperature', size=(640, 320), yfmt='0.0')
        k.line_chart(k.ws('Smoothing'), 'J3', 'Readings and the smoothed level', 'Smoothing', '$A$4:$A$83', [('Reading', '$B$4:$B$83', GREY, False, False), ('Smoothed level', '$C$4:$C$83', GOLD, False, False)], yt='Level', size=(620, 320), yfmt='0.0')
    cov('analytics', 'autocorrelation-time-series-and-arima-forecasting')
    return ch

def logit(x):
    H = x.H; s = x.sheet('Logistic', 'Will the customer complain? 300 deliveries', {'A:C': 12, 'D:D': 3, 'E:H': 16, 'I:I': 3, 'J:J': 44, 'K:K': 14, 'L:L': 3, 'M:O': 13})
    s.set_row(2, 34)
    for j, t in enumerate(['Delay (days)', 'Premium account', 'Complained']): s.write(2, j, t, H)
    for j, t in enumerate(['Linear predictor', 'Probability', 'Log-likelihood', 'Weight']): s.write(2, 4 + j, t, H)
    b = A.BB; eta = b[0] + b[1] * A.DELAY + b[2] * A.PREM; pr = 1 / (1 + np.exp(-eta)); ll = A.YB * np.log(pr) + (1 - A.YB) * np.log(1 - pr); w = pr * (1 - pr)
    for i in range(A.NL):
        r = 3 + i; s.write(r, 0, float(A.DELAY[i]), x.IN); s.write(r, 1, int(A.PREM[i]), x.IN); s.write(r, 2, int(A.YB[i]), x.IN)
        wf(s, r, 4, '=$K$3+$K$4*A%d+$K$5*B%d' % (r + 1, r + 1), eta[i], x.N4); wf(s, r, 5, '=1/(1+EXP(-E%d))' % (r + 1), pr[i], x.N4); wf(s, r, 6, '=C%d*LN(F%d)+(1-C%d)*LN(1-F%d)' % ((r + 1,) * 4), ll[i], x.N4); wf(s, r, 7, '=F%d*(1-F%d)' % (r + 1, r + 1), w[i], x.N4)
    X = np.column_stack([np.ones(A.NL), A.DELAY, A.PREM]); I = X.T @ (X * w[:, None]); Ii = np.linalg.inv(I); se = np.sqrt(np.diag(Ii))
    kv(x, s, 2, 9, [('Intercept (Solver: maximise the log-likelihood)', float(b[0])), ('Slope for delay', float(b[1])), ('Slope for premium account', float(b[2])), ('Log-likelihood', F('=SUM(G4:G303)', ll.sum(), 'n2')),
                    ('Standard error of the delay slope', F('=SQRT(N9)', se[1], 'n4')), ('Standard error of the premium slope', F('=SQRT(O10)', se[2], 'n4')), ('Odds ratio for one more day of delay', F('=EXP(K4)', A.OR_D, 'n4')),
                    ('Lower limit of its 95% interval', F('=EXP(K4-1.96*K7)', A.CI_D[0], 'n4')), ('Upper limit of its 95% interval', F('=EXP(K4+1.96*K7)', A.CI_D[1], 'n4')), ('Odds ratio for a premium account', F('=EXP(K5)', A.OR_P, 'n4'))])
    s.write(1, 12, 'Information matrix', H)
    cols = ['H4:H303'] ; xs = [None, 'A4:A303', 'B4:B303']
    for i_ in range(3):
        for j_ in range(3):
            parts = ['H4:H303'] + [c for c in (xs[i_], xs[j_]) if c]
            wf(s, 2 + i_, 12 + j_, '=SUMPRODUCT(%s)' % ','.join(parts) if len(parts) > 1 else '=SUM(H4:H303)', I[i_][j_], x.N4)
    s.write(6, 12, 'Inverse (the squared standard errors on the diagonal)', H)
    s.write_array_formula(7, 12, 9, 14, '{=MINVERSE(M3:O5)}', x.N4, float(Ii[0][0]))
    for i_ in range(3):
        for j_ in range(3):
            if (i_, j_) != (0, 0): s.write_number(7 + i_, 12 + j_, float(Ii[i_][j_]), x.N4)
    kv(x, s, 13, 9, [('Ordinal fit: slope for delay (Solver)', A.B_OD), ('Ordinal fit: slope for premium (Solver)', A.B_OP), ('Ordinal odds ratio per day', F('=EXP(K14)', float(np.exp(A.B_OD)), 'n4')), ('Ordinal odds ratio, premium', F('=EXP(K15)', float(np.exp(A.B_OP)), 'n4'))])
    def ch(k):
        k.scatter(k.ws('Logistic'), 'Q3', 'Predicted probability of a complaint against the delay', 'Logistic', '$A$4:$A$303', '$F$4:$F$303', xt='Delay (days)', yt='Probability', size=(560, 320), ymin=0, ymax=1, trend=False)
    cov('analytics', 'logistic-regression-binary-ordinal-and-nominal')
    return ch
