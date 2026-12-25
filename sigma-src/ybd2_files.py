import ybd2 as D
from ybxl import WB
def write(outdir):
    x = WB(outdir, 'black-team-workbook.xlsx', 'Black Belt team workbook (simulated data)'); H, B, IN, N2, M = x.H, x.B, x.IN, x.N2, x.M
    x.steps('Black team workbook (simulated data)', ['Skills: coverage grid and capacity.', 'Meeting: airtime and action closure.', 'Survey: team health averages and spread.', 'Training: gap, cost, paired learning check and return.'])
    s = x.sheet('Skills', 'Skill coverage (0 to 3)', {'A:A': 28, 'B:H': 14}); s.write_row('A3', ['Person'] + D.SKILLS + ['Time share'], H)
    for i, (n, sc, t) in enumerate(D.PEOPLE):
        s.write(3 + i, 0, n, B)
        for j, v in enumerate(sc): s.write(3 + i, 1 + j, v, IN)
        s.write(3 + i, 7, t, IN)
    s.write('A9', 'Best on the team', H)
    for j, c in enumerate('BCDEFG'): s.write_formula(8, 1 + j, '=MAX(%s4:%s8)' % (c, c), B, D.COV[j])
    s.write('A10', 'Gap if below 2', H)
    for j, c in enumerate('BCDEFG'): s.write_formula(9, 1 + j, '=IF(%s9<2,"gap","")' % c, B, 'gap' if D.COV[j] < 2 else '')
    s.write('A12', 'FTE', H); s.write_formula('B12', '=SUM(H4:H8)', N2, D.FTE)
    m = x.sheet('Meeting', 'Airtime and closure', {'A:A': 26, 'B:J': 12}); m.write_row('A3', ['Person', 'Minutes', 'Share %'], H)
    for i, (n, v) in enumerate(D.SPEAK): m.write(3 + i, 0, n, B); m.write(3 + i, 1, v, IN); m.write_formula(3 + i, 2, '=100*B%d/SUM($B$4:$B$9)' % (4 + i), N2, 100 * v / D.TOT)
    m.write_row('A12', ['Week'] + D.WK, H); m.write('A13', 'Actions due', H); m.write('A14', 'Closed on time', H); m.write('A15', 'Closure %', H)
    for j in range(8): m.write(12, 1 + j, D.OPEN[j], IN); m.write(13, 1 + j, D.CLOSED[j], IN); m.write_formula(14, 1 + j, '=100*%s14/%s13' % ('BCDEFGHI'[j], 'BCDEFGHI'[j]), N2, D.CLOSE[j])
    t = x.sheet('Survey', 'Team health (1 to 5)', {'A:A': 28, 'B:H': 14}); t.write_row('A3', ['Member'] + D.DIMS, H)
    for i, r in enumerate(D.SURVEY):
        t.write(3 + i, 0, 'Member %d' % (i + 1), B)
        for j, v in enumerate(r): t.write(3 + i, 1 + j, v, IN)
    t.write('A10', 'Average', H); t.write('A11', 'Std deviation', H)
    for j, c in enumerate('BCDEFG'): t.write_formula(9, 1 + j, '=AVERAGE(%s4:%s9)' % (c, c), N2, D.MEANS[j]); t.write_formula(10, 1 + j, '=STDEV(%s4:%s9)' % (c, c), N2, D.SDS[j])
    r = x.sheet('Training', 'Gap, cost and learning check', {'A:A': 22, 'B:H': 14}); r.write_row('A3', ['Group', 'Required', 'Current', 'Gap', 'Hours each', 'People', 'Rate $/h', 'Cost'], H)
    for i, g in enumerate(D.REQ):
        r.write(3 + i, 0, g, B); r.write(3 + i, 1, D.REQ[g], IN); r.write(3 + i, 2, D.HAVE[g], IN); r.write_formula(3 + i, 3, '=B%d-C%d' % (4 + i, 4 + i), B, D.REQ[g] - D.HAVE[g]); r.write(3 + i, 4, D.HRS[g], IN); r.write(3 + i, 5, D.HEAD[g], IN); r.write(3 + i, 6, D.RATE_H, IN); r.write_formula(3 + i, 7, '=E%d*F%d*G%d' % (4 + i, 4 + i, 4 + i), M, D.HRS[g] * D.HEAD[g] * D.RATE_H)
    r.write('A8', 'Materials and trainer', H); r.write('H8', 18000, IN); r.write('A9', 'Total cost', H); r.write_formula('H9', '=SUM(H4:H8)', M, D.COST_T)
    r.write('A11', 'Benefit credited, $', H); r.write('B11', D.BEN, IN); r.write('A12', 'Return %', H); r.write_formula('B12', '=100*(B11-H9)/H9', N2, D.ROI_T)
    r.write_row('J3', ['Operator', 'Before', 'After'], H); r.set_column('J:L', 12)
    for i, (a, b) in enumerate(zip(D.PRE, D.POST)): r.write(3 + i, 9, i + 1, x.G); r.write(3 + i, 10, float(a), IN); r.write(3 + i, 11, float(b), IN)
    r.write('N3', 'Mean gain', H); r.write_formula('O3', '=AVERAGE(L4:L23)-AVERAGE(K4:K23)', N2, D.DM); r.write('N4', 'Paired t p-value', H); r.write_formula('O4', '=T.TEST(L4:L23,K4:K23,2,1)', x.N4, float(D.PT.pvalue)); r.set_column('N:N', 18)
    import ybx_ex; ybx_ex.team(x)
