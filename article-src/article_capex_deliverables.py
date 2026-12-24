# -*- coding: utf-8 -*-
def S(n):  # source marker
    return '<sup><a href="#r%d">%d</a></sup>' % (n, n)

def li(items):
    return '<ul>' + ''.join('<li>%s</li>' % i for i in items) + '</ul>'

def gate(title, decision, both, con, it, scale, note=''):
    h = '<h2>%s</h2>\n' % title
    h += '<p class="ar-dec"><b>Decision:</b> %s</p>\n' % decision
    h += '<p class="ar-sub">Both projects prepare</p>' + li(both)
    h += '<div class="ar-two"><div><h4>Construction: packing line and building extension</h4>' + li(con) + '</div>'
    h += '<div><h4>IT: replacing the maintenance system</h4>' + li(it) + '</div></div>\n'
    h += '<p class="ar-note"><b>Scales down:</b> %s</p>\n' % scale
    if note:
        h += '<p class="ar-note">%s</p>\n' % note
    return h

BODY = '''
<p>This page lists what a project team would prepare and put in front of the approvers at each of the six gates of a capital project. It follows two invented projects side by side, so you can see which deliverables are the same and which differ. It is the companion to <a href="/learning-hub/articles/front-end-loading-and-the-asymmetric-funnel/">Front-end loading and the Asymmetric Funnel</a>.</p>

<p class="ar-pull">The gate does not approve a document. It approves the evidence the document carries.</p>

<h2>How to read this page</h2>

<ul>
<li><b>Gates.</b> G0 Concept, G1 Initiation, G2 Planning, G3 Construction (procurement, installation), G4 Commissioning and Transfer, G5 Sustainment. The <a href="/learning-hub/case-studies/operational-readiness/">operational readiness case study</a> explains how these relate to the labels on the G-Framework page. G2 is split in two here: FEL 2 chooses the option, FEL 3 defines it, and the gate approves the capital.</li>
<li><b>Sourced items.</b> An item with a small number comes from a published guide named in the reference list. Everything else is this site&rsquo;s own recommendation, a working practice, not a standard.</li>
<li><b>Two invented projects.</b> <em>Construction:</em> a new packing line housed in an extension to an existing building, the same project as in the main article. <em>IT:</em> replacing a plant&rsquo;s maintenance management system. Every name, site and figure is made up.</li>
<li><b>Scale.</b> Each gate says what shrinks for a small project. Each site sets its own cut-offs in writing.</li>
</ul>

<div class="ar-ill"><span class="tag">Where front-end loading fits IT less well</span>
<p>Construction can be drawn in full before it is built. Software is often found out while it is built. Large IT projects also have a heavier tail of bad outcomes: one study of 1,471 IT projects found an average cost overrun of 27 percent, and about one in six projects was an extreme case averaging 200 percent over.<sup><a href="#r8">8</a></sup> UK government guidance for digital services funds work in stages (discovery, alpha, beta, live), requires a formal decision at the end of alpha before beta, and updates the business case regularly instead of defining everything first.<sup><a href="#r7">7</a></sup></p>
<p>Our recommendation follows from that. For IT, keep G2, but define firmly only what is expensive to change later: the outcomes wanted, integrations, data, the vendor contract and security. Fund the first release at G2, and treat later releases as separate approvals with a cap. Whether any part of IT spend counts as capital is a decision for finance under the company&rsquo;s accounting policy. This page does not state those rules.</p></div>
'''

