#!/usr/bin/env python3
"""Adds a 'Keep going' block (suggested level, related resources, next step) to Lean Sensei courses and Lean Games. Idempotent.

Run:  python3 -I nav-src/build_related.py praisekoobee-github-pages
Levels are suggested by the site author's assistant from the subject matter, and are labelled as suggestions.
"""
import os, re, sys, html
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
def T(u):
    p = os.path.join(ROOT, u.strip('/'), 'index.html')
    s = open(p, encoding='utf-8').read()
    h = re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S)
    if h and re.sub(r'<[^>]+>', '', h.group(1)).strip():
        t = html.unescape(re.sub(r'<[^>]+>', '', h.group(1)))
    else:
        t = html.unescape(re.search(r'<title>(.*?)</title>', s, re.S).group(1)).split('|')[0]
    return re.sub(r'\s+', ' ', t).strip().rstrip('.')
G = '/library/glossary/'
MAP = {
 '/lean-sensei/eight-wastes-and-flow/': ('Introductory', ['/lean-games/one-piece-flow/', '/lean-games/lean-factory-floor/', G], '/lean-sensei/value-stream-mapping/'),
 '/lean-sensei/value-stream-mapping/': ('Intermediate', ['/lean-games/value-stream-map/', G], '/lean-sensei/pull-kanban-and-heijunka/'),
 '/lean-sensei/5s-visual-management/': ('Introductory', ['/lean-games/5s-workplace/', '/library/templates/5s-audit-workbook/', G], '/lean-sensei/standard-work/'),
 '/lean-sensei/standard-work/': ('Intermediate', ['/library/templates/5s-audit-workbook/', '/lean-sensei/line-balancing/', G], '/lean-sensei/kaizen-and-sustainment/'),
 '/lean-sensei/pull-kanban-and-heijunka/': ('Intermediate', ['/lean-games/heijunka-production-leveling/', '/lean-games/lean-factory-floor/', G], '/lean-sensei/kaizen-and-sustainment/'),
 '/lean-sensei/kaizen-and-sustainment/': ('Intermediate', ['/library/templates/root-cause-analysis-workbook/', '/library/templates/a3-problem-solving-report/', '/learning-hub/articles/why-improvements-slip-back/'], '/lean-sensei/oee-ooe-and-teep/'),
 '/lean-sensei/oee-ooe-and-teep/': ('Advanced', ['/lean-games/smed-changeover/', '/frameworks/dift-index/', '/learning-hub/articles/when-a-good-oee-hides-a-bad-week/'], '/lean-sensei/line-balancing/'),
 '/lean-sensei/line-balancing/': ('Advanced', ['/lean-games/one-piece-flow/', '/lean-sensei/standard-work/', G], '/lean-sensei/jidoka/'),
 '/lean-sensei/jidoka/': ('Advanced', ['/lean-games/jidoka-andon/', '/library/templates/root-cause-analysis-workbook/', G], '/lean-sensei/jishuken/'),
 '/lean-sensei/jishuken/': ('Advanced', ['/library/templates/a3-problem-solving-report/', '/lean-sensei/kaizen-and-sustainment/', G], '/lean-sensei/theory-of-constraints/'),
 '/lean-sensei/theory-of-constraints/': ('Advanced', ['/lean-games/run-the-funnel/', '/lean-sensei/line-balancing/', G], '/assessment/'),
 '/lean-sensei/total-productive-maintenance/': ('Advanced', ['/lean-sensei/oee-ooe-and-teep/', '/frameworks/dift-index/', '/library/templates/root-cause-analysis-workbook/', G], '/assessment/'),
 '/lean-games/lean-factory-floor/': ('Introductory', ['/lean-sensei/eight-wastes-and-flow/', G], '/lean-games/one-piece-flow/'),
 '/lean-games/one-piece-flow/': ('Introductory', ['/lean-sensei/eight-wastes-and-flow/', G], '/lean-games/smed-changeover/'),
 '/lean-games/smed-changeover/': ('Intermediate', ['/lean-sensei/oee-ooe-and-teep/', G], '/lean-games/jidoka-andon/'),
 '/lean-games/jidoka-andon/': ('Intermediate', ['/lean-sensei/jidoka/', G], '/lean-games/value-stream-map/'),
 '/lean-games/value-stream-map/': ('Intermediate', ['/lean-sensei/value-stream-mapping/', G], '/lean-games/5s-workplace/'),
 '/lean-games/5s-workplace/': ('Introductory', ['/lean-sensei/5s-visual-management/', '/library/templates/5s-audit-workbook/'], '/lean-games/run-the-funnel/'),
 '/lean-games/run-the-funnel/': ('Intermediate', ['/frameworks/g-framework/', '/learning-hub/articles/why-your-project-list-never-gets-shorter/'], '/lean-games/heijunka-production-leveling/'),
 '/lean-games/heijunka-production-leveling/': ('Intermediate', ['/lean-sensei/pull-kanban-and-heijunka/', G], '/lean-games/'),
}
CSS = '''<style>.kg{max-width:1100px;margin:0 auto;padding:44px 24px 56px;border-top:1px solid var(--line)}.kg h2{font-family:var(--display);font-weight:400;font-size:1.6rem;margin:0 0 14px}.kg .lv{display:inline-block;font-size:.7rem;letter-spacing:.14em;text-transform:uppercase;border:1px solid var(--line);padding:4px 10px;color:var(--t2,#CFC8BE);margin:0 0 14px}.kg ul{margin:0 0 16px;padding-left:1.2em;line-height:1.7}.kg a{color:var(--accent)}.kg p{margin:0 0 10px;color:var(--t2,#CFC8BE);line-height:1.6}.kg small{color:var(--t3,#9a9288)}</style>'''
def esc(s): return html.escape(s, quote=True)
n = 0
for u, (lvl, rel, nxt) in MAP.items():
    p = os.path.join(ROOT, u.strip('/'), 'index.html')
    if not os.path.exists(p): continue
    s = open(p, encoding='utf-8').read()
    items = ''.join('<li><a href="%s">%s</a></li>' % (r, esc(T(r))) for r in rel)
    nx = 'Next: <a href="%s">%s</a>. ' % (nxt, esc(T(nxt)) if nxt != '/lean-games/' else 'All Lean Games') if nxt else ''
    block = ('<!-- kg:start -->\n<aside class="kg" aria-labelledby="kg-h">%s<h2 id="kg-h">Keep going</h2><p class="lv">Suggested level: %s</p>'
             '<ul>%s</ul><p>%s<a href="/learning-hub/#pathways">See the learning pathways</a> or <a href="/assessment/">check where your system stands</a>.</p>'
             '<p><small>The level is a suggestion based on the subject, not a graded assessment.</small></p></aside>\n<!-- kg:end -->\n') % (CSS, lvl, items, nx)
    s = re.sub(r'<!-- kg:start -->.*?<!-- kg:end -->\n', '', s, flags=re.S)
    i = s.rfind('</main>', 0, s.find('<!-- pk-footer:start -->'))
    if i < 0: print('no main', u); continue
    s = s[:i] + block + s[i:]
    open(p, 'w', encoding='utf-8').write(s); n += 1
print('related blocks on %d pages' % n)
