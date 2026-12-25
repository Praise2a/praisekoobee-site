"""Compact builder for the Master Black Belt gap lessons. Original wording; invented Prairie Works data; every number is computed in the lesson module."""
from ymbc import *
TIT = '(%s)' % SIM
STEP = ['Step 1', 'Step 2', 'Step 3', 'Step 4', 'Step 5']
def Q(key, slug, title, level, summary, hook, scenario, objective, learn, second, second_point, data, nums, checked, dec, write, form, mcqs, assign, review, terms, steps, indep_qa, dl, minutes=55):
    """dec = (question, [opt0, opt1, opt2], correct_index, [why0, why1, why2]); write = (prompt, model_html, rubric_labels); mcqs = [(question, correct, wrong1, wrong2)]."""
    r = RUB(*[('r%d' % (i + 1), lab, ('No', 'Partly', 'Yes')) for i, lab in enumerate(write[2])])
    ck = [mcq(q, [c, w1, w2], 0, ['Right.', 'No.', 'No.']) for q, c, w1, w2 in mcqs]
    G = guided(*[('Step %d. %s|' % (i + 1, a), [b]) for i, (a, b) in enumerate(steps)])
    I = indep(indep_qa[0], indep_qa[1])
    return ML(key, slug, title, level, minutes, summary, hook, scenario, objective, learn,
              second[0], p(second[1]) + h('The point') + p(second_point), data,
              [num(n[0], n[1], n[2], n[3], n[4]) for n in nums], checked,
              dd(dec[0], dec[1], dec[2], dec[3]), (write[0], write[1], r), form, ck, assign, review, terms, G, I, DL(dl[0], dl[1]))
