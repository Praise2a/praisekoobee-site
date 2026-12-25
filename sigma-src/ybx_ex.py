"""Black Belt workbooks: charts on the worked tabs, then Exercise (new data), Exercise chart, Solution and Solution chart for each. Original wording, invented data."""
import math, statistics as st
import numpy as np
import scipy.stats as ss
from greenxl import Ans, build, GOLD, INKC, GREY, RED
from xlkit import Kit, _col as _col_
GAGE = None

EXS = ['Exercise: new data for you to work. White cells are given, yellow cells are yours.', 'Exercise chart: the charts fill in as you type your answers.', 'Solution: every answer with how it is worked; Solution filled and Solution chart show the finished sheet.']
WID = {'A:A': 26, 'B:G': 10, 'H:H': 3, 'I:I': 26, 'J:N': 10, 'O:O': 3, 'P:P': 46, 'Q:Q': 12}

def steps_more(k, n0):
    s = k.ws('Steps'); W = k.W
    for i, t in enumerate(EXS): s.write(2 + n0 + i, 0, n0 + i + 1); s.write(2 + n0 + i, 1, t, W)

def kit_of(x, title):
    k = Kit.from_wb(x.wb, title); return k

class Lay:
    """Stack tables down a block (col 0 or col 8) with one blank row between."""
    def __init__(self, xs_): self.x = xs_; self.r = {0: 2, 8: 2}
    def put(self, col, title, headers, rows, fmts=None):
        t = self.x.table(self.r[col], col, title, headers, rows, fmts=fmts); self.r[col] += 3 + len(rows); return t

def finish(k, ex, ch, rec, title, n0):
    steps_more(k, n0); r = build(k, ex, ch, rec, title); k.close(); return r

def cpm_f(tasks, r0, dur='J', start='K', fin='L'):
    """Formula makers for a task table whose first task sits on Excel row r0: start = latest finish of the tasks before it, slack = latest finish - finish."""
    row = {n: r0 + i for i, (n, _, _) in enumerate(tasks)}; last = r0 + len(tasks) - 1
    def sf(pre): return lambda r: '=' + ('MAX(%s)' % ','.join('%s%d' % (fin, row[p]) for p in pre) if pre else '0')
    def lf(n):
        succ = [m for m, _, pr in tasks if n in pr]
        return 'MAX($%s$%d:$%s$%d)' % (fin, r0, fin, last) if not succ else 'MIN(%s)' % ','.join('(%s-%s%d)' % (lf(m), dur, row[m]) for m in succ)
    ff = lambda r: '=%s%d+%s%d' % (start, r, dur, r)
    slf = lambda n: (lambda r: '=' + lf(n) + '-%s%d' % (fin, r))
    return sf, ff, slf

def cpm(tasks):
    es, ef = {}, {}
    for n, d, pre in tasks: es[n] = max([ef[x] for x in pre], default=0); ef[n] = es[n] + d
    end = max(ef.values()); dur = {n: d for n, d, _ in tasks}; lf = {}
    for n, d, pre in reversed(tasks): lf[n] = min([lf[m] - dur[m] for m, _, pr in tasks if n in pr], default=end)
    return es, ef, {n: lf[n] - ef[n] for n in es}, end

# ============================================================ 1 PORTFOLIO
def portfolio(x):
    import ybd1 as D
    k = kit_of(x, 'Black portfolio'); p, a, t, b, f = (k.ws(n) for n in ('Portfolio', 'Change', 'Stakeholders', 'Benchmark', 'Finance'))
    n = len(D.PRJ); k.col_chart(p, 'J3', 'NPV by candidate project ($)', 'Portfolio', '$A$6:$A$%d' % (5 + n), '$F$6:$F$%d' % (5 + n), name='NPV', yt='$', size=(520, 280), yfmt='#,##0')
    k.line_chart(a, 'J3', 'Adoption by week (%)', 'Change', '$A$11:$A$%d' % (10 + len(D.WEEKS)), [('Adoption %', '$B$11:$B$%d' % (10 + len(D.WEEKS)), INKC, False, True)], xt='Week', yt='%', size=(520, 280), yfmt='0', ymin=0, ymax=100)
    k.col_chart(t, 'G3', 'Risk score by group', 'Stakeholders', '$A$4:$A$%d' % (3 + len(D.RISK)), '$D$4:$D$%d' % (3 + len(D.RISK)), name='Risk', yt='Score', size=(480, 280), yfmt='0', ymin=0)
    k.col_chart(b, 'H3', 'Adjusted scrap by plant (%)', 'Benchmark', '$A$4:$A$8', '$E$4:$E$8', name='Adjusted %', yt='%', size=(480, 280), yfmt='0.0', ymin=0)
    k.col_chart(f, 'G3', 'NPV under each sensitivity case ($)', 'Finance', '$A$15:$A$%d' % (14 + len(D.SENS)), '$B$15:$B$%d' % (14 + len(D.SENS)), name='NPV', yt='$', size=(520, 290), yfmt='#,##0')
    rng = np.random.default_rng(601)
    PR = [('Coater tension control', 120000, [60000, 62000, 58000]), ('Splice scrap programme', 80000, [30000, 40000, 45000]), ('Slitter changeover', 60000, [34000, 30000, 26000]), ('Label vision check', 50000, [15000, 20000, 25000])]
    R = 0.10; npv = lambda c, fl: -c + sum(v / (1 + R) ** (i + 1) for i, v in enumerate(fl)); NP = [npv(c, fl) for _, c, fl in PR]; PI = [v / c for v, (_, c, _) in zip(NP, PR)]
    CF = [-150000, 40000, 55000, 60000, 60000, 50000]; NPVF = sum(v / (1 + R) ** i for i, v in enumerate(CF)); cum = list(np.cumsum(CF)); PAYY = next(i for i, c in enumerate(cum) if c >= 0)
    FIX, PRICE, VC = 84000.0, 520.0, 310.0; BE = FIX / (PRICE - VC)
    G = [('Operators', [4, 3, 2, 2, 3]), ('Supervisors', [5, 4, 4, 3, 2]), ('Maintenance', [3, 3, 3, 2, 4])]
    def ex(xs_):
        L = Lay(xs_)
        G0 = '$Q$22'
        pj = L.put(0, 'Candidate projects (rate in the given figures)', ['Project', 'Cost', 'Year 1', 'Year 2', 'Year 3', 'NPV'], [[nm, c, *fl, Ans(v, 'NPV: minus cost plus each year discounted at 10%.', 'int', f=lambda r: '=-B%d+C%d/(1+%s)+D%d/(1+%s)^2+E%d/(1+%s)^3' % (r, r, G0, r, G0, r, G0))] for (nm, c, fl), v in zip(PR, NP)], fmts={1: 'int', 2: 'int', 3: 'int', 4: 'int'})
        pi = L.put(0, 'Profitability index', ['Project', 'PI'], [[nm, Ans(i, 'NPV / cost.', '2', f=lambda r: '=F%d/B%d' % (r - 7, r - 7))] for (nm, _, _), i in zip(PR, PI)])
        ad = L.put(0, 'ADKAR scores (1 to 5)', ['Group', 'A', 'D', 'K', 'A', 'R', 'Lowest'], [[g, *s, Ans(min(s), 'MIN of the five scores. The lowest letter is the barrier.', 'int', f=lambda r: '=MIN(B%d:F%d)' % (r, r))] for g, s in G])
        cfx = L.put(8, 'Capital request cash flow', ['Year', 'Cash flow', 'Cumulative'], [[i, c, Ans(float(cum[i]), 'Running total of the cash flows.', 'int', f=lambda r: '=SUM($J$5:J%d)' % r)] for i, c in enumerate(CF)], fmts={0: 'int', 1: 'int'})
        g = xs_.given(20, 15, 'Figures given in the questions', [('Discount rate', 0.1, '0%'), ('Fixed cost ($)', 84000, 'int'), ('Price per tonne ($)', 520, 'int'), ('Variable cost per tonne ($)', 310, 'int')])
        q = xs_.questions(2, 15, 'Answers', [('Best project by profitability index', Ans(PI.index(max(PI)) + 1, 'Row number of the largest PI (1 to 4).', 'int', f=lambda r: '=MATCH(MAX($B$12:$B$15),$B$12:$B$15,0)')), ('Project 1 NPV ($)', Ans(NP[0], 'See the NPV column.', 'int', f=lambda r: '=F5')), ('NPV of the capital request ($)', Ans(NPVF, 'NPV(rate, years 1 to 5) plus the year 0 cash flow.', 'int', f=lambda r: '=J5+NPV(%s,J6:J10)' % g[0])), ('First year the cumulative is positive', Ans(PAYY, 'Year where the cumulative column turns positive.', 'int', f=lambda r: '=INDEX($I$5:$I$10,MATCH(TRUE,INDEX($K$5:$K$10>=0,0),0))')), ('Break-even tonnes (fixed cost, price and variable cost below)', Ans(BE, 'Fixed cost / (price - variable cost).', 'int', f=lambda r: '=%s/(%s-%s)' % (g[1], g[2], g[3])))])
        xs_.box(10, 15, 'Which two projects would you fund first if the budget were 180,000, and which risk would you check before you commit? (3 to 4 sentences)', 2, 5)
        return dict(pj=pj, pi=pi, ad=ad, cf=cfx, q=q)
    ex.widths = WID
    def ch(k_, ws, Rr, tag):
        k_.col_chart(ws, 'A4', 'NPV by project (your answers, $)', tag, Rr['pj'].rng(0), Rr['pj'].rng(5), name='NPV', yt='$', size=(520, 290), yfmt='#,##0')
        k_.col_chart(ws, 'J4', 'Profitability index (your answers)', tag, Rr['pi'].rng(0), Rr['pi'].rng(1), name='PI', yt='PI', size=(520, 290), yfmt='0.00')
        k_.col_chart(ws, 'A19', 'Lowest ADKAR score by group (your answers)', tag, Rr['ad'].rng(0), Rr['ad'].rng(6), name='Lowest', yt='Score', size=(520, 290), yfmt='0', ymin=0, ymax=5)
        k_.col_chart(ws, 'J19', 'Cumulative cash flow of the request (your answers, $)', tag, Rr['cf'].rng(0), Rr['cf'].rng(2), name='Cumulative', yt='$', size=(520, 290), yfmt='#,##0')
    return finish(k, ex, ch, 'Fund the projects with the highest profitability index until the 180,000 budget is used, not the highest NPV alone: a large project can crowd out two smaller ones with a better return per dollar. Before committing, check the ADKAR barrier for the groups who must change and the break-even volume for the capital request. Do not credit the full savings in year 1.', 'Portfolio: coating plant', 5)

