"""Master Black Belt analytics workbook, tabs for the ymb11 lessons: nonlinear fit and ANCOVA, nested designs, simulation, queues and linear programming, reliability."""
from mbx import *
import ymb11 as A
from scipy import stats as ss
def wf(s, r, c, f, v, fmt): s.write_formula(r, c, f, fmt, float(v) if not isinstance(v, str) else v)

def fit(x):
    H = x.H; s = x.sheet('Nonlinear fit', 'Activity decay over time: exponential model with a floor', {'A:A': 12, 'B:D': 14, 'E:E': 3, 'F:F': 46, 'G:G': 16})
    s.set_row(2, 34)
    for j, t in enumerate(['Time (days)', 'Activity', 'Model value', 'Residual']): s.write(2, j, t, H)
    a, k, c = [float(v) for v in A.POPT]
    for i in range(len(A.TM)):
        r = 3 + i; fv = a * np.exp(-k * A.TM[i]) + c
        s.write(r, 0, float(A.TM[i]), x.IN); s.write(r, 1, float(A.ACT[i]), x.IN); wf(s, r, 2, '=$G$3*EXP(-$G$4*A%d)+$G$5' % (r + 1), fv, x.N2); wf(s, r, 3, '=B%d-C%d' % (r + 1, r + 1), A.ACT[i] - fv, x.N2)
    sse = float(((A.ACT - (a * np.exp(-k * A.TM) + c)) ** 2).sum())
    kv(x, s, 2, 5, [('Starting level above the floor (Solver)', a), ('Rate of decay per day (Solver)', k), ('Floor (Solver)', c), ('Sum of squared residuals', F('=SUMSQ(D4:D14)', sse, 'n2')), ('R squared, exponential model', F('=1-G6/DEVSQ(B4:B14)', A.R2_N, 'n4')),
                    ('R squared, straight line', F('=RSQ(B4:B14,A4:A14)', A.R2_LIN, 'n4')), ('Half-life of the decay (days)', F('=LN(2)/G4', A.HALF, 'n2')), ('Days until the activity reaches 40', F('=-LN((40-G5)/G3)/G4', A.LIFE40, 'n2'))])
    s = x.sheet('GLM and ANCOVA', 'Yield by supplier, adjusted for line speed', {'A:A': 12, 'B:F': 14, 'G:G': 3, 'H:H': 48, 'I:I': 16})
    s.set_row(2, 34)
    for j, t in enumerate(['Supplier (0, 1, 2)', 'Line speed', 'Yield', 'Supplier 1', 'Supplier 2', 'Speed minus its mean']): s.write(2, j, t, H)
    spc = A.SPD - A.SPD.mean()
    for i in range(30):
        r = 3 + i; s.write(r, 0, int(A.SUP[i]), x.IN); s.write(r, 1, float(A.SPD[i]), x.IN); s.write(r, 2, float(A.YS[i]), x.IN)
        wf(s, r, 3, '=IF(A%d=1,1,0)' % (r + 1), int(A.SUP[i] == 1), x.B); wf(s, r, 4, '=IF(A%d=2,1,0)' % (r + 1), int(A.SUP[i] == 2), x.B); wf(s, r, 5, '=B%d-AVERAGE($B$4:$B$33)' % (r + 1), spc[i], x.N4)
    L = lambda xr: 'LINEST($C$4:$C$33,%s,TRUE,TRUE)' % xr
    full, red, grp = L('$D$4:$F$33'), L('$F$4:$F$33'), L('$D$4:$E$33')
    items = [('Mean yield, supplier 0', F('=AVERAGEIF(A4:A33,0,C4:C33)', A.RAW[0], 'n2')), ('Mean yield, supplier 1', F('=AVERAGEIF(A4:A33,1,C4:C33)', A.RAW[1], 'n2')), ('Mean yield, supplier 2', F('=AVERAGEIF(A4:A33,2,C4:C33)', A.RAW[2], 'n2')),
             ('Slope for line speed', F('=INDEX(%s,1,1)' % full, A.SLOPE, 'n4')), ('Adjusted mean, supplier 0', F('=INDEX(%s,1,4)' % full, A.ADJ[0], 'n2')), ('Adjusted mean, supplier 1', F('=INDEX(%s,1,4)+INDEX(%s,1,3)' % (full, full), A.ADJ[1], 'n2')), ('Adjusted mean, supplier 2', F('=INDEX(%s,1,4)+INDEX(%s,1,2)' % (full, full), A.ADJ[2], 'n2')),
             ('Residual sum of squares, full model', F('=INDEX(%s,5,2)' % full, A.SSE_F, 'n4')), ('Residual sum of squares, speed only', F('=INDEX(%s,5,2)' % red, A.SSE_R, 'n4')), ('Residual sum of squares, suppliers only', F('=INDEX(%s,5,2)' % grp, A.SSE_A, 'n4')), ('Total sum of squares', F('=DEVSQ(C4:C33)', A.SSE_0, 'n4')),
             ('F for suppliers, adjusted for speed', F('=((I11-I10)/2)/(I10/26)', A.FSUP, 'n2')), ('p-value for suppliers, adjusted', F('=FDIST(I14,2,26)', A.PSUP, 'n4')), ('F for suppliers, unadjusted', F('=((I13-I12)/2)/(I12/27)', A.FUN, 'n2')), ('p-value for suppliers, unadjusted', F('=FDIST(I16,2,27)', A.PUN, 'n4')),
             ('F for line speed', F('=(I12-I10)/(I10/26)', A.FCV, 'n2')), ('p-value for line speed', F('=FDIST(I18,1,26)', A.PCV, 'n4'))]
    kv(x, s, 2, 7, items)
    def ch(k):
        k.scatter(k.ws('Nonlinear fit'), 'I3', 'Activity over time', 'Nonlinear fit', '$A$4:$A$14', '$B$4:$B$14', xt='Days', yt='Activity', size=(520, 300), ymin=0, trend=False)
        k.scatter(k.ws('GLM and ANCOVA'), 'K3', 'Yield against line speed', 'GLM and ANCOVA', '$B$4:$B$33', '$C$4:$C$33', xt='Line speed', yt='Yield', size=(520, 300))
    cov('analytics', 'nonlinear-fits-and-general-linear-models')
    return ch

