"""Two checks on every chart in every workbook under <folder>:
1. A series range that stops or starts one row away from a block of numbers in the same column (the chart leaves out a row of its own table).
2. A chart that sits on top of filled cells (it hides them).
Usage: python3 tests/test_chart_places.py <folder> [...]   Intended exceptions go in ALLOW as (file, sheet, chart title fragment, check) with a reason."""
import sys, os, re, glob, zipfile, openpyxl
from openpyxl.utils import column_index_from_string, get_column_letter
# Intended: the next row is a different quantity (a total, a difference, a mean in other units), so the chart rightly leaves it out. (file, text of the problem) pairs are matched by prefix of the sheet and series.
ALLOW_SERIES = {('black-analyze-workbook.xlsx', "'Tests'!$F$3:$F$4"): 'row below is the difference, not a mean', ('black-design-workbook.xlsx', "'Reliability'!$B$4:$B$7"): 'system and parallel rows are separate quantities',
    ('black-design-workbook.xlsx', "'Tolerance'!$B$9:$B$11"): 'loss and k are other quantities', ('black-improve-workbook.xlsx', "'Flow'!$B$14:$B$17"): 'takt is in seconds, the chart is in percent',
    ('green-analyze-workbook.xlsx', "'Tests'!$I$3:$I$4"): 'row below is the difference', ('green-improve-workbook.xlsx', "'Experiment'!$K$4:$K$10"): 'rows below are error terms, not effects',
    ('master-coaching-workbook.xlsx', "'Attendance'!$B$7:$B$8"): 'row below is the difference', ('master-deploy-workbook.xlsx', "'Culture'!"): 'average and largest gap rows are summaries',
    ('master-deploy-workbook.xlsx', "'Finance'!$B$21:$B$24"): 'revenue and total are other quantities', ('define-and-flow-workbook.xlsx', "'Check sheet'!$D$4:$D$8"): 'week total is not a day',
    ('define-and-flow-workbook.xlsx', "'Exercise'!$B$17:$B$21"): 'total row', ('improve-and-control-workbook.xlsx', "'Solution chart'!$H$"): 'two charts split one table in pairs', ('measure-and-analyze-workbook.xlsx', "'Gauge'!$B$18:$B$20"): 'mean and tolerance rows are other quantities',
    ('measure-and-analyze-workbook.xlsx', "'Exercise'!$F$17:$F$19"): 'tolerance row is another quantity', ('yield-and-cost-workbook.xlsx', "'Solution chart'!"): 'one-cell series with its own label', ('yield-and-cost-workbook.xlsx', "'Cost'!"): 'one-cell series'}
ALLOW = {}
def _allowed(fn, q): return any(fn == f and frag in q for (f, frag) in ALLOW_SERIES)
def anchors(z):
    """sheet name -> list of (chart xml path, (c0, r0, c1, r1) zero-based cell box)"""
    wb = z.read('xl/workbook.xml').decode(); rels = z.read('xl/_rels/workbook.xml.rels').decode()
    rid = {m.group(1): m.group(2) for m in re.finditer(r'<Relationship [^>]*Id="([^"]+)"[^>]*Target="([^"]+)"', rels)}
    rid.update({m.group(2): m.group(1) for m in re.finditer(r'<Relationship [^>]*Target="([^"]+)"[^>]*Id="([^"]+)"', rels)})
    out = {}
    for m in re.finditer(r'<sheet name="([^"]+)"[^>]*r:id="([^"]+)"', wb):
        name, r = m.group(1).replace('&amp;', '&'), m.group(2); tgt = rid.get(r)
        if not tgt: continue
        sp = 'xl/' + tgt.lstrip('/').replace('xl/', ''); rp = os.path.dirname(sp) + '/_rels/' + os.path.basename(sp) + '.rels'
        if rp not in z.namelist(): continue
        dr = re.search(r'Target="\.\./drawings/(drawing\d+\.xml)"', z.read(rp).decode())
        if not dr: continue
        dx = z.read('xl/drawings/' + dr.group(1)).decode(); drp = 'xl/drawings/_rels/' + dr.group(1) + '.rels'; drr = z.read(drp).decode()
        cm = {a: b for a, b in re.findall(r'Id="([^"]+)"[^>]*Target="\.\./charts/(chart\d+\.xml)"', drr)}; cm.update({b: a for a, b in re.findall(r'Target="\.\./charts/(chart\d+\.xml)"[^>]*Id="([^"]+)"', drr)})
        for an in re.findall(r'<xdr:twoCellAnchor.*?</xdr:twoCellAnchor>', dx, re.S):
            f = re.search(r'<xdr:from><xdr:col>(\d+)</xdr:col>.*?<xdr:row>(\d+)</xdr:row>', an, re.S); t = re.search(r'<xdr:to><xdr:col>(\d+)</xdr:col><xdr:colOff>(\d+)</xdr:colOff><xdr:row>(\d+)</xdr:row><xdr:rowOff>(\d+)</xdr:rowOff>', an, re.S)
            c = re.search(r'r:id="([^"]+)"', an)
            if f and t and c and c.group(1) in cm: out.setdefault(name, []).append((cm[c.group(1)], (int(f.group(1)), int(f.group(2)), int(t.group(1)) + (1 if int(t.group(2)) > 0 else 0) - 1, int(t.group(3)) + (1 if int(t.group(4)) > 0 else 0) - 1)))
    return out