# ============================================================ 2 TEAM
def team(x):
    import ybd2 as D
    k = kit_of(x, 'Black team'); s, m, sv, tr = (k.ws(n) for n in ('Skills', 'Meeting', 'Survey', 'Training'))
    k.col_chart(s, 'J3', 'Best coverage by skill (0 to 3)', 'Skills', '$B$3:$G$3', '$B$9:$G$9', name='Best', yt='Score', size=(500, 280), yfmt='0', ymin=0, ymax=3)
    k.col_chart(m, 'K3', 'Share of meeting airtime (%)', 'Meeting', '$A$4:$A$9', '$C$4:$C$9', name='%', yt='%', size=(500, 280), yfmt='0', ymin=0)
    k.line_chart(m, 'A18', 'Action closure by week (%)', 'Meeting', '$B$12:$I$12', [('Closure %', '$B$15:$I$15', INKC, False, True)], xt='Week', yt='%', size=(560, 280), yfmt='0', ymin=0, ymax=100)
    k.col_chart(sv, 'J3', 'Team health, average score', 'Survey', '$B$3:$G$3', '$B$10:$G$10', name='Average', yt='1 to 5', size=(500, 280), yfmt='0.0', ymin=1, ymax=5)
    k.col_chart(tr, 'Q3', 'Training cost by group ($)', 'Training', '$A$4:$A$%d' % (3 + len(D.REQ)), '$H$4:$H$%d' % (3 + len(D.REQ)), name='Cost', yt='$', size=(480, 280), yfmt='#,##0', ymin=0)
    SP = [('Plant manager', 30), ('Process engineer', 22), ('Supervisor', 20), ('Maintenance lead', 14), ('Operator rep', 8), ('Finance', 6)]; TOT = sum(v for _, v in SP)
    DUE = [6, 7, 5, 8, 6, 7]; CLO = [3, 4, 4, 6, 5, 6]
    SV = [[4, 3, 2, 4], [5, 3, 3, 4], [4, 2, 2, 5], [5, 4, 2, 4], [4, 3, 3, 5]]; DM = ['Trust', 'Roles', 'Pace', 'Goals']; MEAN = [st.mean(r[j] for r in SV) for j in range(4)]
    TG = [('Operators', 12, 14, 38.0), ('Supervisors', 6, 8, 52.0), ('Maintenance', 8, 6, 60.0)]; COST = [h * n * r for _, h, n, r in TG]; TOTC = sum(COST) + 6000
    def ex(xs_):
        L = Lay(xs_)
        a = L.put(0, 'Meeting airtime', ['Person', 'Minutes', 'Share'], [[n, v, Ans(v / TOT, 'Minutes / total (%d).' % TOT, 'pct', f=lambda r: '=B%d/SUM($B$5:$B$10)' % r)] for n, v in SP], fmts={1: 'int'})
        c = L.put(0, 'Action closure', ['Week', 'Due', 'Closed on time', 'Closure'], [[i + 1, DUE[i], CLO[i], Ans(CLO[i] / DUE[i], 'Closed / due.', 'pct', f=lambda r: '=C%d/B%d' % (r, r))] for i in range(6)], fmts={0: 'int', 1: 'int', 2: 'int'})
        sv_ = L.put(8, 'Team health, 1 to 5', ['Member'] + DM, [['Member %d' % (i + 1), *r] for i, r in enumerate(SV)] , fmts={1: 'int', 2: 'int', 3: 'int', 4: 'int'})
        av = L.put(8, 'Average by dimension', ['Dimension', 'Average'], [[d, Ans(mv, 'AVERAGE of the five scores.', '2', f=lambda r: '=AVERAGE(%s$5:%s$9)' % (chr(ord('J') + r - 13), chr(ord('J') + r - 13)))] for d, mv in zip(DM, MEAN)])
        tg = L.put(8, 'Training', ['Group', 'Hours each', 'People', 'Rate $/h', 'Cost'], [[g, h, n, r, Ans(h * n * r, 'Hours x people x rate.', 'int', f=lambda r_: '=J%d*K%d*L%d' % (r_, r_, r_))] for (g, h, n, r), cc in zip(TG, COST)], fmts={1: 'int', 2: 'int', 3: 'int'})
        g = xs_.given(19, 15, 'Figures given in the questions', [('Training materials ($)', 6000, 'int')])
        q = xs_.questions(2, 15, 'Answers', [('Largest airtime share (%)', Ans(100 * max(v for _, v in SP) / TOT, 'Largest minutes / total x 100.', '1', f=lambda r: '=100*MAX($B$5:$B$10)/SUM($B$5:$B$10)')), ('Lowest closure rate (%)', Ans(100 * min(c_ / d_ for c_, d_ in zip(CLO, DUE)), 'MIN of the weekly closure rates.', '1', f=lambda r: '=100*MIN($D$14:$D$19)')), ('Weakest team health dimension', Ans(MEAN.index(min(MEAN)) + 1, 'Position (1 to 4) of the lowest average.', 'int', f=lambda r: '=MATCH(MIN($J$13:$J$16),$J$13:$J$16,0)')), ('Training cost incl. the materials below ($)', Ans(TOTC, 'Sum of the three costs plus the materials below.', 'int', f=lambda r: '=SUM($M$20:$M$22)+%s' % g[0]))])
        xs_.box(9, 15, 'The plant manager speaks for 30 of 100 minutes and actions close late. What would you change in the next meeting, and how would you know it worked? (3 to 4 sentences)', 2, 5)
        return dict(a=a, c=c, av=av, tg=tg, q=q)
    ex.widths = WID
    def ch(k_, ws, R, tag):
        k_.col_chart(ws, 'A4', 'Airtime share by person (your answers)', tag, R['a'].rng(0), R['a'].rng(2), name='Share', yt='Share', size=(520, 290), yfmt='0%', ymin=0)
        k_.line_chart(ws, 'J4', 'Action closure by week (your answers)', tag, R['c'].rng(0), [('Closure', R['c'].rng(3), INKC, False, True)], xt='Week', yt='Share closed', size=(520, 290), yfmt='0%', ymin=0, ymax=1)
        k_.col_chart(ws, 'A19', 'Team health average by dimension (your answers)', tag, R['av'].rng(0), R['av'].rng(1), name='Average', yt='1 to 5', size=(520, 290), yfmt='0.0', ymin=1, ymax=5)
        k_.col_chart(ws, 'J19', 'Training cost by group (your answers, $)', tag, R['tg'].rng(0), R['tg'].rng(4), name='Cost', yt='$', size=(520, 290), yfmt='#,##0', ymin=0)
    return finish(k, ex, ch, 'The plant manager takes the largest share, so give the operator representative and the supervisors set speaking turns and ask each for one item before the manager comments. Closure is weakest in weeks 1 and 2; assign every action one owner and a date in the meeting. Pace is the lowest health score, so ask the team what is driving it before adding work. Check next month: airtime shares within 10 points of each other and closure above 80 percent for four weeks.', 'Team: slitter project', 4)

