"""Green Improve, Control and Overview workbooks: charts for the worked tabs, then an Exercise (new data), Exercise chart, Solution and Solution chart for each. Original wording, invented data."""
import statistics as st
import math
import numpy as np
import scipy.stats as ss
from greenxl import Ans, build, GOLD, INKC, GREY, RED
import ygd4 as D4, ygd5 as D5, ygd6 as D6


def more_steps(k, n0, lines):
    s = k.ws('Steps'); W = k.W
    for i, t in enumerate(lines): s.write(2 + n0 + i, 0, n0 + i + 1); s.write(2 + n0 + i, 1, t, W)

EX_STEPS = ['Exercise: new data for you to work. White cells are given, yellow cells are yours.', 'Exercise chart: the charts fill in as you type your answers.', 'Solution: every answer with how it is worked, then Solution filled and Solution chart show the finished sheet.']

# ------------------------------------------------------------------ IMPROVE
_ri = np.random.default_rng(451)
_TRUE = lambda a, b: 5.0 - 0.9 * a - 1.4 * b + 0.5 * a * b
IRUNS = [(-1, -1), (1, -1), (-1, 1), (1, 1)]
IY = [[round(float(_TRUE(a, b) + _ri.normal(0, 0.3)), 2) for _ in range(2)] for a, b in IRUNS]
IYM = [(r[0] + r[1]) / 2 for r in IY]
EA = (IYM[1] + IYM[3] - IYM[0] - IYM[2]) / 2; EB = (IYM[2] + IYM[3] - IYM[0] - IYM[1]) / 2; EAB = (IYM[0] + IYM[3] - IYM[1] - IYM[2]) / 2
IPB = [round(float(x), 1) for x in _ri.normal(86.0, 0.8, 5)]; IPA = [round(float(x), 1) for x in _ri.normal(88.6, 0.8, 5)]; ICB = [round(float(x), 1) for x in _ri.normal(86.3, 0.8, 5)]; ICA = [round(float(x), 1) for x in _ri.normal(86.9, 0.8, 5)]
IDID = (st.mean(IPA) - st.mean(IPB)) - (st.mean(ICA) - st.mean(ICB)); ITON, IMAR, ICOST = 3500, 120.0, 60000
ISAVE = IDID / 100 * ITON * IMAR * 12; IPAY = ICOST / (ISAVE / 12)
IEL = [('Fetch the new roll cores', 7, 'Internal'), ('Preheat the sealing bar', 10, 'Internal'), ('Remove the old knife set', 12, 'Internal'), ('Fit and align the knife set', 18, 'Internal'), ('Adjust the web guides', 14, 'Internal'), ('Run the first rolls and check', 9, 'Internal')]
ITODAY = sum(m for _, m, _ in IEL)
IKAN = dict(dem=90, lead=0.4, safe=0.2, cont=12); ICARDS = math.ceil(IKAN['dem'] * IKAN['lead'] * (1 + IKAN['safe']) / IKAN['cont'])
IRPN = [('Wrong knife set fitted', 8, 4, 3), ('Guide left unlocked', 6, 5, 4), ('Core fed backwards', 7, 3, 5)]
assert EB < -1.0 and abs(EAB) > 0.2 and IDID > 1.5 and ICARDS == 4 and IPAY < 24

