"""Excel workbook for the Green Measure lessons. Calculated values are stored in the cells."""
import os, xlsxwriter, statistics as st
import numpy as np
import ygd2 as D
import ygd_ex2
from xlkit import Kit
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data.'
def write(outdir):
    kit = Kit(outdir, 'green-measure-workbook.xlsx', 'Green Belt Measure workbook (simulated data)'); wb = kit.wb
    wb.set_properties({'title': 'Green Belt Measure workbook (simulated data)', 'author': 'Praise Koobee'})
    H = wb.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); T = wb.add_format({'bold': True, 'font_size': 16}); B = wb.add_format({'border': 1})
    IN = wb.add_format({'border': 1, 'bg_color': '#FFF4CC'}); N2 = wb.add_format({'border': 1, 'num_format': '0.00'}); N4 = wb.add_format({'border': 1, 'num_format': '0.0000'}); W = wb.add_format({'text_wrap': True, 'valign': 'top'}); NOTE = wb.add_format({'italic': True, 'font_color': '#555555', 'text_wrap': True})
    G = wb.add_format({'border': 1, 'bg_color': '#F3EFE7'})
    def pg(ws): ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2); ws.set_footer('&L' + CREDIT + '&R&A')
    s = wb.add_worksheet('Steps'); pg(s); s.set_column('A:A', 4); s.set_column('B:B', 100); s.write('A1', 'Green Measure workbook (simulated data)', T)
    for i, t in enumerate(['Probability: at least one defect, all good; change the defect rate.', 'Distributions: binomial, Poisson, exponential, normal by Excel function.', 'Sample size: for a mean and for a proportion; the 62 coil weights with quartiles and fences.', 'Gage R&R: 60 readings, 10 parts, 3 inspectors, 2 readings; mean squares and variance components computed in the sheet.', 'Capability: 25 subgroups of 5, within and overall capability.']): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, W)
    p = wb.add_worksheet('Probability'); pg(p); p.set_column('A:A', 44); p.set_column('B:B', 14); p.write('A1', 'Probability of defects', T); p.write('A3', 'Defect rate per splice', H); p.write('B3', D.P_DEF, IN); p.write('A4', 'Splices in a week', H); p.write('B4', 10, IN); p.write('A5', 'Splices in a shift', H); p.write('B5', 3, IN)
    p.write('A7', 'P(at least one defective in a week)', H); p.write_formula('B7', '=1-(1-B3)^B4', N4, D.P_ATLEAST1); p.write('A8', 'P(all good in a shift)', H); p.write_formula('B8', '=(1-B3)^B5', N4, D.P_ALL_OK_3)
    p.write('A10', 'Sampling distribution of the mean (simulated outside Excel, 2,000 samples each)', H); p.write_row('A11', ['Sample size', 'Std dev of means (simulated)', 'Theory: sigma / sqrt(n)'], H)
    for k, (n, sd) in enumerate(zip((1, 5, 30), D.SDM)): p.write(11 + k, 0, n, IN); p.write(11 + k, 1, sd, G); p.write_formula(11 + k, 2, '=$B$16/SQRT(A%d)' % (12 + k), N4, D.SIG / n ** .5)
    p.write('A16', 'Standard deviation of one value', H); p.write('B16', D.SIG, IN); p.write('A17', 'The simulated column is the stated result of a 2,000-sample simulation run outside Excel (grey cells); the theory column is calculated.', NOTE)
    d = wb.add_worksheet('Distributions'); pg(d); d.set_column('A:A', 50); d.set_column('B:C', 14); d.write('A1', 'Distribution calculations', T)
    rows = [('Binomial: n', D.N_, None, None), ('Binomial: p', D.P_, None, None), ('P(no defective in sample)', None, '=BINOM.DIST(0,B3,B4,FALSE)', D.PB0), ('P(3 or more defectives)', None, '=1-BINOM.DIST(2,B3,B4,TRUE)', D.PB3), ('Poisson: average defects per part', D.LAM, None, None), ('P(clean part)', None, '=POISSON.DIST(0,B7,FALSE)', D.PP0), ('P(3 or more defects)', None, '=1-POISSON.DIST(2,B7,TRUE)', D.PP3), ('Exponential: mean hours between failures', D.MTBF, None, None), ('P(runs 60 hours without failure)', None, '=EXP(-60/B10)', D.PEXP60), ('Normal: mean, sd, LSL, USL', None, None, None)]
    for k, (lab, v, f, val) in enumerate(rows):
        r = 2 + k; d.write(r, 0, lab, H)
        if v is not None: d.write(r, 1, v, IN)
        if f: d.write_formula(r, 1, f, N4, val)
    d.write('B12', D.LENM, IN); d.write('C12', D.LENS_, IN); d.write('D12', D.LS, IN); d.write('E12', D.US, IN); d.write('A13', 'Share outside limits', H); d.write_formula('B13', '=NORM.DIST(D12,B12,C12,TRUE)+1-NORM.DIST(E12,B12,C12,TRUE)', N4, D.PN)
    z = wb.add_worksheet('Sample size'); pg(z); z.set_column('A:A', 40); z.set_column('B:B', 14); z.set_column('D:E', 14); z.write('A1', 'Sample size and summary', T)
    z.write('A3', 'z (95%)', H); z.write('B3', D.Z95, IN); z.write('A4', 'Standard deviation estimate', H); z.write('B4', D.SIG_W, IN); z.write('A5', 'Allowed error', H); z.write('B5', D.E_W, IN); z.write('A6', 'n for a mean', H); z.write_formula('B6', '=ROUNDUP((B3*B4/B5)^2,0)', B, D.N_MEAN)
    z.write('A8', 'Expected proportion', H); z.write('B8', D.P_EST, IN); z.write('A9', 'Allowed error (proportion)', H); z.write('B9', D.E_P, IN); z.write('A10', 'n for a proportion', H); z.write_formula('B10', '=ROUNDUP(B3^2*B8*(1-B8)/B9^2,0)', B, D.N_PROP)
    z.write_row('D3', ['Coil', 'Tonnes'], H)
    for k, v in enumerate(D.WT): z.write(3 + k, 3, k + 1, G); z.write(3 + k, 4, float(v), IN)
    z.write('G3', 'Q1', H); z.write_formula('H3', '=QUARTILE(E4:E65,1)', N2, D.Q1); z.write('G4', 'Median', H); z.write_formula('H4', '=MEDIAN(E4:E65)', N2, D.MED); z.write('G5', 'Q3', H); z.write_formula('H5', '=QUARTILE(E4:E65,3)', N2, D.Q3); z.write('G6', 'IQR', H); z.write_formula('H6', '=H5-H3', N2, D.IQR); z.write('G7', 'Lower fence', H); z.write_formula('H7', '=H3-1.5*H6', N2, D.LOF); z.write('G8', 'Upper fence', H); z.write_formula('H8', '=H5+1.5*H6', N2, D.UPF); z.set_column('G:G', 14)
    g = wb.add_worksheet('Gage R&R'); pg(g); g.set_column('A:E', 11); g.write('A1', 'Gage R&R: readings in mm, and the full ANOVA calculation', T); g.write_row('A3', ['Part', 'Inspector', 'Reading 1', 'Reading 2'], H); r = 3
    for i in range(10):
        for j in range(3): g.write(r, 0, i + 1, B); g.write(r, 1, 'ABC'[j], B); g.write(r, 2, float(D.Y[i, j, 0]), IN); g.write(r, 3, float(D.Y[i, j, 1]), IN); r += 1
    import xlgage, ygd_ex2
    ygd_ex2.GAGE = xlgage.gage_block(g, dict(H=H, B=B, IN=IN, N2=N2, N4=N4, NOTE=NOTE), D.Y, ['A', 'B', 'C'], 3, 2, D.TOL_G, 6, part_label='Part', op_label='Inspector')
    R = D.R; _v = ygd_ex2.GAGE['values']
    assert abs(_v['grr'] - R['grr']) < 1e-9 and abs(_v['part'] - R['part']) < 1e-9 and _v['ndc'] == R['ndc']
    c = wb.add_worksheet('Capability'); pg(c); c.set_column('A:H', 12); c.write('A1', 'Capability with 25 subgroups of 5', T); c.write_row('A3', ['Subgroup', 'x1', 'x2', 'x3', 'x4', 'x5', 'Mean', 'Range'], H)
    for k in range(25):
        c.write(3 + k, 0, k + 1, B)
        for j in range(5): c.write(3 + k, 1 + j, float(D.SUB[k, j]), IN)
        c.write_formula(3 + k, 6, '=AVERAGE(B%d:F%d)' % (4 + k, 4 + k), N2, float(D.XB[k])); c.write_formula(3 + k, 7, '=MAX(B%d:F%d)-MIN(B%d:F%d)' % (4 + k, 4 + k, 4 + k, 4 + k), N2, float(D.RG[k]))
    c.write('J3', 'LSL', H); c.write('K3', 998, IN); c.write('J4', 'USL', H); c.write('K4', 1002, IN); c.write('J5', 'R-bar', H); c.write_formula('K5', '=AVERAGE(H4:H28)', N4, D.RBAR); c.write('J6', 'Within sd', H); c.write_formula('K6', '=K5/2.326', N4, D.SD_W); c.write('J7', 'Overall sd', H); c.write_formula('K7', '=STDEV(B4:F28)', N4, D.SD_O); c.write('J8', 'Grand mean', H); c.write_formula('K8', '=AVERAGE(B4:F28)', N4, D.GM)
    c.write('J9', 'Cp', H); c.write_formula('K9', '=(K4-K3)/(6*K6)', N2, D.CPc); c.write('J10', 'Cpk', H); c.write_formula('K10', '=MIN(K4-K8,K8-K3)/(3*K6)', N2, D.CPKc); c.write('J11', 'Pp', H); c.write_formula('K11', '=(K4-K3)/(6*K7)', N2, D.PPc); c.write('J12', 'Ppk', H); c.write_formula('K12', '=MIN(K4-K8,K8-K3)/(3*K7)', N2, D.PPKc); c.set_column('J:J', 14)
    ygd_ex2.add(kit); kit.close()
