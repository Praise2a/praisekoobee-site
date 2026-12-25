"""Control chart Excel template: X-bar and R, X-bar and S, individuals and moving range, p, np, c, u, EWMA, CUSUM and short-run Z charts.
Type data in the yellow cells; limits (point by point, so they step with the sample size or area), signals and charts update.
Calculated values are saved beside the formulas so the file reads correctly in Protected View. No macros. Simulated example data."""
import xlpost  # installs the column width fixes
import math, re
import numpy as np
import xlsxwriter
import cclib as C

TPL_VER = '20261225-2'   # bumped at every publish: shown on How to use and added to download links as ?v=
LIMC = '#E02020'   # Minitab scheme: dark red limits
BLUEC = '#1F5FD0'; GREENC = '#2E8B3E'; FAILC = '#D62828'   # blue data, green centre line, red squares for failing points   # control limit colour (not the data black, centre line gold or signal red)
ROW0, NROWS = 28, 40          # first data row (1-based) and number of rows the formulas and charts cover
ROWN = ROW0 + NROWS - 1
PIC = [False]
EXN = {'Xbar-R': 25, 'Xbar-S': 25, 'I-MR': 30, 'p': 25, 'np': 25, 'c': 25, 'u': 25, 'EWMA': 35, 'CUSUM': 35, 'Short-run': 30}
CHART_ROWS = [NROWS]     # the chart ranges cover this many rows; the picture build sets it to the example length because LibreOffice draws #N/A as zero (Excel skips it)
FLAT_TABS = ('I-MR', 'c', 'np', 'Short-run', 'All 8 rules', 'CUSUM')   # limits that cannot step because their inputs are constant by construction
ZONEC = '#6B665B'
INK, GOLD, GREY, RED = '#2B2722', '#B58B3F', '#7A7468', '#C0392B'
CONST = lambda col, nref: 'INDEX(Constants!$%s$5:$%s$28,%s-1)' % (col, col, nref)

def L(i):
    s = ''; i += 1
    while i: i, r = divmod(i - 1, 26); s = chr(65 + r) + s
    return s

def CLNAME(title):
    t = title.lower()
    for key, nm in (('individuals', 'X-bar'), ('moving range', 'MR-bar'), ('x-bar', 'X-bar'), ('r chart', 'R-bar'), ('s chart', 'S-bar'), ('individuals', 'Mean'), ('moving range', 'MR-bar'), ('np chart', 'np-bar'), ('p chart', 'p-bar'), ('c chart', 'c-bar'), ('u chart', 'u-bar'), ('ewma', 'Target'), ('short-run', 'CL')):
        if key in t: return nm
    return 'CL'

