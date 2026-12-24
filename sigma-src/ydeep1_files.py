"""Downloads for the Yellow Belt 'basic quality tools' lesson: Excel workbook, Minitab test pack, CSV. Same data as the lesson page."""
import os, io, csv, zipfile, statistics as st
import xlsxwriter
import ydeep1 as D

NAME = 'Basic quality tools - Prairie Works paint line (simulated data)'
CREDIT = 'Six Sigma Sensei, Praise Koobee. Training material: simulated data, no employer or real site.'

def csv_text(header, rows):
    b = io.StringIO(); w = csv.writer(b, lineterminator='\n'); w.writerow(header); w.writerows(rows); return b.getvalue()

def csv_all():
    rows = []
    for c in D.CATS:
        for shift, n in zip('ABC', D.SHIFT[c]): rows.append((c, shift, n))
    return {
        'defects-by-shift.csv': csv_text(['Defect', 'Shift', 'Count'], rows),
        'coating-thickness.csv': csv_text(['Reading', 'Thickness_um'], [(i + 1, v) for i, v in enumerate(D.THICK)]),
        'temperature-gloss.csv': csv_text(['Temperature_C', 'Gloss'], list(zip(D.TEMP, D.GLOSS))),
        'daily-defect-rate.csv': csv_text(['Day', 'DefectRate_pct'], [(i + 1, v) for i, v in enumerate(D.RATE)]),
        'pareto-summary.csv': csv_text(['Defect', 'Count'], list(zip(D.CATS, D.VALS))),
    }

