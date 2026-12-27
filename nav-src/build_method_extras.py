#!/usr/bin/env python3
"""Adds a FAQ, related learning and advisory block to each Koobee Method framework page. Idempotent (markers).

Run:  python3 -I nav-src/build_method_extras.py praisekoobee-github-pages
Every answer restates what the page itself, or Praise's own decisions, already say. Nothing new is claimed.
"""
import os, re, sys, json, html
ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
SITE = 'https://praisekoobee.com'

DATA = {
 'dift-index': dict(name='the DIFT Downtime Index', faq=[
   ('What does the DIFT Downtime Index score?', 'Unscheduled downtime events, on four dimensions: Duration, Impact, Frequency and Trend. The weighted score gives a priority that can be ranked and governed.'),
   ('Where does it sit in the Asymmetric Funnel?', 'The DIFT Downtime Index belongs to strategy planning and acts at G0 to G2. It shows why a project is needed before the project competes for execution capacity.'),
   ('Is the worked example on the page real data?', 'No. The worked example uses synthetic data, so it does not reflect a real site. The method was validated on three weld lines.')],
   learn=[('OEE, OOE and TEEP (course)', '/lean-sensei/oee-ooe-and-teep/'), ('When a good OEE hides a bad week (article)', '/learning-hub/articles/when-a-good-oee-hides-a-bad-week/'), ('Root cause analysis workbook (template)', '/library/templates/root-cause-analysis-workbook/')],
   adv='Downtime prioritization sits within strategy planning and portfolio governance.'),
 'profit': dict(name='the One-Page Gate Case (PROFIT)', faq=[
   ('What are the six elements?', 'Problem, Recommendation, Options, Financial impact, Implementation and Threats, in that order.'),
   ('Why does the recommendation come second?', 'A decision maker reads the answer first. Putting the recommendation second means every other element is read as support for a specific decision.'),
   ('Where is the One-Page Gate Case used?', 'In capital and continuous improvement gate reviews. It has been applied in all eight mills.')],
   learn=[('What a business case must prove before a project starts (article)', '/learning-hub/articles/what-a-business-case-must-prove/'), ('CAPEX gate deliverables (article)', '/learning-hub/articles/capex-gate-deliverables/'), ('Pugh matrix (template)', '/library/templates/pugh-matrix/')],
   adv='Business case development for capital and improvement projects is part of strategy planning and capital project governance.'),
 'g-framework': dict(name='the Dual-Funnel Stage-Gate System (G-Framework)', faq=[
   ('What is the neck of the funnel?', 'G3. It is a hard work-in-progress limit, so the plant keeps finishing projects instead of starting more.'),
   ('What does a project need to enter the funnel?', 'A business case tied to safety, quality, cost, delivery or people. Nothing enters G1 without one.'),
   ('Where is it used?', 'The Dual-Funnel Stage-Gate System is in production across the eight mills.')],
   learn=[('Why your project list never gets shorter (article)', '/learning-hub/articles/why-your-project-list-never-gets-shorter/'), ('Run the Funnel (game)', '/lean-games/run-the-funnel/'), ('Front-end loading and the Asymmetric Funnel (article)', '/learning-hub/articles/front-end-loading-and-the-asymmetric-funnel/')],
   adv='Portfolio governance, stage-gate design and WIP control are the core of strategy deployment.'),
 'petrol': dict(name='the G2 Readiness Filter (PETROL)', faq=[
   ('What does the G2 Readiness Filter check?', 'Six dimensions of feasibility, completed before an initiative is allowed to sit in the project backlog as pullable.'),
   ('Why only at G2?', 'Feasibility is planning work. At G2 it catches a technically sound but operationally impossible initiative before it consumes a scarce execution slot.'),
   ('Does it replace the business case?', 'No. The business case, for example the One-Page Gate Case, says why the work is worth doing. The G2 Readiness Filter asks whether it can be done here.')],
   learn=[('What a business case must prove before a project starts (article)', '/learning-hub/articles/what-a-business-case-must-prove/'), ('Operational readiness worked example', '/learning-hub/case-studies/operational-readiness/')],
   adv='Feasibility assessment is part of strategy planning and capital project governance.'),
 'higher-sid': dict(name='the Connected-Plant Maturity Model (H.I.G.H.E.R. S.I.D.)', faq=[
   ('What is it for?', 'Seeing a plant as a connected system, so that departments stop defending their own numbers at the expense of the whole.'),
   ('How is it organized?', 'Three phases and nine elements, described on this page.'),
   ('Is it used on its own?', 'It was used alongside Prosci\u2019s 4P\u2019s in the business system rollout.')],
   learn=[('Eight wastes and flow (course)', '/lean-sensei/eight-wastes-and-flow/'), ('Value stream mapping (course)', '/lean-sensei/value-stream-mapping/'), ('Theory of Constraints (course)', '/lean-sensei/theory-of-constraints/')],
   adv='Systems thinking supports strategy deployment, where the target has to survive the boundaries between departments.'),
 'post-at-lab': dict(name='Actionable KPI Architecture (POST AT LAB)', faq=[
   ('What is it?', 'A KPI design framework for building measures people can act on, rather than measures that only report.'),
   ('How is it structured?', 'Nine checks in three stages, applied to each measure.'),
   ('Who is it written for?', 'Operations leaders who inherit a scorecard nobody trusts.')],
   learn=[('OEE, OOE and TEEP (course)', '/lean-sensei/oee-ooe-and-teep/'), ('When a good OEE hides a bad week (article)', '/learning-hub/articles/when-a-good-oee-hides-a-bad-week/'), ('Self-assessment: performance management', '/assessment/')],
   adv='KPI and performance management design is part of strategy planning.'),
 'scale': dict(name='SCALE', faq=[
   ('What are the five stages?', 'Screen, Calibrate, Agree, Launch and Evaluate, each with a gate that decides whether to go ahead, adapt or stop.'),
   ('Why does leadership choose the target step?', 'With a year of batches per mix, neighbouring percentile cut points cannot be told apart statistically. The data show the consequence of each step, and leadership chooses one according to the commitments it will make.'),
   ('Where does SCALE sit in the Asymmetric Funnel?', 'SCALE acts at G4 to G5, the deployment side. The target is applied and tracked once the line owns the process, and kept live through sustainment.'),
   ('How is the target tracked?', 'Each day the database applies the target of every mix that ran and recalculates the blended target for those mixes. Weekly and monthly results are sums of the daily records, never averages of percentages.'),
   ('Is SCALE an improvement framework?', 'No. SCALE is for setting and applying yield targets. The improvement comes from the projects leadership commits to, such as Green Belt projects, Kaizen, Kaizen blitzes and Black Belt projects, and SCALE sizes the target to match. Plant results are confidential and not reported here, so nothing on the page shows that it has raised yield.')],
   learn=[('When a good OEE hides a bad week (article)', '/learning-hub/articles/when-a-good-oee-hides-a-bad-week/'), ('Control chart template', '/library/templates/control-chart-template/')],
   adv='Target setting and performance management are part of strategy deployment.'),
 '4d-approach': dict(name='the 4D Capital Revalidation Protocol (4D Approach)', faq=[
   ('What are the four phases?', 'Discover, Design, Decide and Deliver, with a gate after each.'),
   ('What is it built for?', 'Capital programs where the specification was fixed years before the doors open. It revalidates requirements with the people who will have to live with them.'),
   ('Is there a worked example?', 'Yes. The operational readiness case study lays the 4D Capital Revalidation Protocol along capital gates G0 to G5, with invented figures that are labelled as such.')],
   learn=[('Operational readiness worked example', '/learning-hub/case-studies/operational-readiness/'), ('CAPEX gate deliverables (article)', '/learning-hub/articles/capex-gate-deliverables/')],
   adv='Capital project governance and operational readiness.'),
}
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fw_names as FN
ALL = [(FN.NAMES[k]['name'], FN.url(k)) for k in FN.CORE_ORDER + FN.SUPPORT_ORDER]
CSS = '''<style>
.fx-more{padding:64px 0 56px;border-top:1px solid var(--line)}
.fx-more h2{font-family:var(--display);font-weight:400;font-size:clamp(1.6rem,3vw,2.1rem);margin:0 0 18px}
.fx-more h3{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);font-weight:500;margin:0 0 10px}
.fx-grid{display:grid;grid-template-columns:1.3fr 1fr;gap:56px}
.fx-more details{border-top:1px solid var(--line);padding:14px 0}.fx-more details:last-of-type{border-bottom:1px solid var(--line)}
.fx-more summary{cursor:pointer;color:var(--paper);font-weight:500;min-height:24px}
.fx-more details p{margin:10px 0 0;color:var(--t2,#CFC8BE);line-height:1.65;max-width:62ch}
.fx-more ul{margin:0 0 26px;padding:0;list-style:none}.fx-more li{margin:0 0 8px;line-height:1.5}
.fx-more a{color:var(--accent)}.fx-more p.fx-adv{color:var(--t2,#CFC8BE);line-height:1.6;margin:0 0 26px}
@media (max-width:820px){.fx-grid{grid-template-columns:1fr;gap:32px}}
</style>'''