def ex_improve(xs_):
    des = xs_.table(2, 0, 'Scrap % by run', ['Run', 'Speed A', 'Temp B', 'Rep 1', 'Rep 2'], [[i + 1, a, b, IY[i][0], IY[i][1]] for i, (a, b) in enumerate(IRUNS)], fmts={3: '2', 4: '2'})
    eff = xs_.table(9, 0, 'Effects on scrap (points)', ['Effect', 'Value'], [['A (speed)', Ans(EA, 'Mean of the two high-A runs minus the mean of the two low-A runs. Use the run means.', '2', f=lambda r: '=(AVERAGE(D6:E6)+AVERAGE(D8:E8)-AVERAGE(D5:E5)-AVERAGE(D7:E7))/2')], ['B (temperature)', Ans(EB, 'Mean of the high-B runs minus the low-B runs.', '2', f=lambda r: '=(AVERAGE(D7:E7)+AVERAGE(D8:E8)-AVERAGE(D5:E5)-AVERAGE(D6:E6))/2')], ['A x B', Ans(EAB, 'Mean of runs 1 and 4 minus the mean of runs 2 and 3.', '2', f=lambda r: '=(AVERAGE(D5:E5)+AVERAGE(D8:E8)-AVERAGE(D6:E6)-AVERAGE(D7:E7))/2')]])
    pil = xs_.table(15, 0, 'Weekly yield %', ['Week', 'Pilot before', 'Pilot after', 'Control before', 'Control after'], [[i + 1, IPB[i], IPA[i], ICB[i], ICA[i]] for i in range(5)], fmts={1: '1', 2: '1', 3: '1', 4: '1'})
    av = xs_.table(23, 0, 'Averages', ['Group', 'Mean'], [['Pilot before', Ans(st.mean(IPB), 'AVERAGE of the pilot-before column.', '2', f=lambda r: '=AVERAGE(%s)' % pil.rng(1))], ['Pilot after', Ans(st.mean(IPA), 'AVERAGE.', '2', f=lambda r: '=AVERAGE(%s)' % pil.rng(2))], ['Control before', Ans(st.mean(ICB), 'AVERAGE.', '2', f=lambda r: '=AVERAGE(%s)' % pil.rng(3))], ['Control after', Ans(st.mean(ICA), 'AVERAGE.', '2', f=lambda r: '=AVERAGE(%s)' % pil.rng(4))]])
    chg = xs_.table(2, 7, 'Changeover elements', ['Element', 'Minutes', 'Type'], [[n, m, t] for n, m, t in IEL])
    stop = xs_.table(11, 7, 'Stoppage, minutes', ['Stage', 'Minutes'], [['Today', Ans(ITODAY, 'Sum of all six elements, because all are internal today.', 'int', f=lambda r: '=SUM($I$5:$I$10)')], ['Fetch and preheat outside', Ans(ITODAY - 17, 'Fetching the cores (7) and preheating the bar (10) can be done while the line runs: 70 - 17.', 'int', f=lambda r: '=I14-$I$5-$I$6')], ['Add quick-release clamps (-6)', Ans(ITODAY - 17 - 6, 'Previous stage minus 6 minutes saved on the knife set.', 'int', f=lambda r: '=I15-6')]])
    rpn = xs_.table(17, 7, 'Risk priority numbers', ['Error', 'Severity', 'Occurrence', 'Detection', 'RPN today', 'RPN after'], [[n, s_, o, d, Ans(s_ * o * d, 'Severity x occurrence x detection.', 'int', f=lambda r: '=I%d*J%d*K%d' % (r, r, r)), Ans(s_ * 1 * 2, 'Severity x 1 x 2 after mistake-proofing.', 'int', f=lambda r: '=I%d*1*2' % r)] for n, s_, o, d in IRPN])
    given = xs_.table(2, 14, 'Given', ['Item', 'Value'], [['Tonnes a month', ITON], ['Margin $/t', IMAR], ['Rollout cost $', ICOST], ['Demand per hour', IKAN['dem']], ['Lead time, hours', IKAN['lead']], ['Safety allowance', IKAN['safe']], ['Container size', IKAN['cont']]], fmts={0: 'int'})
    q = xs_.questions(11, 14, 'Answers', [('Difference of differences (points)', Ans(IDID, '(Pilot after - pilot before) - (control after - control before).', '2', f=lambda r: '=($B$27-$B$26)-($B$29-$B$28)')), ('Annual saving ($)', Ans(ISAVE, 'Difference / 100 x tonnes x margin x 12.', 'int', f=lambda r: '=P14/100*P5*P6*12')), ('Payback (months)', Ans(IPAY, 'Rollout cost / (annual saving / 12).', '1', f=lambda r: '=P7/(P15/12)')), ('Kanban cards needed', Ans(ICARDS, 'ROUNDUP(demand x lead time x (1 + safety) / container size).', 'int', f=lambda r: '=ROUNDUP(P8*P9*(1+P10)/P11,0)'))])
    xs_.box(18, 14, 'The pilot improved by about 2.4 points, but the control line also moved by 0.9. What would you tell the plant manager about the size of the gain and how sure you are? (3 to 4 sentences)', 2, 5)
    return dict(des=des, eff=eff, pil=pil, av=av, chg=chg, stop=stop, rpn=rpn, q=q)