# ============================================================ 3 DEFINE
def define(x):
    import ybd3 as D
    k = kit_of(x, 'Black define'); v, b, s, w = (k.ws(n) for n in ('VOC', 'Business case', 'Schedule', 'Weights'))
    k.col_chart(v, 'F3', 'Opportunity score by requirement', 'VOC', '$A$4:$A$%d' % (3 + len(D.REQ)), '$D$4:$D$%d' % (3 + len(D.REQ)), name='Opportunity', yt='Score', size=(520, 290), yfmt='0.0', ymin=0)
    k.col_chart(b, 'G3', 'Weighted annual benefit by source ($)', 'Business case', '$A$4:$A$7', '$D$4:$D$7', name='Weighted', yt='$', size=(500, 280), yfmt='#,##0', ymin=0)
    k.gantt(s, 'A20', 'Schedule: bars start at the early start day', 'Schedule', '$A$4:$A$11', '$F$4:$F$11', '$B$4:$B$11', size=(620, 300))
    k.col_chart(w, 'I3', 'Criteria weights from the pairwise comparison', 'Weights', '$A$4:$A$7', '$G$4:$G$7', name='Weight', yt='Weight', size=(480, 280), yfmt='0.00', ymin=0)
    RQ = [('Arrives on the promised day', 9.0, 5.8), ('Edge free of damage', 8.6, 8.0), ('Certificate matches the coil', 7.5, 7.9), ('Thickness within spec', 8.8, 6.9)]
    BN = [('Scrap reduction', 96000, 0.9), ('Fewer claims', 54000, 0.7), ('Overtime avoided', 31000, 0.8)]; WTOT = sum(c * p for _, c, p in BN); COSTP, PS = 70000, 0.8; EV = PS * WTOT - COSTP
    TK = [('A Kick-off', 2, []), ('B Baseline data', 4, ['A Kick-off']), ('C Process map', 3, ['A Kick-off']), ('D Gage study', 5, ['B Baseline data']), ('E Analyse', 4, ['C Process map', 'D Gage study'])]; ES, EF, SL, END = cpm(TK)
    def ex(xs_):
        L = Lay(xs_)
        r = L.put(0, 'Voice of the customer', ['Requirement', 'Importance', 'Satisfaction', 'Opportunity'], [[n, i, s_, Ans(i + max(i - s_, 0), 'Importance + MAX(importance - satisfaction, 0).', '1', f=lambda r: '=B%d+MAX(B%d-C%d,0)' % (r, r, r))] for n, i, s_ in RQ], fmts={1: '1', 2: '1'})
        bn = L.put(0, 'Benefit claims', ['Source', 'Annual claim $', 'Confidence', 'Weighted'], [[n, c, p, Ans(c * p, 'Claim x confidence.', 'int', f=lambda r: '=B%d*C%d' % (r, r))] for n, c, p in BN], fmts={1: 'int', 2: '0%'})
        sf_, ff_, slf_ = cpm_f(TK, 5, dur='J', start='K', fin='L')
        sc = L.put(8, 'Task network', ['Task', 'Days', 'Start', 'Finish', 'Slack'], [[n, d, Ans(ES[n], 'Latest finish of the tasks before it.', 'int', f=sf_(pre)), Ans(EF[n], 'Start + days.', 'int', f=ff_), Ans(SL[n], 'Latest finish minus finish, working back from the end.', 'int', f=slf_(n))] for n, d, pre in TK], fmts={1: 'int'})
        g = xs_.given(19, 15, 'Figures given in the questions', [('Chance of success', PS, '0%'), ('Project cost ($)', COSTP, 'int')])
        q = xs_.questions(2, 15, 'Answers', [('Largest opportunity (row 1 to 4)', Ans(max(range(4), key=lambda i: RQ[i][1] + max(RQ[i][1] - RQ[i][2], 0)) + 1, 'Row with the largest opportunity score.', 'int', f=lambda r: '=MATCH(MAX($D$5:$D$8),$D$5:$D$8,0)')), ('Weighted benefit total ($)', Ans(WTOT, 'Sum of the weighted column.', 'int', f=lambda r: '=SUM($D$12:$D$14)')), ('Expected annual value ($), from the figures below', Ans(EV, 'Chance of success x weighted total - project cost.', 'int', f=lambda r: '=%s*Q6-%s' % (g[0], g[1]))), ('Project length (days)', Ans(END, 'The latest finish.', 'int', f=lambda r: '=MAX($L$5:$L$9)'))])
        xs_.box(9, 15, 'Which benefit claim would you test before the sponsor sees the case, and how? (3 to 4 sentences)', 2, 5)
        return dict(r=r, bn=bn, sc=sc, q=q)
    ex.widths = WID
    def ch(k_, ws, R, tag):
        k_.col_chart(ws, 'A4', 'Opportunity score (your answers)', tag, R['r'].rng(0), R['r'].rng(3), name='Opportunity', yt='Score', size=(520, 290), yfmt='0.0', ymin=0)
        k_.col_chart(ws, 'J4', 'Weighted benefit by source (your answers, $)', tag, R['bn'].rng(0), R['bn'].rng(3), name='Weighted', yt='$', size=(520, 290), yfmt='#,##0', ymin=0)
        k_.gantt(ws, 'A19', 'Schedule: bars start at your start days', tag, R['sc'].rng(0), R['sc'].rng(2), R['sc'].rng(1), size=(520, 290))
        k_.col_chart(ws, 'J19', 'Slack by task (your answers, days)', tag, R['sc'].rng(0), R['sc'].rng(4), name='Slack', yt='Days', size=(520, 290), yfmt='0', ymin=0)
    return finish(k, ex, ch, 'Test the scrap claim first: it carries the largest weighted benefit, so take two weeks of scrap records and a cost per kilogram from finance before the sponsor meeting. The expected value is positive only if confidence in that claim holds. The critical path is A, B, D, E, 15 days; task C has 6 days of slack, but a delay in the gage study moves the finish day for day.', 'Define: coating line', 4)

