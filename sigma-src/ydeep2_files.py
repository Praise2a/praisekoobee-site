"""Excel workbook for the Yellow 'Six Sigma metrics and the cost of a good tonne' lesson. Same data as the page; calculated values are stored in the cells."""
import os, xlsxwriter
import ydeep2 as D
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data.'
def write(outdir):
    os.makedirs(outdir, exist_ok=True); wb = xlsxwriter.Workbook(os.path.join(outdir, 'yield-and-cost-workbook.xlsx'))
    wb.set_properties({'title': 'Yield, defect measures and cost of a good tonne (simulated data)', 'author': 'Praise Koobee'})
    H = wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); T = wb.add_format({'bold': True, 'font_size': 16}); B = wb.add_format({'border': 1})
    IN = wb.add_format({'border': 1, 'bg_color': '#FFF4CC'}); INN = wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '#,##0.00'}); N2 = wb.add_format({'border': 1, 'num_format': '#,##0.00'}); N0 = wb.add_format({'border': 1, 'num_format': '#,##0'}); P1 = wb.add_format({'border': 1, 'num_format': '0.0%'})
    W = wb.add_format({'text_wrap': True, 'valign': 'top'}); NOTE = wb.add_format({'italic': True, 'font_color': '#555555', 'text_wrap': True})
    def pg(ws, land=False):
        ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2); ws.set_footer('&L' + CREDIT + '&R&A')
        if land: ws.set_landscape()
    s = wb.add_worksheet('Steps'); pg(s); s.set_column('A:A', 4); s.set_column('B:B', 100); s.write('A1', 'Yield and the cost of a good tonne (simulated data)', T)
    for i, t in enumerate(['Inputs tab: change any yellow cell. Everything else is a formula.', 'Yield tab: material yield, step FPY, RTY, and DPU, DPMO and sigma level.', 'Cost tab: net raw material, conversion cost, cost per good tonne, contribution and gross margin.', 'Options tab: compare keeping the charge and shipping more (needs demand) against charging less.', 'Exercise tab: fill in your answers, then open Solution.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    s.write('B9', 'Definitions: conversion cost is labour plus manufacturing overhead, no raw material. In this example overhead includes energy, consumables and other fixed overhead.', NOTE)
    i_ = wb.add_worksheet('Inputs'); pg(i_); i_.set_column('A:A', 44); i_.set_column('B:B', 16); i_.write('A1', 'Inputs for the week', T)
    inputs = [('Tonnes charged', D.CHARGED), ('Good tonnes shipped', D.GOOD), ('Scrap remelted (t)', D.SCRAP), ('Raw material price, $ per charged tonne', D.RM_PRICE), ('Scrap credit, $ per tonne', D.SCRAP_CREDIT), ('Selling price, $ per good tonne', D.SELL), ('Demand, tonnes a week', D.DEMAND), ('Direct labour, $', D.LABOUR), ('Energy, $', D.ENERGY), ('Consumables, $', D.CONSUM), ('Other fixed overhead, $', D.FIXOH), ('FPY Cast', .96), ('FPY Roll', .92), ('FPY Finish', .95), ('Bars inspected', D.UNITS), ('Defects found', D.DEFECTS), ('Opportunities per bar', D.OPP), ('Tonnes less scrap (option)', D.DS)]
    i_.write_row('A3', ['Input', 'Value'], H)
    for k, (n, v) in enumerate(inputs): i_.write(3 + k, 0, n, B); i_.write(3 + k, 1, v, INN if v > 1.5 else wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0.00'}))
    r = lambda n: 'Inputs!$B$%d' % (4 + n)
    y = wb.add_worksheet('Yield'); pg(y); y.set_column('A:A', 44); y.set_column('B:B', 16); y.write('A1', 'Yield and defect measures', T); y.write_row('A3', ['Measure', 'Value'], H)
    rows = [('Material yield', '=%s/%s' % (r(1), r(0)), D.GOOD / D.CHARGED, P1), ('Rolled throughput yield', '=%s*%s*%s' % (r(11), r(12), r(13)), D.RTY, P1), ('DPU', '=%s/%s' % (r(15), r(14)), D.DPU, N2), ('DPMO', '=%s/(%s*%s)*1000000' % (r(15), r(14), r(16)), D.DPMO, N0), ('Sigma level (with 1.5 shift)', '=NORMSINV(1-B7/1000000)+1.5', D.SIGMA, N2)]
    for k, (n, f, v, fm) in enumerate(rows): y.write(3 + k, 0, n, B); y.write_formula(3 + k, 1, f, fm, v)
    c = wb.add_worksheet('Cost'); pg(c); c.set_column('A:A', 48); c.set_column('B:B', 16); c.write('A1', 'Cost of a good tonne and margins', T); c.write_row('A3', ['Measure', 'Value'], H)
    cr = [('Net raw material, $', '=%s*%s-%s*%s' % (r(0), r(3), r(2), r(4)), D.RM_NET, N0), ('Conversion cost, $ (labour + energy + consumables + other overhead)', '=%s+%s+%s+%s' % (r(7), r(8), r(9), r(10)), D.CONV, N0),
          ('Net raw material per good tonne, $', '=B4/%s' % r(1), D.RM_T, N2), ('Conversion cost per good tonne, $', '=B5/%s' % r(1), D.CONV_T, N2), ('Total cost per good tonne, $', '=B6+B7', D.COST_T, N2),
          ('Contribution margin per good tonne, $', '=%s-B6-(%s+%s)/%s' % (r(5), r(8), r(9), r(1)), D.CM_T, N2), ('Gross margin per good tonne, $', '=%s-B8' % r(5), D.GM_T, N2)]
    for k, (n, f, v, fm) in enumerate(cr): c.write(3 + k, 0, n, B); c.write_formula(3 + k, 1, f, fm, v)
    c.write('A12', 'Per-tonne figures are shown to the cent. The parts are rounded, so they can differ from the total by one cent.', NOTE)
    o = wb.add_worksheet('Options'); pg(o); o.set_column('A:A', 54); o.set_column('B:C', 20); o.write('A1', 'Two ways to use 30 tonnes less scrap', T); o.write_row('A3', ['', 'A. Keep the charge, ship more', 'B. Charge less, ship the same'], H)
    o.write('A4', 'Tonnes extra the market will take', B); o.write_formula('B4', '=MIN(%s,%s-%s)' % (r(17), r(6), r(1)), N2, D.EXTRA_SOLD); o.write('C4', 'not needed', B)
    o.write('A5', 'Weekly gain, $', B); o.write_formula('B5', '=B4*%s-%s*%s' % (r(5), r(17), r(4)), N0, D.A_GAIN); o.write_formula('C5', '=%s*%s-%s*%s+(%s+%s)/%s*%s' % (r(17), r(3), r(17), r(4), r(8), r(9), r(0), r(17)), N0, D.B_GAIN)
    o.write('A6', 'Tonnes left unsold, going to stock', B); o.write_formula('B6', '=%s-B4' % r(17), N2, D.A_STOCK); o.write('C6', '0', B)
    o.write('A8', 'Option A loses part of the scrap credit and gains only what customers will buy. Option B holds whatever the order book does.', NOTE)
    e = wb.add_worksheet('Exercise'); pg(e); e.set_column('A:A', 60); e.set_column('B:B', 20); e.write('A1', 'Exercise: your answers', T)
    qs = ['Material yield (%)', 'RTY (%)', 'DPMO', 'Net raw material per good tonne ($)', 'Conversion cost per good tonne ($)', 'Total cost per good tonne ($)', 'Contribution margin per good tonne ($)', 'Gross margin per good tonne ($)', 'Weekly gain, option B ($)']
    for k, q in enumerate(qs): e.write(2 + k, 0, q, B); e.write(2 + k, 1, '', IN)
    so = wb.add_worksheet('Solution'); pg(so); so.set_column('A:A', 60); so.set_column('B:B', 20); so.write('A1', 'Solution (open after you have tried)', T)
    ans = [round(D.MYIELD, 1), round(100 * D.RTY, 1), round(D.DPMO), round(D.RM_T, 2), round(D.CONV_T, 2), round(D.COST_T, 2), round(D.CM_T, 2), round(D.GM_T, 2), round(D.B_GAIN)]
    for k, (q, a) in enumerate(zip(qs, ans)): so.write(2 + k, 0, q, B); so.write(2 + k, 1, a, B)
    wb.close()
if __name__ == '__main__': write('/tmp/dl2'); print(os.listdir('/tmp/dl2'))
