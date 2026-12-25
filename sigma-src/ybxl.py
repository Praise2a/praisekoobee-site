"""Workbook helpers shared by the Black Belt workbooks. Calculated values are stored in the cells (Protected View)."""
import xlpost  # installs the column width fixes
import os, xlsxwriter
CREDIT = 'Six Sigma Sensei, Praise Koobee. Simulated data.'
class WB:
    def __init__(self, outdir, name, title):
        os.makedirs(outdir, exist_ok=True); self.wb = xlsxwriter.Workbook(os.path.join(outdir, name), {'use_future_functions': True}); self.wb.set_properties({'title': title, 'author': 'Praise Koobee'})
        w = self.wb
        self.H = w.add_format({'bold': True, 'bg_color': '#EAE2D6', 'border': 1, 'text_wrap': True, 'valign': 'top'}); self.T = w.add_format({'bold': True, 'font_size': 16}); self.B = w.add_format({'border': 1})
        self.IN = w.add_format({'border': 1, 'bg_color': '#FFF4CC'}); self.G = w.add_format({'border': 1, 'bg_color': '#F3EFE7'}); self.N2 = w.add_format({'border': 1, 'num_format': '0.00'}); self.N4 = w.add_format({'border': 1, 'num_format': '0.0000'}); self.M = w.add_format({'border': 1, 'num_format': '$#,##0'}); self.P = w.add_format({'border': 1, 'num_format': '0.0%'}); self.W = w.add_format({'text_wrap': True, 'valign': 'top'})
    def sheet(self, name, title, widths=None):
        s = self.wb.add_worksheet(name); s.set_paper(9); s.fit_to_pages(1, 1); s.hide_gridlines(2); s.set_footer('&L' + CREDIT + '&R&A'); s.write('A1', title, self.T)
        for rng, wd in (widths or {}).items(): s.set_column(rng, wd)
        return s
    def steps(self, title, lines):
        s = self.sheet('Steps', title, {'A:A': 4, 'B:B': 100})
        for i, t in enumerate(lines): s.write(2 + i, 0, i + 1); s.write(2 + i, 1, t, self.W)
    def close(self):
        self.wb.close(); import xlpost; xlpost.harden(self.wb.filename)