# ============================================================ 4 MEASURE
def measure(x):
    import ybd4 as D
    k = kit_of(x, 'Black measure'); y, g, t, c = (k.ws(n) for n in ('Yield', 'Gage', 'Statistics', 'Capability'))
    k.col_chart(y, 'G3', 'First pass yield by step', 'Yield', '$A$4:$A$8', '$F$4:$F$8', name='FPY', yt='FPY', size=(500, 280), yfmt='0.0%', ymin=0.9, ymax=1)
    G_ = GAGE; _r0 = G_['comp_row0'] + 1; _cn = _col_(G_['comp_names_col']); _cv = _col_(G_['pctsv_col']); k.col_chart(g, 'N3', 'Gage R&R: percent of study variation', 'Gage', '$%s$%d:$%s$%d' % (_cn, _r0, _cn, _r0 + 5), '$%s$%d:$%s$%d' % (_cv, _r0, _cv, _r0 + 5), name='% study var', yt='%', size=(640, 290), yfmt='0', ymin=0)
    k.line_chart(t, 'H8', 'Repair times in order (minutes)', 'Statistics', '$A$4:$A$63', [('Minutes', '$B$4:$B$63', INKC, False, True)], xt='Job', yt='Minutes', size=(560, 280), yfmt='0', ymin=0)
    k.col_chart(c, 'I14', 'Subgroup ranges', 'Capability', '$A$4:$A$23', '$G$4:$G$23', name='Range', yt='Range', size=(520, 280), yfmt='0.00', ymin=0, labels=False)
    r = np.random.default_rng(641); ST = [('Cut', 4000, 3880, 90, 30), ('Weld', 3880, 3710, 130, 40), ('Grind', 3710, 3640, 50, 20), ('Inspect', 3640, 3560, 60, 20)]
    FPY = [o / a for _, a, o, _, _ in ST]; RTY = float(np.prod(FPY)); DPU = -math.log(RTY); HID = sum(rw for _, _, _, rw, _ in ST) * 14 + sum(sc for *_, sc in ST) * 120
    LSL, USL = 9.70, 10.30; XV = [round(float(v), 2) for v in r.normal(10.02, 0.07, 30)]; XV[8] = 10.31; xm, xs0 = st.mean(XV), st.stdev(XV); cp = (USL - LSL) / (6 * xs0); cpk = min(USL - xm, xm - LSL) / (3 * xs0)
    NINF = math.ceil(1.96 ** 2 * 0.1 * 0.9 / 0.03 ** 2); NFP = math.ceil(NINF / (1 + (NINF - 1) / 1500))
    def ex(xs_):
        L = Lay(xs_)
        yt_ = L.put(0, 'Step counts', ['Step', 'In', 'Good first time', 'Reworked', 'Scrapped', 'FPY'], [[n, a, o, rw, sc, Ans(o / a, 'Good first time / in.', '4', f=lambda r: '=C%d/B%d' % (r, r))] for n, a, o, rw, sc in ST], fmts={1: 'int', 2: 'int', 3: 'int', 4: 'int'})
        cap = L.put(0, 'Wall thickness, mm', ['Reading', 'mm'], [[i + 1, v] for i, v in enumerate(XV)], fmts={0: 'int', 1: '2'})
        g = xs_.given(27, 15, 'Figures given in the questions', [('Rework cost per unit ($)', 14, 'int'), ('Scrap cost per unit ($)', 120, 'int'), ('Proportion expected', 0.10, '0.00'), ('Margin of error', 0.03, '0.00'), ('z value', 1.96, '0.00'), ('Population', 1500, 'int')])
        q = xs_.questions(2, 15, 'Answers (costs and sample-size figures below)', [('Rolled throughput yield', Ans(RTY, 'Product of the four FPYs.', '4', f=lambda r: '=PRODUCT($F$5:$F$8)')), ('Defects per unit (DPU)', Ans(DPU, '-LN(RTY).', '3', f=lambda r: '=-LN(Q5)')), ('Hidden factory cost ($)', Ans(HID, 'Rework units x rework cost + scrap units x scrap cost.', 'int', f=lambda r: '=SUM($D$5:$D$8)*%s+SUM($E$5:$E$8)*%s' % (g[0], g[1]))), ('Sample size: proportion, margin, z and population below', Ans(NFP, 'ROUNDUP(z^2 x p x (1-p) / e^2) = %d, then the finite correction n / (1 + (n-1) / N).' % NINF, 'int', f=lambda r: '=ROUNDUP(ROUNDUP(%(z)s^2*%(p)s*(1-%(p)s)/%(e)s^2,0)/(1+(ROUNDUP(%(z)s^2*%(p)s*(1-%(p)s)/%(e)s^2,0)-1)/%(n)s),0)' % dict(p=g[2], e=g[3], z=g[4], n=g[5]))),
            ('Mean (mm)', Ans(xm, 'AVERAGE.', '3', f=lambda r: '=AVERAGE($B$12:$B$41)')), ('Standard deviation (mm)', Ans(xs0, 'STDEV.', '3', f=lambda r: '=STDEV($B$12:$B$41)')), ('Cp (limits 9.70 to 10.30)', Ans(cp, '(USL - LSL) / (6 x sd).', '2', f=lambda r: '=(Q15-Q16)/(6*Q10)')), ('Cpk', Ans(cpk, 'MIN(USL - mean, mean - LSL) / (3 x sd).', '2', f=lambda r: '=MIN(Q15-Q9,Q9-Q16)/(3*Q10)'))])
        xs_.ws.write(14, 15, 'USL, mm (given)', xs_.k.H); xs_.ws.write(14, 16, USL, xs_.k.B); xs_.ws.write(15, 15, 'LSL, mm (given)', xs_.k.H); xs_.ws.write(15, 16, LSL, xs_.k.B)
        xs_.box(17, 15, 'The Cpk looks acceptable but one reading is out. What would you check before you quote Cpk to the customer? (3 to 4 sentences)', 2, 5)
        return dict(y=yt_, c=cap, q=q)
    ex.widths = WID
    def ch(k_, ws, R, tag):
        fill = tag != 'Exercise'; cc = R['c']; q = R['q']
        k_.col_chart(ws, 'A4', 'First pass yield by step (your answers)', tag, R['y'].rng(0), R['y'].rng(5), name='FPY', yt='FPY', size=(520, 290), yfmt='0.0%', ymin=0.9, ymax=1)
        k_.limit_chart(ws, 'J4', 'Wall thickness against the limits, with your mean', tag, cc.L(0), cc.L(1), cc.r0, XV, [('USL', "'%s'!$Q$15" % tag, USL, GREY, 'dash'), ('Mean', q.cell(4, 1), xm if fill else None, GOLD, 'solid'), ('LSL', "'%s'!$Q$16" % tag, LSL, GREY, 'dash')], hi=("'%s'!$Q$15" % tag, USL), lo=("'%s'!$Q$16" % tag, LSL), xt='Reading', yt='mm', yfmt='0.00', size=(520, 290))
    return finish(k, ex, ch, 'One reading (9) is above the upper limit, so Cpk computed from all 30 is not a clean statement. Before quoting it, check that the gage was adequate for a 0.60 mm tolerance, that the data come from a stable process (plot them in time order and look for a signal), and whether reading 9 was a real part or a handling error. Roll throughput yield is %.1f percent, so about one unit in %d needs rework or scrap somewhere.' % (100 * RTY, round(1 / (1 - RTY))), 'Measure: weld line', 5)

