"""Assembles the Master Black Belt lessons (batch files ymb1.py, ymb2.py ...). The hand-built III.B performance lab is in lessons2.py."""
import importlib, os
BATCHES = [m for m in ('ymb1', 'ymb2', 'ymb3', 'ymb4', 'ymb5', 'ymb6', 'ymb7', 'ymb8', 'ymb9', 'ymb10', 'ymb11', 'ymb12', 'ymb13') if os.path.exists(os.path.join(os.path.dirname(__file__), m + '.py'))]
MODS = [importlib.import_module(m) for m in BATCHES]
ALL = [l for m in MODS for l in m.LESSONS]
try:
    import ymb_depth, ymb_depth2, ymb_depth3, ymb_depth4, ymb_depth5
    for _l in ALL:
        _d = ymb_depth.DEPTH.get(_l['slug'])
        if _d: _l['learn'] = _l['learn'] + _d()
except ImportError: pass
try:
    import ymb_figs
    for _l in ALL:
        _f = ymb_figs.FIGS.get(_l['slug'])
        if _f and '<figure' not in _l.get('learn', ''): _l['learn'] = _l['learn'] + '<h3>%s</h3>%s' % _f
except ImportError: pass

def lessons():
    res = {}
    for les in ALL:
        k = les['key']
        lid = 'master.%s-%s.%s' % (k[0].lower(), k[1].lower(), les['slug'])
        les['id'] = lid
        res.setdefault(('master',) + k, []).append(dict(id=lid, slug=les['slug'], title=les['title'], level=les['level'], minutes=les['minutes'], kind='lab', summary=les['summary']))
    return res

def content(lid):
    for les in ALL:
        if les['id'] == lid: return les

import belt_fix
belt_fix.fix(ALL, 'Master Black Belt')
import praise_strip; praise_strip.fix(ALL)
