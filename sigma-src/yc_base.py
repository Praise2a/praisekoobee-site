"""Helpers and the generic lab-lesson builder for the Yellow Belt course.
A lesson is a dict (see render()). All figures are invented (fictional manufacturer Prairie Works) and, where a number is
asked for, the expected answer is computed in code from the same data the page shows."""
import html, math, re
import lessons2 as L2
E = html.escape
SIM = 'Simulated data from the fictional manufacturer Prairie Works.'

def tbl(caption, head, rows, rowhead=True):
    h = '<table><caption>%s</caption><thead><tr>%s</tr></thead><tbody>' % (E(caption), ''.join('<th scope="col">%s</th>' % E(str(c)) for c in head))
    for r in rows:
        h += '<tr>' + ''.join(('<th scope="row">%s</th>' if (i == 0 and rowhead) else '<td>%s</td>') % E(str(c)) for i, c in enumerate(r)) + '</tr>'
    return h + '</tbody></table>'

def sipoc_html(caption, cols):
    h = '<div class="ss-sipoc" role="group" aria-label="%s"><p class="ss-cap">%s</p><div class="ss-sipoc-grid">' % (E(caption), E(caption))
    for name, items in cols:
        h += '<div><h4>%s</h4><ul>%s</ul></div>' % (E(name), ''.join('<li>%s</li>' % E(x) for x in items))
    return h + '</div></div>'

_DEF = re.compile(r'^<b>([^<:]+?):?</b>:?\s+(.+)$', re.S)
_HEADS = {'Team member': ('Role', 'What they do'), 'Forming': ('Stage', 'What it looks like and what helps'), 'Brainstorming': ('Technique', 'How it works'), 'Agenda': ('Meeting element', 'What it is'),
          'Mean': ('Measure', 'How it works'), 'Range': ('Measure', 'How it works'), 'Check sheet': ('Tool', 'What it does'), 'Suppliers': ('SIPOC column', 'What goes in it'), 'Accuracy': ('Term', 'What it means'),
          'Plan': ('PDCA step', 'What you do'), 'Problem statement': ('Charter part', 'What it says'), 'Normal': ('Distribution', 'What it looks like')}
def ul(*items, head=None):
    ms = [_DEF.match(i) for i in items]
    if len(items) >= 2 and all(ms):
        h0 = head or _HEADS.get(ms[0].group(1).strip(), ('Term', 'What it means'))
        return '<table class="ss-deftab"><thead><tr><th scope="col">%s</th><th scope="col">%s</th></tr></thead><tbody>%s</tbody></table>' % (E(h0[0]), E(h0[1]), ''.join('<tr><th scope="row">%s</th><td>%s</td></tr>' % (E(m.group(1).strip()), m.group(2)) for m in ms))
    return '<ul>' + ''.join('<li>%s</li>' % i for i in items) + '</ul>'
def ol(*items): return '<ol>' + ''.join('<li>%s</li>' % i for i in items) + '</ol>'
def p(*t): return ''.join('<p>%s</p>' % x for x in t)
def h(t): return '<h3>%s</h3>' % t
def fmt(x, nd=2): return ('%.' + str(nd) + 'f') % x

def num(field, label, answer, tol, hint, unit=''):
    return '<p>%s%s <input type="number" step="any" data-field="%s" data-answer="%s" data-tol="%s" data-hint="%s"> <span class="lab-nfb" role="status"></span></p>' % (
        E(label), (' (%s)' % E(unit)) if unit else '', field, answer, tol, E(hint))

def mc(ans):  # tolerance helper: half a unit in the last printed digit, plus a hair
    return ans