# ============================================================ 5 ANALYZE
def analyze(x):
    import ybd5 as D
    k = kit_of(x, 'Black analyze'); rg, ts, an, fm, gp = (k.ws(n) for n in ('Regression', 'Tests', 'ANOVA', 'FMEA', 'Gap'))
    k.scatter(rg, 'H3', 'Thickness against speed, with fitted line', 'Regression', '$B$4:$B$33', '$C$4:$C$33', xt='Speed', yt='Thickness', size=(540, 320))
    k.col_chart(ts, 'H8', 'Mean cycle time, old and new (min)', 'Tests', '$E$3:$E$4', '$F$3:$F$4', name='Minutes', yt='Minutes', size=(480, 280), yfmt='0.00', ymin=0)
    k.col_chart(an, 'J3', 'Mean output by line', 'ANOVA', '$B$3:$E$3', '$B$19:$E$19', name='Mean', yt='Output', size=(500, 280), yfmt='0.0')
    k.multi_chart(fm, 'A12', 'Risk priority number before and after', 'FMEA', '$A$4:$A$9', [('RPN today', '$E$4:$E$9', INKC), ('RPN after', '$H$4:$H$9', GOLD)], yt='RPN', size=(720, 300), yfmt='0')
    k.pareto(gp, 'F9', 'Waste minutes with cumulative line', 'Gap', '$A$11:$A$18', '$B$11:$B$18', '$C$11:$C$18', yt='Minutes', size=(560, 300))
    r = np.random.default_rng(651); SP = [round(float(v), 1) for v in np.linspace(40, 70, 14)]; TH = [round(float(0.8 + 0.025 * s + r.normal(0, 0.12)), 2) for s in SP]; lr = ss.linregress(SP, TH); PRED = lr.intercept + lr.slope * 60
    A = [round(float(v), 1) for v in r.normal(31, 3, 10)]; B_ = [round(float(v), 1) for v in r.normal(27.5, 3, 10)]; tt = ss.ttest_ind(B_, A, equal_var=False)
    FM = [('Seal leak', 9, 5, 4), ('Label shift', 4, 6, 3), ('Wrong film', 8, 3, 6), ('Sensor fault', 6, 7, 5)]; FA = [(9, 2, 3), (4, 3, 2), (8, 1, 3), (6, 3, 3)]
    LS = [('Waiting', 120), ('Changeover', 85), ('Defects', 60), ('Transport', 30), ('Other', 15)]; LT = sum(v for _, v in LS)
    def ex(xs_):
        L = Lay(xs_)
        rr = L.put(0, 'Thickness against speed', ['Speed', 'Thickness'], [[s, t] for s, t in zip(SP, TH)], fmts={0: '1', 1: '2'})
        tb = L.put(8, 'Cycle time, min', ['Old', 'New'], [[a, b] for a, b in zip(A, B_)], fmts={0: '1', 1: '1'})
        fx = L.put(8, 'FMEA', ['Mode', 'S', 'O', 'D', 'RPN', 'RPN after'], [[n, s, o, d, Ans(s * o * d, 'Severity x occurrence x detection.', 'int', f=lambda r: '=J%d*K%d*L%d' % (r, r, r)), Ans(fs * fo * fd, 'The same product with the rescored O and D (O after, D after: %d and %d).' % (fo, fd), 'int', f=(lambda fo_, fd_: lambda r: '=J%d*%d*%d' % (r, fo_, fd_))(fo, fd))] for (n, s, o, d), (fs, fo, fd) in zip(FM, FA)], fmts={1: 'int', 2: 'int', 3: 'int'})
        pr = L.put(8, 'Waste minutes', ['Waste', 'Minutes', 'Cumulative'], [[n, v, Ans(sum(w for _, w in LS[:i + 1]) / LT, 'Running total / %d.' % LT, 'pct', f=lambda r: '=SUM($J$25:J%d)/SUM($J$25:$J$29)' % r)] for i, (n, v) in enumerate(LS)], fmts={1: 'int'})
        mn = L.put(0, 'Mean cycle time', ['Group', 'Mean'], [['Old', Ans(st.mean(A), 'AVERAGE of the old column.', '2', f=lambda r: '=AVERAGE($I$5:$I$14)')], ['New', Ans(st.mean(B_), 'AVERAGE of the new column.', '2', f=lambda r: '=AVERAGE($J$5:$J$14)')]])
        g = xs_.given(21, 15, 'Figures given in the questions', [('Speed to predict at', 60, 'int')])
        q = xs_.questions(2, 15, 'Answers', [('Slope (thickness per speed unit)', Ans(float(lr.slope), 'SLOPE(thickness, speed).', '4', f=lambda r: '=SLOPE($B$5:$B$18,$A$5:$A$18)')), ('R-squared', Ans(float(lr.rvalue ** 2), 'RSQ.', '3', f=lambda r: '=RSQ($B$5:$B$18,$A$5:$A$18)')), ('Predicted thickness at the speed below', Ans(float(PRED), 'Intercept + slope x the speed below.', '3', f=lambda r: '=INTERCEPT($B$5:$B$18,$A$5:$A$18)+Q5*%s' % g[0])), ('Mean old (min)', Ans(st.mean(A), 'AVERAGE.', '2', f=lambda r: '=AVERAGE($I$5:$I$14)')), ('Mean new (min)', Ans(st.mean(B_), 'AVERAGE.', '2', f=lambda r: '=AVERAGE($J$5:$J$14)')), ('Welch t-test p-value', Ans(float(tt.pvalue), 'T.TEST(new, old, 2, 3).', '4', f=lambda r: '=T.TEST($J$5:$J$14,$I$5:$I$14,2,3)')), ('Highest RPN today (row 1 to 4)', Ans(max(range(4), key=lambda i: FM[i][1] * FM[i][2] * FM[i][3]) + 1, 'Row with the largest RPN.', 'int', f=lambda r: '=MATCH(MAX($M$18:$M$21),$M$18:$M$21,0)'))])
        xs_.box(11, 15, 'The new profile is faster and p is small. Which assumption would you check before you tell the plant, and what do you do about the FMEA row with the highest severity? (3 to 4 sentences)', 2, 5)
        return dict(rr=rr, tb=tb, fx=fx, pr=pr, q=q, mn=mn)
    ex.widths = WID
    def ch(k_, ws, R, tag):
        k_.scatter(ws, 'A4', 'Thickness against speed (given data, with fitted line)', tag, R['rr'].rng(0), R['rr'].rng(1), xt='Speed', yt='Thickness', size=(520, 290))
        k_.multi_chart(ws, 'J4', 'RPN before and after (your answers)', tag, R['fx'].rng(0), [('RPN today', R['fx'].rng(4), INKC), ('RPN after', R['fx'].rng(5), GOLD)], yt='RPN', size=(520, 290), yfmt='0')
        k_.pareto(ws, 'A19', 'Waste minutes with your cumulative line', tag, R['pr'].rng(0), R['pr'].rng(1), R['pr'].rng(2), yt='Minutes', size=(520, 290))
        k_.col_chart(ws, 'J19', 'Mean cycle time by profile (your answers, min)', tag, R['mn'].rng(0), R['mn'].rng(1), name='Minutes', yt='Minutes', size=(520, 290), yfmt='0.0', ymin=0)
    return finish(k, ex, ch, 'The new profile is faster by about 3.6 minutes (p about 0.04, only just under 0.05), so with 10 cycles per profile confirm the operators and the product mix were comparable and repeat the test on another shift before standardising. The seal leak has the highest severity (9), so rescoring its occurrence is not enough: add a detection control. Do not predict thickness outside speeds 40 to 70.', 'Analyze: sealing line', 5)

