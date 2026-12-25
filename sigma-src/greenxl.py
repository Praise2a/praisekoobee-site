"""Helpers for the Green and Black workbooks: an Exercise tab built from declarative tables, built twice (blank for the learner, filled for the solution) so the charts, the
Solution and the Solution chart come from one definition. Calculated values are stored in the cells; no macros."""
import os
from xlkit import Kit, GOLD, INKC, GREY, RED

class Ans:
    """An answer cell: yellow and blank on the Exercise tab, filled on the solution copy."""
    def __init__(self, value, how='', fmt='2', f=None):
        # f: optional function of the 1-based Excel row that returns the formula (starting with '=') which calculates this answer from the Exercise data.
        self.value = value; self.how = how; self.fmt = fmt; self.f = f

class Tbl:
    def __init__(self, sheet, row, col, n, ncols): self.sheet, self.row, self.col, self.n, self.ncols = sheet, row, col, n, ncols
    def cell(self, ri, ci):
        from xlkit import _col
        return "'%s'!$%s$%d" % (self.sheet, _col(self.col + ci), self.row + ri + 1)
    def rng(self, ci, absolute=True):
        from xlkit import _col
        c = _col(self.col + ci); return "$%s$%d:$%s$%d" % (c, self.row + 1, c, self.row + self.n)
    def L(self, ci):
        from xlkit import _col
        return _col(self.col + ci)
    @property
    def r0(self): return self.row + 1
    def plain(self, ci):  # range without sheet name, for the chart helpers that take a sheet argument
        return self.rng(ci)

class XSheet:
    FMT = {'int': '#,##0', '1': '0.0', '2': '0.00', '3': '0.000', '4': '0.0000', 'pct': '0.0%', 'money': '$#,##0', 'text': '@'}
    def __init__(self, k, name, title, widths, fill, items, landscape=True):
        self.k, self.name, self.fill, self.items = k, name, fill, items; self.ws = k.sheet(name, title, widths, landscape=landscape); self.ws.set_margins(0.4, 0.4, 0.5, 0.5); self._f = {}
    def _yellow(self, fmt):
        if fmt not in self._f: self._f[fmt] = self.k.wb.add_format({'border': 1, 'bg_color': '#FFF4CC', 'num_format': self.FMT.get(fmt, fmt)})
        return self._f[fmt]
    def _plain(self, fmt):
        key = 'p' + str(fmt)
        if key not in self._f: self._f[key] = self.k.wb.add_format({'border': 1, 'num_format': self.FMT.get(fmt, fmt)}) if fmt else self.k.B
        return self._f[key]
    def note(self, row, col, text, ncols=6, height=30):
        self.ws.merge_range(row, col, row, col + ncols - 1, text, self.k.NOTE); self.ws.set_row(row, height)
    def table(self, row, col, title, headers, rows, label=None, fmts=None):
        """Writes a title, a header row and the rows. Cells that are Ans become yellow answer cells and are recorded as solution items. fmts: format per column for given numbers."""
        ws, k = self.ws, self.k; ws.write(row, col, title, k.H); [ws.write(row, col + j, '', k.H) for j in range(1, len(headers))]
        for j, h in enumerate(headers): ws.write(row + 1, col + j, h, k.H)
        for ri, r in enumerate(rows):
            for ci, v in enumerate(r):
                if isinstance(v, Ans):
                    if self.fill and v.f is not None: ws.write_formula(row + 2 + ri, col + ci, v.f(row + 3 + ri), self._yellow(v.fmt), v.value)
                    else: ws.write(row + 2 + ri, col + ci, v.value if self.fill else '', self._yellow(v.fmt))
                    if not self.fill and self.items is not None and (len(rows) <= 4 or ri == 0):
                        val = round(100 * v.value, 1) if v.fmt == 'pct' else (round(v.value, 4) if isinstance(v.value, float) else v.value); unit = ' (%)' if v.fmt == 'pct' else ''
                        self.items.append(('%s: %s, %s%s' % (title, r[0] if not isinstance(r[0], Ans) else ri + 1, headers[ci], unit) + (' (worked for the first row; every row follows the same rule, see Solution filled)' if len(rows) > 4 else '') if ci else '%s: %s' % (title, headers[ci]), val, v.how))
                else: ws.write(row + 2 + ri, col + ci, v, self._plain((fmts or {}).get(ci)))
        return Tbl(self.name, row + 2, col, len(rows), len(headers))
    def questions(self, row, col, title, qs):
        """qs: list of (question, Ans). Two columns, the question in column col and the answer in col+1."""
        rows = [[q, a] for q, a in qs]; t = self.table(row, col, title, ['Question', 'Your answer'], rows)
        if not self.fill and self.items is not None:
            n = len(qs); self.items[len(self.items) - n:] = [(q, (round(100 * a.value, 1) if a.fmt == 'pct' else (a.value if not isinstance(a.value, float) else round(a.value, 4))), a.how) for q, a in qs]
        return t
    def given(self, row, col, title, items):
        """Figures the questions state in words, written once as labelled given cells so no formula hides a typed number.
        items: list of (label, value, number format key or None). Returns the absolute cell reference of each value, in order."""
        ws, k = self.ws, self.k; ws.write(row, col, title, k.H); ws.write(row, col + 1, '', k.H)
        refs = []
        for i, (lab, v, fmt) in enumerate(items):
            ws.write(row + 1 + i, col, lab, k.B); ws.write(row + 1 + i, col + 1, v, self._plain(fmt))
            from xlkit import _col
            refs.append('$%s$%d' % (_col(col + 1), row + 2 + i))
        return refs
    def box(self, row, col, text, ncols=2, rows=6):
        self.ws.merge_range(row, col, row + 2, col + ncols - 1, text, self.k.W)
        self.ws.merge_range(row + 3, col, row + 2 + rows, col + ncols - 1, '', self.k.IN)

def build(k, make_exercise, make_charts, recommendation, title):
    """make_exercise(xs) lays out the tables on an XSheet and returns refs; make_charts(k, ws, refs, tag) draws charts on a chart sheet. Called for the Exercise (blank) and the solution copy (filled)."""
    items = []
    ex = XSheet(k, 'Exercise', 'Exercise: %s (new data). Write your answers in the yellow cells; white cells are given' % title, make_exercise.widths, False, items); refs = make_exercise(ex)
    ec = k.sheet('Exercise chart', 'Exercise chart: draws from your answers on the Exercise tab', {'A:Z': 9}); ec.set_margins(0.4, 0.4, 0.5, 0.5)
    ec.merge_range('A2:L2', 'The charts fill in as you type your answers on the Exercise tab.', k.NOTE); make_charts(k, ec, refs, 'Exercise')
    k.solution(items, recommendation)
    sx = XSheet(k, 'Solution filled', 'Solution: the Exercise tab filled in (the charts on Solution chart read this tab)', make_exercise.widths, True, None); srefs = make_exercise(sx)
    sc = k.sheet('Solution chart', 'Solution chart: the finished charts', {'A:Z': 9}); sc.set_margins(0.4, 0.4, 0.5, 0.5); make_charts(k, sc, srefs, 'Solution filled')
    return items