class Book:
    def __init__(self, path):
        self.wb = wb = xlsxwriter.Workbook(path, {'use_future_functions': True})
        f = lambda **k: wb.add_format(dict({'font_name': 'Calibri', 'font_size': 10, 'valign': 'top', 'border': 1, 'border_color': '#BDB6A8'}, **k))
        self.F = dict(t=wb.add_format({'bold': True, 'font_size': 15, 'font_name': 'Calibri'}), n=wb.add_format({'italic': True, 'font_size': 10, 'font_name': 'Calibri', 'font_color': '#555555', 'text_wrap': True, 'valign': 'top'}),
                      h=f(bold=True, bg_color='#2B2722', font_color='#F4EEDF', align='center', text_wrap=True, valign='vcenter'), inp=f(bg_color='#FFF4CC', num_format='0.000'), inpi=f(bg_color='#FFF4CC', num_format='0'),
                      c3=f(num_format='0.000'), ci0=f(num_format='0;-0;;@'), c4=f(num_format='0.0000'), ci=f(num_format='0'), tx=f(align='center', font_color='#C0392B', bold=True), lab=f(bold=True, bg_color='#E8DCC0'),
                      agg=f(bold=True, num_format='0.0000', bg_color='#F1EDE3'), par=f(bg_color='#FFF4CC', num_format='0.00', bold=True), plain=wb.add_format({'font_name': 'Calibri', 'font_size': 10, 'text_wrap': True, 'valign': 'top'}),
                      bold=wb.add_format({'font_name': 'Calibri', 'font_size': 10, 'bold': True, 'valign': 'top', 'align': 'center'}))
        self.hw = wb.add_worksheet('How to use'); self.hw.activate()   # first sheet, opens first
        self.nel = wb.add_worksheet('Nelson rules')   # second tab, right after How to use
        self.calc = wb.add_worksheet('Calc'); self.calc.hide(); self.calc.set_landscape(); self.cc = 0; self.nch = {}; self.rc = {}
    def tab(self, name, title, note, ncols):
        CHART_ROWS[0] = EXN.get(name, NROWS) if PIC[0] else NROWS
        ws = self.wb.add_worksheet(name); ws.set_landscape(); ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2)
        if name in ('EWMA', 'CUSUM'): note += ' No run rules are applied here: each plotted point carries the weight of the points before it, so the false alarm rates behind the rules do not hold.'
        elif name in ('p', 'np', 'u'): note += ' Tests for special causes are switched on or off in J4 to Q4 (1 = on; rules 1 to 4 on to start). The tests were built for fixed limits, so when the limits step with sample size the z column measures each point in sigma units for its own sample. That is our choice, not a published standard.'
        elif name != 'All 8 rules': note += ' Tests for special causes are switched on or off in J4 to Q4 (1 = on; rules 1 to 4 on to start); rules 5 to 8 are for the X-bar, individuals and short-run charts.'
        if name in ('Xbar-R', 'Xbar-S', 'p', 'np', 'u', 'EWMA'): note += ' The labels at the right of each chart show the limits and centre line of the last sample, and they update when you type new data.'
        ws.write('A1', title, self.F['t']); ws.merge_range(1, 0, 1, max(ncols, 8) - 1, note, self.F['n']); ws.set_row(1, 58); return ws
    @staticmethod
    def _cache(vals): return [vals[i] if i < len(vals) and vals[i] is not None else None for i in range(CHART_ROWS[0])]
    @staticmethod
    def _sigcache(v, u, l):
        out = []
        for i in range(CHART_ROWS[0]):
            x = v[i] if i < len(v) else None
            out.append(x if x is not None and ((u[i] is not None and x > u[i]) or (l[i] is not None and x < l[i])) else None)
        return out
    def _col(self, header, xs=None, ys=None, formulas=None):
        """Write one Calc column pair; returns (range, cached) for x and y."""
        pass
    def _write(self, header, entries):
        """entries: list of (value_or_formula, cached). Returns the Calc range."""
        c = self.cc; self.cc += 1; cl = L(c); self.calc.write(0, c, header)
        for i, (fm, cv) in enumerate(entries):
            if isinstance(fm, str): self.calc.write_formula(1 + i, c, fm, None, cv)
            else: self.calc.write_number(1 + i, c, fm)
        return "='Calc'!$%s$2:$%s$%d" % (cl, cl, len(entries) + 1), [cv for _f, cv in entries]
    def _span(self, vals):
        n = CHART_ROWS[0]; idx = list(range(n))
        if PIC[0]:   # pictures only: LibreOffice draws #N/A as zero, so trim blanks at either end of the series
            ok = [i for i in idx if i < len(vals) and vals[i] is not None]; idx = list(range(ok[0], ok[-1] + 1))
        return idx
    def _lastcell(self, tab, col, i0, i1, vals):
        """A Calc cell holding the last used sample number of a tab column (0 if none): unused rows clamp their x to it, so a stray x value can never stretch the axis."""
        r0, r1 = ROW0 + i0, ROW0 + i1
        rg = "'%s'!%s%d:%s%d" % (tab, col, r0, col, r1)
        used = [i for i in range(i0, i1 + 1) if i < len(vals) and vals[i] is not None]
        rr, _cc = self._write('%s %s last' % (tab, col), [("=IFERROR(MATCH(9.99E+307,%s)%s,0)" % (rg, ('+%d' % i0) if i0 else ''), (used[-1] + 1) if used else 0)])
        return rr.split('!')[1].split(':')[0], (used[-1] + 1) if used else 0
    def xy(self, tab, col, vals, step, span=None, flat=False):
        idx = self._span(vals) if span is None else list(range(span[0], span[1] + 1)); xs, ys = [], []
        if flat:   # a limit or centre line that is constant by construction: just its two end points, taken from the last used row
            rg = "'%s'!%s%d:%s%d" % (tab, col, ROW0 + idx[0], col, ROW0 + idx[-1])
            used = [v for v in vals[idx[0]:idx[-1] + 1] if v is not None]; last = used[-1] if used else '#N/A'
            if PIC[0]: x2 = (idx[-1] + 1.5, idx[-1] + 1.5)
            else: lc, lv = self._lastcell(tab, col, idx[0], idx[-1], vals); x2 = ("=MIN(%s,'Calc'!%s+0.5)" % (idx[-1] + 1.5, lc), min(idx[-1] + 1.5, lv + 0.5))
            first = next((i for i in idx if i < len(vals) and vals[i] is not None), idx[0])
            xs = [(first + 0.5, first + 0.5), x2]; f = '=IFERROR(LOOKUP(9.99E+307,%s),NA())' % rg
            xr, xc = self._write('%s %s x' % (tab, col), xs); yr, yc = self._write('%s %s y' % (tab, col), [(f, last), (f, last)])
            return xr, xc, yr, yc
        if not PIC[0]: lc, lv = self._lastcell(tab, col, idx[0], idx[-1], vals)
        for i in idx:
            r = ROW0 + i; v = vals[i] if i < len(vals) and vals[i] is not None else '#N/A'
            f = "=IF(ISNUMBER('%s'!%s%d),'%s'!%s%d,NA())" % (tab, col, r, tab, col, r)
            for dx in ((-0.5, 0.5) if step else (0,)):
                xs.append((i + 1 + dx, i + 1 + dx) if PIC[0] else ("=MIN(%s,'Calc'!%s%s)" % (i + 1 + dx, lc, '+0.5' if step else ''), min(i + 1 + dx, lv + (0.5 if step else 0)))); ys.append((f, v))
        xr, xc = self._write('%s %s x' % (tab, col), xs); yr, yc = self._write('%s %s y' % (tab, col), ys)
        return xr, xc, yr, yc
    def signal_xy(self, tab, vc, uc, lc, v, u, l, span=None, cl=None, side='up'):   # cl = (column letter, values); side 'up' keeps points at or above the centre line, 'dn' those below it
        xs, ys = [], []
        rng_ = range(CHART_ROWS[0]) if span is None else range(span[0], span[1] + 1)
        if not PIC[0]: lcell, lv = self._lastcell(tab, vc, rng_[0], rng_[-1], v)
        for i in rng_:
            r = ROW0 + i; vi = v[i] if i < len(v) else None
            hit = vi is not None and ((u[i] is not None and vi > u[i]) or (l[i] is not None and vi < l[i]))
            q = lambda col: "'%s'!%s%d" % (tab, col, r)
            cli = cl[1][i] if cl and i < len(cl[1]) else None
            hit = hit and ((side == 'up' and (cli is None or vi >= cli)) or (side == 'dn' and cli is not None and vi < cli))
            if cl: sidec = ',ISNUMBER(%s)' % q(cl[0]); cond = '%s%s%s' % ('AND(' if True else '', 'OR(%s>%s,%s<%s),%s%s%s)' % (q(vc), q(uc), q(vc), q(lc), q(vc), '>=' if side == 'up' else '<', q(cl[0])), '')
            else: sidec = ''; cond = 'OR(%s>%s,%s<%s)' % (q(vc), q(uc), q(vc), q(lc)) if side == 'up' else 'FALSE'
            fm = '=IF(AND(ISNUMBER(%s),ISNUMBER(%s),ISNUMBER(%s)%s),IF(%s,%s,NA()),NA())' % (q(vc), q(uc), q(lc), sidec, cond, q(vc))
            if PIC[0]: fm = fm.replace('NA()', '-1E+9')   # pictures only: push the unused cells off the fixed axis
            xs.append((i + 1, i + 1) if PIC[0] else ("=MIN(%d,'Calc'!%s)" % (i + 1, lcell), min(i + 1, lv))); ys.append((fm, vi if hit else '#N/A'))
        xr, xc = self._write('%s signal x' % tab, xs); yr, yc = self._write('%s signal %s' % (tab, vc), ys)
        return xr, xc, yr, yc
    def rule_xy(self, tab, vc, rc, vals, texts, span=None, cl=None, side='up'):
        xs, ys = [], []
        rng_ = range(CHART_ROWS[0]) if span is None else range(span[0], span[1] + 1)
        if not PIC[0]: lc, lv = self._lastcell(tab, vc, rng_[0], rng_[-1], vals)
        for i in rng_:
            r = ROW0 + i; vi = vals[i] if i < len(vals) else None; ti = texts[i] if i < len(texts) else ''
            hit = vi is not None and ti not in ('', '1')
            cli = cl[1][i] if cl and i < len(cl[1]) else None
            hit = hit and ((side == 'up' and (cli is None or vi >= cli)) or (side == 'dn' and cli is not None and vi < cli))
            if cl: sidec = ',ISNUMBER(\'%s\'!%s%d),\'%s\'!%s%d%s\'%s\'!%s%d' % (tab, cl[0], r, tab, vc, r, '>=' if side == 'up' else '<', tab, cl[0], r)
            else: sidec = '' if side == 'up' else ',FALSE'
            fm = '=IF(AND(ISNUMBER(\'%s\'!%s%d),LEN(\'%s\'!%s%d)>0,\'%s\'!%s%d<>"1"%s),\'%s\'!%s%d,NA())' % (tab, vc, r, tab, rc, r, tab, rc, r, sidec, tab, vc, r)
            if PIC[0]: fm = fm.replace('NA()', '-1E+9')
            xs.append((i + 1, i + 1) if PIC[0] else ("=MIN(%d,'Calc'!%s)" % (i + 1, lc), min(i + 1, lv))); ys.append((fm, vi if hit else '#N/A'))
        xr, xc = self._write('%s rule x' % tab, xs); yr, yc = self._write('%s rule %s' % (tab, rc), ys)
        return xr, xc, yr, yc
    def end_label_text(self, tab, col, vals, label, span=None, pct=False, mag=None):
        """The end label as a Calc cell that builds the text from the last used row of the column, e.g. 'UCL = 50.92', so the label follows the data without macros."""
        i0, i1 = (0, CHART_ROWS[0] - 1) if span is None else span
        used = [v for v in vals[i0:i1 + 1] if v is not None]; a = max(abs(v) for v in used) if used else 1
        if mag: a = mag
        d = 2 if (a >= 10 or pct) else (3 if a >= 1 else 4)
        fx = ('0.' + '0' * d + '%') if pct else ('0.' + '0' * d)
        rg = "'%s'!%s%d:%s%d" % (tab, col, ROW0 + i0, col, ROW0 + i1)
        last = used[-1] if used else 0
        cached = '%s = %s' % (label, ('%.' + str(d) + 'f%%') % (last * 100) if pct else ('%.' + str(d) + 'f') % last)
        rr, _c = self._write('%s %s text' % (tab, col), [('=IFERROR("%s = "&TEXT(LOOKUP(9.99E+307,%s),"%s"),"%s")' % (label, rg, fx, label), cached)])
        return "='Calc'!" + rr.split('!')[1].split(':')[0], [cached]
    def end_label(self, tab, col, vals, span=None):
        """One point at the right-hand edge, level with the last value of a limit line; its data label carries the line's name."""
        i0, i1 = (0, CHART_ROWS[0] - 1) if span is None else span
        last = [v for v in vals[i0:i1 + 1] if v is not None][-1]
        xr, xc = self._write('%s %s label x' % (tab, col), [(i1 + 1.5, i1 + 1.5) if PIC[0] else ("='Calc'!%s+1.5" % self._lastcell(tab, col, i0, i1, vals)[0], self._lastcell(tab, col, i0, i1, vals)[1] + 1.5)])
        yr, yc = self._write('%s %s label y' % (tab, col), [("=IFERROR(LOOKUP(9.99E+307,'%s'!%s%d:%s%d),NA())" % (tab, col, ROW0 + i0, col, ROW0 + i1), last)])
        return xr, xc, yr, yc
    @staticmethod
    def _nice(lo, hi, zero, whole=False):
        if zero: lo = 0.0
        span = (hi - lo) or 1.0; raw = span / 5; mag = 10 ** math.floor(math.log10(raw))
        step = next(m * mag for m in ((1, 2, 5, 10) if whole else (1, 2, 2.5, 5, 10)) if m * mag >= raw)
        if whole: step = max(1.0, step)
        return (0.0 if zero else math.floor(lo / step) * step), math.ceil(hi / step) * step, step
    def chart(self, ws, anchor, tab, title, series, signal=None, size=(720, 380), yfmt='General', ytitle='', cat='A', xtitle='Sample number', rules=None, span=None, pos=None, label_col=None, yaxis=None, signame=None, xmax=None):
        ch = self.wb.add_chart({'type': 'scatter', 'subtype': 'straight_with_markers'}); n = CHART_ROWS[0] if span is None else span[1] + 1; x0 = 0 if span is None else span[0]
        _add = ch.add_series
        def _clean(d):   # cached #N/A cells must be left out of the chart cache (xlsxwriter would store them as 0 and Protected View would plot them)
            for k in ('values_data', 'categories_data'):
                if k in d: d[k] = [v if isinstance(v, (int, float)) and not isinstance(v, bool) else None for v in d[k]]
            return _add(d)
        ch.add_series = _clean
        zero = ytitle in ('Range', 'Standard deviation', 'Moving range', 'Number defective', 'Defects', 'Proportion defective', 'Defects per unit area', 'Cumulative sum (sigma units)')
        drop = []; k = 0
        LBL = {}
        lc_ = label_col or (rules[0] if rules else None)
        if lc_:   # point labels read from the Rules broken cells (Excel shows them; empty points show nothing)
            LBL = {'data_labels': {'custom': [{'value': "='%s'!$%s$%d" % (tab, lc_, ROW0 + i)} for i in (range(CHART_ROWS[0]) if span is None else range(span[0], span[1] + 1))], 'position': 'above', 'font': {'size': 9, 'bold': True, 'color': FAILC}}}
        for nm, col, vals, colr, style in series:
            alt = (style == 'main' and colr == '#4E7D4E')   # second data line (C-): hollow diamonds, so it stays visible where it lies on top of the first
            if style == 'dash': colr = LIMC   # control limits: solid, connected, own colour, thinner than the data
            if style == 'main' and colr == INK: colr = BLUEC
            if style == 'main' and colr == '#4E7D4E': colr = '#7B4FB5'
            if style == 'solid': colr = GREENC
            xr, xc, yr, yc = self.xy(tab, col, vals, step=(style != 'main'), span=span, flat=(style in ('solid', 'zone') or (style == 'dash' and tab in FLAT_TABS)) and len(set(v for v in vals if v is not None)) <= 1)
            ch.add_series({'name': nm, 'categories': xr, 'categories_data': xc, 'values': yr, 'values_data': yc, 'line': {'color': ZONEC if style == 'zone' else colr, 'width': 1.5 if style == 'main' else 1.0, 'dash_type': 'round_dot' if style == 'zone' else 'solid'},
                           'marker': ({'type': 'diamond', 'size': 9, 'fill': {'none': True}, 'border': {'color': colr, 'width': 1.25}} if alt else {'type': 'circle', 'size': 5, 'fill': {'color': colr}, 'border': {'color': colr}}) if style == 'main' else {'type': 'none'}}); k += 1
            if style != 'main':
                drop.append(k - 1)
                xr, xc, yr, yc = self.end_label(tab, col, vals, span=span)
                nref, ncache = self.end_label_text(tab, col, vals, nm.replace('s', '\u03c3') if style == 'zone' else (CLNAME(title) if style == 'solid' else nm), span=span, pct='%' in yfmt, mag=max([abs(v) for _n, _c, vv, _k, _s in series if _s in ('solid', 'dash') for v in (vv if span is None else vv[span[0]:span[1] + 1]) if v is not None] or [1]))
                ch.add_series({'name': nref or (nm + ' label'), **({'name_data': ncache} if nref else {}), 'categories': xr, 'categories_data': xc, 'values': yr, 'values_data': yc, 'line': {'none': True}, 'marker': {'type': 'none'},
                               'data_labels': {'series_name': True, 'value': False, 'position': 'right', 'font': {'size': 8 if style == 'zone' else 9, 'bold': style != 'zone', 'color': colr if colr not in (GREY, '#9C9585') else '#4A463F'}}}); drop.append(k); k += 1
        clser = next(((col, vals) for nm, col, vals, colr, style in series if style == 'solid'), None)
        sides = ('up', 'dn') if clser else ('up',)
        MK = {'type': 'square', 'size': 6, 'fill': {'color': FAILC}, 'border': {'color': '#7A0000', 'width': 0.75}}
        def lbl(side):   # the number sits above a point on or over the centre line and below one under it, away from the lines
            if not LBL: return {}
            return {'data_labels': dict(LBL['data_labels'], position='above' if side == 'up' else 'below')}
        if signal:
            vc, uc, lc, v, u, l = signal
            for side in sides:
                xr, xc, yr, yc = self.signal_xy(tab, vc, uc, lc, v, u, l, span=span, cl=clser, side=side)
                if side == 'dn': drop.append(len(ch.series))
                ch.add_series({'name': (signame or 'Fails a test (number = rule)') if side == 'up' else 'Fails a test, below the centre line', 'categories': xr, 'categories_data': xc, 'values': yr, 'values_data': yc, 'line': {'none': True}, 'marker': MK, **lbl(side)})
        if rules:   # (rules column letter, value column letter, values, cached rule text): other rules than a point beyond a limit
            rc, vc, vv, tx = rules
            for side in sides:
                xr, xc, yr, yc = self.rule_xy(tab, vc, rc, vv, tx, span=span, cl=clser, side=side)
                drop.append(len(ch.series)) if (signal or side == 'dn') else None   # all failing points are red squares: one legend entry
                ch.add_series({'name': 'Fails another test (number = rule)' if side == 'up' else 'Fails another test, below the centre line', 'categories': xr, 'categories_data': xc, 'values': yr, 'values_data': yc, 'line': {'none': True}, 'marker': MK, **lbl(side)})
        if not PIC[0] and yaxis is None:   # headroom: two invisible points a little above the highest and below the lowest value drawn, so the rule numbers are never cut off; Excel's own scaling then leaves room
            cols_ = [c_ for _n, c_, _v, _k, _s in series]; i0_, i1_ = (0, CHART_ROWS[0] - 1) if span is None else span
            rgs = ','.join("'%s'!%s%d:%s%d" % (tab, c_, ROW0 + i0_, c_, ROW0 + i1_) for c_ in cols_)
            allv_ = [float(x) for _n, _c, vv, _k, _s in series for x in vv[i0_:i1_ + 1] if x is not None]
            mx, mn = max(allv_), min(allv_); pad = 0.05 * ((mx - mn) or 1.0)
            ys_ = [('=MAX(%s)+0.05*(MAX(%s)-MIN(%s))' % (rgs, rgs, rgs), mx + pad)] + ([] if zero else [('=MIN(%s)-0.05*(MAX(%s)-MIN(%s))' % (rgs, rgs, rgs), mn - pad)])
            xr_, xc_ = self._write('%s headroom x' % tab, [(i0_ + 1, i0_ + 1)] * len(ys_)); yr_, yc_ = self._write('%s headroom y' % tab, ys_)
            drop.append(len(ch.series)); ch.add_series({'name': 'headroom', 'categories': xr_, 'categories_data': xc_, 'values': yr_, 'values_data': yc_, 'line': {'none': True}, 'marker': {'type': 'none'}})
        ch.show_blanks_as('gap'); ch.show_na_as_empty_cell(); ch.set_title({'name': title, 'name_font': {'size': 12}})
        ch.set_x_axis({'name': xtitle, 'name_font': {'size': 9}, 'num_font': {'size': 9}, 'min': x0, **({'max': n + 0.5} if PIC[0] else ({'max': xmax} if xmax else {})), 'major_unit': 5, 'major_gridlines': {'visible': False}, 'label_position': 'low'})
        ya = {'min': 0} if zero else {}
        if PIC[0]:   # pictures only: fix round axis values (LibreOffice drags the axis to zero for #N/A cells; Excel does not)
            allv = [float(x) for _n, _c, vv, _k, _s in series for x in (vv if span is None else vv[span[0]:span[1] + 1]) if x is not None and _s != 'zone']
            _pd = 0.05 * ((max(allv) - min(allv)) or 1.0); lo, hi, st = self._nice(min(allv) - (0 if zero else _pd), max(allv) + _pd, zero, yfmt == '0'); ya = {'min': lo, 'max': hi, 'major_unit': st}
        if yaxis: ya = {'min': yaxis[0], 'max': yaxis[1], 'major_unit': yaxis[2]}
        ch.set_y_axis(dict(ya, **{'name': ytitle, 'name_font': {'size': 9}, 'num_font': {'size': 9}, 'num_format': yfmt, 'major_gridlines': {'visible': True, 'line': {'color': '#D9D9D9', 'width': 0.5}}}))
        ch.set_legend({'position': 'bottom', 'font': {'size': 9}, 'delete_series': drop})
        ch.set_plotarea({'layout': {'x': 0.085, 'y': 0.12, 'width': 0.80, 'height': 0.62}}); ch.set_size({'width': size[0], 'height': size[1]})
        j = self.nch.get(tab, 0); self.nch[tab] = j + 1
        ws.insert_chart('A6', ch, {'x_offset': pos[0] if pos else 4 + j * (size[0] + 16), 'y_offset': pos[1] if pos else 4})