ex_improve.widths = {'A:A': 13, 'B:E': 11, 'F:G': 3, 'H:H': 28, 'I:L': 10, 'M:M': 10, 'N:N': 3, 'O:O': 40, 'P:P': 12}

def ch_improve(k, ws, R, tag):
    k.col_chart(ws, 'A4', 'Effect of each factor on scrap (your answers)', tag, R['eff'].rng(0), R['eff'].rng(1), name='Points', yt='Points of scrap', size=(520, 290), yfmt='0.00')
    k.col_chart(ws, 'J4', 'Average yield by group (your answers, %)', tag, R['av'].rng(0), R['av'].rng(1), name='Yield %', yt='%', size=(520, 290), yfmt='0.0', ymin=80)
    k.col_chart(ws, 'A19', 'Stoppage after each changeover stage (your answers, min)', tag, R['stop'].rng(0), R['stop'].rng(1), name='Minutes', yt='Minutes', size=(520, 290), yfmt='0', ymin=0)
    k.multi_chart(ws, 'J19', 'Risk priority number before and after (your answers)', tag, R['rpn'].rng(0), [('RPN today', R['rpn'].rng(4), INKC), ('RPN after', R['rpn'].rng(5), GOLD)], yt='RPN', size=(520, 290), yfmt='0')

def add_improve(k):
    e, p, c, kb = k.ws('Experiment'), k.ws('Pilot'), k.ws('Changeover'), k.ws('Kanban and RPN')
    k.col_chart(e, 'A15', 'Effect of each term on scrap (points)', 'Experiment', '$J$4:$J$10', '$K$4:$K$10', name='Effect', yt='Points', size=(520, 290), yfmt='0.00')
    k.col_chart(p, 'G3', 'Weekly yield averages, pilot and control (%)', 'Pilot', '$B$3:$E$3', '$B$11:$E$11', name='Yield %', yt='%', size=(520, 290), yfmt='0.0', ymin=80)
    k.col_chart(c, 'F3', 'Stoppage minutes at each stage', 'Changeover', '$A$11:$A$13', '$B$11:$B$13', name='Minutes', yt='Minutes', size=(520, 290), yfmt='0', ymin=0)
    k.multi_chart(kb, 'H3', 'Risk priority number before and after mistake-proofing', 'Kanban and RPN', '$A$10:$A$12', [('RPN today', '$E$10:$E$12', INKC), ('RPN after', '$F$10:$F$12', GOLD)], yt='RPN', size=(520, 290), yfmt='0')
    more_steps(k, 4, EX_STEPS)
    return build(k, ex_improve, ch_improve, 'The pilot gained about 2.6 points but the control line also rose by a little, so credit only the difference of differences (about 1.6 points). With five weeks per group that is an estimate, not a certainty: repeat the measurement for a month on the pilot line before you commit the rollout money, and check that the saving shows in the plant account, not only in the yield report.', 'Improve: film line')

