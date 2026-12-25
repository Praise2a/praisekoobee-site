"""Green Define workbook: Exercise (a labelling and packing line, new data), charts for the worked tabs. Original wording, invented data."""
import statistics as st
import numpy as np
from greenxl import Ans, build, GOLD, INKC, GREY, RED
import ygd1 as D

_r = np.random.default_rng(101)
XDAYS = [round(float(max(0.5, x)), 1) for x in _r.gamma(6, 0.6, 20)]; XTARGET = 2.6
XCOPQ = [('Internal failure', 236000), ('External failure', 154000), ('Appraisal', 88000), ('Prevention', 31000)]; XCT = sum(v for _, v in XCOPQ)
XPROJ = [('Pallet wrap film waste', 118000, 0.45, 16000), ('Late pickups', 154000, 0.30, 36000), ('Wrong label reprints', 22000, 0.60, 5000)]
XT = [('Agree scope', 2, []), ('Write the SOP', 4, ['Agree scope']), ('Fit the scanner', 3, ['Agree scope']), ('Pilot run', 3, ['Write the SOP', 'Fit the scanner'])]
XW = [round(float(x), 2) for x in _r.normal(5.01, 0.045, 30)]; XLSL, XUSL = 4.88, 5.12
def _cpm(tasks):
    es, ef = {}, {}
    for n, d, pre in tasks: es[n] = max([ef[x] for x in pre], default=0); ef[n] = es[n] + d
    end = max(ef.values()); dur = {n: d for n, d, _ in tasks}; lf = {}
    for n, d, pre in reversed(tasks): lf[n] = min([lf[m] - dur[m] for m, _, pr in tasks if n in pr], default=end)
    return es, ef, {n: lf[n] - ef[n] for n in es}, end
XES, XEF, XSL, XEND = _cpm(XT)
xm, xs = st.mean(XW), st.stdev(XW); xcp = (XUSL - XLSL) / (6 * xs); xcpk = min(XUSL - xm, xm - XLSL) / (3 * xs)
assert XEND == 9 and XSL['Fit the scanner'] == 1 and xcp > 0.8