def nested(x):
    H = x.H; s = x.sheet('Nested design', 'Three suppliers, four lots each, three samples per lot', {'A:B': 12, 'C:E': 12, 'F:H': 14, 'I:I': 3, 'J:J': 48, 'K:K': 16})
    s.set_row(2, 34)
    for j, t in enumerate(['Supplier', 'Lot', 'Sample 1', 'Sample 2', 'Sample 3', 'Lot mean', 'Supplier mean', 'Within-lot squares']): s.write(2, j, t, H)
    for i in range(12):
        su, lo = divmod(i, 4); r = 3 + i; y3 = A.NY[su][lo]
        s.write(r, 0, su + 1, x.B); s.write(r, 1, lo + 1, x.B)
        for j in range(3): s.write(r, 2 + j, float(y3[j]), x.IN)
        wf(s, r, 5, '=AVERAGE(C%d:E%d)' % (r + 1, r + 1), A.LM[su][lo], x.N4); wf(s, r, 6, '=AVERAGEIF($A$4:$A$15,A%d,$F$4:$F$15)' % (r + 1), A.SM[su], x.N4); wf(s, r, 7, '=DEVSQ(C%d:E%d)' % (r + 1, r + 1), float(((y3 - y3.mean()) ** 2).sum()), x.N4)
    sm = A.SM
    items = [('Grand mean', F('=AVERAGE(C4:E15)', A.G_, 'n4')), ('Mean square, suppliers', F('=4*3*DEVSQ(K17:K19)/2', A.MS_S, 'n4')), ('Mean square, lots within suppliers', F('=3*SUMPRODUCT((F4:F15-G4:G15)^2)/(3*3)', A.MS_L, 'n4')), ('Mean square, samples within lots', F('=SUM(H4:H15)/(3*4*2)', A.MS_E, 'n4')),
             ('Variance, sample within lot', F('=K6', A.V_E, 'n4')), ('Variance, lot within supplier', F('=MAX((K5-K6)/3,0)', A.V_L, 'n4')), ('Variance, supplier', F('=MAX((K4-K5)/(4*3),0)', A.V_S, 'n4')), ('Total variance', F('=K7+K8+K9', A.V_T, 'n4')), ('Total standard deviation', F('=SQRT(K10)', A.SD_T, 'n4')),
             ('F for suppliers against lots', F('=K4/K5', A.F_SL, 'n2')), ('p-value', F('=FDIST(K12,2,9)', A.P_SL, 'n4')), ('Standard deviation of the overall mean', F('=SQRT(K9/3+K8/12+K7/36)', A.SD_MEAN, 'n4'))]
    kv(x, s, 2, 9, items)
    s.write(15, 9, 'Supplier means', H)
    for i in range(3): s.write(16 + i, 9, 'Supplier %d' % (i + 1), x.B); wf(s, 16 + i, 10, '=AVERAGEIF($A$4:$A$15,%d,$F$4:$F$15)' % (i + 1), A.SM[i], x.N4)
    def ch(k): k.col_chart(k.ws('Nested design'), 'M3', 'Supplier means', 'Nested design', '$J$17:$J$19', '$K$17:$K$19', name='Mean', yt='Value', size=(440, 280), yfmt='0.0')
    cov('analytics', 'components-of-variation-and-nested-designs')
    return ch

