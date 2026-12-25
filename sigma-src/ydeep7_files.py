"""Excel workbook for Yellow batch 5 (jams and medians, RPN before and after, repair times, speed and rejects, late orders), built with xlkit: native charts tied to cells,
an Exercise with its own data (a welder line), an Exercise chart that fills in as the learner answers, and a Solution with solved charts. Calculated values are stored in the cells."""
import os, statistics as st
import numpy as np
import scipy.stats as ss
import ydeep7 as D
from xlkit import Kit, GOLD, INKC, GREY, RED

# ---- exercise data (welder line)
_r = np.random.default_rng(71)
XB_ = [int(x) for x in _r.poisson(6.0, 10)]; XA_ = [int(x) for x in _r.poisson(2.0, 8)]; XJ = XB_ + XA_
XMIN, XCOSTH, XACT = 25, 1200.0, 12000.0
XREP = [round(float(x), 1) for x in _r.lognormal(np.log(1.6), 0.85, 20)]
XSPD = np.round(_r.uniform(28, 42, 14), 1); XREJ = np.round(0.8 + 0.14 * (XSPD - 28) + _r.normal(0, 0.3, 14), 2)
XBINS = [('Under 1 hour', 0, 1), ('1 to under 2', 1, 2), ('2 to under 3', 2, 3), ('3 to under 5', 3, 5), ('5 and over', 5, 1e9)]
XRPN = [('Before the fix', 8, 6, 7), ('After the fix', 8, 3, 3)]; XLATE = [('Before', 10, 7), ('After', 14, 3)]
xr, _ = ss.pearsonr(XSPD, XREJ); xsl, xic = np.polyfit(XSPD, XREJ, 1); XPS = 36.0
xb, xa = st.mean(XB_), st.mean(XA_); XHRS = (xb - xa) * 52 * XMIN / 60; XSAV = XHRS * XCOSTH; XPAY = XACT / (XSAV / 52)
XCNT = [sum(1 for v in XREP if lo <= v < hi) for _, lo, hi in XBINS]
assert sum(XCNT) == 20 and xr > 0.7 and xb > xa + 2, (XCNT, xr, xb, xa)

