"""Master Black Belt coaching workbook: Domain V tabs."""
from mbx import *
import ymb7 as A
from scipy.stats import hypergeom

def write(outdir):
    steps = ['Champions: ratings on six behaviours, the average of each behaviour and of each champion, and who falls below the bar.', 'Attendance: on-time projects by sponsor review attendance, the on-time rates and a one-sided exact probability.', 'Reviews: the schedule index, saving index, meetings and sponsor of each project, and the rule that sets the action.']
    x = new(outdir, 'master-coaching-workbook.xlsx', 'Master Black Belt coaching workbook (simulated data)', steps); H, B, IN = x.H, x.B, x.IN
    s = x.sheet('Champions', 'Ratings 1 to 5 on observable behaviours', {'A:A': 22, 'B:G': 15, 'H:H': 12})
    s.set_row(2, 62)
    rows = [[A.CHM[i]] + [int(v) for v in A.RT[i]] + [F('=AVERAGE(B%d:G%d)' % (4 + i, 4 + i), float(A.MC[i]), 'n2')] for i in range(8)]
    grid(x, s, 2, 0, ['Champion'] + A.BEH + ['Average'], rows); s.set_row(2, 62)
    s.write('A12', 'Average of the behaviour', H)
    for j, c in enumerate('BCDEFG'): s.write_formula('%s12' % c, '=AVERAGE(%s4:%s11)' % (c, c), x.N2, float(A.MB[j]))
    s.write('A13', 'Lowest behaviour average', H); s.write_formula('B13', '=MIN(B12:G12)', x.N2, float(A.MB[A.LOWB])); s.write('A14', 'Bar for a champion', H); s.write('B14', 3.0, IN); s.write('A15', 'Champions below the bar', H); s.write_formula('B15', '=COUNTIF(H4:H11,"<"&B14)', x.B, len(A.LOWC))
    s = x.sheet('Attendance', 'Projects on time, by sponsor review attendance', {'A:A': 34, 'B:C': 16})
    grid(x, s, 2, 0, ['Sponsor attendance', 'On time', 'Late'], [['High', A.HIGH_ON, A.HIGH_LATE], ['Low', A.LOW_ON, A.LOW_LATE]])
    N = A.HIGH_ON + A.HIGH_LATE + A.LOW_ON + A.LOW_LATE; K = A.HIGH_ON + A.LOW_ON; n = A.HIGH_ON + A.HIGH_LATE; pv = float(hypergeom.sf(A.HIGH_ON - 1, N, K, n))
    kv(x, s, 6, 0, [('On-time rate, high attendance', F('=B4/(B4+C4)', A.P_ON_H, 'p')), ('On-time rate, low attendance', F('=B5/(B5+C5)', A.P_ON_L, 'p')), ('Difference in the rate', F('=B7-B8', A.P_ON_H - A.P_ON_L, 'p')), ('Chance of this many or more on time with high attendance if attendance did not matter (one-sided exact)', F('=HYPGEOMDIST(B4,B4+C4,B4+B5,B4+C4+B5+C5)+HYPGEOMDIST(B4+1,B4+C4,B4+B5,B4+C4+B5+C5)+HYPGEOMDIST(B4+2,B4+C4,B4+B5,B4+C4+B5+C5)+HYPGEOMDIST(B4+3,B4+C4,B4+B5,B4+C4+B5+C5)', pv, 'n4'))])
    s.set_column('A:A', 44)
    s = x.sheet('Reviews', 'Project health review', {'A:A': 12, 'B:F': 16, 'G:G': 22})
    rows = []
    for i, (nm, sp, sv, mt, spn) in enumerate(A.PROJ):
        r = 4 + i
        rows.append([nm, sp, sv, mt, spn, F('=IF(AND(B%d<0.5,C%d<0.5,D%d<=1),"Cancel or reassign",IF(OR(B%d<0.75,C%d<0.8,E%d="No"),"Coach and re-plan","Continue"))' % ((r,) * 6), A.ACT[i], 'b')])
    grid(x, s, 2, 0, ['Project', 'Schedule index', 'Forecast saving index', 'Team meetings last month', 'Sponsor engaged', 'Action'], rows); s.set_row(2, 34)
    kv(x, s, 17, 0, [('Continue', F('=COUNTIF(F4:F15,"Continue")', A.NC, 'b')), ('Coach and re-plan', F('=COUNTIF(F4:F15,"Coach and re-plan")', A.NCO, 'b')), ('Cancel or reassign', F('=COUNTIF(F4:F15,"Cancel or reassign")', A.NX, 'b')), ('Average schedule index', F('=AVERAGE(B4:B15)', sum(p[1] for p in A.PROJ) / 12, 'n2'))])
    s.set_column('A:A', 22)
    import mbx_add12; _ch12 = [mbx_add12.champ(x), mbx_add12.nonbelt(x)]
    k = kit_of(x, 'Master coaching')
    k.col_chart(k.ws('Champions'), 'A18', 'Average rating by behaviour', 'Champions', '$B$3:$G$3', '$B$12:$G$12', name='Rating', yt='Rating', size=(720, 300), yfmt='0.0', ymin=0, ymax=5)
    k.col_chart(k.ws('Reviews'), 'H3', 'Schedule index by project', 'Reviews', '$A$4:$A$15', '$B$4:$B$15', name='Index', yt='Index', size=(560, 300), yfmt='0.00', ymin=0)
    k.col_chart(k.ws('Attendance'), 'E3', 'On-time rate by sponsor attendance', 'Attendance', '$A$7:$A$8', '$B$7:$B$8', name='Rate', yt='Rate', size=(420, 280), yfmt='0%', ymin=0, ymax=1)
    for _c in _ch12: _c(k)
    def ex(xs_):
        L = Lay(xs_)
        pj = [('Q1', 0.9, 1.0, 4, 'Yes'), ('Q2', 0.6, 0.7, 2, 'Partly'), ('Q3', 0.4, 0.3, 0, 'No'), ('Q4', 0.8, 0.9, 3, 'Yes')]
        def act(sp, sv, m_, spn): return 'Cancel or reassign' if sp < .5 and sv < .5 and m_ <= 1 else ('Coach and re-plan' if sp < .75 or sv < .8 or spn == 'No' else 'Continue')
        a = L.put(0, 'Project review', ['Project', 'Schedule index', 'Saving index', 'Meetings', 'Sponsor engaged', 'Action'], [[n_, sp, sv, m_, spn, Ans(act(sp, sv, m_, spn), 'Apply the rules in order.', 'text', f=lambda r: '=IF(AND(B%d<0.5,C%d<0.5,D%d<=1),"Cancel or reassign",IF(OR(B%d<0.75,C%d<0.8,E%d="No"),"Coach and re-plan","Continue"))' % ((r,) * 6))] for n_, sp, sv, m_, spn in pj], fmts={1: '2', 2: '2', 3: 'int'})
        ac = [act(*p[1:]) for p in pj]
        q = xs_.questions(2, 15, 'Answers', [('Projects to continue', Ans(ac.count('Continue'), 'Count the Continue rows.', 'int', f=lambda r: '=COUNTIF($F$5:$F$8,"Continue")')), ('Projects to cancel or reassign', Ans(ac.count('Cancel or reassign'), 'Count them.', 'int', f=lambda r: '=COUNTIF($F$5:$F$8,"Cancel or reassign")'))])
        xs_.box(9, 15, 'What would you say to the leader of the project you would cancel? (3 to 4 sentences)', 2, 5)
        return dict(a=a, q=q)
    ex.widths = E.WID
    def ch(k_, ws, R, tag): k_.col_chart(ws, 'A12', 'Schedule index by project (your answers)', tag, R['a'].rng(0), R['a'].rng(1), name='Index', yt='Index', size=(520, 280), yfmt='0.00', ymin=0)
    finish(k, ex, ch, 'Q3 meets both cancel conditions, Q2 needs coaching, and Q1 and Q4 continue. Have the Q3 conversation first, with the numbers.', 'Master coaching', len(steps))
    cov('coaching', 'coach-executives-and-champions', 'review-projects-and-coach-belts')

if __name__ == '__main__':
    import sys; write(sys.argv[1] if len(sys.argv) > 1 else '/tmp/mbw/coaching')
