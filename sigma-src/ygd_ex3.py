"""Green Analyze workbook: charts for the worked tabs, then an Exercise (a slitter line, new data), Exercise chart, Solution and Solution chart. Original wording, invented data."""
import statistics as st
import numpy as np
import scipy.stats as ss
from greenxl import Ans, build, GOLD, INKC, GREY, RED
import ygd3 as D

_r = np.random.default_rng(303)
XSP = [round(float(x), 1) for x in _r.uniform(60, 90, 14)]; XRJ = [round(float(1.0 + 0.09 * (s - 60) + _r.normal(0, 0.45)), 2) for s in XSP]
XOLD = [round(float(x), 1) for x in _r.normal(32, 5, 12)]; XNEW = [round(float(x), 1) for x in _r.normal(25, 4, 12)]
XTARGET = 94.0; XLINES = [('Line 1', 91.0, 900.0), ('Line 2', 95.2, 1200.0), ('Line 3', 89.5, 700.0)]; XCAUSES = [('Edge trim', 64), ('Coil end crop', 41), ('Surface defects', 27), ('Handling damage', 12), ('Other', 6)]; XCT = sum(v for _, v in XCAUSES)
lr = ss.linregress(XSP, XRJ); XPS = 80.0; tt = ss.ttest_ind(XOLD, XNEW, equal_var=False); lost = [max(0.0, (XTARGET - y) / 100 * o) for _, y, o in XLINES]
assert lr.rvalue > 0.75 and tt.pvalue < 0.05

def exercise(xs_):
    reg = xs_.table(2, 0, 'Reject rate against speed', ['Speed m/min', 'Reject %'], [[s, r] for s, r in zip(XSP, XRJ)], fmts={0: '1', 1: '2'})
    test = xs_.table(2, 3, 'Bearing change times, minutes', ['Old', 'New'], [[a, b] for a, b in zip(XOLD, XNEW)], fmts={0: '1', 1: '1'})
    means = xs_.table(17, 3, 'Group means', ['Group', 'Mean'], [['Old', Ans(st.mean(XOLD), 'AVERAGE of the old times.', '2', f=lambda r: '=AVERAGE(%s)' % test.rng(0))], ['New', Ans(st.mean(XNEW), 'AVERAGE of the new times.', '2', f=lambda r: '=AVERAGE(%s)' % test.rng(1))]])
    GT, GS = '$M$27', '$M$28'
    gap = xs_.table(2, 6, 'Yield gap (target in the given figures)', ['Line', 'Yield %', 'Monthly t', 'Tonnes lost'], [[n, y, o, Ans(l, 'MAX(0, (target - yield) / 100 x monthly tonnes).', '1', f=lambda r: '=MAX(0,(%s-H%d)/100*I%d)' % (GT, r, r))] for (n, y, o), l in zip(XLINES, lost)], fmts={1: '1', 2: 'int'})
    causes = xs_.table(9, 6, 'Scrap causes, tonnes', ['Cause', 'Tonnes', 'Cumulative'], [[n, v, Ans(sum(x[1] for x in XCAUSES[:i + 1]) / XCT, 'Running total of tonnes / total (%d).' % XCT, 'pct', f=lambda r: '=SUM($H$12:H%d)/SUM($H$12:$H$16)' % r)] for i, (n, v) in enumerate(XCAUSES)])
    q = xs_.questions(2, 11, 'Answers', [('Slope (reject % per m/min)', Ans(lr.slope, 'SLOPE(reject, speed).', '3', f=lambda r: '=SLOPE(%s,%s)' % (reg.rng(1), reg.rng(0)))), ('Intercept', Ans(lr.intercept, 'INTERCEPT(reject, speed).', '3', f=lambda r: '=INTERCEPT(%s,%s)' % (reg.rng(1), reg.rng(0)))), ('Correlation r', Ans(lr.rvalue, 'CORREL.', '3', f=lambda r: '=CORREL(%s,%s)' % (reg.rng(0), reg.rng(1)))), ('R-squared', Ans(lr.rvalue ** 2, 'RSQ.', '3', f=lambda r: '=RSQ(%s,%s)' % (reg.rng(1), reg.rng(0)))),
        ('Predicted reject % at the speed below', Ans(lr.intercept + lr.slope * XPS, 'Intercept + slope x the speed below. Inside the data range (60 to 90).', '2', f=lambda r: '=M6+M5*%s' % GS)), ('Difference, old minus new (min)', Ans(st.mean(XOLD) - st.mean(XNEW), 'Old mean - new mean.', '2', f=lambda r: '=E20-E21')),
        ('Welch t-test p-value (two-tailed)', Ans(float(tt.pvalue), 'T.TEST(old, new, 2, 3).', '4', f=lambda r: '=T.TEST(%s,%s,2,3)' % (test.rng(0), test.rng(1)))), ('Total yield gap (t a month)', Ans(sum(lost), 'Sum of the tonnes lost.', '1', f=lambda r: '=SUM($J$5:$J$7)')), ('Share of scrap from the top two causes (%)', Ans(100 * (64 + 41) / XCT, '(64 + 41) / 150 x 100.', '1', f=lambda r: '=100*($H$12+$H$13)/SUM($H$12:$H$16)'))])
    xs_.given(25, 11, 'Figures given in the questions', [('Target yield (%)', XTARGET, 'int'), ('Speed to predict at (m/min)', XPS, 'int')])
    xs_.box(14, 11, 'The test says the new method is faster. What else would you check before you standardise it, and what would you not conclude from the p-value alone? (3 to 4 sentences)', 2, 6)
    return dict(reg=reg, test=test, means=means, gap=gap, causes=causes, q=q)
