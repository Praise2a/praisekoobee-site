"""Green Measure workbook: charts for the worked tabs, then an Exercise (a coating line, new data), Exercise chart, Solution and Solution chart. Original wording, invented data."""
import math, statistics as st
import numpy as np
from greenxl import Ans, build, GOLD, INKC, GREY, RED
import ygd2 as D

_r = np.random.default_rng(202)
XW = [round(float(x), 1) for x in _r.normal(48.0, 1.6, 30)]; XW[17] = 55.8
XSUB = [[round(float(x), 2) for x in _r.normal(25.05 + (0.30 if i == 13 else 0), 0.12, 4)] for i in range(20)]; XLSL, XUSL = 24.6, 25.4
XPDEF, XSPL, XLAM = 0.02, 8, 0.7; XZ, XSD, XE, XP, XEP = 1.96, 1.5, 0.4, 0.08, 0.03
q1, q2, q3 = [float(np.percentile(XW, q)) for q in (25, 50, 75)]; iqr = q3 - q1; lof, upf = q1 - 1.5 * iqr, q3 + 1.5 * iqr; nout = sum(1 for x in XW if x < lof or x > upf)
xbs = [st.mean(s) for s in XSUB]; rgs = [max(s) - min(s) for s in XSUB]; gm = st.mean(xbs); rbar = st.mean(rgs); A2, D2_ = 0.729, 2.059
ucl, lcl = gm + A2 * rbar, gm - A2 * rbar; sdw = rbar / D2_; cp = (XUSL - XLSL) / (6 * sdw); cpk = min(XUSL - gm, gm - XLSL) / (3 * sdw)
nmean = math.ceil((XZ * XSD / XE) ** 2); nprop = math.ceil(XZ ** 2 * XP * (1 - XP) / XEP ** 2)
assert nout == 1 and any(x > ucl or x < lcl for x in xbs), (nout, ucl, lcl, [round(x, 2) for x in xbs])

