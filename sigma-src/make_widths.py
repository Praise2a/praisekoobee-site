"""Usage: python3 make_widths.py <folder with built .xlsx files>. Scans every workbook for broken words and clipped text and writes the widths the columns need to widths.json (read by xlpost at build time). Run, rebuild, run again until it reports 0."""
import sys, os, glob, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import xlclip
W = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'widths.json')
table = json.load(open(W)) if os.path.exists(W) else {}
total = 0
for f in sorted(glob.glob(os.path.join(sys.argv[1], '**', '*.xlsx'), recursive=True)):
    base = os.path.basename(f); found = xlclip.scan(f); total += len(found)
    for sheet, col, need, why in found:
        cur = table.setdefault(base, {}).setdefault(sheet, {}).get(str(col), 0)
        table[base][sheet][str(col)] = min(70.0, max(cur, math.ceil(need * 2) / 2))
    if found: print(base, len(found), [(s, c, round(n, 1), w) for s, c, n, w in found[:4]])
json.dump(table, open(W, 'w'), indent=0, sort_keys=True)
print('flagged', total)
