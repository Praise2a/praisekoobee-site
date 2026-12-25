"""Master Black Belt workbooks: compact builders. Inputs are typed (yellow); every result is a live formula with its value stored. Simulated Prairie Works data."""
import numpy as np
from xlsxwriter.utility import xl_col_to_name as CN
import mbx_fmt; mbx_fmt.install()
from ybxl import WB
import ybx_ex as E
from ybx_ex import Lay, kit_of, finish, INKC, GOLD, GREY, RED
from greenxl import Ans
COVERED = {}   # lesson slug -> workbook folder name

def F(fm, val, fk='n2'): return ('f', fm, val, fk)
def pyv(v): return float(v) if isinstance(v, (np.floating, np.integer)) else v

def _fm(x):
    fm = dict(i=x.IN, b=x.B, h=x.H, g=x.G, n2=x.N2, n4=x.N4, m=x.M, p=x.P)
    for key, nf in (('int', '#,##0'), ('n1', '0.0'), ('n3', '0.000')):
        if not hasattr(x, '_fmx_' + key): setattr(x, '_fmx_' + key, x.wb.add_format({'border': 1, 'num_format': nf}))
        fm[key] = getattr(x, '_fmx_' + key)
    return fm

def grid(x, s, r0, c0, heads, rows):
    """Header at zero-based row r0; data below. Plain numbers are inputs, text is a label, F(...) is a formula. Returns the Excel row of the first data row."""
    fm = _fm(x)
    s.set_row(r0, 34)
    for j, hd in enumerate(heads): s.write(r0, c0 + j, hd, x.H)
    for i, row in enumerate(rows):
        for j, v in enumerate(row):
            if isinstance(v, tuple) and v and v[0] == 'f': s.write_formula(r0 + 1 + i, c0 + j, v[1], fm[v[3]], pyv(v[2]))
            elif isinstance(v, (int, float, np.integer, np.floating)): s.write(r0 + 1 + i, c0 + j, pyv(v), x.IN)
            else: s.write(r0 + 1 + i, c0 + j, v, x.B)
    return r0 + 2

def kv(x, s, r0, c0, items):
    """Label and value pairs down a column: (label, value or F()). Returns the Excel row of the first pair."""
    fm = _fm(x)
    for i, (lab, v) in enumerate(items):
        s.write(r0 + i, c0, lab, x.H)
        if isinstance(v, tuple) and v and v[0] == 'f': s.write_formula(r0 + i, c0 + 1, v[1], fm[v[3]], pyv(v[2]))
        else: s.write(r0 + i, c0 + 1, pyv(v), x.IN)
    return r0 + 1

def new(outdir, fname, title, lines):
    x = WB(outdir, fname, title); x.steps(title, lines); return x
def cov(folder, *slugs):
    for s_ in slugs: COVERED[s_] = folder
