import numpy as np
import ybd3 as D
from ybxl import WB
def write(outdir):
    x = WB(outdir, 'black-define-workbook.xlsx', 'Black Belt define workbook (simulated data)'); H, B, IN, N2, N4, M = x.H, x.B, x.IN, x.N2, x.N4, x.M
    x.steps('Black define workbook (simulated data)', ['VOC: importance, satisfaction and opportunity.', 'Business case: weighted benefits and expected value.', 'Schedule: forward and backward pass, slack and PERT.', 'Weights: pairwise comparison, consistency and weighted options.'])
    v = x.sheet('VOC', 'Importance and satisfaction', {'A:A': 34, 'B:D': 14}); v.write_row('A3', ['Requirement', 'Importance', 'Satisfaction', 'Opportunity'], H)
    for i, (n, im, sa) in enumerate(D.REQ): v.write(3 + i, 0, n, B); v.write(3 + i, 1, im, IN); v.write(3 + i, 2, sa, IN); v.write_formula(3 + i, 3, '=B%d+MAX(B%d-C%d,0)' % (4 + i, 4 + i, 4 + i), N2, im + max(im - sa, 0))
    b = x.sheet('Business case', 'Weighted benefits', {'A:A': 34, 'B:E': 14}); b.write_row('A3', ['Source', 'Annual claim', 'Confidence', 'Weighted'], H)
    for i, (n, c, p_) in enumerate(D.BENE): b.write(3 + i, 0, n, B); b.write(3 + i, 1, c, IN); b.write(3 + i, 2, p_, IN); b.write_formula(3 + i, 3, '=B%d*C%d' % (4 + i, 4 + i), M, c * p_)
    b.write('A9', 'Weighted total', H); b.write_formula('D9', '=SUM(D4:D7)', M, D.EXPECTED); b.write('A10', 'Project cost', H); b.write('D10', D.COSTP, IN); b.write('A11', 'Probability of delivering at all', H); b.write('D11', D.PSUC, IN); b.write('A12', 'Expected annual value', H); b.write_formula('D12', '=D11*D9-D10', M, D.EV)
    s = x.sheet('Schedule', 'Forward and backward pass', {'A:A': 26, 'B:K': 12}); s.write_row('A3', ['Task', 'Days', 'Optimistic', 'Likely', 'Pessimistic', 'ES', 'EF', 'LS', 'LF', 'Slack', 'PERT mean'], H)
    s.write(2, 11, 'PERT variance', H); s.write(2, 12, 'Depends on', H); s.set_column('L:L', 13); s.set_column('M:M', 12)
    row_of = {t[0][0]: 4 + i for i, t in enumerate(D.TASKS)}
    for i, (n, d_, (o, m_, p_), pre) in enumerate(D.TASKS):
        k = n[0]; r = 4 + i; succ = [t[0][0] for t in D.TASKS if k in t[3]]
        s.write(3 + i, 0, n, B); s.write(3 + i, 1, d_, IN); s.write(3 + i, 2, o, IN); s.write(3 + i, 3, m_, IN); s.write(3 + i, 4, p_, IN); s.write(3 + i, 12, ', '.join(pre) or '-', B)
        s.write_formula(3 + i, 5, ('=MAX(%s)' % ','.join('G%d' % row_of[q] for q in pre)) if pre else '=0', B, D.ES[k])
        s.write_formula(3 + i, 6, '=F%d+B%d' % (r, r), B, D.EF[k])
        s.write_formula(3 + i, 8, ('=MIN(%s)' % ','.join('H%d' % row_of[q] for q in succ)) if succ else '=$B$13', B, D.LF[k])
        s.write_formula(3 + i, 7, '=I%d-B%d' % (r, r), B, D.LS[k])
        s.write_formula(3 + i, 9, '=H%d-F%d' % (r, r), B, D.SLK[k]); s.write_formula(3 + i, 10, '=(C%d+4*D%d+E%d)/6' % (r, r, r), N2, D.PERT[k][0]); s.write_formula(3 + i, 11, '=((E%d-C%d)/6)^2' % (r, r), N4, D.PERT[k][1])
    s.write('A13', 'Project length (days)', H); s.write_formula('B13', '=MAX(G4:G11)', B, D.END); s.write('A14', 'PERT mean, critical path', H); s.write_formula('B14', '=SUMIF(J4:J11,0,K4:K11)', N2, D.PM); s.write('A15', 'PERT std dev', H); s.write_formula('B15', '=SQRT(SUMIF(J4:J11,0,L4:L11))', N2, D.PSD); s.write('A16', 'Deadline', H); s.write('B16', D.DEAD, IN); s.write('A17', 'P(on time)', H); s.write_formula('B17', '=NORM.S.DIST((B16-B14)/B15,TRUE)', N4, D.PBY)
    w = x.sheet('Weights', 'Pairwise comparison', {'A:A': 22, 'B:G': 14}); w.write_row('A3', [''] + D.CRIT4 + ['Geo mean', 'Weight'], H)
    for i in range(4):
        w.write(3 + i, 0, D.CRIT4[i], B)
        for j in range(4): w.write(3 + i, 1 + j, float(D.PW[i][j]), IN)
        w.write_formula(3 + i, 5, '=GEOMEAN(B%d:E%d)' % (4 + i, 4 + i), N4, float(D.GM[i])); w.write_formula(3 + i, 6, '=F%d/SUM($F$4:$F$7)' % (4 + i), N4, float(D.WT[i]))
    w.write('A9', 'Consistency ratio', H); w.write_formula('B9', '=((SUMPRODUCT(MMULT(B4:E7,G4:G7)/G4:G7)/4)-4)/3/0.9', N4, D.CR); w.write_row('A12', ['Option'] + D.CRIT4 + ['Score'], H)
    for i, o in enumerate(D.OPT4):
        w.write(12 + i, 0, o, B)
        for j in range(4): w.write(12 + i, 1 + j, int(D.SC4[i][j]), IN)
        w.write_formula(12 + i, 5, '=B%d*$G$4+C%d*$G$5+D%d*$G$6+E%d*$G$7' % ((13 + i,) * 4), N2, float(D.WS4[i]))
    import ybx_ex; ybx_ex.define(x)
