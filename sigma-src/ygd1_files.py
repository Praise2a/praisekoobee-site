"""Excel workbook for the Green Define lessons (cost of poor quality, project screen, Kano, baseline, task network, capability, RACI and meeting cost). Calculated values stored in cells."""
import os, xlsxwriter, statistics as st
import ygd1 as D
import ygd_ex1
from xlkit import Kit
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data.'
def write(outdir):
    kit = Kit(outdir, 'green-define-workbook.xlsx', 'Green Belt Define workbook (simulated data)'); wb = kit.wb
    wb.set_properties({'title': 'Green Belt Define workbook (simulated data)', 'author': 'Praise Koobee'})
    H = wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); T = wb.add_format({'bold': True, 'font_size': 16}); B = wb.add_format({'border': 1})
    IN = wb.add_format({'border': 1, 'bg_color': '#FFF4CC'}); N1 = wb.add_format({'border': 1, 'num_format': '0.0'}); N2 = wb.add_format({'border': 1, 'num_format': '0.00'}); M = wb.add_format({'border': 1, 'num_format': '#,##0'}); W = wb.add_format({'text_wrap': True, 'valign': 'top'})
    def pg(ws): ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2); ws.set_footer('&L' + CREDIT + '&R&A')
    s = wb.add_worksheet('Steps'); pg(s); s.set_column('A:A', 4); s.set_column('B:B', 100); s.write('A1', 'Green Define workbook (simulated data)', T)
    for i, t in enumerate(['Cost of poor quality and the project screen (savings and payback by formula).', 'Kano: answer counts and the class chosen by formula.', 'Baseline: 24 orders, mean, median, standard deviation.', 'Network: tasks with start, finish and slack for the labelling pilot.', 'Capability: 50 carton weights, Cp and Cpk by formula.', 'Meetings: the cost of a weekly team meeting.', 'Exercise tab: a packing line with its own data. Fill in the yellow cells; the Exercise chart tab draws four charts from your answers.', 'Solution, Solution filled and Solution chart tabs: the answers, how to get them, and the finished charts.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    c = wb.add_worksheet('Cost and screen'); pg(c); c.set_column('A:A', 30); c.set_column('B:F', 18); c.write('A1', 'Cost of poor quality, last year', T); c.write_row('A3', ['Category', 'Cost $'], H)
    for k, (a, b, v) in enumerate(D.COPQ): c.write(3 + k, 0, a, B); c.write(3 + k, 1, v, IN)
    c.write('A8', 'Total', H); c.write_formula('B8', '=SUM(B4:B7)', M, D.COPQ_T); c.write('A9', 'Failure share %', H); c.write_formula('B9', '=100*(B4+B5)/B8', N1, D.FAIL_SHARE)
    c.write_row('A12', ['Project', 'Annual cost $', 'Reduction', 'Saving $', 'Cost to implement $', 'Payback (months)'], H)
    for k, (n, cost, f, impl) in enumerate(D.CAND_SAV):
        r = 12 + k; c.write(r, 0, n, B); c.write(r, 1, cost, IN); c.write(r, 2, f, IN); c.write_formula(r, 3, '=B%d*C%d' % (r + 1, r + 1), M, cost * f); c.write(r, 4, impl, IN)
        if cost * f: c.write_formula(r, 5, '=E%d/(D%d/12)' % (r + 1, r + 1), N1, impl / (cost * f / 12))
        else: c.write(r, 5, 'n/a', B)
    k_ = wb.add_worksheet('Kano'); pg(k_); k_.set_column('A:A', 36); k_.set_column('B:H', 14); k_.write('A1', 'Kano answer counts, 50 customers', T); k_.write_row('A3', ['Feature', 'Must-be', 'One-dim.', 'Attractive', 'Indifferent', 'Reverse', 'Class'], H)
    names = ['must-be', 'one-dimensional', 'attractive', 'indifferent', 'reverse']
    for k, it in enumerate(D.KANO_ITEMS):
        r = 3 + k; k_.write(r, 0, it[0], B)
        for j in range(5): k_.write(r, 1 + j, it[2 + j], IN)
        k_.write_formula(r, 6, '=INDEX({"must-be","one-dimensional","attractive","indifferent","reverse"},MATCH(MAX(B%d:F%d),B%d:F%d,0))' % (r + 1, r + 1, r + 1, r + 1), B, D.kano_class(it[2:]))
    b = wb.add_worksheet('Baseline'); pg(b); b.set_column('A:D', 18); b.write('A1', 'Days from order to release, 24 orders', T); b.write_row('A3', ['Order', 'Days'], H)
    for k, v in enumerate(D.REL): b.write(3 + k, 0, k + 1, B); b.write(3 + k, 1, v, IN)
    for j, (lab, fn, v) in enumerate([('Mean', 'AVERAGE', D.REL_MEAN), ('Median', 'MEDIAN', D.REL_MED), ('Standard deviation', 'STDEV', D.REL_SD)]): b.write(3 + j, 3, lab, H); b.write_formula(3 + j, 4, '=%s(B4:B27)' % fn, N2, v)
    b.write('D8', 'Target', H); b.write('E8', D.TARGET, IN); b.write('D9', 'Reduction needed %', H); b.write_formula('E9', '=100*(E4-E8)/E4', N1, D.RED); b.set_column('D:D', 22)
    n = wb.add_worksheet('Network'); pg(n); n.set_column('A:A', 34); n.set_column('B:E', 12); n.write('A1', 'Labelling pilot network', T); n.write_row('A3', ['Task', 'Days', 'Start', 'Finish', 'Slack'], H)
    n.write(2, 5, 'Latest finish', H); n.set_column('F:F', 14); _row = {t[0]: 4 + k for k, t in enumerate(D.T)}; _nt = len(D.T)
    for k, (nm, dd, pre) in enumerate(D.T):
        r = 4 + k; succ = [t[0] for t in D.T if nm in t[2]]
        n.write(3 + k, 0, nm + (' (after ' + ', '.join(pre) + ')' if pre else ''), B); n.write(3 + k, 1, dd, IN)
        n.write_formula(3 + k, 2, ('=MAX(%s)' % ','.join('D%d' % _row[q] for q in pre)) if pre else '=0', B, D.ES[nm]); n.write_formula(3 + k, 3, '=C%d+B%d' % (r, r), B, D.EF[nm])
        n.write_formula(3 + k, 5, ('=MIN(%s)' % ','.join('F%d-B%d' % (_row[q], _row[q]) for q in succ)) if succ else '=$B$12', B, D.EF[nm] + D.SL[nm])
        n.write_formula(3 + k, 4, '=F%d-D%d' % (r, r), B, D.SL[nm])
    n.write('A12', 'Project length (days)', H); n.write_formula('B12', '=MAX(D4:D%d)' % (3 + _nt), B, D.END); n.write('A13', 'Change a duration in the yellow cells: start, finish, latest finish and slack follow. Zero slack marks the critical path.', W)
    k2 = wb.add_worksheet('Capability'); pg(k2); k2.set_column('A:D', 16); k2.write('A1', 'Carton weight, kg', T); k2.write_row('A3', ['Carton', 'kg'], H)
    for k, v in enumerate(D.CW): k2.write(3 + k, 0, k + 1, B); k2.write(3 + k, 1, float(v), IN)
    k2.write('D3', 'LSL', H); k2.write('E3', D.LSL_W, IN); k2.write('D4', 'USL', H); k2.write('E4', D.USL_W, IN); k2.write('D5', 'Mean', H); k2.write_formula('E5', '=AVERAGE(B4:B53)', N2, D.cm); k2.write('D6', 'Std dev', H); k2.write_formula('E6', '=STDEV(B4:B53)', N2, D.cs)
    k2.write('D7', 'Cp', H); k2.write_formula('E7', '=(E4-E3)/(6*E6)', N2, D.CP); k2.write('D8', 'Cpk', H); k2.write_formula('E8', '=MIN(E4-E5,E5-E3)/(3*E6)', N2, D.CPK)
    m = wb.add_worksheet('Meetings'); pg(m); m.set_column('A:B', 30); m.write('A1', 'Cost of a weekly team meeting', T)
    for k, (lab, v) in enumerate([('People', D.MEET), ('Hours per meeting', D.HRS), ('Blended $ per hour', D.RATE), ('Weeks', D.WEEKS)]): m.write(2 + k, 0, lab, H); m.write(2 + k, 1, v, IN)
    m.write('A8', 'Total cost $', H); m.write_formula('B8', '=B3*B4*B5*B6', M, D.MEET_COST)
    ygd_ex1.add(kit); kit.close()
