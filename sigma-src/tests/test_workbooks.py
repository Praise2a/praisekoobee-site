"""Fails when a workbook has no native chart, or no Exercise and Solution tabs, unless it is listed in EXCEPTIONS with a reason.
Usage: python3 tests/test_workbooks.py <folder with built site>  (looks for downloads/*/*.xlsx under the belt folders)."""
import sys, os, zipfile, re, glob
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import xlclip
EXCEPTIONS = {
    'control-chart-template.xlsx': 'Reusable template: ten chart tabs, each with simulated example data to overwrite; learners type their own data.',
    'fmea-template.xlsx': 'Reusable blank template. Its Example tab is the filled, charted version; learners fill the FMEA tab.',
    # 'file name': 'reason',
}
def check(path):
    z = zipfile.ZipFile(path); names = z.namelist()
    charts = [n for n in names if re.match(r'xl/charts/chart\d+\.xml', n)]
    wbx = z.read('xl/workbook.xml').decode()
    sheets = re.findall(r'<sheet name="([^"]+)"', wbx)
    problems = []
    if not charts: problems.append('no chart')
    if 'Exercise' not in sheets: problems.append('no Exercise tab')
    if 'Solution' not in sheets: problems.append('no Solution tab')
    for n in charts:
        x = z.read(n).decode()
        for m in re.finditer(r'<c:valAx>.*?</c:valAx>', x, re.S):
            ax = m.group(0); g = re.search(r'<c:majorGridlines>(.*?)</c:majorGridlines>|<c:majorGridlines/>', ax, re.S)
            if g is None: continue
            if not g.group(1) or 'srgbClr' not in g.group(1): problems.append('chart gridlines not set to an explicit light colour: ' + n)
    st = z.read('xl/styles.xml').decode()
    for code in re.findall(r'<numFmt [^>]*formatCode="([^"]*)"', st):
        if not re.search(r'[0#?@]|General|[dmyhs]', code.replace('&quot;', '')): problems.append('number format with no digit placeholder: ' + repr(code))
    for n in names:
        if n.endswith('vbaProject.bin'): problems.append('contains macros')
    # Excel 2010 functions must carry the _xlfn. prefix or Excel shows #NAME?
    FUT = ('NORM.S.INV', 'NORM.S.DIST', 'NORM.DIST', 'NORM.INV', 'T.TEST', 'T.INV.2T', 'T.DIST.2T', 'T.DIST', 'F.TEST', 'F.DIST.RT', 'F.DIST', 'CHISQ.DIST.RT', 'CHISQ.DIST', 'BINOM.DIST', 'POISSON.DIST', 'BETA.DIST', 'EXPON.DIST', 'WEIBULL.DIST', 'STDEV.S', 'STDEV.P')
    for n in names:
        if re.match(r'xl/worksheets/sheet\d+\.xml', n):
            fx = ' '.join(re.findall(r'<f[^>]*>([^<]*)</f>', z.read(n).decode()))
            for fn in FUT:
                if re.search(r'(?<![A-Za-z_.])' + re.escape(fn) + r'\(', fx): problems.append('function without _xlfn. prefix: ' + fn); break
    # every yellow answer cell on 'Solution filled' must be a formula, not a typed number
    import openpyxl
    wbk = openpyxl.load_workbook(path)
    if 'Solution filled' in wbk.sheetnames:
        typed = [c.coordinate for row in wbk['Solution filled'].iter_rows() for c in row if isinstance(c.value, (int, float)) and not isinstance(c.value, bool) and c.fill and c.fill.fill_type and c.fill.fgColor.rgb == 'FFFFF4CC']
        if typed: problems.append('typed numbers in answer cells of Solution filled: ' + ', '.join(typed[:6]))
    # unrounded numbers: a non-integer value shown in General format prints up to 15 digits and crowds the cell
    wbv = openpyxl.load_workbook(path, data_only=True); raw = []
    for ws in wbv.worksheets:
        if ws.sheet_state != 'visible': continue
        for row in ws.iter_rows():
            for c in row:
                v = c.value
                if isinstance(v, float) and not isinstance(v, bool) and not float(v).is_integer() and c.number_format == 'General' and len(repr(v)) > 8: raw.append('%s!%s' % (ws.title, c.coordinate))
    if raw: problems.append('unrounded numbers in General format (%d cells): %s' % (len(raw), ', '.join(raw[:6])))
    clip = xlclip.scan(path)
    if clip: problems.append('text cut off or broken in a column: ' + '; '.join('%s col %d (%s)' % (a, b, d) for a, b, _, d in clip[:4]))
    return problems, len(charts), sheets
if __name__ == '__main__':
    root = sys.argv[1]; bad = 0
    files = sorted(glob.glob(os.path.join(root, '**', 'downloads', '**', '*.xlsx'), recursive=True))
    for f in files:
        base = os.path.basename(f); prob, nch, sh = check(f)
        if prob and base in EXCEPTIONS: print('EXCEPTION', base, EXCEPTIONS[base]); continue
        print(('FAIL ' if prob else 'ok   ') + base, nch, 'charts', ', '.join(prob)); bad += bool(prob)
    print(len(files), 'workbooks,', bad, 'failing'); sys.exit(1 if bad else 0)
