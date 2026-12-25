"""Excel workbook for the Yellow Define and flow lessons: waste and flow, voice of the customer, SIPOC, planning (CPM), collecting data, variation and the customer.
Built with xlkit: native charts tied to cells, an Exercise with its own data (a coating line), an Exercise chart that fills in as the learner answers, and a Solution with solved charts.
Calculated values are stored in the cells."""
import os, statistics as st
import ydeep3 as F, ydeep4 as V, ydeep5 as P, ydeep6 as C, lab_data as L
from xlkit import Kit, GOLD, INKC, GREY, RED
LINK = '/six-sigma-sensei/yellow-belt/downloads/define-and-flow/define-and-flow-workbook.xlsx'
def callout(what): return '<div class="ss-callout"><h3>Download for this lesson</h3><p><a href="%s" download>Excel workbook</a>: %s</p></div>' % (LINK, what)

# ---- exercise data (a coating line, new numbers)
XPPT = 150.0; XSTOPS = [('Die change', 240, 10), ('Coil splice', 150, 9), ('Sensor fault', 180, 24), ('Waiting for crane', 90, 8), ('Other', 90, 12)]
XIDEAL, XMADE, XSCR = 60.0, 7500.0, 300.0
XSTOP_H = sum(m for _, m, _ in XSTOPS) / 60; XOT = XPPT - XSTOP_H; XNET = XMADE / XIDEAL; XFPT = (XMADE - XSCR) / XIDEAL
XAV, XPE, XQU, XOEE, XTEEP = 100 * XOT / XPPT, 100 * XNET / XOT, 100 * XFPT / XNET, 100 * XFPT / XPPT, 100 * XFPT / 168
XCLAIMS = [('Late delivery', 70), ('Wrong certificate', 42), ('Length out of tolerance', 36), ('Surface damage', 24), ('Other', 8)]; XNC = sum(v for _, v in XCLAIMS); XSHIP = 9000
XPILOT, XLEAD, XBUF = 25, 17, 2
XT = [('A', 2, []), ('B', 5, ['A']), ('C', 3, ['A']), ('D', 4, ['B', 'C']), ('E', 2, ['D'])]
XWEEK = [('Mon', 40, 3), ('Tue', 44, 5), ('Wed', 38, 2), ('Thu', 42, 6), ('Fri', 46, 8)]
XYB = [999.4, 1001.6, 1000.8, 998.6, 1002.2, 1000.1, 999.9, 1001.3, 998.8, 1000.9]; XYA = [1000.2, 1000.5, 999.7, 1000.1, 1000.6, 999.8, 1000.3, 999.9, 1000.4, 1000.0]
def cpm(tasks):
    es = {}; ef = {}
    for n, d, pre in tasks: es[n] = max([ef[x] for x in pre], default=0); ef[n] = es[n] + d
    end = max(ef.values()); lf = {}; succ = {n: [m for m, _, pr in tasks if n in pr] for n, _, _ in tasks}
    for n, d, pre in reversed(tasks): lf[n] = min([lf[x] - dict((a, b) for a, b, _ in tasks)[x] for x in succ[n]], default=end)
    return es, ef, {n: lf[n] - ef[n] for n in es}, end
XES, XEF, XSL, XEND = cpm(XT); assert XEND == 13 and XSL['C'] == 2 and XSL['B'] == 0
assert round(XAV, 1) == 91.7 and round(XPE, 1) == 90.9 and round(XQU, 1) == 96.0 and abs(XOEE - 80.0) < 1e-9