BODY += gate(
 'G0 Concept &middot; FEL 0',
 'raise the idea into the funnel as a candidate for G1, or drop it. Cost so far: hours.',
 ['A one-page concept note: the need stated as a condition, the company objective it serves (safety, quality, cost, delivery or people), who raised it and who will sponsor it.',
  'A rough cost range and a rough schedule, order of magnitude only.' + S(1),
  'The ideas screened against the need, with a line on why each stays or goes.',
  'The estimate treated as screening level, built on minimal information.' + S(3)],
 ['Need: orders regularly exceed packing capacity. Output is the limit on sales.',
  'Rough range: $5M to $12M.',
  'Ideas screened: new line in an extension, speed up the old line, outsource packing.',
  'Candidate site for the extension marked on a plant plan.'],
 ['Need: maintenance history sits in an old system nobody can change, and planners cannot see the work backlog.',
  'Rough range: $1M to $2M.',
  'Ideas screened: upgrade the current system, replace it, patch with spreadsheets.',
  'A data owner named for the maintenance records.'],
 'a half-page concept note is enough. Keep the stated objective.')

BODY += gate(
 'G1 Initiation &middot; end of FEL 1',
 'enter initiation. The project gets money for the FEL 2 study and a place in the portfolio, ranked against the other G1 candidates. Possible outcomes: proceed, review or drop.' + S(5),
 ['A business case in the six PROFIT elements: Problem, Recommendation, Options (including doing nothing), Financial impact, Implementation, Threats.',
  'The company objective it serves, named, and the measure that will show the result.',
  'The baseline recorded now: the measure, its unit, its source and the period it covers.',
  'A first risk list.' + S(1),
  'A named sponsor and a named owner for operational readiness. The case study appoints the Readiness Manager at G1.',
  'An estimate good to about &plusmn;50%, shown as a range with its assumptions.',
  'A request for the budget to run FEL 2.',
  'Answers to the four FEL 1 questions: what the opportunity is, the best way to pursue it, whether the benefit justifies more work, and whether it ranks above competing opportunities.' + S(5)],
 ['Baseline: packed cases per week, overtime hours, late orders over the last 12 months.',
  'Options: do nothing, speed up the old line, new line plus extension.',
  'Estimate $8.0M, range $4.0M to $12.0M.',
  'Threats listed: shutdown access, electrical capacity, permit timing.'],
 ['Baseline: share of maintenance that is planned, age of the work backlog, time to find a spare part&rsquo;s history.',
  'Options: do nothing, upgrade, replace.',
  'Estimate $1.5M, range $0.75M to $2.25M.',
  'Threats listed: poor data quality, user adoption, vendor dependence.',
  'A first question to security and privacy staff, and an early conversation with finance on how the cost will be treated.'],
 'PROFIT on one page. The baseline stays, because without it G5 cannot check anything.')

BODY += gate(
 'G2 Planning, first half &middot; FEL 2: choose the option',
 'whether the project goes ahead, and which option goes forward to full definition. Merrow argues this is the real go or no-go, and that FEL 3 should only prove readiness.' + S(10) + ' The Department of Energy takes a separate decision here, &ldquo;approve alternative selection and cost range.&rdquo;' + S(1) + S(2) + ' This site takes it inside G2, as a checkpoint for the sponsor and the portfolio committee.',
 ['An options comparison against stated criteria, with doing nothing included, and the reasons the rejected options were rejected. Enter FEL 2 with no more than two or three options, because more tends to leave FEL 2 unfinished.' + S(10),
  'A conceptual design with a report. For larger projects an external design review and a formal analysis of alternatives (the DOE sets this for projects above $50M).' + S(1),
  'An estimate at schematic level and a schedule at concept level.' + S(3),
  'A risk register and a list of key assumptions.' + S(1),
  'A first execution plan and procurement approach.' + S(1),
  'A statement that the goal is locked. Later changes to goals go through change control.'],
 ['Layout options: extend to the east, or build inside the existing hall.',
  'Line layout and a utilities load estimate (power, compressed air, water).',
  'Site survey and a desk study of ground conditions.',
  'Concept schedule laid over the plant&rsquo;s shutdown calendar.'],
 ['Requirements written at business-process level, not feature level.',
  'Architecture options: vendor-hosted or on the plant&rsquo;s own servers.',
  'Vendor long list of five, cut to a shortlist of two after demonstrations.',
  'A list of the systems it must connect to, and a first data inventory.',
  'Security requirements screened.'],
 'two options on one page, with doing nothing as one of them.')

