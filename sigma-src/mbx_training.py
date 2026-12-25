"""Master Black Belt training workbook: Domain IV tabs."""
import math
from mbx import *
import ymb6 as A

def write(outdir):
    steps = ['Gap: required level, current level and the weighted gap for each group and skill; people-weighted priority.', 'Plan: classes, trainer days, cost and person-days away from work for each group, and trainer capacity.',
             'Make or buy: fixed and per-head cost of building in house against a licence, the break-even number and the cost at the real number of people.', 'Evaluation: before and after scores for the same people, the paired test, and the return on the programme.']
    x = new(outdir, 'master-training-workbook.xlsx', 'Master Black Belt training workbook (simulated data)', steps); H, B, IN = x.H, x.B, x.IN
    groups = [g for g, _ in A.GRP]; ng = len(groups)
    # Gap: three blocks (required, current), then weighted priority
    s = x.sheet('Gap', 'Required and current skill levels (0 to 5)', {'A:A': 24, 'B:H': 15})
    s.write('A3', 'Skill criticality (how much a gap hurts delivery of the strategy)', H); s.set_row(2, 34)
    for j, sk in enumerate(A.SK): s.write(2, 1 + j, sk, H); s.write(3, 1 + j, A.CRIT[j], IN)
    s.write('A4', 'Criticality weight', H); s.write('H3', 'People', H)
    s.write('A6', 'Required level', H); s.set_row(5, 20)
    r0 = grid(x, s, 5, 0, ['Group'] + A.SK + ['People'], [[g] + A.REQ[g] + [A.HC[g]] for g in groups]) 
    # required rows 7..11, columns B..G, people in H
    cur0 = grid(x, s, 12, 0, ['Group (current level)'] + A.SK, [[g] + A.CUR[g] for g in groups])  # rows 14..18
    gap_rows = []
    for i, g in enumerate(groups):
        r = 21 + i
        gap_rows.append([g] + [F('=MAX(0,%s%d-%s%d)' % (c, 7 + i, c, 14 + i), A.GAPS[g][j], 'n2') for j, c in enumerate('BCDEFG')] + [F('=SUMPRODUCT(B%d:G%d,$B$4:$G$4)' % (r, r), A.PG[g], 'n2'), F('=H%d*H%d' % (r, 7 + i), A.PERSON_GAP[g], 'n2')])
    grid(x, s, 19, 0, ['Group (gap)'] + A.SK + ['Weighted gap per person', 'Person-levels'], gap_rows)
    s.write('A28', 'Total person-levels', H); s.write_formula('I28', '=SUM(I21:I25)', x.N2, A.TOTPG); s.set_column('H:I', 18)
    # fix: weighted gap row index mapping (gap rows start at Excel row 21)
    # Plan
    s = x.sheet('Plan', 'Training plan by group', {'A:A': 24, 'B:I': 16})
    kv(x, s, 2, 0, [('Class size', A.CLS), ('Trainer day rate ($)', A.DAYRATE)])
    rows = []
    for i, g in enumerate(groups):
        r = 8 + i
        rows.append([g, A.HEADS[g], A.SESS_DAYS[g], A.SEAT[g], F('=ROUNDUP(B%d/$B$3,0)' % r, A.CLASSES[g], 'b'), F('=E%d*C%d' % (r, r), A.TRDAYS[g], 'b'), F('=F%d*$B$4+D%d*B%d' % (r, r, r), A.COSTG[g], 'm'), F('=B%d*C%d' % (r, r), A.LOST[g], 'b')])
    grid(x, s, 6, 0, ['Group', 'People to train', 'Days per class', 'Seat cost ($)', 'Classes', 'Trainer days', 'Cost ($)', 'Person-days away'], rows)
    s.write('A13', 'Total', H)
    for c, v, fm in (('F', A.TRDAYS_TOT, x.B), ('G', A.COSTT, x.M), ('H', A.LOSTT, x.B)): s.write_formula('%s13' % c, '=SUM(%s8:%s12)' % (c, c), fm, v)
    kv(x, s, 14, 0, [('Trainers', A.TRAINERS), ('Weeks available', 38), ('Share of their time', 0.5), ('Trainer days available', F('=B15*B16*5*B17', A.AVAIL, 'n2')), ('Trainer days needed', F('=F13', A.TRDAYS_TOT, 'b')), ('Capacity short or spare (days)', F('=B18-B19', A.AVAIL - A.TRDAYS_TOT, 'n2'))])
    # Make or buy
    s = x.sheet('Make or buy', 'Build in house or buy a licence', {'A:A': 46, 'B:B': 16})
    kv(x, s, 2, 0, [('Development hours', A.DEV_H), ('Development rate ($ an hour)', A.DEV_RATE), ('Expert hours', A.SME_H), ('Expert rate ($ an hour)', A.SME_RATE), ('Maintenance a year ($)', A.MAINT), ('Years to maintain', A.YEARS), ('In-house cost per head ($)', A.VAR_IN), ('Licence per head ($)', A.VAR_OUT), ('People to train', A.N_CASE),
                    ('Fixed cost in house ($)', F('=B3*B4+B5*B6+B7*B8', A.FIXED_IN, 'm')), ('Break-even number of people', F('=B12/(B10-B9)', A.BE, 'n2')), ('Cost in house at that number ($)', F('=B12+B9*B11', A.COST_IN, 'm')), ('Cost of the licence ($)', F('=B10*B11', A.COST_OUT, 'm')), ('Cheaper route', F('=IF(B14<B15,"In house","Licence")', 'In house' if A.COST_IN < A.COST_OUT else 'Licence', 'b'))])
    grid(x, s, 17, 0, ['Chart data', 'Cost ($)'], [['In house', F('=B14', A.COST_IN, 'm')], ['Licence', F('=B15', A.COST_OUT, 'm')]])
    # Evaluation
    s = x.sheet('Evaluation', 'Scores before and after, same people', {'A:A': 14, 'B:D': 14, 'F:F': 40, 'G:G': 16})
    rows = [[i + 1, int(A.PRE[i]), int(A.POST[i]), F('=C%d-B%d' % (4 + i, 4 + i), float(A.DIF[i]), 'b')] for i in range(A.NPT)]
    grid(x, s, 2, 0, ['Person', 'Before', 'After', 'Change'], rows); n1 = 3 + A.NPT
    cil = A.CI4[0]; cih = A.CI4[1]
    kv(x, s, 2, 5, [('People', F('=COUNT(D4:D%d)' % n1, A.NPT, 'b')), ('Mean change', F('=AVERAGE(D4:D%d)' % n1, A.MD, 'n2')), ('Standard deviation of the change', F('=STDEV(D4:D%d)' % n1, A.SDD, 'n2')), ('t statistic', F('=G4/(G5/SQRT(G3))', float(A.T4), 'n2')), ('p value (two-sided)', F('=TDIST(ABS(G6),G3-1,2)', float(A.P4), 'n4')),
                    ('Lower limit of the 95% interval', F('=G4-TINV(0.05,G3-1)*G5/SQRT(G3)', float(cil), 'n2')), ('Upper limit of the 95% interval', F('=G4+TINV(0.05,G3-1)*G5/SQRT(G3)', float(cih), 'n2')),
                    ('Trained people', A.TRAINED), ('Completed a project', A.COMP), ('Savings per project ($)', A.SAV_PER), ('Share accepted as hard dollars', 0.6), ('Programme cost ($)', A.PROGC),
                    ('Benefit ($)', F('=G11*G12*G13', A.BENEF, 'm')), ('Return on investment (%)', F('=100*(G15-G14)/G14', A.ROI, 'n2'))])
    import mbx_add9; _ch9 = mbx_add9.training(x)
    k = kit_of(x, 'Master training')
    k.col_chart(k.ws('Gap'), 'K3', 'Weighted gap per person by group', 'Gap', '$A$21:$A$25', '$H$21:$H$25', name='Gap', yt='Weighted levels', size=(480, 280), yfmt='0.0', ymin=0)
    k.col_chart(k.ws('Plan'), 'K3', 'Cost by group ($)', 'Plan', '$A$8:$A$12', '$G$8:$G$12', name='$', yt='$', size=(480, 280), yfmt='#,##0', ymin=0)
    k.col_chart(k.ws('Make or buy'), 'D3', 'Cost of each route ($)', 'Make or buy', '$A$19:$A$20', '$B$19:$B$20', name='$', yt='$', size=(440, 280), yfmt='#,##0', ymin=0)
    k.multi_chart(k.ws('Evaluation'), 'I3', 'Score before and after, by person', 'Evaluation', '$A$4:$A$%d' % n1, [('Before', '$B$4:$B$%d' % n1, GREY), ('After', '$C$4:$C$%d' % n1, GOLD)], yt='Score', size=(620, 320), yfmt='0', ymin=0)
    _ch9(k)
    def ex(xs_):
        L = Lay(xs_)
        g3 = [('Black Belts', 8, 20, 600), ('Green Belts', 54, 10, 350), ('Yellow Belts', 180, 2, 80)]
        a = L.put(0, 'Training by group', ['Group', 'People', 'Days per class', 'Seat cost ($)', 'Classes of 18', 'Cost ($)'], [[g, n, d, sc, Ans(-(-n // 18), 'People over class size, rounded up.', 'int', f=lambda r: '=ROUNDUP(B%d/18,0)' % r), Ans(-(-n // 18) * d * 1800 + sc * n, 'Trainer days at $1,800 plus seats.', 'money', f=lambda r: '=E%d*C%d*1800+D%d*B%d' % (r, r, r, r))] for g, n, d, sc in g3], fmts={1: 'int', 2: 'int', 3: 'int'})
        ev = L.put(8, 'Before and after', ['Person', 'Before', 'After', 'Change'], [[i + 1, b_, a_, Ans(a_ - b_, 'After minus before.', 'int', f=lambda r: '=K%d-J%d' % (r, r))] for i, (b_, a_) in enumerate([(50, 62), (60, 70), (45, 55), (55, 63), (48, 60)])], fmts={1: 'int', 2: 'int'})
        q = xs_.questions(2, 15, 'Answers', [('Total cost of the three groups ($)', Ans(sum(-(-n // 18) * d * 1800 + sc * n for _g, n, d, sc in g3), 'Add the three costs.', 'money', f=lambda r: '=SUM($F$5:$F$7)')), ('Mean change in score', Ans(sum(a_ - b_ for b_, a_ in [(50, 62), (60, 70), (45, 55), (55, 63), (48, 60)]) / 5, 'Average of the five changes.', '2', f=lambda r: '=AVERAGE($L$5:$L$9)'))])
        xs_.box(9, 15, 'Which group costs the most per person, and what would you check before approving it? (3 to 4 sentences)', 2, 5)
        return dict(a=a, q=q)
    ex.widths = E.WID
    def ch(k_, ws, R, tag): k_.col_chart(ws, 'A4', 'Cost by group (your answers)', tag, R['a'].rng(0), R['a'].rng(5), name='$', yt='$', size=(520, 290), yfmt='#,##0', ymin=0)
    finish(k, ex, ch, 'Black Belts cost the most in total because of the 20-day class. Check class size and the days before approving.', 'Master training', len(steps))
    cov('training', 'gap-analysis-for-the-whole-programme', 'build-the-training-plan', 'make-or-buy-and-adult-learning', 'evaluate-training-from-test-to-roi')

if __name__ == '__main__':
    import sys; write(sys.argv[1] if len(sys.argv) > 1 else '/tmp/mbw/training')
