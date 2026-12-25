"""Master Black Belt deployment workbook: Domain II tabs. Inputs typed; results are live formulas."""
import math
from mbx import *
import ymb3 as A
import ymb4 as D

def write(outdir):
    steps = ['Culture: survey scores by group, the gap between executives and the front line, and the dimension with the largest gap.', 'Systems: work in process before and after a local change (Little\u2019s law) and the annual carrying cost against the saving.',
             'Roles: monthly hours for a Master Black Belt, share of capacity, and the load after growth.', 'Agreement: the coding table of two departments, observed and chance agreement, and kappa.', 'Commitment: needed against held level for each stakeholder, the gap and the critical ones.', 'Communication: message survival by hop and the hours a reporting cadence costs.', 'Feedback: net promoter score with its margin of error, and complaint counts per million shipped.', 'Finance: NPV, IRR and payback of a project and the cost of quality as a share of revenue.', 'Scorecard: attainment against target on four views, the weighted score and the value of better loyalty.']
    x = new(outdir, 'master-deploy-workbook.xlsx', 'Master Black Belt deployment workbook (simulated data)', steps); H, B, IN = x.H, x.B, x.IN
    # Culture
    s = x.sheet('Culture', 'Survey scores by group (1 disagree to 5 agree)', {'A:A': 34, 'B:F': 16})
    rows = [[d, a, m, f, F('=B%d-D%d' % (4 + i, 4 + i), A.GAP[i], 'n2')] for i, (d, a, m, f) in enumerate(zip(A.DIMS, A.LEAD, A.MID, A.FRONT))]
    grid(x, s, 2, 0, ['Statement', 'Executives', 'Middle managers', 'Front line', 'Gap'], rows)
    s.write('A9', 'Average', H)
    for c, v in zip('BCD', (A.ML_, A.MM_, A.MF_)): s.write_formula('%s9' % c, '=AVERAGE(%s4:%s8)' % (c, c), x.N2, v)
    s.write('A10', 'Largest gap', H); s.write_formula('B10', '=MAX(E4:E8)', x.N2, max(A.GAP)); s.write('A11', 'Dimension with the largest gap', H); s.write_formula('B11', '=INDEX(A4:A8,MATCH(B10,E4:E8,0))', B, A.WORST); s.set_column('B:B', 22)
    # Systems
    s = x.sheet('Systems', 'A local win and its cost to the system', {'A:A': 50, 'B:B': 16})
    kv(x, s, 2, 0, [('Throughput (rolls a day)', A.TH), ('Lead time before (days)', A.LT0), ('Lead time after (days)', A.LT1), ('Cost of a roll in process ($)', A.UNIT), ('Carrying cost a year (share of value)', A.CARRY), ('Setups saved a month', 4), ('Cost of one setup ($)', 600),
                    ('Work in process before', F('=B3*B4', A.WIP0, 'n2')), ('Work in process after', F('=B3*B5', A.WIP1, 'n2')), ('Added work in process', F('=B11-B10', A.XW, 'n2')), ('Added carrying cost a year ($)', F('=B12*B6*B7', A.CC, 'm')), ('Setup saving a year ($)', F('=B8*B9*12', A.SETUP, 'm')), ('Net a year ($)', F('=B14-B13', A.NETY, 'm'))])
    grid(x, s, 17, 0, ['Chart data', 'Annual $'], [['Setup saving', F('=B14', A.SETUP, 'm')], ['Added carrying cost', F('=B13', A.CC, 'm')], ['Net', F('=B15', A.NETY, 'm')]])
    # Roles
    s = x.sheet('Roles', 'Monthly load of one Master Black Belt', {'A:A': 46, 'B:B': 16, 'C:C': 16})
    kv(x, s, 2, 0, [('Black Belts coached', 7), ('Hours each a month', 8), ('Green Belts coached', 18), ('Hours each a month', 2), ('Portfolio review hours', 12), ('Training hours', 20), ('Paid hours a month', 160), ('Realistic share for the role', 0.9), ('Growth in the programme', 0.25)])
    grid(x, s, 12, 0, ['Task', 'Hours a month'], [['Coach Black Belts', F('=B3*B4', 56, 'b')], ['Coach Green Belts', F('=B5*B6', 36, 'b')], ['Portfolio review', F('=B7', 12, 'b')], ['Training', F('=B8', 20, 'b')]])
    s.write('A18', 'Total hours', H); s.write_formula('B18', '=SUM(B14:B17)', x.B, A.MBB_L); s.write('A19', 'Share of one person (%)', H); s.write_formula('B19', '=100*B18/B9', x.N2, A.MBB_SH)
    s.write('A20', 'Hours after growth', H); s.write_formula('B20', '=B18*(1+B11)', x.N2, A.GROW); s.write('A21', 'Hours available for the role', H); s.write_formula('B21', '=B9*B10', x.N2, A.MBB_AV); s.write('A22', 'Over capacity after growth?', H); s.write_formula('B22', '=IF(B20>B21,"Yes","No")', B, 'Yes')
    # Agreement
    s = x.sheet('Agreement', 'Two departments code the same 120 stops', {'A:A': 40, 'B:D': 24})
    grid(x, s, 2, 0, ['Maintenance codes (rows) by planning codes (columns)', 'Planning codes: planning change', 'Planning codes: equipment'], [['Maintenance codes: planning change', A.T[('P', 'P')], A.T[('P', 'E')]], ['Maintenance codes: equipment', A.T[('E', 'P')], A.T[('E', 'E')]]])
    kv(x, s, 7, 0, [('Stops coded', F('=SUM(B4:C5)', A.N_, 'b')), ('Observed agreement', F('=(B4+C5)/B8', A.AG, 'n4')), ('Maintenance share planning change', F('=(B4+C4)/B8', A.mp, 'n4')), ('Planning share planning change', F('=(B4+B5)/B8', A.pp, 'n4')), ('Agreement expected by chance', F('=B10*B11+(1-B10)*(1-B11)', A.EXP, 'n4')),
                    ('Cohen\u2019s kappa', F('=(B9-B12)/(1-B12)', A.KAP, 'n2')), ('Stops coded differently', F('=C4+B5', A.DISP, 'b'))])
    # Commitment
    s = x.sheet('Commitment', 'Level needed and level held (1 to 5)', {'A:A': 28, 'B:E': 16})
    rows = [[n, a, b_, F('=B%d-C%d' % (4 + i, 4 + i), a - b_, 'b'), F('=IF(D%d>=2,"Critical","")' % (4 + i), 'Critical' if a - b_ >= 2 else '', 'b')] for i, (n, a, b_) in enumerate(A.SH)]
    grid(x, s, 2, 0, ['Stakeholder', 'Needed', 'Held', 'Gap', 'Critical (gap of 2 or more)'], rows)
    s.write('A10', 'Total gap', H); s.write_formula('D10', '=SUM(D4:D9)', x.B, A.TG); s.write('A11', 'Critical stakeholders', H); s.write_formula('D11', '=COUNTIF(E4:E9,"Critical")', x.B, len(A.CRIT)); s.set_column('E:E', 28)
    # Communication
    s = x.sheet('Communication', 'A message passed up the line', {'A:A': 46, 'B:E': 16})
    kv(x, s, 2, 0, [('Share of the meaning kept at each hop', D.ACC), ('Hops to the executive', D.HOPS), ('Share kept after all hops', F('=B3^B4', D.Q4, 'n4')), ('Share kept after two hops', F('=B3^2', D.Q2, 'n4'))])
    s.write('A9', 'Reporting cadence', H); s.set_row(9, 34)
    grid(x, s, 9, 0, ['Report', 'Times a year', 'Hours each', 'People', 'Writers', 'Hours a year'], [[n, 12 if f == 'Monthly' else 4, hh, pp_, 3 if i == 2 else 1, F('=B%d*C%d*D%d*E%d' % ((11 + i,) * 4), (12 if f == 'Monthly' else 4) * hh * pp_ * (3 if i == 2 else 1), 'n2')] for i, (n, f, hh, pp_) in enumerate(D.CAD)])
    s.write('A16', 'Hours a year in total', H); s.write_formula('F16', '=SUM(F11:F14)', x.N2, float(D.CH_Y)); s.set_column('F:F', 16)
    # Feedback
    s = x.sheet('Feedback', 'Survey and complaints', {'A:A': 40, 'B:B': 16})
    kv(x, s, 2, 0, [('Promoters', D.PR_), ('Passives', D.PA_), ('Detractors', D.DE_), ('Responses', D.NN), ('Net promoter score', F('=100*(B3-B5)', D.NPS, 'n2')), ('Margin of error (points)', F('=100*1.96*SQRT((B3+B5-(B3-B5)^2)/B6)', D.MOE, 'n2')), ('Shipments', D.SHIP)])
    grid(x, s, 11, 0, ['Complaint', 'Count'], [[n, c] for n, c in D.COMP])
    s.write('A18', 'Total complaints', H); s.write_formula('B18', '=SUM(B13:B17)', x.B, D.CT); s.write('A19', 'Complaints per million shipped', H); s.write_formula('B19', '=1000000*B18/B9', x.N2, float(D.CPM)); s.write('A20', 'Share from the top two causes (%)', H); s.write_formula('B20', '=100*(B13+B14)/B18', x.N2, float(D.TOP2))
    # Finance
    s = x.sheet('Finance', 'Project returns and the cost of quality', {'A:A': 38, 'B:F': 16})
    kv(x, s, 2, 0, [('Investment ($)', D.INV), ('Saving a year ($)', D.SAVE), ('Years', D.YRS), ('Discount rate', D.RATE)])
    grid(x, s, 7, 0, ['Year', 'Cash flow ($)'], [[0, F('=-B3', -D.INV, 'm')]] + [[i, F('=$B$4', D.SAVE, 'm')] for i in range(1, D.YRS + 1)])
    s.write('A15', 'NPV ($)', H); s.write_formula('B15', '=B9+NPV(B6,B10:B13)', x.M, float(D.NPV_)); s.write('A16', 'IRR (%)', H); s.write_formula('B16', '=100*IRR(B9:B13)', x.N2, float(100 * D.IRR_)); s.write('A17', 'Payback (years)', H); s.write_formula('B17', '=B3/B4', x.N2, float(D.PAY))
    grid(x, s, 19, 0, ['Cost of quality', '$'], [[n, c] for n, c in D.COQ]); s.write('A25', 'Revenue ($)', H); s.write('B25', D.REV, x.IN); s.write('A26', 'Total cost of quality ($)', H); s.write_formula('B26', '=SUM(B21:B24)', x.M, D.COQT); s.write('A27', 'As a share of revenue (%)', H); s.write_formula('B27', '=100*B26/B25', x.N2, float(D.COQP))
    # Scorecard
    s = x.sheet('Scorecard', 'Balanced scorecard and customer loyalty', {'A:A': 24, 'B:B': 34, 'C:H': 13})
    rows = [[v, m_, w, a, t, F('=100*D%d/E%d' % (4 + i, 4 + i), 100.0 * a / t, 'n2'), F('=C%d*F%d' % (4 + i, 4 + i), w * 100.0 * a / t, 'n2')] for i, (v, m_, _u, w, a, t) in enumerate(D.VIEWS)]
    grid(x, s, 2, 0, ['View', 'Measure', 'Weight', 'Actual', 'Target', 'Attainment (%)', 'Weighted'], rows)
    s.write('A9', 'Scorecard total', H); s.write_formula('G9', '=SUM(G4:G7)', x.N2, float(D.SCOREC))
    kv(x, s, 10, 0, [('Margin per customer a year ($)', D.M), ('Discount rate', D.D), ('Retention before', D.R0), ('Retention after', D.R1), ('Customers', D.N), ('Lifetime value before ($)', F('=B11*B13/(1+B12-B13)', D.CL0, 'm')), ('Lifetime value after ($)', F('=B11*B14/(1+B12-B14)', D.CL1, 'm')), ('Gain per customer ($)', F('=B17-B16', D.DEL, 'm')), ('Gain across customers ($)', F('=B18*B15', D.TOTV, 'm'))])
    import mbx_add9; _ch9 = mbx_add9.deploy(x)
    import mbx_add12; _ch12 = [mbx_add12.struct(x), mbx_add12.qual(x)]
    k = kit_of(x, 'Master deploy')
    k.multi_chart(k.ws('Culture'), 'H3', 'Scores by group', 'Culture', '$A$4:$A$8', [('Executives', '$B$4:$B$8', GOLD), ('Front line', '$D$4:$D$8', GREY)], yt='Score', size=(560, 300), yfmt='0.0', ymin=0)
    k.col_chart(k.ws('Systems'), 'D3', 'Annual effect of the local win ($)', 'Systems', '$A$19:$A$21', '$B$19:$B$21', name='Annual $', yt='$', size=(480, 280), yfmt='#,##0')
    k.col_chart(k.ws('Roles'), 'D3', 'Master Black Belt hours a month by task', 'Roles', '$A$14:$A$17', '$B$14:$B$17', name='Hours', yt='Hours', size=(480, 280), yfmt='0', ymin=0)
    k.col_chart(k.ws('Commitment'), 'G3', 'Commitment gap by stakeholder', 'Commitment', '$A$4:$A$9', '$D$4:$D$9', name='Gap', yt='Levels', size=(520, 280), yfmt='0', ymin=0)
    k.col_chart(k.ws('Feedback'), 'D3', 'Complaints by cause', 'Feedback', '$A$13:$A$17', '$B$13:$B$17', name='Count', yt='Complaints', size=(480, 280), yfmt='0', ymin=0)
    k.col_chart(k.ws('Finance'), 'D3', 'Cost of quality by category ($)', 'Finance', '$A$21:$A$24', '$B$21:$B$24', name='$', yt='$', size=(480, 280), yfmt='#,##0', ymin=0)
    k.col_chart(k.ws('Scorecard'), 'J3', 'Attainment by view (%)', 'Scorecard', '$A$4:$A$7', '$F$4:$F$7', name='%', yt='%', size=(460, 280), yfmt='0', ymin=0)
    k.col_chart(k.ws('Communication'), 'H3', 'Hours a year by report', 'Communication', '$A$11:$A$14', '$F$11:$F$14', name='Hours', yt='Hours', size=(480, 280), yfmt='0', ymin=0)
    _ch9(k)
    for _c in _ch12: _c(k)
    def ex(xs_):
        L = Lay(xs_)
        sh = [('Operators', 4, 2), ('Supervisors', 4, 4), ('Finance', 3, 1), ('Plant manager', 5, 3)]
        a = L.put(0, 'Commitment needed and held', ['Stakeholder', 'Needed', 'Held', 'Gap'], [[n, a_, b_, Ans(a_ - b_, 'Needed minus held.', 'int', f=lambda r: '=B%d-C%d' % (r, r))] for n, a_, b_ in sh], fmts={1: 'int', 2: 'int'})
        T2 = {'pp': 55, 'pe': 10, 'ep': 10, 'ee': 25}; n_ = 100; ag = (55 + 25) / n_; m_ = 65 / n_; p_ = 65 / n_; ex_ = m_ * p_ + (1 - m_) * (1 - p_); kp = (ag - ex_) / (1 - ex_)
        b = L.put(0, 'Two reviewers code 100 claims', ['Counts', 'Both valid', 'Both invalid', 'R1 valid, R2 invalid', 'R1 invalid, R2 valid'], [['Claims', 55, 25, 10, 10]], fmts={1: 'int', 2: 'int', 3: 'int', 4: 'int'})
        N = '(B12+C12+D12+E12)'; M1 = '((B12+D12)/%s)' % N; M2 = '((B12+E12)/%s)' % N; CH = '(%s*%s+(1-%s)*(1-%s))' % (M1, M2, M1, M2)
        c = L.put(8, 'Agreement', ['Quantity', 'Value'], [['Observed agreement', Ans(ag, 'Both valid plus both invalid, over all.', '3', f=lambda r: '=(B12+C12)/%s' % N)], ['Cohen kappa', Ans(kp, '(Observed minus chance) over (1 minus chance).', '3', f=lambda r: '=(J5-%s)/(1-%s)' % (CH, CH))]])
        q = xs_.questions(2, 15, 'Answers', [('Total gap', Ans(sum(a_ - b_ for _n, a_, b_ in sh), 'Add the four gaps.', 'int', f=lambda r: '=SUM($D$5:$D$8)')), ('Critical stakeholders (gap 2 or more)', Ans(3, 'Count the gaps of 2 or more.', 'int', f=lambda r: '=COUNTIF($D$5:$D$8,">=2")'))])
        xs_.box(9, 15, 'Whom do you work with first, and why? (3 to 4 sentences)', 2, 5)
        return dict(a=a, c=c, q=q)
    ex.widths = E.WID
    def ch(k_, ws, R, tag): k_.col_chart(ws, 'A4', 'Commitment gap by stakeholder (your answers)', tag, R['a'].rng(0), R['a'].rng(3), name='Gap', yt='Levels', size=(520, 290), yfmt='0', ymin=0)
    finish(k, ex, ch, 'Three of the four stakeholders have a gap of 2, so start with operators, finance and the plant manager. Kappa near 0.5 means the two reviewers agree only moderately beyond chance.', 'Master deploy', len(steps))
    cov('deploy', 'systems-thinking-culture-and-maturity', 'size-leadership-roles', 'resolve-conflict-with-an-agreed-measure', 'commitment-gaps-and-change-models', 'communicate-up-and-change-the-culture', 'voice-of-the-customer-and-the-process', 'financial-measures-and-cost-of-quality', 'scorecards-kpis-and-customer-loyalty')

if __name__ == '__main__':
    import sys; write(sys.argv[1] if len(sys.argv) > 1 else '/tmp/mbw/deploy')