def write(outdir):
    k = Kit(outdir, 'improve-and-control-workbook.xlsx', 'Yellow Belt improve and control workbook (simulated data)'); H, B, IN, N1, N2, N3, W, T, NOTE = k.H, k.B, k.IN, k.N1, k.N2, k.N3, k.W, k.T, k.NOTE
    IN2 = k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0.00'}); fill = bool(os.environ.get('XL_FILL_TEST'))
    k.steps(['Jams tab: weekly counts before and after the alignment standard, the median of each period drawn on the chart, and the value of the action.', 'RPN tab: before and after the interlock, with a chart.',
             'Repair times tab: 40 repair times, the mean against the median, and a histogram built from the counts in each band.', 'Speed and rejects tab: the correlation, the fitted line and a prediction, with a scatter plot.', 'Late orders tab: late rates before and after the splice standard.',
             'Exercise tab: a welder line with its own data. Fill in the yellow cells; the Exercise chart tab draws five charts from your answers.', 'Solution and Solution chart tabs: the answers, how to get them, and the finished charts.'])
    # ---- Jams
    j = k.sheet('Jams', 'Guide roll jams per week', {'A:A': 22, 'B:D': 12, 'F:F': 28, 'G:G': 16}); j.write_row('A3', ['Week', 'Jams', 'Period', 'Median of period'], H)
    for n, v in enumerate(D.JAMS):
        j.write(3 + n, 0, n + 1, B); j.write(3 + n, 1, v, IN); j.write(3 + n, 2, 'Before' if n < 12 else 'After', B); j.write_formula(3 + n, 3, '=IF(A%d<=12,$G$3,$G$4)' % (4 + n), N1, D.mb if n < 12 else D.ma)
    j.write('F3', 'Median before', H); j.write_formula('G3', '=MEDIAN(B4:B15)', N2, D.mb); j.write('F4', 'Median after', H); j.write_formula('G4', '=MEDIAN(B16:B23)', N2, D.ma)
    j.write('F5', 'Mean before', H); j.write_formula('G5', '=AVERAGE(B4:B15)', N2, st.mean(D.BEF)); j.write('F6', 'Mean after', H); j.write_formula('G6', '=AVERAGE(B16:B23)', N2, st.mean(D.AFT))
    j.write('F8', 'Minutes per jam', H); j.write('G8', D.MIN_PER_JAM, IN); j.write('F9', 'Downtime $ per hour', H); j.write('G9', D.COST_PER_H, IN); j.write('F10', 'Action cost $', H); j.write('G10', D.ACT_COST, IN)
    j.write('F11', 'Hours saved a year', H); j.write_formula('G11', '=(G5-G6)*52*G8/60', N2, D.HRS_SAVED_YR); j.write('F12', 'Saving a year $', H); j.write_formula('G12', '=G11*G9', N2, D.SAVING); j.write('F13', 'Payback (weeks)', H); j.write_formula('G13', '=G10/(G12/52)', N2, D.PAYBACK_WEEKS)
    k.line_chart(j, 'I3', 'Guide roll jams per week, with the median of each period', 'Jams', '$A$4:$A$23', [('Jams', '$B$4:$B$23', INKC, False, True), ('Median of the period', '$D$4:$D$23', GOLD, True, False)], xt='Week', yt='Jams', size=(640, 320), ymin=0)
    # ---- RPN
    r = k.sheet('RPN', 'Skipped length check: before and after', {'A:A': 34, 'B:E': 14}); r.write_row('A3', ['', 'Severity', 'Occurrence', 'Detection', 'RPN'], H)
    for n, (lab, s_, o, d) in enumerate([('Before', 7, 5, 8), ('After the interlock', 7, 2, 2)]):
        r.write(3 + n, 0, lab, B); r.write(3 + n, 1, s_, IN); r.write(3 + n, 2, o, IN); r.write(3 + n, 3, d, IN); r.write_formula(3 + n, 4, '=B%d*C%d*D%d' % (4 + n, 4 + n, 4 + n), B, s_ * o * d)
    k.col_chart(r, 'A8', 'RPN before and after the interlock', 'RPN', '$A$4:$A$5', '$E$4:$E$5', name='RPN', yt='RPN', size=(480, 290), yfmt='0', ymin=0)
    # ---- Repair times with histogram bands
    p = k.sheet('Repair times', 'Repair time per stop (hours)', {'A:B': 12, 'D:D': 20, 'E:E': 12, 'G:G': 22, 'H:H': 10}); p.write_row('A3', ['Stop', 'Hours'], H)
    for n, v in enumerate(D.REP): p.write(3 + n, 0, n + 1, B); p.write(3 + n, 1, v, IN)
    p.write('D3', 'Mean', H); p.write_formula('E3', '=AVERAGE(B4:B43)', N2, D.rm); p.write('D4', 'Median', H); p.write_formula('E4', '=MEDIAN(B4:B43)', N2, D.rmed)
    bins = [('Under 1 hour', 0, 1), ('1 to under 2', 1, 2), ('2 to under 3', 2, 3), ('3 to under 5', 3, 5), ('5 and over', 5, 1e9)]
    p.write_row('D6', ['Repair time band', 'Stops'], H)
    for n, (lab, lo, hi) in enumerate(bins):
        p.write(6 + n, 3, lab, B); p.write_formula(6 + n, 4, '=COUNTIFS($B$4:$B$43,">=%g",$B$4:$B$43,"<%g")' % (lo, hi), B, sum(1 for v in D.REP if lo <= v < hi))
    k.col_chart(p, 'G3', 'How the repair times are spread: most are short, a few are long', 'Repair times', '$D$7:$D$11', '$E$7:$E$11', name='Stops', yt='Stops', size=(560, 320), yfmt='0', ymin=0)
    # ---- Speed and rejects
    q = k.sheet('Speed and rejects', 'Mill speed and reject rate by shift', {'A:C': 14, 'E:E': 22, 'F:F': 12}); q.write_row('A3', ['Shift', 'Speed t/h', 'Reject %'], H)
    for n in range(24): q.write(3 + n, 0, n + 1, B); q.write(3 + n, 1, float(D.SPD[n]), IN); q.write(3 + n, 2, float(D.REJ[n]), IN)
    q.write('E3', 'r', H); q.write_formula('F3', '=CORREL(B4:B27,C4:C27)', N3, float(D.r)); q.write('E4', 'Slope', H); q.write_formula('F4', '=SLOPE(C4:C27,B4:B27)', N3, float(D.sl)); q.write('E5', 'Intercept', H); q.write_formula('F5', '=INTERCEPT(C4:C27,B4:B27)', N3, float(D.ic))
    q.write('E6', 'R squared', H); q.write_formula('F6', '=RSQ(C4:C27,B4:B27)', N3, float(D.R2)); q.write('E8', 'Predict at speed', H); q.write('F8', 38, IN); q.write('E9', 'Predicted reject %', H); q.write_formula('F9', '=F5+F4*F8', N2, float(D.PRED38))
    k.scatter(q, 'H3', 'Reject rate against mill speed, with fitted line', 'Speed and rejects', '$B$4:$B$27', '$C$4:$C$27', xt='Speed (t/h)', yt='Reject %', size=(560, 340))
    # ---- Late orders
    l = k.sheet('Late orders', 'Late orders before and after the splice standard', {'A:A': 24, 'B:D': 14}); l.write_row('A3', ['Period', 'Orders', 'Late', 'Late %'], H)
    for n, (nm, o, la) in enumerate([('Before', D.B_N, D.B_LATE), ('After', D.A_N, D.A_LATE)]): l.write(3 + n, 0, nm, B); l.write(3 + n, 1, o, IN); l.write(3 + n, 2, la, IN); l.write_formula(3 + n, 3, '=100*C%d/B%d' % (4 + n, 4 + n), N1, 100 * la / o)
    l.write('A8', 'Fisher exact test, one-sided p-value (computed outside Excel): %.4f. Excel has no built-in function for it; use a statistics add-in or compare the late rates and the sample sizes.' % D.PFISH if hasattr(D, 'PFISH') else 'Fisher exact test: computed outside Excel (Excel has no built-in function for it); compare the late rates and the sample sizes.', NOTE)
    k.col_chart(l, 'A10', 'Late orders, % of orders', 'Late orders', '$A$4:$A$5', '$D$4:$D$5', name='Late %', yt='%', size=(460, 290), yfmt='0', ymin=0)
    # ---- Exercise: welder line
    ex = k.sheet('Exercise', 'Exercise: welder line (new data). Write your answers in the yellow cells; white cells are given', {'A:C': 10, 'D:D': 3, 'E:F': 10, 'G:G': 3, 'H:H': 20, 'I:I': 9, 'J:J': 3, 'K:L': 11, 'M:M': 3, 'N:N': 56, 'O:O': 14, 'P:Q': 12}); ex.set_margins(0.4, 0.4, 0.5, 0.5)
    Y = lambda cell, val=None, fm=None: ex.write(cell, val if (fill and val is not None) else '', fm or IN2)
    ex.write_row('A3', ['Week', 'Jams', 'Period'], H)
    for n, v in enumerate(XJ): ex.write(3 + n, 0, n + 1, B); ex.write(3 + n, 1, v, B); ex.write(3 + n, 2, 'Before' if n < 10 else 'After', B)
    ex.write_row('E3', ['Stop', 'Hours'], H)
    for n, v in enumerate(XREP): ex.write(3 + n, 4, n + 1, B); ex.write(3 + n, 5, v, B)
    ex.write_row('H3', ['Repair time band', 'Stops'], H)
    for n, (lab, lo, hi) in enumerate(XBINS): ex.write(3 + n, 7, lab, B); Y('I%d' % (4 + n), XCNT[n], IN)
    ex.write_row('K3', ['Speed t/h', 'Reject %'], H)
    for n in range(14): ex.write(3 + n, 10, float(XSPD[n]), B); ex.write(3 + n, 11, float(XREJ[n]), B)
    for n, (lab, s_, o, d) in enumerate(XRPN): ex.write(12 + n, 7, '%s: %d x %d x %d' % (lab, s_, o, d), B); Y('I%d' % (13 + n), s_ * o * d, IN)
    ex.write_row('H16', ['Period (orders, late)', 'Late %'], H)
    for n, (nm, o, la) in enumerate(XLATE): ex.write(16 + n, 7, '%s: %d orders, %d late' % (nm, o, la), B); Y('I%d' % (17 + n), round(100 * la / o, 1), IN)
    ex.write('H20', 'Given: %d min per jam, $%s a downtime hour, action cost $%s. Predict at %g t/h.' % (XMIN, '{:,.0f}'.format(XCOSTH), '{:,.0f}'.format(XACT), XPS), NOTE); ex.set_row(19, 30)
    qs = [('Median jams per week, before', st.median(XB_), 'MEDIAN of weeks 1 to 10.'), ('Median jams per week, after', st.median(XA_), 'MEDIAN of weeks 11 to 18.'), ('Mean jams per week, before', round(xb, 2), 'AVERAGE of weeks 1 to 10.'),
          ('Mean jams per week, after', round(xa, 2), 'AVERAGE of weeks 11 to 18.'), ('Hours saved a year', round(XHRS, 1), '(mean before - mean after) x 52 x minutes per jam / 60.'), ('Saving a year ($)', round(XSAV), 'Hours saved x downtime cost per hour.'),
          ('Payback (weeks)', round(XPAY, 1), 'Action cost / (saving a year / 52).'), ('Mean repair time (hours)', round(st.mean(XREP), 2), 'AVERAGE of the 20 stops. The long repairs pull it above the median.'), ('Median repair time (hours)', round(st.median(XREP), 2), 'MEDIAN of the 20 stops.'),
          ('Correlation r, speed and rejects', round(float(xr), 3), 'CORREL of the two columns.'), ('Slope (reject % per t/h)', round(float(xsl), 3), 'SLOPE(rejects, speed).'), ('Intercept', round(float(xic), 3), 'INTERCEPT(rejects, speed).'),
          ('Predicted reject %% at %g t/h' % XPS, round(float(xic + xsl * XPS), 2), 'Intercept + slope x speed. Only valid inside the range of the data (28 to 42 t/h).')]
    ex.write('N3', 'Question', H); ex.write('O3', 'Your answer', H)
    for n, (qn, a, hw) in enumerate(qs): ex.write(3 + n, 13, qn, W); ex.write(3 + n, 14, a if fill else '', IN2)
    ex.write(18, 13, 'The weld check interlock cut the RPN but late orders also fell. What would you check before saying the interlock caused the fall in late orders? (3 to 4 sentences)', W); ex.merge_range('N20:O25', '', IN); ex.set_row(18, 30)
    ex.write('N28', 'Figures given in the questions', H); ex.write('O28', '', H)
    for n, (lab_, v_, f_) in enumerate([('Minutes per jam', XMIN, '0'), ('Downtime cost per hour ($)', XCOSTH, '#,##0'), ('Action cost ($)', XACT, '#,##0'), ('Predict the reject % at speed (t/h)', XPS, '0.0')]): ex.write(28 + n, 13, lab_, B); ex.write(28 + n, 14, v_, k.wb.add_format({'border': 1, 'num_format': f_}))
    ex.write_row('N34', ['Failure mode', 'Severity', 'Occurrence', 'Detection'], H)
    for n, (lab_, s_, o_, d_) in enumerate(XRPN): ex.write(34 + n, 13, lab_, B); ex.write(34 + n, 14, s_, B); ex.write(34 + n, 15, o_, B); ex.write(34 + n, 16, d_, B)
    ex.write_row('N41', ['Period', 'Orders', 'Late'], H)
    for n, (nm_, o_, la_) in enumerate(XLATE): ex.write(41 + n, 13, nm_, B); ex.write(41 + n, 14, o_, B); ex.write(41 + n, 15, la_, B)
    ans = lambda i: "'Exercise'!$O$%d" % (4 + i)
    # ---- Solution
    items = list(qs) + [('Stops: %s' % lab, XCNT[n], 'COUNTIFS on the hours column for this band.') for n, (lab, lo, hi) in enumerate(XBINS)]
    items += [('RPN: %s' % lab, s_ * o * d, 'Severity x occurrence x detection = %d x %d x %d.' % (s_, o, d)) for lab, s_, o, d in XRPN] + [('Late %%: %s' % nm, round(100 * la / o, 1), '100 x late / orders = 100 x %d / %d.' % (la, o)) for nm, o, la in XLATE]
    E_ = lambda c, a_, b_: 'Exercise!$%s$%d:$%s$%d' % (c, a_, c, b_)
    jb, ja, rp_, sp_, rj_ = E_('B', 4, 13), E_('B', 14, 21), E_('F', 4, 23), E_('K', 4, 17), E_('L', 4, 17)
    hrs = '(AVERAGE(%s)-AVERAGE(%s))*52*Exercise!$O$29/60' % (jb, ja)
    SF = ['MEDIAN(%s)' % jb, 'MEDIAN(%s)' % ja, 'AVERAGE(%s)' % jb, 'AVERAGE(%s)' % ja, hrs, '(%s)*Exercise!$O$30' % hrs, 'Exercise!$O$31/(((%s)*Exercise!$O$30)/52)' % hrs,
          'AVERAGE(%s)' % rp_, 'MEDIAN(%s)' % rp_, 'CORREL(%s,%s)' % (sp_, rj_), 'SLOPE(%s,%s)' % (rj_, sp_), 'INTERCEPT(%s,%s)' % (rj_, sp_), 'INTERCEPT(%s,%s)+SLOPE(%s,%s)*Exercise!$O$32' % (rj_, sp_, rj_, sp_)]
    SF += ['COUNTIFS(%s,">="&%s%s)' % (rp_, lo, '' if hi >= 1e8 else ',%s,"<"&%s' % (rp_, hi)) for _, lo, hi in XBINS]
    SF += ['Exercise!$O$%d*Exercise!$P$%d*Exercise!$Q$%d' % (35 + n, 35 + n, 35 + n) for n in range(len(XRPN))] + ['100*Exercise!$P$%d/Exercise!$O$%d' % (42 + n, 42 + n) for n in range(len(XLATE))]
    assert len(SF) == len(items), (len(SF), len(items))
    items = [it_ + ('=' + f_,) for it_, f_ in zip(items, SF)]
    k.solution(items, 'The late rate fell from 70%% to %.0f%%, but the samples are small (10 and 14 orders), so do not claim a result yet. Before crediting the interlock, check whether the mix of orders changed, whether the splice standard or another change started in the same weeks, and whether the weeks with late orders match the weeks with jams. Do not extend the fitted line beyond 42 t/h.' % (100 * 3 / 14))
    # ---- Exercise chart
    ec = k.sheet('Exercise chart', 'Exercise chart: draws from your answers on the Exercise tab', {'A:Z': 9}); ec.set_margins(0.4, 0.4, 0.5, 0.5)
    ec.write('A2', 'The scatter plot uses the given data. The other four charts fill in as you type your answers.', NOTE)
    k.limit_chart(ec, 'A4', 'Jams per week with the median of each period (your answers)', 'Exercise', 'A', 'B', 4, [float(v) for v in XJ], [('Median before', ans(0), None, GREY, 'dash'), ('Median after', ans(1), None, GOLD, 'solid')], xt='Week', yt='Jams', size=(520, 290))
    k.col_chart(ec, 'J4', 'Repair times by band (your counts)', 'Exercise', '$H$4:$H$8', '$I$4:$I$8', name='Stops', yt='Stops', size=(520, 290), yfmt='0')
    k.scatter(ec, 'A19', 'Reject rate against speed (given data)', 'Exercise', '$K$4:$K$17', '$L$4:$L$17', xt='Speed (t/h)', yt='Reject %', size=(520, 290))
    k.col_chart(ec, 'J19', 'RPN before and after (your answers)', 'Exercise', '$H$13:$H$14', '$I$13:$I$14', name='RPN', yt='RPN', size=(520, 290), yfmt='0')
    k.col_chart(ec, 'A34', 'Late orders, % of orders (your answers)', 'Exercise', '$H$17:$H$18', '$I$17:$I$18', name='Late %', yt='%', size=(520, 290), yfmt='0')
    # ---- Solution chart
    sc = k.sheet('Solution chart', 'Solution: welder line, solved from the Exercise data', {'A:A': 20, 'B:B': 10, 'C:C': 3, 'D:D': 26, 'E:E': 10, 'F:F': 3, 'G:G': 24, 'H:H': 10}); sc.set_margins(0.4, 0.4, 0.5, 0.5)
    sc.write_row('A3', ['Week', 'Median line'], H)
    mb, ma_ = st.median(XB_), st.median(XA_)
    for n in range(len(XJ)): sc.write(3 + n, 0, n + 1, B); sc.write_formula(3 + n, 1, "=IF(A%d<=10,MEDIAN('Exercise'!$B$4:$B$13),MEDIAN('Exercise'!$B$14:$B$21))" % (4 + n), N1, mb if n < 10 else ma_)
    sc.write_row('D3', ['Repair time band', 'Stops'], H)
    for n, (lab, lo, hi) in enumerate(XBINS): sc.write(3 + n, 3, lab, B); sc.write_formula(3 + n, 4, "=COUNTIFS('Exercise'!$F$4:$F$23,\">=%g\",'Exercise'!$F$4:$F$23,\"<%g\")" % (lo, hi), B, XCNT[n])
    sc.write_row('G3', ['Measure', 'Value'], H)
    for n, (lab, v) in enumerate([('RPN before', 336), ('RPN after', 72), ('Late % before', 70.0), ('Late % after', round(100 * 3 / 14, 1))]): sc.write(3 + n, 6, lab, B); sc.write(3 + n, 7, v, N1)
    k.line_chart(sc, 'A24', 'Jams per week with the median of each period (solution)', 'Solution chart', '$A$4:$A$21', [('Jams', "'Exercise'!$B$4:$B$21", INKC, False, True), ('Median of the period', '$B$4:$B$21', GOLD, True, False)], xt='Week', yt='Jams', size=(520, 290), ymin=0)
    k.col_chart(sc, 'J24', 'Repair times by band (solution)', 'Solution chart', '$D$4:$D$8', '$E$4:$E$8', name='Stops', yt='Stops', size=(520, 290), yfmt='0')
    k.col_chart(sc, 'A40', 'RPN before and after (solution)', 'Solution chart', '$G$4:$G$5', '$H$4:$H$5', name='RPN', yt='RPN', size=(520, 280), yfmt='0')
    k.col_chart(sc, 'J40', 'Late orders, % of orders (solution)', 'Solution chart', '$G$6:$G$7', '$H$6:$H$7', name='Late %', yt='%', size=(520, 280), yfmt='0')
    k.close()
if __name__ == '__main__': write('/tmp/dl7')
