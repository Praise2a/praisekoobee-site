#!/usr/bin/env python3
"""Builds /frameworks/scale/index.html from the PROFIT page shell. Idempotent.
Run: python3 -I nav-src/build_scale.py praisekoobee-github-pages   (before build_nav/build_method_extras/build_seo)
The paper behind SCALE is going to a journal or conference: no text, table, figure or number from it goes here.
The example is invented and labelled as such.
"""
import re, sys, os
R = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
s = open(os.path.join(R, 'frameworks/profit/index.html')).read()
TITLE = 'Mix-Adjusted Yield Targets | SCALE Framework'
DESC = 'SCALE is a five-stage method for setting yield targets by product mix: Screen, Calibrate, Agree, Launch and Evaluate, each with a gate. Not an improvement framework.'
# head and breadcrumbs
s = s.replace('Capital Project Business Case Development | PROFIT Framework', TITLE)
s = s.replace('A six-element structure for capital and continuous improvement business cases: Problem, Recommendation, Options, Financial impact, Implementation, Threats.', DESC)
s = s.replace('/frameworks/profit/', '/frameworks/scale/', 2)  # canonical and og:url
s = s.replace('"name":"PROFIT"}]}', '"name":"SCALE"}]}')
s = s.replace('data-route="profit"', 'data-route="scale"')
# article
a0 = s.index('<article class="page"'); a1 = s.index('</article>') + len('</article>')
ART = '''<article class="page" id="view-scale">
  <div class="wrap">
    <a class="back" href="/frameworks/">&larr; All Koobee Method Frameworks</a>
    <div class="page-head">
      <p class="eyebrow">Target setting</p>
      <h1>SCALE</h1>
      <p class="standfirst">A five-stage method for setting yield targets by product mix, in batch plants where not every product runs every day: Screen, Calibrate, Agree, Launch, Evaluate. Each stage ends in a gate that says whether to go ahead, adapt or stop. SCALE is for setting and applying targets. It is not an improvement framework.</p>
    </div>
    <div class="doc">
      <div class="prose">
        <h2>What SCALE is, and what it is not</h2>
        <p>SCALE is for setting yield targets and applying them. It is not an improvement framework. It does not find causes or fix losses. The improvement comes from the projects that leadership commits to, such as Green Belt projects, Kaizen, Kaizen blitzes and Black Belt projects, and SCALE sizes the target to match what those commitments should deliver.</p>
        <p>Kaizen is used here in Masaaki Imai's sense: continuous improvement by everyone, everywhere, every day (the 3Es, as Mark Graban describes in his 2023 tribute to Imai on LeanBlog.org). Kaizen is the everyday practice. A Kaizen blitz is the short, focused event aimed at one problem.</p>

        <h2>The problem it solves</h2>
        <p>A plant that makes many products on shared equipment usually has one yield target. The products are not equally easy to run, and only some of them run on any given day. That single number mixes two questions: how well the process is running, and which products happened to run.</p>
        <p>The usual way to set that number is last year's target plus a fixed percentage. It ignores the mix, and nobody checks the history to ask whether the result is realistic. The effect is familiar. The hardest products look like failures every month and the easiest ones look like successes without anyone trying. When the mix shifts from one day to the next, blended yield moves even though no process changed, and managers react to a change that is only the mix. Operators on difficult products are held to a number they cannot reach, and the easy products hide losses behind a target they clear anyway.</p>
        <p>SCALE separates the two questions. Each product mix gets a target built from its own batches over the last full twelve months. Leadership chooses how far above the median that target sits, according to what it will commit to in return. Each day, the plant target is built up from the targets of the mixes that actually ran, weighted by tons.</p>

        <h2>The five stages</h2>
        <ul class="elems">
          <li><span class="ltr">S</span><div><b>Screen</b><span>Take the last full twelve months of batch yields for each mix. Check that each mix is stable on an individuals chart, then test whether the mixes differ from one another (Kruskal-Wallis). <em>Gate:</em> use separate targets only if the mixes differ, otherwise pool them. Find and correct special-cause signals before the baseline is accepted.</span></div></li>
          <li><span class="ltr">C</span><div><b>Calibrate</b><span>For each mix, compute the ventile cut points of batch yield, with bootstrap intervals to show how uncertain each one is. Then show what each candidate step would mean: the plant target, the shortfall in tons and the share of batches that would meet it. <em>Gate:</em> report the consequence of every candidate step, not a single number.</span></div></li>
          <li><span class="ltr">A</span><div><b>Agree</b><span>Leadership selects the step according to the improvement commitments it is willing to make, matched to the stage the organization has reached in the Six Sigma Maturity Model. <em>Gate:</em> the median is the lowest step. Record the owner, the commitment and the due date. No commitment, no step above the median.</span></div></li>
          <li><span class="ltr">L</span><div><b>Launch</b><span>Run the target as a daily cycle in the plant database. Each day, look up the current target of every mix that ran, store it with that day's batches, and compare actual with expected output, where expected output is input tons multiplied by the target of the mix. Mixes that did not run have no record that day. Then recalculate the blended target for the mixes that ran: total expected output divided by total input. <em>Gate:</em> weight by tons. Never average percentages across batches, mixes or days.</span></div></li>
          <li><span class="ltr">E</span><div><b>Evaluate</b><span>Track the gap between actual and expected output daily in the database, weekly as an early warning and monthly as the performance view. Re-baseline once a year. <em>Gate:</em> a flag means inspect, not that the process changed. Raise the step only if the commitments were delivered and yield improved. Otherwise hold it, or reset to the median.</span></div></li>
        </ul>

        <h3>What a ventile is</h3>
        <p>Ventiles divide a distribution into twenty groups of 5 percent each, which gives nineteen cut points, V1 to V19. The median is the tenth, V10. Working in 5 percent steps lets the stretch be sized in small increments, so a target can sit one step above the median instead of jumping to the upper quartile.</p>

        <h3>Why leadership chooses the step</h3>
        <p>With a year of batches per mix, each ventile group holds only a handful of them, so the intervals around neighbouring cut points overlap. The data cannot say whether V11 or V12 is the correct target, and no statistical test will settle it. What the data can do is show the consequence of each choice, which is why Calibrate stops short of picking one. The choice is a commitment, not an estimate, so it is recorded as one.</p>
        <p>The Six Sigma Maturity Model gives the choice a scale. Its levels are Launch, Early Success, Scale and Replication, Institutionalization and Culture Transformation, and the model itself is a general guideline, not a prescriptive roadmap. In SCALE, the step starts at the median and moves up as the commitments behind it grow: more trained Green Belts, Green Belt projects and a monthly review first, then completed Green Belt projects with Kaizen, Kaizen blitz and Black Belt projects on the largest gaps, then standard work and protected resources. SCALE has been tested together with the maturity model by training more Green Belts and completing Green Belt training. The rest of that pairing of level and step is a proposal that should be adapted to the organization. It has not been validated.</p>

        <h3>The median is the lowest step</h3>
        <p>The median is not a neutral starting point. Batch losses are right-skewed, so a mix's median sits above its mean. Even a stable process is expected to miss the median target by a small margin, so the lowest step already asks for a modest gain. That is why no commitment means no step above the median, and why the median is the floor to reset to. Leadership can choose a higher step when it commits to the work behind it. It cannot choose one without that commitment.</p>

        <h2>The commitment ladder</h2>
        <p>The ladder below shows what leadership commits to in order to take the company through the maturity stages. That commitment does the moving. SCALE sets the target that goes with it, pairing each maturity level with the ventile step that fits. The ladder is illustrative. SCALE has been tested together with the maturity model by training more Green Belts and completing Green Belt training. Between 2023 and 2024, Praise Koobee trained and mentored more than 10 Green Belts to support the company's tactical objectives. The rest of the ladder is a proposal that has not been validated and should be adapted to the organization. Whatever level is chosen, the commitment is recorded with the step: who committed, to what, by when, and the review date at which the step is confirmed, raised or reset to the median. The step goes up only when the commitments were delivered and yield improved. Otherwise it is held or reset to the median.</p>
        <div class="sc-t"><table><caption>Agree: an illustrative ladder from maturity level to target step</caption><thead><tr><th>Maturity level</th><th>Leadership commitment</th><th>Step</th></tr></thead><tbody><tr><td>Launch</td><td>More Green Belts trained, Green Belt projects under way, baseline set, monthly review</td><td>V10 (median)</td></tr><tr><td>Early Success</td><td>Green Belt projects completed, plus Kaizen, Kaizen blitz and Black Belt projects on the largest-gap mixes</td><td>V11</td></tr><tr><td>Scale and Replication</td><td>Plus operations team trained, Kaikaku on the weakest mixes, standard work</td><td>V12 to V13</td></tr><tr><td>Institutionalization</td><td>Plus formal project selection, protected resources</td><td>V14</td></tr><tr><td>Culture Transformation</td><td>Improvement part of daily management</td><td>V16 and above</td></tr></tbody></table></div>

        <h2>The daily cycle and tracking</h2>
        <p>Launch turns the target into a daily routine. The database holds the current target of each mix. On any day it finds the mixes that ran, stores each mix's target next to that day's batches, and works out expected output and the gap for each mix. It then adds up expected output and input across only those mixes to get the blended target for the day. Weekly and monthly results are sums of the daily records, never averages of daily percentages. Each target is stored with its effective date and its commitment record, so past days are never restated when a target changes.</p>
        <p>Evaluate reads the same records at three cadences. The daily view is noisy, because only one to three mixes run on a typical day. The limits for a flag come from the expected gap plus or minus two standard deviations of a Monte Carlo run on a stable process, and a flag is a prompt to inspect the mix and the batches, not evidence that anything changed. The weekly view is the early warning, and a rolling four-week gap shows direction. The monthly blended result is the performance view that leadership uses to confirm commitments are being delivered. The step is never raised or lowered on a day or a week of data.</p>
        <p>At the annual review the cut points are recalculated from the latest twelve months. If commitments were delivered and yield has improved, the baseline rises and the target can move up a step. If not, the target is held or reset to the median.</p>

        <h2>A small example (invented numbers)</h2>
        <p>The figures below are made up to show the arithmetic. They are not data from any plant.</p>
        <p>Suppose a plant runs three products. Last year's median batch yield was 97 percent for Product 1, 94 percent for Product 2 and 89 percent for Product 3. A single plant target of 94 percent is cleared by most Product 1 batches and almost none of Product 3, whatever the crews do.</p>
        <p>Instead, leadership agrees to a target one step above each median: 97.2, 94.3 and 89.6 percent. On a day when only Products 1 and 2 ran, with 200 tons of Product 1 and 100 tons of Product 2, expected output is 200 &times; 0.972 + 100 &times; 0.943 = 288.7 tons on 300 tons of input, so the plant target for that day is 96.23 percent. On a day when only Products 2 and 3 ran, with 100 tons of each, expected output is 94.3 + 89.6 = 183.9 tons on 200 tons, or 91.95 percent.</p>
        <p>The plant target moved by more than four points because the mix changed, not because anyone ran better or worse. Under a fixed 94 percent target, the second day would have looked like a failure and the first like a success.</p>
        <p>To judge whether mix-specific targets help, compare them with a single plant target of the same overall difficulty. The plant's net gap is then the same either way, and what changes is which mixes are credited or charged for it.</p>
        <div class="pull">Compare each batch with what its own product should yield, not with what the plant yields on average.</div>

        <h2>Where it sits in the Dual-Funnel Stage-Gate System</h2>
        <p>SCALE acts at G4 and G5, the widening side of the <a href="/frameworks/g-framework/">Dual-Funnel Stage-Gate System</a>. At G4, once the line owns the process, the target is applied each day through expected output and tracked against the original baseline. At G5, the weekly, monthly and annual review keeps the measure live, and the step is raised only when the commitments behind it were delivered and yield improved. That is Reinforcement in practice: the target keeps asking for the new level of performance after the project team has moved on.</p>
        <p>SCALE sets and applies the target. It does not decide which improvement projects to run to reach it, and it does not run them. The gap between actual and expected output, by mix and in tons, shows where the largest losses sit, and that list can feed project selection at the front of the funnel. Measures built on the target follow the checks in the <a href="/frameworks/post-at-lab/">Actionable KPI Architecture</a> (POST AT LAB).</p>

        <h2>If you are trying it for the first time</h2>
        <p>Work with the site leadership team and with the operators on the floor. The leadership team owns the commitment that sets the step, and the operators run the mixes the targets are built from. SCALE is in use at several manufacturing plants.</p>

        <h2>Where it breaks</h2>
        <p><strong>It is read as a statement of capability.</strong> A target one step above the median is a commitment to improve. With an unchanged process, fewer than half of the batches will meet it, and that is intended. Read results by mix and by month, through control charts, not as pass or fail on a single batch.</p>
        <p><strong>Targets ratchet.</strong> Crews who expect the target to rise whenever they beat it have a reason to stop short. Credit the teams that produced an improvement, announce any step up in advance with its evidence, and compare with external benchmarks now and then so the bar does not drift low.</p>
        <p><strong>It normalizes a mix that is fixable.</strong> A separate target for a low-yield mix is fair, but it can also make a fixable problem look normal. The mixes with the largest gap to target should be the first candidates for improvement work.</p>
        <p><strong>Daily and weekly numbers are over-read.</strong> A day can hold as few as three batches and a week not many more. Daily and weekly results are a signal to investigate, not a verdict, and the step is never raised or lowered on one day or one week of data.</p>
        <p><strong>It is mistaken for an improvement method.</strong> SCALE sets and applies targets. It does not improve yield on its own. Plant results are confidential and are not reported here, so nothing on this page shows that it has raised yield. Yield improves only through the projects that leadership commits to. The training part of the ladder has been tested, not validated. The rest of the commitment ladder is a proposal, and none of it is a validated model.</p>
      </div>
      <aside class="spec">
        <dl>
          <dt>Type</dt><dd>Yield target setting and application, not an improvement framework</dd>
          <dt>Stages</dt><dd>Screen, Calibrate, Agree, Launch, Evaluate</dd>
          <dt>Gates</dt><dd>One at each stage</dd>
          <dt>Applies to</dt><dd>Batch plants where several product mixes share equipment and not every mix runs every day</dd>
          <dt>Needs</dt><dd>Batch records and a database or spreadsheet</dd>
          <dt>Acts at</dt><dd>G4 to G5, transfer and tracking, then sustainment</dd>
          <dt>Related</dt><dd><a href="/frameworks/g-framework/">Dual-Funnel Stage-Gate System</a><br><a href="/frameworks/post-at-lab/">Actionable KPI Architecture</a><br><a href="/frameworks/dift-index/">DIFT Downtime Index</a></dd>
          <dt></dt><dd><a href="/#brief">Get the brief &rarr;</a></dd>
        </dl>
      </aside>
    </div>
    <div class="pager wrap" style="padding-left:0;padding-right:0;max-width:none">
      <a href="/frameworks/4d-approach/"><span class="lbl">Previous</span>4D Capital Revalidation Protocol</a>
      <a href="/frameworks/" style="text-align:right"><span class="lbl">Next</span>All frameworks</a>
    </div>
  </div>
</article>'''
CSS = '<style>.doc>*{min-width:0}.sc-t{overflow-x:auto;margin:18px 0 26px}.sc-t table{border-collapse:collapse;width:100%;font-size:.88rem;line-height:1.4}.sc-t caption{caption-side:top;text-align:left;font-size:.74rem;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);padding:0 0 8px}.sc-t th,.sc-t td{border-bottom:1px solid var(--line);padding:7px 10px;text-align:right;white-space:nowrap}.sc-t th:first-child,.sc-t td:first-child{text-align:left}.sc-t td:nth-child(2):not(:only-child){white-space:normal}.sc-t th{font-weight:500;color:var(--paper);white-space:normal;vertical-align:bottom}</style>'
s = s[:a0] + CSS + ART + s[a1:]
# drop the profit fx block and faq json (build_method_extras re-adds them once SCALE is in its DATA)
s = re.sub(r'<!-- fx:start -->.*?<!-- fx:end -->\s*', '', s, flags=re.S)
s = re.sub(r'<script type="application/ld\+json" data-pk="faq">.*?</script>\s*', '', s, flags=re.S)
os.makedirs(os.path.join(R, 'frameworks/scale'), exist_ok=True)
open(os.path.join(R, 'frameworks/scale/index.html'), 'w').write(s)
print('ok', len(s))