def sim(x):
    H = x.H; s = x.sheet('Simulation', 'Four tasks with uncertain durations: 2,000 simulated runs', {'A:A': 10, 'B:E': 12, 'F:F': 12, 'G:G': 3, 'H:H': 82, 'I:I': 16})
    s.set_row(2, 48)
    for j, t in enumerate(['Run', 'Draw A', 'Draw B', 'Draw C', 'Draw D', 'Total weeks']): s.write(2, j, t, H)
    rng = np.random.default_rng(11); U = rng.random((2000, 4))
    def tri(u, lo, mo, hi):
        fc = (mo - lo) / (hi - lo); return np.where(u < fc, lo + np.sqrt(u * (hi - lo) * (mo - lo)), hi - np.sqrt((1 - u) * (hi - lo) * (hi - mo)))
    pars = [(3, 4, 7), (2, 3, 6), (4, 6, 10), (2, 3, 5)]
    dur = np.column_stack([tri(U[:, j], *pars[j]) for j in range(4)]); tot = dur[:, 0] + np.maximum(dur[:, 1], dur[:, 2]) + dur[:, 3]
    for i in range(2000):
        r = 3 + i; s.write(r, 0, i + 1, x.B)
        for j in range(4): s.write(r, 1 + j, float(U[i, j]), x.IN)
    # duration formulas in hidden-style helper columns to the right
    for j, t in enumerate(['Duration A', 'Duration B', 'Duration C', 'Duration D']): s.write(2, 11 + j, t, H)
    s.set_column('L:O', 12)
    lo_mo_hi = [(3, 4, 7), (2, 3, 6), (4, 6, 10), (2, 3, 5)]
    for j in range(4):
        lo, mo, hi = pars[j]; col = CN(1 + j); fcv = (mo - lo) / (hi - lo)
        for i in range(2000):
            r = 3 + i
            wf(s, r, 11 + j, '=IF(%s%d<%s,%d+SQRT(%s%d*%d*%d),%d-SQRT((1-%s%d)*%d*%d))' % (col, r + 1, fcv, lo, col, r + 1, hi - lo, mo - lo, hi, col, r + 1, hi - lo, hi - mo), dur[i, j], x.N4)
    for i in range(2000): wf(s, 3 + i, 5, '=L%d+MAX(M%d,N%d)+O%d' % ((4 + i,) * 4), tot[i], x.N4)
    p = lambda q: float(np.percentile(tot, q))
    kv(x, s, 2, 7, [('Weeks if every task takes its most likely time', F('=4+MAX(3,6)+3', 13, 'b')), ('Median (50th percentile) weeks', F('=PERCENTILE(F4:F2003,0.5)', p(50), 'n2')), ('80th percentile weeks', F('=PERCENTILE(F4:F2003,0.8)', p(80), 'n2')), ('95th percentile weeks', F('=PERCENTILE(F4:F2003,0.95)', p(95), 'n2')),
                    ('Chance of finishing within 14 weeks (%)', F('=100*COUNTIF(F4:F2003,"<=14")/2000', 100 * float((tot <= 14).mean()), 'n2')), ('Mean weeks', F('=AVERAGE(F4:F2003)', tot.mean(), 'n2'))])
    s.write(10, 7, 'The 2,000 typed draws give figures close to, not equal to, the lesson\u2019s 100,000-run values.', x.B)
    lo_b = int(np.floor(tot.min())); hi_b = int(np.ceil(tot.max())); nb = hi_b - lo_b
    s.set_column('Q:R', 12); s.write(2, 16, 'From (weeks)', H); s.write(2, 17, 'Runs', H)
    for i in range(nb):
        r = 3 + i; s.write(r, 16, lo_b + i, x.B)
        wf(s, r, 17, '=COUNTIFS($F$4:$F$2003,">="&Q%d,$F$4:$F$2003,"<"&(Q%d+1))' % (r + 1, r + 1), int(((tot >= lo_b + i) & (tot < lo_b + i + 1)).sum()), x.B)
    SIM_NB = nb
    # queue and LP
    s2 = x.sheet('Queue and LP', 'Number of servers, and the best set of projects under an hours limit', {'A:A': 46, 'B:E': 16, 'F:F': 3})
    kv(x, s2, 2, 0, [('Arrivals per hour', A.LAM_), ('Service rate per server per hour', A.MU_), ('Offered load', F('=B3/B4', A.LAM_ / A.MU_, 'n2'))])
    a_ = A.LAM_ / A.MU_; rows = []
    for i, (c_, ut, pw, wq) in enumerate(A.QR):
        sm_ = '+'.join('B5^%d/FACT(%d)' % (k_, k_) for k_ in range(c_)); top = 'B5^%d/FACT(%d)*(%d/(%d-B5))' % (c_, c_, c_, c_); r = 9 + i
        rows.append([c_, F('=100*B3/(A%d*B4)' % r, ut, 'n2'), F('=100*(%s)/((%s)+(%s))' % (top, sm_, top), pw, 'n2'), F('=C%d/100/(A%d*B4-B3)*60' % (r, r), wq, 'n2')])
    grid(x, s2, 7, 0, ['Servers', 'Utilization (%)', 'Chance an arrival waits (%)', 'Average wait in the queue (minutes)'], rows)
    names = ['Project 1', 'Project 2', 'Project 3']; hrs = [120, 80, 40]
    s2.write(14, 0, 'Linear programme', H)
    grid(x, s2, 15, 0, ['Project', 'Benefit ($ thousand)', 'Hours', 'Chosen share (Solver)', 'With one more hour (Solver)'], [[names[i], float(A.BENE[i]), hrs[i], float(A.LPX[i]), float(A.LP2.x[i])] for i in range(3)])
    kv(x, s2, 20, 0, [('Hours available', 200), ('Projects allowed', 3), ('Total benefit ($ thousand)', F('=SUMPRODUCT(B17:B19,D17:D19)', A.LPV, 'n2')), ('Hours used', F('=SUMPRODUCT(C17:C19,D17:D19)', float(sum(h * v for h, v in zip(hrs, A.LPX))), 'n2')), ('Hours left', F('=B21-B24', 200 - float(sum(h * v for h, v in zip(hrs, A.LPX))), 'n2')), ('Total benefit with one more hour', F('=SUMPRODUCT(B17:B19,E17:E19)', A.LPV + A.SHADOW, 'n4')), ('Value of one more hour ($ thousand)', F('=B26-B23', A.SHADOW, 'n4'))])
    def ch(k):
        c = k.col_chart(k.ws('Simulation'), 'H14', 'How the 2,000 simulated projects finished (runs per week)', 'Simulation', '$Q$4:$Q$%d' % (3 + SIM_NB), '$R$4:$R$%d' % (3 + SIM_NB), name='Runs', xt='Finished in the week starting at', yt='Runs', size=(620, 320), yfmt='0', ymin=0, labels=False)
        k.col_chart(k.ws('Queue and LP'), 'G3', 'Chance an arrival waits, by number of servers (%)', 'Queue and LP', '$A$9:$A$11', '$C$9:$C$11', name='Chance', yt='%', size=(480, 280), yfmt='0', ymin=0)
    cov('analytics', 'simulation-queuing-and-linear-programming')
    return ch