# ============================================================ 6 IMPROVE
def improve(x):
    import ybd6 as D
    k = kit_of(x, 'Black improve'); f, h, l, p = (k.ws(n) for n in ('Factorial', 'Fraction', 'Flow', 'Plan'))
    k.col_chart(f, 'A15', 'Effect of each term on the response', 'Factorial', '$J$3:$J$9', '$K$3:$K$9', name='Effect', yt='Effect', size=(520, 290), yfmt='0.00')
    k.col_chart(h, 'A15', 'Effects from the half fraction', 'Fraction', '$H$3:$K$3', '$H$4:$K$4', name='Effect', yt='Effect', size=(520, 290), yfmt='0.00')
    k.col_chart(l, 'D3', 'Availability, performance, quality and OEE', 'Flow', '$A$14:$A$17', '$B$14:$B$17', name='Share', yt='Share', size=(500, 290), yfmt='0%', ymin=0, ymax=1)
    n = len(D.OPTS); k.col_chart(p, 'H3', 'Weighted score by option', 'Plan', '$A$5:$A$%d' % (4 + n), '$F$5:$F$%d' % (4 + n), name='Score', yt='Score', size=(500, 290), yfmt='0.0', ymin=0)
    r = np.random.default_rng(661); RN = [(a, b, c_) for c_ in (-1, 1) for b in (-1, 1) for a in (-1, 1)]
    TR = lambda a, b, c_: 12.0 - 2.0 * a - 3.1 * b + 1.1 * c_ + 0.8 * a * b; Y = [round(float(TR(*q_) + r.normal(0, 0.4)), 1) for q_ in RN]
    EA = sum(q_[0] * y for q_, y in zip(RN, Y)) / 4; EB = sum(q_[1] * y for q_, y in zip(RN, Y)) / 4; EC = sum(q_[2] * y for q_, y in zip(RN, Y)) / 4
    AV, DM, PL, DW, IDL, TOT, GD = 450, 360, 480, 55, 1.2, 440, 418; TAKT = AV * 60 / DM; AVA = (PL - DW) / PL; PF = TOT / ((PL - DW) * IDL); QU = GD / TOT; OEE = AVA * PF * QU
    OP = [('Option A', [4, 3, 5]), ('Option B', [5, 2, 3]), ('Option C', [3, 5, 4])]; W = [0.5, 0.3, 0.2]; WS = [sum(w * s for w, s in zip(W, sc)) for _, sc in OP]
    COST, SAVE = 96000, 38000; PAYB = COST / SAVE * 12; NPV4 = -COST + sum(SAVE / 1.1 ** (i + 1) for i in range(4))
    def ex(xs_):
        L = Lay(xs_)
        d = L.put(0, '2^3 design, one run each', ['Run', 'A', 'B', 'C', 'Response'], [[i + 1, a, b, c_, y] for i, ((a, b, c_), y) in enumerate(zip(RN, Y))], fmts={0: 'int', 1: 'int', 2: 'int', 3: 'int', 4: '1'})
        e = L.put(0, 'Effects', ['Factor', 'Effect'], [['A', Ans(EA, 'SUMPRODUCT(A column, response) / 4.', '2', f=lambda r: '=SUMPRODUCT($B$5:$B$12,$E$5:$E$12)/4')], ['B', Ans(EB, 'SUMPRODUCT(B column, response) / 4.', '2', f=lambda r: '=SUMPRODUCT($C$5:$C$12,$E$5:$E$12)/4')], ['C', Ans(EC, 'SUMPRODUCT(C column, response) / 4.', '2', f=lambda r: '=SUMPRODUCT($D$5:$D$12,$E$5:$E$12)/4')]])
        o = L.put(8, 'OEE inputs (one shift)', ['Item', 'Value'], [['Planned minutes', PL], ['Downtime minutes', DW], ['Ideal units per minute', 1.2], ['Units made', TOT], ['Good units', GD]], fmts={0: 'int', 1: 'int', 2: '1', 3: 'int'})
        oe = L.put(8, 'OEE', ['Measure', 'Value'], [['Availability', Ans(AVA, '(Planned - downtime) / planned.', 'pct', f=lambda r: '=(J5-J6)/J5')], ['Performance', Ans(PF, 'Units made / (run time x ideal rate).', 'pct', f=lambda r: '=J8/((J5-J6)*J7)')], ['Quality', Ans(QU, 'Good / made.', 'pct', f=lambda r: '=J9/J8')], ['OEE', Ans(OEE, 'Product of the three.', 'pct', f=lambda r: '=J13*J14*J15')]])
        G_ = ['$Q$27', '$Q$28', '$Q$29']
        sc = L.put(8, 'Options (weights in the given figures)', ['Option', 'Effect', 'Cost', 'Risk', 'Score'], [[n, *s_, Ans(w, 'SUMPRODUCT of the weights and the three scores.', '2', f=lambda r: '=J%d*%s+K%d*%s+L%d*%s' % (r, G_[0], r, G_[1], r, G_[2]))] for (n, s_), w in zip(OP, WS)], fmts={1: 'int', 2: 'int', 3: 'int'})
        g = xs_.given(19, 15, 'Figures given in the questions', [('Available minutes', AV, 'int'), ('Demand (units)', DM, 'int'), ('Project cost ($)', COST, 'int'), ('Annual saving ($)', SAVE, 'int'), ('Discount rate', 0.1, '0%'), ('Years', 4, 'int'), ('Weight, effect', W[0], '0.0'), ('Weight, cost', W[1], '0.0'), ('Weight, risk', W[2], '0.0')])
        q = xs_.questions(2, 15, 'Answers', [('Takt (s): available minutes and demand below', Ans(TAKT, 'Available seconds / demand.', '1', f=lambda r: '=%s*60/%s' % (g[0], g[1]))), ('Payback (months): cost and annual saving below', Ans(PAYB, 'Cost / annual saving x 12.', '1', f=lambda r: '=%s/%s*12' % (g[2], g[3]))), ('NPV at the discount rate over the years below ($)', Ans(NPV4, '-cost + the savings discounted at the rate.', 'int', f=lambda r: '=-%s+PV(%s,%s,-%s)' % (g[2], g[4], g[5], g[3]))), ('Best option (row 1 to 3)', Ans(WS.index(max(WS)) + 1, 'Row of the largest score.', 'int', f=lambda r: '=MATCH(MAX($M$20:$M$22),$M$20:$M$22,0)'))])
        xs_.box(9, 15, 'Factor B has the largest effect and the design has no replicates. How sure can you be, and what would you run next? (3 to 4 sentences)', 2, 5)
        return dict(e=e, oe=oe, sc=sc, q=q)
    ex.widths = WID
    def ch(k_, ws, R, tag):
        k_.col_chart(ws, 'A4', 'Effect of each factor (your answers)', tag, R['e'].rng(0), R['e'].rng(1), name='Effect', yt='Effect', size=(520, 290), yfmt='0.00')
        k_.col_chart(ws, 'J4', 'OEE and its factors (your answers)', tag, R['oe'].rng(0), R['oe'].rng(1), name='Share', yt='Share', size=(520, 290), yfmt='0%', ymin=0, ymax=1)
        k_.col_chart(ws, 'A19', 'Weighted score by option (your answers)', tag, R['sc'].rng(0), R['sc'].rng(4), name='Score', yt='Score', size=(520, 290), yfmt='0.0', ymin=0)
    return finish(k, ex, ch, 'Factor B has the largest effect (about -6 units), but with one run per corner there is no estimate of error, so do not claim significance. Run a replicate of the best and worst corners to check, then a confirmation run at the chosen settings. The weighted score favours the option with the best effect on the response; check that its cost and risk scores are credible with the people who must run it.', 'Improve: sealing', 4)

