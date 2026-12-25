"""Finds text that Excel would cut off or break mid-word, and says how wide the column must be.
scan(path) -> list of (sheet, column number, needed width, description). Used by the width fixer (make_widths.py) and by tests/test_workbooks.py."""
import re, openpyxl
from openpyxl.utils import column_index_from_string

def _widths(ws):
    w = {}
    for k, d in ws.column_dimensions.items():
        lo = d.min or column_index_from_string(k); hi = d.max or lo
        for c in range(lo, hi + 1): w[c] = d.width if d.width else 8.43
    return w

def _num_len(v, nf):
    if not nf or nf == 'General': return 0          # General shrinks to fit
    m = re.search(r'0\.(0+)', nf); dec = len(m.group(1)) if m else 0
    s = ('{:,.%df}' % dec).format(v) if ',' in nf else ('%.' + str(dec) + 'f') % v
    if '%' in nf: s = ('%.' + str(dec) + 'f%%') % (v * 100)
    if '$' in nf: s = '$' + s
    return len(s)

def scan(path):
    wb = openpyxl.load_workbook(path); wv = openpyxl.load_workbook(path, data_only=True); out = []
    for ws in wb:
        if ws.sheet_state != 'visible': continue
        W = _widths(ws); merged = set()
        for mr in ws.merged_cells.ranges:
            for r in range(mr.min_row, mr.max_row + 1):
                for c in range(mr.min_col, mr.max_col + 1): merged.add((r, c))
        for row in ws.iter_rows():
            for c in row:
                v = c.value
                if v is None or (c.row, c.column) in merged: continue
                if c.font and c.font.sz and c.font.sz > 12: continue          # titles overflow to the right on purpose
                f = 1.12 if (c.font and c.font.b) else 1.0; w = W.get(c.column, 8.43)
                cv = wv[ws.title][c.coordinate].value
                if isinstance(v, str) and not v.startswith('='):
                    if c.alignment.wrap_text:
                        for word in v.replace('\n', ' ').split():
                            if len(word) * f > w - 1.0: out.append((ws.title, c.column, len(word) * f + 1.5, 'broken word %r' % word)); break
                    else:
                        need = len(v) * f + 1; avail = w; cc = c.column + 1
                        while avail < need and ws.cell(c.row, cc).value is None and (c.row, cc) not in merged and cc < c.column + 30: avail += W.get(cc, 8.43); cc += 1
                        if need > avail + 0.5: out.append((ws.title, c.column, need - (avail - w), 'clipped %r' % v[:30]))
                elif isinstance(cv, (int, float)) and not isinstance(cv, bool):
                    n = _num_len(cv, c.number_format)
                    if n and n + 1.5 > w: out.append((ws.title, c.column, n + 2.0, 'number %s' % cv))
                elif isinstance(cv, str) and isinstance(v, str) and v.startswith('=') and cv and not c.alignment.wrap_text:
                    need = len(cv) * f + 1; avail = w; cc = c.column + 1
                    while avail < need and ws.cell(c.row, cc).value is None and cc < c.column + 30: avail += W.get(cc, 8.43); cc += 1
                    if need > avail + 0.5: out.append((ws.title, c.column, need - (avail - w), 'formula text %r' % cv[:30]))
    return out
