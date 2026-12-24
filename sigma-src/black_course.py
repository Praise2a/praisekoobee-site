"""Assembles the Black Belt lessons written so far (batch files yb1.py, yb2.py ...). The hand-built VII.A interaction lesson is in lessons2.py."""
import importlib, os
BATCHES = [m for m in ('yb1', 'yb2', 'yb3', 'yb4', 'yb5', 'yb6', 'yb7', 'yb8') if os.path.exists(os.path.join(os.path.dirname(__file__), m + '.py'))]
MODS = [importlib.import_module(m) for m in BATCHES]
ALL = [l for m in MODS for l in m.LESSONS]

def lessons():
    res = {}
    for les in ALL:
        k = les['key']
        lid = 'black.%s-%s.%s' % (k[0].lower(), k[1].lower(), les['slug'])
        les['id'] = lid
        res.setdefault(('black',) + k, []).append(dict(id=lid, slug=les['slug'], title=les['title'], level=les['level'], minutes=les['minutes'], kind='lab', summary=les['summary']))
    return res

def content(lid):
    for les in ALL:
        if les['id'] == lid: return les
