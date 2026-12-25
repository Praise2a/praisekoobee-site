"""Fails when a workbook has no native chart, or no Exercise and Solution tabs, unless it is listed in EXCEPTIONS with a reason.
Usage: python3 tests/test_workbooks.py <folder with built site>  (looks for downloads/*/*.xlsx under the belt folders)."""
import sys, os, zipfile, re, glob
EXCEPTIONS = {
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
    st = z.read('xl/styles.xml').decode()
    for code in re.findall(r'<numFmt [^>]*formatCode="([^"]*)"', st):
        if not re.search(r'[0#?@]|General|[dmyhs]', code.replace('&quot;', '')): problems.append('number format with no digit placeholder: ' + repr(code))
    for n in names:
        if n.endswith('vbaProject.bin'): problems.append('contains macros')
    return problems, len(charts), sheets
if __name__ == '__main__':
    root = sys.argv[1]; bad = 0
    files = sorted(glob.glob(os.path.join(root, '**', 'downloads', '**', '*.xlsx'), recursive=True))
    for f in files:
        base = os.path.basename(f); prob, nch, sh = check(f)
        if prob and base in EXCEPTIONS: print('EXCEPTION', base, EXCEPTIONS[base]); continue
        print(('FAIL ' if prob else 'ok   ') + base, nch, 'charts', ', '.join(prob)); bad += bool(prob)
    print(len(files), 'workbooks,', bad, 'failing'); sys.exit(1 if bad else 0)