BODY += gate(
 'G2 Planning, second half &middot; FEL 3: define and approve',
 'go or no-go on the capital. On a go, the capital is approved and the project is placed in the backlog, ready to be pulled into G3 when a slot is free.',
 ['A scope statement with its exclusions.',
  'A basic design package, enough to price, buy and build from.' + S(1) + ' A useful test: the process and instrument drawings are complete and reviewed, the major equipment is specified with long-lead items ordered or reserved, and the estimate is built from quantities taken off those drawings.' + S(10),
  'A detailed estimate with the contingency set from the risk analysis, not from a round number. This is the level the ASTM-based classes describe as supporting funding requests.' + S(3) + ' Target about &plusmn;10%, or a wider range stated honestly for a large or complex project.',
  'An integrated schedule tested against crews, suppliers and shutdowns.',
  'A risk analysis and an execution plan with named roles.' + S(1),
  'A procurement plan, with long-lead items identified.' + S(1),
  'Acceptance criteria: how success will be measured at G4, and the baseline confirmed.',
  'The PETROL feasibility study, scored by the people who will absorb the work.',
  'A readiness plan: procedures, training, maintenance plans, spares and who owns them after hand-over.',
  'A permits and approvals plan.',
  'The funding request, including the engineering budget to reach G3.',
  'A definition score. The CII index is meant to be run before the gate that funds detailed design and execution, and more than once on a large project.' + S(4)],
 ['Layout, equipment list and specifications, electrical load list, structural and civil design for the extension.',
  'Quotes for the long-lead equipment.',
  'The tie-in plan, and a request to book the next shutdown.',
  'Estimate $9.4M at &plusmn;10%, which is $8.46M to $10.34M.',
  'Schedule starts after the shutdown. Start date moves 14 months.',
  'A supply upgrade added for the electrical room.'],
 ['Detailed requirements signed by the process owners.',
  'Solution architecture and the interface list for each connected system.',
  'Vendor chosen, with draft contract, statement of work and licence terms.',
  'Data migration approach: what moves, what is archived, the cleaning rules.',
  'Security design and a review plan.',
  'Release plan: release 1 is funded and defined, later releases have a capped budget and are approved separately.',
  'Test strategy, and an outline of the cutover and rollback approach.',
  'Estimate $1.8M at &plusmn;10%, which is $1.62M to $1.98M, with contingency for data cleaning.'],
 'for projects under about $10M the CII small-project index has 41 elements instead of 70.' + S(6) + ' For a small IT change, a vendor quote and a one-page design may be enough.',
 'The Department of Energy keeps a second decision, approval to start construction, after final design.' + S(1) + ' This site keeps one gate at G2 and puts final design and the start check at the opening of G3. That is our mapping, not a published rule.')

BODY += gate(
 'G3 Construction (procurement, installation) &middot; for IT, build and configure',
 'ready to commission and test. Construction: mechanical completion. IT: build complete and system tests passed.',
 ['A start check when the project is pulled: funding confirmed, crew named, outage or release window confirmed, final design issued.' + S(1) + S(2),
  'Purchase orders placed and tracked against the plan.',
  'A change log. Every change to goal, scope or plan is approved and recorded, because changes to goals and plans were found to damage project success more than plan quality helped it.' + S(9),
  'A weekly view of progress, cost and risk against the baseline.',
  'A safety and quality plan for the work.' + S(1),
  'The readiness work running: procedures, training, spares and maintenance plans, each with an owner.'],
 ['Approved-for-construction drawings and the building permit.',
  'Purchase orders for the packing machines, and a factory acceptance test before shipping.',
  'Site safety plan and a named site lead.',
  'Tie-in made inside the booked shutdown.',
  'Installation complete, with a punch list of open items.'],
 ['Configured system in a test environment.',
  'Interfaces built and tested with each connected system.',
  'Trial data migrations with reconciliation reports.',
  'Security testing done, findings fixed or accepted by name.',
  'User acceptance test scripts written, super-users trained, training material ready.',
  'Cutover and rollback plans approved. Release 1 scope frozen.'],
 'drop the formal pull meeting but keep the start check.')

