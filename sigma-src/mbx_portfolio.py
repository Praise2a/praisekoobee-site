"""Master Black Belt portfolio workbook: Domain III tabs."""
import math
from mbx import *
import ymb5 as A

def write(outdir):
    steps = ['PERT: three-point estimates, expected durations, the critical path and the chance of finishing by a date.', 'Overlap: which areas each project touches and how much each pair shares.', 'Supply: demand against belt hours, the backlog by month and utilization.', 'Earned value: planned value, earned value and actual cost, the indexes and the forecast.', 'Costing: overhead by volume and by activity, and hard against soft dollars.']
    x = new(outdir, 'master-portfolio-workbook.xlsx', 'Master Black Belt portfolio workbook (simulated data)', steps); H, B, IN = x.H, x.B, x.IN
    # PERT
    s = x.sheet('PERT', 'Three-point estimates in weeks', {'A:A': 24, 'B:G': 16, 'H:H': 4, 'I:I': 36, 'J:J': 14})
    acts = list(A.ACT.items())
    rows = [[k, o, m, p_, F('=(B%d+4*C%d+D%d)/6' % (4 + i, 4 + i, 4 + i), A.EXPD[k], 'n2'), F('=((D%d-B%d)/6)^2' % (4 + i, 4 + i), A.VARD[k], 'n4')] for i, (k, (o, m, p_)) in enumerate(acts)]
    grid(x, s, 2, 0, ['Activity', 'Optimistic', 'Most likely', 'Pessimistic', 'Expected', 'Variance'], rows)
    kv(x, s, 2, 8, [('Path A-B-D-E (weeks)', F('=E4+E5+E7+E8', A.PM['A-B-D-E'], 'n2')), ('Path A-C-D-E (weeks)', F('=E4+E6+E7+E8', A.PM['A-C-D-E'], 'n2')), ('Critical path (weeks)', F('=MAX(J3,J4)', A.MU, 'n2')), ('Slack on the other path', F('=ABS(J3-J4)', A.SLK, 'n2')),
                    ('Standard deviation of the critical path', F('=SQRT(IF(J3>=J4,F4+F5+F7+F8,F4+F6+F7+F8))', A.SD, 'n2')), ('Date to test (weeks)', 27), ('Chance of finishing by that date', F('=NORMDIST(J8,J5,J7,TRUE)', A.PR27, 'p'))])
    # Overlap
    s = x.sheet('Overlap', 'Areas touched by each project (1 = touches)', {'A:A': 34, 'B:F': 14})
    areas = ['coater', 'slitter', 'labels', 'winding', 'packing']
    rows = [[n] + [1 if a in A.PRJ[n] else 0 for a in areas] for n in A.names]
    grid(x, s, 2, 0, ['Project'] + [a.capitalize() for a in areas], rows)
    pr = []
    for i, (a, b, j) in enumerate(A.PAIRS):
        ia, ib = A.names.index(a), A.names.index(b); ra, rb = 4 + ia, 4 + ib
        pr.append([a.split()[0] + ' with ' + b.split()[0], F('=SUMPRODUCT(B%d:F%d,B%d:F%d)/(SUM(B%d:F%d)+SUM(B%d:F%d)-SUMPRODUCT(B%d:F%d,B%d:F%d))' % ((ra, ra, rb, rb) * 3), j, 'p')])
    grid(x, s, 8, 0, ['Pair', 'Share of steps in common'], pr)
    s.write('A17', 'Hours of the project to merge', H); s.write('B17', A.H4, IN); s.write('A18', 'Share of its hours saved by merging', H); s.write('B18', 0.35, IN); s.write('A19', 'Staff rate ($ an hour)', H); s.write('B19', A.RATE_H, IN)
    s.write('A20', 'Hours saved', H); s.write_formula('B20', '=B17*B18', x.N2, A.MERGE); s.write('A21', 'Value of the saving ($)', H); s.write_formula('B21', '=B20*B19', x.M, A.MERGE * A.RATE_H)
    # Supply
    s = x.sheet('Supply', 'Belt hours demanded against supplied', {'A:A': 26, 'B:E': 16})
    kv(x, s, 2, 0, [('Hours supplied a month', A.SUP)])
    rows = []; prev = 0
    for i, ((m, d), bl) in enumerate(zip(A.DEM, A.BL)):
        r = 7 + i
        rows.append([m, d, F('=MAX(0,%s+B%d-$B$3)' % ('0' if i == 0 else 'C%d' % (r - 1), r), bl, 'b')])
    grid(x, s, 5, 0, ['Month', 'Hours demanded', 'Backlog at month end'], rows)
    s.write('A14', 'Peak backlog (hours)', H); s.write_formula('B14', '=MAX(C7:C12)', x.B, A.PEAK); s.write('A15', 'Total demand', H); s.write_formula('B15', '=SUM(B7:B12)', x.B, A.TD); s.write('A16', 'Total supply', H); s.write_formula('B16', '=B3*6', x.B, A.TS); s.write('A17', 'Utilization (%)', H); s.write_formula('B17', '=100*B15/B16', x.N2, A.UT)
    # Earned value
    s = x.sheet('Earned value', 'Status of a project at the review date', {'A:A': 40, 'B:B': 16})
    kv(x, s, 2, 0, [('Budget at completion ($)', A.BAC), ('Share planned to be done', 0.55), ('Share actually done', 0.50), ('Actual cost to date ($)', A.AC),
                    ('Planned value ($)', F('=B3*B4', A.PV, 'm')), ('Earned value ($)', F('=B3*B5', A.EVV, 'm')), ('Cost performance index', F('=B8/B6', A.CPI, 'n4')), ('Schedule performance index', F('=B8/B7', A.SPI, 'n4')),
                    ('Cost variance ($)', F('=B8-B6', A.CV, 'm')), ('Schedule variance ($)', F('=B8-B7', A.SV, 'm')), ('Estimate at completion ($)', F('=B3/B9', A.EAC, 'm')), ('Variance at completion ($)', F('=B3-B13', A.VAC, 'm')), ('To-complete performance index', F('=(B3-B8)/(B3-B6)', A.TCPI, 'n4'))])
    grid(x, s, 17, 0, ['Chart data', '$'], [['Planned value', F('=B7', A.PV, 'm')], ['Earned value', F('=B8', A.EVV, 'm')], ['Actual cost', F('=B6', A.AC, 'm')]])
    # Costing
    s = x.sheet('Costing', 'Overhead by volume and by activity', {'A:A': 40, 'B:E': 16})
    grid(x, s, 2, 0, ['Product', 'Units', 'Setups', 'Moves'], [[k, v['u'], v['setups'], v['moves']] for k, v in A.PRD.items()])
    kv(x, s, 7, 0, [('Setup pool ($)', A.POOL[0][1]), ('Handling pool ($)', A.POOL[1][1]), ('Setup rate ($ a setup)', F('=B8/SUM(C4:C5)', A.RS, 'n2')), ('Handling rate ($ a move)', F('=B9/SUM(D4:D5)', A.RM, 'n2'))])
    grid(x, s, 12, 0, ['Product', 'Overhead per unit by volume ($)', 'Overhead per unit by activity ($)'], [[k, F('=($B$8+$B$9)/SUM($B$4:$B$5)', A.TRAD[k], 'n2'), F('=(C%d*$B$10+D%d*$B$11)/B%d' % (4 + i, 4 + i, 4 + i), A.ABC[k], 'n2')] for i, k in enumerate(A.PRD)])
    grid(x, s, 17, 0, ['Saving', 'Amount ($)', 'Type'], [[n, v, t] for n, v, t in A.SAV])
    s.write('A24', 'Hard dollars', H); s.write_formula('B24', '=SUMIF(C19:C22,"Hard",B19:B22)', x.M, A.HARD); s.write('A25', 'All savings', H); s.write_formula('B25', '=SUM(B19:B22)', x.M, A.TOTS); s.write('A26', 'Hard share (%)', H); s.write_formula('B26', '=100*B24/B25', x.N2, 100.0 * A.HARD / A.TOTS)
    import mbx_add12; _ch12 = [mbx_add12.perf(x), mbx_add12.pmp(x)]
    k = kit_of(x, 'Master portfolio')
    k.col_chart(k.ws('PERT'), 'I12', 'Expected duration by activity (weeks)', 'PERT', '$A$4:$A$8', '$E$4:$E$8', name='Weeks', yt='Weeks', size=(480, 280), yfmt='0.0', ymin=0)
    k.col_chart(k.ws('Overlap'), 'H3', 'Share of steps in common by pair', 'Overlap', '$A$10:$A$15', '$B$10:$B$15', name='Share', yt='Share', size=(520, 280), yfmt='0%', ymin=0)
    k.col_chart(k.ws('Supply'), 'F3', 'Backlog at month end (hours)', 'Supply', '$A$7:$A$12', '$C$7:$C$12', name='Hours', yt='Hours', size=(480, 280), yfmt='0', ymin=0)
    k.col_chart(k.ws('Earned value'), 'D3', 'Planned value, earned value and actual cost ($)', 'Earned value', '$A$19:$A$21', '$B$19:$B$21', name='$', yt='$', size=(480, 280), yfmt='#,##0', ymin=0)
    k.col_chart(k.ws('Costing'), 'G3', 'Overhead per unit by activity ($)', 'Costing', '$A$14:$A$15', '$C$14:$C$15', name='$ a unit', yt='$ a unit', size=(440, 280), yfmt='0.00', ymin=0)
    for _c in _ch12: _c(k)
    def ex(xs_):
        L = Lay(xs_)
        act = {'A': (2, 4, 8), 'B': (3, 5, 9), 'C': (4, 6, 10)}
        a = L.put(0, 'Three-point estimates', ['Activity', 'Low', 'Likely', 'High', 'Expected'], [[k_, o, m, p_, Ans((o + 4 * m + p_) / 6, '(O + 4M + P) over 6.', '2', f=lambda r: '=(B%d+4*C%d+D%d)/6' % (r, r, r))] for k_, (o, m, p_) in act.items()], fmts={1: 'int', 2: 'int', 3: 'int'})
        ev = L.put(8, 'Status', ['Quantity', 'Value'], [['Budget ($)', 200000], ['Share done', 0.4], ['Planned share', 0.5], ['Actual cost ($)', 100000]], fmts={1: 'int'})
        cpi = 0.4 * 200000 / 100000; spi = 0.4 / 0.5
        q = xs_.questions(2, 15, 'Answers', [('Total expected duration (weeks)', Ans(sum((o + 4 * m + p_) / 6 for o, m, p_ in act.values()), 'Add the three expected durations.', '2', f=lambda r: '=SUM($E$5:$E$7)')), ('Cost performance index', Ans(cpi, 'Earned value over actual cost.', '2', f=lambda r: '=$J$5*$J$6/$J$8')), ('Schedule performance index', Ans(spi, 'Share done over planned share.', '2', f=lambda r: '=$J$6/$J$7'))])
        xs_.box(9, 15, 'Is the project ahead or behind, and over or under budget? What would you do? (3 to 4 sentences)', 2, 5)
        return dict(a=a, q=q)
    ex.widths = E.WID
    def ch(k_, ws, R, tag): k_.col_chart(ws, 'A4', 'Expected duration by activity (your answers)', tag, R['a'].rng(0), R['a'].rng(4), name='Weeks', yt='Weeks', size=(520, 290), yfmt='0.0', ymin=0)
    finish(k, ex, ch, 'Both indexes are below 1: the project is over budget and behind. Work out the cost to finish before promising a new date.', 'Master portfolio', len(steps))
    cov('portfolio', 'plan-with-three-point-estimates', 'overlap-and-prioritization', 'supply-and-demand-for-belt-hours', 'monitor-with-earned-value-and-correct', 'hard-soft-dollars-and-activity-costing')

if __name__ == '__main__':
    import sys; write(sys.argv[1] if len(sys.argv) > 1 else '/tmp/mbw/portfolio')
