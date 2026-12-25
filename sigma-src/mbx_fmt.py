"""Master workbooks only (file name starts with master-): readable number formats for unrounded values, and a print area per tab.
The stored values are not changed; only the display format and the print range."""
import copy
from xlsxwriter.worksheet import Worksheet
from xlsxwriter.workbook import Workbook
_ON = False

def _nf(v):
    a = abs(v)
    if a == 0 or float(v).is_integer(): return None
    if a >= 1000: return '#,##0.0'
    if a >= 100: return '0.00'
    if a >= 1: return '0.000'
    if a >= 0.01: return '0.0000'
    return '0.00E+00'

def _derive(ws, base, nf):
    wb = ws.workbook if hasattr(ws, 'workbook') else None
    cache = ws.__dict__.setdefault('_mbx_cache', {})
    key = (id(base), nf)
    if key in cache: return cache[key]
    book = ws.__dict__['_mbx_book']
    if base is None: f = book.add_format({'num_format': nf})
    else:
        f = copy.copy(base); f.xf_index = None; f.dxf_index = None; f.set_num_format(nf); book.formats.append(f)
    cache[key] = f; return f

def _is_general(fmt): return fmt is None or fmt.num_format in (0, 'General', '0')

def _labels(ws, rng):
    from xlsxwriter.utility import xl_cell_to_rowcol
    a, b = rng.replace('$', '').split(':'); r0, c0 = xl_cell_to_rowcol(a); r1, c1 = xl_cell_to_rowcol(b)
    t = ws.__dict__.get('_mbx_txt', {}); out = []
    for r in range(r0, r1 + 1):
        for c in range(c0, c1 + 1): out.append(str(t.get((r, c), '')))
    return out

def install():
    global _ON
    if _ON: return
    _ON = True
    on, of = Worksheet._write_number, Worksheet._write_formula
    def wn(self, row, col, number, cell_format=None):
        if self.__dict__.get('_mbx_book') is not None and isinstance(number, float) and _is_general(cell_format):
            nf = _nf(number)
            if nf: cell_format = _derive(self, cell_format, nf)
        return on(self, row, col, number, cell_format)
    def wf(self, row, col, formula, cell_format=None, value=0):
        if self.__dict__.get('_mbx_book') is not None and isinstance(value, float) and _is_general(cell_format):
            nf = _nf(value)
            if nf: cell_format = _derive(self, cell_format, nf)
        return of(self, row, col, formula, cell_format, value)
    os_ = Worksheet._write_string
    def wsr(self, row, col, string, cell_format=None):
        if self.__dict__.get('_mbx_book') is not None: self.__dict__.setdefault('_mbx_txt', {})[(row, col)] = string
        return os_(self, row, col, string, cell_format)
    Worksheet._write_string = wsr
    _wf0 = wf
    def wf2(self, row, col, formula, cell_format=None, value=0):
        if self.__dict__.get('_mbx_book') is not None and isinstance(value, str): self.__dict__.setdefault('_mbx_txt', {})[(row, col)] = value
        return _wf0(self, row, col, formula, cell_format, value)
    Worksheet._write_number = wn; Worksheet._write_formula = wf2
    import xlkit
    oc_ = xlkit.Kit.col_chart
    def col_chart(self, ws, anchor, title, sheet, cats, vals, name='Value', xt='', yt='', color=None, size=(560, 300), kind='column', yfmt=None, labels=True, ymin=None, ymax=None):
        from xlkit import GOLD
        color = color or GOLD
        if self.wb.filename and 'master-' in str(self.wb.filename) and kind == 'column':   # horizontal bars only in the Master workbooks
            w = self.wb.get_worksheet_by_name(sheet); labs = _labels(w, cats)
            if len(labs) > 10: labels = False
            if labs and (max(len(t) for t in labs) > 14 or len(labs) > 10 and any(not t.isdigit() and len(t) > 3 for t in labs)):
                kind = 'bar'; size = (max(size[0], 600), max(size[1], 60 + 34 * len(labs)))
                ch = oc_(self, ws, anchor, title, sheet, cats, vals, name, xt, yt, color, size, kind, yfmt, labels, ymin, ymax)
                va = {'name': yt, 'name_font': {'size': 10}, 'major_gridlines': {'visible': True, 'line': {'color': '#D9D9D9', 'width': 0.5}}}   # in a bar chart xlsxwriter's x axis is the value axis
                if yfmt: va['num_format'] = yfmt
                if ymin is not None: va['min'] = ymin
                if ymax is not None: va['max'] = ymax
                ch.set_x_axis(va)
                ch.set_y_axis({'name': xt, 'name_font': {'size': 10}, 'reverse': True, 'crossing': 'max', 'num_font': {'size': 10}, 'major_gridlines': {'visible': False}})
                return ch
        return oc_(self, ws, anchor, title, sheet, cats, vals, name, xt, yt, color, size, kind, yfmt, labels, ymin, ymax)
    xlkit.Kit.col_chart = col_chart
    oa = Workbook.add_worksheet
    def aw(self, name=None, worksheet_class=None):
        ws = oa(self, name, worksheet_class) if worksheet_class else oa(self, name)
        ws.__dict__['_mbx_book'] = self
        return ws
    Workbook.add_worksheet = aw
    oc = Workbook.close
    def cl(self):
        if self.filename and 'master-' in str(self.filename):
            for ws in self.worksheets():
                if ws.get_name() == 'Steps': continue
                last_row = ws.dim_rowmax if ws.dim_rowmax is not None else 0; last_col = ws.dim_colmax if ws.dim_colmax is not None else 0
                bottom = min(last_row, 49); right = last_col
                for ch in ws.charts:
                    r, c, chart = ch[0], ch[1], ch[2]
                    h = getattr(chart, 'height', 288) * getattr(chart, 'y_scale', 1); w = getattr(chart, 'width', 480) * getattr(chart, 'x_scale', 1)
                    bottom = max(bottom, r + int(h / 20) + 1); right = max(right, c + int(w / 64) + 1)
                ws.print_area(0, 0, bottom, right); ws.fit_to_pages(1, 1)
        return oc(self)
    Workbook.close = cl