# ------------------------------------------------------------------ CONTROL
_rc = np.random.default_rng(461)
CXS = np.round(np.array([_rc.normal(100.0 + (2.4 if g >= 13 else 0.0), 1.0, 4) for g in range(15)]), 1)
CXB = CXS.mean(axis=1); CRG = CXS.max(axis=1) - CXS.min(axis=1)
CGM = float(CXB[:12].mean()); CRB = float(CRG[:12].mean()); CA2, CD4 = 0.729, 2.282
CUX, CLX, CUR = CGM + CA2 * CRB, CGM - CA2 * CRB, CD4 * CRB
COUT = [i for i in range(15) if CXB[i] > CUX or CXB[i] < CLX]
CN = [380, 420, 400, 390, 410, 400, 385, 415, 400, 395, 405, 400, 420, 380, 400]
CRJ = [int(x) for x in _rc.binomial(CN, 0.03)]; CRJ[11] = int(CN[11] * 0.085)
CPB = sum(CRJ) / sum(CN); CPU = [CPB + 3 * math.sqrt(CPB * (1 - CPB) / n) for n in CN]; CPL = [max(0.0, CPB - 3 * math.sqrt(CPB * (1 - CPB) / n)) for n in CN]; CPP = [r / n for r, n in zip(CRJ, CN)]
CPLAN, CBRK, CCHG, CIDEAL, CTOT, CGOOD = 480, 52, 38, 0.9, 330.0, 318.0
CAV = (CPLAN - CBRK - CCHG) / CPLAN; CPF = CTOT / ((CPLAN - CBRK - CCHG) * CIDEAL); CQL = CGOOD / CTOT; COEE = CAV * CPF * CQL
assert len(COUT) >= 1 and COUT[0] >= 12 and max(CPP) > CPU[11] and 0.4 < COEE < 0.9

def ex_control(xs_):
    xb = xs_.table(2, 0, 'Pouch weight, g', ['Subgroup', 'x1', 'x2', 'x3', 'x4', 'Mean', 'Range'], [[i + 1, *[float(v) for v in CXS[i]], Ans(float(CXB[i]), 'AVERAGE of the four weights.', '2', f=lambda r: '=AVERAGE(B%d:E%d)' % (r, r)), Ans(float(CRG[i]), 'MAX - MIN of the four weights.', '2', f=lambda r: '=MAX(B%d:E%d)-MIN(B%d:E%d)' % (r, r, r, r))] for i in range(15)], fmts={1: '1', 2: '1', 3: '1', 4: '1'})
    pt = xs_.table(2, 8, 'Rejected pouches by day', ['Day', 'Pouches', 'Rejects', 'p', 'UCL', 'LCL'], [[i + 1, CN[i], CRJ[i], Ans(CPP[i], 'Rejects / pouches.', '4', f=lambda r: '=K%d/J%d' % (r, r)), Ans(CPU[i], 'p-bar + 3 x SQRT(p-bar x (1 - p-bar) / pouches).', '4', f=lambda r: '=$Q$11+3*SQRT($Q$11*(1-$Q$11)/J%d)' % r), Ans(CPL[i], 'p-bar - 3 x SQRT(...), but never below 0.', '4', f=lambda r: '=MAX(0,$Q$11-3*SQRT($Q$11*(1-$Q$11)/J%d))' % r)] for i in range(15)], fmts={1: 'int', 2: 'int'})
    given = xs_.table(20, 8, 'OEE inputs, one shift', ['Item', 'Value'], [['Planned minutes', CPLAN], ['Breakdown minutes', CBRK], ['Changeover minutes', CCHG], ['Ideal rate, t/hour', 54], ['Total made, t', CTOT], ['Good, t', CGOOD]], fmts={0: 'int'})
    oee = xs_.table(20, 11, 'OEE', ['Measure', 'Value'], [['Availability', Ans(CAV, '(Planned - breakdown - changeover) / planned.', 'pct', f=lambda r: '=(J23-J24-J25)/J23')], ['Performance', Ans(CPF, 'Total made / (run time in hours x 54 t per hour). Run time is planned minus breakdown minus changeover.', 'pct', f=lambda r: '=J27/((J23-J24-J25)/60*J26)')], ['Quality', Ans(CQL, 'Good / total made.', 'pct', f=lambda r: '=J28/J27')], ['OEE', Ans(COEE, 'Availability x performance x quality.', 'pct', f=lambda r: '=M23*M24*M25')]])
    q = xs_.questions(2, 15, 'Answers (limits from the first 12 subgroups)', [('Grand average (g)', Ans(CGM, 'AVERAGE of the first 12 subgroup means.', '3', f=lambda r: '=AVERAGE($F$5:$F$16)')), ('R-bar (g)', Ans(CRB, 'AVERAGE of the first 12 ranges.', '3', f=lambda r: '=AVERAGE($G$5:$G$16)')), ('UCL X-bar (g)', Ans(CUX, 'Grand average + 0.729 x R-bar.', '3', f=lambda r: '=Q5+0.729*Q6')), ('LCL X-bar (g)', Ans(CLX, 'Grand average - 0.729 x R-bar.', '3', f=lambda r: '=Q5-0.729*Q6')), ('UCL R (g)', Ans(CUR, '2.282 x R-bar.', '3', f=lambda r: '=2.282*Q6')),
        ('Subgroups outside the X-bar limits', Ans(len(COUT), 'Count the means above the UCL or below the LCL.', 'int', f=lambda r: '=COUNTIF($F$5:$F$19,">"&Q7)+COUNTIF($F$5:$F$19,"<"&Q8)')), ('p-bar (all 15 days)', Ans(CPB, 'Total rejects / total pouches.', '4', f=lambda r: '=SUM($K$5:$K$19)/SUM($J$5:$J$19)'))])
    xs_.box(12, 15, 'Subgroups 14 and 15 sit outside the limits. What would you do on the line in the next hour, and what would you not do? (3 to 4 sentences)', 2, 6)
    return dict(xb=xb, pt=pt, oee=oee, q=q)
