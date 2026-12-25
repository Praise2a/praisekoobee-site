"""Excel workbook for the Green Analyze lessons. Calculated values are stored in the cells."""
import os, xlsxwriter, numpy as np
import ygd3 as D
import ygd_ex3
from xlkit import Kit
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data.'
def write(outdir):
    kit = Kit(outdir, 'green-analyze-workbook.xlsx', 'Green Belt Analyze workbook (simulated data)'); wb = kit.wb
    wb.set_properties({'title': 'Green Belt Analyze workbook (simulated data)', 'author': 'Praise Koobee'})
    H = wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); T = wb.add_format({'bold': True, 'font_size': 16}); B = wb.add_format({'border': 1})
    IN = wb.add_format({'border': 1, 'bg_color': '#FFF4CC'}); N2 = wb.add_format({'border': 1, 'num_format': '0.00'}); N4 = wb.add_format({'border': 1, 'num_format': '0.0000'}); W = wb.add_format({'text_wrap': True, 'valign': 'top'})
    def pg(ws): ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2); ws.set_footer('&L' + CREDIT + '&R&A')
    s = wb.add_worksheet('Steps'); pg(s); s.set_column('A:A', 4); s.set_column('B:B', 100); s.write('A1', 'Green Analyze workbook (simulated data)', T)
    for i, t in enumerate(['Multi-vari: 36 coating readings; position, shift and coil averages and the sum-of-squares split.', 'Regression: 20 runs; SLOPE, INTERCEPT, RSQ, CORREL and the 95% interval for the slope.', 'Power: power of a two-sample t test by sample size (values from the noncentral t distribution).', 'Tests: Welch t, F, two-proportion z and paired t on the maintenance data.', 'Gap: yield gap by line, scrap Pareto data and the chi-square on edge trim by shift.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    m = wb.add_worksheet('Multi-vari'); pg(m); m.set_column('A:E', 12); m.set_column('G:H', 26); m.write('A1', 'Coating thickness, microns', T); m.write_row('A3', ['Shift', 'Coil', 'Left', 'Centre', 'Right'], H); r = 3
    for a in range(3):
        for b in range(4):
            m.write(r, 0, a + 1, B); m.write(r, 1, b + 1, B)
            for c in range(3): m.write(r, 2 + c, float(D.MV[a, b, c]), IN)
            r += 1
    for k, (lab, f, v) in enumerate([('Left average', '=AVERAGE(C4:C15)', D.pos_m[0]), ('Centre average', '=AVERAGE(D4:D15)', D.pos_m[1]), ('Right average', '=AVERAGE(E4:E15)', D.pos_m[2]), ('Shift 1 average', '=AVERAGE(C4:E7)', D.sh_m[0]), ('Shift 2 average', '=AVERAGE(C8:E11)', D.sh_m[1]), ('Shift 3 average', '=AVERAGE(C12:E15)', D.sh_m[2])]): m.write(2 + k, 6, lab, H); m.write_formula(2 + k, 7, f, N2, float(v))
    for k, (lab, v) in enumerate(zip(['Across the width, % of total SS', 'Coil to coil, %', 'Shift to shift, %', 'Left over, %'], D.SHARE)): m.write(9 + k, 6, lab, H); m.write(9 + k, 7, float(v), N2)
    g = wb.add_worksheet('Regression'); pg(g); g.set_column('A:B', 12); g.set_column('D:D', 28); g.write('A1', 'Reject rate against line speed', T); g.write_row('A3', ['Speed m/min', 'Reject %'], H)
    for i, (x, y) in enumerate(zip(D.SPD, D.REJ)): g.write(3 + i, 0, float(x), IN); g.write(3 + i, 1, float(y), IN)
    L = D.LR
    for k, (lab, f, v) in enumerate([('Slope', '=SLOPE(B4:B23,A4:A23)', L.slope), ('Intercept', '=INTERCEPT(B4:B23,A4:A23)', L.intercept), ('Correlation r', '=CORREL(A4:A23,B4:B23)', D.RR), ('R-squared', '=RSQ(B4:B23,A4:A23)', D.R2), ('Std error of slope', '=STEYX(B4:B23,A4:A23)/SQRT(DEVSQ(A4:A23))', L.stderr), ('t critical (18 df)', '=T.INV.2T(0.05,18)', D.TCRIT), ('Slope, lower 95%', '=E3-E8*E7', D.CI_LO), ('Slope, upper 95%', '=E3+E8*E7', D.CI_HI), ('Predicted at 90 m/min', '=E4+E3*90', D.PRED)]): g.write(2 + k, 3, lab, H); g.write_formula(2 + k, 4, f.replace('E3', 'E3').replace('E8*E7', 'E8*E7'), N4, float(v))
    pw = wb.add_worksheet('Power'); pg(pw); pw.set_column('A:C', 18); pw.write('A1', 'Power of a two-sample t test (5% level)', T); pw.write('A3', 'True difference, minutes', H); pw.write('B3', D.DELTA, IN); pw.write('A4', 'Standard deviation, minutes', H); pw.write('B4', D.SD_, IN); pw.write_row('A6', ['Per group', 'Power'], H)
    for i, (n, v) in enumerate(zip(D.NS, D.PW_)): pw.write(6 + i, 0, n, B); pw.write(6 + i, 1, float(v), N2)
    pw.write('A14', 'Per group for 80% power', H); pw.write('B14', D.N80, B)
    t = wb.add_worksheet('Tests'); pg(t); t.set_column('A:F', 14); t.set_column('H:I', 30); t.write('A1', 'Bearing change times, minutes', T); t.write_row('A3', ['Old', 'New'], H)
    for i, v in enumerate(D.OLD): t.write(3 + i, 0, float(v), IN)
    for i, v in enumerate(D.NEW): t.write(3 + i, 1, float(v), IN)
    rows = [('Old mean', '=AVERAGE(A4:A21)', D.OLD.mean()), ('New mean', '=AVERAGE(B4:B19)', D.NEW.mean()), ('Difference', '=H3-H4', D.D_), ('Welch t p-value (two-tailed)', '=T.TEST(A4:A21,B4:B19,2,3)', D.TT.pvalue), ('Variance ratio old/new', '=VAR(A4:A21)/VAR(B4:B19)', D.FV), ('F test p-value', '=F.TEST(A4:A21,B4:B19)', D.FP)]
    for k, (lab, f, v) in enumerate(rows): t.write(2 + k, 7, lab, H); t.write_formula(2 + k, 8, f, N4, float(v))
    t.write('H10', 'Refits old, of', H); t.write('I10', D.X1, IN); t.write('J10', D.N1, IN); t.write('H11', 'Refits new, of', H); t.write('I11', D.X2, IN); t.write('J11', D.N2, IN)
    t.write('H12', 'Pooled proportion', H); t.write_formula('I12', '=(I10+I11)/(J10+J11)', N4, D.PP); t.write('H13', 'z', H); t.write_formula('I13', '=(I10/J10-I11/J11)/SQRT(I12*(1-I12)*(1/J10+1/J11))', N2, float(D.ZP)); t.write('H14', 'p-value (two-tailed)', H); t.write_formula('I14', '=2*(1-NORM.S.DIST(ABS(I13),TRUE))', N4, float(D.PVP))
    t.set_column('J:J', 8)
    q = wb.add_worksheet('Gap'); pg(q); q.set_column('A:E', 18); q.write('A1', 'Yield gap and scrap causes', T); q.write('A3', 'Target yield %', H); q.write('B3', D.TARGET, IN); q.write_row('A5', ['Line', 'Yield %', 'Monthly tonnes', 'Tonnes lost'], H)
    for i, (n, y) in enumerate(D.LINES):
        q.write(5 + i, 0, n, B); q.write(5 + i, 1, y, IN); q.write(5 + i, 2, D.OUTPUT[n], IN); q.write_formula(5 + i, 3, '=MAX(0,($B$3-B%d)/100*C%d)' % (6 + i, 6 + i), N2, max(0.0, (D.TARGET - y) / 100 * D.OUTPUT[n]))
    q.write('A10', 'Total gap, tonnes a month', H); q.write_formula('B10', '=SUM(D6:D9)', N2, D.GAPT)
    q.write_row('A12', ['Cause', 'Tonnes'], H)
    for i, (c, v) in enumerate(D.CAUSES): q.write(12 + i, 0, c, B); q.write(12 + i, 1, v, IN)
    q.write('A19', 'Edge trim events by shift: day, afternoon, night', H); q.write_row('A20', [58, 30, 30], IN); q.write('A21', 'Other scrap events', H); q.write_row('A22', [60, 70, 52], IN)
    q.write('A24', 'Chi-square', H); q.write('B24', float(D.CHI[0]), N2); q.write('A25', 'p-value (2 df)', H); q.write_formula('B25', '=CHISQ.DIST.RT(B24,2)', N4, float(D.CHI[1]))
    ygd_ex3.add(kit); kit.close()