def exercise(xs_):
    fill = xs_.fill; k = xs_.k
    w = xs_.table(2, 0, 'Coil weights, tonnes', ['Coil', 'Tonnes'], [[i + 1, v] for i, v in enumerate(XW)], fmts={1: '1'})
    sub = xs_.table(2, 3, 'Subgroups of 4 carton weights, kg', ['Subgroup', 'x1', 'x2', 'x3', 'x4', 'Mean', 'Range'], [[i + 1] + s + [Ans(xbs[i], 'AVERAGE of the four weights.', '3', f=lambda r: '=AVERAGE(E%d:H%d)' % (r, r)), Ans(rgs[i], 'Largest minus smallest of the four.', '3', f=lambda r: '=MAX(E%d:H%d)-MIN(E%d:H%d)' % (r, r, r, r))] for i, s in enumerate(XSUB)], fmts={1: '2', 2: '2', 3: '2', 4: '2'})
    ws = xs_.ws
    ws.write(2, 11, 'Given', k.H); ws.write(2, 12, '', k.H)
    for j, (lab, v) in enumerate([('z for 95% confidence', XZ), ('Standard deviation estimate (t)', XSD), ('Allowed error for the mean (t)', XE), ('Expected proportion damaged', XP), ('Allowed error for the proportion', XEP), ('Defect rate per splice', XPDEF), ('Splices in a week', XSPL), ('Average defects per part', XLAM), ('Lower / upper limit (kg)', XLSL), ('', XUSL)]):
        ws.write(3 + j, 11, lab, k.B); ws.write(3 + j, 12, v, k.B)
    q = xs_.questions(15, 11, 'Answers', [('Q1 of the coil weights', Ans(q1, 'QUARTILE(range, 1).', '2', f=lambda r: '=QUARTILE(%s,1)' % w.rng(1))), ('Median', Ans(q2, 'MEDIAN.', '2', f=lambda r: '=MEDIAN(%s)' % w.rng(1))), ('Q3', Ans(q3, 'QUARTILE(range, 3).', '2', f=lambda r: '=QUARTILE(%s,3)' % w.rng(1))), ('IQR', Ans(iqr, 'Q3 - Q1.', '2', f=lambda r: '=M20-M18')), ('Lower fence', Ans(lof, 'Q1 - 1.5 x IQR.', '2', f=lambda r: '=M18-1.5*M21')), ('Upper fence', Ans(upf, 'Q3 + 1.5 x IQR.', '2', f=lambda r: '=M20+1.5*M21')), ('Coils outside the fences', Ans(nout, 'Count the weights beyond a fence.', 'int', f=lambda r: '=COUNTIF(%s,"<"&M22)+COUNTIF(%s,">"&M23)' % (w.rng(1), w.rng(1)))),
        ('Sample size for the mean', Ans(nmean, 'ROUNDUP((z x sd / error)^2) = (1.96 x 1.5 / 0.4)^2, rounded up.', 'int', f=lambda r: '=ROUNDUP((M4*M5/M6)^2,0)')), ('Sample size for the proportion', Ans(nprop, 'ROUNDUP(z^2 x p x (1 - p) / error^2).', 'int', f=lambda r: '=ROUNDUP(M4^2*M7*(1-M7)/M8^2,0)')),
        ('P(at least one defect in a week)', Ans(1 - (1 - XPDEF) ** XSPL, '1 - (1 - 0.02)^8.', '3', f=lambda r: '=1-(1-M9)^M10')), ('P(a part has no defects), Poisson', Ans(math.exp(-XLAM), 'EXP(-0.7).', '3', f=lambda r: '=EXP(-M11)')),
        ('Grand mean of the subgroup means (kg)', Ans(gm, 'AVERAGE of the 20 subgroup means.', '3', f=lambda r: '=AVERAGE(%s)' % sub.rng(5))), ('Average range R-bar (kg)', Ans(rbar, 'AVERAGE of the 20 ranges.', '3', f=lambda r: '=AVERAGE(%s)' % sub.rng(6))), ('X-bar UCL (kg)', Ans(ucl, 'Grand mean + A2 x R-bar, with A2 = 0.729 for subgroups of 4.', '3', f=lambda r: '=M29+0.729*M30')), ('X-bar LCL (kg)', Ans(lcl, 'Grand mean - A2 x R-bar.', '3', f=lambda r: '=M29-0.729*M30')),
        ('Within-subgroup standard deviation (kg)', Ans(sdw, 'R-bar / d2, with d2 = 2.059 for subgroups of 4.', '3', f=lambda r: '=M30/2.059')), ('Cp', Ans(cp, '(USL - LSL) / (6 x within sd).', '2', f=lambda r: '=(M13-M12)/(6*M33)')), ('Cpk', Ans(cpk, 'The smaller of (USL - mean) and (mean - LSL), over 3 x within sd.', '2', f=lambda r: '=MIN(M13-M29,M29-M12)/(3*M33)'))])
    xs_.box(36, 11, 'The X-bar chart shows a subgroup outside the limits. What do you do before quoting Cpk, and why? (3 to 4 sentences)', 2, 6)
    return dict(w=w, sub=sub, q=q, fill=fill)
exercise.widths = {'A:B': 9, 'C:C': 3, 'D:D': 9, 'E:J': 9, 'K:K': 3, 'L:L': 50, 'M:M': 12}

def charts(k, ws, R, tag):
    fill = tag != 'Exercise'; w, q, sub = R['w'], R['q'], R['sub']; c = lambda i: q.cell(i, 1)
    k.limit_chart(ws, 'A4', 'Coil weights with your quartiles and fences (outliers in red)', tag, w.L(0), w.L(1), w.r0, XW, [('Upper fence', c(5), upf if fill else None, GREY, 'dash'), ('Q3', c(2), q3 if fill else None, GOLD, 'dash'), ('Median', c(1), q2 if fill else None, GOLD, 'solid'), ('Q1', c(0), q1 if fill else None, GOLD, 'dash'), ('Lower fence', c(4), lof if fill else None, GREY, 'dash')], hi=(c(5), upf if fill else None), lo=(c(4), lof if fill else None), xt='Coil', yt='Tonnes', size=(520, 300), signals=not fill, ymin=40, ymax=60)
    k.ctrl_chart(ws, 'J4', 'X-bar chart of your subgroup means', tag, sub.L(0), sub.L(5), sub.r0, [x if fill else None for x in xbs], c(11), c(13), c(14), gm if fill else None, ucl if fill else None, lcl if fill else None, xt='Subgroup', yt='kg', size=(520, 300))
    k.col_chart(ws, 'A21', 'Subgroup ranges (your answers, kg)', tag, sub.rng(0), sub.rng(6), name='Range', yt='kg', size=(520, 280), yfmt='0.00', ymin=0)

