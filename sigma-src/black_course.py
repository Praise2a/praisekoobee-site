"""Assembles the Black Belt lessons written so far (batch files yb1.py, yb2.py ...). The hand-built VII.A interaction lesson is in lessons2.py."""
import importlib, os
BATCHES = [m for m in ('yb1', 'yb2', 'yb3', 'yb4', 'yb5', 'yb6', 'yb7', 'yb8', 'yb9', 'yb10', 'yb11', 'yb12', 'yb13', 'yb14', 'yb15', 'yb16', 'yb17', 'yb18') if os.path.exists(os.path.join(os.path.dirname(__file__), m + '.py'))]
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

# deep lessons replace the first-pass ones by slug (batch files ybd1.py, ybd2.py ...)
def _apply_deep():
    deep = {}
    for m in ('ybd1', 'ybd2', 'ybd3', 'ybd4', 'ybd5', 'ybd6', 'ybd7', 'ybd8'):
        if os.path.exists(os.path.join(os.path.dirname(__file__), m + '.py')):
            mod = importlib.import_module(m)
            for les in getattr(mod, 'LESSONS', []): deep[les['slug']] = les
    ALL[:] = [deep.get(l['slug'], l) for l in ALL]
_apply_deep()

try:
    import yb_figs
    for _l in ALL:
        _f = yb_figs.FIGS.get(_l['slug'])
        if _f and '<figure' not in _l.get('learn', ''): _l['learn'] = _l['learn'] + '<h3>%s</h3>%s' % _f
except ImportError: pass

import belt_fix
belt_fix.fix(ALL, 'Black Belt')
import praise_strip; praise_strip.fix(ALL)
