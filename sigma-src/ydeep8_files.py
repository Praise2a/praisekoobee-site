"""Excel workbook for Yellow batch 6 (changeover, control chart, defect measures, project scoring). Calculated values are stored in the cells."""
import os, xlsxwriter, statistics as st
import ydeep8 as D
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data.'
def write(outdir):
    os.makedirs(outdir, exist_ok=True); wb = xlsxwriter.Workbook(os.path.join(outdir, 'improve-and-select-workbook.xlsx'))
    wb.set_properties({'title': 'Yellow Belt improve and select workbook (simulated data)', 'author': 'Praise Koobee'})
    H = wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); T = wb.add_format({'bold': True, 'font_size': 16}); B = wb.add_format({'border': 1})
    IN = wb.add_format({'border': 1, 'bg_color': '#FFF4CC'}); N1 = wb.add_format({'border': 1, 'num_format': '0.0'}); N2 = wb.add_format({'border': 1, 'num_format': '0.00'}); W = wb.add_format({'text_wrap': True, 'valign': 'top'})
    def pg(ws): ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2); ws.set_footer('&L' + CREDIT + '&R&A')
    s = wb.add_worksheet('Steps'); pg(s); s.set_column('A:A', 4); s.set_column('B:B', 100); s.write('A1', 'Improve and select workbook (simulated data)', T)
    for i, t in enumerate(['Changeover: tasks, internal or external, and the time saved. Change a task time or its type.', 'Control chart: 20 changeovers, moving ranges and the limits. Change a value and watch the limits.', 'Defects: the four measures from the shipment counts.', 'Projects: weights and scores; the weighted score is a SUMPRODUCT. Change a weight.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    c = wb.add_worksheet('Changeover'); pg(c); c.set_column('A:A', 40); c.set_column('B:C', 14); c.write('A1', 'Slitter changeover tasks', T); c.write_row('A3', ['Task', 'Minutes', 'Type'], H)
    for k, (n, t, ty) in enumerate(D.TASKS): c.write(3 + k, 0, n, B); c.write(3 + k, 1, t, IN); c.write(3 + k, 2, ty, IN)
    c.write('A11', 'Total before', H); c.write_formula('B11', '=SUM(B4:B9)', B, D.BEFORE); c.write('A12', 'External minutes (move out)', H); c.write_formula('B12', '=SUMIF(C4:C9,"external",B4:B9)', B, D.EXT)
    c.write('A13', 'Other internal saving (clamp)', H); c.write('B13', 4, IN); c.write('A14', 'Total after', H); c.write_formula('B14', '=B11-B12-B13', B, D.AFTER); c.write('A15', 'Changeovers a week', H); c.write('B15', D.CHG_WEEK, IN); c.write('A16', 'Hours saved a week', H); c.write_formula('B16', '=(B11-B14)*B15/60', N2, D.SAVED_H)
    k_ = wb.add_worksheet('Control chart'); pg(k_); k_.set_column('A:D', 18); k_.write('A1', 'Changeover time, 20 changeovers (min)', T); k_.write_row('A3', ['Number', 'Minutes', 'Moving range'], H)
    for i, v in enumerate(D.CT):
        k_.write(3 + i, 0, i + 1, B); k_.write(3 + i, 1, v, IN)
        if i: k_.write_formula(3 + i, 2, '=ABS(B%d-B%d)' % (4 + i, 3 + i), N2, abs(v - D.CT[i - 1]))
    k_.write('E3', 'Mean', H); k_.write_formula('F3', '=AVERAGE(B4:B23)', N2, D.MEAN); k_.write('E4', 'Average moving range', H); k_.write_formula('F4', '=AVERAGE(C5:C23)', N2, D.MRBAR)
    k_.write('E5', 'UCL', H); k_.write_formula('F5', '=F3+2.66*F4', N2, D.UCL); k_.write('E6', 'LCL', H); k_.write_formula('F6', '=F3-2.66*F4', N2, D.LCL); k_.set_column('E:E', 24); k_.set_column('F:F', 12)
    d = wb.add_worksheet('Defects'); pg(d); d.set_column('A:A', 40); d.set_column('B:B', 14); d.write('A1', 'Shipment defect measures', T); S = D.S
    rows = [('Shipments', 200, None), ('Checks per shipment', 4, None), ('Defective shipments', S['defective'], None), ('Defects', S['defects'], None)]
    for k, (n, v, _) in enumerate(rows): d.write(2 + k, 0, n, H); d.write(2 + k, 1, v, IN)
    for k, (n, f, v) in enumerate([('Percent defective', '=100*B5/B3', S['pct']), ('First-pass yield %', '=100-B7', S['fpy']), ('DPU', '=B6/B3', S['dpu']), ('DPMO', '=B6/(B3*B4)*1000000', S['dpmo'])]): d.write(7 + k, 0, n, H); d.write_formula(7 + k, 1, f, N2, v)
    p = wb.add_worksheet('Projects'); pg(p); p.set_column('A:A', 40); p.set_column('B:H', 12); p.write('A1', 'Project scoring (weights add to 1)', T); p.write_row('A3', ['Criterion weight'] + [''] * 0, H)
    p.write_row('A4', ['Weights'] + [w for _, w in D.CRIT], IN); p.write_row('A6', ['Project', 'C1', 'C2', 'C3', 'C4', 'C5', 'Score'], H)
    for k, (n, v) in enumerate(D.CAND): p.write(6 + k, 0, n, B); [p.write(6 + k, 1 + j, x, IN) for j, x in enumerate(v)]; p.write_formula(6 + k, 6, '=SUMPRODUCT($B$4:$F$4,B%d:F%d)' % (7 + k, 7 + k), N2, dict(D.SC)[n])
    wb.close()
