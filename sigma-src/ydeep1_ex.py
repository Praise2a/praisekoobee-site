"""Basic quality tools workbook: Exercise on its own data (an extrusion line), Exercise chart, Solution and Solution chart. Original wording, invented data."""
import statistics as st
import numpy as np
from greenxl import Ans, build, GOLD, INKC, GREY, RED

_r = np.random.default_rng(171)
XC = [('Short shot', 41), ('Flash', 27), ('Sink mark', 14), ('Burn mark', 11), ('Warp', 7)]; XT = sum(v for _, v in XC)
XTH = [round(float(v), 2) for v in _r.normal(2.50, 0.06, 20)]; XTH[6] = 2.71; XTH[13] = 2.69; XLSL, XUSL = 2.30, 2.65
XTEMP = [182, 186, 190, 194, 198, 202, 206, 210, 214, 218]; XGL = [round(float(61 - 0.35 * (t - 182) + _r.normal(0, 1.4)), 1) for t in XTEMP]
XRATE = [round(float(v), 1) for v in _r.normal(6.0, 0.5, 16)]; XRATE[10:] = [round(float(v), 1) for v in _r.normal(7.2, 0.4, 6)]
xm = st.mean(XTH); xout = sum(1 for v in XTH if v > XUSL or v < XLSL)
slope, icpt = np.polyfit(XTEMP, XGL, 1); rr = float(np.corrcoef(XTEMP, XGL)[0, 1]); med = st.median(XRATE)
def _lrun(vals, m):
    best = cur = 0; side = 0
    for v in vals:
        s = 1 if v > m else (-1 if v < m else 0)
        if s and s == side: cur += 1
        else: cur = 1 if s else 0; side = s
        best = max(best, cur)
    return best
LR = _lrun(XRATE, med)
assert xout == 2 and rr < -0.9 and LR >= 5

def exercise(xs_):
    cum = [sum(v for _, v in XC[:i + 1]) / XT for i in range(len(XC))]
    par = xs_.table(2, 0, 'Defects, one week', ['Defect', 'Count', 'Running total'], [[n, v, Ans(cum[i], 'Running total of counts / total (%d).' % XT, 'pct', f=lambda r: '=SUM($B$5:B%d)/SUM($B$5:$B$9)' % r)] for i, (n, v) in enumerate(XC)], fmts={1: 'int'})
    th = xs_.table(2, 4, 'Wall, mm', ['Reading', 'mm'], [[i + 1, v] for i, v in enumerate(XTH)], fmts={1: '2'})
    gl = xs_.table(2, 7, 'Temperature, gloss', ['Temp C', 'Gloss'], [[t, g] for t, g in zip(XTEMP, XGL)], fmts={0: 'int', 1: '1'})
    rt = xs_.table(15, 7, 'Daily rate, %', ['Day', 'Rate'], [[i + 1, v] for i, v in enumerate(XRATE)], fmts={1: '1'})
    q = xs_.questions(2, 10, 'Answers', [('Share of defects from the top two types (%)', Ans(100 * (41 + 27) / XT, '(41 + 27) / 100 x 100.', '1', f=lambda r: '=100*($B$5+$B$6)/SUM($B$5:$B$9)')), ('Types needed to reach 80%', Ans(3, 'Running totals: 41, 68, 82. The third passes 80%.', 'int', f=lambda r: '=MATCH(TRUE,INDEX($C$5:$C$9>=0.8,0),0)')), ('Mean wall thickness (mm)', Ans(xm, 'AVERAGE of the 20 readings.', '3', f=lambda r: '=AVERAGE(%s)' % th.rng(1))),
        ('Readings outside 2.30 to 2.65 mm', Ans(xout, 'COUNTIF above the upper limit plus COUNTIF below the lower limit.', 'int', f=lambda r: '=COUNTIF(%s,">"&$L$24)+COUNTIF(%s,"<"&$L$25)' % (th.rng(1), th.rng(1)))), ('Slope of gloss against temperature', Ans(float(slope), 'SLOPE(gloss, temperature).', '3', f=lambda r: '=SLOPE(%s,%s)' % (gl.rng(1), gl.rng(0)))), ('Correlation r', Ans(rr, 'CORREL(temperature, gloss).', '3', f=lambda r: '=CORREL(%s,%s)' % (gl.rng(0), gl.rng(1)))), ('Median daily defect rate (%)', Ans(med, 'MEDIAN of the 16 days.', '2', f=lambda r: '=MEDIAN(%s)' % rt.rng(1))),
        ('Longest run on one side of the median', Ans(LR, 'Count consecutive days all above or all below the median.', 'int', f=lambda r: '=MAX($O$18:$O$33)'))])
    xs_.ws.write(23, 10, 'Upper limit, mm (given)', xs_.k.H); xs_.ws.write(23, 11, XUSL, xs_.k.B); xs_.ws.write(24, 10, 'Lower limit, mm (given)', xs_.k.H); xs_.ws.write(24, 11, XLSL, xs_.k.B)
    if xs_.fill:   # working columns for the longest run: side of the median, then the run length so far
        k_, w_ = xs_.k, xs_.ws; w_.write(16, 13, 'Side of median', k_.H); w_.write(16, 14, 'Run so far', k_.H); sd, rn = 0, 0
        for i, v in enumerate(XRATE):
            s_ = 1 if v > med else (-1 if v < med else 0); rn = (rn + 1 if (s_ and s_ == sd) else (1 if s_ else 0)); sd = s_; r_ = 18 + i
            w_.write_formula(17 + i, 13, '=IF(I%d>$L$11,1,IF(I%d<$L$11,-1,0))' % (r_, r_), k_.B, s_)
            w_.write_formula(17 + i, 14, ('=IF(N%d=0,0,1)' % r_) if i == 0 else '=IF(N%d=0,0,IF(N%d=N%d,O%d+1,1))' % (r_, r_, r_ - 1, r_ - 1), k_.B, rn)
    xs_.box(13, 10, 'Where would you start, what would you check about the data first, and which tool comes next? (4 to 5 sentences)', 2, 6)
    return dict(par=par, th=th, gl=gl, rt=rt, q=q)