def rng(ref):
    m = re.match(r"'?([^'!]+)'?!\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$", ref.replace('&apos;', "'"))
    if not m: return None
    sh, c0, r0, c1, r1 = m.groups(); c1 = c1 or c0; r1 = r1 or r0
    return sh, column_index_from_string(c0), int(r0), column_index_from_string(c1), int(r1)
def check(path):
    z = zipfile.ZipFile(path); wb = openpyxl.load_workbook(path); probs = []
    for sheet, lst in anchors(z).items():
        if sheet not in wb.sheetnames: continue
        ws = wb[sheet]
        for cx, (c0, r0, c1, r1) in lst:
            x = z.read('xl/charts/' + cx).decode(); title = ' '.join(re.findall(r'<a:t>([^<]*)</a:t>', x)[:1])
            # 2. chart on filled cells (not counting blank-looking cells)
            hit = []
            for r in range(r0 + 1, r1 + 2):
                for c in range(c0 + 1, c1 + 2):
                    v = ws.cell(r, c).value
                    if v not in (None, ''): hit.append(ws.cell(r, c).coordinate)
            if hit: probs.append('%s: chart %r sits on %d filled cells (%s...)' % (sheet, title, len(hit), ', '.join(hit[:3])))
            # 1. a series whose range stops (or starts) one row away from its own table: the label and the number in the next row are both filled
            for ser in re.findall(r'<c:ser>.*?</c:ser>', x, re.S):
                cat = re.search(r'<c:(?:cat|xVal)>.*?<c:f>([^<]+)</c:f>', ser, re.S); val = re.search(r'<c:(?:val|yVal)>.*?<c:f>([^<]+)</c:f>', ser, re.S)
                if not cat or not val: continue
                gc, gv = rng(cat.group(1)), rng(val.group(1))
                if not gc or not gv or gc[1] != gc[3] or gv[1] != gv[3] or gc[0] not in wb.sheetnames or gv[0] not in wb.sheetnames: continue
                if (gc[2], gc[4]) != (gv[2], gv[4]) and gc[0] == gv[0]: probs.append('%s: chart %r categories %s and values %s cover different rows' % (sheet, title, cat.group(1), val.group(1))); continue
                wc, wv = wb[gc[0]], wb[gv[0]]
                def txt(r): v = wc.cell(r, gc[1]).value; return isinstance(v, str) and v.strip() != '' and not v.startswith('=')
                def num(r):
                    v = wv.cell(r, gv[1]).value; return (isinstance(v, (int, float)) and not isinstance(v, bool)) or (isinstance(v, str) and v.startswith('='))
                below, above = gv[4] + 1, gv[2] - 1
                if txt(below) and num(below) and not re.match(r'(?i)(total|sum|all |net |hours a year in total|grand)', str(wc.cell(below, gc[1]).value)): probs.append('%s: chart %r series %s stops above %s, which has a label and a number' % (sheet, title, val.group(1), wv.cell(below, gv[1]).coordinate))
                if above > 3 and txt(above) and num(above): probs.append('%s: chart %r series %s starts below %s, which has a label and a number' % (sheet, title, val.group(1), wv.cell(above, gv[1]).coordinate))
    return probs
if __name__ == '__main__':
    bad = 0; files = []
    for root in sys.argv[1:]: files += sorted(glob.glob(os.path.join(root, '**', '*.xlsx'), recursive=True))
    for f in files:
        p = [q for q in check(f) if not _allowed(os.path.basename(f), q)]
        if p: bad += 1; print('FAIL', os.path.basename(f)); [print('    ', q[:230]) for q in p]
    print('%d workbooks, %d with chart placement problems' % (len(files), bad)); sys.exit(1 if bad else 0)
