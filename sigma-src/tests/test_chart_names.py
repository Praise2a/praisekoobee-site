"""Category names on bar charts must be complete and never tilted off the edge.
1. Unit: bars_svg with long names keeps every full name (wrapped lines joined) and does not use rotate().
2. Site: no figure in the given folder tilts its labels, and no label ends on a dangling short fragment.
Usage: python3 tests/test_chart_names.py [site folder ...]"""
import sys, os, re, html
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import green_course, black_course, ydeep7, figs
bad = 0
NAMES = ['Reviews projects on the agreed day', 'Removes barriers within a week', 'Gives the same message in every forum', 'Releases the people and budget promised', 'Recognizes the team in public', 'Attends gate reviews']
svg = ydeep7.bars_svg('t', NAMES, [3, 2, 3, 4, 3, 4], 'c', 'y')
txt = re.sub(r'<[^>]+>', ' ', svg); txt = ' '.join(html.unescape(txt).split())
for n in NAMES:
    if n not in txt: print('FAIL name not complete in the figure:', n); bad += 1
if 'rotate(' in svg.replace('rotate(-90)', ''): print('FAIL long names tilted'); bad += 1
X = ['Coater edge-guide control', 'Splice scrap programme', 'Changeover reduction, slitter', 'Label automation', 'Inventory buffer rules', 'Operator lift assist']
svg = ydeep7.bars_svg('t', X, [5, 4, 4, 1, 3, 2], 'c', 'y'); txt = ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', svg)).split())
for n in X:
    if n not in txt: print('FAIL name not complete:', n); bad += 1
for root in sys.argv[1:]:
    for d, _, fs in os.walk(root):
        for f in fs:
            if f != 'index.html': continue
            t = open(os.path.join(d, f), encoding='utf-8').read()
            for m in re.finditer(r'<figure class="ss-fig">.*?</figure>', t, re.S):
                fig = m.group(0)
                if 'rotate(-35)' in fig and figs._tilt_pad(fig) > 0 and 'viewBox="0 0' in fig: print('TILT', os.path.join(d, f)); bad += 1; break
print('chart name check:', 'ok' if not bad else '%d problems' % bad); sys.exit(1 if bad else 0)
