import numpy as np
import black_course
import ybd5 as D
from ybxl import WB
def write(outdir):
    x = WB(outdir, 'black-analyze-workbook.xlsx', 'Black Belt analyze workbook (simulated data)'); H, B, IN, N2, N4, M = x.H, x.B, x.IN, x.N2, x.N4, x.M
    x.steps('Black analyze workbook (simulated data)', ['Regression: 30 runs with slope, R-squared and prediction.', 'Tests: two cure profiles with the means and difference.', 'ANOVA: four lines with the group means.', 'FMEA: live RPN with rescoring.', 'Gap: gap table and waste Pareto.'])
    r = x.sheet('Regression', 'Thickness against speed', {'A:C': 14, 'E:F': 24}); r.write_row('A3', ['Run', 'Speed', 'Thickness'], H)
    for i in range(30): r.write(3 + i, 0, i + 1, B); r.write(3 + i, 1, float(D.SPD[i]), IN); r.write(3 + i, 2, float(D.THK[i]), IN)
    r.write('E3', 'Slope', H); r.write_formula('F3', '=SLOPE(C4:C33,B4:B33)', N4, D.LR.slope); r.write('E4', 'Intercept', H); r.write_formula('F4', '=INTERCEPT(C4:C33,B4:B33)', N4, D.LR.intercept); r.write('E5', 'R-squared', H); r.write_formula('F5', '=RSQ(C4:C33,B4:B33)', N4, D.LR.rvalue ** 2)
    r.write('E6', 'Speed to predict', H); r.write('F6', D.X0, IN); r.write('E7', 'Predicted thickness', H); r.write_formula('F7', '=F4+F3*F6', N4, D.YH)
    t = x.sheet('Tests', 'Cycle time by profile (min)', {'A:C': 14, 'E:F': 24}); t.write_row('A3', ['Cycle', 'Old', 'New'], H)
    for i in range(24): t.write(3 + i, 0, i + 1, B); t.write(3 + i, 1, float(D.OLD[i]), IN); t.write(3 + i, 2, float(D.NEW[i]), IN)
    t.write('E3', 'Old mean', H); t.write_formula('F3', '=AVERAGE(B4:B27)', N2, float(D.OLD.mean())); t.write('E4', 'New mean', H); t.write_formula('F4', '=AVERAGE(C4:C27)', N2, float(D.NEW.mean())); t.write('E5', 'Difference', H); t.write_formula('F5', '=F4-F3', N2, D.DIFF)
    t.write('E6', 'Welch p-value', H); t.write_formula('F6', '=T.TEST(C4:C27,B4:B27,2,3)', N4, float(D.TW.pvalue))
    a = x.sheet('ANOVA', 'Output by line', {'A:E': 14}); a.write_row('A3', ['Shift', 'Line 1', 'Line 2', 'Line 3', 'Line 4'], H)
    for i in range(15):
        a.write(3 + i, 0, i + 1, B)
        for j, v in enumerate(D.GRPS.values()): a.write(3 + i, 1 + j, float(v[i]), IN)
    a.write('A19', 'Mean', H)
    for j, v in enumerate(D.GRPS.values()): a.write_formula(18, 1 + j, '=AVERAGE(%s4:%s18)' % (chr(66 + j), chr(66 + j)), N2, float(v.mean()))
    import numpy as _np
    _g = [_np.asarray(v, float) for v in D.GRPS.values()]; _ssb = float(15 * sum((m.mean() - _np.mean(_np.concatenate(_g))) ** 2 for m in _g)); _ssw = float(sum(((m - m.mean()) ** 2).sum() for m in _g)); _ms1 = _ssb / 3; _ms2 = _ssw / 56; _F = _ms1 / _ms2
    assert abs(_F - D.AN.statistic) < 1e-9
    for _i, (_l, _f, _v, _fm) in enumerate([('Between SS', '=15*DEVSQ(B19:E19)', _ssb, N4), ('Within SS', '=DEVSQ(B4:B18)+DEVSQ(C4:C18)+DEVSQ(D4:D18)+DEVSQ(E4:E18)', _ssw, N4), ('DF between', '=COUNT(B19:E19)-1', 3, B), ('DF within', '=COUNT(B4:E18)-COUNT(B19:E19)', 56, B),
                                           ('MS between', '=H3/H5', _ms1, N4), ('MS within', '=H4/H6', _ms2, N4), ('F', '=H7/H8', _F, N2), ('p', '=F.DIST.RT(H9,H5,H6)', float(D.AN.pvalue), N4)]):
        a.write(2 + _i, 6, _l, H); a.write_formula(2 + _i, 7, _f, _fm, _v)
    a.set_column('G:G', 14); a.set_column('H:H', 12)
    f = x.sheet('FMEA', 'Failure modes', {'A:A': 28, 'B:H': 12}); f.write_row('A3', ['Failure mode', 'Severity', 'Occurrence', 'Detection', 'RPN', 'After: O', 'After: D', 'After: RPN'], H)
    for i, (n, s, o, d) in enumerate(D.FM):
        f.write(3 + i, 0, n, B); f.write(3 + i, 1, s, IN); f.write(3 + i, 2, o, IN); f.write(3 + i, 3, d, IN); f.write_formula(3 + i, 4, '=B%d*C%d*D%d' % ((4 + i,) * 3), B, s * o * d)
        f.write(3 + i, 5, D.FM2[i][2], IN); f.write(3 + i, 6, D.FM2[i][3], IN); f.write_formula(3 + i, 7, '=B%d*F%d*G%d' % ((4 + i,) * 3), B, D.RPN2[i])
    import fmea_kit, fmea_cases
    _ws, _last, _F = fmea_kit.sheet(x.wb, 'Full FMEA', fmea_cases.BLACK, 'Process FMEA: packaging line (simulated)', 'The same six failure modes as the FMEA tab, laid out as a full worksheet. Change a score and the RPN updates.', 4)
    fmea_kit.rpn_chart(x.wb, _ws, 'Full FMEA', 6, 5 + len(fmea_cases.BLACK), 'A%d' % (_last + 3))
    g = x.sheet('Gap', 'Gap and waste', {'A:A': 26, 'B:D': 16}); g.write_row('A3', ['Loss', 'Target %', 'Current %', 'Value $k/month'], H)
    for i, (n, t_, c, v) in enumerate(D.GAP): g.write(3 + i, 0, n, B); g.write(3 + i, 1, t_, IN); g.write(3 + i, 2, c, IN); g.write(3 + i, 3, v, IN)
    g.write_row('A10', ['Waste', 'Minutes', 'Cumulative %'], H)
    for i, (n, v) in enumerate(D.LOSS): g.write(10 + i, 0, n, B); g.write(10 + i, 1, v, IN); g.write_formula(10 + i, 2, '=SUM($B$11:B%d)/SUM($B$11:$B$18)' % (11 + i), N4, float(D.CUM[i]))
    import ybx_ex; ybx_ex.analyze(x)
