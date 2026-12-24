"""Shared builder for question banks. Every item is original. Status stays 'machine-checked' until a person reviews it.
Q(...) takes the correct option first and three distractors; the stored position of the correct answer rotates with the family
number so keys are balanced (the engine shuffles again at draw time)."""
from collections import Counter

def make(belt, prefix, dom, start=0):
    n = [start]
    def Q(level, diff, topic, stem, correct, wrongs, why_ok, whys_bad, calc='', concept='', data=''):
        assert len(wrongs) == 3 and len(whys_bad) == 3, stem
        n[0] += 1; fam = '%s-%s-%03d' % (prefix, dom, n[0])
        pos = n[0] % 4
        opts = list(wrongs); opts.insert(pos, correct)
        whys = list(whys_bad); whys.insert(pos, why_ok)
        ids = ['%s-%s' % (fam, c) for c in 'abcd']
        return dict(id=fam + '.v1', family=fam, version=1, belt=belt, domain=dom, objective=topic, level=level, difficulty=diff, type='single-best',
                    stem=stem, data=data, options=[dict(id=i, text=t) for i, t in zip(ids, opts)], correct=ids[pos],
                    why={i: w for i, w in zip(ids, whys)}, calc=calc, lesson=None, concept=concept or topic, status='machine-checked')
    return Q

def check(items, quota=None):
    fam = [i['family'] for i in items]; assert len(set(fam)) == len(fam)
    stems = [i['stem'].lower() for i in items]; assert len(set(stems)) == len(stems), 'duplicate stem'
    for i in items:
        assert len(i['options']) == 4 and i['correct'] in [o['id'] for o in i['options']]
        texts = [o['text'].strip().lower() for o in i['options']]; assert len(set(texts)) == 4, i['stem']
        assert all(len(w) >= 15 for w in i['why'].values()), ('short explanation', i['family'])
    pos = Counter('abcd'[[o['id'] for o in i['options']].index(i['correct'])] for i in items)
    return dict(pos)
