"""Excel workbook for the Yellow Define and flow lessons: waste and flow, voice of the customer, SIPOC, planning (CPM), collecting data, variation and the customer.
Same data as the pages; calculated values are stored in the cells."""
import os, xlsxwriter
import ydeep3 as F, ydeep4 as V, ydeep5 as P, ydeep6 as C, lab_data as L
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data.'
LINK = '/six-sigma-sensei/yellow-belt/downloads/define-and-flow/define-and-flow-workbook.xlsx'
def callout(what): return '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="%s" download>Excel workbook</a>: %s</p></div>' % (LINK, what)
def write(outdir):
    os.makedirs(outdir, exist_ok=True); wb = xlsxwriter.Workbook(os.path.join(outdir, 'define-and-flow-workbook.xlsx'))
    wb.set_properties({'title': 'Yellow Belt define and flow workbook (simulated data)', 'author': 'Praise Koobee'})
    H = wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); T = wb.add_format({'bold': True, 'font_size': 16}); B = wb.add_format({'border': 1})
    IN = wb.add_format({'border': 1, 'bg_color': '#FFF4CC'}); N1 = wb.add_format({'border': 1, 'num_format': '0.0'}); N2 = wb.add_format({'border': 1, 'num_format': '0.00'}); W = wb.add_format({'text_wrap': True, 'valign': 'top'}); NOTE = wb.add_format({'italic': True, 'font_color': '#555555', 'text_wrap': True})
    def pg(ws): ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2); ws.set_footer('&L' + CREDIT + '&R&A')
    s = wb.add_worksheet('Steps'); pg(s); s.set_column('A:A', 4); s.set_column('B:B', 100); s.write('A1', 'Define and flow workbook (simulated data)', T)
    for i, t in enumerate(['Waste and flow: stops, products, availability, performance, quality, OEE and TEEP, speed loss, overtime. Formulas follow the Lean Sensei course on OEE, OOE and TEEP.', 'Customer: claims Pareto, on-time share, tube lengths against limits.', 'SIPOC delay: delay days by cause and the latest order day.', 'Planning: a task network with start, finish, slack; change a duration.', 'Check sheet: the week of coil-end rejects.', 'Variation: the before and after tube lengths from the Variation and the customer lesson.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    f = wb.add_worksheet('Waste and flow'); pg(f); f.set_column('A:A', 38); f.set_column('B:H', 14); f.write('A1', 'One week on the tube mill', T); f.write('A3', 'Planned production hours', H); f.write('B3', F.PPT, IN)
    f.write_row('A5', ['Stop reason', 'Minutes', 'Events'], H)
    for k, (n, m, e) in enumerate(F.STOPS): f.write(5 + k, 0, n, B); f.write(5 + k, 1, m, IN); f.write(5 + k, 2, e, IN)
    f.write('A11', 'Stop hours', H); f.write_formula('B11', '=SUM(B6:B10)/60', N2, F.STOP_H); f.write('A12', 'Operating hours', H); f.write_formula('B12', '=B3-B11', N2, F.OT)
    f.write_row('A14', ['Product', 'Ideal t/h', 'Hours run', 'Tonnes made', 'Tonnes scrapped', 'Net hours', 'Good-tonne hours'], H)
    for k, (n, ideal, hr, made, scr) in enumerate(F.PROD):
        r = 14 + k; f.write(r, 0, n, B); f.write(r, 1, ideal, IN); f.write(r, 2, hr, IN); f.write(r, 3, made, IN); f.write(r, 4, scr, IN)
        f.write_formula(r, 5, '=D%d/B%d' % (r + 1, r + 1), N2, made / ideal); f.write_formula(r, 6, '=(D%d-E%d)/B%d' % (r + 1, r + 1, r + 1), N2, (made - scr) / ideal)
    f.write('A19', 'Availability %', H); f.write_formula('B19', '=100*B12/B3', N1, F.AV); f.write('A20', 'Performance %', H); f.write_formula('B20', '=100*SUM(F15:F17)/B12', N1, F.PE); f.write('A21', 'Quality %', H); f.write_formula('B21', '=100*SUM(G15:G17)/SUM(F15:F17)', N1, F.QU)
    f.write('A22', 'OEE %', H); f.write_formula('B22', '=100*SUM(G15:G17)/B3', N1, F.OEE); f.write('A23', 'TEEP % (168 h week)', H); f.write_formula('B23', '=100*SUM(G15:G17)/168', N1, F.TEEP)
    f.write('A25', 'Overtime share %', H); f.write_formula('B25', '=100*%d*%d/(%d*%d)' % (F.CREW, F.OT_H, F.CREW, F.REG_H), N1, F.OT_SHARE); f.write('A26', 'Overtime cost per good tonne $', H); f.write_formula('B26', '=%d*%d*%g*%g/%g' % (F.CREW, F.OT_H, F.WAGE, F.PREM, F.OT_GOOD), N2, F.OT_PER_T)
    c = wb.add_worksheet('Customer'); pg(c); c.set_column('A:A', 30); c.set_column('B:E', 14); c.write('A1', 'Customer claims and tube lengths', T); c.write_row('A3', ['Claim reason', 'Count', 'Share %', 'Cumulative %'], H); cum = 0
    for k, (n, v) in enumerate(V.CLAIMS):
        cum += v; c.write(3 + k, 0, n, B); c.write(3 + k, 1, v, IN); c.write_formula(3 + k, 2, '=100*B%d/SUM($B$4:$B$8)' % (4 + k), N1, 100 * v / V.NCL); c.write_formula(3 + k, 3, '=100*SUM($B$4:B%d)/SUM($B$4:$B$8)' % (4 + k), N1, 100 * cum / V.NCL)
    c.write('A10', 'Shipments', H); c.write('B10', V.SHIP, IN); c.write('A11', 'Claim rate %', H); c.write_formula('B11', '=100*SUM(B4:B8)/B10', N2, V.CLAIM_PCT); c.write('A12', 'Deliveries / in window', H); c.write('B12', V.DELIV, IN); c.write('C12', V.INWIN, IN); c.write('A13', 'On-time %', H); c.write_formula('B13', '=100*C12/B12', N1, V.ONTIME)
    c.write('A15', 'Lower / upper limit (mm)', H); c.write('B15', V.LSL, IN); c.write('C15', V.USL, IN); c.write_row('A17', ['Tube', 'Length', 'Outside limits'], H)
    for k, x in enumerate(V.LENS): c.write(17 + k, 0, k + 1, B); c.write(17 + k, 1, x, IN); c.write_formula(17 + k, 2, '=IF(OR(B%d<$B$15,B%d>$C$15),1,0)' % (18 + k, 18 + k), B, 1 if (x < V.LSL or x > V.USL) else 0)
    c.write('E17', 'Outside', H); c.write_formula('F17', '=SUM(C18:C57)', B, V.L_OUT)
    d = wb.add_worksheet('SIPOC delay'); pg(d); d.set_column('A:A', 32); d.set_column('B:C', 14); d.write('A1', 'Delay days by cause', T); d.write_row('A3', ['Cause', 'Delay days', 'Share %'], H)
    for k, (n, v) in enumerate(V.DELAYS): d.write(3 + k, 0, n, B); d.write(3 + k, 1, v, IN); d.write_formula(3 + k, 2, '=100*B%d/SUM($B$4:$B$8)' % (4 + k), N1, 100 * v / V.DELAY_DAYS)
    d.write('A10', 'Orders / late', H); d.write('B10', V.ORDERS, IN); d.write('C10', V.N_LATE, IN); d.write('A11', 'Late %', H); d.write_formula('B11', '=100*C10/B10', N1, V.LATE_PCT); d.write('A12', 'Average delay, late orders (days)', H); d.write_formula('B12', '=SUM(B4:B8)/C10', N2, V.AVG_DELAY)
    d.write('A14', 'Pilot day / supplier lead time / buffer', H); d.write('B14', V.PILOT, IN); d.write('C14', V.LEADWD, IN); d.write('D14', V.FLOAT_DAYS, IN); d.write('A15', 'Latest order day, with buffer', H); d.write_formula('B15', '=B14-C14-D14', B, V.LATEST_W_BUFFER)
    p = wb.add_worksheet('Planning'); pg(p); p.set_column('A:A', 24); p.set_column('B:F', 12); p.write('A1', 'Task network: start, finish and slack', T); p.write_row('A3', ['Task', 'Days', 'Start', 'Finish', 'Slack'], H)
    for k, (n, dd, pre) in enumerate(P.T1):
        r = 3 + k; p.write(r, 0, n + (' (after ' + ', '.join(pre) + ')' if pre else ''), B); p.write(r, 1, dd, IN); p.write(r, 2, P.ES1[n], B); p.write(r, 3, P.EF1[n], B); p.write(r, 4, P.SL1[n], B)
    p.write('A10', 'Project length (days)', H); p.write('B10', P.END1, B); p.write('A12', 'The start, finish and slack cells hold the values for the durations shown. To explore, change a duration on the lesson page: the critical-path tool recalculates them.', NOTE)
    k_ = wb.add_worksheet('Check sheet'); pg(k_); k_.set_column('A:D', 16); k_.write('A1', 'Coil-end rejects, one week', T); k_.write_row('A3', ['Day', 'Inspected', 'Rejected', 'Reject %'], H)
    for k, (dy, n, r_) in enumerate(C.WEEK): k_.write(3 + k, 0, dy, B); k_.write(3 + k, 1, n, IN); k_.write(3 + k, 2, r_, IN); k_.write_formula(3 + k, 3, '=100*C%d/B%d' % (4 + k, 4 + k), N1, 100 * r_ / n)
    k_.write('A9', 'Week', H); k_.write_formula('B9', '=SUM(B4:B8)', B, sum(x[1] for x in C.WEEK)); k_.write_formula('C9', '=SUM(C4:C8)', B, sum(x[2] for x in C.WEEK)); k_.write_formula('D9', '=100*C9/B9', N1, 100 * sum(x[2] for x in C.WEEK) / sum(x[1] for x in C.WEEK))
    v = wb.add_worksheet('Variation'); pg(v); v.set_column('A:D', 18); v.write('A1', 'Tube length before and after (mm)', T); v.write_row('A3', ['Tube', 'Before', 'After'], H)
    for k in range(10): v.write(3 + k, 0, k + 1, B); v.write(3 + k, 1, L.YB[k], IN); v.write(3 + k, 2, L.YA[k], IN)
    import statistics as st
    for j, (lab, fn, a, b) in enumerate([('Mean', 'AVERAGE', st.mean(L.YB), st.mean(L.YA)), ('Standard deviation', 'STDEV', st.stdev(L.YB), st.stdev(L.YA))]): v.write(14 + j, 0, lab, H); v.write_formula(14 + j, 1, '=%s(B4:B13)' % fn, N2, a); v.write_formula(14 + j, 2, '=%s(C4:C13)' % fn, N2, b)
    wb.close()