ex_control.widths = {'A:A': 9, 'B:G': 8, 'H:H': 3, 'I:I': 20, 'J:K': 9, 'L:L': 14, 'M:N': 9, 'O:O': 3, 'P:P': 44, 'Q:Q': 12}

def ch_control(k, ws, R, tag):
    fill = tag != 'Exercise'; x, q, p = R['xb'], R['q'], R['pt']; c = lambda i: q.cell(i, 1)
    k.ctrl_chart(ws, 'A4', 'X-bar chart of your subgroup means', tag, x.L(0), x.L(5), x.r0, [float(v) if fill else None for v in CXB], c(0), c(2), c(3), CGM if fill else None, CUX if fill else None, CLX if fill else None, xt='Subgroup', yt='g', size=(520, 300))
    k.limit_chart(ws, 'J4', 'Range chart of your subgroup ranges', tag, x.L(0), x.L(6), x.r0, [float(v) if fill else None for v in CRG], [('UCL R', c(4), CUR if fill else None, GREY, 'dash'), ('R-bar', c(1), CRB if fill else None, GOLD, 'solid')], hi=(c(4), CUR if fill else None), xt='Subgroup', yt='g', size=(520, 300), val_name='Range')
    k.line_chart(ws, 'A21', 'p chart: your p, UCL and LCL by day', tag, p.rng(0), [('p', p.rng(3), INKC, False, True), ('UCL', p.rng(4), GREY, True, False), ('LCL', p.rng(5), GREY, True, False)], xt='Day', yt='Share rejected', size=(520, 300), yfmt='0.00', ymin=0, sig=dict(sheet=tag, val=p.L(3), ucl=p.L(4), lcl=p.L(5), r0=p.r0, vals=[v if fill else None for v in CPP], uvals=[v if fill else None for v in CPU], lvals=[v if fill else None for v in CPL]))
    k.col_chart(ws, 'J21', 'OEE and its three factors (your answers)', tag, R['oee'].rng(0), R['oee'].rng(1), name='Percent', yt='%', size=(520, 300), yfmt='0%', ymin=0, ymax=1)

