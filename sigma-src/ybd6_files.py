import black_course
import ybd6 as D
from ybxl import WB
def write(outdir):
    x = WB(outdir, 'black-improve-workbook.xlsx', 'Black Belt improve workbook (simulated data)'); H, B, IN, N2, N4, M = x.H, x.B, x.IN, x.N2, x.N4, x.M
    x.steps('Black improve workbook (simulated data)', ['Factorial: 16 seals, effects and the margin of error.', 'Fractional: the half fraction with effects.', 'Flow: takt, kanban and OEE.', 'Plan: weighted selection, payback and NPV.'])
    f = x.sheet('Factorial', '2^3 design, two seals per run', {'A:H': 12}); f.write_row('A3', ['Run', 'A', 'B', 'C', 'Seal 1', 'Seal 2', 'Mean'], H)
    for i, (a, b, c) in enumerate(D.RUNS):
        f.write(3 + i, 0, i + 1, B); f.write(3 + i, 1, a, B); f.write(3 + i, 2, b, B); f.write(3 + i, 3, c, B); f.write(3 + i, 4, D.RESP[i][0], IN); f.write(3 + i, 5, D.RESP[i][1], IN); f.write_formula(3 + i, 6, '=AVERAGE(E%d:F%d)' % (4 + i, 4 + i), N2, D.MEAN[i])
    f.write('J3', 'Effect of A', H); f.write_formula('K3', '=SUMPRODUCT(B4:B11,G4:G11)/4', N2, D.EFFS['A']); f.write('J4', 'Effect of B', H); f.write_formula('K4', '=SUMPRODUCT(C4:C11,G4:G11)/4', N2, D.EFFS['B']); f.write('J5', 'Effect of C', H); f.write_formula('K5', '=SUMPRODUCT(D4:D11,G4:G11)/4', N2, D.EFFS['C'])
    f.write('J6', 'Margin of error', H); f.write('K6', D.HW, N2)
    h = x.sheet('Fraction', '2^(4-1) half fraction', {'A:G': 12}); h.write_row('A3', ['Run', 'A', 'B', 'C', 'D=ABC', 'Response'], H)
    for i, (a, b, c, d) in enumerate(D.FR): h.write(3 + i, 0, i + 1, B); [h.write(3 + i, 1 + k, v, B) for k, v in enumerate((a, b, c, d))]; h.write(3 + i, 5, D.FY[i], IN)
    for k, col in enumerate('BCDE'): h.write(2, 7 + k, 'Effect ' + 'ABCD'[k], H); h.write_formula(3, 7 + k, '=SUMPRODUCT(%s4:%s11,$F$4:$F$11)/4' % (col, col), N2, D.FE['ABCD'[k]])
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