def rel(x):
    H = x.H; s = x.sheet('Reliability', 'Twenty life tests, two still running at 1,100 hours', {'A:A': 10, 'B:E': 17, 'F:F': 3, 'G:G': 50, 'H:H': 16})
    s.set_row(2, 34)
    for j, t in enumerate(['Unit', 'Hours', 'Still running (1)', 'Log-likelihood']): s.write(2, j, t, H)
    k_, l_ = A.KH, A.LH; ll = []
    for i in range(A.NF):
        r = 3 + i; z = A.OBS[i] / l_; v = (-(z ** k_)) if A.CENS[i] else (np.log(k_ / l_) + (k_ - 1) * np.log(z) - z ** k_); ll.append(v)
        s.write(r, 0, i + 1, x.B); s.write(r, 1, float(A.OBS[i]), x.IN); s.write(r, 2, int(A.CENS[i]), x.IN)
        wf(s, r, 3, '=IF(C%d=1,-((B%d/$H$4)^$H$3),LN($H$3/$H$4)+($H$3-1)*LN(B%d/$H$4)-((B%d/$H$4)^$H$3))' % ((r + 1,) * 4), v, x.N4)
    mt = A.LH * float(__import__('math').gamma(1 + 1 / A.KH))
    kv(x, s, 2, 6, [('Weibull shape (Solver: maximise log-likelihood)', A.KH), ('Weibull scale in hours (Solver)', A.LH), ('Log-likelihood', F('=SUM(D4:D23)', float(sum(ll)), 'n2')), ('Units still running', F('=SUM(C4:C23)', A.NCENS, 'b')),
                    ('B10 life: hours by which 10% have failed', F('=H4*(-LN(0.9))^(1/H3)', A.B10, 'n2')), ('Reliability at 500 hours', F('=EXP(-((500/H4)^H3))', A.R500, 'n4')), ('Mean time to failure (hours)', F('=H4*EXP(GAMMALN(1+1/H3))', mt, 'n2'))])
    s.write(11, 6, 'System of three parts', H)
    kv(x, s, 12, 6, [('Reliability of part 1', 0.97), ('Reliability of part 2', 0.95), ('Reliability of part 3', 0.99), ('All three in series', F('=H13*H14*H15', A.SERIES, 'n4')), ('Part 2 doubled in parallel', F('=1-(1-H14)^2', A.PAR2, 'n4')), ('Series with part 2 doubled', F('=H13*H15*H17', A.STAN, 'n4'))])
    # Weibull probability plot: sorted units, Johnson adjusted ranks for the units still running, Bernard median ranks
    import math
    N = A.NF; srt = sorted(range(N), key=lambda i: (A.OBS[i], A.CENS[i])); hrs = [float(A.OBS[i]) for i in srt]; cen = [int(A.CENS[i]) for i in srt]
    for j, t in enumerate(['Order', 'Sorted hours', 'Still running (1)', 'Adjusted rank', 'Median rank F', 'ln(hours)', 'ln(-ln(1-F))']): s.write(2, 12 + j, t, H)
    s.set_column('M:S', 14); prev = 0.0; xp = []; yp = []
    for k_i in range(N):
        r = 3 + k_i; rr = r + 1; s.write(r, 12, k_i + 1, x.B)
        wf(s, r, 13, '=SMALL($B$4:$B$23,M%d)' % rr, hrs[k_i], x.N2)
        wf(s, r, 14, '=INDEX($C$4:$C$23,MATCH(N%d,$B$4:$B$23,0))' % rr, cen[k_i], x.B)
        if cen[k_i]: adj = ''; Fv = ''; xv = '#N/A'; yv = '#N/A'
        else:
            adj = prev + (N + 1 - prev) / (1 + N - k_i); prev = adj; Fv = (adj - 0.3) / (N + 0.4); xv = math.log(hrs[k_i]); yv = math.log(math.log(1 / (1 - Fv))); xp.append(xv); yp.append(yv)
        wf(s, r, 15, '=IF(O%d=1,"",MAX(P$3:P%d)+(%d-MAX(P$3:P%d))/(%d-M%d))' % (rr, rr - 1, N + 1, rr - 1, N + 2, rr), adj, x.N4)
        wf(s, r, 16, '=IF(P%d="","",(P%d-0.3)/(%d+0.4))' % (rr, rr, N), Fv, x.N4)
        wf(s, r, 17, '=IF(P%d="",NA(),LN(N%d))' % (rr, rr), xv, x.N4)
        wf(s, r, 18, '=IF(P%d="",NA(),LN(LN(1/(1-Q%d))))' % (rr, rr), yv, x.N4)
    s.write(2, 20, 'Fitted line x', H); s.write(2, 21, 'Fitted line y', H); s.set_column('U:V', 14)
    for j_, xl in enumerate((80, 1500)):
        r = 3 + j_; s.write(r, 20, math.log(xl), x.N4)
        wf(s, r, 21, '=$H$3*(U%d-LN($H$4))' % (r + 1), A.KH * (math.log(xl) - math.log(A.LH)), x.N4)
    def ch(k):
        c = k.wb.add_chart({'type': 'scatter'})
        c.add_series({'name': 'Failures', 'categories': "='Reliability'!$R$4:$R$23", 'values': "='Reliability'!$S$4:$S$23", 'marker': {'type': 'circle', 'size': 7, 'fill': {'color': GOLD}, 'border': {'color': INKC}}})
        c.add_series({'name': 'Fitted Weibull', 'categories': "='Reliability'!$U$4:$U$5", 'values': "='Reliability'!$V$4:$V$5", 'line': {'color': '#E02020', 'width': 1.5}, 'marker': {'type': 'none'}})
        k._fmt_chart(c, 'Weibull probability plot: points near the line mean a Weibull fits', 'ln(hours)', 'ln(-ln(1 - F))', (580, 340), legend='bottom')
        c.set_x_axis({'name': 'ln(hours)', 'name_font': {'size': 10}, 'min': 4, 'max': 7.5, 'major_unit': 0.5, 'major_gridlines': {'visible': False}}); k.ws('Reliability').insert_chart('G21', c)
    cov('analytics', 'reliability-modelling-and-weibull-life-data')
    return ch