def workbook(path):
    wb = xlsxwriter.Workbook(path); wb.set_properties({'title': NAME, 'author': 'Praise Koobee', 'comments': CREDIT})
    H = wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'})
    T = wb.add_format({'bold': True, 'font_size': 16}); B = wb.add_format({'border': 1}); W = wb.add_format({'text_wrap': True, 'valign': 'top'})
    IN = wb.add_format({'border': 1, 'bg_color': '#FFF4CC'}); INP = wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0%'}); P = wb.add_format({'border': 1, 'num_format': '0.0%'}); N1 = wb.add_format({'border': 1, 'num_format': '0.0'}); N3 = wb.add_format({'border': 1, 'num_format': '0.000'})
    NOTE = wb.add_format({'italic': True, 'font_color': '#555555', 'text_wrap': True})
    def page(ws, landscape=False):
        ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2)
        if landscape: ws.set_landscape()
        ws.set_footer('&LSix Sigma Sensei, Praise Koobee. Simulated data.&R&A')
    # ---- Steps
    ws = wb.add_worksheet('Steps'); page(ws); ws.set_column('A:A', 4); ws.set_column('B:B', 100)
    ws.write('A1', NAME, T); ws.write('A2', 'Work through the tabs in order. Yellow cells are for your answers. All data is invented.', NOTE)
    steps = ['Data tab: read the five blocks of data. Each one feeds one tool.',
        'Pareto tab: type the formulas in the yellow cells (sort is done for you). Running total = this count plus the one above, divided by the total.',
        'Look at the Pareto chart. Which categories reach 80 percent?',
        'Histogram tab: the bin counts use COUNTIFS. Check that the counts add up to 60, then read the chart against the limits 40 and 60.',
        'Scatter tab: use SLOPE, INTERCEPT and CORREL. The chart carries a trendline for comparison.',
        'Run chart tab: median is a formula. Find the longest run on one side of the median.',
        'Write your recommendation on the Exercise tab, then compare it with the Solution tab. Do not open Solution first.']
    for i, s in enumerate(steps): ws.write(3 + i, 0, i + 1); ws.write(3 + i, 1, s, W)
    # ---- Data
    d = wb.add_worksheet('Data'); page(d, True); d.set_column('A:A', 16); d.set_column('B:E', 11); d.set_column('G:H', 16); d.set_column('J:K', 14); d.set_column('M:N', 10)
    d.write('A1', 'Check sheet: paint defects, one month, 100 units', H); d.write_row('A2', ['Defect', 'Shift A', 'Shift B', 'Shift C', 'Total'], H)
    for i, c in enumerate(D.CATS):
        d.write(2 + i, 0, c, B); [d.write(2 + i, 1 + j, D.SHIFT[c][j], B) for j in range(3)]; d.write_formula(2 + i, 4, '=SUM(B%d:D%d)' % (3 + i, 3 + i), B, D.VALS[i])
    d.write(7, 0, 'Total', H); [d.write_formula(7, 1 + j, '=SUM(%s3:%s7)' % ('BCDE'[j], 'BCDE'[j]), H, [*D.SHIFT_TOT, 100][j]) for j in range(4)]
    d.write('G1', 'Coating thickness, micrometres', H); d.write_row('G2', ['Reading', 'Thickness'], H)
    for i, v in enumerate(D.THICK): d.write(2 + i, 6, i + 1, B); d.write(2 + i, 7, v, B)
    d.write('J1', 'Oven temperature and gloss', H); d.write_row('J2', ['Temperature C', 'Gloss'], H)
    for i, (t, g) in enumerate(zip(D.TEMP, D.GLOSS)): d.write(2 + i, 9, t, B); d.write(2 + i, 10, g, B)
    d.write('M1', 'Daily defect rate, %', H); d.write_row('M2', ['Day', 'Rate'], H)
    for i, v in enumerate(D.RATE): d.write(2 + i, 12, i + 1, B); d.write(2 + i, 13, v, B)
    # ---- Pareto
    p = wb.add_worksheet('Pareto'); page(p, True); p.set_column('A:A', 16); p.set_column('B:E', 14)
    p.write('A1', 'Pareto table (largest to smallest)', T); p.write_row('A3', ['Defect', 'Count', 'Share', 'Running total'], H)
    for i, c in enumerate(D.CATS):
        r = 4 + i; p.write(r - 1, 0, c, B); p.write_formula(r - 1, 1, '=Data!E%d' % (3 + i), B, D.VALS[i])
        p.write_formula(r - 1, 2, '=B%d/$B$9' % r, INP, D.VALS[i] / 100); p.write_formula(r - 1, 3, ('=C%d' % r) if i == 0 else '=D%d+C%d' % (r - 1, r), INP, D.CUM[i] / 100)
    p.write('A9', 'Total', H); p.write_formula('B9', '=SUM(B4:B8)', H, 100); p.write('A10', '80% line', B); [p.write(f'E{4 + i}', 0.8, wb.add_format({'border': 1, 'num_format': '0%'})) for i in range(5)]; p.write('E3', '80% line', H)
    ch = wb.add_chart({'type': 'column'}); ch.add_series({'name': 'Count', 'categories': '=Pareto!$A$4:$A$8', 'values': '=Pareto!$B$4:$B$8', 'fill': {'color': '#A88645'}})
    ln = wb.add_chart({'type': 'line'}); ln.add_series({'name': 'Running total', 'categories': '=Pareto!$A$4:$A$8', 'values': '=Pareto!$D$4:$D$8', 'y2_axis': True, 'line': {'color': '#29241F'}, 'marker': {'type': 'circle'}})
    ln.add_series({'name': '80% line', 'categories': '=Pareto!$A$4:$A$8', 'values': '=Pareto!$E$4:$E$8', 'y2_axis': True, 'line': {'color': '#888888', 'dash_type': 'dash'}})
    ch.combine(ln); ch.set_title({'name': 'Pareto chart of paint defects'}); ch.set_y_axis({'name': 'Count'}); ln.set_y2_axis({'min': 0, 'max': 1, 'num_format': '0%'}); ch.set_size({'width': 620, 'height': 340}); p.insert_chart('G3', ch)
    p.write('A12', 'Question: how many categories reach 80%? Answer in the Exercise tab.', NOTE)
    # ---- Histogram
    hs = wb.add_worksheet('Histogram'); page(hs, True); hs.set_column('A:C', 14)
    hs.write('A1', 'Bin counts for coating thickness (lower edge included, upper edge excluded)', T); hs.write_row('A3', ['From', 'To', 'Count'], H)
    for i, c in enumerate(D.COUNTS):
        r = 4 + i; hs.write(r - 1, 0, D.EDGES[i], B); hs.write(r - 1, 1, D.EDGES[i + 1], B)
        hs.write_formula(r - 1, 2, '=COUNTIFS(Data!$H$3:$H$62,">="&A%d,Data!$H$3:$H$62,"<"&B%d)' % (r, r), IN, c)
    n = len(D.COUNTS); last = 3 + n
    hs.write(last + 1, 0, 'Total', H); hs.write_formula(last + 1, 2, '=SUM(C4:C%d)' % last, H, 60)
    hs.write(last + 3, 0, 'Mean', B); hs.write_formula(last + 3, 1, '=AVERAGE(Data!H3:H62)', N1, D.T_MEAN); hs.write(last + 4, 0, 'Std dev', B); hs.write_formula(last + 4, 1, '=STDEV(Data!H3:H62)', N1, D.T_SD)
    hs.write(last + 5, 0, 'Above 60', B); hs.write_formula(last + 5, 1, '=COUNTIF(Data!H3:H62,">60")', B, D.T_OUT_HI); hs.write(last + 6, 0, 'Below 40', B); hs.write_formula(last + 6, 1, '=COUNTIF(Data!H3:H62,"<40")', B, D.T_OUT_LO)
    hs.write_column('E4', [f'{D.EDGES[i]}-{D.EDGES[i+1]}' for i in range(n)]); hs.set_column('E:E', 10, None, {'hidden': True})
    hc = wb.add_chart({'type': 'column'}); hc.add_series({'name': 'Readings', 'categories': '=Histogram!$E$4:$E$%d' % last, 'values': '=Histogram!$C$4:$C$%d' % last, 'gap': 0, 'fill': {'color': '#A88645'}, 'border': {'color': '#29241F'}})
    hc.set_title({'name': 'Coating thickness (limits 40 and 60)'}); hc.set_x_axis({'name': 'Thickness, micrometres'}); hc.set_y_axis({'name': 'Readings'}); hc.set_legend({'none': True}); hc.set_size({'width': 640, 'height': 340}); hs.insert_chart('G3', hc)
    # ---- Scatter
    sc = wb.add_worksheet('Scatter'); page(sc, True); sc.set_column('A:B', 22)
    sc.write('A1', 'Gloss against oven temperature', T)
    for k, (lab, f, v, fmt) in enumerate([('Slope (gloss per degree)', '=SLOPE(Data!K3:K18,Data!J3:J18)', D.SLOPE, N3), ('Intercept', '=INTERCEPT(Data!K3:K18,Data!J3:J18)', D.ICPT, N3), ('Correlation r', '=CORREL(Data!J3:J18,Data!K3:K18)', D.R, N3)]):
        sc.write(2 + k, 0, lab, B); sc.write_formula(2 + k, 1, f, fmt, v)
    sc2 = wb.add_chart({'type': 'scatter'}); sc2.add_series({'name': 'Runs', 'categories': '=Data!$J$3:$J$18', 'values': '=Data!$K$3:$K$18', 'marker': {'type': 'circle', 'size': 7, 'fill': {'color': '#A88645'}}, 'trendline': {'type': 'linear', 'display_equation': True, 'display_r_squared': True}})
    sc2.set_title({'name': 'Gloss against oven temperature'}); sc2.set_x_axis({'name': 'Temperature, degrees C', 'min': 168, 'max': 202}); sc2.set_y_axis({'name': 'Gloss units', 'min': 50, 'max': 100}); sc2.set_legend({'none': True}); sc2.set_size({'width': 640, 'height': 340}); sc.insert_chart('D3', sc2)
    sc.write('A8', 'Correlation describes this data. It does not prove that temperature causes gloss.', NOTE)
    # ---- Run chart
    rc = wb.add_worksheet('Run chart'); page(rc, True); rc.set_column('A:A', 10); rc.set_column('B:C', 14)
    rc.write('A1', 'Daily defect rate with median', T); rc.write_row('A3', ['Day', 'Rate %', 'Median'], H)
    for i, v in enumerate(D.RATE): rc.write(3 + i, 0, i + 1, B); rc.write_formula(3 + i, 1, '=Data!N%d' % (3 + i), B, v); rc.write_formula(3 + i, 2, '=MEDIAN($B$4:$B$23)', B, D.MED)
    rc.write('E3', 'Median', B); rc.write_formula('F3', '=MEDIAN(B4:B23)', N3, D.MED)
    rr = wb.add_chart({'type': 'line'}); rr.add_series({'name': 'Defect rate %', 'categories': '=\'Run chart\'!$A$4:$A$23', 'values': '=\'Run chart\'!$B$4:$B$23', 'marker': {'type': 'circle'}, 'line': {'color': '#29241F'}})
    rr.add_series({'name': 'Median', 'categories': '=\'Run chart\'!$A$4:$A$23', 'values': '=\'Run chart\'!$C$4:$C$23', 'line': {'color': '#A88645', 'dash_type': 'dash'}})
    rr.set_title({'name': 'Daily defect rate'}); rr.set_x_axis({'name': 'Day'}); rr.set_y_axis({'name': 'Defect rate, %', 'min': 5}); rr.set_size({'width': 640, 'height': 340}); rc.insert_chart('H3', rr)
    # ---- Exercise
    ex = wb.add_worksheet('Exercise'); page(ex); ex.set_column('A:A', 70); ex.set_column('B:B', 40)
    ex.write('A1', 'Exercise: write your answers in the yellow cells', T)
    for i, q in enumerate(['Share of all defects from the top two types (%)', 'Number of types needed to reach 80%', 'Share of defects on the worst shift (%)', 'Mean coating thickness (micrometres)', 'Readings above the upper limit of 60', 'Slope of gloss against temperature', 'Correlation r', 'Median daily defect rate (%)', 'Longest run on one side of the median']):
        ex.write(2 + i, 0, q, B); ex.write(2 + i, 1, '', IN)
    ex.write('A13', 'Recommendation to the line supervisor (4 to 5 sentences): where to start, what you checked about the data, which tool next.', W); ex.merge_range('A14:B20', '', IN)
    # ---- Solution
    so = wb.add_worksheet('Solution'); page(so); so.set_column('A:A', 70); so.set_column('B:B', 18); so.set_column('C:C', 60)
    so.write('A1', 'Solution (open after you have tried)', T); so.write_row('A3', ['Question', 'Answer', 'How'], H)
    sol = [('Share of all defects from the top two types (%)', 74.0, '46 + 28 = 74 of 100'), ('Number of types needed to reach 80%', 3, 'Running totals 46, 74, 88: the third passes 80%'), ('Share of defects on the worst shift (%)', max(D.SHIFT_TOT) * 1.0, 'Shift C: 39 of 100'), ('Mean coating thickness (micrometres)', round(D.T_MEAN, 1), 'AVERAGE of the 60 readings'),
           ('Readings above the upper limit of 60', D.T_OUT_HI, 'COUNTIF > 60'), ('Slope of gloss against temperature', round(D.SLOPE, 2), 'SLOPE'), ('Correlation r', round(D.R, 3), 'CORREL'), ('Median daily defect rate (%)', D.MED, 'Mean of the 10th and 11th sorted values'), ('Longest run on one side of the median', D.LRUN, 'Days 11 to 20 are all above the median')]
    for i, (q, a, h) in enumerate(sol): so.write(3 + i, 0, q, B); so.write(3 + i, 1, a, B); so.write(3 + i, 2, h, B)
    so.write('A14', 'Model recommendation', H); so.merge_range('A15:C20', 'Scratches are 46 of the 100 defects and scratches plus dents are 74, so start with scratches. Shift C has 39 of the defects, 20 of them scratches, so compare what is different on that shift. Before starting, check that all shifts classify a scratch the same way and whether a scratch costs more to fix than a dent. Next tool: a fishbone for scratches, then a check sheet by position on the part. Thickness is outside the limits on some readings, so put it on the list of causes to test; the run chart steps up on day 11, so check the batch log for that date.', W)
    wb.close()