exercise.widths = {'A:B': 11, 'C:C': 3, 'D:E': 11, 'F:F': 3, 'G:G': 18, 'H:J': 11, 'K:K': 3, 'L:L': 46, 'M:M': 12}

def charts(k, ws, R, tag):
    k.scatter(ws, 'A4', 'Reject rate against line speed (given data)', tag, R['reg'].rng(0), R['reg'].rng(1), xt='Speed (m/min)', yt='Reject %', size=(520, 290))
    k.col_chart(ws, 'J4', 'Mean change time by method (your answers, min)', tag, R['means'].rng(0), R['means'].rng(1), name='Minutes', yt='Minutes', size=(520, 290), yfmt='0.0', ymin=0)
    k.col_chart(ws, 'A19', 'Tonnes lost against the 94% target (your answers)', tag, R['gap'].rng(0), R['gap'].rng(3), name='Tonnes', yt='Tonnes a month', size=(520, 290), yfmt='0', ymin=0)
    k.pareto(ws, 'J19', 'Scrap causes, with your cumulative line', tag, R['causes'].rng(0), R['causes'].rng(1), R['causes'].rng(2), yt='Tonnes', size=(520, 290))

def add(k):
    mv, rg, pw, ts, gp = k.ws('Multi-vari'), k.ws('Regression'), k.ws('Power'), k.ws('Tests'), k.ws('Gap')
    k.col_chart(mv, 'G15', 'Where the thickness variation comes from (% of total sum of squares)', 'Multi-vari', '$G$10:$G$13', '$H$10:$H$13', name='% of total', yt='%', size=(520, 290), yfmt='0', ymin=0)
    k.scatter(rg, 'F3', 'Reject rate against line speed, with fitted line', 'Regression', '$A$4:$A$23', '$B$4:$B$23', xt='Speed (m/min)', yt='Reject %', size=(560, 330))
    k.line_chart(pw, 'D3', 'Power of the t test rises with the sample per group', 'Power', '$A$7:$A$%d' % (6 + len(D.NS)), [('Power', '$B$7:$B$%d' % (6 + len(D.NS)), INKC, False, True)], xt='Per group', yt='Power', size=(520, 300), yfmt='0.0', ymin=0, ymax=1)
    k.col_chart(ts, 'H16', 'Mean change time, old and new bearing (min)', 'Tests', '$H$3:$H$4', '$I$3:$I$4', name='Minutes', yt='Minutes', size=(480, 280), yfmt='0.0', ymin=0)
    n = len(D.CAUSES); gp.write('C12', 'Cumulative', k.H)
    tot = sum(v for _, v in D.CAUSES); cu = 0
    for i, (c_, v) in enumerate(D.CAUSES): cu += v; gp.write_formula(12 + i, 2, '=SUM($B$13:B%d)/SUM($B$13:$B$%d)' % (13 + i, 12 + n), k.P, cu / tot)
    k.pareto(gp, 'G3', 'Scrap causes, with the cumulative line', 'Gap', '$A$13:$A$%d' % (12 + n), '$B$13:$B$%d' % (12 + n), '$C$13:$C$%d' % (12 + n), yt='Tonnes', size=(520, 290))
    k.col_chart(gp, 'G19', 'Tonnes lost a month against the yield target, by line', 'Gap', '$A$6:$A$9', '$D$6:$D$9', name='Tonnes', yt='Tonnes', size=(520, 280), yfmt='0', ymin=0)
    return build(k, exercise, charts, 'The new method is faster on average and the p-value is small, but 12 changes per method is a small sample. Before standardising check that the two groups were done by comparable crews on comparable bearings, and measure the new time again for a month. The p-value says the difference is unlikely to be chance; it does not say how large or how durable the gain is. Do not extend the regression line beyond 90 m/min.', 'Analyze: slitter line')