def add_control(k):
    xr, pc, ind, oe = k.ws('X-bar and R'), k.ws('p and c charts'), k.ws('Individuals'), k.ws('OEE')
    xr.set_landscape(); pc.set_landscape()
    xq = "'X-bar and R'!"; pq = "'p and c charts'!"; iq = "'Individuals'!"
    k.ctrl_chart(xr, 'A31', 'X-bar chart, 25 subgroups (limits from the first 20)', 'X-bar and R', 'A', 'G', 4, [float(v) for v in D5.XB], xq + '$K$3', xq + '$K$5', xq + '$K$6', D5.XBB, D5.UCLX, D5.LCLX, xt='Subgroup', yt='g', size=(560, 300))
    k.limit_chart(xr, 'I31', 'R chart, 25 subgroups', 'X-bar and R', 'A', 'H', 4, [float(v) for v in D5.RG], [('UCL R', xq + '$K$7', D5.UCLR, GREY, 'dash'), ('R-bar', xq + '$K$4', D5.RB, GOLD, 'solid')], hi=(xq + '$K$7', D5.UCLR), xt='Subgroup', yt='g', size=(560, 300), val_name='Range')
    k.line_chart(pc, 'A29', 'p chart: daily share rejected with per-day limits', 'p and c charts', '$A$4:$A$23', [('p', '$D$4:$D$23', INKC, False, True), ('UCL', '$E$4:$E$23', GREY, True, False), ('LCL', '$F$4:$F$23', GREY, True, False)], xt='Day', yt='Share rejected', size=(540, 300), yfmt='0.00', ymin=0, sig=dict(sheet='p and c charts', val='D', ucl='E', lcl='F', r0=4, vals=[float(v) for v in D5.PP], uvals=[float(v) for v in D5.PU], lvals=[float(v) for v in D5.PL]))
    k.ctrl_chart(pc, 'H29', 'c chart: defects per coil', 'p and c charts', 'J', 'K', 7, [float(v) for v in D5.CC], pq + '$N$6', pq + '$N$7', pq + '$N$8', D5.CBAR, float(D5.CU), float(D5.CL), xt='Coil', yt='Defects', size=(540, 300), yfmt='0')
    k.ctrl_chart(ind, 'A28', 'Individuals chart of weekly yield (limits from the first 12 weeks)', 'Individuals', 'A', 'B', 4, [float(v) for v in D5.WK], iq + '$G$3', iq + '$G$5', iq + '$G$6', D5.XBAR, D5.UCLI, D5.LCLI, xt='Week', yt='Yield %', size=(560, 300))
    k.col_chart(oe, 'D3', 'OEE, its factors and TEEP', 'OEE', '$A$11:$A$15', '$B$11:$B$15', name='Percent', yt='%', size=(520, 290), yfmt='0%', ymin=0, ymax=1)
    more_steps(k, 4, EX_STEPS)
    return build(k, ex_control, ch_control, 'Subgroups 14 and 15 are above the X-bar UCL after 12 stable subgroups, so look for a cause that began between subgroups 13 and 14 (a new film reel, a changed setting, a scale check). Do not retune the line on the gram; find what changed. Do not recalculate the limits until the cause is found and removed. The p chart shows day 12 above its UCL as well, which is a separate special cause to chase.', 'Control: pouch line')

