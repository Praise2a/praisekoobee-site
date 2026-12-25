"""Changes every given number on the 'Solution filled' tab by 2 to 10 percent (a different amount for each cell), recalculates in LibreOffice, and lists the answer cells that did not move.
An answer that never moves is either typed in or built only from numbers written inside its own formula. Usage: python3 tests/test_results_move.py <xlsx> [...]"""
import sys, os, subprocess, tempfile, shutil, openpyxl
OKF = ('FFFFF4CC',)
def run(path):
    wb = openpyxl.load_workbook(path)
    if 'Solution filled' not in wb.sheetnames: return None
    ws = wb['Solution filled']; ans = []; cnt = 0
    for row in ws.iter_rows():
        for c in row:
            v = c.value; yel = bool(c.fill and c.fill.fill_type and c.fill.fgColor.rgb in OKF)
            if yel: ans.append(c.coordinate)
            elif isinstance(v, (int, float)) and not isinstance(v, bool) and not (c.column == 1 and isinstance(v, int)):
                c.value = v * (1 + 0.02 * ((c.row * 7 + c.column * 3) % 5 + 1)) if v else 1.0; cnt += 1
    d = tempfile.mkdtemp(prefix='mv_'); p = os.path.join(d, 'moved.xlsx'); wb.save(p); out = os.path.join(d, 'out'); os.makedirs(out)
    subprocess.run(['soffice', '-env:UserInstallation=file:///tmp/lo_profile', '--headless', '--convert-to', 'xlsx', '--outdir', out, p], capture_output=True, timeout=170)
    a = openpyxl.load_workbook(path, data_only=True)['Solution filled']; b = openpyxl.load_workbook(os.path.join(out, 'moved.xlsx'), data_only=True)['Solution filled']
    still = [k for k in ans if isinstance(a[k].value, (int, float)) and isinstance(b[k].value, (int, float)) and abs(a[k].value - b[k].value) < 1e-9 * max(1, abs(a[k].value))]
    shutil.rmtree(d, ignore_errors=True); return len(ans), cnt, still
if __name__ == '__main__':
    for p in sys.argv[1:]:
        r = run(p)
        if r: print(os.path.basename(p), 'answer cells', r[0], 'given numbers changed', r[1], 'did not move', len(r[2]), r[2][:14])