def fill(bk, ws, tab, ins, cols, aggs=()):
    """ins: list of (key, header, fmt, values). cols: list of (key, header, formula, values, fmt). Formula tokens: [key] same-row cell, <key> whole data column, {r} row, {r7} row minus 7."""
    F = bk.F; letters = {}
    for j, (k, *_x) in enumerate(ins + [(c[0],) for c in cols]): letters[k] = L(j)
    def sub(fm, r):
        fm = re.sub(r'\{(\w+):(\d+):(\d+)\}', lambda m: '%s%d:%s%d' % (letters[m.group(1)], r - int(m.group(2)), letters[m.group(1)], r - int(m.group(3))), fm)
        fm = re.sub(r'\[(\w+)-(\d+)\]', lambda m: '%s%d' % (letters[m.group(1)], r - int(m.group(2))), fm)
        fm = re.sub(r'\[(\w+)\]', lambda m: '%s%d' % (letters[m.group(1)], r), fm)
        fm = re.sub(r'<(\w+)>', lambda m: '$%s$%d:$%s$%d' % (letters[m.group(1)], ROW0, letters[m.group(1)], ROWN), fm)
        return fm.replace('{r}', str(r)).replace('{r7}', str(r - 7))
    ws.set_row(ROW0 - 2, 34)
    for j, (k, h, fk, vals) in enumerate(ins): ws.write(ROW0 - 2, j, h, F['h']); ws.set_column(j, j, 9)
    for j, (k, h, fm, vals, fk) in enumerate(cols): ws.write(ROW0 - 2, len(ins) + j, h, F['h']); ws.set_column(len(ins) + j, len(ins) + j, 10)
    for i in range(NROWS):
        r = ROW0 + i
        for j, (k, h, fk, vals) in enumerate(ins):
            v = vals[i] if i < len(vals) else None
            if v is None: ws.write_blank(r - 1, j, None, F[fk])
            else: ws.write(r - 1, j, v, F[fk])
        for j, (k, h, fm, vals, fk) in enumerate(cols):
            v = vals[i] if i < len(vals) and vals[i] is not None else ''
            f_ = fm if isinstance(fm, str) else fm(i, r)
            ws.write_formula(r - 1, len(ins) + j, sub(f_, r), F[fk], v)
    for cell, label, fm, val in aggs:
        a = ws.write(cell.replace('?', '3') if False else cell, label, F['lab']) if False else None
    return letters, sub

def agg(bk, ws, letters, sub, items):
    """items: (label, formula, value, fmt) placed in slots A, C, E, G (each two columns wide): label on row 3, value on row 4. Refer to a slot as $A$4, $C$4, ..."""
    for k, (label, fm, val, fk) in enumerate(items):
        c = 2 * k; ws.merge_range(2, c, 2, c + 1, label, bk.F['lab']); ws.merge_range(3, c, 3, c + 1, '', bk.F[fk]); ws.write_formula(3, c, sub(fm, ROW0), bk.F[fk], val)

def sig_col(v, u, l): return ['' if x is None else ('SIGNAL' if (x > a or x < b) else '') for x, a, b in zip(v, u, l)]
def run_col(v, cl):
    out = []
    for i in range(len(v)):
        w = v[i - 7:i + 1] if i >= 7 else None
        out.append('' if not w or any(x is None for x in w) else ('RUN' if all(x > cl for x in w) or all(x < cl for x in w) else ''))
    return out
def run_f(valkey, clref):
    return lambda i, r: '=""' if i < 7 else '=IF(COUNT([%s]%s)=8,IF(OR(COUNTIF(%s,">"&%s)=8,COUNTIF(%s,"<"&%s)=8),"RUN",""),"")' % (valkey, '', '#R#', clref, '#R#', clref)

def runfm(key, clref):
    """Eight-in-a-row test on column `key` against the centre line cell `clref`."""
    def f(i, r):
        if i < 7: return '=""'
        rg = '#%s#' % key
        return '=IF(COUNT(%s)=8,IF(OR(COUNTIF(%s,">"&%s)=8,COUNTIF(%s,"<"&%s)=8),"RUN",""),"")' % (rg, rg, clref, rg, clref)
    return f

