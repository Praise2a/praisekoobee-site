"""Excel workbook for the Yellow 'Six Sigma metrics and the cost of a good tonne' lesson, built with xlkit: native charts tied to cells, an Exercise with its own data
(a tube mill, not the bar mill of the lesson), an Exercise chart that fills in as the learner answers, and a Solution with solved charts. Calculated values are stored in the cells."""
import os, math
from scipy.stats import norm
import ydeep2 as D
from xlkit import Kit, GOLD, INKC, GREY, RED

def model(charged, losses, rm_price, credit, sell, demand, labour, energy, consum, fixoh, steps, units, defects, opp, ds):
    m = dict(charged=charged, losses=losses); lt = sum(t for _, t, _ in losses); good = charged - lt; scrap = sum(t for _, t, r in losses if r)
    m.update(good=good, scrap=scrap, rm_net=charged * rm_price - scrap * credit, conv=labour + energy + consum + fixoh)
    m.update(rm_t=m['rm_net'] / good, conv_t=m['conv'] / good); m['cost_t'] = m['rm_t'] + m['conv_t']; varconv = energy + consum
    m['cm_t'] = sell - (m['rm_t'] + varconv / good); m['gm_t'] = sell - m['cost_t']; m['myield'] = 100 * good / charged
    r = 1.0
    for y in steps: r *= y
    m.update(rty=r, dpu=defects / units, dpmo=defects / (units * opp) * 1e6); m['sigma'] = norm.ppf(1 - m['dpmo'] / 1e6) + 1.5
    m['extra'] = min(ds, demand - good); m['a_gain'] = m['extra'] * sell - ds * credit; m['b_gain'] = ds * rm_price - ds * credit + varconv / charged * ds
    m['stock'] = ds - m['extra']; m['lab_t'] = labour / good; m['en_t'] = energy / good; m['con_t'] = consum / good; m['fix_t'] = fixoh / good; return m

W_ = model(D.CHARGED, D.LOSS, D.RM_PRICE, D.SCRAP_CREDIT, D.SELL, D.DEMAND, D.LABOUR, D.ENERGY, D.CONSUM, D.FIXOH, [y for _, y in D.STEPS], D.UNITS, D.DEFECTS, D.OPP, D.DS)
assert abs(W_['cost_t'] - D.COST_T) < 1e-9 and abs(W_['b_gain'] - D.B_GAIN) < 1e-9 and abs(W_['a_gain'] - D.A_GAIN) < 1e-9
XLOSS = [('Melt and oxidation loss', 60.0, False), ('Roll crop and scale', 42.0, True), ('Cast rejects', 30.0, True), ('Finish rejects', 18.0, True)]
XIN = dict(charged=1200.0, losses=XLOSS, rm_price=580.0, credit=340.0, sell=1020.0, demand=1075.0, labour=70000.0, energy=46000.0, consum=21000.0, fixoh=52000.0, steps=[0.97, 0.93, 0.96], units=120, defects=21, opp=4, ds=40.0)
X_ = model(**XIN); assert X_['good'] == 1050 and X_['scrap'] == 90 and X_['extra'] == 25

def inputs_list(M, I):
    return [('Tonnes charged', I['charged']), ('Good tonnes shipped', M['good']), ('Scrap remelted (t)', M['scrap']), ('Raw material price, $ per charged tonne', I['rm_price']), ('Scrap credit, $ per tonne', I['credit']),
            ('Selling price, $ per good tonne', I['sell']), ('Demand, tonnes a week', I['demand']), ('Direct labour, $', I['labour']), ('Energy, $', I['energy']), ('Consumables, $', I['consum']), ('Other fixed overhead, $', I['fixoh']),
            ('FPY Cast', I['steps'][0]), ('FPY Roll', I['steps'][1]), ('FPY Finish', I['steps'][2]), ('Units inspected', I['units']), ('Defects found', I['defects']), ('Opportunities per unit', I['opp']), ('Tonnes less scrap (option)', I['ds'])]
W_IN = dict(charged=D.CHARGED, rm_price=D.RM_PRICE, credit=D.SCRAP_CREDIT, sell=D.SELL, demand=D.DEMAND, labour=D.LABOUR, energy=D.ENERGY, consum=D.CONSUM, fixoh=D.FIXOH, steps=[y for _, y in D.STEPS], units=D.UNITS, defects=D.DEFECTS, opp=D.OPP, ds=D.DS)

