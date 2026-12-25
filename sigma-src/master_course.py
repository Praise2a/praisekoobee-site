"""Assembles the Master Black Belt lessons (batch files ymb1.py, ymb2.py ...). The hand-built III.B performance lab is in lessons2.py."""
import importlib, os
BATCHES = [m for m in ('ymb1', 'ymb2', 'ymb3', 'ymb4', 'ymb5', 'ymb6', 'ymb7', 'ymb8', 'ymb9', 'ymb10', 'ymb11', 'ymb12', 'ymb13') if os.path.exists(os.path.join(os.path.dirname(__file__), m + '.py'))]
MODS = [importlib.import_module(m) for m in BATCHES]
ALL = [l for m in MODS for l in m.LESSONS]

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
