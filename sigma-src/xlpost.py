"""Post-process the chart XML of a saved workbook so Excel draws limit lines as intended: varyColors off, round line joins and caps."""
import zipfile, shutil, re, os

def harden(path):
    tmp = path + '.tmp'
    with zipfile.ZipFile(path) as zi, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zo:
        for it in zi.infolist():
            data = zi.read(it.filename)
            if it.filename.startswith('xl/charts/chart') and it.filename.endswith('.xml'):
                t = data.decode('utf-8')
                if '<c:varyColors' not in t:
                    t = re.sub(r'(<c:scatterChart><c:scatterStyle val="[^"]*"/>)', r'\1<c:varyColors val="0"/>', t)
                    t = re.sub(r'(<c:lineChart><c:grouping val="[^"]*"/>)', r'\1<c:varyColors val="0"/>', t)
                # explicit round caps and joins on every drawn line
                t = re.sub(r'<a:ln w="(\d+)">(<a:solidFill>.*?</a:solidFill>)(<a:prstDash val="[a-zA-Z]*"/>)</a:ln>', r'<a:ln w="\1" cap="rnd">\2\3<a:round/></a:ln>', t)
                data = t.encode('utf-8')
            zo.writestr(it, data)
    os.replace(tmp, path)


# ---- column width fixes: widths.json lists, per workbook file, sheet and column, the width the text needs (made by make_widths.py)
import json
WIDTHS_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'widths.json')

def install_width_overrides():
    from xlsxwriter.worksheet import Worksheet
    from xlsxwriter.workbook import Workbook
    from xlsxwriter.utility import xl_cell_to_rowcol
    if getattr(Worksheet, '_ss_patched', False): return
    Worksheet._ss_patched = True
    inner = Worksheet.set_column.__wrapped__
    table = json.load(open(WIDTHS_FILE)) if os.path.exists(WIDTHS_FILE) else {}
    orig_add = Workbook.add_worksheet
    def add_worksheet(self, name=None):
        ws = orig_add(self, name); ws._ss_ov = {int(c): w for c, w in table.get(os.path.basename(self.filename), {}).get(ws.name, {}).items()}
        for c, w in ws._ss_ov.items(): inner(ws, c - 1, c - 1, w)   # columns the builder never sets still get the width the text needs
        return ws
    def set_column(self, *args, **kwargs):
        if args and not isinstance(args[0], int):
            a, b = [xl_cell_to_rowcol(x + '1')[1] for x in args[0].split(':')]; args = (a, b) + tuple(args[1:])
        ov = getattr(self, '_ss_ov', None)
        first, last = args[0], args[1]; width = args[2] if len(args) > 2 else kwargs.get('width')
        if not ov or width is None: return inner(self, *args, **kwargs)
        rest = list(args[3:]); fmt = kwargs.get('cell_format', rest[0] if rest else None); opts = kwargs.get('options', rest[1] if len(rest) > 1 else None)
        runs = []
        for c in range(first, last + 1):
            w = max(width, ov.get(c + 1, 0))
            if runs and runs[-1][2] == w and runs[-1][1] == c - 1: runs[-1][1] = c
            else: runs.append([c, c, w])
        for a, b, w in runs: inner(self, a, b, w, fmt, opts)
    Worksheet.set_column = set_column; Workbook.add_worksheet = add_worksheet
install_width_overrides()
