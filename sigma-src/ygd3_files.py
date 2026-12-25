"""Excel workbook for the Green Analyze lessons. Calculated values are stored in the cells."""
import os, xlsxwriter, numpy as np
import ygd3 as D
import ygd_ex3
from xlkit import Kit
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data.'
def write(outdir):
    kit = Kit(outdir, 'green-analyze-workbook.xlsx', 'Green Belt Analyze workbook (simulated data)'); wb = kit.wb
    wb.set_properties({'title': 'Green Belt Analyze workbook (simulated data)', 'author': 'Praise Koobee'})
    H = wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); T = wb.add_format({'bold': True, 'font_size': 16}); B = wb.add_format({'border': 1})
    IN = wb.add_format({'border': 1, 'bg_color': '#FFF4CC'}); N2 = wb.add_format({'border': 1, 'num_format': '0.00'}); N4 = wb.add_format({'border': 1, 'num_format': '0.0000'}); W = wb.add_format({'text_wrap': True, 'valign': 'top'}); NOTE = wb.add_format({'italic': True, 'text_wrap': True, 'valign': 'top', 'font_color': '#5C574D'}); G = wb.add_format({'border': 1, 'bg_color': '#F3EFE7'})
    def pg(ws): ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2); ws.set_footer('&L' + CREDIT + '&R&A')
    s = wb.add_worksheet('Steps'); pg(s); s.set_column('A:A', 4); s.set_column('B:B', 100); s.write('A1', 'Green Analyze workbook (simulated data)', T)
    for i, t in enumerate(['Multi-vari: 36 coating readings; position, shift and coil averages and the sum-of-squares split.', 'Regression: 20 runs; SLOPE, INTERCEPT, RSQ, CORREL and the 95% interval for the slope.', 'Power: power of a two-sample t test by sample size (values from the noncentral t distribution).', 'Tests: Welch t, F, two-proportion z and paired t on the maintenance data.', 'Gap: yield gap by line, scrap Pareto data and the chi-square on edge trim by shift.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    m = wb.add_worksheet('Multi-vari'); pg(m); m.set_column('A:E', 12); m.set_column('G:H', 26); m.write('A1', 'Coating thickness, microns', T); m.write_row('A3', ['Shift', 'Coil', 'Left', 'Centre', 'Right'], H); r = 3
    for a in range(3):
        for b in range(4):
            m.write(r, 0, a + 1, B); m.write(r, 1, b + 1, B)
            for c in range(3): m.write(r, 2 + c, float(D.MV[a, b, c]), IN)
            r += 1
    for k, (lab, f, v) in enumerate([('Left average', '=AVERAGE(C4:C15)', D.pos_m[0]), ('Centre average', '=AVERAGE(D4:D15)', D.pos_m[1]), ('Right average', '=AVERAGE(E4:E15)', D.pos_m[2]), ('Shift 1 average', '=AVERAGE(C4:E7)', D.sh_m[0]), ('Shift 2 average', '=AVERAGE(C8:E11)', D.sh_m[1]), ('Shift 3 average', '=AVERAGE(C12:E15)', D.sh_m[2])]): m.write(2 + k, 6, lab, H); m.write_formula(2 + k, 7, f, N2, float(v))
    m.write(2, 5, 'Coil mean', H); m.set_column('F:F', 11)
    for _i in range(12): m.write_formula(3 + _i, 5, '=AVERAGE(C%d:E%d)' % (4 + _i, 4 + _i), N2, float(D.coil_m.reshape(12)[_i]))
    _sst = 'DEVSQ($C$4:$E$15)'
    for k, (lab, f, v) in enumerate([('Across the width, % of total SS', '=100*12*DEVSQ(H3:H5)/%s' % _sst, D.SHARE[0]), ('Coil to coil, %', '=100*3*(DEVSQ(F4:F7)+DEVSQ(F8:F11)+DEVSQ(F12:F15))/%s' % _sst, D.SHARE[1]), ('Shift to shift, %', '=100*12*DEVSQ(H6:H8)/%s' % _sst, D.SHARE[2]), ('Left over, %', '=100-H10-H11-H12', D.SHARE[3])]):
        m.write(9 + k, 6, lab, H); m.write_formula(9 + k, 7, f, N2, float(v))
    g = wb.add_worksheet('Regression'); pg(g); g.set_column('A:B', 12); g.set_column('D:D', 28); g.write('A1', 'Reject rate against line speed', T); g.write_row('A3', ['Speed m/min', 'Reject %'], H)
    for i, (x, y) in enumerate(zip(D.SPD, D.REJ)): g.write(3 + i, 0, float(x), IN); g.write(3 + i, 1, float(y), IN)
    L = D.LR
    for k, (lab, f, v) in enumerate([('Slope', '=SLOPE(B4:B23,A4:A23)', L.slope), ('Intercept', '=INTERCEPT(B4:B23,A4:A23)', L.intercept), ('Correlation r', '=CORREL(A4:A23,B4:B23)', D.RR), ('R-squared', '=RSQ(B4:B23,A4:A23)', D.R2), ('Std error of slope', '=STEYX(B4:B23,A4:A23)/SQRT(DEVSQ(A4:A23))', L.stderr), ('t critical (18 df)', '=T.INV.2T(0.05,18)', D.TCRIT), ('Slope, lower 95%', '=E3-E8*E7', D.CI_LO), ('Slope, upper 95%', '=E3+E8*E7', D.CI_HI), ('Predicted at 90 m/min', '=E4+E3*90', D.PRED)]): g.write(2 + k, 3, lab, H); g.write_formula(2 + k, 4, f.replace('E3', 'E3').replace('E8*E7', 'E8*E7'), N4, float(v))
    pw = wb.add_worksheet('Power'); pg(pw); pw.set_column('A:C', 26); pw.write('A1', 'Power of a two-sample t test (5% level)', T); pw.write('A3', 'True difference, minutes', H); pw.write('B3', D.DELTA, IN); pw.write('A4', 'Standard deviation, minutes', H); pw.write('B4', D.SD_, IN); pw.write_row('A6', ['Per group', 'Power'], H)
    pc = wb.add_worksheet('Power calc'); pc.hide(); NT = 50
    pc.write_row(0, 0, ['n per group', 'df', 'delta (noncentrality)', 't critical', 'x = t^2/(t^2+df)', 'Power'])
    import scipy.stats as _ss
    for _n in range(2, 101):
        r = _n - 1; ex = r + 1; dfv = 2 * _n - 2; dl = D.DELTA / (D.SD_ * (2.0 / _n) ** .5); tc = float(_ss.t.ppf(0.975, dfv)); xv = tc * tc / (tc * tc + dfv)
        pc.write(r, 0, _n); pc.write_formula(r, 1, '=2*A%d-2' % ex, None, dfv); pc.write_formula(r, 2, '=Power!$B$3/(Power!$B$4*SQRT(2/A%d))' % ex, None, dl); pc.write_formula(r, 3, '=T.INV.2T(0.05,B%d)' % ex, None, tc); pc.write_formula(r, 4, '=D%d^2/(D%d^2+B%d)' % (ex, ex, ex), None, xv)
        sums = []
        for sgn, c0 in ((1, 6), (-1, 6 + NT)):
            tot = 0.0
            for j in range(NT):
                lg = lambda v: __import__('math').lgamma(v)
                pj = __import__('math').exp(-dl * dl / 2 + j * __import__('math').log(dl * dl / 2) - lg(j + 1)); qj = sgn * dl / 2 ** .5 * __import__('math').exp(-dl * dl / 2 + j * __import__('math').log(dl * dl / 2) - lg(j + 1.5))
                val = 0.5 * (pj * float(_ss.beta.cdf(xv, j + 0.5, dfv / 2)) + qj * float(_ss.beta.cdf(xv, j + 1, dfv / 2))); tot += val
                fm = '=0.5*(EXP(-($C%d^2)/2+%d*LN($C%d^2/2)-GAMMALN(%d))*BETA.DIST($E%d,%d+0.5,$B%d/2,TRUE)+%s$C%d/SQRT(2)*EXP(-($C%d^2)/2+%d*LN($C%d^2/2)-GAMMALN(%d+1.5))*BETA.DIST($E%d,%d+1,$B%d/2,TRUE))' % (ex, j, ex, j + 1, ex, j, ex, '' if sgn > 0 else '-', ex, ex, j, ex, j, ex, j, ex)
                pc.write_formula(r, c0 + j, fm, None, val)
            sums.append(tot)
        from xlkit import _col as _cc
        f1 = '%s%d:%s%d' % (_cc(6), ex, _cc(6 + NT - 1), ex); f2 = '%s%d:%s%d' % (_cc(6 + NT), ex, _cc(6 + 2 * NT - 1), ex)
        Fp = float(_ss.norm.cdf(-dl)) + sums[0]; Fm = float(_ss.norm.cdf(dl)) + sums[1]
        pc.write_formula(r, 5, '=2-(NORM.S.DIST(-C%d,TRUE)+SUM(%s))-(NORM.S.DIST(C%d,TRUE)+SUM(%s))' % (ex, f1, ex, f2), None, 2 - Fp - Fm)
        if _n in D.NS: assert abs((2 - Fp - Fm) - D.PW_[D.NS.index(_n)]) < 1e-6, (_n, 2 - Fp - Fm, D.PW_[D.NS.index(_n)])
    for i, (n, v) in enumerate(zip(D.NS, D.PW_)): pw.write(6 + i, 0, n, IN); pw.write_formula(6 + i, 1, "=INDEX('Power calc'!$F$2:$F$100,MATCH(A%d,'Power calc'!$A$2:$A$100,0))" % (7 + i), N2, float(v))
    pw.write('A14', 'Per group for 80% power', H); pw.write_formula('B14', "=INDEX('Power calc'!$A$2:$A$100,MATCH(TRUE,INDEX('Power calc'!$F$2:$F$100>=0.8,0),0))", B, D.N80)
    pw.merge_range('A16:C18', 'Power is worked from the noncentral t distribution (series on the hidden Power calc tab, group sizes 2 to 100). Change the difference or the standard deviation and the table and the group size for 80 percent power follow.', NOTE)
    t = wb.add_worksheet('Tests'); pg(t); t.set_column('A:F', 14); t.set_column('H:I', 30); t.write('A1', 'Bearing change times, minutes', T); t.write_row('A3', ['Old', 'New'], H)
    for i, v in enumerate(D.OLD): t.write(3 + i, 0, float(v), IN)
    for i, v in enumerate(D.NEW): t.write(3 + i, 1, float(v), IN)
    rows = [('Old mean', '=AVERAGE(A4:A21)', D.OLD.mean()), ('New mean', '=AVERAGE(B4:B19)', D.NEW.mean()), ('Difference', '=I3-I4', D.D_), ('Welch t p-value (two-tailed)', '=T.TEST(A4:A21,B4:B19,2,3)', D.TT.pvalue), ('Variance ratio old/new', '=VAR(A4:A21)/VAR(B4:B19)', D.FV), ('F test p-value', '=F.TEST(A4:A21,B4:B19)', D.FP)]
    for k, (lab, f, v) in enumerate(rows): t.write(2 + k, 7, lab, H); t.write_formula(2 + k, 8, f, N4, float(v))
    t.write('H10', 'Refits old, of', H); t.write('I10', D.X1, IN); t.write('J10', D.N1, IN); t.write('H11', 'Refits new, of', H); t.write('I11', D.X2, IN); t.write('J11', D.N2, IN)
    t.write('H12', 'Pooled proportion', H); t.write_formula('I12', '=(I10+I11)/(J10+J11)', N4, D.PP); t.write('H13', 'z', H); t.write_formula('I13', '=(I10/J10-I11/J11)/SQRT(I12*(1-I12)*(1/J10+1/J11))', N2, float(D.ZP)); t.write('H14', 'p-value (two-tailed)', H); t.write_formula('I14', '=2*(1-NORM.S.DIST(ABS(I13),TRUE))', N4, float(D.PVP))
    t.set_column('J:J', 8)
    q = wb.add_worksheet('Gap'); pg(q); q.set_column('A:E', 18); q.write('A1', 'Yield gap and scrap causes', T); q.write('A3', 'Target yield %', H); q.write('B3', D.TARGET, IN); q.write_row('A5', ['Line', 'Yield %', 'Monthly tonnes', 'Tonnes lost'], H)
    for i, (n, y) in enumerate(D.LINES):
        q.write(5 + i, 0, n, B); q.write(5 + i, 1, y, IN); q.write(5 + i, 2, D.OUTPUT[n], IN); q.write_formula(5 + i, 3, '=MAX(0,($B$3-B%d)/100*C%d)' % (6 + i, 6 + i), N2, max(0.0, (D.TARGET - y) / 100 * D.OUTPUT[n]))
    q.write('A10', 'Total gap, tonnes a month', H); q.write_formula('B10', '=SUM(D6:D9)', N2, D.GAPT)
    q.write_row('A12', ['Cause', 'Tonnes'], H)
    for i, (c, v) in enumerate(D.CAUSES): q.write(12 + i, 0, c, B); q.write(12 + i, 1, v, IN)
    q.write('A19', 'Edge trim events by shift: day, afternoon, night', H); q.write_row('A20', [58, 30, 30], IN); q.write('A21', 'Other scrap events', H); q.write_row('A22', [60, 70, 52], IN)
    _obs = np.array([[58, 30, 30], [60, 70, 52]], float); _exp = _obs.sum(1)[:, None] * _obs.sum(0)[None, :] / _obs.sum()
    q.write('A26', 'Expected if the shifts are alike', H)
    for _i in range(2):
        for _j in range(3): q.write_formula(26 + _i, _j, '=SUM($A$%d:$C$%d)*SUM(%s$20:%s$22)/SUM($A$20:$C$22)' % (20 + 2 * _i, 20 + 2 * _i, 'ABC'[_j], 'ABC'[_j]), N2, float(_exp[_i, _j]))
    q.write('A24', 'Chi-square', H); q.write_formula('B24', '=SUMPRODUCT((A20:C20-A27:C27)^2/A27:C27)+SUMPRODUCT((A22:C22-A28:C28)^2/A28:C28)', N2, float(D.CHI[0])); q.write('A25', 'p-value (2 df)', H); q.write_formula('B25', '=CHISQ.DIST.RT(B24,2)', N4, float(D.CHI[1]))
    ygd_ex3.add(kit); kit.close()
