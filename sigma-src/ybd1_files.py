import ybd1 as D
from ybxl import WB
def write(outdir):
    x = WB(outdir, 'black-portfolio-workbook.xlsx', 'Black Belt portfolio and finance workbook (simulated data)'); H, B, IN, N2, N4, M, P = x.H, x.B, x.IN, x.N2, x.N4, x.M, x.P
    x.steps('Black portfolio workbook (simulated data)', ['Portfolio: NPV, IRR, profitability index and budget fill.', 'Change: ADKAR grid and adoption value.', 'Stakeholders: risk scores.', 'Benchmark: raw and adjusted figures and the value of the gap.', 'Finance: NPV, IRR, payback, break-even and sensitivity.'])
    s = x.sheet('Portfolio', 'Five candidate projects', {'A:A': 34, 'B:H': 14}); s.write('A3', 'Discount rate', H); s.write('B3', D.RATE, IN); s.write_row('A5', ['Project', 'Cost', 'Year 1', 'Year 2', 'Year 3', 'NPV', 'PI', 'IRR'], H)
    for i, (n, c, fl) in enumerate(D.PRJ):
        r = 5 + i; s.write(r, 0, n, B); s.write(r, 1, c, IN)
        for j, v in enumerate(fl): s.write(r, 2 + j, v, IN)
        s.write_formula(r, 5, '=-B%d+NPV($B$3,C%d:E%d)' % (r + 1, r + 1, r + 1), M, D.RES[i][3]); s.write_formula(r, 6, '=F%d/B%d' % (r + 1, r + 1), N2, D.RES[i][4]); s.write_formula(r, 7, '=IRR(CHOOSE({1,2,3,4},-B%d,C%d,D%d,E%d))' % (r + 1, r + 1, r + 1, r + 1), P, D.RES[i][5])
    s.write('A12', 'Budget', H); s.write('B12', D.BUDGET, IN); s.write('A13', 'Selected spend (by PI)', H); s.write('B13', D.SP, M); s.write('A14', 'Selected NPV', H); s.write('B14', D.TOTNPV, M)
    a = x.sheet('Change', 'ADKAR and adoption', {'A:A': 20, 'B:H': 14}); a.write_row('A3', ['Group'] + D.ADK + ['Lowest'], H)
    for i, (g, sc) in enumerate(D.GROUPS):
        a.write(3 + i, 0, g, B)
        for j, v in enumerate(sc): a.write(3 + i, 1 + j, v, IN)
        a.write_formula(3 + i, 6, '=INDEX($B$3:$F$3,MATCH(MIN(B%d:F%d),B%d:F%d,0))' % (4 + i, 4 + i, 4 + i, 4 + i), B, D.BARR[g])
    a.write_row('A10', ['Week', 'Adoption %', 'Value in 2 weeks'], H); a.write('E10', 'Full-year value', H); a.write('F10', D.FULL, IN)
    for i, (w, ad) in enumerate(zip(D.WEEKS, D.ADOPT)):
        a.write(10 + i, 0, w, B); a.write(10 + i, 1, ad, IN); a.write_formula(10 + i, 2, '=$F$10/52*B%d/100*2' % (11 + i), M, D.FULL / 52 * ad / 100 * 2)
    t = x.sheet('Stakeholders', 'Impact and readiness', {'A:A': 22, 'B:E': 16}); t.write_row('A3', ['Group', 'Impact', 'Readiness', 'Risk score'], H)
    for i, (n, sc, im, rd) in enumerate(D.RISK): t.write(3 + i, 0, n, B); t.write(3 + i, 1, im, IN); t.write(3 + i, 2, rd, IN); t.write_formula(3 + i, 3, '=B%d*(6-C%d)' % (4 + i, 4 + i), B, sc)
    b = x.sheet('Benchmark', 'Normalised scrap', {'A:A': 24, 'B:F': 16}); b.write_row('A3', ['Plant', 'OEE %', 'Raw scrap %', 'Complexity', 'Adjusted scrap %'], H)
    for i, (n, o, sc, ci) in enumerate(D.PL): b.write(3 + i, 0, n, B); b.write(3 + i, 1, o, IN); b.write(3 + i, 2, sc, IN); b.write(3 + i, 3, ci, IN); b.write_formula(3 + i, 4, '=C%d/D%d' % (4 + i, 4 + i), N2, sc / ci)
    b.write('A10', 'Tonnes a year', H); b.write('B10', D.OUT_T, IN); b.write('A11', 'Margin per tonne', H); b.write('B11', D.MARG, IN); b.write('A12', 'Share of gap closed', H); b.write('B12', D.CLOSE, IN)
    b.write('A13', 'Gap to best, points', H); b.write_formula('B13', '=E8-MIN(E4:E7)', N2, D.GAP_PTS); b.write('A14', 'Annual value, $', H); b.write_formula('B14', '=B13/100*B10*B11*B12', M, D.VAL)
    f = x.sheet('Finance', 'Capital request', {'A:A': 30, 'B:H': 14}); f.write('A3', 'Rate', H); f.write('B3', D.R2, IN); f.write_row('A5', ['Year', 'Cash flow'], H)
    for i, v in enumerate(D.FLOWS): f.write(5 + i, 0, i, B); f.write(5 + i, 1, v, IN)
    f.write('D5', 'NPV', H); f.write_formula('E5', '=B6+NPV(B3,B7:B11)', M, D.NPV0); f.write('D6', 'IRR', H); f.write_formula('E6', '=IRR(B6:B11)', P, D.IRR0); f.write('D7', 'Break-even tonnes', H); f.write('D8', 'Fixed cost', H); f.write('E8', D.FIXED, IN); f.write('D9', 'Price', H); f.write('E9', D.PRICE, IN); f.write('D10', 'Variable cost', H); f.write('E10', D.VC, IN); f.write_formula('E7', '=E8/(E9-E10)', N2, D.BE)
    f.write_row('A14', ['Sensitivity case', 'NPV'], H)
    for i, (n, v) in enumerate(D.SENS): f.write(14 + i, 0, n, B); f.write(14 + i, 1, v, M)
    import ybx_ex; ybx_ex.portfolio(x)
