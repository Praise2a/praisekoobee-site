import black_course
import ybd7 as D
from ybxl import WB
def write(outdir):
    x = WB(outdir, 'black-control-workbook.xlsx', 'Black Belt control workbook (simulated data)'); H, B, IN, N2, N4, M = x.H, x.B, x.IN, x.N2, x.N4, x.M
    x.steps('Black control workbook (simulated data)', ['Xbar-R: 25 subgroups with limits from the first 15.', 'p chart: daily rejects with limits.', 'TPM: six losses, MTBF, MTTR and availability.', 'Audit: 12 months against the standard.'])
    c = x.sheet('Xbar-R', 'Subgroups of five', {'A:K': 11}); c.write_row('A3', ['Subgroup', 'x1', 'x2', 'x3', 'x4', 'x5', 'Mean', 'Range'], H)
    for i, row in enumerate(D.SG):
        c.write(3 + i, 0, i + 1, B)
        for k, v in enumerate(row): c.write(3 + i, 1 + k, float(v), IN)
        c.write_formula(3 + i, 6, '=AVERAGE(B%d:F%d)' % ((4 + i,) * 2), N4, float(D.XB[i])); c.write_formula(3 + i, 7, '=MAX(B%d:F%d)-MIN(B%d:F%d)' % ((4 + i,) * 4), N2, float(D.RG[i]))
    c.write('J3', 'X-bar bar (first 15)', H); c.write_formula('K3', '=AVERAGE(G4:G18)', N4, D.CL_X); c.write('J4', 'R-bar (first 15)', H); c.write_formula('K4', '=AVERAGE(H4:H18)', N4, D.CL_R); c.write('J5', 'A2', H); c.write('K5', D.A2, IN)
    c.write('J6', 'UCL X-bar', H); c.write_formula('K6', '=K3+K5*K4', N4, D.UCLX); c.write('J7', 'LCL X-bar', H); c.write_formula('K7', '=K3-K5*K4', N4, D.LCLX); c.write('J8', 'UCL R', H); c.write_formula('K8', '=%s*K4' % D.D4, N4, D.UCLR)
    p = x.sheet('p chart', 'Daily rejects', {'A:E': 14}); p.write_row('A3', ['Day', 'Inspected', 'Rejected', 'Share'], H)
    for i, (n, v) in enumerate(D.PCH): p.write(3 + i, 0, n, B); p.write(3 + i, 1, D.NPP, IN); p.write(3 + i, 2, v, IN); p.write_formula(3 + i, 3, '=C%d/B%d' % (4 + i, 4 + i), N4, v / D.NPP)
    p.write('F3', 'p-bar', H); p.write_formula('G3', '=SUM(C4:C11)/SUM(B4:B11)', N4, D.PB); p.write('F4', 'UCL', H); p.write_formula('G4', '=G3+3*SQRT(G3*(1-G3)/B4)', N4, D.U_)
    t = x.sheet('TPM', 'Six big losses', {'A:A': 28, 'B:B': 14}); t.write_row('A3', ['Loss', 'Minutes per week'], H)
    for i, (n, v) in enumerate(D.LOSS6): t.write(3 + i, 0, n, B); t.write(3 + i, 1, v, IN)
    t.write('A11', 'Total', H); t.write_formula('B11', '=SUM(B4:B9)', B, D.TOT6); t.write('A12', 'Operating hours / failures', H); t.write('B12', 4, IN); t.write('A13', 'MTBF (h)', H); t.write_formula('B13', '=180/B12', N2, D.MTBF); t.write('A14', 'MTTR (h)', H); t.write_formula('B14', '=62/B12', N2, D.MTTR); t.write('A15', 'Availability', H); t.write_formula('B15', '=B13/(B13+B14)', N4, D.AV)
    a = x.sheet('Audit', 'Monthly audit', {'A:C': 14}); a.write_row('A3', ['Month', 'Score', 'Standard'], H)
    for i, v in enumerate(D.AUDIT): a.write(3 + i, 0, i + 1, B); a.write(3 + i, 1, v, IN); a.write(3 + i, 2, D.STD, IN)
    a.write('E3', 'Slope per month', H); a.write_formula('F3', '=SLOPE(B4:B15,A4:A15)', N2, -D.DEC if False else float(__import__('numpy').polyfit(D.MO, D.AUDIT, 1)[0]))
    import ybx_ex; ybx_ex.control(x)