# ------------------------------------------------------------------ OVERVIEW
OPR = [('Pouch seal', 8, 2400.0), ('Label print', 4, 310.0), ('Order entry', 12, 5200.0)]
OSL = [float(ss.norm.ppf(1 - d / 1e6) + 1.5) for _, _, d in OPR]
OCQ = [('Prevention', 30000), ('Appraisal', 70000), ('Internal failure', 180000), ('External failure', 120000)]; OCT = sum(v for _, v in OCQ)
OST = [('Order entry', 4, 90), ('Credit check', 6, 240), ('Pick', 18, 120), ('Pack', 9, 60), ('Ship', 5, 300)]
OWORK = sum(w for _, w, _ in OST); OWAIT = sum(t for _, _, t in OST); OVA = 100 * OWORK / (OWORK + OWAIT); OAVAIL, ODEM = 27000, 90; OTAKT = OAVAIL / ODEM
ODECW = [('Cost', 0.4), ('Safety', 0.35), ('Speed', 0.25)]; OOPTS = [('Option A', [3, 5, 2]), ('Option B', [4, 3, 4]), ('Option C', [5, 2, 3])]
OWS = [sum(w * s for (_, w), s in zip(ODECW, sc)) for _, sc in OOPTS]
assert abs(sum(w for _, w in ODECW) - 1) < 1e-9 and OVA < 15

def ex_overview(xs_):
    GA, GO, GW0, GW1, GW2, GSH = '$H$29', '$H$30', '$H$31', '$H$32', '$H$33', '$H$34'
    sg = xs_.table(2, 0, 'Sigma level', ['Process', 'Opportunities', 'DPMO', 'Sigma (with shift)'], [[n, o, d, Ans(s, 'NORM.S.INV(1 - DPMO / 1,000,000) + the shift in the given figures.', '2', f=lambda r: '=NORM.S.INV(1-C%d/1000000)+%s' % (r, GSH))] for (n, o, d), s in zip(OPR, OSL)], fmts={1: 'int', 2: 'int'})
    cq = xs_.table(8, 0, 'Cost of quality, $', ['Category', 'Dollars', 'Share'], [[n, v, Ans(v / OCT, 'Dollars / total (%s).' % '{:,.0f}'.format(OCT), 'pct', f=lambda r: '=B%d/SUM($B$11:$B$14)' % r)] for n, v in OCQ], fmts={1: 'int'})
    fl = xs_.table(15, 0, 'Order flow, minutes', ['Step', 'Work', 'Wait before', 'Total'], [[n, w, t, Ans(w + t, 'Work + wait before.', 'int', f=lambda r: '=B%d+C%d' % (r, r))] for n, w, t in OST], fmts={1: 'int', 2: 'int'})
    dm = xs_.table(2, 6, 'Weighted decision matrix', ['Option', 'Cost', 'Safety', 'Speed', 'Weighted'], [[n, sc[0], sc[1], sc[2], Ans(w, 'SUMPRODUCT of the three weights in the given figures and the three scores.', '2', f=lambda r: '=H%d*%s+I%d*%s+J%d*%s' % (r, GW0, r, GW1, r, GW2))] for (n, sc), w in zip(OOPTS, OWS)], fmts={1: 'int', 2: 'int', 3: 'int'})
    q = xs_.questions(8, 6, 'Answers', [('Work time, all steps (min)', Ans(OWORK, 'Sum of the work column.', 'int', f=lambda r: '=SUM($B$18:$B$22)')), ('Wait time, all steps (min)', Ans(OWAIT / 1.0, 'Sum of the wait column.', 'int', f=lambda r: '=SUM($C$18:$C$22)')), ('Lead time (min)', Ans(OWORK + OWAIT, 'Work + wait.', 'int', f=lambda r: '=H11+H12')), ('Value-added ratio (%)', Ans(OVA, '100 x work / lead time.', '1', f=lambda r: '=100*H11/H13')), ('Takt time (s): available seconds and orders per day below', Ans(OTAKT, 'Available seconds / orders per day.', 'int', f=lambda r: '=%s/%s' % (GA, GO))), ('Failure share of cost of quality (%)', Ans(100 * (180000 + 120000) / OCT, '(Internal + external failure) / total x 100.', '1', f=lambda r: '=100*($B$13+$B$14)/SUM($B$11:$B$14)'))])
    xs_.given(27, 6, 'Figures given in the questions', [('Available seconds a day', OAVAIL, 'int'), ('Orders a day', ODEM, 'int'), ('Weight, cost', 0.4, '0.00'), ('Weight, safety', 0.35, '0.00'), ('Weight, speed', 0.25, '0.00'), ('Sigma shift', 1.5, '0.0')])
    xs_.box(17, 6, 'Which option would you recommend and what would change your mind? Mention the lead-time picture too. (3 to 4 sentences)', 3, 5)
    return dict(sg=sg, cq=cq, fl=fl, dm=dm, q=q)
