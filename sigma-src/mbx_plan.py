"""Master Black Belt plan workbook: Domain I tabs. Inputs typed; results are live formulas."""
import math
from mbx import *
import ymb1 as A1, ymb2 as A2, ymb13 as A13

def write(outdir):
    steps = ['X matrix: weighted link scores of projects to objectives, and the coverage of each objective.', 'Line of sight: how much of an objective one project owns.', 'Belts: starts, belts, cost and benefit, and how they move with the completion rate.', 'Constraint: station capacities and the gain from moving the constraint.',
             'Qualify: weighted qualification scores and the funnel from ideas to approved projects.', 'Force field: driving and restraining forces and the net.', 'Pipeline: stage counts, average time in a stage by Little\u2019s law, expected value and the retire flag.', 'Funding: expected net value of each candidate and the best set under the budget.',
             'Cascade: an enterprise goal split by a rule, capped and passed on by catchball.', 'Rollout: three waves, quarter by quarter cash flow, peak need and payback.', 'Workshop: weighted idea scores, threshold and funnel.']
    x = new(outdir, 'master-plan-workbook.xlsx', 'Master Black Belt planning workbook (simulated data)', steps); H, B, IN = x.H, x.B, x.IN
    # ---- X matrix
    s = x.sheet('X matrix', 'Objectives, projects and link strength', {'A:A': 34, 'B:E': 16})
    s.set_row(2, 48); s.write('A3', 'Objective', H); s.write('A4', 'Weight', H)
    for j, (n, w) in enumerate(A1.OBJ): s.write(2, 1 + j, n, H); s.write(3, 1 + j, w, IN)
    s.write_row('A6', ['Project'] + ['Link to objective %d (0, 1, 3 or 9)' % (j + 1) for j in range(3)] + ['Weighted score'], H)
    for i, (n, lk) in enumerate(A1.PJ):
        r = 6 + i; s.write(r, 0, n, B)
        for j, v in enumerate(lk): s.write(r, 1 + j, v, IN)
        s.write_formula(r, 4, '=SUMPRODUCT($B$4:$D$4,B%d:D%d)' % (r + 1, r + 1), x.N2, A1.SCORE[i])
    s.write('A13', 'Total link strength', H)
    for j, c in enumerate('BCD'): s.write_formula(12, 1 + j, '=SUM(%s7:%s12)' % (c, c), B, A1.COVER[j])
    s.write('A14', 'Share of link strength on objective 3 (%)', H); s.write_formula('B14', '=100*D13/SUM(B13:D13)', x.N2, A1.SAFE_SH)
    # ---- Line of sight
    s = x.sheet('Line of sight', 'How much of the gap does one project own?', {'A:A': 44, 'B:B': 14, 'C:C': 4, 'D:D': 28, 'E:E': 18})
    kv(x, s, 2, 0, [('Orders a year', A1.ORD), ('Late share today', A1.LATE0), ('Target late share', A1.LATE_T), ('Cost of a late order ($)', A1.COST_LATE), ('Share of the slitter cause the project removes', A1.EFF),
                    ('Late orders now', F('=B3*B4', A1.LATE_N, 'n2')), ('Orders to remove to reach the target (the gap)', F('=B3*(B4-B5)', A1.GAP_N, 'n2')), ('Late orders the project avoids', F('=B8*E4*B7', A1.PROJ_N, 'n2')),
                    ('On-time delivery after the project (%)', F('=100*(1-(B8-B10)/B3)', A1.OTD_AFTER, 'n2')), ('Share of the gap the project owns (%)', F('=100*B10/B9', A1.SH_GAP, 'n2')), ('Annual value ($)', F('=B10*B6', A1.VAL, 'm'))])
    grid(x, s, 2, 3, ['Cause of late orders', 'Share of late orders'], [[n, v] for n, v in A1.CAUSES])
    # ---- Belts
    s = x.sheet('Belts', 'Starts, belts and cost', {'A:A': 36, 'B:J': 19})
    rows = []
    for i, (nm, d) in enumerate((('Large projects', A1.PB), ('Small projects', A1.PG))):
        r = 4 + i; st = A1.BB_START if i == 0 else A1.GB_START; bn = A1.BB_N if i == 0 else A1.GB_N
        rows.append([nm, d['n'], d['fin'], d['cap'], d['ben'], d['cost'], F('=ROUNDUP(B%d/C%d,0)' % (r, r), st, 'b'), F('=ROUNDUP(G%d/D%d,0)' % (r, r), bn, 'b'), F('=H%d*F%d' % (r, r), bn * d['cost'], 'm'), F('=B%d*E%d' % (r, r), d['n'] * d['ben'], 'm')])
    grid(x, s, 2, 0, ['Size', 'Completions wanted', 'Completion rate', 'Projects per belt a year', 'Benefit per project ($)', 'Cost per belt ($)', 'Starts', 'Belts', 'Belt cost ($)', 'Benefit ($)'], rows)
    s.write('A6', 'Total', H); s.write_formula('I6', '=I4+I5', x.M, A1.COST); s.write_formula('J6', '=J4+J5', x.M, A1.BEN); s.write('A7', 'Benefit-to-cost ratio', H); s.write_formula('B7', '=J6/I6', x.N2, A1.BCR)
    sens = []
    for k_, rate in enumerate([0.5, 0.65, 0.75, 0.85, 0.95]):
        r = 12 + k_; bl = math.ceil(math.ceil(A1.PB['n'] / rate) / A1.PB['cap']); bs = math.ceil(math.ceil(A1.PG['n'] / rate) / A1.PG['cap']); cst = bl * A1.PB['cost'] + bs * A1.PG['cost']
        sens.append([rate, F('=ROUNDUP(ROUNDUP($B$4/A%d,0)/$D$4,0)' % r, bl, 'b'), F('=ROUNDUP(ROUNDUP($B$5/A%d,0)/$D$5,0)' % r, bs, 'b'), F('=B%d*$F$4+C%d*$F$5' % (r, r), cst, 'm'), F('=$J$6/D%d' % r, A1.BEN / cst, 'n2')])
    s.write('A10', 'Sensitivity to the completion rate (same rate for both sizes)', H); grid(x, s, 10, 0, ['Completion rate', 'Large belts', 'Small belts', 'Total belt cost ($)', 'Benefit-to-cost ratio'], sens)
    # ---- Constraint
    s = x.sheet('Constraint', 'Station capacity and the constraint', {'A:A': 34, 'B:D': 16})
    aft = [62, 60, 55, 70]
    grid(x, s, 2, 0, ['Station', 'Capacity now (units an hour)', 'Capacity after slitting is raised'], [[n, c, a] for (n, c), a in zip(A1.ST, aft)])
    kv(x, s, 8, 0, [('Hours a year', A1.HRS), ('Contribution margin per unit ($)', A1.CM), ('Throughput now (units an hour)', F('=MIN(B4:B7)', A1.THR0, 'n2')), ('Throughput after the change', F('=MIN(C4:C7)', A1.THR_B2, 'n2')), ('Annual gain ($)', F('=(B12-B11)*B9*B10', A1.GAIN, 'm'))])
    # ---- Qualify
    s = x.sheet('Qualify', 'Qualification score and funnel', {'A:A': 40, 'B:H': 15})
    s.set_row(2, 48); s.write('A3', 'Criterion', H); s.write('A4', 'Weight', H)
    for j, (n, w) in enumerate(A2.CR): s.write(2, 1 + j, n, H); s.write(3, 1 + j, w, IN)
    s.write('A11', 'Pass mark', H); s.write('B11', A2.PASS, IN)
    rows = [[n] + list(sc) + [F('=SUMPRODUCT($B$4:$F$4,B%d:F%d)' % (7 + i, 7 + i), A2.QS[i], 'n2'), F('=IF(G%d>=$B$11,"Yes","No")' % (7 + i), 'Yes' if A2.QS[i] >= A2.PASS else 'No', 'b')] for i, (n, sc) in enumerate(A2.CAND)]
    grid(x, s, 5, 0, ['Candidate'] + ['Rating %d (0 to 100)' % (j + 1) for j in range(5)] + ['Weighted score', 'Qualifies'], rows)
    fr = [['Ideas raised', '', A2.FUN[0][1]]]; vals = A2.FN
    for i in range(1, 4): fr.append([A2.FUN[i][0], A2.FUN[i][2], F('=C%d*B%d' % (14 + i, 15 + i), vals[i], 'n2')])
    grid(x, s, 13, 0, ['Stage', 'Pass rate', 'Ideas'], fr)
    # ---- Force field
    s = x.sheet('Force field', 'Driving and restraining forces', {'A:A': 44, 'B:B': 10, 'C:C': 4, 'D:D': 40, 'E:E': 10})
    grid(x, s, 2, 0, ['Driving force', 'Score (1 to 5)'], [[n, v] for n, v in A2.DRV]); grid(x, s, 2, 3, ['Restraining force', 'Score (1 to 5)'], [[n, v] for n, v in A2.RST])
    kv(x, s, 8, 0, [('Driving total', F('=SUM(B4:B7)', A2.SD, 'b')), ('Restraining total', F('=SUM(E4:E7)', A2.SR, 'b')), ('Net', F('=B9-B10', A2.NET, 'b')), ('Restraining after the largest is addressed', F('=B10-MAX(E4:E7)', A2.SR2, 'b')), ('Net after', F('=B9-B12', A2.NET2, 'b'))])
    grid(x, s, 15, 0, ['Chart data', 'Score'], [['Driving', F('=B9', A2.SD, 'b')], ['Restraining', F('=B10', A2.SR, 'b')], ['Restraining after the largest is addressed', F('=B12', A2.SR2, 'b')]])
    # ---- Pipeline
    s = x.sheet('Pipeline', 'Pipeline counts, time in stage and value', {'A:A': 26, 'B:B': 16, 'C:C': 30, 'D:E': 18, 'F:F': 12})
    grid(x, s, 2, 0, ['Stage', 'Projects', 'Share that moves on'], [[n, c, ('' if p_ is None else p_)] for n, c, p_ in A2.ST_])
    kv(x, s, 2, 4, [('Work in process (active)', F('=B7', A2.WIP, 'b')), ('Completions a month', A2.RATE), ('Months in the active stage', F('=F3/F4', A2.LT, 'n2'))])
    grid(x, s, 10, 0, ['Stage', 'Projects', 'Pass rate', 'Benefit each ($)', 'Expected value ($)'], [[n, c, p_, b_, F('=B%d*C%d*D%d' % (12 + i, 12 + i, 12 + i), c * p_ * b_, 'm')] for i, (n, c, p_, b_) in enumerate(A2.BEN_)])
    s.write('A14', 'Total expected value', H); s.write_formula('E14', '=SUM(E12:E13)', x.M, A2.EV)
    grid(x, s, 16, 0, ['Project', 'Months in stage', 'Note', 'Action'], [[n, a, t, F('=IF(AND(B%d>12,ISNUMBER(SEARCH("No milestone",C%d))),"Retire","Keep")' % (18 + i, 18 + i), 'Retire' if (a > 12 and 'No milestone' in t) else 'Keep', 'b')] for i, (n, a, t) in enumerate(A2.AGE)])
    s.write('A24', 'Projects to retire', H); s.write_formula('B24', '=COUNTIF(D18:D22,"Retire")', B, len(A2.RET))
    # ---- Funding
    s = x.sheet('Funding', 'Candidates and the best set under the budget', {'A:A': 34, 'B:I': 14})
    grid(x, s, 2, 0, ['Candidate', 'Cost ($)', 'Benefit if it works ($)', 'Chance of success', 'Expected net value ($)'], [[n, c, b_, p_, F('=D%d*C%d-B%d' % (4 + i, 4 + i, 4 + i), A2.EVN[i], 'm')] for i, (n, c, b_, p_) in enumerate(A2.CD)])
    kv(x, s, 2, 6, [('Budget ($)', A2.BUD), ('Mandatory work ($)', A2.MAND[1]), ('Remaining ($)', F('=H3-H4', A2.REM, 'm'))])
    import itertools
    combos = [c for c in itertools.product([0, 1], repeat=5)]; rows = []
    for i, fl in enumerate(combos):
        r = 13 + i; cost = sum(f * c[1] for f, c in zip(fl, A2.CD)); val = sum(f * e for f, e in zip(fl, A2.EVN))
        rows.append(['Set %d' % (i + 1)] + list(fl) + [F('=' + '+'.join('%s%d*$B$%d' % (c_, r, 4 + k_) for k_, c_ in enumerate('BCDEF')), cost, 'm'), F('=' + '+'.join('%s%d*$E$%d' % (c_, r, 4 + k_) for k_, c_ in enumerate('BCDEF')), val, 'm'), F('=IF(G%d<=$H$5,H%d,-1)' % (r, r), val if cost <= A2.REM else -1, 'm')])
    s.write('A11', 'Every combination of the five candidates (1 = funded)', H)
    grid(x, s, 11, 0, ['Set', 'A', 'B', 'C', 'D', 'E', 'Cost ($)', 'Expected net value ($)', 'Value if it fits ($)'], rows)
    s.write('K3', 'Best expected net value ($)', H); s.write_formula('L3', '=MAX(I13:I44)', x.M, A2.BV); s.write('K4', 'Cost of the best set ($)', H); s.write_formula('L4', '=INDEX(G13:G44,MATCH(L3,I13:I44,0))', x.M, A2.BC); s.set_column('K:K', 30); s.set_column('L:L', 14)
    # ---- Cascade
    s = x.sheet('Cascade', 'Enterprise goal to divisional goals', {'A:A': 28, 'B:K': 14})
    kv(x, s, 2, 0, [('Enterprise goal ($ million, three years)', A13.ENT_GOAL), ('Years', 3), ('Cap factor (share of a year\u2019s COPQ removable each year)', 0.4), ('Average benefit per project ($ million)', A13.PROJ_SIZE)])
    nd = len(A13.DIV); rows = []; sh = sum(d[1] for d in A13.DIV)
    for i, (nm, cp, fe) in enumerate(A13.DIV):
        r = 9 + i
        rows.append([nm, cp, fe, F('=B%d/SUM($B$9:$B$12)' % r, A13.SHARE0[i], 'p'), F('=$B$3*D%d' % r, A13.GOAL0[i], 'n2'), F('=B%d*$B$4*C%d*$B$5' % (r, r), A13.CAP[i], 'n2'), F('=MIN(E%d,F%d)' % (r, r), A13.CAPPED[i], 'n2'), F('=F%d-G%d' % (r, r), A13.ROOM[i], 'n2'),
                     F('=MIN(F%d,G%d+IF(H%d>0,($B$3-SUM($G$9:$G$12))*H%d/SUMIF($H$9:$H$12,">0"),0))' % (r, r, r, r), A13.GOAL1[i], 'n2'), F('=ROUNDUP(I%d/$B$6,0)' % r, A13.NPROJ[i], 'b')])
    grid(x, s, 7, 0, ['Division', 'COPQ ($M a year)', 'Feasibility', 'Share', 'Draft goal ($M)', 'Most removable ($M)', 'Capped goal ($M)', 'Room ($M)', 'Goal after catchball ($M)', 'Projects'], rows)
    s.write('A14', 'Total', H); s.write_formula('I14', '=SUM(I9:I12)', x.N2, A13.CHK); s.write_formula('J14', '=SUM(J9:J12)', B, sum(A13.NPROJ)); s.write('A15', 'Shortfall after caps ($M)', H); s.write_formula('B15', '=B3-SUM(G9:G12)', x.N2, A13.SHORT); s.write('A16', 'Gap to the enterprise goal ($M)', H); s.write_formula('B16', '=B3-I14', x.N2, A13.ENT_GOAL - A13.CHK)
    # ---- Rollout
    s = x.sheet('Rollout', 'Three waves, quarter by quarter', {'A:A': 22, 'B:H': 15})
    grid(x, s, 2, 0, ['Wave', 'Start quarter', 'People trained', 'Belts running projects', 'Completion rate'], [[w[0], w[1], w[2], w[3], w[4]] for w in A13.WAVES])
    kv(x, s, 8, 0, [('Training cost per person ($)', A13.TRAIN_COST), ('Coaching hours per belt a year', A13.COACH_H), ('Coaching rate ($ an hour)', A13.COACH_RATE), ('Projects per belt a quarter', A13.PROJ_PER_BELT_Q), ('Benefit per project ($)', A13.BENEFIT_PER_PROJ * 1e6), ('Quarters from wave start to first benefit', A13.LAG)])
    rows = []
    for q in A13.QUARTERS:
        r = 18 + q - 1; i = q - 1
        rows.append([q, F('=SUMIF($B$4:$B$6,"<="&A%d,$D$4:$D$6)' % r, A13.belts_active[q], 'b'), F('=(SUMIF($B$4:$B$6,A%d,$C$4:$C$6)*$B$9+B%d*$B$10*$B$11/4)/1000000' % (r, r), A13.cost_q[q], 'n4'),
                     F('=SUMPRODUCT(($B$4:$B$6<=A%d-$B$14)*$D$4:$D$6*$E$4:$E$6)*$B$12*$B$13/1000000' % r, A13.ben_q[q], 'n4'), F('=SUM($C$18:C%d)' % r, A13.CUMC[i], 'n4'), F('=SUM($D$18:D%d)' % r, A13.CUMB[i], 'n4'), F('=F%d-E%d' % (r, r), A13.NETC[i], 'n4'), F('=IF(G%d>0,A%d,"")' % (r, r), q if A13.NETC[i] > 0 else '', 'b')])
    grid(x, s, 16, 0, ['Quarter', 'Belts active', 'Cost ($M)', 'Benefit ($M)', 'Cumulative cost ($M)', 'Cumulative benefit ($M)', 'Cumulative net ($M)', 'Quarter if positive'], rows)
    s.write('A31', 'Peak funding need ($M)', H); s.write_formula('B31', '=-MIN(G18:G29)', x.N2, A13.PEAK); s.write('A32', 'Payback quarter', H); s.write_formula('B32', '=MIN(H18:H29)', B, A13.PAYQ)
    # ---- Workshop
    s = x.sheet('Workshop', 'Ideas scored with agreed weights', {'A:A': 40, 'B:H': 13})
    kv(x, s, 2, 0, [('Weight: benefit', A13.W_['benefit']), ('Weight: alignment', A13.W_['alignment']), ('Weight: effort (reversed)', A13.W_['effort']), ('Weight: risk (reversed)', A13.W_['risk']), ('Screening threshold', A13.TH_), ('People in the workshop', A13.PEOPLE), ('Hours', A13.WK_H), ('Staff rate ($ an hour)', 95)])
    rows = [[A13.IDEAS[i], int(A13.BEN[i]), int(A13.ALIGN[i]), int(A13.EFF[i]), int(A13.RSK[i]), F('=$B$3*B%d+$B$4*C%d+$B$5*(6-D%d)+$B$6*(6-E%d)' % ((14 + i,) * 4), A13.SC[i], 'n2'), F('=IF(F%d>=$B$7,1,0)' % (14 + i), 1 if A13.SC[i] >= A13.TH_ else 0, 'b')] for i in range(A13.NI)]
    grid(x, s, 12, 0, ['Idea', 'Benefit (1 to 5)', 'Alignment (1 to 5)', 'Effort (1 to 5)', 'Risk (1 to 5)', 'Weighted score', 'Qualifies (1 = yes)'], rows)
    n1 = 14 + A13.NI - 1
    kv(x, s, 2, 3, [('Top score', F('=MAX(F14:F%d)' % n1, float(max(A13.SC)), 'n2')), ('Ideas at or above the threshold', F('=SUM(G14:G%d)' % n1, len(A13.PASS_), 'b')), ('Survive charter review (about half)', F('=ROUND(E4*0.5,0)', A13.FUN[2], 'b')), ('Approved (about 60 percent of those)', F('=ROUND(E4*0.5*0.6,0)', A13.FUN[3], 'b')), ('Workshop staff cost ($)', F('=B8*B9*B10', A13.WK_COST, 'm'))])
    s.set_column('D:D', 34)
    # ---- charts
    import mbx_add9; _ch9 = mbx_add9.plan(x)
    import mbx_add12; _ch12 = [mbx_add12.dmadv(x)]
    k = kit_of(x, 'Master plan')
    k.col_chart(k.ws('X matrix'), 'G3', 'Weighted link score by project', 'X matrix', '$A$7:$A$12', '$E$7:$E$12', name='Score', yt='Score', size=(520, 300), yfmt='0.0', ymin=0)
    k.col_chart(k.ws('Line of sight'), 'D10', 'Late orders by cause (share)', 'Line of sight', '$D$4:$D$7', '$E$4:$E$7', name='Share', yt='Share', size=(480, 280), yfmt='0%', ymin=0)
    k.col_chart(k.ws('Belts'), 'A19', 'Benefit-to-cost ratio by completion rate', 'Belts', '$A$12:$A$16', '$E$12:$E$16', name='Ratio', yt='Ratio', size=(520, 280), yfmt='0.0', ymin=0)
    k.multi_chart(k.ws('Constraint'), 'F3', 'Station capacity now and after the change', 'Constraint', '$A$4:$A$7', [('Now', '$B$4:$B$7', GREY), ('After', '$C$4:$C$7', GOLD)], yt='Units an hour', size=(520, 300), yfmt='0', ymin=0)
    k.col_chart(k.ws('Qualify'), 'A21', 'Ideas at each stage of the funnel', 'Qualify', '$A$15:$A$18', '$C$15:$C$18', name='Ideas', yt='Ideas', size=(520, 280), yfmt='0.0', ymin=0)
    k.col_chart(k.ws('Force field'), 'G3', 'Forces for and against', 'Force field', '$A$17:$A$19', '$B$17:$B$19', name='Score', yt='Score', size=(500, 280), yfmt='0', ymin=0)
    k.col_chart(k.ws('Pipeline'), 'H3', 'Projects at each stage', 'Pipeline', '$A$4:$A$8', '$B$4:$B$8', name='Projects', yt='Projects', size=(480, 280), yfmt='0', ymin=0)
    k.col_chart(k.ws('Funding'), 'K6', 'Expected net value by candidate ($)', 'Funding', '$A$4:$A$8', '$E$4:$E$8', name='Value', yt='$', size=(500, 300), yfmt='#,##0', ymin=0)
    k.col_chart(k.ws('Cascade'), 'A21', 'Goal after catchball by division ($ million)', 'Cascade', '$A$9:$A$12', '$I$9:$I$12', name='Goal', yt='$ million', size=(520, 280), yfmt='0.00', ymin=0)
    k.line_chart(k.ws('Rollout'), 'J3', 'Cumulative net by quarter ($ million)', 'Rollout', '$A$18:$A$29', [('Cumulative net', '$G$18:$G$29', INKC, False, True)], xt='Quarter', yt='$ million', size=(560, 300), yfmt='0.0')
    k.col_chart(k.ws('Workshop'), 'J3', 'Weighted score by idea', 'Workshop', '$A$14:$A$%d' % n1, '$F$14:$F$%d' % n1, name='Score', yt='Score', size=(700, 340), yfmt='0.0', ymin=0, labels=False)
    # ---- exercise
    _ch9(k)
    for _c in _ch12: _c(k)
    def ex(xs_):
        L = Lay(xs_)
        wts = L.put(8, 'Weights', ['Objective', 'Weight'], [['Cost', 0.5], ['Delivery', 0.3], ['Safety', 0.2]], fmts={1: '2'})
        sc = [('Coater control', 9, 3, 0), ('Slitter changeover', 3, 9, 0), ('Lift assist', 0, 0, 9), ('Label automation', 1, 3, 1)]
        a = L.put(0, 'Project link scores', ['Project', 'Link to cost', 'Link to delivery', 'Link to safety', 'Weighted score'], [[n, c, d, s_, Ans(0.5 * c + 0.3 * d + 0.2 * s_, 'Weight times link, added.', '2', f=lambda r: '=B%d*$J$5+C%d*$J$6+D%d*$J$7' % (r, r, r))] for n, c, d, s_ in sc], fmts={1: 'int', 2: 'int', 3: 'int'})
        bl = [('Large', 20, 0.8, 4), ('Small', 30, 0.75, 3)]; r0 = 2 + 3 + len(sc)
        b = L.put(0, 'Starts and belts', ['Size', 'Wanted', 'Rate', 'Per belt', 'Starts', 'Belts'], [[n, c, r_, p_, Ans(math.ceil(c / r_), 'Completions divided by the rate, rounded up.', 'int', f=lambda r: '=ROUNDUP(B%d/C%d,0)' % (r, r)), Ans(math.ceil(math.ceil(c / r_) / p_), 'Starts divided by projects per belt, rounded up.', 'int', f=lambda r: '=ROUNDUP(E%d/D%d,0)' % (r, r))] for n, c, r_, p_ in bl], fmts={1: 'int', 2: '2', 3: 'int'})
        fn = [('Ideas raised', 50, None), ('Pass the screen', None, 0.7), ('Fully qualified', None, 0.6), ('Approved', None, 0.8)]; v = [50.0]
        for _n, _c, p_ in fn[1:]: v.append(v[-1] * p_)
        c_ = L.put(8, 'Funnel', ['Stage', 'Pass rate', 'Ideas'], [[fn[0][0], '', 50]] + [[fn[i][0], fn[i][2], Ans(v[i], 'Previous count times the pass rate.', '1', f=lambda r: '=K%d*J%d' % (r - 1, r))] for i in range(1, 4)], fmts={1: '2', 2: 'int'})
        q = xs_.questions(2, 15, 'Answers', [('Highest weighted score', Ans(max(0.5 * c + 0.3 * d + 0.2 * s_ for _n, c, d, s_ in sc), 'The largest of the four scores.', '2', f=lambda r: '=MAX($E$5:$E$8)')), ('Total belts needed', Ans(sum(math.ceil(math.ceil(c / r_) / p_) for _n, c, r_, p_ in bl), 'Add the two belt counts.', 'int', f=lambda r: '=SUM($F$%d:$F$%d)' % (r0 + 3, r0 + 4))), ('Ideas approved', Ans(v[3], 'The last funnel stage.', '1', f=lambda r: '=K14'))])
        xs_.box(9, 15, 'Which project would you drop first, and which objective is left with the least support? (3 to 4 sentences)', 2, 5)
        return dict(a=a, b=b, c=c_, q=q)
    ex.widths = E.WID
    def ch(k_, ws, R, tag):
        k_.col_chart(ws, 'A4', 'Weighted score by project (your answers)', tag, R['a'].rng(0), R['a'].rng(4), name='Score', yt='Score', size=(520, 290), yfmt='0.0', ymin=0)
        k_.col_chart(ws, 'J4', 'Belts needed by size (your answers)', tag, R['b'].rng(0), R['b'].rng(5), name='Belts', yt='Belts', size=(520, 290), yfmt='0', ymin=0)
        k_.col_chart(ws, 'A19', 'Ideas at each stage (your answers)', tag, R['c'].rng(0), R['c'].rng(2), name='Ideas', yt='Ideas', size=(520, 290), yfmt='0.0', ymin=0)
    finish(k, ex, ch, 'Coater control scores highest, and lift assist is the only project on safety, so keep it even though its score is low. Check the completion rate before committing to belt numbers, since starts and belts both scale with it.', 'Master plan', len(steps))
    cov('plan', 'strategic-planning-and-the-x-matrix', 'line-of-sight-alignment', 'size-the-improvement-infrastructure', 'choose-the-improvement-method', 'identify-and-qualify-projects', 'engage-stakeholders-and-intervene', 'build-and-manage-the-pipeline', 'risk-and-regulation-in-the-pipeline', 'deployment-goals-and-catchball', 'resource-planning-and-multiphase-rollout', 'project-identification-workshop')

if __name__ == '__main__':
    import sys; write(sys.argv[1] if len(sys.argv) > 1 else '/tmp/mbw/plan')
