"""Assembles the Yellow Belt course: section tree (BoK codes seen in the public ASQ CSSYB insert; handbook chapters from its table of contents)
and the lesson list. Lesson I.A is the hand-built lab in lessons2.py; the others come from yc1.py and yc2.py."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import yc1, yc2, yc_forms
# deep lessons replace the first-pass ones, matched by slug
import ydeep1 as _d1, ydeep2 as _d2, ydeep3 as _d3, ydeep4 as _d4, ydeep5 as _d5, ydeep6 as _d6, ydeep7 as _d7, ydeep8 as _d8
_deep = {m.LESSON['slug']: m.LESSON for m in (_d1, _d2, _d3)}
_deep[_d4.LESSON1['slug']] = _d4.LESSON1; _deep[_d4.LESSON2['slug']] = _d4.LESSON2
for _l in _d5.LESSONS + _d6.LESSONS + _d7.LESSONS + _d8.LESSONS: _deep[_l['slug']] = _l
for _L in (yc1.LESSONS, yc2.LESSONS): _L[:] = [_deep.get(l.get('slug'), l) for l in _L]
import ydeep9_files as _x9
_DLS = {'waste-and-flow': 'stops, products, availability, performance, quality, OEE and TEEP, speed loss and overtime, with formulas.', 'voice-of-the-customer-to-ctq': 'claims Pareto, on-time share and the 40 tube lengths against the limits.', 'sipoc-and-the-supply-chain': 'delay days by cause, late share and the latest order day with a buffer.', 'planning-the-work': 'the task network with start, finish and slack.', 'collecting-data-you-can-trust': 'the week of coil-end rejects as a check sheet with reject rates.'}
for _L in (yc1.LESSONS, yc2.LESSONS):
    for _l in _L:
        if _l.get('slug') in _DLS and not _l.get('downloads'): _l['downloads'] = _x9.callout(_DLS[_l['slug']])
yc_forms.apply(yc1.LESSONS + yc2.LESSONS)
import praise_strip; praise_strip.fix(yc1.LESSONS + yc2.LESSONS)

CH = {('I', 'A'): (1, 2, 'Six Sigma foundations and principles'), ('I', 'B'): (2, 13, 'Lean foundations and principles'), ('I', 'C'): (3, 28, 'Six Sigma roles and responsibilities'),
      ('I', 'D'): (4, 33, 'Team basics'), ('I', 'E'): (5, 52, 'Quality tools and Six Sigma metrics'),
      ('II', 'A'): (6, 68, 'Project identification'), ('II', 'B'): (7, 80, 'Project management basics'),
      ('III', 'A'): (8, 92, 'Basic statistics'), ('III', 'B'): (9, 97, 'Data collection'), ('III', 'C'): (10, 104, 'Measurement system analysis'),
      ('IV', 'A'): (11, 112, 'Process analysis tools'), ('IV', 'B'): (12, 121, 'Root cause analysis'), ('IV', 'C'): (13, 131, 'Corrective action'), ('IV', 'D'): (14, 135, 'Preventive action'),
      ('IV', 'E'): (15, 137, 'Data analysis'), ('IV', 'F'): (16, 149, 'Correlation and regression'), ('IV', 'G'): (17, 156, 'Hypothesis testing'),
      ('V', 'A'): (18, 164, 'Improvement techniques'), ('V', 'B'): (19, 174, 'Control tools and documentation')}

def sections():
    out = {}
    for (rom, code), (ch, pg, title) in CH.items():
        src = 'Yellow Belt handbook (Ramu, 2nd ed., 2022) chapter %d, starting at printed page %d. Section code as printed in the public ASQ insert for this certification.' % (ch, pg)
        out.setdefault(rom, []).append((code, title, src))
    return out

def lessons():
    """key -> list of lesson meta dicts, in teaching order (I.A first)."""
    import re
    res = {}
    for les in yc1.LESSONS + yc2.LESSONS:
        k = (les['key'][0], les['key'][1])
        lid = 'yellow.%s-%s.%s' % (k[0].lower(), k[1].lower(), les['slug'])
        les['id'] = lid
        res.setdefault(('yellow',) + k, []).append(dict(id=lid, slug=les['slug'], title=les['title'], level=les['level'], minutes=les['minutes'], kind='lab', summary=les['summary']))
    return res

def content(lid):
    for les in yc1.LESSONS + yc2.LESSONS:
        if les['id'] == lid: return les

try:
    import yb_figs as _ybf
    for _l in yc1.LESSONS + yc2.LESSONS:
        _f = _ybf.FIGS.get(_l.get('slug'))
        if _f and '<figure' not in _l.get('learn', ''): _l['learn'] = _l['learn'] + '<h3>%s</h3>%s' % _f
except ImportError: pass
