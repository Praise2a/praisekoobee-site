"""Excel workbook for Yellow batch 4 (centre and spread, gauge, FMEA, late orders), built with xlkit: native charts tied to cells, an Exercise with its own data (a slitter),
an Exercise chart that fills in as the learner answers, and a Solution with solved charts. Calculated values are stored in the cells."""
import os, statistics as st
import numpy as np
import ydeep6 as D
from xlkit import Kit, GOLD, INKC, GREY, RED

# ---- exercise data (a slitter line, not the tube mill of the lessons)
_r = np.random.default_rng(61)
XA = [round(float(x), 1) for x in _r.normal(38.0, 1.5, 12)]; XB = [round(float(x), 1) for x in _r.normal(30.0, 4.2, 12)]
_true = np.round(_r.uniform(997.0, 1003.0, 8), 1)
XAL = [np.round(_true + _r.normal(0, 0.3, 8) + 0.1, 1) for _ in range(2)]; XBO = [np.round(_true + _r.normal(0, 0.3, 8) - 0.3, 1) for _ in range(2)]
XTOL = 3.0
XMODES = [('Slitter knife wear', 6, 7, 4), ('Coil edge crack', 9, 3, 6), ('Crane hoist fault', 7, 4, 3), ('Tension sensor drift', 5, 6, 7), ('Wrong knife spacing', 8, 5, 8)]
XLATE = [('Night shift', 20, 9), ('Day shift', 30, 6)]

def gauge(AL, BO, tol):
    n = len(AL[0]); ra = float(np.mean([abs(AL[0][i] - AL[1][i]) for i in range(n)])); rb = float(np.mean([abs(BO[0][i] - BO[1][i]) for i in range(n)]))
    rep = (ra + rb) / 2 / 1.128; ma = float(np.mean(AL)); mb = float(np.mean(BO)); repro = abs(ma - mb) / 1.41; grr = (rep ** 2 + repro ** 2) ** .5
    return dict(ra=ra, rb=rb, rep=rep, ma=ma, mb=mb, repro=repro, grr=grr, pct=100 * 6 * grr / tol)
XG = gauge(XAL, XBO, XTOL); WG = dict(ra=D.RB_A, rb=D.RB_B, rep=D.REPEAT_SD, ma=D.MEAN_A, mb=D.MEAN_B, repro=D.REPRO_SD, grr=D.GRR, pct=D.PCT_TOL)
XRPN = [s * o * d for _, s, o, d in XMODES]; XTOP = XMODES[XRPN.index(max(XRPN))][0]
assert XTOP == 'Wrong knife spacing' and sorted(XRPN)[-1] - sorted(XRPN)[-2] > 20