MTB = '''# Minitab command file for the Prairie Works paint line lesson (simulated data).
# NOT RUN IN MINITAB WHEN WRITTEN. Open each CSV first (File > Open), then use the menu paths in steps.txt.
# These two session commands are the ones most likely to work as written; confirm in your release.
DESCRIBE 'Thickness_um'
CORRELATION 'Temperature_C' 'Gloss'
'''
STEPS = '''MINITAB TEST PACK: BASIC QUALITY TOOLS (paint line, simulated data)
Written without running Minitab. Menu names are from memory of recent releases; if one differs, search the Help for the tool name. Please tell us what differs.

OPEN THE DATA
File > Open Worksheet (or Open), choose a CSV from this pack, Open. Each file opens as its own worksheet.

1. PARETO CHART (pareto-summary.csv: Defect, Count)
   Stat > Quality Tools > Pareto Chart. Defects or attribute data in: Defect. Frequencies in: Count. OK.
   Expect: five bars in order Scratches 46, Dents 28, Burrs 14, Wrong length 7, Other 5; cumulative line 46, 74, 88, 95, 100 percent.

2. CHECK SHEET BY SHIFT (defects-by-shift.csv: Defect, Shift, Count)
   Stat > Tables > Cross Tabulation and Chi-Square. Rows: Defect. Columns: Shift. Display: Counts. Frequencies in the worksheet: Count.
   Expect: the table in the lesson; shift totals 29, 32, 39.

3. HISTOGRAM (coating-thickness.csv: Thickness_um)
   Graph > Histogram > Simple. Graph variables: Thickness_um. OK. Then right-click the bars > Add > Reference Lines, type 40 60.
   Expect: one hump centred near 52, about 4 readings above 60 and none below 40. Mean 51.8, standard deviation 5.3 (Stat > Basic Statistics > Display Descriptive Statistics).

4. SCATTER (temperature-gloss.csv)
   Graph > Scatterplot > With Regression. Y: Gloss, X: Temperature_C. OK.
   Expect: rising points, slope about 0.99 gloss per degree. Stat > Basic Statistics > Correlation gives r = 0.970.

5. RUN CHART (daily-defect-rate.csv: Day, DefectRate_pct)
   Stat > Quality Tools > Run Chart. Single column: DefectRate_pct, subgroup size 1. OK.
   Expect: median 6.65; days 11 to 20 all above it; Minitab reports a small p-value for clustering or trends.

6. FISHBONE
   Stat > Quality Tools > Cause-and-Effect. Needs causes typed into columns by category. Practise with the four bones in the lesson figure.

SAVE YOUR WORK as a Minitab project (.mpx) on your own computer. Files in this pack are plain CSV and text, not native Minitab files.
'''
README = 'Included: CSV data files, steps.txt (menu instructions and what each graph should look like), commands.mtb (two session commands, untested), expected-results.txt.\n' + CREDIT + '\n'
EXPECT = 'Expected values (computed in code):\nPareto %s cumulative %s\nShift totals %s\nThickness mean %.2f sd %.2f above 60: %d below 40: %d\nSlope %.3f intercept %.2f r %.3f\nMedian %.2f longest run %d\n' % (D.VALS, D.CUM, D.SHIFT_TOT, D.T_MEAN, D.T_SD, D.T_OUT_HI, D.T_OUT_LO, D.SLOPE, D.ICPT, D.R, D.MED, D.LRUN)

def write(outdir):
    os.makedirs(outdir, exist_ok=True)
    workbook(os.path.join(outdir, 'basic-quality-tools-workbook.xlsx'))
    files = csv_all()
    for n, t in files.items(): open(os.path.join(outdir, 'paint-line-data.csv' if n == 'defects-by-shift.csv' else n), 'w').write(t)
    open(os.path.join(outdir, 'paint-line-data.csv'), 'w').write(files['defects-by-shift.csv'])
    with zipfile.ZipFile(os.path.join(outdir, 'basic-quality-tools-minitab-pack.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
        for n, t in files.items(): z.writestr('minitab-pack/' + n, t)
        z.writestr('minitab-pack/steps.txt', STEPS); z.writestr('minitab-pack/commands.mtb', MTB); z.writestr('minitab-pack/expected-results.txt', EXPECT); z.writestr('minitab-pack/README.txt', README)
if __name__ == '__main__':
    write('/tmp/dl1'); print(os.listdir('/tmp/dl1'))