def esc(s): return html.escape(s, quote=True)

def build(slug, d):
    faq = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (esc(q), esc(a)) for q, a in d['faq'])
    rel = ''.join('<li><a href="%s">%s</a></li>' % (u, esc(n)) for n, u in ALL if u.rstrip('/#').split('/')[-1] != slug and not (slug == 'g-framework' and n in ('Dual-Funnel Stage-Gate System', 'The Asymmetric Funnel')))
    learn = ''.join('<li><a href="%s">%s</a></li>' % (u, esc(n)) for n, u in d['learn'])
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in d['faq']]}
    return '''<!-- fx:start -->
<section class="fx-more" id="questions" aria-labelledby="fx-h"><div class="wrap">
<div class="fx-grid">
<div><h2 id="fx-h">Questions about %s</h2>%s</div>
<div><h3>Related frameworks</h3><ul>%s</ul><h3>Learn more</h3><ul>%s</ul><h3>In advisory work</h3><p class="fx-adv">%s <a href="/advisory/">Explore Advisory Services</a></p></div>
</div></div></section>
%s
<script type="application/ld+json" data-pk="faq">
%s
</script>
<!-- fx:end -->
''' % (esc(d['name']), faq, rel, learn, esc(d['adv']), CSS, json.dumps(ld, ensure_ascii=False, indent=1))

n = 0
for slug, d in DATA.items():
    p = os.path.join(ROOT, 'frameworks', slug, 'index.html')
    s = open(p, encoding='utf-8').read()
    block = build(slug, d)
    if '<!-- fx:start -->' in s:
        s = re.sub(r'<!-- fx:start -->.*?<!-- fx:end -->\n', lambda m: block, s, flags=re.S)
    else:
        assert '</article>' in s, slug
        s = s.replace('</article>', '</article>\n' + block, 1)
    s = s.replace('<a href="/advisory/">How I work &rarr;</a>', '<a href="/advisory/">Explore Advisory Services &rarr;</a>')
    open(p, 'w', encoding='utf-8').write(s); n += 1
print('method extras on %d pages' % n)
