"""Fails on normally entered formulas that only work when Excel evaluates a range as an array.

LibreOffice evaluates MAX(ISNUMBER(range)*...) or IF(range>0, ...) as arrays in a normal cell; Excel does not, so a file can pass a LibreOffice
recalculation and still break in Excel. Allowed: range arithmetic that is the direct argument of SUMPRODUCT, inside INDEX(...,0), or an argument of a
function that takes arrays (SLOPE, INTERCEPT, CORREL, RSQ, FORECAST, LINEST, T.TEST, F.TEST, MMULT, TREND). Anything else is reported.
Usage: python3 tests/test_array_formulas.py <folder or xlsx> ..."""
import re, sys, glob, os
import openpyxl

RNG = r"(?:'[^']+'!|[A-Za-z_]+!)?\$?[A-Z]{1,3}\$?\d+:\$?[A-Z]{1,3}\$?\d+"
SAFE = ('SUMPRODUCT', 'SLOPE', 'INTERCEPT', 'CORREL', 'RSQ', 'FORECAST', 'LINEST', 'T.TEST', 'F.TEST', 'MMULT', 'TREND', 'STEYX', 'COVAR', 'COVARIANCE.S', 'COVARIANCE.P', 'FREQUENCY', '_xlfn.T.TEST', '_xlfn.F.TEST')

def strip_calls(f, names):
    """Remove the whole call (with nested brackets) for each function name in names."""
    out, i = '', 0; up = f.upper()
    while i < len(f):
        hit = next((n for n in names if up.startswith(n + '(', i) and (i == 0 or not (up[i - 1].isalnum() or up[i - 1] in '._'))), None)
        if hit:
            j, d = i + len(hit) + 1, 1
            while j < len(f) and d:
                d += (f[j] == '(') - (f[j] == ')'); j += 1
            i = j; out += '0'
        else: out += f[i]; i += 1
    return out

def strip_index0(f):
    """INDEX(<expr>,0) and INDEX(<expr>,0,0) force array evaluation in Excel: drop them."""
    out, i = '', 0
    while i < len(f):
        if f[i:i + 6].upper() == 'INDEX(' and (i == 0 or not f[i - 1].isalnum()):
            j, d, last = i + 6, 1, []
            while j < len(f) and d:
                d += (f[j] == '(') - (f[j] == ')'); j += 1
            body = f[i + 6:j - 1]
            if re.match(r'^.*,\s*0\s*(,\s*0\s*)?$', body, re.S) and re.search(RNG, body) and re.search(r'[<>=*+\-/]', body.split(',')[0]): i = j; out += '0'; continue
        out += f[i]; i += 1
    return out

def sumproduct_misuse(f):
    """SUMPRODUCT only forces array evaluation of its own arguments; a MAX, MIN, IF and so on wrapped inside it is still evaluated as a scalar function in Excel."""
    i = 0; up = f.upper(); res = []
    while True:
        i = up.find('SUMPRODUCT(', i)
        if i < 0: return res
        j, d = i + 11, 1
        while j < len(f) and d:
            d += (f[j] == '(') - (f[j] == ')'); j += 1
        body = f[i + 11:j - 1]
        for m in re.finditer(r'\b(MAX|MIN|IF|LARGE|SMALL|AVERAGE|MEDIAN|STDEV)\(', body.upper()):
            k, d2 = m.end(), 1
            while k < len(body) and d2:
                d2 += (body[k] == '(') - (body[k] == ')'); k += 1
            arg = body[m.end():k - 1]
            if m.group(1) == 'IF' or re.search(RNG + r'\s*[-+*/^<>=&]|[-+*/^<>=&]\s*' + RNG + '|(ISNUMBER|ABS|ROW)\\(', arg): res.append('%s over range arithmetic inside SUMPRODUCT: %s' % (m.group(1), arg[:50])); break
        i = j

def risky(f):
    f = re.sub(r'"[^"]*"', '""', f)
    pre = sumproduct_misuse(f)
    if pre: return pre
    f = strip_calls(f, SAFE); f = strip_index0(f)
    bad = []
    for m in re.finditer(RNG, f):
        a, b = f[:m.start()].rstrip(), f[m.end():].lstrip()
        if (b[:1] in '+-*/^<>=&' and b[:1] != '') or (a[-1:] in '+-*/^<>=&' and a[-1:] != ''): bad.append('range in arithmetic or comparison: ' + m.group(0))
        else:
            fn = re.search(r'([A-Za-z_.]+)\($', a)
            if fn and fn.group(1).upper() in ('ISNUMBER', 'ABS', 'ROW', 'COLUMN', 'LN', 'LOG', 'SQRT', 'EXP', 'ISBLANK', 'LEN', 'IF', 'AND', 'OR', 'NOT', 'ROUND', 'INT', 'ISERROR', 'ISNA', 'TEXT', 'VALUE', 'N'): bad.append('range given to scalar function %s: %s' % (fn.group(1), m.group(0)))
    return bad

def scan(path):
    wb = openpyxl.load_workbook(path); out = []
    for ws in wb.worksheets:
        for row in ws.iter_rows():
            for c in row:
                v = c.value
                if isinstance(v, str) and v.startswith('='):
                    b = risky(v)
                    if b: out.append((ws.title, c.coordinate, b[0], v[:110]))
    return out

if __name__ == '__main__':
    files = []
    for a in sys.argv[1:]: files += sorted(glob.glob(os.path.join(a, '**', '*.xlsx'), recursive=True)) if os.path.isdir(a) else [a]
    bad = 0
    for f in files:
        r = scan(f)
        if r: print('FAIL', os.path.basename(f), len(r)); [print('   ', x) for x in r[:6]]; bad += 1
    print('%d workbooks, %d failing' % (len(files), bad)); sys.exit(1 if bad else 0)
