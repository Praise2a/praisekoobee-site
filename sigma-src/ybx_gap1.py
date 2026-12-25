"""Black Belt organize workbook: worked tabs for the project-organization lessons added after the first Black release.
Inputs (yellow) are the lesson's own simulated Prairie Works numbers; every result is a live formula. Each tab has a native chart."""
import math
import numpy as np
import scipy.stats as S
import green_course, black_course
import yb11 as A, yb12 as B
from mbx import *
from ybxl import WB


def write(outdir):
    steps = ['Screening: weighted scores for candidate projects against a screen, and expected annual loss for each business risk.',
             'Team: how well each team type copes with the constraints, member selection scores, nominal group technique and multivoting, and the cost of a meeting.',
             'Training: skill gaps against a required level, before and after scores with the paired test, and the return on the training.',
             'Segments: complaints per 100 shipments and share of complaints for each customer segment, and the SMART goal arithmetic.',
             'Network: earliest and latest times, float and the critical path for a project, from the durations and the predecessors.',
             'Flow: takt, lead time and process cycle efficiency for a value stream; walking distance before and after a layout change; first-pass yield and the hidden factory.']
    x = new(outdir, 'black-organize-workbook.xlsx', 'Black Belt organize workbook (simulated data)', steps); H, B_, IN = x.H, x.B, x.IN

    # ---- Screening
    s = x.sheet('Screening', 'Weighted project screen and expected annual loss', {'A:A': 50, 'B:H': 15})
    s.write('A2', 'Criterion', H)
    for j, c in enumerate(A.CRIT): s.write(1, 1 + j, c, H); s.write(2, 1 + j, A.WTS[j], IN)
    s.write('A3', 'Weight (percent)', H); s.write_formula('G3', '=SUM(B3:F3)', x.B, sum(A.WTS)); s.write('H3', '(should be 100)', B_)
    s.write('A4', 'Screen: weighted score needed', H); s.write('B4', A.THR, IN)
    names = list(A.CAND)
    rows = []
    for i, n in enumerate(names):
        r = 7 + i
        rows.append([n] + A.CAND[n] + [F('=SUMPRODUCT(B%d:F%d,$B$3:$F$3)/100' % (r, r), A.SCORE[n], 'n2'), F('=IF(G%d>=$B$4,"Pass","No")' % r, 'Pass' if A.SCORE[n] >= A.THR else 'No', 'b')])
    grid(x, s, 5, 0, ['Candidate project (scores 1 to 5)'] + A.CRIT + ['Weighted score', 'Result'], rows)
    kv(x, s, 12, 0, [('Candidates that pass', F('=COUNTIF(H7:H11,"Pass")', len(A.PASS), 'b'))])
    rrows = []
    for i, (a, pr, loss, cost) in enumerate(A.RISK):
        r = 17 + i; eal = pr * loss
        rrows.append([a, pr, loss, F('=B%d*C%d' % (r, r), eal, 'm'), cost, F('=D%d/E%d' % (r, r), eal / cost, 'n2')])
    grid(x, s, 15, 0, ['Business risk', 'Chance per year', 'Loss if it happens ($)', 'Expected annual loss ($)', 'Plan cost per year ($)', 'Loss avoided per $1 of plan'], rrows)
    kv(x, s, 21, 0, [('Total expected annual loss ($)', F('=SUM(D17:D20)', A.TOTAL_EAL, 'm')), ('Risk with the most loss avoided per $1 of plan', F('=INDEX(A17:A20,MATCH(MAX(F17:F20),F17:F20,0))', A.BEST[0], 'b'))])
    s.set_column('A:A', 50)

    # ---- Team
    s = x.sheet('Team', 'Team types, selection, nominal group technique, multivoting and meeting cost', {'A:A': 34, 'B:H': 16})
    tt = list(A.RATE)
    rows = [[k] + A.RATE[k] + [F('=SUM(B%d:E%d)' % (4 + i, 4 + i), A.SC_T[k], 'b')] for i, k in enumerate(tt)]
    grid(x, s, 2, 0, ['Team type (1 poor to 3 good)'] + A.CON + ['Total'], rows)
    kv(x, s, 6, 0, [('Best fit for these constraints', F('=INDEX(A4:A6,MATCH(MAX(F4:F6),F4:F6,0))', A.BEST_T, 'b'))])
    s.write('A9', 'Weight (percent)', H)
    for j, w in enumerate(A.MW): s.write(8, 1 + j, w, IN)
    mem = list(A.MEMS)
    rows = [[m] + A.MEMS[m] + [F('=SUMPRODUCT(B%d:E%d,$B$9:$E$9)/100' % (11 + i, 11 + i), A.MS[m], 'n2')] for i, m in enumerate(mem)]
    grid(x, s, 9, 0, ['Candidate (1 to 5)', 'Ability to influence', 'Openness to change', 'Skills and expertise', 'Availability', 'Weighted score'], rows)
    kv(x, s, 14, 0, [('Highest weighted score', F('=INDEX(A11:A14,MATCH(MAX(F11:F14),F11:F14,0))', A.TOPM, 'b'))])
    rows = [[A.IDEAS[i]] + [A.RANKS[m][i] for m in range(6)] + [F('=SUM(B%d:G%d)' % (18 + i, 18 + i), A.RT[i], 'b')] for i in range(5)]
    grid(x, s, 16, 0, ['Idea (rank 1 = best)'] + ['M%d' % (i + 1) for i in range(6)] + ['Rank total (lower is better)'], rows)
    kv(x, s, 22, 0, [('Idea with the lowest rank total', F('=INDEX(A18:A22,MATCH(MIN(H18:H22),H18:H22,0))', A.TOPN, 'b'))])
    rows = [['Member %d' % (m + 1)] + [v + 1 for v in A.VOTES[m]] for m in range(8)]
    grid(x, s, 25, 0, ['Multivoting: option number voted for', 'Vote 1', 'Vote 2', 'Vote 3'], rows)
    rows = [[i + 1, A.OPT[i], F('=COUNTIF($B$27:$D$34,A%d)' % (38 + i), A.VT[i], 'b')] for i in range(len(A.OPT))]
    grid(x, s, 36, 0, ['Option number', 'Option', 'Votes'], rows)
    s.write('A48', 'People at the meeting', H); s.write('B48', A.NM, IN); s.write('A49', 'Loaded cost per person-hour ($)', H); s.write('B49', A.HR, IN)
    s.write('A50', 'Length (hours)', H); s.write('B50', A.DUR, IN); s.write('A51', 'Cost of one meeting ($)', H); s.write_formula('B51', '=B48*B49*B50', x.M, A.NM * A.HR * A.DUR)
    s.set_column('B:B', 28)

    # ---- Training
    s = x.sheet('Training', 'Skill gaps, before and after scores, and return on the training', {'A:A': 36, 'B:E': 22})
    s.write('A3', 'Required level (1 to 5)', H); s.write('B3', A.REQ, IN)
    ops = list(A.LEVELS)
    rows = [[o] + A.LEVELS[o] for o in ops]
    grid(x, s, 4, 0, ['Operator (current level)'] + A.SK, rows)
    s.set_row(4, 48)
    s.write('A12', 'Average gap below the requirement', H)
    for j, c in enumerate('BCDE'): s.write_formula('%s12' % c, '=SUMPRODUCT((%s6:%s11<$B$3)*($B$3-%s6:%s11))/COUNT(%s6:%s11)' % ((c,) * 6), x.N2, A.GAPS[j])
    s.write('A13', 'Skill with the largest gap', H); s.write_formula('B13', '=INDEX(B5:E5,MATCH(MAX(B12:E12),B12:E12,0))', x.B, A.BIG)
    D = A.D; sd = float(np.std(D, ddof=1))
    rows = [['L%d' % (i + 1), A.PRE[i], A.POST[i], F('=C%d-B%d' % (17 + i, 17 + i), D[i], 'b')] for i in range(12)]
    grid(x, s, 15, 0, ['Learner', 'Before (%)', 'After (%)', 'Gain'], rows)
    kv(x, s, 28, 0, [('Learners', F('=COUNT(D17:D28)', 12, 'b')), ('Mean gain (points)', F('=AVERAGE(D17:D28)', A.GAIN, 'n2')), ('Standard deviation of the gain', F('=STDEV(D17:D28)', sd, 'n2')),
                     ('t statistic', F('=B30/(B31/SQRT(B29))', float(A.TT), 'n2')), ('p value (two-sided)', F('=TDIST(ABS(B32),B29-1,2)', float(A.PP), 'b')), ('Normalized gain', F('=B30/(100-AVERAGE(B17:B28))', A.NG, 'n4'))])
    kv(x, s, 35, 0, [('Operators', A.N_TR), ('Hours per person', A.H_TR), ('Loaded rate ($ an hour)', A.RATE_TR), ('Materials ($)', A.MAT), ('Trainer ($)', A.TRAINER),
                     ('Paid time ($)', F('=B36*B37*B38', A.WAGE, 'm')), ('Total cost ($)', F('=B41+B39+B40', A.COST_TR, 'm')), ('Benefit ($)', A.BEN), ('Return on investment (%)', F('=100*(B43-B42)/B42', A.ROI, 'n2'))])

    # ---- Segments
    s = x.sheet('Segments', 'Complaints by customer segment', {'A:A': 34, 'B:F': 18})
    rows = []
    for i, (n, sh, ship, cmp_) in enumerate(B.SEG):
        r = 4 + i
        rows.append([n, sh, ship, cmp_, F('=D%d/C%d*100' % (r, r), cmp_ / ship * 100, 'n2'), F('=D%d/SUM($D$4:$D$8)*100' % r, cmp_ / B.TOT_C * 100, 'n2')])
    grid(x, s, 2, 0, ['Segment', 'Share of revenue (%)', 'Shipments a month', 'Complaints a month', 'Complaints per 100 shipments', 'Share of all complaints (%)'], rows)
    s.set_row(2, 48)
    kv(x, s, 9, 0, [('Total complaints a month', F('=SUM(D4:D8)', B.TOT_C, 'b')), ('Share of complaints from the top two segments (%)', F('=(LARGE(D4:D8,1)+LARGE(D4:D8,2))/SUM(D4:D8)*100', B.TOP2, 'n2')),
                    ('Worst complaint rate (per 100 shipments)', F('=MAX(E4:E8)', B.WORST[1], 'n2')), ('Segment with the worst rate', F('=INDEX(A4:A8,MATCH(MAX(E4:E8),E4:E8,0))', B.WORST[0], 'b'))])
    kv(x, s, 15, 0, [('On-time delivery, baseline (%)', B.BASE), ('On-time delivery, target (%)', B.TARG), ('Points to gain', F('=B17-B16', B.GAPPT, 'n2')), ('Late-shipment rate, baseline (%)', B.ERRB), ('Late-shipment rate, target (%)', B.ERRT),
                     ('Reduction in the late rate (%)', F('=(B19-B20)/B19*100', B.RED, 'n2'))])
    s.set_column('A:A', 48)

    # ---- Network
    s = x.sheet('Network', 'Critical path from durations and predecessors', {'A:A': 24, 'B:B': 12, 'C:C': 64, 'D:I': 13})
    names = list(B.TASKS); row = {n: 5 + i for i, n in enumerate(names)}
    succ = {n: [m for m in names if n in B.TASKS[m][1]] for n in names}
    for j, hd in enumerate(['Task', 'Duration (weeks)', 'Comes after', 'Earliest start', 'Earliest finish', 'Latest start', 'Latest finish', 'Float', 'On the critical path?']): s.write(3, j, hd, H)
    s.set_row(3, 34)
    for n in names:
        r = row[n]; d, pre = B.TASKS[n]; es, ef, ls, lf, fl = B.TIMES[n]
        s.write(r - 1, 0, n, B_); s.write(r - 1, 1, d, IN); s.write(r - 1, 2, ', '.join(pre) if pre else '(start)', B_)
        s.write_formula(r - 1, 3, '=MAX(%s)' % ','.join('E%d' % row[p] for p in pre) if pre else '=0', x.B, es)
        s.write_formula(r - 1, 4, '=D%d+B%d' % (r, r), x.B, ef)
        s.write_formula(r - 1, 6, '=MIN(%s)' % ','.join('F%d' % row[m] for m in succ[n]) if succ[n] else '=$B$16', x.B, lf)
        s.write_formula(r - 1, 5, '=G%d-B%d' % (r, r), x.B, ls)
        s.write_formula(r - 1, 7, '=F%d-D%d' % (r, r), x.B, fl)
        s.write_formula(r - 1, 8, '=IF(H%d=0,"Critical","")' % r, x.B, 'Critical' if fl == 0 else '')
    kv(x, s, 15, 0, [('Project length (weeks)', F('=MAX(E5:E14)', B.END, 'b')), ('Tasks on the critical path', F('=COUNTIF(I5:I14,"Critical")', len(B.CRIT), 'b')), ('Most float (weeks)', F('=MAX(H5:H14)', max(B.FLT.values()), 'b'))])

    # ---- Flow
    s = x.sheet('Flow', 'Takt, lead time, walking distance and the hidden factory', {'A:A': 40, 'B:F': 16})
    kv(x, s, 2, 0, [('Demand a day (units)', B.DEM), ('Available minutes a day', B.AVAIL), ('Takt time (minutes per unit)', F('=B4/B3', B.TAKT, 'n2'))])
    rows = [[n, c, w, F('=IF(B%d>$B$5,"Slower than takt","")' % (8 + i), 'Slower than takt' if c > B.TAKT else '', 'b'), F('=C%d/$B$3' % (8 + i), w / B.DEM, 'n2')] for i, (n, c, w) in enumerate(B.STEPS)]
    grid(x, s, 6, 0, ['Step', 'Process time per unit (min)', 'Units waiting before it', 'Takt check', 'Days of waiting'], rows)
    s.set_row(6, 34)
    kv(x, s, 13, 0, [('Process time (minutes)', F('=SUM(B8:B12)', B.PT, 'n2')), ('Units in the line', F('=SUM(C8:C12)', B.WIP, 'b')), ('Lead time (days)', F('=B15/B3', B.LT_DAYS, 'n2')), ('Lead time (minutes)', F('=B16*B4', B.LT_MIN, 'n2')), ('Process cycle efficiency (%)', F('=B14/B17*100', B.PCE, 'n4'))])
    stn = list(B.STN)
    grid(x, s, 19, 0, ['Station', 'x (m)', 'y (m)'], [[n, B.STN[n][0], B.STN[n][1]] for n in stn])
    def legs(order, r0):
        rows = []
        for i, (a, b2) in enumerate(zip(order, order[1:])):
            r = r0 + 2 + i
            d = math.hypot(B.STN[a][0] - B.STN[b2][0], B.STN[a][1] - B.STN[b2][1])
            rows.append([a, b2, F('=SQRT((VLOOKUP(A%d,$A$21:$C$26,2,0)-VLOOKUP(B%d,$A$21:$C$26,2,0))^2+(VLOOKUP(A%d,$A$21:$C$26,3,0)-VLOOKUP(B%d,$A$21:$C$26,3,0))^2)' % (r, r, r, r), d, 'n2')])
        return rows
    grid(x, s, 29, 0, ['Before: from', 'to', 'Distance (m)'], legs(B.ORD_B, 29))
    grid(x, s, 38, 0, ['After: from', 'to', 'Distance (m)'], legs(B.ORD_A, 38))
    s.write('A47', 'Distance per round before (m)', H); s.write_formula('B47', '=SUM(C31:C36)', x.N2, B.DB)
    s.write('A48', 'Distance per round after (m)', H); s.write_formula('B48', '=SUM(C40:C45)', x.N2, B.DA)
    s.write('A49', 'Rounds per shift', H); s.write('B49', B.CYC, IN)
    s.write('A50', 'Metres saved per shift', H); s.write_formula('B50', '=(B47-B48)*B49', x.N2, B.SAV)
    grid(x, s, 51, 0, ['Step', 'First-pass yield', 'Fraction reworked'], [[n, B.FIRST[n], F('=1-B%d' % (53 + i), B.REW[n], 'n4')] for i, n in enumerate(B.FIRST)])
    kv(x, s, 58, 0, [('Rolled throughput yield', F('=PRODUCT(B53:B57)', B.RTY, 'n4')), ('Final yield after rework', B.FINAL), ('Units a day', B.UNITS_DAY), ('Rework cost per unit ($)', B.RWCOST),
                     ('Hidden factory cost a day ($)', F('=SUM(C53:C57)*B61*B62', B.HIDDEN, 'm'))])
    s.set_column('A:A', 40)

    k = kit_of(x, 'Black organize')
    k.col_chart(k.ws('Screening'), 'J3', 'Weighted screening score', 'Screening', '$A$7:$A$11', '$G$7:$G$11', name='Score', yt='Score out of 5', size=(560, 300), yfmt='0.00', ymin=0)
    k.col_chart(k.ws('Screening'), 'J20', 'Expected annual loss by risk ($)', 'Screening', '$A$17:$A$20', '$D$17:$D$20', name='$', yt='$', size=(560, 300), yfmt='#,##0', ymin=0)
    k.col_chart(k.ws('Team'), 'J3', 'Rank total by idea (lower is better)', 'Team', '$A$18:$A$22', '$H$18:$H$22', name='Rank total', yt='Rank total', size=(560, 300), yfmt='0', ymin=0)
    k.col_chart(k.ws('Team'), 'J20', 'Votes by option', 'Team', '$B$38:$B$46', '$C$38:$C$46', name='Votes', yt='Votes', size=(620, 300), yfmt='0', ymin=0)
    k.col_chart(k.ws('Training'), 'G3', 'Average gap below the requirement, by skill', 'Training', '$B$5:$E$5', '$B$12:$E$12', name='Gap', yt='Levels', size=(560, 300), yfmt='0.0', ymin=0)
    k.multi_chart(k.ws('Training'), 'G20', 'Score before and after, by learner', 'Training', '$A$17:$A$28', [('Before', '$B$17:$B$28', GREY), ('After', '$C$17:$C$28', GOLD)], yt='Score (%)', size=(560, 300), yfmt='0', ymin=0)
    k.col_chart(k.ws('Segments'), 'H3', 'Complaints per 100 shipments, by segment', 'Segments', '$A$4:$A$8', '$E$4:$E$8', name='Per 100', yt='Complaints per 100 shipments', size=(560, 300), yfmt='0.0', ymin=0)
    k.multi_chart(k.ws('Network'), 'K3', 'Duration and float of each task (weeks)', 'Network', '$A$5:$A$14', [('Duration', '$B$5:$B$14', GOLD), ('Float', '$H$5:$H$14', GREY)], yt='Weeks', size=(640, 320), yfmt='0', ymin=0)
    k.col_chart(k.ws('Flow'), 'H3', 'Units waiting before each step', 'Flow', '$A$8:$A$12', '$C$8:$C$12', name='Units', yt='Units', size=(520, 300), yfmt='#,##0', ymin=0)
    k.multi_chart(k.ws('Flow'), 'H20', 'Walking distance per round (m)', 'Flow', '$A$47:$A$48', [('Metres', '$B$47:$B$48', GOLD)], yt='Metres', size=(420, 280), yfmt='0', ymin=0)
    def ex(xs_):
        L = Lay(xs_)
        cand = [('Faster emergency results', [4, 5, 3, 5, 3]), ('Fewer repeat tests', [3, 4, 5, 3, 2]), ('New courier route', [2, 3, 4, 4, 3]), ('Cleaner specimen label', [3, 4, 3, 3, 4])]
        w = [30, 25, 15, 20, 10]
        a = L.put(0, 'Weights 30, 25, 15, 20, 10 (safety, quality, cost, delivery, people)', ['Project', 'Safety', 'Quality', 'Cost', 'Delivery', 'People', 'Weighted score'],
                  [[n] + v + [Ans(sum(x_ * y_ for x_, y_ in zip(v, w)) / 100, 'Multiply each score by its weight and divide by 100.', '2', f=lambda r: '=(B%d*30+C%d*25+D%d*15+E%d*20+F%d*10)/100' % ((r,) * 5))] for n, v in cand], fmts={1: 'int', 2: 'int', 3: 'int', 4: 'int', 5: 'int'})
        tk = [('Plan', 2, []), ('Order', 4, [0]), ('Train', 3, [0]), ('Trial', 2, [1, 2])]
        d = [t[1] for t in tk]; ef0 = d[0]; ef1 = ef0 + d[1]; ef2 = ef0 + d[2]; trial = max(ef1, ef2) + d[3]
        b = L.put(8, 'Durations in weeks', ['Task', 'Weeks', 'Comes after'], [[n, dd, ', '.join(tk[p][0] for p in pre) or '(start)'] for n, dd, pre in tk], fmts={1: 'int'})
        q = xs_.questions(2, 15, 'Answers', [('Highest weighted score', Ans(max(sum(x_ * y_ for x_, y_ in zip(v, w)) / 100 for _n, v in cand), 'The largest score in the table.', '2', f=lambda r: '=MAX($G$5:$G$8)')),
                                               ('Project length (weeks)', Ans(trial, 'Plan, then the longer of ordering and training, then the trial: 2 + 4 + 2.', 'int', f=lambda r: '=J5+MAX(J6,J7)+J8'))])
        xs_.box(9, 15, 'Which project would you take forward, and what would you check about the scores before you did? (3 to 4 sentences)', 2, 5)
        return dict(a=a, q=q)
    ex.widths = E.WID
    def ch(k_, ws, R, tag): k_.col_chart(ws, 'A4', 'Weighted score by project (your answers)', tag, R['a'].rng(0), R['a'].rng(6), name='Score', yt='Score', size=(520, 290), yfmt='0.00', ymin=0)
    finish(k, ex, ch, 'Faster emergency results scores highest (4.20). The project takes 8 weeks: plan 2, order 4, trial 2.', 'Black organize', len(steps))
    cov('organize', 'business-systems-swot-screening-and-continuity', 'team-types-selection-leadership-meetings-and-decisions', 'training-needs-delivery-and-evaluation-worked-through',
        'segmentation-sipoc-ctq-trees-smart-goals-and-charter-reviews', 'wbs-network-gantt-raci-toll-gates-and-planning-diagrams', 'process-analysis-tools-vsm-spaghetti-gemba-and-the-hidden-factory')

if __name__ == '__main__':
    import sys; write(sys.argv[1] if len(sys.argv) > 1 else '/tmp/gap1')
