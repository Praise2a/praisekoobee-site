"""Assembles the Green Belt lessons written so far (batch files yg1.py, yg2.py ...). Domain II to VI lessons; III.A is the hand-built lab in build_six_sigma.py."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import importlib
BATCHES = [m for m in ('yg1', 'yg2', 'yg3', 'yg4', 'yg5') if os.path.exists(os.path.join(os.path.dirname(__file__), m + '.py'))]
MODS = [importlib.import_module(m) for m in BATCHES]
ALL = [l for m in MODS for l in m.LESSONS]

def lessons():
    res = {}
    for les in ALL:
        k = les['key']
        lid = 'green.%s-%s.%s' % (k[0].lower(), k[1].lower(), les['slug'])
        les['id'] = lid
        res.setdefault(('green',) + k, []).append(dict(id=lid, slug=les['slug'], title=les['title'], level=les['level'], minutes=les['minutes'], kind='lab', summary=les['summary']))
    return res

def content(lid):
    for les in ALL:
        if les['id'] == lid: return les

SECNAME = {}

# deep lessons replace the first-pass ones by slug (batch files ygd1.py, ygd2.py ...)
def _apply_deep():
    deep = {}
    for m in ('ygd1', 'ygd2', 'ygd3', 'ygd4', 'ygd5', 'ygd6'):
        if os.path.exists(os.path.join(os.path.dirname(__file__), m + '.py')):
            mod = importlib.import_module(m)
            for les in getattr(mod, 'LESSONS', []): deep[les['slug']] = les
    ALL[:] = [deep.get(l['slug'], l) for l in ALL]
_apply_deep()

import belt_fix
belt_fix.fix(ALL, 'Green Belt')
import praise_strip; praise_strip.fix(ALL)