def write(outdir):
    k = Kit(outdir, 'yield-and-cost-workbook.xlsx', 'Yield, defect measures and cost of a good tonne (simulated data)'); H, B, IN, N2, W, T, NOTE = k.H, k.B, k.IN, k.N2, k.W, k.T, k.NOTE
    N0 = k.wb.add_format({'border': 1, 'num_format': '#,##0'}); P1 = k.P; INN = k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '#,##0.00'}); PC = k.wb.add_format({'border': 1, 'num_format': '0%'})
    k.steps(['Inputs tab: change any yellow cell. Everything else is a formula.', 'Yield tab: material yield, step FPY, RTY, and DPU, DPMO and sigma level, with a Pareto of where the tonnes went and a chart of the step yields.',
             'Cost tab: net raw material, conversion cost, cost per good tonne, contribution and gross margin, with the cost of a good tonne drawn against the selling price.', 'Options tab: compare keeping the charge and shipping more (needs demand) against charging less.',
             'Exercise tab: a tube mill with its own numbers. Fill in the yellow cells; the Exercise chart tab draws the Pareto and the cost stack from your answers.', 'Solution and Solution chart tabs: the answers, how to get them, and the finished charts.'])
    s = k.ws('Steps'); s.write('A10', 'Definitions: conversion cost is labour plus manufacturing overhead, no raw material. In this example overhead includes energy, consumables and other fixed overhead.', NOTE)
    # ---- Inputs
    i_ = k.sheet('Inputs', 'Inputs for the week (bar mill)', {'A:A': 44, 'B:B': 16}, landscape=False); i_.write_row('A3', ['Input', 'Value'], H)
    for n, (nm, v) in enumerate(inputs_list(W_, W_IN)): i_.write(3 + n, 0, nm, B); i_.write(3 + n, 1, v, INN if v > 1.5 else k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0.00'}))
    r = lambda n: 'Inputs!$B$%d' % (4 + n)
    # ---- Yield
    y = k.sheet('Yield', 'Yield and defect measures', {'A:A': 44, 'B:B': 16, 'D:D': 28, 'E:G': 13}); y.write_row('A3', ['Measure', 'Value'], H)
    rows = [('Material yield', '=%s/%s' % (r(1), r(0)), W_['good'] / W_['charged'], P1), ('Rolled throughput yield', '=%s*%s*%s' % (r(11), r(12), r(13)), W_['rty'], P1), ('DPU', '=%s/%s' % (r(15), r(14)), W_['dpu'], N2),
            ('DPMO', '=%s/(%s*%s)*1000000' % (r(15), r(14), r(16)), W_['dpmo'], N0), ('Sigma level (with 1.5 shift)', '=NORM.S.INV(1-B7/1000000)+1.5', W_['sigma'], N2)]
    for n, (nm, f, v, fm) in enumerate(rows): y.write(3 + n, 0, nm, B); y.write_formula(3 + n, 1, f, fm, v)
    y.write_row('D3', ['Where the charged tonnes went', 'Tonnes', 'Share of loss'], H); lt = sum(t for _, t, _ in D.LOSS)
    for n, (nm, t, rec) in enumerate(D.LOSS):
        y.write(3 + n, 3, nm, B); y.write(3 + n, 4, t, IN); y.write_formula(3 + n, 5, '=SUM($E$4:E%d)/SUM($E$4:$E$7)' % (4 + n), PC, sum(x[1] for x in D.LOSS[:n + 1]) / lt)
    y.write('D9', 'Step', H); y.write('E9', 'Step yield', H)
    for n, (nm, v) in enumerate(D.STEPS): y.write(9 + n, 3, nm, B); y.write_formula(9 + n, 4, '=%s' % r(11 + n), PC, v)
    y.write(12, 3, 'Rolled throughput', B); y.write_formula(12, 4, '=B5', PC, W_['rty'])
    k.pareto(y, 'A15', 'Where the 132 tonnes of loss went', 'Yield', '$D$4:$D$7', '$E$4:$E$7', '$F$4:$F$7', yt='Tonnes', size=(560, 300))
    k.col_chart(y, 'D15', 'Step yields and rolled throughput yield', 'Yield', '$D$10:$D$13', '$E$10:$E$13', name='Yield', yt='Yield', size=(480, 300), yfmt='0%', ymin=0.6, ymax=1.0)
    # ---- Cost
    c = k.sheet('Cost', 'Cost of a good tonne and margins', {'A:A': 56, 'B:B': 16, 'D:D': 34, 'E:E': 14}); c.write_row('A3', ['Measure', 'Value'], H)
    cr = [('Net raw material, $', '=%s*%s-%s*%s' % (r(0), r(3), r(2), r(4)), W_['rm_net'], N0), ('Conversion cost, $ (labour + energy + consumables + other overhead)', '=%s+%s+%s+%s' % (r(7), r(8), r(9), r(10)), W_['conv'], N0),
          ('Net raw material per good tonne, $', '=B4/%s' % r(1), W_['rm_t'], N2), ('Conversion cost per good tonne, $', '=B5/%s' % r(1), W_['conv_t'], N2), ('Total cost per good tonne, $', '=B6+B7', W_['cost_t'], N2),
          ('Contribution margin per good tonne, $', '=%s-B6-(%s+%s)/%s' % (r(5), r(8), r(9), r(1)), W_['cm_t'], N2), ('Gross margin per good tonne, $', '=%s-B8' % r(5), W_['gm_t'], N2)]
    for n, (nm, f, v, fm) in enumerate(cr): c.write(3 + n, 0, nm, B); c.write_formula(3 + n, 1, f, fm, v)
    c.write('A12', 'Per-tonne figures are shown to the cent. The parts are rounded, so they can differ from the total by one cent.', NOTE)
    c.write_row('D3', ['Selling price of a good tonne, built up', '$ per tonne'], H)
    st = [('Net raw material', '=B6', W_['rm_t']), ('Labour', '=%s/%s' % (r(7), r(1)), W_['lab_t']), ('Energy', '=%s/%s' % (r(8), r(1)), W_['en_t']), ('Consumables', '=%s/%s' % (r(9), r(1)), W_['con_t']), ('Other fixed overhead', '=%s/%s' % (r(10), r(1)), W_['fix_t']), ('Gross margin', '=B10', W_['gm_t'])]
    for n, (nm, f, v) in enumerate(st): c.write(3 + n, 3, nm, B); c.write_formula(3 + n, 4, f, N2, v)
    c.write(9, 3, 'Selling price', H); c.write_formula(9, 4, '=SUM(E4:E9)', N2, D.SELL); k._calc().write('AY1', 'Per good tonne')
    k.multi_chart(c, 'A15', 'Where the selling price of a good tonne goes ($ per tonne)', 'Calc', '$AY$1', [(nm, "'Cost'!$E$%d" % (4 + n), col) for n, ((nm, _, _), col) in enumerate(zip(st, [GOLD, '#7A8B99', '#B07A4F', '#9AA37A', '#6E6A66', '#4E7D4E']))], subtype='stacked', yt='$ per good tonne', size=(620, 340))
    # ---- Options
    o = k.sheet('Options', 'Two ways to use 30 tonnes less scrap', {'A:A': 54, 'B:C': 22}); o.write_row('A3', ['', 'A. Keep the charge, ship more', 'B. Charge less, ship the same'], H)
    o.write('A4', 'Tonnes extra the market will take', B); o.write_formula('B4', '=MIN(%s,%s-%s)' % (r(17), r(6), r(1)), N2, W_['extra']); o.write('C4', 'not needed', B)
    o.write('A5', 'Weekly gain, $', B); o.write_formula('B5', '=B4*%s-%s*%s' % (r(5), r(17), r(4)), N0, W_['a_gain']); o.write_formula('C5', '=%s*%s-%s*%s+(%s+%s)/%s*%s' % (r(17), r(3), r(17), r(4), r(8), r(9), r(0), r(17)), N0, W_['b_gain'])
    o.write('A6', 'Tonnes left unsold, going to stock', B); o.write_formula('B6', '=%s-B4' % r(17), N2, W_['stock']); o.write('C6', '0', B)
    o.write('A8', 'Option A loses part of the scrap credit and gains only what customers will buy. Option B holds whatever the order book does.', NOTE)
    k.col_chart(o, 'A10', 'Weekly gain by option ($)', 'Options', '$B$3:$C$3', '$B$5:$C$5', name='Weekly gain', yt='$ a week', size=(520, 300), yfmt='$#,##0')
    # ---- Exercise: a tube mill with its own numbers
    ex = k.sheet('Exercise', 'Exercise: tube mill (new data). Write your answers in the yellow cells; white cells are given', {'A:A': 40, 'B:B': 14, 'C:C': 14, 'D:D': 3, 'E:E': 70, 'F:F': 16}); ex.set_margins(0.4, 0.4, 0.5, 0.5)
    ex.write_row('A3', ['Input', 'Value'], H)
    for n, (nm, v) in enumerate(inputs_list(X_, XIN)): ex.write(3 + n, 0, nm, B); ex.write(3 + n, 1, v, k.wb.add_format({'border': 1, 'num_format': '#,##0.00' if v > 1.5 else '0.00'}))
    ex.write_row('A23', ['Where the charged tonnes went', 'Tonnes', 'Cumulative share of loss'], H)
    for n, (nm, t, rec) in enumerate(XLOSS): ex.write(23 + n, 0, nm, B); ex.write(23 + n, 1, t, B); ex.write(23 + n, 2, '', k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0%'}))
    ex.write('A28', 'Type the cumulative share as a percentage (for example 40%). The Exercise chart tab draws the Pareto line from it.', NOTE)
    fill = bool(os.environ.get('XL_FILL_TEST')); xl = sum(t for _, t, _ in XLOSS)
    qs = [('Material yield (%)', round(X_['myield'], 1), 'Good tonnes / tonnes charged x 100 = 1,050 / 1,200.'), ('RTY (%)', round(100 * X_['rty'], 1), 'Multiply the three step yields: 0.97 x 0.93 x 0.96.'),
          ('DPU', round(X_['dpu'], 3), 'Defects / units = 21 / 120.'), ('DPMO', round(X_['dpmo']), 'Defects / (units x opportunities) x 1,000,000 = 21 / (120 x 4) x 1,000,000.'),
          ('Net raw material per good tonne ($)', round(X_['rm_t'], 2), '(Charged x price - scrap x credit) / good tonnes = (1,200 x 580 - 90 x 340) / 1,050.'),
          ('Conversion cost per good tonne ($)', round(X_['conv_t'], 2), '(Labour + energy + consumables + other overhead) / good tonnes = 189,000 / 1,050.'),
          ('Total cost per good tonne ($)', round(X_['cost_t'], 2), 'Net raw material per tonne plus conversion per tonne.'),
          ('Contribution margin per good tonne ($)', round(X_['cm_t'], 2), 'Price - net raw material per tonne - (energy + consumables) / good tonnes.'),
          ('Gross margin per good tonne ($)', round(X_['gm_t'], 2), 'Price - total cost per tonne.'),
          ('Share of the loss that is melt and oxidation (%)', round(100 * 60 / xl, 1), 'Melt loss / total loss x 100 = 60 / 150. It cannot be remelted, so it is the loss to attack first or to accept.'),
          ('Extra tonnes the market will take (option A)', X_['extra'], 'The smaller of the 40 saved tonnes and demand minus good tonnes: min(40, 1,075 - 1,050).'),
          ('Weekly gain, option A ($)', round(X_['a_gain']), 'Extra tonnes sold x price minus the scrap credit lost on 40 tonnes: 25 x 1,020 - 40 x 340.'),
          ('Weekly gain, option B ($)', round(X_['b_gain']), 'Saved tonnes x (raw material price - scrap credit) plus the energy and consumables not used: 40 x (580 - 340) + (67,000 / 1,200) x 40.')]
    ex.write('E3', 'Question', H); ex.write('F3', 'Your answer', H)
    for n, (q, a, h) in enumerate(qs): ex.write(3 + n, 4, q, W); ex.write(3 + n, 5, a if fill else '', IN)
    if fill: [ex.write(23 + n, 2, sum(t for _, t, _ in XLOSS[:n + 1]) / xl, k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': '0%'})) for n in range(4)]
    k.exercise_note = None
    rr = 5 + len(qs); ex.write(rr, 4, 'The mill can sell 25 more tonnes but not 40. Which option would you take to the plant manager, and what would you want to know first? (3 to 4 sentences)', W); ex.merge_range(rr + 1, 4, rr + 6, 5, '', IN); ex.set_row(rr, 32)
    # ---- Exercise chart (reads the learner's cells)
    ec = k.sheet('Exercise chart', 'Exercise chart: draws from your answers on the Exercise tab', {'A:A': 100}); ec.set_margins(0.4, 0.4, 0.5, 0.5)
    ec.write('A2', 'The bars are the given tonnes. The Pareto line and the cost stack fill in as you type your answers.', NOTE)
    k.pareto(ec, 'A4', 'Where the 150 tonnes of loss went (tube mill)', 'Exercise', '$A$24:$A$27', '$B$24:$B$27', '$C$24:$C$27', yt='Tonnes', size=(860, 330))
    k._calc().write('AZ1', 'Per good tonne')
    k.multi_chart(ec, 'A23', 'Cost of a good tonne and gross margin, from your answers ($ per tonne)', 'Calc', '$AZ$1', [('Net raw material', "'Exercise'!$F$8", GOLD), ('Conversion cost', "'Exercise'!$F$9", '#7A8B99'), ('Gross margin', "'Exercise'!$F$12", '#4E7D4E')], subtype='stacked', yt='$ per good tonne', size=(860, 340))
    # ---- Solution
    SOLF = ['=100*Exercise!$B$5/Exercise!$B$4', '=100*Exercise!$B$15*Exercise!$B$16*Exercise!$B$17', '=Exercise!$B$19/Exercise!$B$18', '=Exercise!$B$19/(Exercise!$B$18*Exercise!$B$20)*1000000', '=(Exercise!$B$4*Exercise!$B$7-Exercise!$B$6*Exercise!$B$8)/Exercise!$B$5', '=(Exercise!$B$11+Exercise!$B$12+Exercise!$B$13+Exercise!$B$14)/Exercise!$B$5', '=(Exercise!$B$4*Exercise!$B$7-Exercise!$B$6*Exercise!$B$8)/Exercise!$B$5+(Exercise!$B$11+Exercise!$B$12+Exercise!$B$13+Exercise!$B$14)/Exercise!$B$5', '=Exercise!$B$9-((Exercise!$B$4*Exercise!$B$7-Exercise!$B$6*Exercise!$B$8)/Exercise!$B$5+(Exercise!$B$12+Exercise!$B$13)/Exercise!$B$5)', '=Exercise!$B$9-((Exercise!$B$4*Exercise!$B$7-Exercise!$B$6*Exercise!$B$8)/Exercise!$B$5+(Exercise!$B$11+Exercise!$B$12+Exercise!$B$13+Exercise!$B$14)/Exercise!$B$5)', '=100*Exercise!$B$24/SUM(Exercise!$B$24:$B$27)', '=MIN(Exercise!$B$21,Exercise!$B$10-Exercise!$B$5)', '=MIN(Exercise!$B$21,Exercise!$B$10-Exercise!$B$5)*Exercise!$B$9-Exercise!$B$21*Exercise!$B$8', '=Exercise!$B$21*Exercise!$B$7-Exercise!$B$21*Exercise!$B$8+(Exercise!$B$12+Exercise!$B$13)/Exercise!$B$4*Exercise!$B$21']
    qs = [q_ + (SOLF[i],) if i < len(SOLF) else q_ for i, q_ in enumerate(qs)]
    k.solution(qs, 'Option B is the safer take-to-the-manager choice: it saves %s a week whatever the order book does, while option A gains %s only if the 25 tonnes really sell and leaves 15 tonnes in stock. Ask first whether the 25 tonnes are firm orders, whether the saved scrap can be held week after week, and what energy and consumables really fall with a smaller charge. Do not quote the gain as profit before those answers.' % ('${:,.0f}'.format(X_['b_gain']), '${:,.0f}'.format(X_['a_gain'])))
    sc = k.sheet('Solution chart', 'Solution: tube mill, solved from the Exercise data', {'A:A': 34, 'B:D': 14}); sc.set_margins(0.4, 0.4, 0.5, 0.5)
    sc.write_row('A3', ['Where the tonnes went', 'Tonnes', 'Cumulative share'], H)
    for n, (nm, t, rec) in enumerate(XLOSS): sc.write_formula(3 + n, 0, "='Exercise'!A%d" % (24 + n), B, nm); sc.write_formula(3 + n, 1, "='Exercise'!B%d" % (24 + n), B, t); sc.write_formula(3 + n, 2, '=SUM($B$4:B%d)/SUM($B$4:$B$7)' % (4 + n), PC, sum(x[1] for x in XLOSS[:n + 1]) / xl)
    sc.write_row('A9', ['Per good tonne', '$'], H)
    parts = [('Net raw material', X_['rm_t']), ('Conversion cost', X_['conv_t']), ('Gross margin', X_['gm_t'])]
    for n, (nm, v) in enumerate(parts): sc.write(9 + n, 0, nm, B); sc.write(9 + n, 1, round(v, 2), N2)
    sc.write('A13', 'Per good tonne', B)
    k.pareto(sc, 'E3', 'Where the 150 tonnes of loss went (solution)', 'Solution chart', '$A$4:$A$7', '$B$4:$B$7', '$C$4:$C$7', yt='Tonnes', size=(560, 300))
    k.multi_chart(sc, 'E20', 'Cost of a good tonne and gross margin (solution)', 'Solution chart', '$A$13', [(nm, '$B$%d' % (10 + n), col) for n, ((nm, _), col) in enumerate(zip(parts, [GOLD, '#7A8B99', '#4E7D4E']))], subtype='stacked', yt='$ per good tonne', size=(560, 320))
    k.close()
if __name__ == '__main__': write('/tmp/dl2'); print(os.listdir('/tmp/dl2'))