BODY += gate(
 'G4 Commissioning and Transfer',
 'accept the result and transfer it. The operating owner signs, not the project team. The project team steps back.',
 ['Test or commissioning results against the acceptance criteria.',
  'A readiness assessment: procedures, training, spares and support are in place.' + S(1) + S(2),
  'A transition plan to the people who will run it.' + S(1),
  'An open-items list, each with an owner and a date.',
  'Final documentation.',
  'A transfer certificate signed by the operating owner. This is what the 4D Approach means by readiness confirmed by the users, not by the project.',
  'Lessons learned, started.'],
 ['Pre-commissioning checks and a commissioning plan.',
  'A performance run of the line: rate, yield and quality against the acceptance criteria.',
  'Operating procedures and training records.',
  'Spares on the shelf.',
  'As-built drawings and a handover package.',
  'Punch list closed.'],
 ['User acceptance signed by the process owners.',
  'One or more cutover rehearsals.',
  'Final data load, with the reconciliation signed.',
  'A go-live decision, with the trigger for rolling back agreed in advance.',
  'A hypercare plan and support rota.',
  'Users trained and access roles set.',
  'Old system set read-only on an agreed date. Support handed to the run team.'],
 'a one-page checklist and the operator&rsquo;s signature.')

BODY += gate(
 'G5 Sustainment',
 'close the project. The benefits owner on the line confirms the result or reopens it.',
 ['Results against the baseline, using the same measure and the same definition, after the agreed period.',
  'The owner on the line, and the routine that keeps the new way in place: audits, standard work, review.',
  'A closeout report and lessons learned. The Department of Energy asks for an initial closeout report and lessons learned within 90 days of start of operations.' + S(1) + S(2),
  'Open items closed, and financial closeout.',
  'Lessons fed back into the next concept note.'],
 ['Throughput, overtime and late orders against the G1 baseline.',
  'Maintenance plan running and spares reviewed.',
  'Warranty items closed. A 12-month check booked.'],
 ['Hypercare ended.',
  'Planned-work share and backlog age against the baseline.',
  'Data quality audit, access review, and a backup restore test.',
  'Old system decommissioned and its data archived.',
  'Licence renewal dates in the calendar. Release 2 raised again at G0.'],
 'one review at an agreed date, against the same baseline.')

BODY += '''
<h2>What stays the same and what differs</h2>

<ul class="ar-keys">
<li><b>The same on both</b><span>A stated need, a named owner, a recorded baseline, an option compared with doing nothing, a range estimate with assumptions, a readiness plan and a sign-off by the people who will run the result.</span></li>
<li><b>Different on construction</b><span>Drawings, permits, shutdown windows and physical commissioning. Most of the surprise is found at FEL 3, in tie-ins and utilities.</span></li>
<li><b>Different on IT</b><span>Data, integration and security carry the weight. Scope is firm for release 1 and capped for later ones. Cutover and rollback replace commissioning.</span></li>
</ul>

<p>The G-Framework page and the PETROL page set out what each gate asks of the project, and <a href="/learning-hub/articles/what-a-business-case-must-prove/">What a business case must prove</a> covers G1 in detail.</p>
'''