exercise.widths = {'A:A': 16, 'B:C': 11, 'D:D': 3, 'E:F': 10, 'G:G': 3, 'H:I': 11, 'J:J': 3, 'K:K': 44, 'L:L': 12, 'N:O': 14}

def charts(k, ws, R, tag):
    fill = tag != 'Exercise'; p, th, gl, rt, q = R['par'], R['th'], R['gl'], R['rt'], R['q']
    k.pareto(ws, 'A4', 'Defects, with your running total', tag, p.rng(0), p.rng(1), p.rng(2), yt='Count', size=(520, 290))
    k.limit_chart(ws, 'J4', 'Wall thickness against the limits, with your mean', tag, th.L(0), th.L(1), th.r0, XTH, [('Upper limit', "'%s'!$L$24" % tag, XUSL, GREY, 'dash'), ('Mean', q.cell(2, 1), xm if fill else None, GOLD, 'solid'), ('Lower limit', "'%s'!$L$25" % tag, XLSL, GREY, 'dash')], hi=("'%s'!$L$24" % tag, XUSL), lo=("'%s'!$L$25" % tag, XLSL), xt='Reading', yt='mm', yfmt='0.00', size=(520, 290))
    k.scatter(ws, 'A19', 'Gloss against oven temperature, with fitted line', tag, gl.rng(0), gl.rng(1), xt='Temperature C', yt='Gloss', size=(520, 290))
    k.limit_chart(ws, 'J19', 'Daily defect rate with your median', tag, rt.L(0), rt.L(1), rt.r0, XRATE, [('Median', q.cell(6, 1), med if fill else None, GOLD, 'solid')], xt='Day', yt='%', size=(520, 290))

def add(k):
    return build(k, exercise, charts, 'Short shot is 41 of 100 defects and short shot plus flash is 68, so start with short shot. Two thickness readings (7 and 14) are above the 2.65 mm limit, so check the die and the take-off speed on those. Gloss falls about 0.31 per degree, which is a strong straight-line relation, so check that the oven set point is what the thermocouple reads before touching the recipe. The daily rate steps up from day 11 and stays up, which points to a change on that day rather than random variation: ask what changed. Next tool: a fishbone for short shot, then a check sheet by shift.', 'Extrusion line')