ex_overview.widths = {'A:A': 16, 'B:D': 12, 'E:F': 3, 'G:G': 42, 'H:J': 11, 'K:K': 11}

def ch_overview(k, ws, R, tag):
    k.col_chart(ws, 'A4', 'Sigma level by process (your answers)', tag, R['sg'].rng(0), R['sg'].rng(3), name='Sigma', yt='Sigma level', size=(520, 290), yfmt='0.00', ymin=0)
    k.col_chart(ws, 'J4', 'Cost of quality by category (your answers, share)', tag, R['cq'].rng(0), R['cq'].rng(2), name='Share', yt='Share', size=(520, 290), yfmt='0%', ymin=0)
    k.multi_chart(ws, 'A19', 'Work and wait by step (minutes)', tag, R['fl'].rng(0), [('Work', R['fl'].rng(1), GOLD), ('Wait before', R['fl'].rng(2), INKC)], kind='column', subtype='stacked', yt='Minutes', size=(520, 290), yfmt='0')
    k.sorted_bar(ws, 'J19', 'Weighted score, highest first (your answers)', tag, 'G', 'K', R['dm'].r0, [n for n, _ in OOPTS], OWS if tag != 'Exercise' else [0.0] * len(OWS), name='Score', size=(520, 290))

def add_overview(k):
    a, b, c, d = k.ws('Sigma and cost'), k.ws('Flow'), k.ws('Design'), k.ws('Decisions')
    k.col_chart(a, 'G3', 'Sigma level by process, with the 1.5 shift', 'Sigma and cost', '$A$4:$A$%d' % (3 + len(D6.PROC)), '$D$4:$D$%d' % (3 + len(D6.PROC)), name='Sigma', yt='Sigma level', size=(480, 280), yfmt='0.00', ymin=0)
    k.col_chart(a, 'G18', 'Cost of quality by category ($)', 'Sigma and cost', '$A$11:$A$14', '$B$11:$B$14', name='$', yt='$', size=(480, 280), yfmt='#,##0', ymin=0)
    k.multi_chart(b, 'E3', 'Work and wait by step (minutes)', 'Flow', '$A$4:$A$9', [('Work', '$B$4:$B$9', GOLD), ('Wait before', '$C$4:$C$9', INKC)], kind='column', subtype='stacked', yt='Minutes', size=(520, 290), yfmt='0')
    k.col_chart(c, 'G3', 'Technical priority score of each design option', 'Design', '$C$3:$E$3', '$C$8:$E$8', name='Score', yt='Score', size=(480, 280), yfmt='0', ymin=0)
    k.col_chart(d, 'H3', 'Rank total by idea (lowest is best)', 'Decisions', '$B$3:$F$3', '$B$10:$F$10', name='Rank total', yt='Total', size=(480, 280), yfmt='0', ymin=0)
    k.sorted_bar(d, 'H19', 'Weighted score by option, highest first', 'Decisions', 'A', 'F', 15, list(D6.OPT), list(D6.WS), name='Score', size=(480, 280))
    more_steps(k, 4, EX_STEPS)
    return build(k, ex_overview, ch_overview, 'Option B has the best weighted score (3.65 against 3.45 for A and C), but the gap is small, so test the ranking by moving the weights a little. The order flow has 42 minutes of work inside a lead time of about 14 hours, so any option that adds a step before the wait is not an improvement. Recommend the option with the better weighted score and the least added wait, and say which weight would change the order.', 'Overview: fulfilment')