def exercise(xs_):
    fill = xs_.fill; ws = xs_.ws
    base = xs_.table(2, 0, 'Days from order to release', ['Order', 'Days'], [[i + 1, v] for i, v in enumerate(XDAYS)], fmts={1: '1'})
    xs_.table(2, 3, 'Cost of poor quality, last year', ['Category', 'Cost $', 'Share of total'], [[n, v, Ans(v / XCT, 'Cost / total cost of poor quality (%s).' % '{:,.0f}'.format(XCT), 'pct', f=lambda r: '=E%d/SUM($E$5:$E$8)' % r)] for n, v in XCOPQ], fmts={1: 'int'})
    proj = xs_.table(9, 3, 'Project screen', ['Project', 'Annual cost $', 'Reduction', 'Saving $', 'Cost to implement $', 'Payback (months)'],
                     [[n, c, f, Ans(c * f, 'Annual cost x reduction.', 'int', f=lambda r: '=E%d*F%d' % (r, r)), i, Ans(i / (c * f / 12), 'Cost to implement / (saving / 12).', '1', f=lambda r: '=H%d/(G%d/12)' % (r, r))] for n, c, f, i in XPROJ], fmts={1: 'int', 2: '0%', 4: 'int'})
    NR = {n: 18 + i for i, (n, _, _) in enumerate(XT)}   # Excel row of each task on the network table (rows 18 to 21)
    def _start_f(pre): return lambda r: '=' + ('MAX(%s)' % ','.join('H%d' % NR[p] for p in pre) if pre else '0')
    def _lf(n):   # latest finish of task n, as an expression in cell references: the earliest latest-start of its successors, or the project end
        succ = [m for m, _, pr in XT if n in pr]
        return 'MAX($H$18:$H$21)' if not succ else 'MIN(%s)' % ','.join('(%s-E%d)' % (_lf(m), NR[m]) for m in succ)
    net = xs_.table(15, 3, 'Task network', ['Task', 'Days', 'After', 'Start', 'Finish', 'Slack'], [[n, d, ', '.join(p) or '(start)', Ans(XES[n], 'Latest finish of the tasks before it.', 'int', f=_start_f(p)), Ans(XEF[n], 'Start + days.', 'int', f=lambda r: '=G%d+E%d' % (r, r)), Ans(XSL[n], 'Latest finish - finish.', 'int', f=(lambda n_: lambda r: '=' + _lf(n_) + '-H%d' % r)(n))] for n, d, p in XT])
    cap = xs_.table(2, 10, 'Carton weight, kg', ['Carton', 'kg'], [[i + 1, v] for i, v in enumerate(XW)], fmts={1: '2'})
    q = xs_.questions(2, 13, 'Answers', [('Mean days to release', Ans(st.mean(XDAYS), 'AVERAGE of the 20 orders.', '2', f=lambda r: '=AVERAGE(%s)' % base.rng(1))), ('Median days', Ans(st.median(XDAYS), 'MEDIAN of the 20 orders.', '2', f=lambda r: '=MEDIAN(%s)' % base.rng(1))), ('Standard deviation of days', Ans(st.stdev(XDAYS), 'STDEV of the 20 orders.', '2', f=lambda r: '=STDEV(%s)' % base.rng(1))),
        ('Reduction needed to reach the 2.6-day target (%)', Ans(100 * (st.mean(XDAYS) - XTARGET) / st.mean(XDAYS), '100 x (mean - target) / mean.', '1', f=lambda r: '=100*(O5-$O$17)/O5')),
        ('Total cost of poor quality ($)', Ans(XCT, 'Sum of the four categories.', 'int', f=lambda r: '=SUM($E$5:$E$8)')), ('Failure share of the total (%)', Ans(100 * (XCOPQ[0][1] + XCOPQ[1][1]) / XCT, '(Internal + external failure) / total x 100.', '1', f=lambda r: '=100*($E$5+$E$6)/SUM($E$5:$E$8)')),
        ('Project length (days)', Ans(XEND, 'The latest finish.', 'int', f=lambda r: '=MAX($H$18:$H$21)')), ('Mean carton weight (kg)', Ans(xm, 'AVERAGE of the 30 cartons.', '3', f=lambda r: '=AVERAGE(%s)' % cap.rng(1))), ('Standard deviation (kg)', Ans(xs, 'STDEV of the 30 cartons.', '3', f=lambda r: '=STDEV(%s)' % cap.rng(1))),
        ('Cp', Ans(xcp, '(USL - LSL) / (6 x standard deviation).', '2', f=lambda r: '=($O$19-$O$18)/(6*O13)')), ('Cpk', Ans(xcpk, 'The smaller of (USL - mean) and (mean - LSL), divided by 3 x standard deviation.', '2', f=lambda r: '=MIN($O$19-O12,O12-$O$18)/(3*O13)'))])
    ws.write(16, 13, 'Target days (given)', xs_.k.H); ws.write(16, 14, XTARGET, xs_.k.B); ws.write(17, 13, 'Lower weight limit, kg (given)', xs_.k.H); ws.write(17, 14, XLSL, xs_.k.B); ws.write(18, 13, 'Upper weight limit, kg (given)', xs_.k.H); ws.write(18, 14, XUSL, xs_.k.B)
    xs_.box(21, 13, 'Which project would you take first, and what must be true before you commit the savings? (3 to 4 sentences)', 2, 6)
    return dict(base=base, proj=proj, net=net, cap=cap, q=q, fill=fill)
exercise.widths = {'A:B': 10, 'C:C': 3, 'D:D': 26, 'E:I': 13, 'J:J': 3, 'K:L': 9, 'M:M': 3, 'N:N': 52, 'O:O': 14}