# ============================================================ 7 CONTROL
def control(x):
    import ybd7 as D
    k = kit_of(x, 'Black control'); c, p, t, a = (k.ws(n) for n in ('Xbar-R', 'p chart', 'TPM', 'Audit'))
    q = "'Xbar-R'!"; c.set_landscape()
    k.ctrl_chart(c, 'A32', 'X-bar chart (limits from the first 15 subgroups)', 'Xbar-R', 'A', 'G', 4, [float(v) for v in D.XB], q + '$K$3', q + '$K$6', q + '$K$7', D.CL_X, D.UCLX, D.LCLX, xt='Subgroup', yt='Mean', size=(520, 290))
    k.limit_chart(c, 'H32', 'R chart', 'Xbar-R', 'A', 'H', 4, [float(v) for v in D.RG], [('UCL R', q + '$K$8', D.UCLR, GREY, 'dash'), ('R-bar', q + '$K$4', D.CL_R, GOLD, 'solid')], hi=(q + '$K$8', D.UCLR), xt='Subgroup', yt='Range', size=(520, 290), val_name='Range')
    pq = "'p chart'!"; k.limit_chart(p, 'A14', 'Daily share rejected', 'p chart', 'A', 'D', 4, [v / D.NPP for _, v in D.PCH], [('UCL', pq + '$G$4', D.U_, GREY, 'dash'), ('p-bar', pq + '$G$3', D.PB, GOLD, 'solid')], hi=(pq + '$G$4', D.U_), xt='Day', yt='Share', yfmt='0.000', size=(540, 290), val_name='Share')
    k.col_chart(t, 'D3', 'Minutes lost per week by loss type', 'TPM', '$A$4:$A$9', '$B$4:$B$9', name='Minutes', yt='Minutes', size=(500, 290), yfmt='0', ymin=0)
    k.line_chart(a, 'H3', 'Audit score against the standard', 'Audit', '$A$4:$A$15', [('Score', '$B$4:$B$15', INKC, False, True), ('Standard', '$C$4:$C$15', GREY, True, False)], xt='Month', yt='Score', size=(500, 290), yfmt='0', ymin=60, ymax=100)
    r = np.random.default_rng(671); SG = np.round(np.array([r.normal(50.0 + (1.2 if g >= 12 else 0), 0.8, 5) for g in range(18)]), 1); XB = SG.mean(axis=1); RG = SG.max(axis=1) - SG.min(axis=1)
    GM, RB = float(XB[:12].mean()), float(RG[:12].mean()); A2, D4 = 0.577, 2.114; UX, LX, UR = GM + A2 * RB, GM - A2 * RB, D4 * RB; OUTN = sum(1 for v in XB if v > UX or v < LX)
    LS = [('Breakdowns', 70), ('Setup', 50), ('Minor stops', 40), ('Reduced speed', 32), ('Start-up rejects', 18), ('Rejects', 10)]; LT = sum(v for _, v in LS); FAIL, OPH, REP = 5, 200.0, 70.0
    AUD = [95, 94, 92, 90, 89, 86, 84]; MO = list(range(1, 8)); sl = float(np.polyfit(MO, AUD, 1)[0])
    def ex(xs_):
        L = Lay(xs_)
        xb = L.put(0, 'Seal strength, N', ['Subgroup', 'x1', 'x2', 'x3', 'x4', 'x5', 'Mean'], [[i + 1, *[float(v) for v in SG[i]], Ans(float(XB[i]), 'AVERAGE of the five.', '2', f=lambda r: '=AVERAGE(B%d:F%d)' % (r, r))] for i in range(18)], fmts={1: '1', 2: '1', 3: '1', 4: '1', 5: '1'})
        rg_ = L.put(8, 'Ranges', ['Subgroup', 'Range'], [[i + 1, Ans(float(RG[i]), 'MAX - MIN of the five.', '2', f=lambda r: '=MAX(B%d:F%d)-MIN(B%d:F%d)' % (r, r, r, r))] for i in range(18)], fmts={0: 'int'})

        g = xs_.given(24, 15, 'Figures given in the questions', [('Operating hours', OPH, 'int'), ('Failures', FAIL, 'int'), ('Repair hours', REP, 'int'), ('A2 for subgroups of 5 (table constant)', A2, '0.000'), ('D4 for subgroups of 5 (table constant)', D4, '0.000')] + [('Audit score, month %d' % (i + 1), a_, 'int') for i, a_ in enumerate(AUD)])
        qs = xs_.questions(2, 15, 'Answers (limits from the first 12 subgroups)', [('Grand average (N)', Ans(GM, 'AVERAGE of the first 12 means.', '3', f=lambda r: '=AVERAGE($G$5:$G$16)')), ('R-bar', Ans(RB, 'AVERAGE of the first 12 ranges.', '3', f=lambda r: '=AVERAGE($J$5:$J$16)')), ('UCL X-bar', Ans(UX, 'Grand average + 0.577 x R-bar.', '3', f=lambda r: '=Q5+%s*Q6' % g[3])), ('LCL X-bar', Ans(LX, 'Grand average - 0.577 x R-bar.', '3', f=lambda r: '=Q5-%s*Q6' % g[3])), ('UCL R', Ans(UR, '2.114 x R-bar.', '3', f=lambda r: '=%s*Q6' % g[4])), ('Subgroups outside the X-bar limits', Ans(OUTN, 'Count the means beyond either limit.', 'int', f=lambda r: '=COUNTIF($G$5:$G$22,">"&Q7)+COUNTIF($G$5:$G$22,"<"&Q8)')),
            ('MTBF (h): operating hours and failures below', Ans(OPH / FAIL, 'Operating hours / failures.', '1', f=lambda r: '=%s/%s' % (g[0], g[1]))), ('MTTR (h): repair hours below', Ans(REP / FAIL, 'Repair hours / failures.', '1', f=lambda r: '=%s/%s' % (g[2], g[1]))), ('Availability', Ans((OPH / FAIL) / (OPH / FAIL + REP / FAIL), 'MTBF / (MTBF + MTTR).', 'pct', f=lambda r: '=Q11/(Q11+Q12)')), ('Audit slope (points a month)', Ans(sl, 'SLOPE(score, month) for the 7 audit scores below.', '2', f=lambda r: '=SLOPE(%s:%s,ROW(%s:%s)-ROW(%s)+1)' % (g[5], g[11], g[5], g[11], g[5])))])
        xs_.box(14, 15, 'The last six subgroups run high and some are outside the limits. What do you do on the line, and what do you not do? (3 to 4 sentences)', 2, 5)
        return dict(xb=xb, rg=rg_, q=qs)
    ex.widths = WID
    def ch(k_, ws, R, tag):
        fill = tag != 'Exercise'; xb, rg, q_ = R['xb'], R['rg'], R['q']; c_ = lambda i: q_.cell(i, 1)
        k_.ctrl_chart(ws, 'A4', 'X-bar chart of your subgroup means', tag, xb.L(0), xb.L(6), xb.r0, [float(v) if fill else None for v in XB], c_(0), c_(2), c_(3), GM if fill else None, UX if fill else None, LX if fill else None, xt='Subgroup', yt='N', size=(520, 300))
        k_.limit_chart(ws, 'J4', 'R chart of your ranges', tag, rg.L(0), rg.L(1), rg.r0, [float(v) if fill else None for v in RG], [('UCL R', c_(4), UR if fill else None, GREY, 'dash'), ('R-bar', c_(1), RB if fill else None, GOLD, 'solid')], hi=(c_(4), UR if fill else None), xt='Subgroup', yt='N', size=(520, 300), val_name='Range')
    return finish(k, ex, ch, 'The last six subgroup means run above the centre line and some are beyond the UCL, so the process shifted around subgroup 13. Look for what changed (heater setting, film lot, a sealing-bar replacement) before you adjust anything, and do not recalculate the limits until the cause is found. Availability is about 74 percent on the TPM figures, so breakdowns and setup are the first loss to attack. The audit score falls about 1.9 points a month: assign an owner.', 'Control: sealing line', 4)

