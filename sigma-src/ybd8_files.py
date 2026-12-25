import black_course
import ybd8 as D
from ybxl import WB
def write(outdir):
    x = WB(outdir, 'black-design-workbook.xlsx', 'Black Belt design workbook (simulated data)'); H, B, IN, N2, N4, M = x.H, x.B, x.IN, x.N2, x.N4, x.M
    x.steps('Black design workbook (simulated data)', ['QFD: needs, relationships and technical scores.', 'Reliability: series and parallel.', 'Tolerance: worst case, RSS and the loss function.'])
    q = x.sheet('QFD', 'House of quality', {'A:A': 28, 'B:F': 14}); q.write_row('A3', ['Need', 'Weight'] + D.FEATS, H)
    for i, (n, w) in enumerate(D.NEEDS):
        q.write(3 + i, 0, n, B); q.write(3 + i, 1, w, IN)
        for j in range(4): q.write(3 + i, 2 + j, D.REL[i][j], IN)
    q.write('A9', 'Technical score', H)
    for j in range(4): col = chr(67 + j); q.write_formula(8, 2 + j, '=SUMPRODUCT($B$4:$B$7,%s4:%s7)' % (col, col), B, D.SCORE[j])
    r = x.sheet('Reliability', 'Series and parallel', {'A:A': 28, 'B:B': 14}); r.write_row('A3', ['Part', 'Reliability'], H)
    for i, (n, v) in enumerate(D.RELT): r.write(3 + i, 0, n, B); r.write(3 + i, 1, v, IN)
    r.write('A8', 'System (series)', H); r.write_formula('B8', '=PRODUCT(B4:B7)', N4, D.SYS); r.write('A9', 'Valve in parallel pair', H); r.write_formula('B9', '=1-(1-B6)^2', N4, D.REDUND); r.write('A10', 'System with the pair', H); r.write_formula('B10', '=B8/B6*B9', N4, D.SYS_R)
    t = x.sheet('Tolerance', 'Stack-up', {'A:A': 24, 'B:D': 14}); t.write_row('A3', ['Dimension', 'Nominal', 'Tolerance'], H)
    for i, (n, nom, tol) in enumerate(D.T_PARTS): t.write(3 + i, 0, n, B); t.write(3 + i, 1, nom, IN); t.write(3 + i, 2, tol, IN)
    t.write('A9', 'Worst case', H); t.write_formula('B9', '=SUM(C4:C7)', N4, D.WC); t.write('A10', 'RSS', H); t.write_formula('B10', '=SQRT(SUMSQ(C4:C7))', N4, D.RSS); t.write('A11', 'Specification', H); t.write('B11', D.SPECT, IN)
    t.write('A12', 'Loss at limit ($)', H); t.write('B12', 90, IN); t.write('A13', 'k', H); t.write_formula('B13', '=B12/B11^2', N2, D.K); t.write('A14', 'Deviation (mm)', H); t.write('B14', 0.3, IN); t.write('A15', 'Loss', H); t.write_formula('B15', '=B13*B14^2', N2, D.LOSS_EDGE)
    import ybx_ex; ybx_ex.design(x)
