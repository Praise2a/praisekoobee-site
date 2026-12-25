"""Crossed gage R&R study written as live Excel formulas (two-way ANOVA with replication).
The readings are typed; every result is a formula that follows them: part and operator means, sums of squares, degrees of freedom, mean squares,
F and p, variance components (negative ones set to zero), percent contribution, percent study variation, percent of tolerance and distinct categories.
Calculated values are stored beside the formulas so the file reads correctly in Protected View."""
import numpy as np
import scipy.stats as ss
from xlkit import _col


def gage_block(ws, F, Y, ops, r0, c0, tol, col0, row0=2, part_label='Part', op_label='Operator'):
    """ws: worksheet. F: dict of formats (H header, B label, IN input, N2, N4, NOTE). Y: array (parts, operators, replicates).
    The data table sits at rows r0.. (0-based first data row) with the part number in column 0, the operator in column 1 and the readings from column c0;
    one 'Mean' column is written right after the readings. The result block starts at column col0 and row row0 (0-based).
    Returns a dict with the 0-based rows and columns of the tables, for charts."""
    a, b, n = Y.shape; H, B, IN, N2, N4 = F['H'], F['B'], F['IN'], F['N2'], F['N4']
    cm = Y.mean(axis=2); pm = Y.mean(axis=(1, 2)); om = Y.mean(axis=(0, 2)); g = float(Y.mean())
    ssp = b * n * float(((pm - g) ** 2).sum()); sso = a * n * float(((om - g) ** 2).sum()); ssc = n * float(((cm - g) ** 2).sum())
    ssi = ssc - ssp - sso; sst = float(((Y - g) ** 2).sum()); sse = sst - ssc
    dfp, dfo, dfi, dfe, dft = a - 1, b - 1, (a - 1) * (b - 1), a * b * (n - 1), a * b * n - 1
    msp, mso, msi, mse = ssp / dfp, sso / dfo, ssi / dfi, sse / dfe
    fp, fo, fi = msp / msi, mso / msi, msi / mse
    pp, po, pi_ = float(ss.f.sf(fp, dfp, dfi)), float(ss.f.sf(fo, dfo, dfi)), float(ss.f.sf(fi, dfi, dfe))
    rep = mse; inter = max(0.0, (msi - mse) / n); oper = max(0.0, (mso - msi) / (a * n)); part = max(0.0, (msp - msi) / (b * n))
    grr = rep + inter + oper; tot = grr + part
    ndc = int(1.41 * (part / grr) ** .5)
    last = r0 + a * b - 1; mc = c0 + n          # mean column
    rd = lambda: "$%s$%d:$%s$%d" % (_col(c0), r0 + 1, _col(c0 + n - 1), last + 1)
    mrg = "$%s$%d:$%s$%d" % (_col(mc), r0 + 1, _col(mc), last + 1)
    pcol = "$A$%d:$A$%d" % (r0 + 1, last + 1); ocol = "$B$%d:$B$%d" % (r0 + 1, last + 1)
    # the Mean column beside the readings
    ws.write(r0 - 1, mc, 'Mean', H)
    for i in range(a):
        for j in range(b):
            r = r0 + i * b + j
            ws.write_formula(r, mc, '=AVERAGE(%s%d:%s%d)' % (_col(c0), r + 1, _col(c0 + n - 1), r + 1), N4, float(cm[i, j]))
    X = col0; Xc = lambda k: _col(X + k)
    ws.write(row0, X, 'Step 1. Means (AVERAGEIF over the table at the left)', H); [ws.write(row0, X + k, '', H) for k in range(1, 6)]
    ws.write(row0 + 1, X, part_label, H); ws.write(row0 + 1, X + 1, 'Mean', H); ws.write(row0 + 1, X + 3, op_label, H); ws.write(row0 + 1, X + 4, 'Mean', H)
    pr0 = row0 + 2
    for i in range(a):
        ws.write(pr0 + i, X, i + 1, B); ws.write_formula(pr0 + i, X + 1, '=AVERAGEIF(%s,%s%d,%s)' % (pcol, Xc(0), pr0 + i + 1, mrg), N4, float(pm[i]))
    for j in range(b):
        ws.write(pr0 + j, X + 3, ops[j], B); ws.write_formula(pr0 + j, X + 4, '=AVERAGEIF(%s,%s%d,%s)' % (ocol, Xc(3), pr0 + j + 1, mrg), N4, float(om[j]))
    ws.write(pr0 + b + 1, X + 3, 'Grand mean', H); ws.write_formula(pr0 + b + 1, X + 4, '=AVERAGE(%s)' % rd(), N4, g)
    pmr = "$%s$%d:$%s$%d" % (Xc(1), pr0 + 1, Xc(1), pr0 + a); omr = "$%s$%d:$%s$%d" % (Xc(4), pr0 + 1, Xc(4), pr0 + b)
    ar = pr0 + a + 1                              # ANOVA table
    ws.write(ar, X, 'Step 2. Two-way ANOVA with replication', H); [ws.write(ar, X + k, '', H) for k in range(1, 6)]
    for k, h in enumerate(['Source', 'DF', 'SS', 'MS', 'F', 'p']): ws.write(ar + 1, X + k, h, H)
    t0 = ar + 2; ex = lambda rr: rr + 1            # excel row of table row rr
    rows = [(part_label, '=%d' % dfp, '=%d*%d*DEVSQ(%s)' % (b, n, pmr), ssp), (op_label, '=%d' % dfo, '=%d*%d*DEVSQ(%s)' % (a, n, omr), sso),
            (part_label + ' by ' + op_label.lower(), '=%d' % dfi, '=%d*DEVSQ(%s)-%s%d-%s%d' % (n, mrg, Xc(2), ex(t0), Xc(2), ex(t0 + 1)), ssi),
            ('Repeatability', '=%d' % dfe, '=DEVSQ(%s)-%d*DEVSQ(%s)' % (rd(), n, mrg), sse), ('Total', '=%d' % dft, '=DEVSQ(%s)' % rd(), sst)]
    dfv = [dfp, dfo, dfi, dfe, dft]; msv = [msp, mso, msi, mse, None]
    for k, (nm, fdf, fss, v) in enumerate(rows):
        r = t0 + k; ws.write(r, X, nm, B); ws.write_formula(r, X + 1, fdf, B, dfv[k]); ws.write_formula(r, X + 2, fss, N4, v)
        if k < 4: ws.write_formula(r, X + 3, '=%s%d/%s%d' % (Xc(2), ex(r), Xc(1), ex(r)), N4, msv[k])
    ws.write_formula(t0, X + 4, '=%s%d/%s%d' % (Xc(3), ex(t0), Xc(3), ex(t0 + 2)), N2, fp); ws.write_formula(t0 + 1, X + 4, '=%s%d/%s%d' % (Xc(3), ex(t0 + 1), Xc(3), ex(t0 + 2)), N2, fo)
    ws.write_formula(t0 + 2, X + 4, '=%s%d/%s%d' % (Xc(3), ex(t0 + 2), Xc(3), ex(t0 + 3)), N2, fi)
    ws.write_formula(t0, X + 5, '=F.DIST.RT(%s%d,%s%d,%s%d)' % (Xc(4), ex(t0), Xc(1), ex(t0), Xc(1), ex(t0 + 2)), N4, pp)
    ws.write_formula(t0 + 1, X + 5, '=F.DIST.RT(%s%d,%s%d,%s%d)' % (Xc(4), ex(t0 + 1), Xc(1), ex(t0 + 1), Xc(1), ex(t0 + 2)), N4, po)
    ws.write_formula(t0 + 2, X + 5, '=F.DIST.RT(%s%d,%s%d,%s%d)' % (Xc(4), ex(t0 + 2), Xc(1), ex(t0 + 2), Xc(1), ex(t0 + 3)), N4, pi_)
    vr = t0 + 6                                   # variance components
    ws.write(vr, X, 'Step 3. Variance components (a negative estimate is set to zero)', H); [ws.write(vr, X + k, '', H) for k in range(1, 6)]
    for k, h in enumerate(['Component', 'Variance', 'Std dev', '% contribution', '% study var', '% tolerance']): ws.write(vr + 1, X + k, h, H)
    v0 = vr + 2; MS = lambda k: '%s%d' % (Xc(3), ex(t0 + k))
    comp = [('Repeatability', '=%s' % MS(3), rep), (op_label, '=MAX(0,(%s-%s)/(%d*%d))' % (MS(1), MS(2), a, n), oper), (part_label + ' by ' + op_label.lower(), '=MAX(0,(%s-%s)/%d)' % (MS(2), MS(3), n), inter),
            ('Gage R&R', '=%s%d+%s%d+%s%d' % (Xc(1), ex(v0), Xc(1), ex(v0 + 1), Xc(1), ex(v0 + 2)), grr), ('Part to part', '=MAX(0,(%s-%s)/(%d*%d))' % (MS(0), MS(2), b, n), part),
            ('Total', '=%s%d+%s%d' % (Xc(1), ex(v0 + 3), Xc(1), ex(v0 + 4)), tot)]
    tolc = '%s%d' % (Xc(1), ex(v0 + 8))
    for k, (nm, fm, v) in enumerate(comp):
        r = v0 + k; ws.write(r, X, nm, B); ws.write_formula(r, X + 1, fm, N4, v)
        ws.write_formula(r, X + 2, '=SQRT(%s%d)' % (Xc(1), ex(r)), N4, v ** .5)
        ws.write_formula(r, X + 3, '=100*%s%d/%s%d' % (Xc(1), ex(r), Xc(1), ex(v0 + 5)), N2, 100 * v / tot)
        ws.write_formula(r, X + 4, '=100*SQRT(%s%d/%s%d)' % (Xc(1), ex(r), Xc(1), ex(v0 + 5)), N2, 100 * (v / tot) ** .5)
        ws.write_formula(r, X + 5, '=IF(ISNUMBER(%s),100*6*%s%d/%s,"")' % (tolc, Xc(2), ex(r), tolc), N2, (100 * 6 * v ** .5 / tol) if tol else '')
    s0 = v0 + 7
    ws.write(s0, X, 'Distinct categories', H); ws.write_formula(s0, X + 1, '=INT(1.41*SQRT(%s%d/%s%d))' % (Xc(1), ex(v0 + 4), Xc(1), ex(v0 + 3)), B, ndc)
    ws.write(s0 + 1, X, 'Tolerance (USL - LSL)', H); ws.write(s0 + 1, X + 1, tol, IN)
    ws.write(s0 + 2, X, 'Rule of thumb', H); ws.merge_range(s0 + 2, X + 1, s0 + 2, X + 5, 'Under 10 percent of study variation is good, 10 to 30 conditionally acceptable, over 30 needs improvement; 5 or more distinct categories.', F['NOTE'])
    ws.set_row(s0 + 2, 30)
    ws.set_column(X, X, 30); ws.set_column(X + 1, X + 5, 14)
    return dict(comp_row0=v0, comp_names_col=X, pctsv_col=X + 4, grr_row=v0 + 3, ndc_cell=(s0, X + 1), anova_row0=t0, values=dict(ssp=ssp, sso=sso, ssi=ssi, sse=sse, msp=msp, mso=mso, msi=msi, mse=mse, rep=rep, oper=oper, inter=inter, part=part, grr=grr, tot=tot, ndc=ndc, pint=pi_))
