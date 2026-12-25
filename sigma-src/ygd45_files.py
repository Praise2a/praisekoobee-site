"""Excel workbooks for the Green Improve and Control lessons. Calculated values are stored in the cells."""
import os, xlsxwriter, numpy as np
import ygd4 as D4, ygd5 as D5
import ygd_ex45
from xlkit import Kit
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data.'
def _fmt(wb):
    f = dict(H=wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}), T=wb.add_format({'bold': True, 'font_size': 16}), B=wb.add_format({'border': 1}), IN=wb.add_format({'border': 1, 'bg_color': '#FFF4CC'}), N2=wb.add_format({'border': 1, 'num_format': '0.00'}), N4=wb.add_format({'border': 1, 'num_format': '0.0000'}), W=wb.add_format({'text_wrap': True, 'valign': 'top'}), G=wb.add_format({'border': 1, 'bg_color': '#F3EFE7'}))
    return f
def _pg(ws): ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2); ws.set_footer('&L' + CREDIT + '&R&A')
def write_improve(outdir):
    kit = Kit(outdir, 'green-improve-workbook.xlsx', 'Green Belt Improve workbook (simulated data)'); wb = kit.wb; f = _fmt(wb); H, T, B, IN, N2, N4, W, G = (f[k] for k in 'H T B IN N2 N4 W G'.split())
    wb.set_properties({'title': 'Green Belt Improve workbook (simulated data)', 'author': 'Praise Koobee'})
    s = wb.add_worksheet('Steps'); _pg(s); s.set_column('B:B', 100); s.write('A1', 'Green Improve workbook (simulated data)', T)
    for i, t in enumerate(['Experiment: 2 x 2 x 2 design, two replicates; effects by formula.', 'Pilot: weekly yield before and after on a pilot and a control line; difference of differences and payback.', 'Changeover: element sort and stage-by-stage time.', 'Kanban and RPN: card count and risk priority numbers.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    e = wb.add_worksheet('Experiment'); _pg(e); e.set_column('A:H', 11); e.write('A1', 'Scrap % by run', T); e.write_row('A3', ['Run', 'Speed', 'Pressure', 'Temp', 'Rep 1', 'Rep 2', 'Mean'], H)
    for i, r in enumerate(D4.RUNS):
        e.write(3 + i, 0, i + 1, B)
        for j in range(3): e.write(3 + i, 1 + j, r[j], G)
        e.write(3 + i, 4, float(D4.Y[i, 0]), IN); e.write(3 + i, 5, float(D4.Y[i, 1]), IN); e.write_formula(3 + i, 6, '=AVERAGE(E%d:F%d)' % (4 + i, 4 + i), N2, float(D4.ym[i]))
    e.set_column('J:J', 28); e.write('J3', 'Effect', H); e.write('K3', 'Value', H); e.write('L3', 'p-value', H)
    expr = {'Line speed (A)': 'B', 'Air-knife pressure (B)': 'C', 'Bath temperature (C)': 'D'}
    for k, (name, v) in enumerate(D4.EFFS.items()):
        parts = {'Line speed (A)': ['B'], 'Air-knife pressure (B)': ['C'], 'Bath temperature (C)': ['D'], 'A x B': ['B', 'C'], 'A x C': ['B', 'D'], 'B x C': ['C', 'D'], 'A x B x C': ['B', 'C', 'D']}[name]
        f_ = '=2*SUMPRODUCT(G4:G11,' + ','.join('%s4:%s11' % (c, c) for c in parts) + ')/8'
        e.write(3 + k, 9, name, H); e.write_formula(3 + k, 10, f_, N2, v); e.write_formula(3 + k, 11, '=T.DIST.2T(ABS(K%d)/$K$12,$K$14)' % (4 + k), N4, D4.PV[name])
    e.write('J11', 'Error mean square (pure error)', H); e.write_formula('K11', '=SUMPRODUCT((E4:E11-F4:F11)^2)/2/K14', N4, D4.MSE)
    e.write('J12', 'Std error of an effect', H); e.write_formula('K12', '=SQRT(4*K11/COUNT(E4:F11))', N2, D4.SE_EFF)
    e.write('J13', 'Margin of error (95%)', H); e.write_formula('K13', '=T.INV.2T(0.05,K14)*K12', N2, float(D4.TC * D4.SE_EFF))
    e.write('J14', 'Error degrees of freedom', H); e.write_formula('K14', '=COUNT(G4:G11)', B, 8)
    p = wb.add_worksheet('Pilot'); _pg(p); p.set_column('A:E', 16); p.write('A1', 'Weekly yield, percent', T); p.write_row('A3', ['Week', 'Pilot before', 'Pilot after', 'Control before', 'Control after'], H)
    for i in range(6): p.write(3 + i, 0, i + 1, B); p.write(3 + i, 1, float(D4.PB[i]), IN); p.write(3 + i, 2, float(D4.PA[i]), IN); p.write(3 + i, 3, float(D4.CBb[i]), IN); p.write(3 + i, 4, float(D4.CAa[i]), IN)
    p.write('A11', 'Averages', H)
    for j, (c, v) in enumerate(zip('BCDE', (D4.PB, D4.PA, D4.CBb, D4.CAa))): p.write_formula(10, 1 + j, '=AVERAGE(%s4:%s9)' % (c, c), N2, float(v.mean()))
    p.write('A13', 'Difference of differences', H); p.write_formula('B13', '=(C11-B11)-(E11-D11)', N2, D4.DID)
    p.write('A15', 'Tonnes a month', H); p.write('B15', D4.TONNES, IN); p.write('A16', 'Margin $/t', H); p.write('B16', D4.MARGIN, IN); p.write('A17', 'Rollout cost $', H); p.write('B17', D4.ROLL_COST, IN)
    p.write('A18', 'Annual saving $', H); p.write_formula('B18', '=B13/100*B15*B16*12', N2, D4.SAVE); p.write('A19', 'Payback, months', H); p.write_formula('B19', '=B17/(B18/12)', N2, D4.PAYB)
    c = wb.add_worksheet('Changeover'); _pg(c); c.set_column('A:A', 40); c.set_column('B:D', 14); c.write('A1', 'Changeover elements', T); c.write_row('A3', ['Element', 'Minutes', 'Today', 'After stage 1'], H)
    for i, (n, m, a, b) in enumerate(D4.EL): c.write(3 + i, 0, n, B); c.write(3 + i, 1, m, IN); c.write(3 + i, 2, a.replace('int', 'Internal').replace('ext', 'External'), B); c.write(3 + i, 3, b.replace('int', 'Internal').replace('ext', 'External'), B)
    c.write('A11', 'Stoppage today', H); c.write_formula('B11', '=SUM(B4:B9)', B, D4.BEFORE); c.write('A12', 'Stoppage after stage 1', H); c.write_formula('B12', '=SUMIF(D4:D9,"Internal",B4:B9)', B, D4.AFTER_EXT)
    c.write('A13', 'After quick clamps and presets', H); c.write_formula('B13', '=B12-4-9', B, D4.SIMP); c.write('A15', 'Changes a week', H); c.write('B15', D4.CPW, IN); c.write('A16', '$ per minute', H); c.write('B16', D4.CMIN, IN); c.write('A17', 'Annual value $', H); c.write_formula('B17', '=(B11-B13)*B15*50*B16', N2, D4.ANNUAL)
    k = wb.add_worksheet('Kanban and RPN'); _pg(k); k.set_column('A:F', 18); k.write('A1', 'Cards and risk', T)
    for r, (lab, v) in enumerate([('Demand per hour', D4.DEM), ('Lead time, hours', D4.LEAD), ('Safety allowance', D4.SAFE), ('Container size', D4.CONT)]): k.write(2 + r, 0, lab, H); k.write(2 + r, 1, v, IN)
    k.write('A7', 'Cards', H); k.write_formula('B7', '=ROUNDUP(B3*B4*(1+B5)/B6,0)', B, D4.N_K); k.write_row('A9', ['Error', 'Severity', 'Occurrence', 'Detection', 'RPN today', 'RPN after'], H)
    for i, (n, s_, o, d) in enumerate(D4.MP): k.write(9 + i, 0, n, B); k.write(9 + i, 1, s_, IN); k.write(9 + i, 2, o, IN); k.write(9 + i, 3, d, IN); k.write_formula(9 + i, 4, '=B%d*C%d*D%d' % (10 + i, 10 + i, 10 + i), B, s_ * o * d); k.write_formula(9 + i, 5, '=B%d*1*2' % (10 + i), B, s_ * 2)
    ygd_ex45.add_improve(kit); kit.close()
def write_control(outdir):
    kit = Kit(outdir, 'green-control-workbook.xlsx', 'Green Belt Control workbook (simulated data)'); wb = kit.wb; f = _fmt(wb); H, T, B, IN, N2, N4, W, G = (f[k] for k in 'H T B IN N2 N4 W G'.split())
    wb.set_properties({'title': 'Green Belt Control workbook (simulated data)', 'author': 'Praise Koobee'})
    s = wb.add_worksheet('Steps'); _pg(s); s.set_column('B:B', 100); s.write('A1', 'Green Control workbook (simulated data)', T)
    for i, t in enumerate(['X-bar and R: 25 subgroups of 5; limits from the first 20.', 'p and c charts: per-point limits.', 'Individuals chart: 22 weeks of yield with moving ranges.', 'OEE: one shift on Line 3, plus a halved-breakdown scenario.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    x = wb.add_worksheet('X-bar and R'); _pg(x); x.set_column('A:H', 11); x.write('A1', 'Carton fill weight, g', T); x.write_row('A3', ['Subgroup', 'x1', 'x2', 'x3', 'x4', 'x5', 'Mean', 'Range'], H)
    for i in range(25):
        x.write(3 + i, 0, i + 1, B)
        for j in range(5): x.write(3 + i, 1 + j, float(D5.XS[i, j]), IN)
        x.write_formula(3 + i, 6, '=AVERAGE(B%d:F%d)' % (4 + i, 4 + i), N2, float(D5.XB[i])); x.write_formula(3 + i, 7, '=MAX(B%d:F%d)-MIN(B%d:F%d)' % (4 + i, 4 + i, 4 + i, 4 + i), N2, float(D5.RG[i]))
    x.set_column('J:J', 28)
    for r, (lab, fx, v) in enumerate([('Grand average (first 20)', '=AVERAGE(G4:G23)', D5.XBB), ('R-bar (first 20)', '=AVERAGE(H4:H23)', D5.RB), ('UCL X-bar', '=K3+0.577*K4', D5.UCLX), ('LCL X-bar', '=K3-0.577*K4', D5.LCLX), ('UCL R', '=2.114*K4', D5.UCLR), ('Within sigma', '=K4/2.326', D5.SIGW)]): x.write(2 + r, 9, lab, H); x.write_formula(2 + r, 10, fx, N2, float(v))
    x.write('J10', 'Subgroups beyond X-bar limits', H); x.write_formula('K10', '=COUNTIF(G4:G28,">"&K5)+COUNTIF(G4:G28,"<"&K6)', B, len(D5.OUTX))
    q = wb.add_worksheet('p and c charts'); _pg(q); q.set_column('A:H', 12); q.write('A1', 'p chart (rejects) and c chart (defects)', T); q.write_row('A3', ['Day', 'Cartons', 'Rejects', 'p', 'UCL', 'LCL'], H)
    for i in range(20):
        q.write(3 + i, 0, i + 1, B); q.write(3 + i, 1, D5.NP[i], IN); q.write(3 + i, 2, D5.PD[i], IN); q.write_formula(3 + i, 3, '=C%d/B%d' % (4 + i, 4 + i), N4, D5.PP[i]); q.write_formula(3 + i, 4, '=$K$3+3*SQRT($K$3*(1-$K$3)/B%d)' % (4 + i), N4, D5.PU[i]); q.write_formula(3 + i, 5, '=MAX(0,$K$3-3*SQRT($K$3*(1-$K$3)/B%d))' % (4 + i), N4, D5.PL[i])
    q.write('J3', 'p-bar', H); q.write_formula('K3', '=SUM(C4:C23)/SUM(B4:B23)', N4, D5.PBAR); q.set_column('J:J', 18)
    q.write_row('J6', ['Coil', 'Defects'], H)
    for i, v in enumerate(D5.CC): q.write(6 + i, 9, i + 1, G); q.write(6 + i, 10, v, IN)
    q.write('M6', 'c-bar', H); q.write_formula('N6', '=AVERAGE(K7:K26)', N2, D5.CBAR); q.write('M7', 'UCL', H); q.write_formula('N7', '=N6+3*SQRT(N6)', N2, float(D5.CU)); q.write('M8', 'LCL', H); q.write_formula('N8', '=MAX(0,N6-3*SQRT(N6))', N2, float(D5.CL)); q.set_column('M:M', 8)
    i_ = wb.add_worksheet('Individuals'); _pg(i_); i_.set_column('A:D', 12); i_.write('A1', 'Weekly yield after the improvement', T); i_.write_row('A3', ['Week', 'Yield %', 'Moving range'], H)
    for w, v in enumerate(D5.WK):
        i_.write(3 + w, 0, w + 1, B); i_.write(3 + w, 1, float(v), IN)
        if w: i_.write_formula(3 + w, 2, '=ABS(B%d-B%d)' % (4 + w, 3 + w), N2, abs(float(D5.WK[w] - D5.WK[w - 1])))
    i_.set_column('F:F', 30)
    for r, (lab, fx, v) in enumerate([('Mean of first 12 weeks', '=AVERAGE(B4:B15)', D5.XBAR), ('Average moving range (first 12)', '=AVERAGE(C5:C15)', D5.MRB), ('UCL', '=G3+2.66*G4', D5.UCLI), ('LCL', '=G3-2.66*G4', D5.LCLI)]): i_.write(2 + r, 5, lab, H); i_.write_formula(2 + r, 6, fx, N2, float(v))
    o = wb.add_worksheet('OEE'); _pg(o); o.set_column('A:A', 36); o.set_column('B:B', 14); o.write('A1', 'OEE for one shift on Line 3', T)
    for r, (lab, v) in enumerate([('Planned minutes', D5.PLAN), ('Breakdown minutes', D5.BRK), ('Changeover minutes', D5.CHG), ('Ideal rate, t/min', round(D5.IDEAL, 6)), ('Total tonnes made', D5.TOTAL), ('Good tonnes', D5.GOODT), ('Calendar minutes', D5.CAL)]): o.write(2 + r, 0, lab, H); o.write(2 + r, 1, v, IN)
    for r, (lab, fx, v) in enumerate([('Availability', '=(B3-B4-B5)/B3', D5.AV), ('Performance', '=B7/((B3-B4-B5)*B6)', D5.PF), ('Quality', '=B8/B7', D5.QL), ('OEE', '=B11*B12*B13', D5.OEEV), ('TEEP', '=B14*B3/B9', D5.TEEP)]): o.write(10 + r, 0, lab, H); o.write_formula(10 + r, 1, fx, N4, float(v))
    o.write('A17', 'Scenario: breakdowns halved, OEE', H); o.write_formula('B17', '=((B3-B4/2-B5)/B3)*B12*B13', N4, D5.OEE2)
    ygd_ex45.add_control(kit); kit.close()

def write_overview(outdir):
    import ygd6 as D6
    kit = Kit(outdir, 'green-overview-workbook.xlsx', 'Green Belt Overview workbook (simulated data)'); wb = kit.wb; f = _fmt(wb); H, T, B, IN, N2, N4, W, G = (f[k] for k in 'H T B IN N2 N4 W G'.split())
    wb.set_properties({'title': 'Green Belt Overview workbook (simulated data)', 'author': 'Praise Koobee'})
    s = wb.add_worksheet('Steps'); _pg(s); s.set_column('B:B', 100); s.write('A1', 'Green Overview workbook (simulated data)', T)
    for i, t in enumerate(['Sigma: DPMO to sigma level, with and without the 1.5 shift; cost of quality split.', 'Flow: order flow, value-added ratio, takt and Little\u2019s law.', 'Design: house-of-quality scores and tolerance stack.', 'Decisions: six-person rank totals and the weighted matrix.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    a = wb.add_worksheet('Sigma and cost'); _pg(a); a.set_column('A:E', 24); a.write('A1', 'DPMO and sigma level', T); a.write_row('A3', ['Process', 'Opportunities per unit', 'DPMO', 'Sigma (1.5 shift)', 'Sigma (no shift)'], H)
    for i, (n, o, d) in enumerate(D6.PROC): a.write(3 + i, 0, n, B); a.write(3 + i, 1, o, IN); a.write(3 + i, 2, d, IN); a.write_formula(3 + i, 3, '=NORM.S.INV(1-C%d/1000000)+1.5' % (4 + i), N2, D6.SL[n]); a.write_formula(3 + i, 4, '=NORM.S.INV(1-C%d/1000000)' % (4 + i), N2, D6.SL0[n])
    a.write_row('A10', ['Cost of quality', 'Dollars'], H)
    for i, (n, v) in enumerate(D6.COPQ_ITEMS): a.write(10 + i, 0, n, B); a.write(10 + i, 1, v, IN)
    a.write('A15', 'Total', H); a.write_formula('B15', '=SUM(B11:B14)', B, D6.CT); a.write('A16', 'Failure share, %', H); a.write_formula('B16', '=100*(B13+B14)/B15', N2, D6.COPQ_PCT)
    b = wb.add_worksheet('Flow'); _pg(b); b.set_column('A:C', 28); b.write('A1', 'Order flow, minutes', T); b.write_row('A3', ['Step', 'Work', 'Wait before'], H)
    for i, (n, w, t) in enumerate(D6.STEPS): b.write(3 + i, 0, n, B); b.write(3 + i, 1, w, IN); b.write(3 + i, 2, t, IN)
    b.write('A10', 'Totals', H); b.write_formula('B10', '=SUM(B4:B9)', B, D6.WORK); b.write_formula('C10', '=SUM(C4:C9)', B, D6.WAIT); b.write('A11', 'Lead time', H); b.write_formula('B11', '=B10+C10', B, D6.LEAD); b.write('A12', 'Value-added ratio, %', H); b.write_formula('B12', '=100*B10/B11', N2, D6.VA)
    b.write('A14', 'Available seconds', H); b.write('B14', D6.AVAIL, IN); b.write('A15', 'Orders per day', H); b.write('B15', D6.DEMAND, IN); b.write('A16', 'Takt, seconds', H); b.write_formula('B16', '=B14/B15', N2, D6.TAKT)
    c = wb.add_worksheet('Design'); _pg(c); c.set_column('A:E', 26); c.write('A1', 'House of quality', T); c.write_row('A3', ['Need', 'Importance'] + D6.TECH, H)
    for i in range(4):
        c.write(3 + i, 0, D6.NEEDS[i][0], B); c.write(3 + i, 1, D6.NEEDS[i][1], IN)
        for j in range(3): c.write(3 + i, 2 + j, D6.REL[i][j], IN)
    c.write('A8', 'Technical priority', H)
    for j, col in enumerate('CDE'): c.write_formula(7, 2 + j, '=SUMPRODUCT($B$4:$B$7,%s4:%s7)' % (col, col), B, D6.SC[j])
    c.write_row('A11', ['Tolerance, mm'], H)
    for i, t in enumerate(D6.TOLS): c.write(11 + i, 0, t, IN)
    c.write('A15', 'Worst case', H); c.write_formula('B15', '=SUM(A12:A14)', N4, D6.WC); c.write('A16', 'RSS', H); c.write_formula('B16', '=SQRT(SUMSQ(A12:A14))', N4, D6.RSS)
    d = wb.add_worksheet('Decisions'); _pg(d); d.set_column('A:F', 26); d.write('A1', 'Rank totals and weighted matrix', T); d.write_row('A3', ['Person'] + D6.IDEAS, H)
    for i in range(6):
        d.write(3 + i, 0, 'Person %d' % (i + 1), B)
        for j in range(5): d.write(3 + i, 1 + j, int(D6.RK[i][j]), IN)
    d.write('A10', 'Total', H)
    for j, col in enumerate('BCDEF'): d.write_formula(9, 1 + j, '=SUM(%s4:%s9)' % (col, col), B, int(D6.TOTAL[j]))
    d.write_row('A13', ['Option'] + [c_ for c_, w in D6.CRIT] + ['Weighted'], H); d.write('A14', 'Weight', H)
    for j, (c_, w) in enumerate(D6.CRIT): d.write(13, 1 + j, w, IN)
    for i, o in enumerate(D6.OPT):
        d.write(14 + i, 0, o, B)
        for j in range(4): d.write(14 + i, 1 + j, int(D6.SCO[i][j]), IN)
        d.write_formula(14 + i, 5, '=SUMPRODUCT($B$14:$E$14,B%d:E%d)' % (15 + i, 15 + i), N2, D6.WS[i])
    ygd_ex45.add_overview(kit); kit.close()