# ============================================================ 8 DESIGN
def design(x):
    import ybd8 as D
    k = kit_of(x, 'Black design'); q, r, t = (k.ws(n) for n in ('QFD', 'Reliability', 'Tolerance'))
    k.col_chart(q, 'H3', 'Technical score by feature', 'QFD', '$C$3:$F$3', '$C$9:$F$9', name='Score', yt='Score', size=(500, 290), yfmt='0', ymin=0)
    k.col_chart(r, 'D3', 'Reliability of each part', 'Reliability', '$A$4:$A$7', '$B$4:$B$7', name='Reliability', yt='Reliability', size=(480, 290), yfmt='0.0000', ymin=0.997, ymax=1)
    k.col_chart(t, 'F3', 'Worst case, RSS and specification (mm)', 'Tolerance', '$A$9:$A$11', '$B$9:$B$11', name='mm', yt='mm', size=(480, 290), yfmt='0.00', ymin=0)
    NE = [('Easy to open', 5), ('Stays sealed', 4), ('Low cost', 3)]; FE = ['Seal width', 'Peel force', 'Film gauge']; RL = [[9, 3, 1], [9, 5, 3], [1, 1, 9]]; SCR = [sum(w * RL[i][j] for i, (_, w) in enumerate(NE)) for j in range(3)]
    PT = [('Seal', 0.9985), ('Film', 0.9992), ('Valve', 0.9970)]; SYS = float(np.prod([v for _, v in PT])); PAIR = 1 - (1 - 0.9970) ** 2; SYS2 = SYS / 0.9970 * PAIR
    TP = [('Housing', 62.00, 0.15), ('Seal ring', 3.00, 0.05), ('Seal ring', 3.00, 0.05), ('Gap', 1.00, 0.10)]; WC = sum(t_ for *_, t_ in TP); RSS = math.sqrt(sum(t_ ** 2 for *_, t_ in TP)); SPEC = 0.30; KK = 120 / SPEC ** 2; LOSS = KK * 0.2 ** 2
    def ex(xs_):
        L = Lay(xs_)
        qf = L.put(0, 'House of quality', ['Need', 'Weight'] + FE, [[n, w, *RL[i]] for i, (n, w) in enumerate(NE)], fmts={1: 'int', 2: 'int', 3: 'int', 4: 'int'})
        sc = L.put(0, 'Technical score', ['Feature', 'Score'], [[f, Ans(s, 'SUMPRODUCT of the need weights and the relationship scores in that column.', 'int', f=lambda r: '=SUMPRODUCT($B$5:$B$7,%s$5:%s$7)' % (chr(ord('C') + r - 11), chr(ord('C') + r - 11)))] for f, s in zip(FE, SCR)])
        rl = L.put(8, 'Part reliability', ['Part', 'Reliability'], [[n, v] for n, v in PT], fmts={1: '4'})
        sy = L.put(8, 'System', ['Case', 'Reliability'], [['Series', Ans(SYS, 'Product of the three.', '4', f=lambda r: '=PRODUCT($J$5:$J$7)')], ['Valve doubled', Ans(SYS2, 'Series product with the valve replaced by 1 - (1 - 0.9970)^2.', '4', f=lambda r: '=J11/$J$7*(1-(1-$J$7)^2)')]])
        tl = L.put(8, 'Stack-up, mm', ['Part', 'Nominal', 'Tolerance'], [[n, nm, tl_] for n, nm, tl_ in TP], fmts={1: '2', 2: '2'})
        tr = L.put(8, 'Tolerance result', ['Method', 'mm'], [['Worst case', Ans(WC, 'Sum of the tolerances.', '2', f=lambda r: '=SUM($K$16:$K$19)')], ['RSS', Ans(RSS, 'SQRT(sum of squared tolerances).', '2', f=lambda r: '=SQRT(SUMSQ($K$16:$K$19))')], ['Specification', SPEC]], fmts={1: '2'})
        g = xs_.given(17, 15, 'Figures given in the questions', [('Loss at the tolerance limit ($)', 120, 'int'), ('Tolerance limit (mm)', 0.3, '0.00'), ('Deviation to price (mm)', 0.2, '0.00')])
        q = xs_.questions(2, 15, 'Answers', [('Feature with the highest technical score', Ans(SCR.index(max(SCR)) + 1, 'Column number (1 to 3) of the largest score.', 'int', f=lambda r: '=MATCH(MAX($B$11:$B$13),$B$11:$B$13,0)')), ('Loss constant k ($/mm^2): loss and limit below', Ans(KK, 'Loss / limit^2.', '1', f=lambda r: '=%s/%s^2' % (g[0], g[1]))), ('Loss at the deviation below ($)', Ans(LOSS, 'k x deviation^2.', '2', f=lambda r: '=Q6*%s^2' % g[2]))])
        xs_.box(7, 15, 'Worst case exceeds the specification but RSS does not. When is RSS a fair basis for the design, and what would you ask the supplier for? (3 to 4 sentences)', 2, 5)
        return dict(sc=sc, sy=sy, tr=tr, q=q)
    ex.widths = WID
    def ch(k_, ws, R, tag):
        k_.col_chart(ws, 'A4', 'Technical score by feature (your answers)', tag, R['sc'].rng(0), R['sc'].rng(1), name='Score', yt='Score', size=(520, 290), yfmt='0', ymin=0)
        k_.col_chart(ws, 'J4', 'System reliability with and without a doubled valve (your answers)', tag, R['sy'].rng(0), R['sy'].rng(1), name='Reliability', yt='Reliability', size=(520, 290), yfmt='0.0000', ymin=0.99, ymax=1)
        k_.col_chart(ws, 'A19', 'Stack-up result against the specification (mm)', tag, R['tr'].rng(0), R['tr'].rng(1), name='mm', yt='mm', size=(520, 290), yfmt='0.00', ymin=0)
    return finish(k, ex, ch, 'RSS is a fair basis only when the dimensions vary independently and are centred, and the process is capable on each one; ask the supplier for capability data (Cpk) on the housing and seal ring before you rely on it, and use worst case for any dimension that is a safety limit. Doubling the valve raises system reliability from about 0.9947 to 0.9977 at the cost of a second valve; check the cost against the loss from a failure. Technical score favours the seal width.', 'Design: pouch', 3)