def write(outdir):
    k = Kit(outdir, 'measure-and-analyze-workbook.xlsx', 'Yellow Belt measure and analyze workbook (simulated data)'); H, B, IN, N1, N2, W, T, NOTE = k.H, k.B, k.IN, k.N1, k.N2, k.W, k.T, k.NOTE
    INN = k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0.0'}); IN2 = k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0.00'}); PC = k.wb.add_format({'border': 1, 'num_format': '0.0'})
    fill = bool(os.environ.get('XL_FILL_TEST'))
    k.steps(['Mill speed tab: change any yellow value and watch the mean, median and standard deviation of each product move, in the table and on the charts. Then compare with the combined figures.',
             'Gauge tab: the range-method repeatability and reproducibility, the share of the 4 mm tolerance used, and a chart of the two inspectors.', 'FMEA tab: change any score and the RPN, the rank and the sorted chart update.', 'Late orders tab: the two late rates with and without a coil splice.',
             'Exercise tab: a slitter line with its own data. Fill in the yellow cells; the Exercise chart tab draws five charts from your answers.', 'Solution and Solution chart tabs: the answers, how to get them, and the finished charts.'])
    # ---- Mill speed
    m = k.sheet('Mill speed', 'Mill speed by product, tonnes per hour', {'A:A': 20, 'B:D': 14})
    m.write_row('A3', ['Shift', 'Product A', 'Product B'], H)
    for i in range(14): m.write(3 + i, 0, i + 1, B); m.write(3 + i, 1, D.RA[i], IN); m.write(3 + i, 2, D.RB[i], IN)
    stat = [('Mean', 'AVERAGE', st.mean(D.RA), st.mean(D.RB)), ('Median', 'MEDIAN', st.median(D.RA), st.median(D.RB)), ('Standard deviation', 'STDEV', st.stdev(D.RA), st.stdev(D.RB))]
    for j, (lab, fn, a, b) in enumerate(stat): r = 19 + j; m.write(r, 0, lab, H); m.write_formula(r, 1, '=%s(B4:B17)' % fn, N2, a); m.write_formula(r, 2, '=%s(C4:C17)' % fn, N2, b)
    m.write(23, 0, 'Both together', H); m.write_formula(23, 1, '=AVERAGE(B4:C17)', N2, D.mAll); m.write(23, 2, 'mean of all 28', NOTE)
    k.line_chart(m, 'E3', 'Mill speed by shift: product A holds steady, product B swings', 'Mill speed', '$A$4:$A$17', [('Product A', '$B$4:$B$17', INKC, False, True), ('Product B', '$C$4:$C$17', GOLD, False, True)], xt='Shift', yt='t/h', size=(640, 310), ymin=20, ymax=50)
    k.multi_chart(m, 'E20', 'Centre and spread by product', 'Mill speed', '$A$20:$A$22', [('Product A', '$B$20:$B$22', INKC), ('Product B', '$C$20:$C$22', GOLD)], yt='t/h', size=(640, 300))
    # ---- Gauge
    g = k.sheet('Gauge', 'Gauge study: 10 tubes, 2 inspectors, 2 readings (mm)', {'A:A': 22, 'B:G': 12, 'I:I': 26, 'J:J': 12})
    g.write_row('A3', ['Tube', 'A first', 'A second', 'B first', 'B second', 'Range A', 'Range B'], H)
    for i in range(10):
        r = 3 + i; g.write(r, 0, i + 1, B)
        for c, arr in enumerate([D.AL[0], D.AL[1], D.BO[0], D.BO[1]]): g.write(r, 1 + c, float(arr[i]), IN)
        g.write_formula(r, 5, '=ABS(B%d-C%d)' % (r + 1, r + 1), N2, abs(float(D.AL[0][i]) - float(D.AL[1][i]))); g.write_formula(r, 6, '=ABS(D%d-E%d)' % (r + 1, r + 1), N2, abs(float(D.BO[0][i]) - float(D.BO[1][i])))
    g.write(14, 0, 'Average range', H); g.write_formula(14, 5, '=AVERAGE(F4:F13)', N2, D.RB_A); g.write_formula(14, 6, '=AVERAGE(G4:G13)', N2, D.RB_B)
    g.write(15, 0, 'Mean A', H); g.write_formula(15, 1, '=AVERAGE(B4:C13)', N2, D.MEAN_A); g.write(16, 0, 'Mean B', H); g.write_formula(16, 1, '=AVERAGE(D4:E13)', N2, D.MEAN_B)
    g.write(17, 0, 'Repeatability SD', H); g.write_formula(17, 1, '=AVERAGE(F15:G15)/1.128', N2, D.REPEAT_SD); g.write(18, 0, 'Reproducibility SD', H); g.write_formula(18, 1, '=ABS(B16-B17)/1.41', N2, D.REPRO_SD)
    g.write(19, 0, 'Gauge SD', H); g.write_formula(19, 1, '=SQRT(B18^2+B19^2)', N2, D.GRR); g.write(20, 0, 'Tolerance (mm)', H); g.write(20, 1, D.TOL, IN); g.write(21, 0, '% of tolerance', H); g.write_formula(21, 1, '=100*6*B20/B21', N1, D.PCT_TOL)
    k.scatter(g, 'I3', 'Inspector A against inspector B, first readings', 'Gauge', '$B$4:$B$13', '$D$4:$D$13', xt='Inspector A (mm)', yt='Inspector B (mm)', size=(520, 300))
    k.col_chart(g, 'I19', 'Where the gauge variation comes from (SD, mm)', 'Gauge', '$A$18:$A$20', '$B$18:$B$20', name='SD', yt='mm', size=(520, 280), yfmt='0.00')
    # ---- FMEA
    f = k.sheet('FMEA', 'FMEA: tube mill (simulated)', {'A:A': 34, 'B:F': 12}); f.write_row('A3', ['Failure mode', 'Severity', 'Occurrence', 'Detection', 'RPN', 'Rank'], H)
    for n, (mm, sv, oc, de) in enumerate(D.MODES):
        r = 3 + n; f.write(r, 0, mm, B); f.write(r, 1, sv, IN); f.write(r, 2, oc, IN); f.write(r, 3, de, IN); f.write_formula(r, 4, '=B%d*C%d*D%d' % (r + 1, r + 1, r + 1), B, sv * oc * de)
        f.write_formula(r, 5, '=RANK(E%d,$E$4:$E$9)' % (r + 1), B, 1 + sum(1 for x in D.MODES if x[1] * x[2] * x[3] > sv * oc * de))
    k.sorted_bar(f, 'A12', 'Risk priority number by failure mode, highest first', 'FMEA', 'A', 'E', 4, [x[0] for x in D.MODES], [x[1] * x[2] * x[3] for x in D.MODES], name='RPN', size=(620, 320), yfmt='0')
    import fmea_kit, fmea_cases
    _ws, _last, _F = fmea_kit.sheet(k.wb, 'Full FMEA', fmea_cases.YELLOW, 'FMEA worksheet: tube mill (simulated)', 'The same six failure modes as the FMEA tab as a full worksheet. Change a score and the RPN updates; the chart follows.', 4)
    fmea_kit.rpn_chart(k.wb, _ws, 'Full FMEA', 6, 5 + len(fmea_cases.YELLOW), 'A%d' % (_last + 3))
    # ---- Late orders
    l = k.sheet('Late orders', 'Late orders by coil splice (simulated)', {'A:A': 24, 'B:D': 14}); l.write_row('A3', ['Group', 'Orders', 'Late', 'Late %'], H)
    for n, (nm, o, la) in enumerate([('Splice during run', D.SPLICE_N, D.SPLICE_LATE), ('No splice', D.NOSP_N, D.NOSP_LATE)]):
        l.write(3 + n, 0, nm, B); l.write(3 + n, 1, o, IN); l.write(3 + n, 2, la, IN); l.write_formula(3 + n, 3, '=100*C%d/B%d' % (4 + n, 4 + n), N1, 100 * la / o)
    l.write('A7', 'Difference (percentage points)', H); l.write_formula('D7', '=D4-D5', N1, 100 * D.SPLICE_LATE / D.SPLICE_N - 100 * D.NOSP_LATE / D.NOSP_N)
    k.col_chart(l, 'A10', 'Late orders, % of orders', 'Late orders', '$A$4:$A$5', '$D$4:$D$5', name='Late %', yt='%', size=(480, 290), yfmt='0', ymin=0)
    # ---- Exercise: slitter line, own data. Yellow cells sit where the answer belongs
    ex = k.sheet('Exercise', 'Exercise: slitter line (new data). Write your answers in the yellow cells; white cells are given', {'A:A': 30, 'B:C': 12, 'D:D': 3, 'E:E': 30, 'F:I': 11, 'J:J': 3, 'K:K': 28, 'L:O': 11}); ex.set_margins(0.4, 0.4, 0.5, 0.5)
    Y = lambda cell, val=None, fm=None: ex.write(cell, val if (fill and val is not None) else '', fm or IN2)
    ex.write_row('A3', ['Shift', 'Product A', 'Product B'], H)
    for i in range(12): ex.write(3 + i, 0, i + 1, B); ex.write(3 + i, 1, XA[i], B); ex.write(3 + i, 2, XB[i], B)
    sx = [('Mean', st.mean(XA), st.mean(XB)), ('Median', st.median(XA), st.median(XB)), ('Standard deviation', st.stdev(XA), st.stdev(XB))]
    ex.write('A17', 'Centre and spread (t/h)', H); ex.write('B17', 'Product A', H); ex.write('C17', 'Product B', H)
    for j, (lab, a, b) in enumerate(sx): ex.write(17 + j, 0, lab, B); Y('B%d' % (18 + j), round(a, 2)); Y('C%d' % (18 + j), round(b, 2))
    allm = st.mean(XA + XB); ex.write('A21', 'Mean of all 24 shifts', B); Y('B21', round(allm, 2))
    ex.write_row('E3', ['Tube', 'A first', 'A second', 'B first', 'B second'], H)
    for i in range(8):
        ex.write(3 + i, 4, i + 1, B)
        for c, arr in enumerate([XAL[0], XAL[1], XBO[0], XBO[1]]): ex.write(3 + i, 5 + c, float(arr[i]), B)
    glabs = [('Average range, inspector A', XG['ra']), ('Average range, inspector B', XG['rb']), ('Mean, inspector A', XG['ma']), ('Mean, inspector B', XG['mb']), ('Repeatability SD', XG['rep']), ('Reproducibility SD', XG['repro']), ('Gauge SD', XG['grr'])]
    for j, (lab, v) in enumerate(glabs): ex.write(12 + j, 4, lab, B); Y('F%d' % (13 + j), round(v, 3))
    ex.write('E20', 'Tolerance (mm)', B); ex.write('F20', XTOL, B); ex.write('E21', '% of tolerance used', B); Y('F21', round(XG['pct'], 1), IN)
    ex.write_row('K3', ['Failure mode', 'Severity', 'Occurrence', 'Detection', 'RPN'], H)
    for n, (mm, sv, oc, de) in enumerate(XMODES): ex.write(3 + n, 10, mm, B); ex.write(3 + n, 11, sv, B); ex.write(3 + n, 12, oc, B); ex.write(3 + n, 13, de, B); Y('O%d' % (4 + n), XRPN[n], IN)
    ex.write('K10', 'Highest RPN: failure mode', B); ex.merge_range('L10:O10', XTOP if fill else '', IN)
    ex.write_row('K13', ['Group', 'Orders', 'Late', 'Late %'], H)
    for n, (nm, o, la) in enumerate(XLATE): ex.write(13 + n, 10, nm, B); ex.write(13 + n, 11, o, B); ex.write(13 + n, 12, la, B); Y('N%d' % (14 + n), round(100 * la / o, 1), IN)
    ex.write('K16', 'Difference (percentage points)', B); Y('N16', round(100 * 9 / 20 - 100 * 6 / 30, 1), IN)
    ex.write('A24', 'Question for the recommendation', H); ex.merge_range('A25:C26', 'Should the slitter team look at night shift lates first, or at the failure mode with the highest RPN? Give your reason in 3 to 4 sentences.', W)
    ex.merge_range('A27:C33', '', IN); ex.write('K19', 'The Exercise chart tab draws five charts from these cells.', NOTE)
    # ---- Solution (answers in one list, same order as the blocks)
    items = [('Mean speed, product A (t/h)', round(sx[0][1], 2), 'AVERAGE of the 12 shifts.'), ('Median speed, product A (t/h)', round(sx[1][1], 2), 'MEDIAN of the 12 shifts.'), ('Standard deviation, product A (t/h)', round(sx[2][1], 2), 'STDEV of the 12 shifts: small, so product A is steady.'),
             ('Mean speed, product B (t/h)', round(sx[0][2], 2), 'AVERAGE of the 12 shifts.'), ('Median speed, product B (t/h)', round(sx[1][2], 2), 'MEDIAN of the 12 shifts.'), ('Standard deviation, product B (t/h)', round(sx[2][2], 2), 'STDEV of the 12 shifts: much larger, so product B swings.'),
             ('Mean of all 24 shifts (t/h)', round(allm, 2), 'AVERAGE of both columns. It sits between the two products and describes neither.')]
    hows = ['Mean of the absolute differences between the two readings, inspector A.', 'Same for inspector B.', 'Average of the 16 readings by inspector A.', 'Average of the 16 readings by inspector B.', '(Average of the two average ranges) / 1.128.', 'Gap between the inspector means / 1.41.', 'Square root of repeatability squared plus reproducibility squared.']
    items += [(lab, round(v + 1e-9, 3), hh) for (lab, v), hh in zip(glabs, hows)]
    items += [('% of tolerance used by the gauge', round(XG['pct'], 1), '100 x 6 x gauge SD / tolerance (3 mm). Above 30% means the gauge is not good enough to judge this tolerance.')]
    items += [('RPN: %s' % mm, XRPN[n], 'Severity x occurrence x detection = %d x %d x %d.' % (sv, oc, de)) for n, (mm, sv, oc, de) in enumerate(XMODES)]
    items += [('Highest RPN', XTOP, 'The largest of the five RPNs; the next is %d lower.' % (max(XRPN) - sorted(XRPN)[-2]))]
    items += [('Late %%: %s' % nm, round(100 * la / o, 1), '100 x late / orders = 100 x %d / %d.' % (la, o)) for nm, o, la in XLATE]
    items += [('Difference in late rate (percentage points)', round(100 * 9 / 20 - 100 * 6 / 30, 1), 'Night shift minus day shift.')]
    E_ = lambda c, a_, b_: 'Exercise!$%s$%d:$%s$%d' % (c, a_, c, b_)
    ra = 'SUMPRODUCT(ABS(%s-%s))/8' % (E_('F', 4, 11), E_('G', 4, 11)); rb = 'SUMPRODUCT(ABS(%s-%s))/8' % (E_('H', 4, 11), E_('I', 4, 11))
    ma = 'AVERAGE(Exercise!$F$4:$G$11)'; mb = 'AVERAGE(Exercise!$H$4:$I$11)'; rep_ = '((%s)+(%s))/2/1.128' % (ra, rb); rpd = 'ABS((%s)-(%s))/1.41' % (ma, mb); gau = 'SQRT((%s)^2+(%s)^2)' % (rep_, rpd)
    nm_ = len(XMODES); rp = lambda: 'INDEX(%s*%s*%s,0)' % (E_('L', 4, 3 + nm_), E_('M', 4, 3 + nm_), E_('N', 4, 3 + nm_))
    SF = ['AVERAGE(%s)' % E_('B', 4, 15), 'MEDIAN(%s)' % E_('B', 4, 15), 'STDEV(%s)' % E_('B', 4, 15), 'AVERAGE(%s)' % E_('C', 4, 15), 'MEDIAN(%s)' % E_('C', 4, 15), 'STDEV(%s)' % E_('C', 4, 15), 'AVERAGE(Exercise!$B$4:$C$15)',
          ra, rb, ma, mb, rep_, rpd, gau, '100*6*(%s)/Exercise!$F$20' % gau]
    SF += ['Exercise!$L$%d*Exercise!$M$%d*Exercise!$N$%d' % (4 + n, 4 + n, 4 + n) for n in range(nm_)]
    SR = '$B$%d:$B$%d' % (4 + 15, 4 + 14 + nm_)
    SF += ['INDEX(%s,MATCH(MAX(%s),%s,0))' % (E_('K', 4, 3 + nm_), SR, SR)]
    SF += ['100*Exercise!$M$%d/Exercise!$L$%d' % (14 + n, 14 + n) for n in range(len(XLATE))] + ['100*Exercise!$M$14/Exercise!$L$14-100*Exercise!$M$15/Exercise!$L$15']
    assert len(SF) == len(items), (len(SF), len(items))
    items = [it_ + ('=' + f_,) for it_, f_ in zip(items, SF)]
    k.solution(items, 'Start with the failure mode that has the highest RPN, wrong knife spacing at %d, because it is both likely to occur and hard to detect, and fix detection first (a spacing check before the cut starts). Night shift runs 25 points later than day shift on only 20 orders, so treat it as a lead to test, not a finding: 20 orders is a small sample. Do not blame the shift before checking whether the late orders share the failure mode.' % max(XRPN))
    # ---- Exercise chart: five charts that read the learner's cells
    ec = k.sheet('Exercise chart', 'Exercise chart: draws from your answers on the Exercise tab', {'A:Z': 9}); ec.set_margins(0.4, 0.4, 0.5, 0.5)
    ec.write('A2', 'The speed chart uses the given data. The other four charts fill in as you type your answers.', NOTE)
    k.line_chart(ec, 'A4', 'Slitter speed by shift (given data)', 'Exercise', '$A$4:$A$15', [('Product A', '$B$4:$B$15', INKC, False, True), ('Product B', '$C$4:$C$15', GOLD, False, True)], xt='Shift', yt='t/h', size=(520, 290))
    k.multi_chart(ec, 'J4', 'Centre and spread by product (your answers)', 'Exercise', '$A$18:$A$20', [('Product A', '$B$18:$B$20', INKC), ('Product B', '$C$18:$C$20', GOLD)], yt='t/h', size=(520, 290))
    k.col_chart(ec, 'A19', 'Where the gauge variation comes from (your answers, SD mm)', 'Exercise', '$E$17:$E$19', '$F$17:$F$19', name='SD', yt='mm', size=(520, 290), yfmt='0.00')
    k.sorted_bar(ec, 'J19', 'RPN by failure mode, highest first (your answers)', 'Exercise', 'K', 'O', 4, [x[0] for x in XMODES], [0] * len(XMODES), name='RPN', size=(520, 290), yfmt='0')
    k.col_chart(ec, 'A34', 'Late orders, % of orders (your answers)', 'Exercise', '$K$14:$K$15', '$N$14:$N$15', name='Late %', yt='%', size=(520, 290), yfmt='0', ymin=0)
    # ---- Solution chart
    sc = k.sheet('Solution chart', 'Solution: slitter line, solved from the Exercise data', {'A:A': 26, 'B:C': 12, 'D:D': 3, 'E:E': 26, 'F:F': 12, 'G:G': 3, 'H:H': 28, 'I:I': 10}); sc.set_margins(0.4, 0.4, 0.5, 0.5)
    sc.write_row('A3', ['Centre and spread', 'Product A', 'Product B'], H)
    for j, (lab, fn) in enumerate([('Mean', 'AVERAGE'), ('Median', 'MEDIAN'), ('Standard deviation', 'STDEV')]):
        sc.write(3 + j, 0, lab, B); sc.write_formula(3 + j, 1, "=%s('Exercise'!B4:B15)" % fn, N2, sx[j][1]); sc.write_formula(3 + j, 2, "=%s('Exercise'!C4:C15)" % fn, N2, sx[j][2])
    sc.write_row('E3', ['Gauge component', 'SD (mm)'], H)
    for j, (lab, v) in enumerate([('Repeatability', XG['rep']), ('Reproducibility', XG['repro']), ('Gauge', XG['grr'])]): sc.write(3 + j, 4, lab, B); sc.write(3 + j, 5, round(v, 3), N2)
    sc.write_row('H3', ['Failure mode', 'RPN'], H)
    for n, (mm, sv, oc, de) in enumerate(XMODES): sc.write(3 + n, 7, mm, B); sc.write_formula(3 + n, 8, "='Exercise'!L%d*'Exercise'!M%d*'Exercise'!N%d" % (4 + n, 4 + n, 4 + n), B, XRPN[n])
    sc.write_row('A9', ['Late orders', 'Late %'], H)
    for n, (nm, o, la) in enumerate(XLATE): sc.write(9 + n, 0, nm, B); sc.write_formula(9 + n, 1, "=100*'Exercise'!M%d/'Exercise'!L%d" % (14 + n, 14 + n), N1, 100 * la / o)
    k.multi_chart(sc, 'A13', 'Centre and spread by product (solution)', 'Solution chart', '$A$4:$A$6', [('Product A', '$B$4:$B$6', INKC), ('Product B', '$C$4:$C$6', GOLD)], yt='t/h', size=(520, 290))
    k.col_chart(sc, 'H13', 'Gauge variation (solution, SD mm)', 'Solution chart', '$E$4:$E$6', '$F$4:$F$6', name='SD', yt='mm', size=(480, 290), yfmt='0.00')
    k.sorted_bar(sc, 'A29', 'RPN by failure mode, highest first (solution)', 'Solution chart', 'H', 'I', 4, [x[0] for x in XMODES], XRPN, name='RPN', size=(520, 290), yfmt='0')
    k.col_chart(sc, 'H29', 'Late orders, % of orders (solution)', 'Solution chart', '$A$10:$A$11', '$B$10:$B$11', name='Late %', yt='%', size=(480, 290), yfmt='0', ymin=0)
    k.close()
if __name__ == '__main__': write('/tmp/dl6')