def write(outdir):
    k = Kit(outdir, 'define-and-flow-workbook.xlsx', 'Yellow Belt define and flow workbook (simulated data)'); H, B, IN, N1, N2, W, T, NOTE = k.H, k.B, k.IN, k.N1, k.N2, k.W, k.T, k.NOTE
    PCT = k.wb.add_format({'border': 1, 'num_format': '0.0%'}); INP = k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0.0%'}); IN1 = k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0.0'})
    IN2 = k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0.00'}); fill = bool(os.environ.get('XL_FILL_TEST'))
    k.steps(['Waste and flow: stops, products, availability, performance, quality, OEE and TEEP, speed loss, overtime, with a Pareto of the stops and a chart of the OEE factors. Formulas follow the Lean Sensei course on OEE, OOE and TEEP.',
             'Customer: claims Pareto, on-time share, and a histogram of tube lengths with the ones outside the limits in red.', 'SIPOC delay: delay days by cause as a Pareto, and the latest order day.',
             'Planning: a task network with start, finish and slack as formulas, drawn as a Gantt chart. Change a duration and the schedule moves.', 'Check sheet: the week of coil-end rejects, with a chart of the daily reject rate.',
             'Variation: the before and after tube lengths, with the mean, the standard deviation and a chart.', 'Exercise tab: a coating line with its own data. Fill in the yellow cells; the Exercise chart tab draws five charts from your answers.', 'Solution and Solution chart tabs: the answers, how to get them, and the finished charts.'])
    # ---- Waste and flow
    f = k.sheet('Waste and flow', 'One week on the tube mill', {'A:A': 38, 'B:G': 14, 'I:I': 26, 'J:K': 12}); f.write('A3', 'Planned production hours', H); f.write('B3', F.PPT, IN)
    f.write_row('A5', ['Stop reason', 'Minutes', 'Events'], H)
    for n, (nm, m, e) in enumerate(F.STOPS): f.write(5 + n, 0, nm, B); f.write(5 + n, 1, m, IN); f.write(5 + n, 2, e, IN)
    f.write('A11', 'Stop hours', H); f.write_formula('B11', '=SUM(B6:B10)/60', N2, F.STOP_H); f.write('A12', 'Operating hours', H); f.write_formula('B12', '=B3-B11', N2, F.OT)
    f.write_row('A14', ['Product', 'Ideal t/h', 'Hours run', 'Tonnes made', 'Tonnes scrapped', 'Net hours', 'Good-tonne hours'], H)
    for n, (nm, ideal, hr, made, scr) in enumerate(F.PROD):
        r = 14 + n; f.write(r, 0, nm, B); f.write(r, 1, ideal, IN); f.write(r, 2, hr, IN); f.write(r, 3, made, IN); f.write(r, 4, scr, IN)
        f.write_formula(r, 5, '=D%d/B%d' % (r + 1, r + 1), N2, made / ideal); f.write_formula(r, 6, '=(D%d-E%d)/B%d' % (r + 1, r + 1, r + 1), N2, (made - scr) / ideal)
    f.write('A19', 'Availability %', H); f.write_formula('B19', '=100*B12/B3', N1, F.AV); f.write('A20', 'Performance %', H); f.write_formula('B20', '=100*SUM(F15:F17)/B12', N1, F.PE); f.write('A21', 'Quality %', H); f.write_formula('B21', '=100*SUM(G15:G17)/SUM(F15:F17)', N1, F.QU)
    f.write('A22', 'OEE %', H); f.write_formula('B22', '=100*SUM(G15:G17)/B3', N1, F.OEE); f.write('A23', 'TEEP % (168 h week)', H); f.write_formula('B23', '=100*SUM(G15:G17)/168', N1, F.TEEP)
    f.write('A25', 'Overtime share %', H); f.write_formula('B25', '=100*%d*%d/(%d*%d)' % (F.CREW, F.OT_H, F.CREW, F.REG_H), N1, F.OT_SHARE); f.write('A26', 'Overtime cost per good tonne $', H); f.write_formula('B26', '=%d*%d*%g*%g/%g' % (F.CREW, F.OT_H, F.WAGE, F.PREM, F.OT_GOOD), N2, F.OT_PER_T)
    f.write_row('I3', ['Stop reason', 'Hours', 'Cumulative'], H); tot = sum(m for _, m, _ in F.STOPS); cs = 0
    for n, (nm, m, e) in enumerate(F.STOPS): cs += m; f.write_formula(3 + n, 8, '=A%d' % (6 + n), B, nm); f.write_formula(3 + n, 9, '=B%d/60' % (6 + n), N1, m / 60); f.write_formula(3 + n, 10, '=SUM($B$6:B%d)/SUM($B$6:$B$10)' % (6 + n), PCT, cs / tot)
    f.write_row('I9', ['OEE factor', '%'], H)
    for n, (nm, ref, v) in enumerate([('Availability', 'B19', F.AV), ('Performance', 'B20', F.PE), ('Quality', 'B21', F.QU), ('OEE', 'B22', F.OEE), ('TEEP', 'B23', F.TEEP)]): f.write(9 + n, 8, nm, B); f.write_formula(9 + n, 9, '=%s' % ref, N1, v)
    k.pareto(f, 'D28', 'Where the 14.4 stop hours went', 'Waste and flow', '$I$4:$I$8', '$J$4:$J$8', '$K$4:$K$8', yt='Hours', size=(560, 300))
    k.col_chart(f, 'I28', 'Availability, performance, quality, OEE and TEEP (%)', 'Waste and flow', '$I$10:$I$14', '$J$10:$J$14', name='%', yt='%', size=(520, 300), yfmt='0', ymin=0, ymax=100)
    # ---- Customer
    c = k.sheet('Customer', 'Customer claims and tube lengths', {'A:A': 30, 'B:D': 14, 'F:F': 14, 'H:H': 20, 'I:J': 12}); c.write_row('A3', ['Claim reason', 'Count', 'Share %', 'Cumulative'], H); cum = 0
    for n, (nm, v) in enumerate(V.CLAIMS):
        cum += v; c.write(3 + n, 0, nm, B); c.write(3 + n, 1, v, IN); c.write_formula(3 + n, 2, '=100*B%d/SUM($B$4:$B$8)' % (4 + n), N1, 100 * v / V.NCL); c.write_formula(3 + n, 3, '=SUM($B$4:B%d)/SUM($B$4:$B$8)' % (4 + n), PCT, cum / V.NCL)
    c.write('A10', 'Shipments', H); c.write('B10', V.SHIP, IN); c.write('A11', 'Claim rate %', H); c.write_formula('B11', '=100*SUM(B4:B8)/B10', N2, V.CLAIM_PCT); c.write('A12', 'Deliveries / in window', H); c.write('B12', V.DELIV, IN); c.write('C12', V.INWIN, IN); c.write('A13', 'On-time %', H); c.write_formula('B13', '=100*C12/B12', N1, V.ONTIME)
    c.write('A15', 'Lower / upper limit (mm)', H); c.write('B15', V.LSL, IN); c.write('C15', V.USL, IN); c.write_row('A17', ['Tube', 'Length', 'Outside limits'], H)
    for n, x in enumerate(V.LENS): c.write(17 + n, 0, n + 1, B); c.write(17 + n, 1, x, IN); c.write_formula(17 + n, 2, '=IF(OR(B%d<$B$15,B%d>$C$15),1,0)' % (18 + n, 18 + n), B, 1 if (x < V.LSL or x > V.USL) else 0)
    c.write('E17', 'Outside', H); c.write_formula('F17', '=SUM(C18:C57)', B, V.L_OUT)
    c.write_row('H3', ['Length band (mm)', 'Inside limits', 'Outside limits'], H)
    for n, lo in enumerate(range(996, 1005)):
        inside = V.LSL <= lo and lo + 1 <= V.USL; cnt = sum(1 for x in V.LENS if lo <= x < lo + 1)
        c.write(3 + n, 7, '%d to under %d' % (lo, lo + 1), B); fcount = 'COUNTIFS($B$18:$B$57,">=%d",$B$18:$B$57,"<%d")' % (lo, lo + 1); ok = 'AND(%d>=$B$15,%d<=$C$15)' % (lo, lo + 1)
        c.write_formula(3 + n, 8, '=IF(%s,%s,0)' % (ok, fcount), B, cnt if inside else 0); c.write_formula(3 + n, 9, '=IF(%s,0,%s)' % (ok, fcount), B, 0 if inside else cnt)
    k.pareto(c, 'H32', 'Customer claims by reason', 'Customer', '$A$4:$A$8', '$B$4:$B$8', '$D$4:$D$8', yt='Claims', size=(560, 300))
    k.multi_chart(c, 'H15', 'Tube lengths against the 998 to 1,002 mm limits', 'Customer', '$H$4:$H$12', [('Inside limits', '$I$4:$I$12', GOLD), ('Outside limits', '$J$4:$J$12', RED)], subtype='stacked', yt='Tubes', size=(560, 300))
    # ---- SIPOC delay
    d = k.sheet('SIPOC delay', 'Delay days by cause', {'A:A': 32, 'B:C': 14, 'D:D': 14}); d.write_row('A3', ['Cause', 'Delay days', 'Share %', 'Cumulative'], H); cd = 0
    for n, (nm, v) in enumerate(V.DELAYS): cd += v; d.write(3 + n, 0, nm, B); d.write(3 + n, 1, v, IN); d.write_formula(3 + n, 2, '=100*B%d/SUM($B$4:$B$8)' % (4 + n), N1, 100 * v / V.DELAY_DAYS); d.write_formula(3 + n, 3, '=SUM($B$4:B%d)/SUM($B$4:$B$8)' % (4 + n), PCT, cd / V.DELAY_DAYS)
    d.write('A10', 'Orders / late', H); d.write('B10', V.ORDERS, IN); d.write('C10', V.N_LATE, IN); d.write('A11', 'Late %', H); d.write_formula('B11', '=100*C10/B10', N1, V.LATE_PCT); d.write('A12', 'Average delay, late orders (days)', H); d.write_formula('B12', '=SUM(B4:B8)/C10', N2, V.AVG_DELAY)
    d.write('A14', 'Pilot day / supplier lead time / buffer', H); d.write('B14', V.PILOT, IN); d.write('C14', V.LEADWD, IN); d.write('D14', V.FLOAT_DAYS, IN); d.write('A15', 'Latest order day, with buffer', H); d.write_formula('B15', '=B14-C14-D14', B, V.LATEST_W_BUFFER)
    k.pareto(d, 'A18', 'Where the delay days came from', 'SIPOC delay', '$A$4:$A$8', '$B$4:$B$8', '$D$4:$D$8', yt='Delay days', size=(560, 300))
    # ---- Planning with CPM formulas and a Gantt chart
    pl = k.sheet('Planning', 'Task network: start, finish and slack (formulas: change a duration)', {'A:A': 22, 'B:B': 10, 'C:C': 14, 'D:G': 11}); pl.write_row('A3', ['Task', 'Days', 'After', 'Start', 'Finish', 'Latest finish', 'Slack'], H)
    names = [n for n, _, _ in P.T1]; dur = {n: d for n, d, _ in P.T1}; row = {n: 4 + i for i, n in enumerate(names)}; LF = {}
    for n, d, pre in reversed(P.T1):
        succ = [m for m, _, pr in P.T1 if n in pr]; LF[n] = min([LF[x] - dur[x] for x in succ], default=P.END1)
    for n, d, pre in P.T1:
        r = row[n]; pl.write(r - 1, 0, n, B); pl.write(r - 1, 1, d, IN); pl.write(r - 1, 2, ', '.join(pre) or '(start)', B)
        pl.write_formula(r - 1, 3, '=%s' % ('MAX(%s)' % ','.join('E%d' % row[x] for x in pre) if len(pre) > 1 else ('E%d' % row[pre[0]] if pre else '0')), B, P.ES1[n]); pl.write_formula(r - 1, 4, '=D%d+B%d' % (r, r), B, P.EF1[n])
        succ = [m for m, _, pr in P.T1 if n in pr]; lfm = ('MIN(%s)' % ','.join('F%d-B%d' % (row[x], row[x]) for x in succ) if len(succ) > 1 else ('F%d-B%d' % (row[succ[0]], row[succ[0]]) if succ else '$B$10'))
        pl.write_formula(r - 1, 5, '=%s' % lfm, B, LF[n]); pl.write_formula(r - 1, 6, '=F%d-E%d' % (r, r), B, P.SL1[n])
    pl.write('A10', 'Project length (days)', H); pl.write_formula('B10', '=MAX(E4:E8)', B, P.END1); pl.merge_range('A12:G12', 'Slack of 0 marks the critical path. Change a duration in the yellow cells: start, finish, slack and the Gantt chart all move.', NOTE); pl.set_row(11, 32)
    k.gantt(pl, 'A14', 'Gantt chart: each bar starts at its start day', 'Planning', '$A$4:$A$8', '$D$4:$D$8', '$B$4:$B$8', size=(600, 280))
    # ---- Check sheet
    ck = k.sheet('Check sheet', 'Coil-end rejects, one week', {'A:D': 16}); ck.write_row('A3', ['Day', 'Inspected', 'Rejected', 'Reject %'], H)
    for n, (dy, nn, r_) in enumerate(C.WEEK): ck.write(3 + n, 0, dy, B); ck.write(3 + n, 1, nn, IN); ck.write(3 + n, 2, r_, IN); ck.write_formula(3 + n, 3, '=100*C%d/B%d' % (4 + n, 4 + n), N1, 100 * r_ / nn)
    wi = sum(x[1] for x in C.WEEK); wr = sum(x[2] for x in C.WEEK); ck.write('A9', 'Week', H); ck.write_formula('B9', '=SUM(B4:B8)', B, wi); ck.write_formula('C9', '=SUM(C4:C8)', B, wr); ck.write_formula('D9', '=100*C9/B9', N1, 100 * wr / wi)
    k.col_chart(ck, 'A12', 'Reject rate by day, %', 'Check sheet', '$A$4:$A$8', '$D$4:$D$8', name='Reject %', yt='%', size=(520, 290), yfmt='0', ymin=0)
    # ---- Variation
    v = k.sheet('Variation', 'Tube length before and after (mm)', {'A:D': 18}); v.write_row('A3', ['Tube', 'Before', 'After'], H)
    for n in range(10): v.write(3 + n, 0, n + 1, B); v.write(3 + n, 1, L.YB[n], IN); v.write(3 + n, 2, L.YA[n], IN)
    for j, (lab, fn, a, b) in enumerate([('Mean', 'AVERAGE', st.mean(L.YB), st.mean(L.YA)), ('Standard deviation', 'STDEV', st.stdev(L.YB), st.stdev(L.YA))]): v.write(14 + j, 0, lab, H); v.write_formula(14 + j, 1, '=%s(B4:B13)' % fn, N2, a); v.write_formula(14 + j, 2, '=%s(C4:C13)' % fn, N2, b)
    k.line_chart(v, 'F3', 'Tube length before and after: same average, different spread', 'Variation', '$A$4:$A$13', [('Before', '$B$4:$B$13', INKC, False, True), ('After', '$C$4:$C$13', GOLD, False, True)], xt='Tube', yt='mm', size=(560, 300), ymin=997, ymax=1003)
    k.col_chart(v, 'F20', 'Standard deviation before and after (mm)', 'Variation', '$B$3:$C$3', '$B$16:$C$16', name='SD', yt='mm', size=(420, 260), yfmt='0.00', ymin=0)
    # ---- Exercise: a coating line with its own data
    ex = k.sheet('Exercise', 'Exercise: coating line (new data). Write your answers in the yellow cells; white cells are given', {'A:A': 26, 'B:C': 11, 'D:D': 3, 'E:E': 22, 'F:J': 11, 'K:K': 3, 'L:L': 50, 'M:M': 14}); ex.set_margins(0.4, 0.4, 0.5, 0.5)
    Y = lambda cell, val, fm=None: ex.write(cell, val if fill else '', fm or IN2)
    ex.write('A3', 'Planned production hours', H); ex.write('B3', XPPT, B); ex.write_row('A5', ['Stop reason', 'Minutes', 'Events'], H)
    for n, (nm, m, e) in enumerate(XSTOPS): ex.write(5 + n, 0, nm, B); ex.write(5 + n, 1, m, B); ex.write(5 + n, 2, e, B)
    for n, (lab, val) in enumerate([('Ideal rate, t/h', XIDEAL), ('Tonnes made', XMADE), ('Tonnes scrapped', XSCR)]): ex.write(11 + n, 0, lab, H); ex.write(11 + n, 1, val, B)
    ex.write_row('A16', ['Claim reason', 'Count', 'Cumulative'], H); cx = 0
    for n, (nm, v_) in enumerate(XCLAIMS): cx += v_; ex.write(16 + n, 0, nm, B); ex.write(16 + n, 1, v_, B); Y('C%d' % (17 + n), cx / XNC, INP)
    ex.write('A22', 'Shipments', H); ex.write('B22', XSHIP, B); ex.write('A24', 'Pilot day / lead time / buffer', H); ex.write('B24', XPILOT, B); ex.write('C24', XLEAD, B); ex.write('D24', '', B); ex.write('A25', 'Buffer (days)', H); ex.write('B25', XBUF, B)
    ex.write_row('E3', ['Task', 'Days', 'After', 'Start', 'Finish', 'Slack'], H)
    for n, (nm, d_, pre) in enumerate(XT): ex.write(3 + n, 4, nm, B); ex.write(3 + n, 5, d_, B); ex.write(3 + n, 6, ', '.join(pre) or '(start)', B); Y('H%d' % (4 + n), XES[nm], IN1); Y('I%d' % (4 + n), XEF[nm], IN1); Y('J%d' % (4 + n), XSL[nm], IN1)
    ex.write_row('E10', ['Day', 'Inspected', 'Rejected', 'Reject %'], H)
    for n, (dy, nn, r_) in enumerate(XWEEK): ex.write(10 + n, 4, dy, B); ex.write(10 + n, 5, nn, B); ex.write(10 + n, 6, r_, B); Y('H%d' % (11 + n), round(100 * r_ / nn, 1), IN1)
    ex.write_row('E17', ['Tube', 'Before', 'After'], H)
    for n in range(10): ex.write(17 + n, 4, n + 1, B); ex.write(17 + n, 5, XYB[n], B); ex.write(17 + n, 6, XYA[n], B)
    ex.write_row('E29', ['', 'Before', 'After'], H); ex.write('E30', 'Mean', B); ex.write('E31', 'Standard deviation', B)
    Y('F30', round(st.mean(XYB), 2)); Y('G30', round(st.mean(XYA), 2)); Y('F31', round(st.stdev(XYB), 2)); Y('G31', round(st.stdev(XYA), 2))
    qs = [('Stop hours', round(XSTOP_H, 2), 'Total stop minutes / 60 = 750 / 60.'), ('Operating hours', round(XOT, 2), 'Planned hours - stop hours = 150 - 12.5.'),
          ('Availability (%)', round(XAV, 1), 'Operating hours / planned hours x 100.'), ('Performance (%)', round(XPE, 1), 'Net hours (tonnes made / ideal rate = 125) / operating hours x 100.'),
          ('Quality (%)', round(XQU, 1), 'Good-tonne hours (7,200 / 60 = 120) / net hours x 100.'), ('OEE (%)', round(XOEE, 1), 'Good-tonne hours / planned hours x 100, or availability x performance x quality.'),
          ('TEEP (%)', round(XTEEP, 1), 'Good-tonne hours / 168 x 100: the same good output against every hour of the week.'),
          ('Claim rate (%)', round(100 * XNC / XSHIP, 2), 'Claims / shipments x 100 = 180 / 9,000.'), ('Share of claims from the top reason (%)', round(100 * 70 / XNC, 1), 'Late delivery 70 / 180 x 100.'),
          ('Latest order day, with buffer', XPILOT - XLEAD - XBUF, 'Pilot day - supplier lead time - buffer = 25 - 17 - 2.'), ('Project length (days)', XEND, 'The latest finish of the last task: A (2) + B (5) + D (4) + E (2).'),
          ('Slack of task C (days)', XSL['C'], 'Latest finish minus earliest finish; C can slip two days before it delays the project.'), ('Reject rate for the week (%)', round(100 * sum(x[2] for x in XWEEK) / sum(x[1] for x in XWEEK), 1), 'Total rejected / total inspected x 100 = 24 / 210.')]
    ex.write('L3', 'Question', H); ex.write('M3', 'Your answer', H)
    for n, (q_, a, h_) in enumerate(qs): ex.write(3 + n, 11, q_, W); Y('M%d' % (4 + n), a)
    ex.write(18, 11, 'Which one improvement would you chase first on the coating line, and what would you not do yet? Use the OEE factors and the Pareto in your answer (3 to 4 sentences).', W); ex.merge_range('L20:M25', '', IN); ex.set_row(18, 30)
    # ---- Solution
    items = list(qs) + [('Cumulative claims %%: %s' % nm, round(100 * sum(x[1] for x in XCLAIMS[:n + 1]) / XNC, 1), 'Running total of the counts / 180.') for n, (nm, _) in enumerate(XCLAIMS)]
    items += [('Task %s: start / finish / slack' % nm, '%d / %d / %d' % (XES[nm], XEF[nm], XSL[nm]), 'Start = latest finish of the tasks before it; finish = start + days; slack = latest finish - finish.') for nm, _, _ in XT]
    items += [('Reject %% on %s' % dy, round(100 * r_ / nn, 1), 'Rejected / inspected x 100 = %d / %d.' % (r_, nn)) for dy, nn, r_ in XWEEK]
    items += [('Mean length before / after (mm)', '%.2f / %.2f' % (st.mean(XYB), st.mean(XYA)), 'AVERAGE of each column: nearly the same.'), ('Standard deviation before / after (mm)', '%.2f / %.2f' % (st.stdev(XYB), st.stdev(XYA)), 'STDEV of each column: the spread fell by about three quarters.')]
    ns, nc_, nw, nt = len(XSTOPS), len(XCLAIMS), len(XWEEK), len(XT)
    stoph = 'SUM(Exercise!$B$6:$B$%d)/60' % (5 + ns); opt = '(Exercise!$B$3-%s)' % stoph; net = '(Exercise!$B$13/Exercise!$B$12)'; goodh = '((Exercise!$B$13-Exercise!$B$14)/Exercise!$B$12)'
    clm = 'SUM(Exercise!$B$17:$B$%d)' % (16 + nc_)
    dcell = {nm: 'Exercise!$F$%d' % (4 + i) for i, (nm, _, _) in enumerate(XT)}; pres = {nm: pre for nm, _, pre in XT}; succ = {nm: [n2 for n2, _, p2 in XT if nm in p2] for nm, _, _ in XT}
    def _ef(nm): return '(%s+%s)' % (_es(nm), dcell[nm])
    def _es(nm): return ('MAX(%s)' % ','.join(_ef(p) for p in pres[nm])) if len(pres[nm]) > 1 else (_ef(pres[nm][0]) if pres[nm] else '0')
    END_ = 'MAX(%s)' % ','.join(_ef(nm) for nm, _, _ in XT if not succ[nm])
    def _lf(nm): return ('MIN(%s)' % ','.join('(%s-%s)' % (_lf(s), dcell[s]) for s in succ[nm])) if len(succ[nm]) > 1 else ('(%s-%s)' % (_lf(succ[nm][0]), dcell[succ[nm][0]]) if succ[nm] else END_)
    SF = [stoph, opt, '100*%s/Exercise!$B$3' % opt, '100*%s/%s' % (net, opt), '100*%s/%s' % (goodh, net), '100*%s/Exercise!$B$3' % goodh, '100*%s/168' % goodh, '100*%s/Exercise!$B$22' % clm,
          '100*MAX(Exercise!$B$17:$B$%d)/%s' % (16 + nc_, clm), 'Exercise!$B$24-Exercise!$C$24-Exercise!$B$25', END_, '%s-%s' % (_lf('C'), _ef('C')), '100*SUM(Exercise!$G$11:$G$%d)/SUM(Exercise!$F$11:$F$%d)' % (10 + nw, 10 + nw)]
    SF += ['100*SUM(Exercise!$B$17:$B$%d)/%s' % (17 + n, clm) for n in range(nc_)]
    SF += ['%s&" / "&%s&" / "&(%s-%s)' % (_es(nm), _ef(nm), _lf(nm), _ef(nm)) for nm, _, _ in XT]
    SF += ['100*Exercise!$G$%d/Exercise!$F$%d' % (11 + n, 11 + n) for n in range(nw)]
    SF += ['TEXT(AVERAGE(Exercise!$F$18:$F$27),"0.00")&" / "&TEXT(AVERAGE(Exercise!$G$18:$G$27),"0.00")', 'TEXT(STDEV(Exercise!$F$18:$F$27),"0.00")&" / "&TEXT(STDEV(Exercise!$G$18:$G$27),"0.00")']
    assert len(SF) == len(items), (len(SF), len(items))
    items = [it_ + ('=' + f_,) for it_, f_ in zip(items, SF)]
    k.solution(items, 'Start with availability, not quality: the coating line runs at 80%% OEE with availability 91.7%% and performance 90.9%% both below the 96%% quality, and the Pareto shows die changes and sensor faults take 420 of the 750 stop minutes. Do not chase the late-delivery claims with overtime yet: first check whether stops cause them. The before and after lengths have the same average, so the improvement is in the spread, not the centre.')
    # ---- Exercise chart
    ec = k.sheet('Exercise chart', 'Exercise chart: draws from your answers on the Exercise tab', {'A:Z': 9}); ec.set_margins(0.4, 0.4, 0.5, 0.5)
    ec.write('A2', 'The charts fill in as you type your answers on the Exercise tab.', NOTE)
    k.col_chart(ec, 'A4', 'Availability, performance, quality, OEE and TEEP (your answers, %)', 'Exercise', '$L$6:$L$10', '$M$6:$M$10', name='%', yt='%', size=(520, 290), yfmt='0', ymin=0, ymax=100)
    k.pareto(ec, 'J4', 'Customer claims by reason (cumulative line from your answers)', 'Exercise', '$A$17:$A$21', '$B$17:$B$21', '$C$17:$C$21', yt='Claims', size=(520, 290))
    k.gantt(ec, 'A19', 'Gantt chart (start days from your answers)', 'Exercise', '$E$4:$E$8', '$H$4:$H$8', '$F$4:$F$8', size=(520, 290))
    k.col_chart(ec, 'J19', 'Reject rate by day (your answers, %)', 'Exercise', '$E$11:$E$15', '$H$11:$H$15', name='Reject %', yt='%', size=(520, 290), yfmt='0', ymin=0)
    k.col_chart(ec, 'A34', 'Standard deviation before and after (your answers, mm)', 'Exercise', '$F$29:$G$29', '$F$31:$G$31', name='SD', yt='mm', size=(520, 290), yfmt='0.00', ymin=0)
    # ---- Solution chart
    sc = k.sheet('Solution chart', 'Solution: coating line, solved', {'A:A': 24, 'B:D': 12, 'F:F': 22, 'G:G': 12}); sc.set_margins(0.4, 0.4, 0.5, 0.5)
    sc.write_row('A3', ['Measure', '%'], H)
    for n, (nm, v_) in enumerate([('Availability', XAV), ('Performance', XPE), ('Quality', XQU), ('OEE', XOEE), ('TEEP', XTEEP)]): sc.write(3 + n, 0, nm, B); sc.write(3 + n, 1, round(v_, 1), N1)
    sc.write_row('A10', ['Claim reason', 'Count', 'Cumulative'], H); cy = 0
    for n, (nm, v_) in enumerate(XCLAIMS): cy += v_; sc.write(10 + n, 0, nm, B); sc.write(10 + n, 1, v_, B); sc.write(10 + n, 2, cy / XNC, PCT)
    sc.write_row('F3', ['Task', 'Start', 'Days'], H)
    for n, (nm, d_, pre) in enumerate(XT): sc.write(3 + n, 5, nm, B); sc.write(3 + n, 6, XES[nm], B); sc.write(3 + n, 7, d_, B)
    sc.write_row('F10', ['Day', 'Reject %'], H)
    for n, (dy, nn, r_) in enumerate(XWEEK): sc.write(10 + n, 5, dy, B); sc.write(10 + n, 6, round(100 * r_ / nn, 1), N1)
    sc.write_row('F17', ['', 'Before', 'After'], H); sc.write('F18', 'Standard deviation', B); sc.write('G18', round(st.stdev(XYB), 2), N2); sc.write('H18', round(st.stdev(XYA), 2), N2)
    k.col_chart(sc, 'A18', 'Availability, performance, quality, OEE and TEEP (solution, %)', 'Solution chart', '$A$4:$A$8', '$B$4:$B$8', name='%', yt='%', size=(520, 280), yfmt='0', ymin=0, ymax=100)
    k.pareto(sc, 'J3', 'Customer claims by reason (solution)', 'Solution chart', '$A$11:$A$15', '$B$11:$B$15', '$C$11:$C$15', yt='Claims', size=(520, 280))
    k.gantt(sc, 'J18', 'Gantt chart (solution)', 'Solution chart', '$F$4:$F$8', '$G$4:$G$8', '$H$4:$H$8', size=(520, 280))
    k.col_chart(sc, 'A34', 'Reject rate by day (solution, %)', 'Solution chart', '$F$11:$F$15', '$G$11:$G$15', name='Reject %', yt='%', size=(520, 280), yfmt='0', ymin=0)
    k.col_chart(sc, 'J34', 'Standard deviation before and after (solution, mm)', 'Solution chart', '$G$17:$H$17', '$G$18:$H$18', name='SD', yt='mm', size=(520, 280), yfmt='0.00', ymin=0)
    k.close()
if __name__ == '__main__': write('/tmp/dl9')
