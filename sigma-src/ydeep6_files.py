"""Excel workbook for Yellow batch 4 (centre and spread, gauge, FMEA, late orders). Same data as the lessons; calculated values are stored in the cells."""
import os, xlsxwriter
import ydeep6 as D
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data.'
def write(outdir):
    os.makedirs(outdir, exist_ok=True); wb = xlsxwriter.Workbook(os.path.join(outdir, 'measure-and-analyze-workbook.xlsx'))
    wb.set_properties({'title': 'Yellow Belt measure and analyze workbook (simulated data)', 'author': 'Praise Koobee'})
    H = wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); T = wb.add_format({'bold': True, 'font_size': 16}); B = wb.add_format({'border': 1})
    IN = wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0.0'}); N2 = wb.add_format({'border': 1, 'num_format': '0.00'}); N1 = wb.add_format({'border': 1, 'num_format': '0.0'}); NOTE = wb.add_format({'italic': True, 'font_color': '#555555', 'text_wrap': True}); W = wb.add_format({'text_wrap': True, 'valign': 'top'})
    def pg(ws, land=False):
        ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2); ws.set_footer('&L' + CREDIT + '&R&A')
        if land: ws.set_landscape()
    s = wb.add_worksheet('Steps'); pg(s); s.set_column('A:A', 4); s.set_column('B:B', 100); s.write('A1', 'Measure and analyze workbook (simulated data)', T)
    for i, t in enumerate(['Mill speed: change any yellow value and watch the mean, median and standard deviation of each product move. Then compare with the combined figures.', 'Gauge: the range-method repeatability and reproducibility, and the share of the 4 mm tolerance used.', 'FMEA: change any score and the RPN and the rank update.', 'Late orders: the two late rates with and without a coil splice.', 'Every tab has an exercise cell block at the bottom with the answers on the page of the lesson.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    m = wb.add_worksheet('Mill speed'); pg(m); m.set_column('A:D', 20); m.write('A1', 'Mill speed by product, tonnes per hour', T); m.write_row('A3', ['Shift', 'Product A', 'Product B', ''], H)
    for k in range(14): m.write(3 + k, 0, k + 1, B); m.write(3 + k, 1, D.RA[k], IN); m.write(3 + k, 2, D.RB[k], IN)
    import statistics as st
    for j, (lab, fn, a, b) in enumerate([('Mean', 'AVERAGE', st.mean(D.RA), st.mean(D.RB)), ('Median', 'MEDIAN', st.median(D.RA), st.median(D.RB)), ('Standard deviation', 'STDEV', st.stdev(D.RA), st.stdev(D.RB))]):
        r = 19 + j; m.write(r, 0, lab, H); m.write_formula(r, 1, '=%s(B4:B17)' % fn, N2, a); m.write_formula(r, 2, '=%s(C4:C17)' % fn, N2, b)
    m.write(23, 0, 'Both together', H); m.write_formula(23, 1, '=AVERAGE(B4:C17)', N2, D.mAll); m.write(23, 2, 'mean of all 28', NOTE)
    g = wb.add_worksheet('Gauge'); pg(g); g.set_column('A:F', 16); g.write('A1', 'Gauge study: 10 tubes, 2 inspectors, 2 readings (mm)', T); g.write_row('A3', ['Tube', 'A first', 'A second', 'B first', 'B second', 'Range A', 'Range B'], H)
    for i in range(10):
        r = 3 + i; g.write(r, 0, i + 1, B)
        for c, arr in enumerate([D.AL[0], D.AL[1], D.BO[0], D.BO[1]]): g.write(r, 1 + c, float(arr[i]), IN)
        g.write_formula(r, 5, '=ABS(B%d-C%d)' % (r + 1, r + 1), N2, abs(float(D.AL[0][i]) - float(D.AL[1][i]))); g.write_formula(r, 6, '=ABS(D%d-E%d)' % (r + 1, r + 1), N2, abs(float(D.BO[0][i]) - float(D.BO[1][i])))
    g.write(14, 0, 'Average range', H); g.write_formula(14, 5, '=AVERAGE(F4:F13)', N2, D.RB_A); g.write_formula(14, 6, '=AVERAGE(G4:G13)', N2, D.RB_B)
    g.write(15, 0, 'Repeatability SD', H); g.write_formula(15, 1, '=AVERAGE(F15:G15)/1.128', N2, D.REPEAT_SD)
    g.write(16, 0, 'Mean A', H); g.write_formula(16, 1, '=AVERAGE(B4:C13)', N2, D.MEAN_A); g.write(17, 0, 'Mean B', H); g.write_formula(17, 1, '=AVERAGE(D4:E13)', N2, D.MEAN_B)
    g.write(18, 0, 'Reproducibility SD', H); g.write_formula(18, 1, '=ABS(B17-B18)/1.41', N2, D.REPRO_SD); g.write(19, 0, 'Gauge SD', H); g.write_formula(19, 1, '=SQRT(B16^2+B19^2)', N2, D.GRR)
    g.write(20, 0, 'Tolerance (mm)', H); g.write(20, 1, D.TOL, IN); g.write(21, 0, '% of tolerance', H); g.write_formula(21, 1, '=100*6*B20/B21', N1, D.PCT_TOL)
    f = wb.add_worksheet('FMEA'); pg(f); f.set_column('A:A', 34); f.set_column('B:F', 12); f.write('A1', 'FMEA: tube mill (simulated)', T); f.write_row('A3', ['Failure mode', 'Severity', 'Occurrence', 'Detection', 'RPN', 'Rank'], H)
    for k, (mm, sv, oc, de) in enumerate(D.MODES):
        r = 3 + k; f.write(r, 0, mm, B); f.write(r, 1, sv, IN); f.write(r, 2, oc, IN); f.write(r, 3, de, IN); f.write_formula(r, 4, '=B%d*C%d*D%d' % (r + 1, r + 1, r + 1), B, sv * oc * de)
        rank = 1 + sum(1 for x in D.MODES if x[1] * x[2] * x[3] > sv * oc * de); f.write_formula(r, 5, '=RANK(E%d,$E$4:$E$9)' % (r + 1), B, rank)
    l = wb.add_worksheet('Late orders'); pg(l); l.set_column('A:D', 24); l.write('A1', 'Late orders by coil splice (simulated)', T); l.write_row('A3', ['Group', 'Orders', 'Late', 'Late %'], H)
    for k, (n, o, la) in enumerate([('Splice during run', D.SPLICE_N, D.SPLICE_LATE), ('No splice', D.NOSP_N, D.NOSP_LATE)]): l.write(3 + k, 0, n, B); l.write(3 + k, 1, o, IN); l.write(3 + k, 2, la, IN); l.write_formula(3 + k, 3, '=100*C%d/B%d' % (4 + k, 4 + k), N1, 100 * la / o)
    wb.close()