REFS = '''<ol>
<li id="r1">US Department of Energy. Order 413.3B, <em>Program and Project Management for the Acquisition of Capital Assets</em> (change 6). Critical Decisions CD-0 to CD-4. <a href="https://www.wbdg.org/FFC/DOE/DOEDIR/DOE_O_413.3B_Chg_6.pdf" rel="noopener">wbdg.org copy</a>. The text was read in part, not in full. A public owner&rsquo;s system for capital projects, used here as one published pattern.</li>
<li id="r2">US Department of Energy, Office of Science. Project decision matrix, listing documents required before each Critical Decision. <a href="https://sc-drcds.osti.gov/-/media/opa/pdf/processes-and-procedures/project_decision_matrix.pdf" rel="noopener">osti.gov</a>.</li>
<li id="r3">Alberta Infrastructure. Technical design series 19, estimates. Table 1 is adapted from ASTM E2516-11, which the document says is mainly based on AACE recommended practices. <a href="https://www.alberta.ca/system/files/infra-tr-dt-series-19-estimates.pdf" rel="noopener">alberta.ca</a>.</li>
<li id="r4">Construction Industry Institute. PDRI overview. <a href="https://www.construction-institute.org/pdri-overview" rel="noopener">construction-institute.org</a>.</li>
<li id="r5">Independent Project Analysis. &ldquo;Defending the Front-End Loading (FEL) 1 Gate.&rdquo; <a href="https://ipaglobal.com/news/article/defending-the-front-end-loading-fel-1-gate-2" rel="noopener">ipaglobal.com</a>.</li>
<li id="r6">Construction Industry Institute. PDRI for Small Industrial Projects, research summary RS314-1, 2015. <a href="https://www.construction-institute.org/front-end-planning-tool-pdri-small-industrial-projects" rel="noopener">construction-institute.org</a>.</li>
<li id="r7">National Infrastructure and Service Transformation Authority (UK). <em>Guidance for Departments and review teams: Assurance and approvals for agile delivery of digital services</em>. <a href="https://assets.publishing.service.gov.uk/media/618521c1d3bf7f55fe946e98/Guide_on_Assurance_for_Agile_Delivery_of_Digital_Services_V1.2_October_2021.docx.pdf" rel="noopener">gov.uk</a>. The page opened shows the August 2026 version.</li>
<li id="r8">Flyvbjerg, B. and Budzier, A. &ldquo;Why Your IT Project Might Be Riskier Than You Think.&rdquo; Preprint, 2013 (the article appeared in <em>Harvard Business Review</em>, 2011). <a href="https://arxiv.org/abs/1304.0265" rel="noopener">arxiv.org</a>.</li>
<li id="r9">Dvir, D. and Lechler, T. &ldquo;Plans are nothing, changing plans is everything.&rdquo; <em>Research Policy</em> 33(1), 2004, pp. 1&ndash;15. <a href="https://cris.bgu.ac.il/en/publications/plans-are-nothing-changing-plans-is-everything-the-impact-of-chan-2/" rel="noopener">abstract</a>.</li>
<li id="r10">Merrow, E. W. <em>Industrial Megaprojects</em>, 2nd edition. John Wiley &amp; Sons, 2024. Chapter 10 on the FEL phases and gates, and Chapter 15 on governance gates. Its data are for projects above about $1 billion.</li>
</ol>
<p>The six gates follow the capital labels used in the operational readiness case study. PROFIT, PETROL and the &plusmn;50% and &plusmn;10% figures come from the site&rsquo;s own pages. The two projects, their figures and their findings are invented. Items without a reference number are our recommendations.</p>'''

ARTICLE = dict(
    slug='capex-gate-deliverables',
    path='/learning-hub/articles/capex-gate-deliverables/',
    title='CAPEX gate deliverables, gate by gate',
    dek='What a project team prepares and puts in front of the approvers at each of the six gates, followed through an invented construction project and an invented IT project.',
    desc='Deliverables for gates G0 to G5 of a capital project, side by side for a construction project and an IT project, with FEL 0 to 3 marked against G0 to G2.',
    topic='Reference', date='2026-12-24', minutes=12,
    body=BODY, refs=REFS, draft=True,
    next_text='The main article sets out the argument, the evidence and how FEL works with the funnel. PROFIT and PETROL are the two instruments at G1 and G2.',
    next_links='<a href="/learning-hub/articles/front-end-loading-and-the-asymmetric-funnel/">Front-end loading and the Asymmetric Funnel</a><a href="/frameworks/profit/">PROFIT</a><a href="/frameworks/petrol/">PETROL</a><a href="/learning-hub/case-studies/operational-readiness/">Operational readiness case study</a>',
)