GAGE = None
from xlkit import _col as _c_
def add(k):
    pr, sz, gg, cap = k.ws('Probability'), k.ws('Sample size'), k.ws('Gage R&R'), k.ws('Capability'); Rr = D.R
    k.multi_chart(pr, 'E3', 'Spread of the sample mean falls as the sample grows', 'Probability', '$A$12:$A$14', [('Simulated', '$B$12:$B$14', GOLD), ('Theory', '$C$12:$C$14', INKC)], yt='Std dev of means', size=(480, 290), yfmt='0.00')
    k.limit_chart(sz, 'J3', 'Coil weights with quartiles and fences (outliers in red)', 'Sample size', 'D', 'E', 4, [float(v) for v in D.WT], [('Upper fence', "'Sample size'!$H$8", D.UPF, GREY, 'dash'), ('Q3', "'Sample size'!$H$5", D.Q3, GOLD, 'dash'), ('Median', "'Sample size'!$H$4", D.MED, GOLD, 'solid'), ('Q1', "'Sample size'!$H$3", D.Q1, GOLD, 'dash'), ('Lower fence', "'Sample size'!$H$7", D.LOF, GREY, 'dash')], hi=("'Sample size'!$H$8", D.UPF), lo=("'Sample size'!$H$7", D.LOF), xt='Coil', yt='Tonnes', size=(620, 320), ymin=44, ymax=60)
    G_ = GAGE; _r0 = G_['comp_row0'] + 1; _cn = _c_(G_['comp_names_col']); _cv = _c_(G_['pctsv_col'])
    k.col_chart(gg, 'N3', 'Where the variation comes from (percent of study variation)', 'Gage R&R', '$%s$%d:$%s$%d' % (_cn, _r0, _cn, _r0 + 5), '$%s$%d:$%s$%d' % (_cv, _r0, _cv, _r0 + 5), name='% study var', yt='%', size=(640, 290), yfmt='0', ymin=0)
    cap.write('M3', 'X-bar centre line', k.H); cap.write_formula('N3', '=K8', k.N4, D.GM); cap.write('M4', 'X-bar UCL (A2 = 0.577)', k.H); cap.write_formula('N4', '=K8+0.577*K5', k.N4, D.GM + 0.577 * D.RBAR); cap.write('M5', 'X-bar LCL', k.H); cap.write_formula('N5', '=K8-0.577*K5', k.N4, D.GM - 0.577 * D.RBAR)
    cap.write('M6', 'R chart UCL (D4 = 2.114)', k.H); cap.write_formula('N6', '=2.114*K5', k.N4, 2.114 * D.RBAR); cap.set_column('M:M', 26); cap.set_column('N:N', 12)
    k.ctrl_chart(cap, 'P3', 'X-bar chart: 25 subgroups of 5', 'Capability', 'A', 'G', 4, [float(v) for v in D.XB], 'Capability!$N$3', 'Capability!$N$4', 'Capability!$N$5', D.GM, D.GM + 0.577 * D.RBAR, D.GM - 0.577 * D.RBAR, xt='Subgroup', yt='mm', size=(620, 300))
    k.limit_chart(cap, 'P19', 'Range chart', 'Capability', 'A', 'H', 4, [float(v) for v in D.RG], [('UCL', 'Capability!$N$6', 2.114 * D.RBAR, GREY, 'dash'), ('R-bar', 'Capability!$K$5', D.RBAR, GOLD, 'solid')], hi=('Capability!$N$6', 2.114 * D.RBAR), xt='Subgroup', yt='mm', size=(620, 280), ymin=0)
    return build(k, exercise, charts, 'Subgroup 14 is above the X-bar upper limit, so the process is not in statistical control and Cpk is not a prediction yet. Find out what happened to subgroup 14 (a new reel, a changed setting, a gauge fault) and fix or exclude it with a reason before quoting Cp and Cpk. The coil weight of 55.8 t is an outlier by the fences but may be a real heavy coil, so check the weighbridge ticket before removing it.', 'Measure: coating line')