def charts(k, ws, R, tag):
    fill = tag != 'Exercise'; b, q, cap = R['base'], R['q'], R['cap']; mean_ref = q.cell(0, 1); t_ref = "'%s'!$O$17" % tag
    k.limit_chart(ws, 'A4', 'Days from order to release, with your mean and the target', tag, b.L(0), b.L(1), b.r0, XDAYS, [('Mean', mean_ref, st.mean(XDAYS) if fill else None, GOLD, 'solid'), ('Target', t_ref, XTARGET, GREY, 'dash')], xt='Order', yt='Days', size=(520, 290), signals=False)
    k.col_chart(ws, 'J4', 'Payback by project (your answers, months)', tag, R['proj'].rng(0), R['proj'].rng(5), name='Months', yt='Months', size=(520, 290), yfmt='0.0', ymin=0)
    k.limit_chart(ws, 'A19', 'Carton weight against the limits, with your mean', tag, cap.L(0), cap.L(1), cap.r0, XW, [('Upper limit', "'%s'!$O$19" % tag, XUSL, GREY, 'dash'), ('Mean', q.cell(7, 1), xm if fill else None, GOLD, 'solid'), ('Lower limit', "'%s'!$O$18" % tag, XLSL, GREY, 'dash')], hi=("'%s'!$O$19" % tag, XUSL), lo=("'%s'!$O$18" % tag, XLSL), xt='Carton', yt='kg', size=(520, 290), signals=not fill)
    k.gantt(ws, 'J19', 'Task network: bars start at your start days', tag, R['net'].rng(0), R['net'].rng(3), R['net'].rng(1), size=(520, 290))

def add(k):
    """Charts on the worked tabs, then the Exercise, Exercise chart, Solution, Solution filled and Solution chart tabs."""
    cs, kn, ba, nw, cp = k.ws('Cost and screen'), k.ws('Kano'), k.ws('Baseline'), k.ws('Network'), k.ws('Capability')
    k.col_chart(cs, 'H3', 'Cost of poor quality by category ($)', 'Cost and screen', '$A$4:$A$7', '$B$4:$B$7', name='Cost $', yt='$', size=(480, 280), yfmt='#,##0', ymin=0)
    k.sorted_bar(cs, 'H19', 'Annual saving by project, highest first ($)', 'Cost and screen', 'A', 'D', 13, [x[0] for x in D.CAND_SAV], [x[1] * x[2] for x in D.CAND_SAV], name='Saving $', size=(480, 280), yfmt='#,##0')
    k.multi_chart(kn, 'A12', 'Kano answers by feature (count of the 50 customers)', 'Kano', '$A$4:$A$%d' % (3 + len(D.KANO_ITEMS)), [(nm, '$%s$4:$%s$%d' % (c_, c_, 3 + len(D.KANO_ITEMS)), col) for nm, c_, col in [('Must-be', 'B', INKC), ('One-dim.', 'C', GOLD), ('Attractive', 'D', '#4E7D4E'), ('Indifferent', 'E', GREY), ('Reverse', 'F', RED)]], kind='bar', subtype='stacked', yt='Customers', size=(700, 340))
    k.limit_chart(ba, 'G3', 'Days from order to release, with the mean and the target', 'Baseline', 'A', 'B', 4, [float(v) for v in D.REL], [('Mean', 'Baseline!$E$4', D.REL_MEAN, GOLD, 'solid'), ('Target', 'Baseline!$E$8', D.TARGET, GREY, 'dash')], xt='Order', yt='Days', size=(620, 310))
    k.gantt(nw, 'G3', 'Labelling pilot: bars start at the start day', 'Network', '$A$4:$A$10', '$C$4:$C$10', '$B$4:$B$10', size=(560, 300))
    k.limit_chart(cp, 'G10', 'Carton weight against the limits', 'Capability', 'A', 'B', 4, [float(v) for v in D.CW], [('Upper limit', 'Capability!$E$4', D.USL_W, GREY, 'dash'), ('Mean', 'Capability!$E$5', D.cm, GOLD, 'solid'), ('Lower limit', 'Capability!$E$3', D.LSL_W, GREY, 'dash')], hi=('Capability!$E$4', D.USL_W), lo=('Capability!$E$3', D.LSL_W), xt='Carton', yt='kg', size=(620, 320))
    return build(k, exercise, charts, 'Take the project with the quickest payback only if its saving is real: check that the 30 percent cut in late pickups is a measured cause, not an assumption, and that finance will recognise the saving. Do not commit the late-pickup saving before the baseline of 20 orders is checked against the 2.6-day target, and do not quote Cp without saying the weights sit off centre (Cpk is lower).', 'Define: packing line')
