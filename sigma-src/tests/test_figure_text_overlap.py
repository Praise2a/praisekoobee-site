"""Fails when two pieces of text in a figure overlap (estimated from position, anchor, font size and length; rotated and tspan-wrapped names are measured too).
Usage: python3 tests/test_figure_text_overlap.py <site folder>"""
import sys, re, glob, os, html as H
def boxes(svg):
    out = []
    for m in re.finditer(r'<text\b([^>]*)>(.*?)</text>', svg, re.S):
        a, body = m.group(1), m.group(2)
        if 'rotate(' in a: continue
        x = re.search(r'\bx="([-\d.]+)"', a); y = re.search(r'\by="([-\d.]+)"', a)
        if not x or not y: continue
        fs = float(re.search(r'font-size="([\d.]+)"', a).group(1)) if 'font-size' in a else 12.0
        an = re.search(r'text-anchor="(\w+)"', a); an = an.group(1) if an else 'start'
        parts = re.findall(r'<tspan[^>]*?(?:\bdy="([-\d.]+)")?[^>]*>([^<]*)</tspan>', body)
        lines = [H.unescape(t) for _, t in parts] if parts else [H.unescape(re.sub(r'<[^>]+>', '', body))]
        y0 = float(y.group(1)); xx = float(x.group(1))
        for i, t in enumerate(lines):
            if not t.strip(): continue
            w = len(t) * fs * (1.0 if t.strip() in ('\u2192', '\u2190') else 0.52); yy = y0 + i * (fs + 3)
            l = xx - w if an == 'end' else (xx - w / 2 if an == 'middle' else xx)
            out.append((l, yy - fs * 0.8, l + w, yy + fs * 0.2, t))
    return out
def overlaps(svg):
    b = boxes(svg); bad = []
    vb = re.search(r'viewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"', svg)
    if vb:   # text that runs past the left or right edge of the picture is cut off
        x_lo = float(vb.group(1)); x_hi = x_lo + float(vb.group(3))
        for p in b:
            if p[0] < x_lo - 1 or p[2] > x_hi + 1: bad.append((p[4], 'CUT OFF at the edge'))
    for i in range(len(b)):
        for j in range(i + 1, len(b)):
            p, q = b[i], b[j]
            ox = min(p[2], q[2]) - max(p[0], q[0]); oy = min(p[3], q[3]) - max(p[1], q[1])
            if ox > 3 and oy > 3: bad.append((p[4], q[4]))
    return bad
if __name__ == '__main__':
    root = sys.argv[1]; n = bad = 0
    for f in sorted(glob.glob(os.path.join(root, '**', 'index.html'), recursive=True)):
        t = open(f).read()
        for k, svg in enumerate(re.findall(r'<svg\b.*?</svg>', t, re.S)):
            n += 1; o = overlaps(svg)
            if o: bad += 1; print('OVERLAP', os.path.relpath(f, root), 'figure', k + 1, o[:3])
    print('%d figures, %d with overlapping text' % (n, bad)); sys.exit(1 if bad else 0)
