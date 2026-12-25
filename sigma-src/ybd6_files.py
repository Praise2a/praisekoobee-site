import black_course
import ybd6 as D
from ybxl import WB
def write(outdir):
    x = WB(outdir, 'black-improve-workbook.xlsx', 'Black Belt improve workbook (simulated data)'); H, B, IN, N2, N4, M = x.H, x.B, x.IN, x.N2, x.N4, x.M
    x.steps('Black improve workbook (simulated data)', ['Factorial: 16 seals, effects and the margin of error.', 'Fractional: the half fraction with effects.', 'Flow: takt, kanban and OEE.', 'Plan: weighted selection, payback and NPV.'])
    G = x.G
    f = x.sheet('Factorial', '2^3 design, two seals per run', {'A:H': 12, 'J:J': 26, 'K:K': 12}); f.write_row('A3', ['Run', 'A', 'B', 'C', 'Seal 1', 'Seal 2', 'Mean'], H)
    for i, (a, b, c) in enumerate(D.RUNS):
        f.write(3 + i, 0, i + 1, B); f.write(3 + i, 1, a, G); f.write(3 + i, 2, b, G); f.write(3 + i, 3, c, G); f.write(3 + i, 4, D.RESP[i][0], IN); f.write(3 + i, 5, D.RESP[i][1], IN); f.write_formula(3 + i, 6, '=AVERAGE(E%d:F%d)' % (4 + i, 4 + i), N2, D.MEAN[i])
    f.write('J2', 'Effect = mean at high level minus mean at low level', H); f.write('K2', '', H)
    for i, (nm, fm) in enumerate([('A', 'B4:B11'), ('B', 'C4:C11'), ('C', 'D4:D11'), ('AB', 'B4:B11*C4:C11'), ('AC', 'B4:B11*D4:D11'), ('BC', 'C4:C11*D4:D11'), ('ABC', 'B4:B11*C4:C11*D4:D11')]):
        f.write(2 + i, 9, 'Effect of ' + nm, H); f.write_formula(2 + i, 10, '=SUMPRODUCT(%s,G4:G11)/4' % fm, N2, D.EFFS[nm])
    f.write('J11', 'Error mean square (pure error)', H); f.write_formula('K11', '=SUMPRODUCT((E4:E11-F4:F11)^2)/2/K13', N4, D.MSE)
    f.write('J12', 'Std error of an effect', H); f.write_formula('K12', '=SQRT(4*K11/COUNT(E4:F11))', N4, D.SEE)
    f.write('J13', 'Error degrees of freedom', H); f.write_formula('K13', '=COUNT(G4:G11)', B, D.DFE)
    f.write('J14', 'Margin of error (95%)', H); f.write_formula('K14', '=T.INV.2T(0.05,K13)*K12', N2, D.HW)
    f.write('J15', 'Effects larger than the margin', H); f.write_formula('K15', '=SUMPRODUCT(--(ABS(K3:K9)>K14))', B, sum(1 for k in ('A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC') if abs(D.EFFS[k]) > D.HW))
    h = x.sheet('Fraction', '2^(4-1) half fraction', {'A:G': 12, 'H:K': 14}); h.write_row('A3', ['Run', 'A', 'B', 'C', 'D=ABC', 'Response'], H)
    for i, (a, b, c, d) in enumerate(D.FR): h.write(3 + i, 0, i + 1, B); [h.write(3 + i, 1 + k, v, G) for k, v in enumerate((a, b, c, d))]; h.write(3 + i, 5, D.FY[i], IN)
    for k, col in enumerate('BCDE'): h.write(2, 7 + k, 'Effect ' + 'ABCD'[k], H); h.write_formula(3, 7 + k, '=SUMPRODUCT(%s4:%s11,$F$4:$F$11)/4' % (col, col), N2, D.FE['ABCD'[k]])
    h.write('H6', 'Aliased pairs (same column in this fraction)', H); h.write('I6', '', H); h.write('J6', '', H)
    for i, (nm, fm, v) in enumerate([('AB + CD', 'B4:B11*C4:C11', D.FAB), ('AC + BD', 'B4:B11*D4:D11', D.eff8([a * c for a, b, c, d in D.FR])), ('AD + BC', 'B4:B11*E4:E11', D.eff8([a * d for a, b, c, d in D.FR]))]):
        h.write(6 + i, 7, nm, B); h.write_formula(6 + i, 8, '=SUMPRODUCT(%s,$F$4:$F$11)/4' % fm, N2, v)
    l = x.sheet('Flow', 'Takt, kanban and OEE', {'A:A': 32, 'B:B': 14}); rows = [('Available minutes', D.AVAIL), ('Demand', D.DEM), ('Demand per minute x lead time x safety', None), ('Planned minutes', D.PLAN), ('Downtime minutes', D.DOWN), ('Ideal units per minute', D.IDEAL), ('Units produced', D.TOT), ('Good units', D.GOOD)]
    for i, (a, v) in enumerate(rows):
        l.write(3 + i, 0, a, H)
        if v is not None: l.write(3 + i, 1, v, IN)
    l.write('A13', 'Takt (seconds)', H); l.write_formula('B13', '=B4*60/B5', N2, D.TAKT); l.write('A14', 'Availability', H); l.write_formula('B14', '=(B7-B8)/B7', N4, D.AVA); l.write('A15', 'Performance', H); l.write_formula('B15', '=B9*B10/(B7-B8)', N4, D.PERF); l.write('A16', 'Quality', H); l.write_formula('B16', '=B11/B10', N4, D.QUA); l.write('A17', 'OEE', H); l.write_formula('B17', '=B14*B15*B16', N4, D.OEE_)
    p = x.sheet('Plan', 'Weighted selection', {'A:A': 24, 'B:F': 16}); p.write_row('A3', ['Option'] + [c for c, _ in D.CRIT] + ['Score'], H); p.write('A4', 'Weights', H)
    for k, (_, w) in enumerate(D.CRIT): p.write(3, 1 + k, w, IN)
    for i, (n, sc) in enumerate(D.OPTS):
        p.write(4 + i, 0, n, B)
        for k, v in enumerate(sc): p.write(4 + i, 1 + k, v, IN)
        p.write_formula(4 + i, 5, '=SUMPRODUCT(B5:E5,$B$4:$E$4)'.replace('B5:E5', 'B%d:E%d' % (5 + i, 5 + i)), N2, D.TOTS[i])
    p.write('A10', 'Cost', H); p.write('B10', D.COST, IN); p.write('A11', 'Annual savings', H); p.write('B11', D.SAVE, IN); p.write('A12', 'Payback, months', H); p.write_formula('B12', '=B10/B11*12', N2, D.PAYB); p.write('A13', 'NPV at 10%, 4 years', H); p.write_formula('B13', '=-B10+NPV(0.1,B11,B11,B11,B11)', M, D.NP)
    import ybx_ex; ybx_ex.improve(x)
