"""One simulated process followed over time in which all eight Nelson tests for special causes show up. Baseline of 30 readings sets the centre line and sigma; later stretches are built in sigma units
around that baseline and then converted back to readings, so the events do not distort the limits. Simulated (Prairie Works furnace outlet temperature, C). Used by the lesson and the template."""
import numpy as np, cclib as C

NB = 30
def baseline(seed=71):
    g = np.random.default_rng(seed); x = [round(float(v), 1) for v in g.normal(640.0, 2.0, NB)]
    di = C.imr(x); return x, di['cl'], di['sig']
# (name, rule it is built to trigger, what happened, z values in sigma units) in time order; a few calm points join them
EVENTS = [
    ('A', 1, 'A billet left in the furnace through a line stop came out overheated: one reading 3.7 sigma above the centre line.', [3.7]),
    ('B', 5, 'The gas pressure regulator surged twice in three readings: two readings above 2 sigma.', [2.3, 0.5, 2.4]),
    ('C', 6, 'The gas valve crept open: four of five readings above 1 sigma, none beyond 2.', [1.4, 1.25, 0.4, 1.6, 1.3]),
    ('D', 2, 'A new burner tip with slightly higher output moved the level up: ten readings on the high side of the centre line, none beyond 1.5 sigma.', [0.45, 0.7, 1.15, 0.8, 0.55, 0.35, 1.2, 0.5, 0.6, 0.4]),
    ('E', 3, 'A burner nozzle was eroding and passing more fuel each shift: six readings, each higher than the last.', [-0.3, 0.1, 0.5, 0.8, 1.2, 1.7]),
    ('F', 4, 'Two furnace zones fed the same chart in turn: fourteen readings, up and down.', [0.4, 1.3, -0.3, 1.2, -0.2, 1.4, 0.2, 1.1, -0.4, 1.3, 0.3, 1.2, -0.3, 1.4]),
    ('G', 8, 'Billets from two suppliers, different in thickness, ran in turn: eight readings, all beyond 1 sigma, none near the centre line.', [1.5, -1.4, 1.7, -1.3, 1.6, -1.5, 1.4, -1.6]),
    ('H', 7, 'The logger was set to average several readings before storing them: fifteen readings, all within 1 sigma of the centre line.', [0.2, -0.3, 0.1, 0.4, -0.2, 0.0, 0.3, -0.4, 0.2, -0.1, 0.3, -0.3, 0.0, 0.2, -0.2]),
]
def build(seed):
    x0, cl, sg = baseline(); g = np.random.default_rng(seed); zs = []; marks = []   # marks: (event name, start, end) in sample numbers
    def calm(k):
        out = []
        while len(out) < k:
            v = float(g.normal(0, 0.8)); 
            if abs(v) < 1.7: out.append(round(v, 2))
        return out
    seq = list(x0); zlist = [None] * NB
    for name, rule, note, ev in EVENTS:
        for v in calm(int(g.integers(3, 6))): seq.append(round(cl + v * sg, 1)); zlist.append(v)
        s = len(seq) + 1
        for v in ev: seq.append(round(cl + v * sg, 1)); zlist.append(v)
        marks.append((name, rule, note, s, len(seq)))
    for v in calm(4): seq.append(round(cl + v * sg, 1))
    return seq, cl, sg, marks
def check(seq, cl, sg, marks):
    z = [(v - cl) / sg for v in seq]; fl = C.nelson_flags(seq, z)
    found = {}; bad = []
    for i, h in enumerate(fl):
        for r in h:
            ev = next((m for m in marks if m[3] <= i + 1 <= m[4]), None)
            if ev is None or r != ev[1] and not (r in (1, 5, 6) and ev[1] in (1, 5, 6, 2, 3, 8) ): pass
            found.setdefault(r, []).append(i + 1)
    return fl, found
def audit(seq, cl, sg, marks):
    """Returns (ok, report). Every event must trigger its own rule; flags outside the event windows are allowed only as the continuation (up to 4 points) of the previous event's own rule."""
    z = [(v - cl) / sg for v in seq]; fl = C.nelson_flags(seq, z); rep = []
    for name, rule, note, s, e in marks:
        if not any(rule in fl[i - 1] for i in range(s, e + 1)): return False, 'event %s missed' % name
    for i, h in enumerate(fl):
        n = i + 1
        for r in h:
            inwin = any(s <= n <= e for _n, rr, _t, s, e in marks)
            tail = any(rr == r and e < n <= e + 4 for _n, rr, _t, s, e in marks)
            if not inwin and not tail: return False, 'stray rule %d at %d' % (r, n)
    extra = {}
    for name, rule, note, s, e in marks:
        for n in range(s, e + 1):
            for r in fl[n - 1]:
                if r != rule: extra.setdefault(name, set()).add(r)
    return True, {k: sorted(v) for k, v in extra.items()}
if __name__ == '__main__':
    for seed in range(1, 400):
        seq, cl, sg, marks = build(seed); ok, rep = audit(seq, cl, sg, marks)
        if ok: print('seed', seed, 'n', len(seq), 'extra', rep, 'cl %.3f sg %.3f' % (cl, sg)); break