def scenario(bk):
    """Tab 11: one simulated furnace-temperature process in which all eight tests for special causes appear, in four stretches."""
    global ROW0, NROWS, ROWN
    import scen8
    seq, cl, sg, marks = scen8.build(1); ok, rep = scen8.audit(seq, cl, sg, marks); assert ok, rep
    N = len(seq); old = (ROW0, NROWS, ROWN); ROW0, NROWS = 48, N; ROWN = ROW0 + N - 1; EXN['All 8 rules'] = N
    F = bk.F; tab = 'All 8 rules'
    try:
        ws = bk.tab(tab, 'All eight tests for special causes in one process (simulated)', 'Furnace outlet temperature, one reading a shift. The centre line and sigma come from the first 30 readings only, so the events that follow do not move the limits. Each stretch of the chart carries one or two events; the table says what happened. A reading can break more than one rule, and every rule it breaks is listed. Rules 1 to 8 are all switched on here (cells J4 to Q4).', 18)
        mrs = [None] + [abs(seq[i] - seq[i - 1]) for i in range(1, N)]
        ins = [('g', 'Sample', 'inpi', list(range(1, N + 1))), ('x', 'Reading (C)', 'inp', seq)]
        cols = [('mr', 'Moving range', '=IF(AND(ISNUMBER([x]),ISNUMBER([x-1])),ABS([x]-[x-1]),"")', mrs, 'c3'), ('ce', 'CL', '=IF(ISNUMBER([x]),$A$4,"")', [cl] * N, 'c3'),
                ('ue', 'UCL (+3 sigma)', '=IF(ISNUMBER([x]),$A$4+3*$C$4,"")', [cl + 3 * sg] * N, 'c3'), ('le', 'LCL (-3 sigma)', '=IF(ISNUMBER([x]),$A$4-3*$C$4,"")', [cl - 3 * sg] * N, 'c3'),
                ('p2', '+2 sigma', '=IF(ISNUMBER([x]),$A$4+2*$C$4,"")', [cl + 2 * sg] * N, 'c3'), ('p1', '+1 sigma', '=IF(ISNUMBER([x]),$A$4+$C$4,"")', [cl + sg] * N, 'c3'),
                ('m1', '-1 sigma', '=IF(ISNUMBER([x]),$A$4-$C$4,"")', [cl - sg] * N, 'c3'), ('m2', '-2 sigma', '=IF(ISNUMBER([x]),$A$4-2*$C$4,"")', [cl - 2 * sg] * N, 'c3')]
        lt, sub = fill_run(bk, ws, tab, ins, cols, rules=[('x', 'x', 'ce', 'ue', 8, seq, [cl] * N, [cl + 3 * sg] * N)], on=tuple(range(1, 9)))
        agg(bk, ws, lt, sub, [('Centre line (first 30)', '=AVERAGE(B%d:B%d)' % (ROW0, ROW0 + 29), cl, 'agg'), ('Sigma (first 30)', '=AVERAGE(C%d:C%d)/1.128' % (ROW0 + 1, ROW0 + 29), sg, 'agg')])
        ncol = 17   # past the switch cells in J4 to Q4, so every switch sits over a column of the same width
        ws.set_column(12, 16, 10)
        ws.write(ROW0 - 2, ncol, 'Event', F['h']); ws.write(ROW0 - 2, ncol + 1, 'What happened', F['h']); ws.set_column(ncol, ncol, 7); ws.set_column(ncol + 1, ncol + 1, 70)
        for name, rule, note, s, e in marks:
            for n in range(s, e + 1): ws.write(ROW0 - 1 + n - 1, ncol, name, F['bold'])
            ws.write(ROW0 - 1 + s - 1, ncol + 1, 'Rule %d. %s' % (rule, note), F['plain'])
        ws.write(ROW0 - 1, ncol + 1, 'Samples 1 to 30: baseline. These set the centre line and sigma; no rule is broken.', F['plain'])
        spans = [(0, 44, 'Stretch 1: samples 1 to 45. Baseline, then events A and B'), (45, 74, 'Stretch 2: samples 46 to 75. Events C, D and E'), (75, 104, 'Stretch 3: samples 76 to 105. Events F and G'), (105, N - 1, 'Stretch 4: samples 106 to %d. Event H' % N)]
        for j, (i0, i1, title) in enumerate(spans):
            series = [('Reading', lt['x'], seq, INK, 'main'), ('UCL', lt['ue'], [cl + 3 * sg] * N, GREY, 'dash'), ('CL', lt['ce'], [cl] * N, GOLD, 'solid'), ('LCL', lt['le'], [cl - 3 * sg] * N, GREY, 'dash'),
                      ('+2s', lt['p2'], [cl + 2 * sg] * N, '#9C9585', 'zone'), ('+1s', lt['p1'], [cl + sg] * N, '#9C9585', 'zone'), ('-1s', lt['m1'], [cl - sg] * N, '#9C9585', 'zone'), ('-2s', lt['m2'], [cl - 2 * sg] * N, '#9C9585', 'zone')]
            bk.chart(ws, 'A6', tab, title, series, signal=(lt['x'], lt['ue'], lt['le'], seq, [cl + 3 * sg] * N, [cl - 3 * sg] * N), yfmt='0', ytitle='Temperature (C)', rules=(lt['rlx'], lt['x'], seq, bk.rc[(tab, 'x')]), span=(i0, i1), pos=(4 + (j % 2) * 736, 4 + (j // 2) * 388), label_col=lt['rlx'], yaxis=(633, 648, 3))
    finally:
        ROW0, NROWS, ROWN = old


NEL_DATA = [   # typed values in sigma units, one picture per rule; the last point of the pattern is the one that fails
    (1, [0.3, -0.5, 0.8, -0.2, 0.4, -0.9, 0.1, 0.6, -0.4, 3.6, 0.2, -0.6]),
    (2, [0.4, -0.6, 0.2, -0.8, 0.5, 0.9, 0.3, 1.1, 0.6, 0.4, 0.8, 0.7, 1.0]),
    (3, [0.2, -0.4, 0.5, -0.1, -1.2, -0.7, -0.1, 0.5, 1.0, 1.6]),
    (4, [0.9, -0.8, 0.7, -0.9, 0.8, -0.7, 0.9, -0.8, 0.6, -0.9, 0.7, -0.8, 0.9, -0.7]),
    (5, [0.3, -0.5, 0.4, 2.4, 0.6, 2.3, -0.2, 0.5]),
    (6, [0.2, -0.4, 1.4, 1.6, 0.4, 1.3, 1.5, 0.3]),
    (7, [0.3, -0.4, 0.5, 0.2, 0.6, -0.5, -0.2, 0.3, 0.4, -0.6, 0.1, 0.2, 0.5, -0.4, 0.3]),
    (8, [0.3, 1.4, -1.3, 1.6, -1.5, 1.2, -1.4, 1.5, -1.2])]
NEL_TEXT = {
    1: ('One point beyond 3 sigma', 'A single point above the upper or below the lower control limit.', 'A step change that has just started: wrong material or setting, a tool break, a miskeyed or mismeasured value, a new operator or gauge.', 'All charts. On EWMA and CUSUM only this signal applies, against the chart\'s own limits.'),
    2: ('Nine in a row on one side of the centre line', 'Nine points in a row all above, or all below, the centre line.', 'A small shift in the process average: new material lot, setpoint change, tool wear after a reset, a different shift or supplier.', 'X-bar, individuals, short-run; also R, S, p, np, c, u (not EWMA or CUSUM)'),
    3: ('Six in a row steadily rising or falling', 'Six points in a row, each larger than the one before (or each smaller).', 'A trend: tool or die wear, a fouling filter, temperature or concentration drifting, an operator warming up or tiring.', 'X-bar, individuals, short-run; also R, S, p, np, c, u (not EWMA or CUSUM)'),
    4: ('Fourteen in a row alternating up and down', 'Fourteen points in a row that go up, down, up, down.', 'Two streams taking turns (two machines, two fixtures, two shifts), or over-adjustment: someone correcting the process after every reading.', 'X-bar, individuals, short-run; also R, S, p, np, c, u (not EWMA or CUSUM)'),
    5: ('Two of three beyond 2 sigma on the same side', 'Two of three points in a row more than 2 sigma from the centre line, both on the same side.', 'A shift that has started or a short burst of a cause, such as a bad lot used for part of a shift or a hot spell.', 'X-bar, individuals, short-run'),
    6: ('Four of five beyond 1 sigma on the same side', 'Four of five points in a row more than 1 sigma from the centre line, all on the same side.', 'A small shift in the average, often earlier than rule 2 shows it.', 'X-bar, individuals, short-run'),
    7: ('Fifteen in a row within 1 sigma', 'Fifteen points in a row all within 1 sigma of the centre line, on both sides of it.', 'Mixed streams averaged together, subgroups that mix machines, a gauge that rounds heavily, or limits worked out from data that were too spread out.', 'X-bar, individuals, short-run'),
    8: ('Eight in a row beyond 1 sigma, on either side', 'Eight points in a row, none within 1 sigma of the centre line, on both sides of it.', 'Two or more streams that differ (two machines, two suppliers), each sitting away from the average, with the centre line between them.', 'X-bar, individuals, short-run')}

def nelson_tab(bk):
    F, ws, wb = bk.F, bk.nel, bk.wb
    ws.set_landscape(); ws.set_paper(9); ws.fit_to_pages(1, 1); ws.hide_gridlines(2)
    ws.set_column('A:A', 6); ws.set_column('B:B', 30); ws.set_column('C:C', 58); ws.set_column('D:D', 50); ws.set_column('E:E', 26); ws.set_column('G:G', 15); ws.set_column('H:AK', 7)
    ws.write('A1', 'The eight tests for special causes (Nelson rules)', F['t'])
    ws.merge_range('A2:E2', 'Each picture is the control chart of one process in sigma units: centre line at 0, 1 and 2 sigma lines in grey, the limits at +3 and -3 in red. The red square is the point that completes the pattern. Rules 1 to 4 can be used on every Shewhart-type chart (X-bar, R, S, individuals, moving range, p, np, c, u, short-run). On the EWMA and CUSUM charts no run rules apply: only a point beyond the chart\'s own limits is a signal. Rules 5 to 8 need sigma zones and are for the X-bar, individuals and short-run charts. Switch the rules on or off in row 4 of each chart tab. Switching on all eight raises the false alarm rate, so keep to the rules your process needs. The All 8 rules tab shows each rule in one simulated process.', F['n']); ws.set_row(1, 56)
    for j, h in enumerate(['Rule', 'Test', 'Picture', 'Usual causes', 'Applies to']): ws.write(3, j, h, F['h'])
    ws.set_row(3, 22)
    ws.write('G4', 'n', F['h'])
    for j in range(1, 19): ws.write(3, 6 + j, j, F['h'])
    RH = 82
    ln = {'bottom': 1, 'bottom_color': '#D8D2C4', 'font_name': 'Calibri', 'font_size': 10, 'valign': 'top', 'text_wrap': True}
    RF = dict(num=wb.add_format(dict(ln, bold=True, align='center')), cell=wb.add_format(ln), ind=wb.add_format(dict(ln, indent=1)), b=wb.add_format({'bold': True, 'font_name': 'Calibri', 'font_size': 10}), p=wb.add_format({'font_name': 'Calibri', 'font_size': 10}))
    for k, (rule, vals) in enumerate(NEL_DATA):
        r = 4 + k; ttl, pat, cause, app = NEL_TEXT[rule]; ws.set_row(r, RH)
        ws.write(r, 0, rule, RF['num']); ws.write_rich_string(r, 1, RF['b'], ttl + '\n', RF['p'], pat, RF['cell']); ws.write(r, 3, cause, RF['ind']); ws.write(r, 4, app, RF['ind']); ws.write(r, 2, '', RF['cell'])
        # the picture reads typed values in the grey block to the right (columns H onward): nothing here recalculates
        ws.write(r, 6, 'Rule %d' % rule, F['plain'])
        flags = C.nelson_flags(vals, vals, on=(1, 2, 3, 4, 5, 6, 7, 8))
        want = {1: 9, 5: 5, 6: 6}.get(rule, len(vals) - 1)
        assert rule in flags[want] and not any(rule in h for h in flags[:want]), (rule, flags)
        for j, v in enumerate(vals): ws.write(r, 7 + j, v, F['c3'] if False else wb.add_format({'font_size': 8, 'border': 1, 'border_color': '#BDB6A8', 'num_format': '0.0'}))
        n = len(vals); ch = wb.add_chart({'type': 'line'}); sh = "'Nelson rules'"
        def add(name, rng_vals, color, width, marker=None, line=True, dash='solid'):
            d = {'name': name, 'values': rng_vals, 'categories': "=%s!$H$4:$%s$4" % (sh, L(6 + n))}
            d['line'] = {'color': color, 'width': width, 'dash_type': dash} if line else {'none': True}
            d['marker'] = marker or {'type': 'none'}; ch.add_series(d)
        rr = r + 1
        for nm, z, col, w in (('UCL', 3, '#E02020', 1.0), ('LCL', -3, '#E02020', 1.0), ('+2 sigma', 2, '#6B665B', 1.0), ('-2 sigma', -2, '#6B665B', 1.0), ('+1 sigma', 1, '#6B665B', 1.0), ('-1 sigma', -1, '#6B665B', 1.0), ('Centre line', 0, '#2E8B3E', 1.0)):
            pass
        # constant lines are typed once per picture in rows below the block (rows 14 to 20) so the charts only read typed cells
        base = 14 + k * 8
        for i2, (nm, z) in enumerate((('UCL', 3), ('+2 sigma', 2), ('+1 sigma', 1), ('Centre line', 0), ('-1 sigma', -1), ('-2 sigma', -2), ('LCL', -3))):
            ws.write(base + i2, 6, nm, F['plain'])
            for j in range(n): ws.write(base + i2, 7 + j, z, wb.add_format({'font_size': 8, 'border': 1, 'border_color': '#BDB6A8', 'num_format': '0'}))
            rngv = "=%s!$H$%d:$%s$%d" % (sh, base + i2 + 1, L(6 + n), base + i2 + 1)
            col, w = ('#E02020', 1.0) if nm in ('UCL', 'LCL') else (('#2E8B3E', 1.0) if nm == 'Centre line' else ('#6B665B', 1.0))
            add(nm, rngv, col, w, dash='round_dot' if 'sigma' in nm else 'solid')
        add('Process', "=%s!$H$%d:$%s$%d" % (sh, rr, L(6 + n), rr), '#1F5FD0', 1.5, {'type': 'circle', 'size': 4, 'fill': {'color': '#1F5FD0'}, 'border': {'color': '#1F5FD0'}})
        # the failing point: a separate series with one typed cell (the rest left empty), drawn as a red square
        ws.write(base + 7, 6, 'Fails (rule %d)' % rule, F['plain'])
        for j in range(n):
            if j == want: ws.write(base + 7, 7 + j, vals[j], wb.add_format({'font_size': 8, 'border': 1, 'border_color': '#BDB6A8', 'num_format': '0.0'}))
        add('Fails a test', "=%s!$H$%d:$%s$%d" % (sh, base + 8, L(6 + n), base + 8), '#E5484D', 1.0, {'type': 'square', 'size': 6, 'fill': {'color': '#E5484D'}, 'border': {'color': '#8A1C1C'}}, line=False)
        ch.show_na_as_empty_cell() if hasattr(ch, 'show_na_as_empty_cell') else None
        ch.show_blanks_as('gap')
        ch.set_legend({'none': True}); ch.set_title({'none': True}); ch.set_size({'width': 400, 'height': 100}); ch.set_plotarea({'layout': {'x': 0.04, 'y': 0.06, 'width': 0.92, 'height': 0.88}})
        ch.set_x_axis({'visible': False, 'major_gridlines': {'visible': False}}); ch.set_y_axis({'min': -5, 'max': 5, 'visible': False, 'major_gridlines': {'visible': False}})
        ws.insert_chart(r, 2, ch, {'x_offset': 6, 'y_offset': 4, 'object_position': 1})
    ws.merge_range(12, 0, 12, 4, 'See the All 8 rules tab for one simulated process in which each rule is broken once, with the point and rule number marked.', F['n'])
    ws.set_row(12, 24); ws.print_area(0, 0, 12, 4)

def build(path):
    bk = Book(path); F = bk.F; rng = np.random.default_rng(2026)
    # ---------------------------------------------------------------- how to use and constants
    hw = bk.hw; hw.hide_gridlines(2); hw.set_paper(9); hw.fit_to_pages(1, 1); hw.set_column(0, 0, 4); hw.set_column(1, 1, 120); hw.write('A1', 'Control chart template', F['t'])
    steps = ['Pick the tab for your data: Xbar-R or Xbar-S (measurements in subgroups), I-MR (one measurement at a time), p or np (defective units), c or u (defects), EWMA or CUSUM (small shifts), Short-run (several products on one line).',
             'Type over the yellow cells. Blank rows are ignored: each tab takes up to 40 samples. Overwrite the example values, or clear them first.',
             'Limits are computed point by point. When the sample size (p, np, X-bar, X-bar and S) or the area of opportunity (u) changes, the limits step with it. That is correct. Do not replace them with an average.',
             'Chart colours follow Minitab: blue data, green centre line, red limits (UCL, LCL and the CUSUM limit h), grey dotted lines at 1 and 2 sigma on the X-bar, individuals and short-run charts. A red square with a number marks a point that fails a test for special causes (1 is a point beyond a limit); the "Rules broken" column lists every rule a point breaks.',
             'The eight tests are those of Lloyd Nelson (Journal of Quality Technology, October 1984): 1 one point beyond 3 sigma; 2 nine in a row on one side of the centre line; 3 six in a row steadily rising or falling; 4 fourteen in a row alternating up and down; 5 two of three beyond 2 sigma on the same side; 6 four of five beyond 1 sigma on the same side; 7 fifteen in a row within 1 sigma; 8 eight in a row beyond 1 sigma, on either side. Older Western Electric rules use eight, not nine, for the run on one side.',
             'Switch each rule on or off in row 4 of the tab (J4 to Q4: 1 = on). Rules 1 to 4 are on to start. Rules 5 to 8 use the sigma zones and are meant for the X-bar, individuals and short-run charts; use rules 1 to 4 on R, S, moving range, p, np, c and u charts. Every extra rule raises the false alarm rate. EWMA and CUSUM charts carry no run rules.',
             'The All 8 rules tab follows one simulated process through eight events, one for each rule, with all eight rules on.',
             'Limits are worked from all the rows you type. To set limits from a stable baseline only, type just that stretch first, then paste the limit columns as values and keep adding new points beside them.',
             'A signal asks you to look for a special cause. Check the measurement first, then the process. Rework the limits only after the cause is removed.',
             'The Constants tab holds d2, d3, c4, c5 and the factors A2, A3, D3, D4, B3 and B4 for subgroups of 2 to 25.',
             'The c chart assumes the same area of opportunity every time. If the area changes, use the u chart.',
             'Example data are simulated (Prairie Works). The file contains no macros.']
    for i, t in enumerate(steps): hw.write(2 + i, 0, i + 1, F['bold']); hw.write(2 + i, 1, t, F['plain']); hw.set_row(2 + i, 15 * max(2, -(-len(t) // 120)))
    hw.write(2 + len(steps) + 1, 1, 'Version %s-%s (build %s). If a download looks out of date, reload the page and download it again.' % (TPL_VER[:4], TPL_VER[4:6] + '-' + TPL_VER[6:8], TPL_VER.split('-')[1]), F['n'])
    nelson_tab(bk)
    cs = bk.wb.add_worksheet('Constants'); cs.set_landscape(); cs.set_paper(9); cs.fit_to_pages(1, 1); cs.hide_gridlines(2); cs.set_column(0, 10, 9)
    cs.write('A1', 'Control chart constants', F['t']); cs.merge_range(1, 0, 1, 10, 'd2 and d3 are the standard tabulated values and c4 is exact; the other columns are formulas. The chart tabs look them up by subgroup size.', F['n'])
    for j, h in enumerate(['n', 'd2', 'd3', 'c4', 'c5', 'A2', 'D3', 'D4', 'A3', 'B3', 'B4']): cs.write(3, j, h, F['h'])
    for k, n in enumerate(range(2, 26)):
        r = 5 + k; q = C.consts(n)
        cs.write(r - 1, 0, n, F['ci']); cs.write(r - 1, 1, q['d2'], F['c3']); cs.write(r - 1, 2, q['d3'], F['c3']); cs.write(r - 1, 3, float(q['c4']), F['c4'])
        for j, (fm, key) in enumerate([('=SQRT(1-D{r}^2)', 'c5'), ('=3/(B{r}*SQRT(A{r}))', 'A2'), ('=MAX(0,1-3*C{r}/B{r})', 'D3'), ('=1+3*C{r}/B{r}', 'D4'), ('=3/(D{r}*SQRT(A{r}))', 'A3'), ('=MAX(0,1-3*E{r}/D{r})', 'B3'), ('=1+3*E{r}/D{r}', 'B4')]):
            cs.write_formula(r - 1, 4 + j, fm.format(r=r), F['c4'], float(q[key]))

    def runs(letters, key):  # replace #key# in run formulas with the 8-row range
        return None

    # ---------------------------------------------------------------- 1 X-bar and R
    sg = [[round(float(v), 2) for v in rng.normal(50.0 + (0.0 if k < 18 else 0.9), 0.5, 5)] for k in range(25)]
    d = C.xbar_r(sg); tab = 'Xbar-R'; ws = bk.tab(tab, 'X-bar and R chart (simulated example)', 'Type each subgroup across a row (2 to 10 readings; subgroups may differ in size). With equal subgroups the limits are straight; if the sizes differ, the limits are worked from each row\'s own size and step. Example: 25 subgroups of five; the mean steps up from subgroup 19.', 22)
    ins = [('g', 'Sub-group', 'inpi', list(range(1, 26)))] + [('x%d' % k, 'x%d' % k, 'inp', [g[k - 1] if k - 1 < len(g) else None for g in sg]) for k in range(1, 11)]
    cols = [('n', 'n', '=COUNT([x1]:[x10])', d['n'], 'ci0'), ('mean', 'Mean', '=IF([n]>=2,AVERAGE([x1]:[x10]),"")', d['x'], 'c3'), ('rng', 'Range', '=IF([n]>=2,MAX([x1]:[x10])-MIN([x1]:[x10]),"")', d['r'], 'c3'),
            ('sg', 'Sigma est. (R / d2)', '=IF([n]>=2,[rng]/' + CONST('B', '[n]') + ',"")', [a / C.D2[n] for a, n in zip(d['r'], d['n'])], 'c4'),
            ('ux', 'UCL mean', '=IF([n]>=2,$A$4+3*$C$4/SQRT([n]),"")', d['ux'], 'c3'), ('lx', 'LCL mean', '=IF([n]>=2,$A$4-3*$C$4/SQRT([n]),"")', d['lx'], 'c3'), ('clx', 'CL mean', '=IF([n]>=2,$A$4,"")', [d['cl']] * 25, 'c3'),
            ('sx', 'Signal (mean)', '=IF([n]>=2,IF(OR([mean]>[ux],[mean]<[lx]),"SIGNAL",""),"")', sig_col(d['x'], d['ux'], d['lx']), 'tx'),
            ('rx', 'Run of 8', None, run_col(d['x'], d['cl']), 'tx'),
            ('cr', 'CL range', '=IF([n]>=2,$C$4*' + CONST('B', '[n]') + ',"")', d['cr'], 'c3'), ('ur', 'UCL range', '=IF([n]>=2,$C$4*(' + CONST('B', '[n]') + '+3*' + CONST('C', '[n]') + '),"")', d['ur'], 'c3'),
            ('lr', 'LCL range', '=IF([n]>=2,MAX(0,$C$4*(' + CONST('B', '[n]') + '-3*' + CONST('C', '[n]') + ')),"")', d['lr'], 'c3'), ('sr', 'Signal (range)', '=IF([n]>=2,IF(OR([rng]>[ur],[rng]<[lr]),"SIGNAL",""),"")', sig_col(d['r'], d['ur'], d['lr']), 'tx')]
    cols = [(k, h, (runfm('mean', '$A$4') if k == 'rx' else fm), v, fk) for k, h, fm, v, fk in cols]
    cols = cols + zcols('clx', 'ux', '[n]>=2', [d['cl']] * 25, d['ux'])
    lt, sub = fill_run(bk, ws, tab, ins, cols, rules=[('x', 'mean', 'clx', 'ux', 8, d['x'], [d['cl']] * 25, d['ux']), ('r', 'rng', 'cr', 'ur', 4, d['r'], d['cr'], d['ur'])])
    agg(bk, ws, lt, sub, [('Centre line', '=SUMPRODUCT(<n>,<mean>)/SUM(<n>)', d['cl'], 'agg'), ('Sigma est.', '=AVERAGE(<sg>)', d['sig'], 'agg')])
    L_ = lambda k: lt[k]
    bk.chart(ws, 'AC3', tab, 'X-bar chart: subgroup means with limits', [('Mean', L_('mean'), d['x'], INK, 'main'), ('UCL', L_('ux'), d['ux'], GREY, 'dash'), ('CL', L_('clx'), [d['cl']] * 25, GOLD, 'solid'), ('LCL', L_('lx'), d['lx'], GREY, 'dash')] + zseries(lt, [d['cl']] * 25, d['ux']), signal=(L_('mean'), L_('ux'), L_('lx'), d['x'], d['ux'], d['lx']), yfmt='0.00', ytitle='Mean', cat='A', rules=(L_('rlx'), L_('mean'), d['x'], bk.rc[(tab, 'x')]))
    bk.chart(ws, 'AC19', tab, 'R chart: subgroup ranges with limits', [('Range', L_('rng'), d['r'], INK, 'main'), ('UCL', L_('ur'), d['ur'], GREY, 'dash'), ('CL', L_('cr'), d['cr'], GOLD, 'solid'), ('LCL', L_('lr'), d['lr'], GREY, 'dash')], signal=(L_('rng'), L_('ur'), L_('lr'), d['r'], d['ur'], d['lr']), yfmt='0.00', ytitle='Range', cat='A', rules=(L_('rlr'), L_('rng'), d['r'], bk.rc[(tab, 'r')]))

    G = lambda lt, k: lt[k]
    def params(ws, items):
        for k, (label, val) in enumerate(items):
            c = 2 * k; ws.merge_range(2, c, 2, c + 1, label, F['lab']); ws.merge_range(3, c, 3, c + 1, val, F['par'])

    # ---------------------------------------------------------------- 2 X-bar and S
    r2 = np.random.default_rng(31)
    sz = [10] * 25
    sg2 = [[round(float(v), 2) for v in r2.normal(100.0 + (0.0 if k < 19 else 1.2), 1.0, sz[k])] for k in range(25)]
    d2_ = C.xbar_s(sg2); tab = 'Xbar-S'
    ws = bk.tab(tab, 'X-bar and S chart (simulated example)', 'Use when subgroups are larger (10 or more) or when the standard deviation is a better measure of spread than the range. Type up to 15 readings per row. With equal subgroups the limits are straight; if the sizes differ, the limits are worked from each row\'s own size and step. Example: 25 subgroups of ten; the mean steps up from subgroup 20.', 26)
    ins = [('g', 'Sub-group', 'inpi', list(range(1, 26)))] + [('x%d' % k, 'x%d' % k, 'inp', [g[k - 1] if k - 1 < len(g) else None for g in sg2]) for k in range(1, 16)]
    cols = [('n', 'n', '=COUNT([x1]:[x15])', d2_['n'], 'ci0'), ('mean', 'Mean', '=IF([n]>=2,AVERAGE([x1]:[x15]),"")', d2_['x'], 'c3'), ('s', 'Std dev (s)', '=IF([n]>=2,STDEV([x1]:[x15]),"")', d2_['s'], 'c3'),
            ('sg', 'Sigma est. (s / c4)', '=IF([n]>=2,[s]/' + CONST('D', '[n]') + ',"")', [a / C.c4(n) for a, n in zip(d2_['s'], d2_['n'])], 'c4'),
            ('ux', 'UCL mean', '=IF([n]>=2,$A$4+3*$C$4/SQRT([n]),"")', d2_['ux'], 'c3'), ('lx', 'LCL mean', '=IF([n]>=2,$A$4-3*$C$4/SQRT([n]),"")', d2_['lx'], 'c3'), ('clx', 'CL mean', '=IF([n]>=2,$A$4,"")', [d2_['cl']] * 25, 'c3'),
            ('sx', 'Signal (mean)', '=IF([n]>=2,IF(OR([mean]>[ux],[mean]<[lx]),"SIGNAL",""),"")', sig_col(d2_['x'], d2_['ux'], d2_['lx']), 'tx'), ('rx', 'Run of 8', runfm('mean', '$A$4'), run_col(d2_['x'], d2_['cl']), 'tx'),
            ('cs', 'CL s', '=IF([n]>=2,$C$4*' + CONST('D', '[n]') + ',"")', d2_['cs'], 'c3'), ('us', 'UCL s', '=IF([n]>=2,$C$4*(' + CONST('D', '[n]') + '+3*' + CONST('E', '[n]') + '),"")', d2_['us'], 'c3'),
            ('ls', 'LCL s', '=IF([n]>=2,MAX(0,$C$4*(' + CONST('D', '[n]') + '-3*' + CONST('E', '[n]') + ')),"")', d2_['ls'], 'c3'), ('ss', 'Signal (s)', '=IF([n]>=2,IF(OR([s]>[us],[s]<[ls]),"SIGNAL",""),"")', sig_col(d2_['s'], d2_['us'], d2_['ls']), 'tx')]
    cols = cols + zcols('clx', 'ux', '[n]>=2', [d2_['cl']] * 25, d2_['ux'])
    lt, sub = fill_run(bk, ws, tab, ins, cols, rules=[('x', 'mean', 'clx', 'ux', 8, d2_['x'], [d2_['cl']] * 25, d2_['ux']), ('s', 's', 'cs', 'us', 4, d2_['s'], d2_['cs'], d2_['us'])])
    agg(bk, ws, lt, sub, [('Centre line', '=SUMPRODUCT(<n>,<mean>)/SUM(<n>)', d2_['cl'], 'agg'), ('Sigma est.', '=AVERAGE(<sg>)', d2_['sig'], 'agg')])
    bk.chart(ws, 'AI3', tab, 'X-bar chart: subgroup means with limits', [('Mean', lt['mean'], d2_['x'], INK, 'main'), ('UCL', lt['ux'], d2_['ux'], GREY, 'dash'), ('CL', lt['clx'], [d2_['cl']] * 25, GOLD, 'solid'), ('LCL', lt['lx'], d2_['lx'], GREY, 'dash')] + zseries(lt, [d2_['cl']] * 25, d2_['ux']), signal=(lt['mean'], lt['ux'], lt['lx'], d2_['x'], d2_['ux'], d2_['lx']), yfmt='0.0', ytitle='Mean', rules=(lt['rlx'], lt['mean'], d2_['x'], bk.rc[(tab, 'x')]))
    bk.chart(ws, 'AI19', tab, 'S chart: subgroup standard deviations with limits', [('s', lt['s'], d2_['s'], INK, 'main'), ('UCL', lt['us'], d2_['us'], GREY, 'dash'), ('CL', lt['cs'], d2_['cs'], GOLD, 'solid'), ('LCL', lt['ls'], d2_['ls'], GREY, 'dash')], signal=(lt['s'], lt['us'], lt['ls'], d2_['s'], d2_['us'], d2_['ls']), yfmt='0.00', ytitle='Standard deviation', rules=(lt['rls'], lt['s'], d2_['s'], bk.rc[(tab, 's')]))

    # ---------------------------------------------------------------- 3 individuals and moving range
    r3 = np.random.default_rng(32); xs = [round(float(v), 1) for v in np.r_[r3.normal(180.0, 1.5, 22), r3.normal(184.0, 1.5, 8)]]
    di = C.imr(xs); tab = 'I-MR'; mrs = [None] + di['mr']
    ws = bk.tab(tab, 'Individuals and moving range chart (simulated example)', 'One reading per sample (a batch, a day, a shipment). Sigma comes from the average moving range divided by 1.128. Example: 30 daily furnace temperatures; the last eight days run higher.', 16)
    ins = [('g', 'Sample', 'inpi', list(range(1, 31))), ('x', 'Reading', 'inp', xs)]
    cols = [('mr', 'Moving range', '=IF(AND(ISNUMBER([x]),ISNUMBER([x-1])),ABS([x]-[x-1]),"")', mrs, 'c3'), ('ui', 'UCL (I)', '=IF(ISNUMBER([x]),$A$4+3*$C$4,"")', [di['ui']] * 30, 'c3'), ('ci', 'CL (I)', '=IF(ISNUMBER([x]),$A$4,"")', [di['cl']] * 30, 'c3'),
            ('li', 'LCL (I)', '=IF(ISNUMBER([x]),$A$4-3*$C$4,"")', [di['li']] * 30, 'c3'), ('si', 'Signal (I)', '=IF(ISNUMBER([x]),IF(OR([x]>[ui],[x]<[li]),"SIGNAL",""),"")', sig_col(xs, [di['ui']] * 30, [di['li']] * 30), 'tx'),
            ('ri', 'Run of 8', runfm('x', '$A$4'), run_col(xs, di['cl']), 'tx'),
            ('um', 'UCL (MR)', '=IF(ISNUMBER([mr]),3.267*$E$4,"")', [None] + [di['umr']] * 29, 'c3'), ('cm', 'CL (MR)', '=IF(ISNUMBER([mr]),$E$4,"")', [None] + [di['mrb']] * 29, 'c3'),
            ('lm', 'LCL (MR)', '=IF(ISNUMBER([mr]),0,"")', [None] + [0.0] * 29, 'c3'), ('sm', 'Signal (MR)', '=IF(ISNUMBER([mr]),IF([mr]>[um],"SIGNAL",""),"")', [''] + ['SIGNAL' if v > di['umr'] else '' for v in di['mr']], 'tx')]
    cols = cols + zcols('ci', 'ui', 'ISNUMBER([x])', [di['cl']] * 30, [di['ui']] * 30)
    lt, sub = fill_run(bk, ws, tab, ins, cols, rules=[('x', 'x', 'ci', 'ui', 8, xs, [di['cl']] * 30, [di['ui']] * 30), ('m', 'mr', 'cm', 'um', 4, mrs, [None] + [di['mrb']] * 29, [None] + [di['umr']] * 29)])
    agg(bk, ws, lt, sub, [('Centre line', '=AVERAGE(<x>)', di['cl'], 'agg'), ('Sigma est.', '=E4/1.128', di['sig'], 'agg'), ('Mean moving range', '=AVERAGE(<mr>)', di['mrb'], 'agg')])
    bk.chart(ws, 'R3', tab, 'Individuals chart', [('Reading', lt['x'], xs, INK, 'main'), ('UCL', lt['ui'], [di['ui']] * 30, GREY, 'dash'), ('CL', lt['ci'], [di['cl']] * 30, GOLD, 'solid'), ('LCL', lt['li'], [di['li']] * 30, GREY, 'dash')] + zseries(lt, [di['cl']] * 30, [di['ui']] * 30), signal=(lt['x'], lt['ui'], lt['li'], xs, [di['ui']] * 30, [di['li']] * 30), yfmt='0.0', ytitle='Reading', rules=(lt['rlx'], lt['x'], xs, bk.rc[(tab, 'x')]))
    bk.chart(ws, 'R19', tab, 'Moving range chart', [('Moving range', lt['mr'], mrs, INK, 'main'), ('UCL', lt['um'], [None] + [di['umr']] * 29, GREY, 'dash'), ('CL', lt['cm'], [None] + [di['mrb']] * 29, GOLD, 'solid')], signal=(lt['mr'], lt['um'], lt['lm'], mrs, [None] + [di['umr']] * 29, [None] + [0.0] * 29), yfmt='0.0', ytitle='Moving range', rules=(lt['rlm'], lt['mr'], mrs, bk.rc[(tab, 'm')]))

    # ---------------------------------------------------------------- 4 p chart
    r4 = np.random.default_rng(33); ns = [int(v) for v in r4.integers(80, 221, 25)]; ds = [int(r4.binomial(n, 0.05 + (0.04 if k in (10, 20) else 0.0))) for k, n in enumerate(ns)]
    dp = C.p_chart(ns, ds); tab = 'p'
    ws = bk.tab(tab, 'p chart: proportion defective, sample size varies (simulated example)', 'Type the number inspected and the number defective for each sample. The limits are worked for each sample from its own size, so they step: small samples get wide limits, large samples narrow ones. Example: 25 daily samples of 80 to 220 cartons.', 14)
    ins = [('g', 'Sample', 'inpi', list(range(1, 26))), ('n', 'Inspected (n)', 'inpi', ns), ('d', 'Defective', 'inpi', ds)]
    cols = [('p', 'Proportion (p)', '=IF(AND(ISNUMBER([n]),[n]>0,ISNUMBER([d])),[d]/[n],"")', dp['p'], 'c4'), ('u', 'UCL', '=IF(ISNUMBER([p]),MIN(1,$A$4+3*SQRT($A$4*(1-$A$4)/[n])),"")', dp['ucl'], 'c4'), ('c', 'CL', '=IF(ISNUMBER([p]),$A$4,"")', [dp['pbar']] * 25, 'c4'),
            ('l', 'LCL', '=IF(ISNUMBER([p]),MAX(0,$A$4-3*SQRT($A$4*(1-$A$4)/[n])),"")', dp['lcl'], 'c4'), ('s', 'Signal', '=IF(ISNUMBER([p]),IF(OR([p]>[u],[p]<[l]),"SIGNAL",""),"")', sig_col(dp['p'], dp['ucl'], dp['lcl']), 'tx'), ('r', 'Run of 8', runfm('p', '$A$4'), run_col(dp['p'], dp['pbar']), 'tx')]
    lt, sub = fill_run(bk, ws, tab, ins, cols, rules=[('p', 'p', 'c', 'u', 4, dp['p'], [dp['pbar']] * 25, dp['ucl'])])
    agg(bk, ws, lt, sub, [('Average p (p-bar)', '=SUM(<d>)/SUM(<n>)', dp['pbar'], 'agg')])
    bk.chart(ws, 'K3', tab, 'p chart: stepped limits', [('p', lt['p'], dp['p'], INK, 'main'), ('UCL', lt['u'], dp['ucl'], GREY, 'dash'), ('CL', lt['c'], [dp['pbar']] * 25, GOLD, 'solid'), ('LCL', lt['l'], dp['lcl'], GREY, 'dash')], signal=(lt['p'], lt['u'], lt['l'], dp['p'], dp['ucl'], dp['lcl']), yfmt='0.0%', ytitle='Proportion defective', size=(700, 340), rules=(lt['rlp'], lt['p'], dp['p'], bk.rc[(tab, 'p')]))

    # ---------------------------------------------------------------- 5 np chart
    r5 = np.random.default_rng(34); ds5 = [int(r5.binomial(150, 0.06 + (0.05 if k >= 20 else 0.0))) for k in range(25)]; ns5 = [150] * 25; dn = C.np_chart(ns5, ds5); tab = 'np'
    ws = bk.tab(tab, 'np chart: number defective, constant sample size (simulated example)', 'Use only when every sample is the same size. Type the sample size on each row (it is allowed to change: the limits follow it, but then a p chart reads more easily). Example: 25 samples of 150.', 14)
    ins = [('g', 'Sample', 'inpi', list(range(1, 26))), ('n', 'Inspected (n)', 'inpi', ns5), ('d', 'Defective (np)', 'inpi', ds5)]
    cols = [('u', 'UCL', '=IF(ISNUMBER([d]),[n]*$A$4+3*SQRT([n]*$A$4*(1-$A$4)),"")', dn['ucl'], 'c3'), ('c', 'CL', '=IF(ISNUMBER([d]),[n]*$A$4,"")', dn['cl'], 'c3'), ('l', 'LCL', '=IF(ISNUMBER([d]),MAX(0,[n]*$A$4-3*SQRT([n]*$A$4*(1-$A$4))),"")', dn['lcl'], 'c3'),
            ('s', 'Signal', '=IF(ISNUMBER([d]),IF(OR([d]>[u],[d]<[l]),"SIGNAL",""),"")', sig_col(ds5, dn['ucl'], dn['lcl']), 'tx'), ('r', 'Run of 8', runfm('d', 'AVERAGE(<c>)'), run_col([float(v) for v in ds5], float(np.mean(dn['cl']))), 'tx')]
    lt, sub = fill_run(bk, ws, tab, ins, cols, rules=[('n', 'd', 'c', 'u', 4, ds5, dn['cl'], dn['ucl'])])
    agg(bk, ws, lt, sub, [('Average p (p-bar)', '=SUM(<d>)/SUM(<n>)', dn['pbar'], 'agg')])
    bk.chart(ws, 'J3', tab, 'np chart', [('Defective', lt['d'], ds5, INK, 'main'), ('UCL', lt['u'], dn['ucl'], GREY, 'dash'), ('CL', lt['c'], dn['cl'], GOLD, 'solid'), ('LCL', lt['l'], dn['lcl'], GREY, 'dash')], signal=(lt['d'], lt['u'], lt['l'], ds5, dn['ucl'], dn['lcl']), yfmt='0', ytitle='Number defective', size=(700, 340), rules=(lt['rln'], lt['d'], ds5, bk.rc[(tab, 'n')]))

    # ---------------------------------------------------------------- 6 c chart
    r6 = np.random.default_rng(35); cc = [int(v) for v in r6.poisson(4.0, 25)]; cc[16] = 12; dc = C.c_chart(cc); tab = 'c'
    ws = bk.tab(tab, 'c chart: defects per unit, same area every time (simulated example)', 'Use when every sample covers the same area of opportunity: the same size of panel, the same number of forms, the same hours. The limits are straight because the area never changes. If the area changes, use the u chart. Example: blemishes on 25 panels of the same size.', 14)
    ins = [('g', 'Sample', 'inpi', list(range(1, 26))), ('c', 'Defects (c)', 'inpi', cc)]
    cols = [('u', 'UCL', '=IF(ISNUMBER([c]),$A$4+3*SQRT($A$4),"")', [dc['ucl']] * 25, 'c3'), ('m', 'CL', '=IF(ISNUMBER([c]),$A$4,"")', [dc['cbar']] * 25, 'c3'), ('l', 'LCL', '=IF(ISNUMBER([c]),MAX(0,$A$4-3*SQRT($A$4)),"")', [dc['lcl']] * 25, 'c3'),
            ('s', 'Signal', '=IF(ISNUMBER([c]),IF(OR([c]>[u],[c]<[l]),"SIGNAL",""),"")', sig_col(cc, [dc['ucl']] * 25, [dc['lcl']] * 25), 'tx'), ('r', 'Run of 8', runfm('c', '$A$4'), run_col([float(v) for v in cc], dc['cbar']), 'tx')]
    lt, sub = fill_run(bk, ws, tab, ins, cols, rules=[('c', 'c', 'm', 'u', 4, cc, [dc['cbar']] * 25, [dc['ucl']] * 25)])
    agg(bk, ws, lt, sub, [('Average defects (c-bar)', '=AVERAGE(<c>)', dc['cbar'], 'agg')])
    bk.chart(ws, 'I3', tab, 'c chart: straight limits (constant area)', [('Defects', lt['c'], cc, INK, 'main'), ('UCL', lt['u'], [dc['ucl']] * 25, GREY, 'dash'), ('CL', lt['m'], [dc['cbar']] * 25, GOLD, 'solid'), ('LCL', lt['l'], [dc['lcl']] * 25, GREY, 'dash')], signal=(lt['c'], lt['u'], lt['l'], cc, [dc['ucl']] * 25, [dc['lcl']] * 25), yfmt='0', ytitle='Defects', size=(700, 340), rules=(lt['rlc'], lt['c'], cc, bk.rc[(tab, 'c')]))

    # ---------------------------------------------------------------- 7 u chart
    r7 = np.random.default_rng(36); ar = [round(float(v), 1) for v in r7.uniform(8, 20, 25)]; cu = [int(r7.poisson(0.25 * a * (2.2 if k == 12 else 1.0))) for k, a in enumerate(ar)]; du = C.u_chart(cu, ar); tab = 'u'
    ws = bk.tab(tab, 'u chart: defects per unit of area, area varies (simulated example)', 'Type the area of opportunity (square metres, units inspected, hours) and the defects found. The limits are worked for each sample from its own area, so they step: a small area gets wide limits. Example: blemishes on 25 panels of 8 to 20 square metres.', 14)
    ins = [('g', 'Sample', 'inpi', list(range(1, 26))), ('a', 'Area (a)', 'inp', ar), ('c', 'Defects (c)', 'inpi', cu)]
    cols = [('u', 'Defects per unit area (u)', '=IF(AND(ISNUMBER([a]),[a]>0,ISNUMBER([c])),[c]/[a],"")', du['u'], 'c4'), ('ux', 'UCL', '=IF(ISNUMBER([u]),$A$4+3*SQRT($A$4/[a]),"")', du['ucl'], 'c4'), ('m', 'CL', '=IF(ISNUMBER([u]),$A$4,"")', [du['ubar']] * 25, 'c4'),
            ('lx', 'LCL', '=IF(ISNUMBER([u]),MAX(0,$A$4-3*SQRT($A$4/[a])),"")', du['lcl'], 'c4'), ('s', 'Signal', '=IF(ISNUMBER([u]),IF(OR([u]>[ux],[u]<[lx]),"SIGNAL",""),"")', sig_col(du['u'], du['ucl'], du['lcl']), 'tx'), ('r', 'Run of 8', runfm('u', '$A$4'), run_col(du['u'], du['ubar']), 'tx')]
    lt, sub = fill_run(bk, ws, tab, ins, cols, rules=[('u', 'u', 'm', 'ux', 4, du['u'], [du['ubar']] * 25, du['ucl'])])
    agg(bk, ws, lt, sub, [('Average u (u-bar)', '=SUM(<c>)/SUM(<a>)', du['ubar'], 'agg')])
    bk.chart(ws, 'K3', tab, 'u chart: stepped limits', [('u', lt['u'], du['u'], INK, 'main'), ('UCL', lt['ux'], du['ucl'], GREY, 'dash'), ('CL', lt['m'], [du['ubar']] * 25, GOLD, 'solid'), ('LCL', lt['lx'], du['lcl'], GREY, 'dash')], signal=(lt['u'], lt['ux'], lt['lx'], du['u'], du['ucl'], du['lcl']), yfmt='0.00', ytitle='Defects per unit area', size=(700, 340), rules=(lt['rlu'], lt['u'], du['u'], bk.rc[(tab, 'u')]))

    # ---------------------------------------------------------------- 8 EWMA
    r8 = np.random.default_rng(37); ex = [round(float(v), 2) for v in np.r_[r8.normal(50.0, 1.0, 15), r8.normal(51.0, 1.0, 20)]]
    TGT, SGM, LAM, LL = 50.0, 1.0, 0.2, 3.0; de = C.ewma(ex, TGT, SGM, LAM, LL); tab = 'EWMA'
    ws = bk.tab(tab, 'EWMA chart: small, sustained shifts (simulated example)', 'Each plotted point blends the new reading (weight lambda) with the running average. The limits start narrow and widen to a steady value over the first few points. Set the target, the process sigma, lambda (0.1 to 0.3 is usual) and L (about 3). Example: a one-sigma shift from reading 16 that an individuals chart would not flag quickly.', 14)
    params(ws, [('Target', TGT), ('Sigma', SGM), ('Lambda', LAM), ('L', LL)])
    ins = [('g', 'Sample', 'inpi', list(range(1, 36))), ('x', 'Reading', 'inp', ex)]
    zf = lambda i, r: ('=IF(ISNUMBER([x]),$E$4*[x]+(1-$E$4)*$A$4,"")' if i == 0 else '=IF(ISNUMBER([x]),$E$4*[x]+(1-$E$4)*[z-1],"")')
    cols = [('z', 'EWMA (z)', zf, de['z'], 'c3'), ('w', 'Half-width', '=IF(ISNUMBER([x]),$G$4*$C$4*SQRT($E$4/(2-$E$4)*(1-(1-$E$4)^(2*(ROW()-%d)))),"")' % (ROW0 - 1), de['width'], 'c3'),
            ('u', 'UCL', '=IF(ISNUMBER([x]),$A$4+[w],"")', de['ucl'], 'c3'), ('c', 'CL', '=IF(ISNUMBER([x]),$A$4,"")', [TGT] * 35, 'c3'), ('l', 'LCL', '=IF(ISNUMBER([x]),$A$4-[w],"")', de['lcl'], 'c3'),
            ('s', 'Signal', '=IF(ISNUMBER([x]),IF(OR([z]>[u],[z]<[l]),"SIGNAL",""),"")', sig_col(de['z'], de['ucl'], de['lcl']), 'tx')]
    lt, sub = fill_run(bk, ws, tab, ins, cols)
    bk.chart(ws, 'J3', tab, 'EWMA chart: limits widen over the first points', [('EWMA', lt['z'], de['z'], INK, 'main'), ('UCL', lt['u'], de['ucl'], GREY, 'dash'), ('CL', lt['c'], [TGT] * 35, GOLD, 'solid'), ('LCL', lt['l'], de['lcl'], GREY, 'dash')], signal=(lt['z'], lt['u'], lt['l'], de['z'], de['ucl'], de['lcl']), yfmt='0.00', ytitle='EWMA', size=(700, 340), signame='Outside the limits: signal')

    # ---------------------------------------------------------------- 9 CUSUM
    K_, H_ = 0.5, 5.0; dcu = C.cusum(ex, TGT, SGM, K_, H_); tab = 'CUSUM'
    ws = bk.tab(tab, 'CUSUM chart: accumulates small shifts (simulated example)', 'Each point adds up how far the readings sit from the target, minus an allowance k. C+ catches upward shifts and C- downward ones. A signal is a value above h (in sigma units). Set the target, the process sigma, k (0.5 detects a one-sigma shift well) and h (4 or 5). Same data as the EWMA tab.', 14)
    params(ws, [('Target', TGT), ('Sigma', SGM), ('k', K_), ('h', H_)])
    ins = [('g', 'Sample', 'inpi', list(range(1, 36))), ('x', 'Reading', 'inp', ex)]
    cpf = lambda i, r: ('=IF(ISNUMBER([x]),MAX(0,([x]-$A$4)/$C$4-$E$4),"")' if i == 0 else '=IF(ISNUMBER([x]),MAX(0,[cp-1]+([x]-$A$4)/$C$4-$E$4),"")')
    cmf = lambda i, r: ('=IF(ISNUMBER([x]),MAX(0,($A$4-[x])/$C$4-$E$4),"")' if i == 0 else '=IF(ISNUMBER([x]),MAX(0,[cm-1]+($A$4-[x])/$C$4-$E$4),"")')
    cols = [('cp', 'C+ (upward)', cpf, dcu['cp'], 'c3'), ('cm', 'C- (downward)', cmf, dcu['cm'], 'c3'), ('h', 'h', '=IF(ISNUMBER([x]),$G$4,"")', [H_] * 35, 'c3'),
            ('s', 'Signal', '=IF(ISNUMBER([x]),IF(OR([cp]>[h],[cm]>[h]),"SIGNAL",""),"")', ['SIGNAL' if (a > H_ or b > H_) else '' for a, b in zip(dcu['cp'], dcu['cm'])], 'tx')]
    lt, sub = fill_run(bk, ws, tab, ins, cols)
    bk.chart(ws, 'H3', tab, 'CUSUM chart: C+ and C- against the decision limit h', [('C+', lt['cp'], dcu['cp'], INK, 'main'), ('C-', lt['cm'], dcu['cm'], GREEN_ if False else '#4E7D4E', 'main'), ('h', lt['h'], [H_] * 35, RED, 'dash')], signal=(lt['cp'], lt['h'], lt['cp'], dcu['cp'], [H_] * 35, [None] * 35), yfmt='0.0', ytitle='Cumulative sum (sigma units)', size=(700, 340), signame='Above h: signal')

    # ---------------------------------------------------------------- 10 short-run
    r9 = np.random.default_rng(38); prods = ['A', 'B', 'C']; TT = {'A': (50.0, 0.6), 'B': (80.0, 0.9), 'C': (120.0, 1.4)}
    seq = [prods[(k // 3) % 3] for k in range(30)]; sx = [round(float(TT[p][0] + r9.normal(0, TT[p][1]) + (3.6 * TT[p][1] if k == 21 else 0)), 2) for k, p in enumerate(seq)]
    zs = C.z_short(sx, [TT[p][0] for p in seq], [TT[p][1] for p in seq]); tab = 'Short-run'
    ws = bk.tab(tab, 'Short-run chart: several products on one chart (simulated example)', 'When production runs are short, each product has too few points for its own chart. Give each product its target and sigma (table at the right of the data), then chart the standardized value z = (reading - target) / sigma. All products share one centre line at 0 and limits at plus and minus 3.', 16)
    ins = [('g', 'Sample', 'inpi', list(range(1, 31))), ('p', 'Product', 'inpi', seq), ('x', 'Reading', 'inp', sx)]
    cols = [('t', 'Target', '=IF([p]<>"",VLOOKUP([p],$R$%d:$T$%d,2,FALSE)' % (ROW0, ROW0 + 5) + ',"")', [TT[p][0] for p in seq], 'c3'), ('s', 'Sigma', '=IF([p]<>"",VLOOKUP([p],$R$%d:$T$%d,3,FALSE)' % (ROW0, ROW0 + 5) + ',"")', [TT[p][1] for p in seq], 'c3'),
            ('z', 'z', '=IF(AND(ISNUMBER([x]),ISNUMBER([t])),([x]-[t])/[s],"")', zs, 'c3'), ('u', 'UCL', '=IF(ISNUMBER([z]),3,"")', [3.0] * 30, 'c3'), ('l', 'LCL', '=IF(ISNUMBER([z]),-3,"")', [-3.0] * 30, 'c3'), ('c', 'CL', '=IF(ISNUMBER([z]),0,"")', [0.0] * 30, 'c3'),
            ('sg', 'Signal', '=IF(ISNUMBER([z]),IF(OR([z]>[u],[z]<[l]),"SIGNAL",""),"")', sig_col(zs, [3.0] * 30, [-3.0] * 30), 'tx')]
    cols = cols + zcols('c', 'u', 'ISNUMBER([z])', [0.0] * 30, [3.0] * 30)
    lt, sub = fill_run(bk, ws, tab, ins, cols, rules=[('z', 'z', 'c', 'u', 8, zs, [0.0] * 30, [3.0] * 30)])
    ws.write(ROW0 - 2, 17, 'Product', F['h']); ws.write(ROW0 - 2, 18, 'Target', F['h']); ws.write(ROW0 - 2, 19, 'Sigma', F['h']); ws.set_column(17, 19, 10)
    for k in range(6):
        pr = prods[k] if k < 3 else None
        ws.write(ROW0 - 1 + k, 17, pr, F['inpi']) if pr else ws.write_blank(ROW0 - 1 + k, 17, None, F['inpi'])
        ws.write(ROW0 - 1 + k, 18, TT[pr][0], F['inp']) if pr else ws.write_blank(ROW0 - 1 + k, 18, None, F['inp'])
        ws.write(ROW0 - 1 + k, 19, TT[pr][1], F['inp']) if pr else ws.write_blank(ROW0 - 1 + k, 19, None, F['inp'])
    bk.chart(ws, 'R3', tab, 'Short-run z chart: three products on one chart', [('z', lt['z'], zs, INK, 'main'), ('UCL', lt['u'], [3.0] * 30, GREY, 'dash'), ('CL', lt['c'], [0.0] * 30, GOLD, 'solid'), ('LCL', lt['l'], [-3.0] * 30, GREY, 'dash')] + zseries(lt, [0.0] * 30, [3.0] * 30), signal=(lt['z'], lt['u'], lt['l'], zs, [3.0] * 30, [-3.0] * 30), yfmt='0.0', ytitle='z (standard deviations from target)', size=(660, 320), rules=(lt['rlz'], lt['z'], zs, bk.rc[(tab, 'z')]))
    scenario(bk)
    bk.wb.close(); import xlpost; xlpost.harden(path); return d

def sw(k): return '$%s$4' % L(8 + k)          # switch cell for rule k (1 = on), J4 to Q4
DEFAULT_ON = (1, 2, 3, 4)
def rule_cols(tag, vk, ck, uk, nr, vals, cls, ucls, on=DEFAULT_ON, suf=''):
    """Two columns: z = (value - CL) / ((UCL - CL) / 3), and the rule numbers broken at each point (rules 1 to nr, each switched by its cell in row 4)."""
    z = C.zscores(vals, cls, ucls); fl = C.nelson_flags(vals, z, on=tuple(r for r in on if r <= nr)); txt = [C.rule_text(h) for h in fl]
    zf = '=IF(AND(ISNUMBER([%s]),ISNUMBER([%s]),ISNUMBER([%s])),([%s]-[%s])/(([%s]-[%s])/3),"")' % (vk, ck, uk, vk, ck, uk, ck)
    zk = 'z' + tag
    cnd = {1: 'ABS([%s])>3' % zk,
           2: 'IF(COUNT({%s:8:0})=9,OR(COUNTIF({%s:8:0},">0")=9,COUNTIF({%s:8:0},"<0")=9),FALSE)' % (zk, zk, zk),
           4: 'IF(COUNT({%s:13:0})=14,SUMPRODUCT(--(({%s:12:1}-{%s:13:2})*({%s:11:0}-{%s:12:1})<0))=12,FALSE)' % (zk, zk, zk, zk, zk),
           5: 'IF(COUNT({%s:2:0})=3,OR(AND([%s]>2,COUNTIF({%s:2:0},">2")>=2),AND([%s]<-2,COUNTIF({%s:2:0},"<-2")>=2)),FALSE)' % ((zk,) * 5),
           6: 'IF(COUNT({%s:4:0})=5,OR(AND([%s]>1,COUNTIF({%s:4:0},">1")>=4),AND([%s]<-1,COUNTIF({%s:4:0},"<-1")>=4)),FALSE)' % ((zk,) * 5),
           7: 'IF(COUNT({%s:14:0})=15,SUMPRODUCT(--(ABS({%s:14:0})<1))=15,FALSE)' % (zk, zk),
           8: 'IF(COUNT({%s:7:0})=8,SUMPRODUCT(--(ABS({%s:7:0})>1))=8,FALSE)' % (zk, zk)}
    # rule 3 compares the plotted values, so rewrite it with the right key
    cnd[3] = 'IF(COUNT({%s:5:0})=6,OR(AND(%s),AND(%s)),FALSE)' % (vk, ','.join('[%s-%d]>[%s-%d]' % (vk, j, vk, j + 1) for j in range(5)), ','.join('[%s-%d]<[%s-%d]' % (vk, j, vk, j + 1) for j in range(5)))
    cnd[3] = cnd[3].replace('[%s-0]' % vk, '[%s]' % vk)
    parts = '&'.join('IF(AND(%s=1,%s),",%d","")' % (sw(k), cnd[k], k) for k in range(1, nr + 1))
    rf = '=IF(ISNUMBER([%s]),MID(%s,2,30),"")' % (zk, parts)
    return [(zk, 'z%s (sigma units)' % suf, zf, z, 'c3'), ('rl' + tag, 'Rules broken%s' % suf, rf, txt, 'tx')], txt

def write_switches(bk, ws, nr, on=DEFAULT_ON):
    F = bk.F
    for k in range(1, nr + 1):
        ws.write(2, 8 + k, 'Rule %d' % k, F['lab']); ws.write(3, 8 + k, 1 if k in on else 0, F['inpi'])
    ws.data_validation(3, 9, 3, 8 + nr, {'validate': 'list', 'source': [0, 1]})

ZSIG = (('p2', '+2 sigma', 2), ('p1', '+1 sigma', 1), ('m1', '-1 sigma', -1), ('m2', '-2 sigma', -2))
def zvals(cl, u, k): return [None if (c is None or a is None) else c + k * (a - c) / 3 for c, a in zip(cl, u)]
def zcols(clk, uk, guard, cl, u):
    """Four columns for the 1 and 2 sigma lines: centre line plus k thirds of the way to the UCL, row by row, so they step with the limits."""
    return [(key, hd, '=IF(%s,[%s]+%s*([%s]-[%s])/3,"")' % (guard, clk, ('%d' % k), uk, clk), zvals(cl, u, k), 'c3') for key, hd, k in ZSIG]
def zseries(lt, cl, u):
    return [('%+ds' % k, lt[key], zvals(cl, u, k), '#9C9585', 'zone') for key, hd, k in ZSIG]

def fill_run(bk, ws, tab, ins, cols, rules=(), on=DEFAULT_ON):
    """fill() with the rules columns added: rules is a list of (tag, value key, centre key, UCL key, number of rules, values, centres, UCLs). Rule 2 is nine in a row, after Nelson."""
    cols = [c for c in cols if not c[1].startswith('Run of 8')]
    for tag, vk, ck, uk, nr, vals, cls, ucls in rules:
        suf = {'x': ' (mean)', 'r': ' (range)', 's': ' (s)', 'm': ' (MR)'}.get(tag, '') if len(rules) > 1 else ''
        if tab == 'I-MR' and tag == 'x': suf = ' (reading)'
        rc, txt = rule_cols(tag, vk, ck, uk, nr, vals, cls, ucls, on=on, suf=suf); cols = cols + rc; bk.rc[(tab, tag)] = txt
    if rules: write_switches(bk, ws, max(r[4] for r in rules), on)
    return fill(bk, ws, tab, ins, cols)

def write(path, picture=False):
    PIC[0] = picture
    try: return build(path)
    finally: PIC[0] = False; CHART_ROWS[0] = NROWS

if __name__ == '__main__':
    write('/tmp/cc-test.xlsx'); print('built')
