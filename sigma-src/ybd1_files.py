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
    s.write('I5', 'PI rank', H); s.set_column('I:I', 10)
    for i in range(len(D.PRJ)): s.write_formula(5 + i, 8, '=RANK(G%d,$G$6:$G$10,0)' % (6 + i), B, [r[0] for r in D.ORDER].index(D.PRJ[i][0]) + 1)
    s.write('A12', 'Budget', H); s.write('B12', D.BUDGET, IN); s.write('A13', 'Selected spend (by PI)', H); s.write_formula('B13', '=SUMPRODUCT(C19:C23,F19:F23)', M, D.SP); s.write('A14', 'Selected NPV', H); s.write_formula('B14', '=SUMPRODUCT(D19:D23,F19:F23)', M, D.TOTNPV)
    s.write_row('A17', ['Funded in order of profitability index: a project is funded if it still fits the budget and its NPV is positive'], H)
    s.write_row('A18', ['Project', 'PI rank', 'Cost', 'NPV', 'Spent before', 'Funded (1 = yes)'], H)
    _spent = 0
    for k, rr in enumerate(D.ORDER):
        r = 18 + k; _fund = 1 if (_spent + rr[1] <= D.BUDGET and rr[3] > 0) else 0
        s.write(r, 1, k + 1, B)
        s.write_formula(r, 0, '=INDEX($A$6:$A$10,MATCH(B%d,$I$6:$I$10,0))' % (r + 1), B, rr[0])
        s.write_formula(r, 2, '=INDEX($B$6:$B$10,MATCH(B%d,$I$6:$I$10,0))' % (r + 1), M, rr[1])
        s.write_formula(r, 3, '=INDEX($F$6:$F$10,MATCH(B%d,$I$6:$I$10,0))' % (r + 1), M, rr[3])
        s.write_formula(r, 4, '=0' if k == 0 else '=E%d+C%d*F%d' % (r, r, r), M, _spent)
        s.write_formula(r, 5, '=IF(AND(E%d+C%d<=$B$12,D%d>0),1,0)' % (r + 1, r + 1, r + 1), B, _fund)
        _spent += rr[1] * _fund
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
    f.write_row('A14', ['Sensitivity case', 'NPV', 'Savings x', 'Capex x', 'Rate'], H)
    _par = [(0.8, 1.0, D.R2), (1.2, 1.0, D.R2), (1.0, 1.2, D.R2), (1.0, 0.8, D.R2), (1.0, 1.0, 0.15), (1.0, 1.0, 0.06)]
    for i, (n, v) in enumerate(D.SENS):
        r = 14 + i; f.write(r, 0, n, B); sv, cx, rt = _par[i]; f.write(r, 2, sv, IN); f.write(r, 3, cx, IN); f.write(r, 4, rt, IN)
        f.write_formula(r, 1, '=$B$6*D%d+SUMPRODUCT($B$7:$B$11*C%d/(1+E%d)^$A$7:$A$11)' % (r + 1, r + 1, r + 1), M, v)
    import ybx_ex; ybx_ex.portfolio(x)
