"""Shared Excel kit for Six Sigma Sensei workbooks: native charts tied to cells, Exercise and Solution tabs.
Calculated values are stored in the cells (workbooks open in Protected View); no macros; every tab prints on one page."""
import xlpost  # installs the column width fixes
import os, xlsxwriter
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data, no employer or real site.'
GOLD, INKC, GREY, RED = '#A88645', '#29241F', '#888888', '#C0392B'

def _col(n):
    s = ''
    n += 1
    while n: n, r = divmod(n - 1, 26); s = chr(65 + r) + s
    return s

class Kit:
    def __init__(self, outdir, name, title):
        os.makedirs(outdir, exist_ok=True)
        self.path = os.path.join(outdir, name); self.wb = w = xlsxwriter.Workbook(self.path, {'use_future_functions': True})
        w.set_properties({'title': title, 'author': 'Praise Koobee', 'comments': CREDIT}); self.title = title
        self.H = w.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); self.T = w.add_format({'bold': True, 'font_size': 16})
        self.B = w.add_format({'border': 1}); self.IN = w.add_format({'border': 1, 'bg_color': '#FFF4CC'}); self.W = w.add_format({'text_wrap': True, 'valign': 'top'})
        self.N1 = w.add_format({'border': 1, 'num_format': '0.0'}); self.N2 = w.add_format({'border': 1, 'num_format': '0.00'}); self.N3 = w.add_format({'border': 1, 'num_format': '0.000'}); self.N4 = w.add_format({'border': 1, 'num_format': '0.0000'})
        self.M = w.add_format({'border': 1, 'num_format': '$#,##0'}); self.P = w.add_format({'border': 1, 'num_format': '0.0%'}); self.NOTE = w.add_format({'italic': True, 'font_color': '#555555', 'text_wrap': True})
        self.SOL = w.add_format({'border': 1, 'bg_color': '#E4F0E1'}); self.charts = 0; self.tabs = []; self._cs = None; self._cc = 0
    @classmethod
    def from_wb(cls, wb, title=''):
        """Wrap a workbook built elsewhere so the chart helpers can be added to its existing tabs."""
        k = cls.__new__(cls); k.wb = wb; k.title = title; w = wb
        k.H = w.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); k.T = w.add_format({'bold': True, 'font_size': 16}); k.B = w.add_format({'border': 1})
        k.IN = w.add_format({'border': 1, 'bg_color': '#FFF4CC'}); k.W = w.add_format({'text_wrap': True, 'valign': 'top'})
        k.N1 = w.add_format({'border': 1, 'num_format': '0.0'}); k.N2 = w.add_format({'border': 1, 'num_format': '0.00'}); k.N3 = w.add_format({'border': 1, 'num_format': '0.000'}); k.N4 = w.add_format({'border': 1, 'num_format': '0.0000'})
        k.M = w.add_format({'border': 1, 'num_format': '$#,##0'}); k.P = w.add_format({'border': 1, 'num_format': '0.0%'}); k.NOTE = w.add_format({'italic': True, 'font_color': '#555555', 'text_wrap': True})
        k.SOL = w.add_format({'border': 1, 'bg_color': '#E4F0E1'}); k.charts = 0; k.tabs = []; k._cs = None; k._cc = 0; return k
    def ws(self, name): return self.wb.get_worksheet_by_name(name)
    def sheet(self, name, title, widths=None, landscape=True):
        s = self.wb.add_worksheet(name); self.tabs.append(name); s.set_paper(9); s.fit_to_pages(1, 1); s.hide_gridlines(2)
        if landscape: s.set_landscape()
        s.set_footer('&L' + CREDIT + '&R&A'); s.write('A1', title, self.T)
        for rng, wd in (widths or {}).items(): s.set_column(rng, wd)
        return s
    def steps(self, lines, title=None):
        s = self.sheet('Steps', title or self.title, {'A:A': 4, 'B:B': 100}, landscape=False)
        s.merge_range('A2:B2', 'Work through the tabs in order. Yellow cells are for your answers or your own numbers. All data is invented.', self.NOTE); s.set_row(1, 32)
        self.NUMT = self.wb.add_format({'valign': 'top', 'align': 'center'})
        for i, t in enumerate(lines): s.write(3 + i, 0, i + 1, self.NUMT); s.write(3 + i, 1, t, self.W); s.set_row(3 + i, 18 * (1 + len(t) // 105))
    # ------------------------------------------------------------------ charts
    def _fmt_chart(self, ch, title, xt='', yt='', size=(620, 320), legend='bottom', yfmt=None, ymin=None, ymax=None, plot_right=False):
        ch.set_title({'name': title, 'name_font': {'size': 12}})
        ch.set_x_axis({'name': xt, 'name_font': {'size': 10}, 'label_position': 'low'}); ya = {'name': yt, 'name_font': {'size': 10}}
        if yfmt: ya['num_format'] = yfmt
        if ymin is not None: ya['min'] = ymin
        if ymax is not None: ya['max'] = ymax
        ya['major_gridlines'] = {'visible': True, 'line': {'color': '#D9D9D9', 'width': 0.5}}
        ch.set_y_axis(ya); ch.set_size({'width': size[0], 'height': size[1]})
        if legend: ch.set_legend({'position': legend})
        else: ch.set_legend({'none': True})
        if plot_right: ch.set_plotarea({'layout': {'x': 0.09, 'y': 0.13, 'width': 0.72, 'height': 0.62}})
        self.charts += 1
    def _calc(self):
        """Hidden sheet that holds chart helper columns, so the printed tabs stay clean."""
        if getattr(self, '_cs', None) is None:
            self._cs = self.wb.add_worksheet('Calc'); (None if os.environ.get('CALC_VISIBLE') else self._cs.hide()); self._cc = 0
        return self._cs
    def limit_chart(self, ws, anchor, title, src_sheet, cat_col, val_col, r0, vals, lines, hi=None, lo=None, cat_r0=None, xt='', yt='', yfmt='0.0', size=(760, 340), ymin=None, ymax=None, val_name='Value', signals=True):
        """Line chart of cell values with limit lines labelled in a right margin. vals: cached values (None = blank cell). lines: (name, cell_ref, cached or None, colour, dash).
        hi, lo: (cell_ref, cached) limits for the red signal marks. Helper columns live on the hidden Calc sheet; every series reads cells, so the chart updates."""
        cs = self._calc(); c0 = self._cc; n = len(vals); nl = len(lines); cat_r0 = cat_r0 or r0; q = "'%s'!" % src_sheet; self._cc += nl + 3
        NP = '#N/A'   # blank or not a signal: NA() leaves the point out in Excel (documented behaviour); the axis scales itself
        cs.write(0, c0, val_name); cs.write(0, c0 + nl + 1, 'Signal')
        for j, ln in enumerate(lines): cs.write(0, c0 + 1 + j, ln[0])
        hv = hi[1] if hi else None; lv = lo[1] if lo else None; sigs = []
        for i, v in enumerate(vals):
            r = i + 1; src = '%s$%s$%d' % (q, val_col, r0 + i)
            cs.write_formula(r, c0, '=IF(ISNUMBER(%s),%s,NA())' % (src, src), None, v if v is not None else NP)
            for j, (nm, ref, cv, colr, dash) in enumerate(lines): cs.write_formula(r, c0 + 1 + j, '=IF(ISNUMBER(%s),%s,NA())' % (ref, ref), None, cv if cv is not None else NP)
            vc = '%s%d' % (_col(c0), r + 1); parts = []
            if hi: parts.append('AND(ISNUMBER(%s),%s>%s)' % (hi[0], vc, hi[0]))
            if lo: parts.append('AND(ISNUMBER(%s),%s<%s)' % (lo[0], vc, lo[0]))
            hit = v is not None and ((hv is not None and v > hv) or (lv is not None and v < lv)); sigs.append(v if hit else None)
            cs.write_formula(r, c0 + nl + 1, '=IF(ISNUMBER(%s),IF(OR(%s),%s,NA()),NA())' % (vc, ','.join(parts) or 'FALSE', vc), None, v if hit else NP)
        r = n + 1   # one extra category past the last observation: the limit lines run on to it and carry the labels, clear of the data points
        for j, (nm, ref, cv, colr, dash) in enumerate(lines): cs.write_formula(r, c0 + 1 + j, '=IF(ISNUMBER(%s),%s,NA())' % (ref, ref), None, cv if cv is not None else NP)
        rng = lambda c, r1=2, extra=1: "='Calc'!$%s$%d:$%s$%d" % (_col(c), r1, _col(c), r1 + n - 1 + extra)
        cat = "=%s$%s$%d:$%s$%d" % (q, cat_col, cat_r0, cat_col, cat_r0 + n)
        ch = self.wb.add_chart({'type': 'line'})
        ch.add_series({'name': val_name, 'categories': cat, 'values': rng(c0), 'values_data': [v for v in vals] + [None], 'line': {'color': '#1F5FD0', 'width': 1.5}, 'marker': {'type': 'circle', 'size': 5, 'fill': {'color': '#1F5FD0'}, 'border': {'color': '#1F5FD0'}}})
        if signals or any(v is not None for v in sigs): ch.add_series({'name': 'Fails a test', 'categories': cat, 'values': rng(c0 + nl + 1), 'values_data': [v for v in sigs] + [None], 'line': {'none': True}, 'marker': {'type': 'square', 'size': 6, 'fill': {'color': '#D62828'}, 'border': {'color': '#7A0000', 'width': 0.75}}})
        for j, (nm, ref, cv, colr, dash) in enumerate(lines):
            ch.add_series({'name': '   ' + nm, 'categories': cat, 'values': rng(c0 + 1 + j), 'values_data': [cv] * (n + 1), 'line': {'color': ('#E02020' if dash == 'dash' else ('#2E8B3E' if dash == 'solid' else colr)), 'width': 1.0 if dash in ('dash', 'solid') else 1.5, 'dash_type': 'solid' if dash in ('dash', 'solid') else dash}, 'marker': {'type': 'none'},
                           'data_labels': {'series_name': True, 'value': True, 'separator': ' = ', 'num_format': yfmt, 'custom': [{'delete': True}] * n, 'position': 'right', 'font': {'size': 10, 'color': '#333333'}}})
        ch.show_blanks_as('gap'); ch.show_na_as_empty_cell()
        self._fmt_chart(ch, title, xt, yt, size, legend=None, yfmt=yfmt, ymin=ymin, ymax=ymax, plot_right=True); ws.insert_chart(anchor, ch); return ch
    def ctrl_chart(self, ws, anchor, title, src_sheet, cat_col, val_col, r0, vals, cl_ref, ucl_ref, lcl_ref, cl=None, ucl=None, lcl=None, **kw):
        """Individuals or X-bar chart: values, UCL, centre line and LCL as separate lines, labelled at the right; red marks outside the limits."""
        return self.limit_chart(ws, anchor, title, src_sheet, cat_col, val_col, r0, vals, [('UCL', ucl_ref, ucl, GREY, 'dash'), ('Centre line', cl_ref, cl, GOLD, 'solid'), ('LCL', lcl_ref, lcl, GREY, 'dash')],
                                hi=(ucl_ref, ucl), lo=(lcl_ref, lcl), **kw)
    def sorted_bar(self, ws, anchor, title, sheet, name_col, val_col, r0, names, vals, name='Score', size=(620, 340), ymin=0, yfmt='0.00'):
        """Bar chart sorted highest to lowest, from cells: the order follows the scores when a learner changes a weight."""
        cs = self._calc(); c0 = self._cc; n = len(names); self._cc += 4; q = "'%s'!" % sheet
        order = sorted(range(n), key=lambda i: -vals[i]); tie = [vals[i] + (r0 + i) * 1e-9 for i in range(n)]
        cs.write(0, c0, 'Tie-broken score'); cs.write(0, c0 + 1, 'Rank'); cs.write(0, c0 + 2, 'Project'); cs.write(0, c0 + 3, name)
        for i in range(n): cs.write_formula(1 + i, c0, '=%s$%s$%d+ROW()*1E-9' % (q, val_col, r0 + i), None, tie[i])
        rk = sorted(range(n), key=lambda i: -tie[i])
        for k in range(n):
            i = rk[k]; cs.write(1 + k, c0 + 1, k + 1)
            cs.write_formula(1 + k, c0 + 2, '=INDEX(%s$%s$%d:$%s$%d,MATCH(LARGE($%s$2:$%s$%d,%s%d),$%s$2:$%s$%d,0))' % (q, name_col, r0, name_col, r0 + n - 1, _col(c0), _col(c0), n + 1, _col(c0 + 1), k + 2, _col(c0), _col(c0), n + 1), None, names[i])
            cs.write_formula(1 + k, c0 + 3, '=INDEX(%s$%s$%d:$%s$%d,MATCH(LARGE($%s$2:$%s$%d,%s%d),$%s$2:$%s$%d,0))' % (q, val_col, r0, val_col, r0 + n - 1, _col(c0), _col(c0), n + 1, _col(c0 + 1), k + 2, _col(c0), _col(c0), n + 1), None, vals[i])
        ch = self.wb.add_chart({'type': 'bar'})
        ch.add_series({'name': name, 'categories': "='Calc'!$%s$2:$%s$%d" % (_col(c0 + 2), _col(c0 + 2), n + 1), 'values': "='Calc'!$%s$2:$%s$%d" % (_col(c0 + 3), _col(c0 + 3), n + 1), 'fill': {'color': GOLD}, 'data_labels': {'value': True, 'num_format': yfmt, 'font': {'size': 9}}})
        self._fmt_chart(ch, title, '', name, size, legend=None, ymin=ymin); ch.set_y_axis({'reverse': True, 'crossing': 'max'}); ch.set_x_axis({'name': name, 'name_font': {'size': 10}, 'min': ymin, 'major_gridlines': {'visible': True, 'line': {'color': '#D9D9D9', 'width': 0.5}}}); ws.insert_chart(anchor, ch); return ch
    def gantt(self, ws, anchor, title, sheet, cats, starts, durs, size=(620, 300), xt='Day'):
        """Gantt chart as a stacked bar: an invisible start bar then the duration bar, tasks listed top to bottom. Reads cells, so it moves with the schedule."""
        ch = self.wb.add_chart({'type': 'bar', 'subtype': 'stacked'}); q = lambda r: "='%s'!%s" % (sheet, r)
        ch.add_series({'name': 'Start', 'categories': q(cats), 'values': q(starts), 'fill': {'none': True}, 'border': {'none': True}})
        ch.add_series({'name': 'Days', 'categories': q(cats), 'values': q(durs), 'fill': {'color': GOLD}, 'data_labels': {'value': True, 'font': {'size': 9}}})
        self._fmt_chart(ch, title, '', xt, size, legend=None, ymin=0); ch.set_y_axis({'reverse': True, 'crossing': 'max'}); ch.set_x_axis({'name': xt, 'name_font': {'size': 10}, 'min': 0, 'major_gridlines': {'visible': True, 'line': {'color': '#D9D9D9', 'width': 0.5}}}); ws.insert_chart(anchor, ch); return ch
    def col_chart(self, ws, anchor, title, sheet, cats, vals, name='Value', xt='', yt='', color=GOLD, size=(560, 300), kind='column', yfmt=None, labels=True, ymin=None, ymax=None):
        ch = self.wb.add_chart({'type': kind}); s = {'name': name, 'categories': "='%s'!%s" % (sheet, cats), 'values': "='%s'!%s" % (sheet, vals), 'fill': {'color': color}}
        if labels: s['data_labels'] = {'value': True, 'font': {'size': 9}}
        ch.add_series(s); self._fmt_chart(ch, title, xt, yt, size, legend=None, yfmt=yfmt, ymin=ymin, ymax=ymax); ws.insert_chart(anchor, ch); return ch
    def multi_chart(self, ws, anchor, title, sheet, cats, series, kind='column', subtype=None, xt='', yt='', size=(560, 300), yfmt=None, ymin=None, ymax=None):
        """series: list of (name, values_range, color)."""
        t = {'type': kind}
        if subtype: t['subtype'] = subtype
        ch = self.wb.add_chart(t)
        for nm, rg, colr in series: ch.add_series({'name': nm, 'categories': "='%s'!%s" % (sheet, cats), 'values': ("=" + rg) if "!" in rg else "='%s'!%s" % (sheet, rg), 'fill': {'color': colr}, 'line': {'color': colr}})
        self._fmt_chart(ch, title, xt, yt, size, legend='bottom', yfmt=yfmt, ymin=ymin, ymax=ymax)
        if kind == 'bar':   # horizontal bars: xlsxwriter's x axis is the value axis, so move the value-axis settings there
            va = {'name': yt, 'name_font': {'size': 10}, 'major_gridlines': {'visible': True, 'line': {'color': '#D9D9D9', 'width': 0.5}}}
            if yfmt: va['num_format'] = yfmt
            if ymin is not None: va['min'] = ymin
            if ymax is not None: va['max'] = ymax
            ch.set_x_axis(va); ch.set_y_axis({'name': xt, 'name_font': {'size': 10}, 'reverse': True, 'crossing': 'max', 'major_gridlines': {'visible': False}})
        ws.insert_chart(anchor, ch); return ch
    def scatter(self, ws, anchor, title, sheet, xr, yr, xt='', yt='', size=(560, 320), xmin=None, xmax=None, ymin=None, ymax=None, trend=True, eq=True):
        ch = self.wb.add_chart({'type': 'scatter'}); s = {'name': 'Observations', 'categories': "='%s'!%s" % (sheet, xr), 'values': "='%s'!%s" % (sheet, yr), 'marker': {'type': 'circle', 'size': 7, 'fill': {'color': GOLD}, 'border': {'color': INKC}}}
        if trend: s['trendline'] = {'type': 'linear', 'display_equation': eq, 'display_r_squared': eq, 'line': {'color': INKC, 'width': 1.5}}
        ch.add_series(s); self._fmt_chart(ch, title, xt, yt, size, legend=None)
        xa = {'name': xt, 'name_font': {'size': 10}}; ya = {'name': yt, 'name_font': {'size': 10}}
        if xmin is not None: xa['min'] = xmin
        if xmax is not None: xa['max'] = xmax
        if ymin is not None: ya['min'] = ymin
        if ymax is not None: ya['max'] = ymax
        xa['major_gridlines'] = {'visible': False}; ya['major_gridlines'] = {'visible': True, 'line': {'color': '#D9D9D9', 'width': 0.5}}
        ch.set_x_axis(xa); ch.set_y_axis(ya); ws.insert_chart(anchor, ch); return ch
    def step_chart(self, ws, anchor, title, sheet, val_rng, ucl_rng, lcl_rng, vals, uvals, lvals, cl=None, xt='Sample', yt='', size=(540, 320), yfmt='0.00', ymin=None, ymax=None, val_name='Value'):
        """Control chart whose limits change with the sample size: each limit is flat across its own sample and jumps vertically to the next one, as Minitab draws it.
        val_rng, ucl_rng, lcl_rng: column ranges such as "'Sheet'!$D$5:$D$19" (or $D$5:$D$19 on `sheet`). vals, uvals, lvals: cached values (None for a blank row). cl: (cell_ref, cached) for a constant centre line.
        Everything the chart draws sits in helper columns on the hidden Calc sheet and is read from the cells, so it follows the data."""
        import re as _re
        def parse(rg):
            sh = sheet
            if '!' in rg: sh, rg = rg.rsplit('!', 1); sh = sh.strip("'")
            m = _re.match(r"\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)$", rg); return sh, m.group(1), int(m.group(2)), int(m.group(4))
        n = len(vals); NP = '#N/A'
        (sv, cv, rv, _e1), (su, cu, ru, _e2), (sl, cl_, rl, _e3) = parse(val_rng), parse(ucl_rng), parse(lcl_rng)
        cs = self._calc(); c0 = self._cc; self._cc += 9
        R = lambda c, r: "'%s'!$%s$%d" % (c[0], c[1], r)
        for j, hd in enumerate((val_name, 'Sample', 'Signal', 'Step x', 'UCL', 'LCL', 'Centre x', 'Centre')): cs.write(0, c0 + j, hd)
        sig = []
        for i in range(n):
            v, u, l = vals[i], uvals[i], lvals[i]; src = R((sv, cv), rv + i); su_ = R((su, cu), ru + i); sl_ = R((sl, cl_), rl + i)
            cs.write_formula(1 + i, c0, '=IF(ISNUMBER(%s),%s,NA())' % (src, src), None, v if v is not None else NP)
            cs.write(1 + i, c0 + 1, i + 1)
            hit = v is not None and u is not None and l is not None and (v > u or v < l); sig.append(v if hit else None)
            cs.write_formula(1 + i, c0 + 2, '=IF(AND(ISNUMBER(%s),ISNUMBER(%s),ISNUMBER(%s)),IF(OR(%s>%s,%s<%s),%s,NA()),NA())' % (src, su_, sl_, src, su_, src, sl_, src), None, v if hit else NP)
        xs, us, ls = [], [], []
        for i in range(n):
            su_ = R((su, cu), ru + i); sl_ = R((sl, cl_), rl + i)
            for k, dx in enumerate((-0.5, 0.5)):
                r = 1 + 2 * i + k; xs.append(i + 1 + dx); us.append(uvals[i]); ls.append(lvals[i])
                cs.write(r, c0 + 3, i + 1 + dx)
                cs.write_formula(r, c0 + 4, '=IF(ISNUMBER(%s),%s,NA())' % (su_, su_), None, uvals[i] if uvals[i] is not None else NP)
                cs.write_formula(r, c0 + 5, '=IF(ISNUMBER(%s),%s,NA())' % (sl_, sl_), None, lvals[i] if lvals[i] is not None else NP)
        if cl:
            for k, x in enumerate((0.5, n + 0.5)):
                cs.write(1 + k, c0 + 6, x); cs.write_formula(1 + k, c0 + 7, '=IF(ISNUMBER(%s),%s,NA())' % (cl[0], cl[0]), None, cl[1] if cl[1] is not None else NP)
        col = lambda j: _col(c0 + j); rng = lambda j, a, b: "='Calc'!$%s$%d:$%s$%d" % (col(j), a, col(j), b)
        ch = self.wb.add_chart({'type': 'scatter', 'subtype': 'straight_with_markers'})
        samp = list(range(1, n + 1))
        ch.add_series({'name': val_name, 'categories': rng(1, 2, n + 1), 'categories_data': samp, 'values': rng(0, 2, n + 1), 'values_data': [v for v in vals],
                       'line': {'color': '#1F5FD0', 'width': 1.5}, 'marker': {'type': 'circle', 'size': 5, 'fill': {'color': '#1F5FD0'}, 'border': {'color': '#1F5FD0'}}})
        ch.add_series({'name': 'Outside its limits', 'categories': rng(1, 2, n + 1), 'categories_data': samp, 'values': rng(2, 2, n + 1), 'values_data': sig,
                       'line': {'none': True}, 'marker': {'type': 'square', 'size': 6, 'fill': {'color': '#D62828'}, 'border': {'color': '#7A0000', 'width': 0.75}}})
        for j, nm, ys in ((4, 'UCL', us), (5, 'LCL', ls)):
            ch.add_series({'name': nm, 'categories': rng(3, 2, 2 * n + 1), 'categories_data': xs, 'values': rng(j, 2, 2 * n + 1), 'values_data': ys,
                           'line': {'color': '#E02020', 'width': 1.0, 'dash_type': 'solid'}, 'marker': {'type': 'none'},
                           'data_labels': {'series_name': True, 'value': True, 'separator': ' = ', 'num_format': yfmt, 'custom': [{'delete': True}] * (2 * n - 1), 'position': 'right', 'font': {'size': 10, 'color': '#333333'}}})
        if cl:
            ch.add_series({'name': 'Centre line', 'categories': rng(6, 2, 3), 'categories_data': [0.5, n + 0.5], 'values': rng(7, 2, 3), 'values_data': [cl[1], cl[1]],
                           'line': {'color': '#2E8B3E', 'width': 1.0, 'dash_type': 'solid'}, 'marker': {'type': 'none'}})
        ch.show_blanks_as('gap'); ch.show_na_as_empty_cell()
        self._fmt_chart(ch, title, xt, yt, size, legend=None, yfmt=yfmt, ymin=ymin, ymax=ymax, plot_right=True); ch.set_plotarea({'layout': {'x': 0.12, 'y': 0.13, 'width': 0.68, 'height': 0.62}})
        ch.set_x_axis({'name': xt, 'name_font': {'size': 10}, 'min': 0, 'max': n + 1, 'major_unit': 1 if n <= 20 else 5, 'num_format': '0', 'label_position': 'low', 'major_gridlines': {'visible': False}})
        ws.insert_chart(anchor, ch); return ch
    def line_chart(self, ws, anchor, title, sheet, cats, series, xt='', yt='', size=(620, 320), yfmt=None, ymin=None, ymax=None, sig=None):
        """series: (name, range, color, dashed, marker). sig: dict(sheet, val, ucl, lcl, r0, vals, uvals, lvals) adds red marks where a point is outside its own limits."""
        ch = self.wb.add_chart({'type': 'line'})
        for nm, rg, colr, dashed, mk in series:
            ch.add_series({'name': nm, 'categories': "='%s'!%s" % (sheet, cats), 'values': ("=" + rg) if "!" in rg else "='%s'!%s" % (sheet, rg), 'line': {'color': '#E02020' if dashed else ('#2E8B3E' if nm in ('Centre line', 'CL') else ('#1F5FD0' if colr == INKC else colr)), 'width': 1.0 if (dashed or nm in ('Centre line', 'CL')) else 1.5, 'dash_type': 'solid'}, 'marker': {'type': 'circle', 'size': 5, 'fill': {'color': colr}, 'border': {'color': colr}} if mk else {'type': 'none'}})
        if sig:
            cs = self._calc(); c0 = self._cc; self._cc += 2; q = "'%s'!" % sig['sheet']; n = len(sig['vals']); cs.write(0, c0, 'Signal')
            for i in range(n):
                v, u, l = sig['vals'][i], sig['uvals'][i], sig['lvals'][i]; r = sig['r0'] + i
                cs.write_formula(1 + i, c0, '=IF(AND(ISNUMBER(%s$%s$%d),ISNUMBER(%s$%s$%d),OR(%s$%s$%d>%s$%s$%d,%s$%s$%d<%s$%s$%d)),%s$%s$%d,NA())' % (q, sig['val'], r, q, sig['ucl'], r, q, sig['val'], r, q, sig['ucl'], r, q, sig['val'], r, q, sig['lcl'], r, q, sig['val'], r), None, v if (v is not None and u is not None and (v > u or v < l)) else '#N/A')
            ch.add_series({'name': 'Signal', 'categories': "='%s'!%s" % (sheet, cats), 'values': "='Calc'!$%s$2:$%s$%d" % (_col(c0), _col(c0), n + 1), 'line': {'none': True}, 'marker': {'type': 'circle', 'size': 9, 'fill': {'color': RED}, 'border': {'color': RED}}})
            ch.show_na_as_empty_cell()
        self._fmt_chart(ch, title, xt, yt, size, legend='bottom', yfmt=yfmt, ymin=ymin, ymax=ymax); ws.insert_chart(anchor, ch); return ch
    def pareto(self, ws, anchor, title, sheet, cats, counts, cum, yt='Count', size=(620, 330)):
        ch = self.wb.add_chart({'type': 'column'}); ch.add_series({'name': 'Count', 'categories': "='%s'!%s" % (sheet, cats), 'values': "='%s'!%s" % (sheet, counts), 'fill': {'color': GOLD}})
        ln = self.wb.add_chart({'type': 'line'}); ln.add_series({'name': 'Running total', 'categories': "='%s'!%s" % (sheet, cats), 'values': "='%s'!%s" % (sheet, cum), 'y2_axis': True, 'line': {'color': INKC}, 'marker': {'type': 'circle'}})
        ch.combine(ln); self._fmt_chart(ch, title, '', yt, size, legend='bottom'); ln.set_y2_axis({'min': 0, 'max': 1, 'num_format': '0%'}); ws.insert_chart(anchor, ch); return ch
    # ------------------------------------------------------------------ exercise and solution
    @staticmethod
    def _rows(text, width):
        """Rows of wrapped text, for setting a row height (merged cells and some viewers do not auto-fit)."""
        t = str(text); return max(1, sum(max(1, -(-len(part) // max(1, int(width * 1.05)))) for part in t.split('\n')))
    def solution(self, items, rec_solution=None, sol_title='Solution (open after you have tried)', name='Solution', first_col_width=58):
        """items: (question, answer, how). Layout: Question | Answer | gap | How. Row heights are set so no text is cut off."""
        so = self.sheet(name, sol_title, {'A:A': first_col_width, 'B:B': 30, 'C:C': 3, 'D:D': 66}, landscape=True)
        so.write('A3', 'Question', self.H); so.write('B3', 'Answer', self.H); so.write('D3', 'How', self.H)
        self.HOW = getattr(self, 'HOW', None) or self.wb.add_format({'border': 1, 'text_wrap': True, 'valign': 'top', 'indent': 1})
        self.QW = getattr(self, 'QW', None) or self.wb.add_format({'border': 1, 'text_wrap': True, 'valign': 'top'})
        self.SOLW = getattr(self, 'SOLW', None) or self.wb.add_format({'border': 1, 'bg_color': '#E4F0E1', 'text_wrap': True, 'valign': 'top', 'bold': True})
        for i, it in enumerate(items):
            q, a, h = it[:3]; fm = it[3] if len(it) > 3 else None
            r = 3 + i; so.write(r, 0, q, self.QW); so.write(r, 3, h, self.HOW)
            if fm and isinstance(a, (int, float)) and not isinstance(a, bool):
                nd = len(repr(a).split('.')[1]) if isinstance(a, float) and 'e' not in repr(a) else 0
                so.write_formula(r, 1, '=ROUND(%s,%d)' % (fm.lstrip('='), nd), self.SOLW, a)  # live: calculates from the Exercise data
            elif fm: so.write_formula(r, 1, fm, self.SOLW, a)
            else: so.write(r, 1, a, self.SOLW)
            so.set_row(r, 16 * max(self._rows(q, first_col_width), self._rows(a, 30), self._rows(h, 62)) + 4)
        if rec_solution:
            r = 4 + len(items); so.write(r, 0, 'Model recommendation', self.H); so.merge_range(r + 1, 0, r + 1, 3, rec_solution, self.QW); so.set_row(r + 1, 16 * self._rows(rec_solution, 150) + 8)
        return so
    def exercise(self, items, recommendation=None, rec_solution=None, title='Exercise: write your answers in the yellow cells', sol_title='Solution (open after you have tried)'):
        """Simple exercise on the worked data: blank yellow cells and a Solution tab. Prefer a new data set on the Exercise tab (see ydeep8_files)."""
        ex = self.sheet('Exercise', title, {'A:A': 72, 'B:B': 28}, landscape=False); ex.write_row('A3', ['Question', 'Your answer'], self.H)
        for i, (q, a, h) in enumerate(items): ex.write(3 + i, 0, q, self.W); ex.write(3 + i, 1, '', self.IN)
        r = 4 + len(items)
        if recommendation: ex.write(r, 0, recommendation, self.W); ex.merge_range(r + 1, 0, r + 7, 1, '', self.IN)
        return self.solution(items, rec_solution, sol_title)
    def close(self):
        for w in self.wb.worksheets():
            if w.get_name() != 'Steps': w.set_landscape()   # worked tabs have data and charts side by side: landscape prints them larger
        self.wb.close()
        import xlpost; xlpost.harden(self.wb.filename)

import mbx_fmt; mbx_fmt.install()   # readable number formats on every workbook
