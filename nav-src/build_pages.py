#!/usr/bin/env python3
"""Writes the home page body (five sections), /frameworks/ (Koobee Method overview) and /learning-hub/.

NOTE: /frameworks/ and /learning-hub/ were edited by hand after this generator last ran; run it for the home page only and `git checkout -- praisekoobee-github-pages/frameworks/index.html praisekoobee-github-pages/learning-hub/index.html` afterwards.
Run:  python3 -I nav-src/build_pages.py praisekoobee-github-pages   (then nav-src/build_nav.py to add nav and footer)
Text that makes a factual claim is taken from pages already on the site; see the notes in the thread report.
"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import fw_names as FN

ROOT = sys.argv[1] if len(sys.argv) > 1 else 'praisekoobee-github-pages'
SITE = 'https://praisekoobee.com'

# ------------------------------------------------------------------ framework data
# key: (name, stage, problem, text, href, link label)
FW = {
    'postatlab': ('POST AT LAB', 'Strategy planning',
                  'A scorecard nobody trusts.',
                  'A KPI design framework for building measures people can act on, rather than measures that only report. Written for operations leaders who inherit a scorecard nobody trusts.',
                  '/frameworks/post-at-lab/', 'POST AT LAB'),
    'profit': ('PROFIT', 'Strategy planning',
               'A business case that makes the decision maker hunt for the answer.',
               'A six-element structure for capital and CI gate reviews: Problem, Recommendation, Options, Financial impact, Implementation, Threats. The recommendation comes second because a decision maker reads the answer first. Applied in all eight mills. An article on PROFIT is in progress for ASQ\u2019s Lean & Six Sigma Review.',
               '/frameworks/profit/', 'PROFIT'),
    'higher': ('H.I.G.H.E.R. S.I.D.', 'Strategy deployment',
               'Departments defending their own numbers instead of the plant as a system.',
               'A systems thinking framework for seeing a plant as a connected system. Used alongside Prosci\u2019s 4P\u2019s in the business system rollout.',
               '/frameworks/higher-sid/', 'H.I.G.H.E.R. S.I.D.'),
    'gframe': ('The G-Framework', 'Strategy execution',
               'Too many initiatives started and too few finished.',
               'Stage gate portfolio management as two opposing funnels meeting at G3. Selection converges through concept, initiation and planning into execution at the neck, then diverges again through transfer into sustainment. The neck is a hard WIP limit. In production across 8 mills.',
               '/frameworks/g-framework/', 'The G-Framework'),
    'petrol': ('PETROL', 'Strategy planning',
               'An initiative that is technically sound and operationally impossible.',
               'A six-dimension feasibility checklist completed at G2, before an initiative is allowed to sit in the project backlog as pullable. It catches the problem before it consumes a scarce execution slot.',
               '/frameworks/petrol/', 'PETROL'),
    'dift': ('DIFT Index', 'Strategy planning',
             'The loudest breakdown beating the most expensive one.',
             'Weighted multi-criteria downtime prioritization scored on Duration, Impact, Frequency and Trend. Validated on three weld lines. The worked example on its page uses synthetic data, so it does not reflect the real site.',
             '/frameworks/dift-index/', 'DIFT Index'),
    'scale': ('SCALE', 'Strategy deployment',
              'One yield target for many products, so the hard ones look like failures and the easy ones like wins.',
              'Five stages, Screen, Calibrate, Agree, Launch and Evaluate, for setting yield targets by product mix in batch manufacturing, each stage ending in a gate. It is not an improvement framework: the improvement comes from the projects leadership commits to. Acts at G4 to G5, where results are tracked and sustained. Leadership picks how far above the median the target sits according to what it will commit to.',
              '/frameworks/scale/', 'SCALE'),
    'funnel': ('The Asymmetric Funnel, applied in the G-Framework', 'Applied in the G-Framework',
               'Strategy, deployment and execution that do not connect.',
               'The G-Framework applies the Asymmetric Funnel: a stage-gate portfolio that runs from G0 to G5 and the thread through the other seven frameworks. Nothing enters the funnel without a business case tied to safety, quality, cost, delivery or people, and a work-in-progress limit at the neck keeps the plant finishing things instead of starting more.',
               '/frameworks/g-framework/#asymmetric-funnel', 'The G-Framework'),
    'fourd': ('The 4D Approach', 'Capital programs',
              'Requirements that were fixed years before the doors open.',
              'Discover, Design, Decide, Deliver. Four phases and four gates for revalidating a requirements set with the people who will have to live with it, built for capital programs where the specification was fixed years before the doors open.',
              '/frameworks/4d-approach/', 'The 4D Approach'),
}


FOCUS = {  # key: (x range on the funnel, emphasise gate rings, where it acts)
    'postatlab': ('-1,-0.06', 0, 'Strategy planning: the intake side of the funnel, G0 to G2'),
    'profit': ('-1,-0.06', 1, 'Strategy planning: the intake side, and the business case reviewed at each gate'),
    'higher': ('0.06,1', 0, 'Strategy deployment: the widening side of the funnel, G4 to G5'),
    'gframe': ('all', 0, 'The whole funnel, G0 to G5'),
    'petrol': ('-0.33,-0.06', 0, 'G2: the feasibility check before work enters the backlog as pullable'),
    'dift': ('-1,-0.06', 0, 'G0 to G2: the DIFT Downtime Index shows why a project is needed'),
    'funnel': ('all', 1, 'The whole funnel and every gate'),
    'scale': ('0.06,1', 0, 'Strategy deployment: the widening side of the funnel, G4 to G5'),
    'fourd': ('none', 0, 'Capital programs: runs alongside the funnel, so no single gate is lit'),
}


def esc(s):
    return s.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')


SLUG = {'postatlab': 'post-at-lab', 'profit': 'profit', 'higher': 'higher-sid', 'gframe': 'g-framework', 'petrol': 'petrol', 'dift': 'dift-index', 'scale': 'scale', 'fourd': '4d-approach'}


def fw_btn(k, sub=None):
    n, st, pr, tx, hr, lk = FW[k]
    fo, ri, wh = FOCUS[k]
    nm = FN.NAMES[SLUG[k]]
    return ('<button class="pk-fw" type="button" aria-pressed="false" data-focus="%s" data-rings="%d" data-where="%s" data-name="%s" data-sub="%s" data-stage="%s" data-problem="%s" data-text="%s" data-href="%s" data-link="%s"><b>%s</b>%s<span>%s</span></button>'
            % (fo, ri, esc(wh), esc(nm['name']), esc(nm['sub']), esc(st), esc(pr), esc(tx), hr, esc(nm['name']),
               esc(nm['name']), ('<em>%s</em>' % esc(nm['sub'])) if nm['sub'] else '', esc(nm['line'] if nm['tier'] == 'core' else nm['tag'])))


FUNNEL_SVG = '''<svg class="pk-funnel" viewBox="0 0 1000 160" role="img" aria-label="Two opposing funnels: a short selection funnel narrowing from G0 to G2 into the G3 neck, then a long deployment funnel widening through G4 to G5">
  <rect class="neck" x="368" y="0" width="24" height="160"/>
  <path class="shape" d="M0 12 L380 66 L990 6"/><path class="shape" d="M0 148 L380 94 L990 154"/>
  <g class="gate"><line x1="40" y1="14" x2="40" y2="146"/><line x1="150" y1="30" x2="150" y2="130"/><line x1="265" y1="48" x2="265" y2="112"/><line x1="380" y1="66" x2="380" y2="94"/><line x1="600" y1="48" x2="600" y2="112"/><line x1="860" y1="12" x2="860" y2="148"/></g>
  <g class="gl"><text x="40" y="82">G0</text><text x="150" y="82">G1</text><text x="265" y="82">G2</text><text x="380" y="154">G3 &middot; WIP LIMIT</text><text x="600" y="82">G4</text><text x="860" y="82">G5</text></g>
</svg>'''


SK = {'post-at-lab': 'postatlab', 'profit': 'profit', 'higher-sid': 'higher', 'g-framework': 'gframe', 'petrol': 'petrol', 'dift-index': 'dift', 'scale': 'scale', '4d-approach': 'fourd'}


def method_map(extra_class=''):
    core = ''.join(fw_btn(SK[x]) for x in FN.CORE_ORDER)
    sup = ''.join(fw_btn(SK[x]) for x in FN.SUPPORT_ORDER)
    return f'''<div class="pk-map {extra_class}">
  <div class="pk-fwrap">{FUNNEL_SVG}<canvas class="pk-f3d" tabindex="0" role="img" aria-label="Three-dimensional Asymmetric Funnel with gates G0 to G5 and the WIP limit at G3. It lights the part of the funnel where the chosen framework acts. Drag it, or use the arrow keys, to turn it."></canvas></div>
  <p class="pk-fcap" aria-live="polite"><span>Lit: </span><b class="pk-where"></b> <i>Drag to turn.</i></p>
  <div class="pk-tier"><h3>{FN.CORE_TITLE}</h3><div class="pk-core">{core}</div></div>
  <div class="pk-tier"><h3>{FN.SUPPORT_TITLE}</h3><div class="pk-support">{sup}</div></div>
  <div class="pk-detail" aria-live="polite">
    <div><span class="pp"></span><h3></h3><p class="pd-prob"></p><p class="pd-text"></p></div>
    <a class="pk-link" href="/frameworks/"></a>
  </div>
</div>'''


# ------------------------------------------------------------------ home page
HOME_MAIN = '''<main id="view-home">

<!-- 01 HERO AND IMPACT -->
<section class="pk-sec first pk-hero" id="top" aria-labelledby="h-hero">
  <div class="wrap pk-herogrid">
   <div class="pk-herotext">
    <p class="eyebrow">Operational Excellence &amp; Strategy Execution</p>
    <h1 id="h-hero">Strategy that reaches <em>the shift that runs it.</em></h1>
    <p class="lede">I help organizations translate strategy into measurable operational results, prioritize the right improvement initiatives and sustain performance across complex operations.</p>
    <p class="pk-proof">My background is in steel and tubular manufacturing, where I led the business system across eight mills. I work with executives, operations and plant managers, and improvement leaders.</p>
    <div class="cta">
      <a class="btn btn-solid" data-contact href="#contact">Discuss Your Operational Challenge</a>
      <a class="btn btn-ghost" href="/frameworks/">Explore the Koobee Method</a>
    </div>
   </div>
    <ul class="pk-metrics" aria-label="Track record">
      <li><b>8</b><span>Mills</span></li>
      <li><b>1,200+</b><span>Projects in portfolio</span></li>
      <li><b>$20M+</b><span>Realized savings</span></li>
      <li><b>8</b><span>Original frameworks</span></li>
    </ul>
    <p class="pk-metnote">These achievements reflect my leadership experience at a Canadian steel and tubular manufacturer. Financial savings were reported by Finance.</p>
  </div>
</section>

<!-- 01b PATHWAYS -->
<section class="pk-sec pk-paths-sec" id="pathways" aria-labelledby="h-paths">
  <div class="wrap">
    <h2 id="h-paths" class="sr-only">Where to start</h2>
    <div class="pk-paths">
      <a class="pk-path" href="/advisory/"><span class="k">For organizations</span><h3>Improve Operational Performance</h3><p>Help organizations translate strategic priorities into measurable and sustainable operational results.</p><span class="go">Explore Advisory Services <i aria-hidden="true">&rarr;</i></span></a>
      <a class="pk-path" href="/frameworks/"><span class="k">For leaders and practitioners</span><h3>Discover the Koobee Method</h3><p>Explore original frameworks developed to address practical challenges in strategy execution, performance management and complex operations.</p><span class="go">Explore the Method <i aria-hidden="true">&rarr;</i></span></a>
      <a class="pk-path" href="/learning-hub/"><span class="k">For learners</span><h3>Build Your Capabilities</h3><p>Develop practical operational excellence skills through interactive courses, simulations, games, templates and professional resources.</p><span class="go">Explore the Learning Hub <i aria-hidden="true">&rarr;</i></span></a>
    </div>
  </div>
</section>

<!-- 02 THE KOOBEE METHOD -->
<section class="pk-sec" id="method" aria-labelledby="h-method"><span id="frameworks"></span>
  <div class="wrap">
    <div class="pk-head">
      <p class="eyebrow">The Koobee Method</p>
      <h2 id="h-method">Eight frameworks, <em>one way of working.</em></h2>
      <p class="lede">Each one came out of a real problem on a real line in steel and tubular operations, then was generalized once it held up across sites. They work as a set, with a stage-gate portfolio at the centre that applies the Asymmetric Funnel: the Dual-Funnel Stage-Gate System. Choose a framework to see the problem it was built for.</p>
    </div>
    ''' + method_map() + '''
    <a class="btn btn-ghost pk-more" href="/frameworks/">Explore the Koobee Method</a>
  </div>
</section>

<!-- 03 LEARNING HUB -->
<section class="pk-sec" id="learning-hub" aria-labelledby="h-hub"><span id="services"></span>
  <div class="wrap">
    <div class="pk-head">
      <p class="eyebrow">Learning Hub</p>
      <h2 id="h-hub">Learn it, <em>then practise it.</em></h2>
      <p class="lede">You do not learn a system by hearing it described. Study the courses, run the games against a clock, then take the templates to your own floor.</p>
    </div>
    <div class="pk-hubgrid">
      <div>
        <h3>Learn</h3>
        <ul class="pk-list">
          <li><a href="/lean-sensei/"><b>Lean Sensei</b><small>Twelve courses with worked arithmetic</small></a></li>
          <li><a href="/six-sigma-sensei/"><b>Six Sigma Sensei</b><small>Belt training with practice exams</small></a></li>
          <li><a href="/consulting/"><b>Industry Toolkits</b><small>99 consulting frameworks, each with a diagram and a worked example</small></a></li>
          <li><a href="/learning-hub/articles/"><b>Articles and Publications</b><small>Writing and published work</small></a></li>
        </ul>
      </div>
      <div>
        <h3>Practice</h3>
        <div class="pk-games">
          <div><p>Ten interactive Lean games. Run a plant, change a die, map a value stream and see what each decision does to the numbers.</p>
          <ol><li><i>01</i>Lean Factory Floor</li><li><i>02</i>One-Piece Flow vs Batch</li><li><i>03</i>SMED Changeover</li><li><i>04</i>Jidoka at the Andon</li><li><i>05</i>Value Stream Map Builder</li><li><i>06</i>5S Workplace Transformation</li><li><i>07</i>Run the Funnel</li><li><i>08</i>Heijunka Production Leveling</li><li><i>09</i>Poka-Yoke: The Error-Proofing Factory</li><li><i>10</i>Takt Time Challenge</li></ol></div>
          <a class="btn btn-solid" href="/lean-games/">Play the Lean Games</a>
        </div>
        <ul class="pk-list" style="margin-top:12px">
          <li><a href="/learning-hub/engineering-lab/"><b>Engineering Lab</b><small>Eight labs in quality, statistics, reliability, supply chain, risk and problem solving</small></a></li>
          <li><a href="/learning-hub/#simulations"><b>Interactive Simulations</b><small>Simulators inside the courses</small></a></li>
          <li><a href="/library/templates/"><b>Templates and Tools</b><small>Audit and A3 templates, free to download</small></a></li>
        </ul>
      </div>
      <div>
        <h3>Reference</h3>
        <ul class="pk-list">
          <li><a href="/library/glossary/"><b>Glossary</b><small>Lean terms with diagrams</small></a></li>
          <li><a href="/library/industry-metrics/"><b>Industry Metrics</b><small>Formulas, examples and what drives each one</small></a></li>
          <li><a href="/library/qa/"><b>Questions and Answers</b><small>Short answers to common questions</small></a></li>
        </ul>
      </div>
    </div>
    <p class="pk-brieftie">Short notes on operational excellence arrive in <a href="#brief">The Operating Brief</a>.</p>
    <a class="btn btn-ghost pk-more" href="/learning-hub/">Explore the Learning Hub</a>
  </div>
</section>

<!-- 04 ADVISORY -->
<section class="pk-sec" id="advisory" aria-labelledby="h-adv"><span id="practice"></span>
  <div class="wrap">
    <div class="pk-head">
      <p class="eyebrow">Advisory</p>
      <h2 id="h-adv">Strategy planning, deployment <em>and execution.</em></h2>
      <p class="lede">Most organizations are competent at one of these, tolerable at a second, and lose the plan somewhere in the third. The work is making all three hold together.</p>
    </div>
    <div class="pk-adv">
      <div>
        <span class="n">01</span><h3>Strategy Planning</h3>
        <p>Establish priorities, define objectives, identify performance gaps and quantify improvement opportunities.</p>
        <p class="when"><b>The problem:</b> targets set from last year&rsquo;s numbers, and a gap nobody has put a cost on.</p>
      </div>
      <div>
        <span class="n">02</span><h3>Strategy Deployment</h3>
        <p>Turn objectives into a governed portfolio of initiatives, with clear decision criteria, accountability and execution capacity.</p>
        <p class="when"><b>The problem:</b> the cascade stops at the level where everyone already agreed with it.</p>
      </div>
      <div>
        <span class="n">03</span><h3>Strategy Execution</h3>
        <p>Execute improvement initiatives, embed new ways of working and build the internal capability to sustain performance.</p>
        <p class="when"><b>The problem:</b> gains that fade after the launch, once the project team has moved on.</p>
      </div>
    </div>
    <div class="pk-engage">
      <div>
        <h3>When to bring me in</h3>
        <ul>
          <li>An improvement system launched with energy and is not holding.</li>
          <li>You are standing one up across several sites and need it to survive the first year.</li>
          <li>More initiatives are started than finished, and nobody can say which to stop.</li>
          <li>The problem cannot be stated as something measurable yet. The first piece of work is finding out what it is.</li>
        </ul>
      </div>
      <div class="act">
        <a class="btn btn-solid" data-contact href="#contact">Discuss Your Operational Challenge</a>
        <p>I work against a defined problem with a measurable exit. The detailed service descriptions are on <a href="/advisory/">the Advisory page</a>.</p>
      </div>
    </div>

    <div class="pk-cases" style="margin-top:54px">
      <p class="eyebrow">Leadership case studies</p>
      <h3 style="font-family:var(--display);font-weight:400;font-size:1.6rem;margin:8px 0 18px">Where this has been done.</h3>
      <div class="cs-grid"><a class="cs-card" href="/leadership-case-studies/strategy-deployment/"><span class="eyebrow">Performance management</span><b>Standardizing KPI reporting across eight mills</b><small>One reporting format, targets set for each product mix and weekly reviews, so mill leaders could act on recurring gaps.</small><span class="go">Read the case study &rarr;</span></a><a class="cs-card" href="/leadership-case-studies/portfolio-management/"><span class="eyebrow">Portfolio management</span><b>Leading a portfolio of 1,200+ improvement projects</b><small>A business case before entry, a limit on work in progress, and a clear line between a promising case and a result Finance reports.</small><span class="go">Read the case study &rarr;</span></a><a class="cs-card" href="/leadership-case-studies/team-development/"><span class="eyebrow">People leadership</span><b>Building and leading an operational excellence team of five</b><small>Changeovers on target went from about one in seven to more than nine in ten with the crews, and held for a year. The same thinking shaped how engineers were developed.</small><span class="go">Read the case study &rarr;</span></a></div>
      <p class="cs-more"><a href="/leadership-case-studies/">All leadership case studies</a></p>
    </div>
  </div>
</section>

<!-- 05 ABOUT AND CONNECT -->
<section class="pk-sec" id="about" aria-labelledby="h-about">
  <div class="wrap pk-about">
    <div>
      <p class="eyebrow">About</p>
      <h2 id="h-about" style="margin-top:12px">Grounded in operations.<br><em>Driven by strategy and execution.</em></h2>
      <p class="bio">I am Praise Koobee, a professional engineer and operational excellence leader specializing in strategy planning, deployment and execution. I bring together engineering, business strategy, continuous improvement and organizational change to help organizations translate strategic priorities into measurable and sustainable business outcomes.</p>
      <p class="bio">My leadership experience includes overseeing strategy execution and continuous improvement across eight mills for a Canadian steel and tubular manufacturer in Western Canada. I built and led a team of five responsible for managing a portfolio of more than 1,200 improvement projects that delivered over $20 million in realized savings, as reported by Finance. I presented portfolio performance and results to executive leadership weekly.</p>
      <p class="bio">My approach is rooted in systems thinking, evidence-based decision-making and the practical realities of industrial operations. I believe sustainable improvement requires clear strategic direction, disciplined execution and the development of people and organizational capabilities.</p>
      <p class="bio">These principles shaped the development of the <a href="/frameworks/">Koobee Method</a>, an integrated system of eight original frameworks designed to address recurring challenges in strategy execution, operational performance and organizational improvement.</p>
      <ul class="pk-facts">
        <li id="credentials"><b>Credentials</b><span>P.Eng. (APEGS) &middot; PMP &middot; ASQ Certified Six Sigma Black Belt &middot; ASQ Certified Manager of Quality / Organizational Excellence &middot; ASQ Certified Quality Engineer &middot; ASQ Lean Specialized Credential &middot; Prosci Certified Change Practitioner &middot; DASSM. ASQ Master Black Belt portfolio in progress.</span></li>
        <li><b>Industries</b><span><span class="pk-ln">Heavy Manufacturing</span><span class="pk-ln">Transportation &amp; Logistics</span><span class="pk-ln">Energy</span></span></li>
        <li><b>Location</b><span>Regina, Saskatchewan, Canada</span></li>
        <li><b>Email</b><span><a href="mailto:brief@praisekoobee.com">brief@praisekoobee.com</a></span></li>
      </ul>
      <details class="pk-more-bio">
        <summary>Read the full background</summary>
        <h4>Professional experience</h4>
        <p>The eight mills employed more than a thousand people across four sites in Regina and one each in Red Deer, Calgary, Camrose and Edmonton, Alberta. I work as comfortably with unionized crews, contractors and vendors on the floor as I do with directors and VPs at the review table.</p>
        <h4>Engineering and industrial operations</h4>
        <p>I was on the equipment before I was in the framework. I scope and lead multi-disciplinary capital, maintenance and operational projects with Operations, Engineering, Maintenance, Capital, IT and Finance. I build the schedule and the recovery plan when it slips, prepare the cost estimate, track spend against budget, and hold the scope with change control and Management of Change.</p>
        <h4>Strategy planning, deployment and execution</h4>
        <p>In strategy planning, I set targets against benchmark and ranked a capital program. In deployment, I carried one business system from Regina out to the Alberta sites, with people, velocity, quality and cost on a single scorecard. In execution, I ran the gated delivery underneath it, where a project moves forward only when its case holds.</p>
        <h4>Operational excellence and continuous improvement</h4>
        <p>Nothing enters the funnel without a business case tied to safety, quality, cost, delivery or people, and a work-in-progress limit at the neck keeps the plant finishing things instead of starting more.</p>
        <h4>Project and portfolio management</h4>
        <p>My strength is carrying a project from scope to sustainment. I build business cases and rank capital projects, and the reporting behind the portfolio runs on Power BI, SQL Server and Azure DevOps.</p>
        <h4>Leadership and organizational change</h4>
        <p>Prosci change management drove adoption at each plant, and I lead the change management that gets a system adopted across sites.</p>
        <h4>Quality and performance management</h4>
        <p>I run quality assurance and internal audits, and keep people, velocity, quality and cost on a single scorecard.</p>
        <h4>Development of the Koobee Method</h4>
        <p>The centre of it is the G-Framework and its Asymmetric Funnel, a stage-gate portfolio that connects strategy planning, deployment and execution. Around it sit seven other frameworks I built where the standard answer did not fit, the <a href="/lean-sensei/">Lean Sensei</a> curriculum with its worked arithmetic and exercises, ten <a href="/lean-games/">Lean Games</a>, and a <a href="/consulting/">library of 99 consulting frameworks</a>, each with a diagram, the steps to run it and a worked example.</p>
      </details>
    </div>
    <!-- Portrait: none supplied yet. When a real photo exists, add it above the facts list. -->
    <div class="pk-connect" id="contact">
      <h3>Get in touch</h3>
      <p class="pk-sub">I welcome conversations about leadership opportunities, strategic advisory, operational excellence and professional collaboration. If you have an opportunity to discuss or a challenge to explore, I would be pleased to hear from you.</p>
      <form id="enquireform" name="enquiry" method="POST" novalidate>
        <div class="formgrid">
          <div class="field"><label for="eq-name">Name</label><input type="text" id="eq-name" name="name" autocomplete="name"></div>
          <div class="field"><label for="eq-email">Email</label><input type="email" id="eq-email" name="email" autocomplete="email" placeholder="you@company.com"></div>
          <div class="field full"><label for="eq-org">Organization</label><input type="text" id="eq-org" name="org" autocomplete="organization"></div>
          <div class="field full"><label for="eq-area">Area of interest <span class="opt">(optional)</span></label><select id="eq-area" name="area"><option value="">Select an area</option><option>Leadership Opportunities</option><option>Advisory Services</option><option>Strategy and Operational Excellence</option><option>The Koobee Method</option><option>Learning and Professional Development</option><option>Speaking and Collaboration</option><option>General Enquiry</option></select></div>
          <div class="field full"><label for="eq-detail">Message</label><textarea id="eq-detail" name="detail" placeholder="A few sentences is plenty."></textarea></div>
          <div class="field full hp" aria-hidden="true"><label for="eq-hp">Leave this empty</label><input type="text" id="eq-hp" name="botcheck" tabindex="-1" autocomplete="off"></div>
        </div>
        <p style="margin-top:18px"><button type="submit" class="btn btn-solid">Send message</button></p>
      </form>
      <p id="enquiremsg" role="status" hidden></p>
      <p class="pk-fn">Prefer email? Reach me at <a href="mailto:brief@praisekoobee.com">brief@praisekoobee.com</a>, or on <a href="https://www.linkedin.com/in/praisekoobee/" rel="me noopener" target="_blank">LinkedIn</a>.</p>
      <div class="pk-brief" id="brief">
        <h4>The Operating Brief</h4>
        <p class="pk-sub" style="margin-top:6px">A short brief on operational excellence: what held, what did not, and the reasoning behind the frameworks as they get published. No course funnel at the end of it.</p>
        <form class="signup" id="signupform" name="brief-signup" method="POST" novalidate>
          <div class="hp" aria-hidden="true"><label for="bf-hp">Leave this empty</label><input type="text" id="bf-hp" name="botcheck" tabindex="-1" autocomplete="off"></div>
          <label for="email" class="sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">Email address</label>
          <input type="email" id="email" name="email" placeholder="you@company.com" autocomplete="email" required>
          <label class="consent" for="bf-consent"><input type="checkbox" id="bf-consent" name="consent" value="yes"><span>Yes, email me The Operating Brief, about one note a week. I can unsubscribe from any email, and I will get a confirmation email first.</span></label>
          <button type="submit" class="btn btn-solid">Subscribe</button>
        </form>
        <p id="signupmsg" role="status" hidden></p>
      </div>
    </div>
  </div>
</section>

<!-- Unpublished: the Insights section (six draft article teasers). It was removed from the page when the five-section layout went in.
     The text is in git history (commit before "Simplify site into three pillars"). Articles go live under /learning-hub/articles/. -->

</main>
'''

# ------------------------------------------------------------------ shell for new pages
HEAD = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s | Praise Koobee</title>
<meta name="description" content="%(desc)s">
<meta name="author" content="Praise Koobee">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<meta name="theme-color" content="#131110">
<link rel="canonical" href="%(site)s%(path)s">
<meta property="og:url" content="%(site)s%(path)s">
<meta property="og:site_name" content="Praise Koobee">
<meta property="og:type" content="website">
<meta property="og:title" content="%(title)s | Praise Koobee">
<meta property="og:description" content="%(desc)s">
<meta property="og:locale" content="en_CA">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="%(title)s | Praise Koobee">
<meta name="twitter:description" content="%(desc)s">
<link rel="icon" href="data:image/svg+xml,%%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%%3E%%3Crect width='64' height='64' fill='%%23131110'/%%3E%%3Crect x='5' y='5' width='54' height='54' fill='none' stroke='%%23C9A961' stroke-width='2'/%%3E%%3Ctext x='32' y='44' font-family='Georgia,Times,serif' font-size='30' letter-spacing='1' fill='%%23C9A961' text-anchor='middle'%%3EPK%%3C/text%%3E%%3C/svg%%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<script>(function(){try{var t=localStorage.getItem("pk-theme"),q=location.search.match(/[?&]theme=(light|dark)/);if(q){t=q[1];localStorage.setItem("pk-theme",t)}if(t==="light")document.documentElement.setAttribute("data-theme","light")}catch(e){}})()</script>
<link rel="stylesheet" href="/pk.css">
<link rel="stylesheet" href="/theme.css">
<link rel="stylesheet" href="/dark-shop.css">
<!-- pk-f3d-first-paint -->
<script>(function(){try{var c=document.createElement('canvas');if(!c.getContext||!c.getContext('2d'))return;var d=document.documentElement;d.classList.add('js3d');setTimeout(function(){if(!window.__pkF3d)d.classList.remove('js3d')},4000)}catch(e){}})()</script>
<!-- /pk-f3d-first-paint -->
</head>
<body data-route="%(route)s">
<nav class="nav"></nav>
%(body)s
<footer></footer>
<script src="/nav.js"></script>
<script src="/pk.js"></script>
<script src="/funnel3d.js" defer onerror="document.documentElement.classList.remove('js3d')"></script>
<script src="/theme.js"></script>
</body>
</html>
'''


def frameworks_page():
    rows = ''
    order = [('dift', 'Prioritization'), ('profit', 'Business case'), ('gframe', 'Portfolio management, applying the Asymmetric Funnel'),
             ('petrol', 'Feasibility'), ('higher', 'Systems thinking'), ('postatlab', 'Measurement'), ('fourd', 'Program delivery'), ('scale', 'Target setting')]
    for k, kick in order:
        n, st, pr, tx, hr, lk = FW[k]
        rows += ('<li><div><span class="k">%s</span><h3><a href="%s">%s</a></h3></div><div><p>%s</p><span class="pr">The problem: %s</span></div><a class="pk-link" href="%s">Open &rarr;</a></li>\n'
                 % (kick, hr, n, tx.replace('&', '&amp;'), pr.rstrip('.').lower() if False else pr, hr))
    body = f'''<main id="main">
<header class="pk-page"><div class="wrap">
  <p class="eyebrow">The Koobee Method</p>
  <h1>Eight frameworks, <em>one way of working.</em></h1>
  <p class="lede">The Koobee Method is the set of frameworks I built where the standard answer did not fit. Each came out of a real problem on a real line in steel and tubular operations, then was generalized once it held up across sites. This page shows how they fit together. Each framework keeps its own page with the full detail.</p>
  <nav class="pk-jump" aria-label="On this page"><a href="#how-they-fit">How they fit</a><a href="#frameworks">The frameworks</a><a href="#applications">Practical applications</a></nav>
</div></header>

<section class="pk-sec first pk-block" id="how-they-fit"><div class="wrap">
  <div class="pk-head"><h2>How they fit together</h2>
  <p class="lede">The G-Framework is the centre, and it applies the Asymmetric Funnel: a stage-gate portfolio with a selection funnel that narrows from G0 to G2 into a WIP limit at G3, then a longer deployment funnel through G4 and G5. The other frameworks plug into the work around it: planning before the gate, deployment through the rollout, execution behind the neck. Choose a framework to see the problem it was built for.</p></div>
  {method_map()}
</div></section>

<section class="pk-sec pk-block" id="frameworks"><div class="wrap">
  <div class="pk-head"><h2>The original frameworks</h2>
  <p class="lede">Eight original frameworks, with the G-Framework, which applies the Asymmetric Funnel, at the centre. Start with the problem you recognize.</p></div>
  <ul class="pk-rows">
{rows}  </ul>
</div></section>

<section class="pk-sec pk-block" id="applications"><div class="wrap">
  <div class="pk-head"><h2>Practical applications</h2>
  <p class="lede">What is documented today, and what is not.</p></div>
  <ul class="pk-rows">
    <li><div><span class="k">In production</span><h3>The G-Framework</h3></div><div><p>In production across 8 mills, applied in steel and tubular operations.</p></div><a class="pk-link" href="/frameworks/g-framework/">Open &rarr;</a></li>
    <li><div><span class="k">Worked example</span><h3>DIFT Index</h3></div><div><p>DIFT has been validated on three weld lines. The worked example on the DIFT page uses synthetic data, so it does not reflect the real site; it shows how the method ranks downtime.</p></div><a class="pk-link" href="/frameworks/dift-index/">Open &rarr;</a></li>
    <li><div><span class="k">In progress</span><h3>PROFIT</h3></div><div><p>An article on PROFIT is in progress for ASQ&rsquo;s <em>Lean &amp; Six Sigma Review</em>.</p></div><a class="pk-link" href="/frameworks/profit/">Open &rarr;</a></li>
  </ul>
  <p class="pk-note">Client case studies are not published here. Where a page uses an illustrative example, it says so.</p>
  <p style="margin-top:34px"><a class="btn btn-solid" data-contact href="/#contact">Get in Touch</a></p>
</div></section>
</main>'''
    return HEAD % dict(title='The Koobee Method: eight frameworks, one way of working',
                       desc='The Koobee Method: eight original frameworks organized around the G-Framework and its Asymmetric Funnel, each introduced through the operational problem it solves.',
                       path='/frameworks/', site=SITE, route='frameworks', body=body)


def hub_page():
    def lst(items):
        return '<div class="pk-cards">' + ''.join('<a href="%s"><b>%s</b><small>%s</small></a>' % i for i in items) + '</div>'
    sensei = [('/lean-sensei/eight-wastes-and-flow/', '01 The Eight Wastes and Flow'), ('/lean-sensei/value-stream-mapping/', '02 Value Stream Mapping'),
              ('/lean-sensei/5s-visual-management/', '03 5S and Visual Management'), ('/lean-sensei/standard-work/', '04 Standard Work'),
              ('/lean-sensei/pull-kanban-and-heijunka/', '05 Pull, Kanban and Heijunka'), ('/lean-sensei/kaizen-and-sustainment/', '06 Kaizen and Sustainment'),
              ('/lean-sensei/oee-ooe-and-teep/', '07 OEE, OOE and TEEP'), ('/lean-sensei/line-balancing/', '08 Line Balancing'),
              ('/lean-sensei/jidoka/', '09 Jidoka'), ('/lean-sensei/jishuken/', '10 Jishuken'), ('/lean-sensei/theory-of-constraints/', '11 Theory of Constraints'), ('/lean-sensei/total-productive-maintenance/', '12 Total Productive Maintenance')]
    games = [('/lean-games/lean-factory-floor/', '01 Lean Factory Floor', 'Run a plant and switch lean practices on and off'),
             ('/lean-games/one-piece-flow/', '02 One-Piece Flow vs Batch', 'Predict the winner, then watch the line'),
             ('/lean-games/smed-changeover/', '03 SMED Changeover', 'Plan a die change under a budget'),
             ('/lean-games/jidoka-andon/', '04 Jidoka at the Andon', 'Stop the line when something is wrong'),
             ('/lean-games/value-stream-map/', '05 Value Stream Map Builder', 'Draw the map, then calculate it'),
             ('/lean-games/5s-workplace/', '06 5S Workplace Transformation', 'Sort, set in order and sustain'),
             ('/lean-games/run-the-funnel/', '07 Run the Funnel', 'Run a portfolio through G0 to G5 for a year'),
             ('/lean-games/heijunka-production-leveling/', '08 Heijunka Production Leveling', 'Level volume and mix in a 3D steel plant')]
    body = f'''<main id="main">
<header class="pk-page"><div class="wrap">
  <p class="eyebrow">Learning Hub</p>
  <h1>Find it, learn it, <em>practise it.</em></h1>
  <p class="lede">Everything I have published for people who run or improve complex operations, in one place. Read the courses, play the games against a clock, look up a term, and take the templates to your own floor. Nothing here is a sales funnel; the downloads are free.</p>
  <nav class="pk-jump" aria-label="On this page"><a href="#learn">Learn</a><a href="#practice">Practice</a><a href="#reference">Reference</a><a href="#brief">The Operating Brief</a></nav>
</div></header>

<section class="pk-sec first" id="learn"><div class="wrap">
  <div class="pk-block"><p class="eyebrow">Learn</p>
  <h2 style="margin-top:10px">Lean Sensei</h2>
  <p>Twelve courses in Lean manufacturing, shop-floor flow systems and TPM, with worked arithmetic. Every concept carries the engineering mechanics, the worked arithmetic and a Gemba challenge.</p>
  {lst([(a, b, '') for a, b in sensei])}
  <p style="margin-top:20px"><a class="pk-link" href="/lean-sensei/">All courses &rarr;</a></p></div>

  <div class="pk-block"><h2>Industry Toolkits</h2>
  <p>The tools strategy and operations consultants reach for, from Five Forces to OKRs: 99 frameworks across twelve areas, each explained with a diagram, the steps to run it and a worked example, with tools and worksheets where they exist.</p>
  <p style="margin-top:16px"><a class="btn btn-ghost" href="/consulting/">Open Industry Toolkits</a></p></div>

  <div class="pk-block" id="publications"><h2>Articles and Publications</h2>
  <p>Longer writing on strategy deployment and sustainment. The latest are <a href="/learning-hub/articles/what-a-business-case-must-prove/" style="color:var(--accent)">What a business case must prove before a project starts</a>, <a href="/learning-hub/articles/why-your-project-list-never-gets-shorter/" style="color:var(--accent)">Why your project list never gets shorter</a> and <a href="/learning-hub/articles/why-improvements-slip-back/" style="color:var(--accent)">Why improvements slip back after the project team leaves</a>. An article on PROFIT is in progress for ASQ&rsquo;s <em>Lean &amp; Six Sigma Review</em>. Shorter notes go out first in <a href="#brief" style="color:var(--accent)">The Operating Brief</a>.</p>
  <p style="margin-top:12px">Case study: <a href="/learning-hub/case-studies/operational-readiness/" style="color:var(--accent)">Getting a new site ready to operate, gate by gate</a>, a worked example with invented figures that applies the 4D Capital Revalidation Protocol (4D Approach) along capital gates G0 to G5.</p>
  <p style="margin-top:16px"><a class="btn btn-ghost" href="/learning-hub/articles/">All articles</a></p></div>
</div></section>

<section class="pk-sec" id="practice"><div class="wrap">
  <div class="pk-block" id="engineering-lab"><h2>Engineering Lab</h2><p>Run experiments in a virtual steel mill. Explore measurement systems, process capability, hypothesis testing, regression, design of experiments, reliability, supply chain planning, risk and root cause analysis.</p><div class="pk-cards"><a href="/lean-games/msa-lab/"><b>Measurement System Analysis</b><small>Can you trust the readings?</small></a><a href="/lean-games/spc-lab/"><b>SPC &amp; Process Capability</b><small>Can the line meet specifications?</small></a><a href="/lean-games/inference-lab/"><b>Hypothesis Testing &amp; Regression</b><small>Did the process change work?</small></a><a href="/lean-games/doe-lab/"><b>Design of Experiments</b><small>Which settings reduce defects?</small></a><a href="/lean-games/reliability-lab/"><b>Reliability Engineering</b><small>When should you replace a component?</small></a><a href="/lean-games/supply-chain-lab/"><b>Supply Chain &amp; Inventory Optimization</b><small>How much stock protects customer deliveries?</small></a><a href="/lean-games/monte-carlo-lab/"><b>Monte Carlo Simulation &amp; Risk</b><small>What is the chance of exceeding the loss limit?</small></a><a href="/lean-games/rca-lab/"><b>Root Cause Analysis &amp; Structured Problem Solving</b><small>How can you verify a cause and prevent recurrence?</small></a></div><p style="margin-top:20px"><a class="btn btn-solid" href="/learning-hub/engineering-lab/">Explore all eight labs</a></p></div>

  <div class="pk-block"><p class="eyebrow">Practice</p>
  <h2 style="margin-top:10px">Lean Games</h2>
  <p>Ten interactive Lean games. Each one lets you change a decision and see the effect on the numbers.</p>
  {lst(games)}
  <p style="margin-top:20px"><a class="btn btn-solid" href="/lean-games/">Play the Lean Games</a></p></div>

  <div class="pk-block" id="simulations"><h2>Interactive Simulations</h2>
  <p>The Lean Games are simulations, and the Lean Sensei courses carry simulators and calculators of their own, such as the Theory of Constraints, Jidoka, line balancing, pull and kanban, and value stream mapping simulators. They sit inside the courses, next to the arithmetic they test.</p>
  <p style="margin-top:16px"><a class="btn btn-ghost" href="/lean-sensei/">Open the courses</a></p></div>

  <div class="pk-block"><h2>Templates and Tools</h2>
  <p>Free to download: a 5S audit workbook, an A3 problem-solving report, and the pair as a starter set.</p>
  <p style="margin-top:16px"><a class="btn btn-ghost" href="/library/templates/">Open Templates</a></p></div>
</div></section>

<section class="pk-sec" id="reference"><div class="wrap">
  <div class="pk-block"><p class="eyebrow">Reference</p>
  <h2 style="margin-top:10px">Look it up</h2>
  {lst([('/library/glossary/', 'Glossary', 'Lean terms with our own diagrams and worked steps'), ('/library/industry-metrics/', 'Industry Metrics', 'Formulas, worked examples and calculators, industry by industry'), ('/library/qa/', 'Questions and Answers', 'Short answers to common questions, grouped by topic'), ('/consulting/', 'Industry Toolkits', 'Frameworks as reference, with diagrams and examples')])}</div>
</div></section>

<section class="pk-sec" id="brief-hub"><div class="wrap">
  <div class="pk-block"><p class="eyebrow">Newsletter</p>
  <h2 style="margin-top:10px" id="brief">The Operating Brief</h2>
  <p>A short brief on operational excellence: what held, what did not, and the reasoning behind the frameworks as they get published. No course funnel at the end of it.</p>
  <p style="margin-top:16px"><a class="btn btn-solid" href="/#brief">Subscribe</a></p></div>
</div></section>
</main>'''
    return HEAD % dict(title='Learning Hub: courses, games, templates and reference',
                       desc='Lean Sensei courses, Lean Games, interactive simulations, templates, the glossary and Q&A, and The Operating Brief, in one place.',
                       path='/learning-hub/', site=SITE, route='learning-hub', body=body)


def write(path, s):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(s)


def main():
    # home page: keep head, nav, footer and scripts; replace <main> ... </main> and the closing call-to-action bar
    p = os.path.join(ROOT, 'index.html')
    s = open(p, encoding='utf-8').read()
    i = s.find('<main id="view-home">')
    j = s.find('</main>') + len('</main>')
    s = s[:i] + HOME_MAIN.rstrip('\n') + s[j:]
    s = re.sub(r'<section class="crossbar">.*?</section>', '', s, count=1, flags=re.S)
    for css in ('/pk.css',):
        if css not in s:
            s = s.replace('<link rel="stylesheet" href="/theme.css">', '<link rel="stylesheet" href="%s">\n<link rel="stylesheet" href="/theme.css">' % css, 1)
    if 'src="/pk.js"' not in s:
        s = s.replace('<script src="/nav.js"></script>', '<script src="/nav.js"></script>\n<script src="/pk.js"></script>', 1)
    if 'src="/funnel3d.js"' not in s:
        s = s.replace('<script src="/pk.js"></script>', '<script src="/pk.js"></script>\n<script src="/funnel3d.js" defer onerror="document.documentElement.classList.remove(\'js3d\')"></script>', 1)
    open(p, 'w', encoding='utf-8').write(s)
    write(os.path.join(ROOT, 'frameworks', 'index.html'), frameworks_page())
    write(os.path.join(ROOT, 'learning-hub', 'index.html'), hub_page())
    print('home, /frameworks/, /learning-hub/ written')


if __name__ == '__main__':
    main()
