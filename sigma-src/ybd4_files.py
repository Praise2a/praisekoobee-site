import numpy as np
import black_course
import ybd4 as D
from ybxl import WB
def write(outdir):
    x = WB(outdir, 'black-measure-workbook.xlsx', 'Black Belt measure workbook (simulated data)'); H, B, IN, N2, N4, M, P = x.H, x.B, x.IN, x.N2, x.N4, x.M, x.P
    x.steps('Black measure workbook (simulated data)', ['Yield: step counts, first-pass yield, RTY, DPU and the cost of the hidden factory.', 'Sampling: sample size with the finite correction.', 'Gage R&R: the 90 readings with the variance split.', 'Statistics: the 60 repair times with intervals and logs.', 'Capability: 20 subgroups with the five indices.'])
    y = x.sheet('Yield', 'Step yields', {'A:A': 16, 'B:H': 14}); y.write_row('A3', ['Step', 'In', 'Good first time', 'Reworked', 'Scrapped', 'FPY'], H)
    for i, (n, a, o, rw, sc) in enumerate(D.STEPS):
        y.write(3 + i, 0, n, B); y.write(3 + i, 1, a, IN); y.write(3 + i, 2, o, IN); y.write(3 + i, 3, rw, IN); y.write(3 + i, 4, sc, IN); y.write_formula(3 + i, 5, '=C%d/B%d' % (4 + i, 4 + i), N4, o / a)
    y.write('A10', 'RTY', H); y.write_formula('B10', '=PRODUCT(F4:F8)', N4, D.RTY); y.write('A11', 'DPU', H); y.write_formula('B11', '=-LN(B10)', N4, D.DPU)
    y.write('A12', 'Rework cost per unit', H); y.write('B12', D.RW_COST, IN); y.write('A13', 'Scrap cost per unit', H); y.write('B13', D.SC_COST, IN)
    y.write('A14', 'Hidden factory cost', H); y.write_formula('B14', '=SUM(D4:D8)*B12+SUM(E4:E8)*B13', M, D.HID + D.SCR)
    s = x.sheet('Sampling', 'Sample size', {'A:A': 34, 'B:B': 14}); rows = [('z', D.Z, IN), ('Expected proportion', D.P0, IN), ('Margin of error', D.E0, IN), ('Population', D.N_POP, IN)]
    for i, (a, v, f) in enumerate(rows): s.write(3 + i, 0, a, H); s.write(3 + i, 1, v, f)
    s.write('A9', 'n, unlimited population', H); s.write_formula('B9', '=ROUNDUP(B4^2*B5*(1-B5)/B6^2,0)', B, D.N_INF); s.write('A10', 'n, finite population', H); s.write_formula('B10', '=ROUNDUP(B9/(1+(B9-1)/B7),0)', B, D.N_FPC)
    g = x.sheet('Gage', 'Gage R&R: readings and the full ANOVA calculation', {'A:F': 11}); g.write_row('A3', ['Part', 'Operator', 'Repeat 1', 'Repeat 2', 'Repeat 3'], H); r = 3
    for i in range(D.A_):
        for j in range(D.B_):
            g.write(r, 0, i + 1, B); g.write(r, 1, j + 1, B)
            for k in range(D.N2): g.write(r, 2 + k, float(D.Y[i, j, k]), IN)
            r += 1
    import xlgage, ybx_ex
    ybx_ex.GAGE = xlgage.gage_block(g, dict(H=H, B=B, IN=IN, N2=N2, N4=N4, NOTE=x.wb.add_format({'italic': True, 'text_wrap': True, 'valign': 'top', 'font_color': '#5C574D'})), D.Y, ['1', '2', '3'], 3, 2, D.TOL, 7, op_label='Operator')
    assert abs(ybx_ex.GAGE['values']['grr'] - D.R['grr']) < 1e-9 and ybx_ex.GAGE['values']['ndc'] == D.R['ndc'] and abs(ybx_ex.GAGE['values']['pint'] - D.R['pint']) < 1e-9
    g.set_column('F:F', 10)
    t = x.sheet('Statistics', 'Repair times (minutes)', {'A:D': 14}); t.write_row('A3', ['Job', 'Minutes', 'ln(minutes)'], H)
    for i, v in enumerate(D.RT): t.write(3 + i, 0, i + 1, B); t.write(3 + i, 1, float(v), IN); t.write_formula(3 + i, 2, '=LN(B%d)' % (4 + i), N4, float(np.log(v)))
    t.write('E3', 'Mean', H); t.write_formula('F3', '=AVERAGE(B4:B63)', N2, D.M_); t.write('E4', 'Std dev', H); t.write_formula('F4', '=STDEV(B4:B63)', N2, D.S_); t.write('E5', 'Median', H); t.write_formula('F5', '=MEDIAN(B4:B63)', N2, float(np.median(D.RT)))
    t.write('E6', 'Geometric mean', H); t.write_formula('F6', '=EXP(AVERAGE(C4:C63))', N2, D.GMEAN)
    c = x.sheet('Capability', 'Subgroups of five', {'A:G': 12}); c.write_row('A3', ['Subgroup', 'x1', 'x2', 'x3', 'x4', 'x5', 'Range'], H)
    for i, row in enumerate(D.SUBG):
        c.write(3 + i, 0, i + 1, B)
        for k, v in enumerate(row): c.write(3 + i, 1 + k, float(v), IN)
        c.write_formula(3 + i, 6, '=MAX(B%d:F%d)-MIN(B%d:F%d)' % ((4 + i,) * 4), N2, float(row.max() - row.min()))
    c.write('I3', 'LSL', H); c.write('J3', D.LSLc, IN); c.write('I4', 'USL', H); c.write('J4', D.USLc, IN); c.write('I5', 'Mean', H); c.write_formula('J5', '=AVERAGE(B4:F23)', N4, D.GMn)
    c.write('I6', 'Within sigma', H); c.write_formula('J6', '=AVERAGE(G4:G23)/2.326', N4, D.SDW); c.write('I7', 'Overall sigma', H); c.write_formula('J7', '=STDEV(B4:F23)', N4, D.SDO)
    c.write('I8', 'Cp', H); c.write_formula('J8', '=(J4-J3)/(6*J6)', N2, D.CP); c.write('I9', 'Cpk', H); c.write_formula('J9', '=MIN(J4-J5,J5-J3)/(3*J6)', N2, D.CPK)
    c.write('I10', 'Pp', H); c.write_formula('J10', '=(J4-J3)/(6*J7)', N2, D.PP); c.write('I11', 'Ppk', H); c.write_formula('J11', '=MIN(J4-J5,J5-J3)/(3*J7)', N2, D.PPK)
    import ybx_ex; ybx_ex.measure(x)