def render(les):
    """les keys: id, title, level, minutes, minutes_text, eyebrow, scenario, predict, objective, learn, example, data, nums,
    decide, write, check, assign, review"""
    pr = les.get('predict')
    learn = '<section role="tabpanel" id="p-learn" data-step="learn" aria-labelledby="t-learn" class="ss-panel"><h2>%s</h2><p class="ss-sim">%s</p>%s' % (E(les['hook']), SIM, p(les['scenario']))
    if pr:
        learn += L2.predict(pr[0], pr[1], pr[2])
    learn += '<h3>Objective</h3><p class="ss-obj">%s</p>' % les['objective']
    learn += les['learn']
    learn += '<p class="ss-acts"><a class="btn btn-solid ss-sm" href="#example" data-goto="example">Next: worked example</a></p></section>'
    example = '<section role="tabpanel" id="p-example" data-step="example" aria-labelledby="t-example" class="ss-panel" hidden><h2>%s</h2><p class="ss-sim">Simulated data, fictional setting.</p>%s<p class="ss-acts"><a class="btn btn-solid ss-sm" href="#try" data-goto="try">Next: try it</a></p></section>' % (E(les['example_title']), les['example'])
    d = les['decide']
    t = '<section role="tabpanel" id="p-try" data-step="try" aria-labelledby="t-try" class="ss-panel ss-form" hidden><h2>%s: practice</h2><p class="ss-sim">%s</p><div id="lab-gate"></div>' % (E(les['title']), SIM)
    t += '<h3>Step 1. Look at the evidence</h3>' + les.get('data', '<p>No data table in this lesson. Use the worked example.</p>')
    n = 2
    if les.get('nums'):
        t += '<h3>Step %d. Work out the numbers</h3>%s' % (n, les.get('nums_intro', ''))
        t += '<div class="ss-form">' + ''.join(les['nums']) + '<button type="button" class="btn btn-ghost ss-sm" id="lab-check-nums">Check my numbers</button> <span id="lab-nums-sum" class="ss-dim" role="status"></span></div>'
        n += 1
    t += '<h3>Step %d. Decide</h3>%s' % (n, L2.decide(d[0], d[1], d[2], d[3], d[4]))
    n += 1
    w = les['write']
    if les.get('write_grid'):
        cols = les['write_grid']; rows = les.get('write_rows', 3)
        g = '<table class="ss-fill"><caption>Fill in your own process. Two entries per column at least.</caption><thead><tr>%s</tr></thead><tbody>' % ''.join('<th scope="col">%s</th>' % E(c) for c in cols)
        for r in range(rows):
            g += '<tr>' + ''.join('<td><input type="text" id="g_%d_%d" data-field="g_%d_%d" data-export="%s %d" aria-label="%s, entry %d"%s></td>' % (ci, r, ci, r, E(c), r + 1, E(c), r + 1, ' data-required="2"' if r < 2 else '') for ci, c in enumerate(cols)) + '</tr>'
        g += '</tbody></table>'
        for k, lab in (('start', 'Where the process starts'), ('end', 'Where the process ends')):
            g += '<p><label for="f_%s"><b>%s</b></label><br><input type="text" id="f_%s" class="ss-wide" data-field="%s" data-required="3" data-export="%s"></p>' % (k, lab, k, k, lab)
        t += '<h3>Step %d. Write it up</h3><p>%s</p>%s<p class="ss-dim">Your entries are saved on this device as you type.</p>' % (n, w[0], g)
    else:
        t += '<h3>Step %d. Write it up</h3><p>%s</p>%s' % (n, w[0], L2.revbox('write', 'Your answer', 6, w[3] if len(w) > 3 else 60))
    t += L2.common_lab_buttons()
    t += ('<div id="lab-solution" data-after hidden class="ss-callout"><h3>Model response and rubric</h3>%s%s<p class="ss-dim">Your wording will differ. Compare the substance, not the phrasing.</p>%s'
          '<div class="ss-acts"><button type="button" class="btn btn-solid ss-sm" id="lab-review">I have reviewed this feedback</button></div></div>') % (
        ('<p><b>Checked values:</b> %s</p>' % les['checked']) if les.get('checked') else '', w[1], L2.rubric(w[2]))
    t += '</section>'
    qs = ''.join(L2.retr(i + 1, c[0], c[1], c[2], c[3]) for i, c in enumerate(les['check']))
    check = ('<section role="tabpanel" id="p-check" data-step="check" aria-labelledby="t-check" class="ss-panel" hidden><h2>Retrieval check</h2><p>Five questions with immediate feedback. They are lesson questions, kept apart from the practice exam banks.</p>%s'
             '<h3>Workplace assignment</h3><p>%s</p><h3>Review prompt for next week</h3><p>%s</p></section>') % (qs, les['assign'], les['review'])
    return dict(learn=learn, example=example, try_=t, check=check, eyebrow=les['eyebrow'], title=les['title'], level=les['level'], minutes_text=les['minutes_text'])

def terms_drawer(terms):
    return '<dl>' + ''.join('<dt><b>%s</b></dt><dd>%s</dd>' % (E(a), E(b)) for a, b in terms) + '</dl>'

def rub3(*triples):
    """each triple: (key, label, (a0, a1, a2))"""
    return [(k, l, list(a)) for k, l, a in triples]
