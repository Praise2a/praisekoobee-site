#!/usr/bin/env python3
"""Builds the Operational Readiness case study (a worked example, invented figures).
Run:  python3 -I article-src/case_study_readiness.py praisekoobee-github-pages [--publish]
Writes /casestudy.css and /learning-hub/case-studies/operational-readiness/index.html.
The nav and footer are copied from the first article page, so build_nav.py does not have to run site-wide.
Without --publish the page carries noindex and a preview banner and is not listed in the sitemap.
"""
import os, re, sys, json, html

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
ROOT = ARGS[0] if ARGS else 'praisekoobee-github-pages'
PUBLISH = '--publish' in sys.argv
SITE = 'https://praisekoobee.com'
PATH = '/learning-hub/case-studies/operational-readiness/'

GATES = [
    dict(id='G0', name='Concept', phase='Discover',
         q='Can this site be operated at the cost and in the way the concept assumes?',
         exit='Operating philosophy and readiness scope accepted by the sponsor, with readiness cost inside the business case.',
         signers='Sponsor, Operations Manager, Project Director',
         stop=['No operations person on the concept team.',
               'Operating cost taken from a benchmark nobody in operations has reviewed.',
               'Readiness effort missing from the estimate, so it has to be found later out of someone else&rsquo;s budget.']),
    dict(id='G1', name='Initiation', phase='Discover to Design',
         q='Who owns readiness, what is in scope, and what is already known to be missing?',
         exit='Readiness manager appointed and funded, scope baselined, gap register accepted, handover requirements written into contracts.',
         signers='Sponsor, Project Director, Operations Manager',
         stop=['Handover data and vendor documentation requirements are not in the contracts.',
               'No named owner or budget for readiness.',
               'The gap register is empty. That usually means nobody has looked yet.']),
    dict(id='G2', name='Planning', phase='Design to Decide',
         q='Is the readiness plan tied to the same turnover dates as the construction plan, and is it resourced?',
         exit='Readiness plan in the master schedule, priorities and budget approved, hiring and training plans signed.',
         signers='Operations Manager, Maintenance Manager, Supply Chain Manager, Project Director',
         stop=['Readiness activities are not linked to system turnover dates.',
               'Training and spares money sits outside the approved estimate.',
               'A long-lead spare has a lead time longer than the schedule allows, with no decision on the risk.']),
    dict(id='G3', name='Construction', phase='Decide to Deliver',
         sub='Procurement, Installation',
         q='Is readiness being built at the pace systems are being built, or is it all queued for after turnover?',
         exit='Drafts exist for every system ahead of its turnover date, critical spares are ordered or received, early hires are on site and used.',
         signers='Operations Manager, Construction Manager, Readiness Manager',
         stop=['A system moves to commissioning with no draft procedures.',
               'Critical spares are not on order by the date set in the plan.',
               'Operators are not released for walk-downs and factory or site acceptance tests.']),
    dict(id='G4', name='Commissioning and Transfer', phase='Deliver',
         q='Can the operating team run, maintain and supply this site safely without the project team?',
         exit='Procedures validated on installed equipment, competence signed, stores working, management routines in use. Readiness confirmed by the users, not by the project.',
         signers='Operations Manager, Maintenance Manager, HSE Manager, Commissioning Manager, Sponsor',
         stop=['A safety-critical procedure has not been validated on the installed equipment.',
               'Competence is not signed for the tasks involved in first energisation.',
               'Emergency response has not been drilled with the site crew.',
               'An open punch item has no agreed owner on the operations side.']),
    dict(id='G5', name='Sustainment', phase='Deliver, then the line owns it',
         q='Does the system keep running as designed after the project team has left?',
         exit='Every readiness item has a line owner, measures stay live, and the project readiness team is released only when operations owns each item.',
         signers='Operations Manager, Sponsor',
         stop=['The readiness team is stood down while handover gaps remain open.',
               'No named owner for a readiness measure once the project closes.']),
]

STREAMS = [
    ('P', 'Procedures and work instructions', 'Operations Manager'),
    ('T', 'Training and competence', 'Training Lead'),
    ('M', 'Maintenance readiness', 'Maintenance Manager'),
    ('S', 'Spares, tools and initial inventory', 'Supply Chain Manager'),
    ('C', 'Control systems, routines and data', 'Operations Systems Lead'),
    ('O', 'Organization and roster', 'HR Lead with Operations Manager'),
]

# (ready, evidence) per stream per gate
CELLS = {
 'P': [
  ('Document hierarchy chosen (policy, procedure, work instruction) and the operating modes listed.', 'Hierarchy note approved by the Operations Manager.'),
  ('Procedure register started: one line per system or area, an owner for each, and a writing method decided.', 'Register v1 and the authoring method.'),
  ('Procedures ranked by risk. Authoring plan resourced with named experts and contractors, dated to turnover.', 'Authoring schedule linked to turnover dates.'),
  ('Draft for each system finished ahead of its turnover. Vendor manuals received and read against the design.', 'Register: drafts complete against drafts due.'),
  ('Every procedure validated by walking it on the installed equipment, then issued under document control.', 'Validation sign-off by the user and by an independent checker.'),
  ('Procedures revised from first use. Change control working. Review dates set.', 'Change log and review calendar.')],
 'T': [
  ('Critical roles identified, with an early view of which skills the region can supply.', 'Role list with the sourcing assumption stated.'),
  ('Training needs analysis planned. Competence approach chosen. Long-lead hires identified.', 'Training needs analysis plan.'),
  ('Needs analysis finished. Training plan has dates, trainer capacity and cost, and vendor courses are booked.', 'Approved training plan and budget.'),
  ('Early hires on site. Vendor and classroom training run as equipment arrives. Operators join walk-downs.', 'Attendance and assessment records.'),
  ('Operators and maintainers assessed against each task before working alone. Knowledge and Ability shown, not assumed.', 'Competence matrix signed by the supervisor.'),
  ('Refresher and new-hire path runs without the project team. Competence audits scheduled.', 'First audit results.')],
 'M': [
  ('Maintenance approach agreed in principle: in-house or contracted, time-based or condition-based.', 'Strategy statement.'),
  ('Asset criticality method and handover data format agreed with engineering.', 'Data specification in the engineering contract.'),
  ('Job plan template, preventive routine structure and the maintenance system scope approved.', 'Approved template and system scope.'),
  ('Asset register loaded from vendor and design data. Routines and job plans drafted for critical equipment.', 'Record count in the system and job plans reviewed by maintenance.'),
  ('Routines released. First year of work scheduled. Equipment taken over with a documented punch list.', 'Scheduled work in the system and walk-down certificates.'),
  ('Backlog, routine compliance and failure data reviewed. Strategy adjusted from what actually fails.', 'Monthly compliance report.')],
 'S': [
  ('Spares philosophy stated, including who holds stock on site and who holds it off site.', 'Philosophy paper.'),
  ('Vendor requirements for recommended and critical spares written into purchase specifications.', 'Clause in the purchase order template.'),
  ('Critical and commissioning spares priced. Initial inventory budget set. Laydown and store plan drawn.', 'Priced list and budget line in the project estimate.'),
  ('Critical spares ordered and received against the list. Store set up. Commissioning spares on site before first energisation.', 'Receipt report against the list.'),
  ('Initial inventory counted and binned. Minimum and maximum set for critical items. Supplier call-off working.', 'Cycle count result and a store process drill.'),
  ('Inventory accuracy, stock-outs and minimum and maximum levels reviewed on a monthly cadence.', 'Monthly accuracy report.')],
 'C': [
  ('Operating measures listed so that design provides the data. Each tied to the business case.', 'Long list of measures tied to the case.'),
  ('Options for site systems (maintenance, historian, permits, shift log) written up with owners.', 'Options paper.'),
  ('Daily management, shift handover and reporting designed on paper. Tag naming and data ownership agreed.', 'Design pack signed by operations.'),
  ('Control systems tested in factory and site acceptance with operations in the room. Reports built to the data framework.', 'Acceptance sign-off by operations.'),
  ('Daily routines, shift handover, permits and incident reporting in use through commissioning.', 'Four weeks of records.'),
  ('Measures reviewed on schedule with actions closed. Audits of the routines running.', 'Action log and audit results.')],
 'O': [
  ('Organization and rotation pattern drafted and costed in the operating estimate.', 'Operating cost line in the concept estimate.'),
  ('Draft organization chart. Recruitment lead times set against the construction schedule.', 'Hiring curve against schedule.'),
  ('Hiring plan approved. Rotation, camp and travel capacity confirmed.', 'Approved plan and capacity check.'),
  ('Supervisors and leads in place. Remaining hiring on the curve.', 'Roster fill against the hiring curve.'),
  ('Roster complete for the transfer date, including nights, leave and sickness cover.', 'Roster against plan.'),
  ('Turnover and succession handled for the key roles.', 'Succession list for each key role.')],
}

# target % complete at gate exit (set for this example), per stream
TARGET = {'P': [0, 5, 20, 70, 100, 100], 'T': [0, 5, 25, 60, 100, 100], 'M': [0, 5, 25, 65, 100, 100],
          'S': [0, 10, 35, 80, 100, 100], 'C': [0, 5, 30, 70, 100, 100], 'O': [10, 20, 45, 75, 100, 100]}
# snapshot mid-G3 (invented)
SNAP = {'P': 55, 'T': 38, 'M': 52, 'S': 72, 'C': 46, 'O': 66}
SNAPTARGET = {'P': 60, 'T': 50, 'M': 55, 'S': 70, 'C': 55, 'O': 70}


def rag(a, t):
    d = t - a
    return 'g' if d <= 5 else ('a' if d <= 15 else 'r')


def e(s):
    return s  # content is already html-safe text with entities


def tracker():
    h = '<div class="cs-grid" role="table" aria-label="Readiness required at each gate exit, by workstream">'
    h += '<div class="cs-gr cs-gh" role="row"><div class="cs-gc cs-gn" role="columnheader">Workstream</div>'
    for i, g in enumerate(GATES):
        h += ('<button class="cs-gc cs-gk" role="columnheader" data-gate="%d" type="button"><b>%s</b><span>%s</span></button>'
              % (i, g['id'], g['name'].replace('Commissioning and Transfer', 'Commission and Transfer')))
    h += '</div>'
    for k, name, owner in STREAMS:
        h += '<div class="cs-gr" role="row"><div class="cs-gc cs-gn" role="rowheader">%s<small>%s</small></div>' % (name, owner)
        for i, t in enumerate(TARGET[k]):
            h += '<div class="cs-gc cs-gv" role="cell" style="--v:%d"><span>%d%%</span></div>' % (t, t)
        h += '</div>'
    h += '</div>'
    return h


def panels():
    h = ''
    tabs = ''
    for i, g in enumerate(GATES):
        tabs += '<button type="button" class="cs-tab%s" data-gate="%d" role="tab" aria-selected="%s">%s <span>%s</span></button>' % (
            ' on' if i == 0 else '', i, 'true' if i == 0 else 'false', g['id'], g['name'].replace('Commissioning and Transfer', 'Commission and Transfer'))
    out = '<div class="cs-tabs" role="tablist" aria-label="Gate">%s</div>' % tabs
    for i, g in enumerate(GATES):
        sub = (' <em>(%s)</em>' % g['sub']) if g.get('sub') else ''
        rows = ''
        for k, name, owner in STREAMS:
            ready, ev = CELLS[k][i]
            rows += ('<tr><th scope="row">%s<small>Owner: %s</small></th><td>%s</td><td>%s</td></tr>' % (name, owner, ready, ev))
        stops = ''.join('<li>%s</li>' % s for s in g['stop'])
        out += f'''<section class="cs-panel" data-gate="{i}" role="tabpanel" aria-label="{g['id']} {g['name']}">
<header><p class="cs-ph">4D phase: {g['phase']}</p><h3>{g['id']} &mdash; {g['name']}{sub}</h3>
<p class="cs-q">{g['q']}</p></header>
<div class="cs-tw"><table class="cs-t"><thead><tr><th>Workstream</th><th>Must be ready</th><th>Evidence that proves it</th></tr></thead><tbody>{rows}</tbody></table></div>
<div class="cs-two"><div><h4>Exit decision</h4><p>{g['exit']}</p><h4>Signs the gate</h4><p>{g['signers']}</p></div>
<div class="cs-stop"><h4>What stops the gate</h4><ul>{stops}</ul></div></div>
</section>'''
    return out


def snapshot():
    h = '<div class="cs-snap">'
    for k, name, owner in STREAMS:
        a, t = SNAP[k], SNAPTARGET[k]
        r = rag(a, t)
        h += ('<div class="cs-sr"><div class="cs-sl">%s</div><div class="cs-bar" role="img" aria-label="%s: %d percent complete against a target of %d percent">'
              '<i class="%s" style="width:%d%%"></i><u style="left:%d%%"></u></div><div class="cs-sv"><b>%d%%</b> of %d%%</div></div>'
              % (name, name, a, t, r, a, t, a, t))
    h += '</div><p class="cs-leg"><span class="g"></span>within 5 points of target <span class="a"></span>6 to 15 points behind <span class="r"></span>more than 15 behind. The thresholds are this example&rsquo;s own, not a standard. The tick marks the target.</p>'
    return h


BODY = f'''
<main id="main">
<header class="ar-head"><div class="cs-wide">
  <p class="ar-crumb"><a href="/learning-hub/">Learning Hub</a> &nbsp;/&nbsp; Case studies</p>
  <h1>Getting a new site ready to operate, gate by gate</h1>
  <p class="ar-dek">The 4D Approach laid along a capital project path, G0 to G5, for one question: on the day the project hands over, can the operating team run this site safely without help?</p>
  <div class="ar-meta"><span><b>Worked example</b></span><span>Operational readiness</span><span>The 4D Approach</span><span>12 min read</span></div>
  {'' if PUBLISH else '<p class="ar-draft"><b>Private preview</b>Not published. This page is hidden from search engines and is not linked from the site menu.</p>'}
  <p class="cs-ill"><b>Illustrative.</b> This is a worked example, not a client engagement and not a result. The site, the numbers and the status snapshot are invented to show how the method behaves. Nothing here describes a real project, employer or site.</p>
</div></header>

<div class="cs-wide cs-body">

<h2>The situation</h2>
<p>A new processing facility is being built at a remote site. Crews fly in and out on a rotation. Construction is planned in sequence: eighteen systems are turned over from construction to commissioning, one after another, over about fourteen months. The operating team will be roughly 140 people, most of them not yet hired.</p>
<p>Three conditions make this a readiness problem and not just a handover problem. The site cannot borrow a missing spare or a missing person from next door. Most operators and maintainers will meet the equipment for the first time during commissioning. And the project team, who know where every document is, leave shortly after transfer.</p>
<p>In the example, the Readiness Manager is appointed at G1. Had the role been filled only at the end of construction, the contracts would already be signed without handover data requirements, the spares lead times would already have run, and hiring would be behind. That is the first lesson of the case, and it is cheap to apply: readiness has an owner, a budget and a place on the schedule from the start.</p>

<h2>Where the 4D Approach fits</h2>
<p>The <a href="/frameworks/4d-approach/">4D Approach</a> has four phases, Discover, Design, Decide and Deliver, each ending in a decision with a named sign-off, and an engagement discipline (Listen, Validate, Align, Communicate) running through all of them. Its last gate reads: readiness confirmed by the users, not by the project. This case study stretches that last phase over the full capital path and asks what has to be true at each gate to make that sentence honest.</p>

<div class="cs-map" role="img" aria-label="The four 4D phases laid over the capital gates G0 to G5">
  <div class="cs-mp d1"><b>Discover</b><span>What must this site be able to do on day one, and what is missing today?</span></div>
  <div class="cs-mp d2"><b>Design</b><span>Derive each requirement from the task, with the people who will do it.</span></div>
  <div class="cs-mp d3"><b>Decide</b><span>Priorities, budget and decision rights through governance.</span></div>
  <div class="cs-mp d4"><b>Deliver</b><span>Build it, prove it on installed equipment, hand it to the line, keep it.</span></div>
  <div class="cs-mg"><i style="grid-column:1">G0 Concept</i><i style="grid-column:2">G1 Initiation</i><i style="grid-column:3">G2 Planning</i><i style="grid-column:4">G3 Construction</i><i style="grid-column:5">G4 Commissioning and Transfer</i><i style="grid-column:6">G5 Sustainment</i></div>
</div>
<p class="cs-note">The phases overlap on purpose. Design workshops start while Discover is closing out, and Deliver begins at G3, while construction is still under way, because that is when procedures, training and spares have to be built.</p>

<h3 class="cs-h3">Gate names: capital path and the site&rsquo;s framework page</h3>
<p>The capital project path used here is G0 Concept, G1 Initiation, G2 Planning, G3 Construction (Procurement, Installation), G4 Commissioning and Transfer, G5 Sustainment. The <a href="/frameworks/g-framework/">G-Framework</a> page on this site labels the same gates G2 Planned, G3 Execution and G4 Transfer. The gate numbers and what each gate decides line up. Only the labels differ. This page uses the capital labels throughout.</p>

<h2>Six workstreams, one tracker</h2>
<p>The Readiness Manager works through six workstreams, each with a named line owner. The Readiness Manager does not write every procedure or deliver every course. The role makes sure each item has an owner, a date tied to a system turnover, and evidence that it is done.</p>
<ol class="cs-list">
<li><b>Procedures and work instructions.</b> Operating procedures, work instructions and operating standards.</li>
<li><b>Training and competence.</b> Needs by role, material, delivery and assessment.</li>
<li><b>Maintenance readiness.</b> Job plans, preventive routines, asset data and the maintenance system.</li>
<li><b>Spares, tools and initial inventory.</b> Worked out with Supply Chain: tools, consumables, equipment and opening stock.</li>
<li><b>Control systems, routines and data.</b> Operational control systems, management routines and the data framework behind the measures.</li>
<li><b>Organization and roster.</b> Who is hired, by when, on what rotation.</li>
</ol>

<h3 class="cs-h3">Readiness required at each gate exit</h3>
<p>The grid shows how complete each workstream has to be when the gate closes. The percentages are the targets set in this example. They are not an industry standard, and a real program would set its own with the line owners at G2. Select a gate to see what has to be ready, the evidence, and what stops it.</p>
{tracker()}
<p class="cs-leg2">Select a gate heading to open its detail below.</p>

<div class="cs-detail" id="detail">
{panels()}
</div>

<h2>What a mid-construction check looks like</h2>
<p>Midway through G3 the Readiness Manager compares each workstream with its target and takes the gaps to the gate review, not to a side meeting. This is the invented snapshot for the example site.</p>
{snapshot()}
<div class="cs-gaps">
<h4>What the snapshot says, and what is done about it</h4>
<ul>
<li><b>Training is 12 points behind (amber).</b> Cause in this example: two vendor courses are tied to equipment that arrives late, and trainer capacity was booked for a single block. Action: split the courses, bring one trainer in early, and move operators into the walk-downs so that Knowledge builds before the formal course.</li>
<li><b>Control systems and routines are 9 points behind (amber).</b> Cause: the data framework was agreed, but the shift log is not configured. Action: freeze the tag naming now and run the first shift handover on paper at the next system turnover.</li>
<li><b>Spares are on target.</b> Because spares lead times were checked at G2, the critical list is on order. This is the stream where early work shows most clearly.</li>
</ul>
<p>No stream is red, so the gate is on track to close with conditions. The review records each condition with an owner and a date, so it cannot be reopened quietly at G4.</p>
</div>

<h2>The engagement thread</h2>
<p>The 4D Approach treats engagement as part of every phase and not as a workstream. In a readiness program the four parts look like this.</p>
<ul class="ar-keys">
<li><b>Listen</b><span>One-to-one with the shift supervisors and maintenance planners, before any procedure is drafted. They know which tasks cause trouble on comparable plants.</span></li>
<li><b>Validate</b><span>Walk each procedure on the installed equipment with the people who will use it. A procedure no operator has walked is an opinion.</span></li>
<li><b>Align</b><span>Operations, maintenance and the project agree turnover dates, punch-list ownership and who signs what, in one forum, before G4.</span></li>
<li><b>Communicate</b><span>A fixed cadence, a decision log, and a defer list that stays visible to the people who approved it.</span></li>
</ul>

<h2>How it connects to the rest of the method</h2>
<p><b>The business case.</b> At G0 the readiness cost belongs in the case. A case that omits training, spares and early hires understates the cost of opening. <a href="/frameworks/profit/">PROFIT</a> is the framework for the case itself.</p>
<p><b>Change management.</b> In the G-Framework, Knowledge and Ability are built and shown at G4, and Reinforcement is G5. In readiness terms that is competence signed at G4 and a line that keeps checking at G5.</p>
<p><b>The gate limit.</b> A new site draws on the same scarce people as everything else on the plant: planners, trainers, subject-matter experts. Readiness work released all at once competes with itself, which is why the plan at G2 sequences it against system turnover.</p>

<h2>Where it breaks</h2>
<ul>
<li><b>Operations is not in the room early.</b> Procedures and spares lists are written by people who have never run the equipment, and the gaps appear at commissioning.</li>
<li><b>Operators are not released.</b> Walk-downs, acceptance tests and training all need people taken off other duties. If nobody backfills them, readiness slips first.</li>
<li><b>Evidence is replaced by status.</b> &ldquo;Procedures 80 percent&rdquo; says little. Drafts due against drafts complete, against each system&rsquo;s turnover date, says a lot.</li>
<li><b>G4 is signed by the project.</b> If the project team declares the site ready, the test has not been applied. The users sign, or the gate stays open.</li>
<li><b>G5 is skipped.</b> The readiness team is released at transfer. Within months, procedures drift, routines lapse and spares counts decay. This is the same pattern covered in <a href="/learning-hub/articles/why-improvements-slip-back/">Why improvements slip back after the project team leaves</a>.</li>
</ul>

<h2>What this example does not show</h2>
<ul>
<li>It is not evidence from a real site. The figures and the snapshot are invented, so no performance claim follows from them.</li>
<li>The workstream list and the percentage targets are this example&rsquo;s own. Regulation, the operating licence and the owner&rsquo;s standards decide the real list for a given site.</li>
<li>Safety, environmental and regulatory approvals sit beside this tracker. They have their own gates and owners and are not replaced by it.</li>
</ul>

<section class="ar-refs" aria-labelledby="refs"><h2 id="refs">Sources</h2>
<p>No outside data is used. The structure draws on the site&rsquo;s own framework pages: <a href="/frameworks/4d-approach/">The 4D Approach</a>, <a href="/frameworks/g-framework/">The G-Framework</a> and <a href="/frameworks/profit/">PROFIT</a>. The capital gate names are as supplied by the author of this site.</p>
</section>

<aside class="ar-next"><h3>Related on this site</h3>
<p>For the method behind this example, and for how gates are held for evidence rather than for activity.</p>
<div class="links"><a href="/frameworks/4d-approach/">The 4D Approach</a><a href="/frameworks/g-framework/">The G-Framework</a><a href="/frameworks/profit/">PROFIT</a><a href="/advisory/">Advisory</a></div></aside>
</div>
</main>
'''

CSS = r'''/* Case study pages. Uses the site variables, so the light look comes from theme.css. */
.cs-wide{max-width:1040px;margin:0 auto;padding:0 24px}
.ar-head h1,.ar-dek,.cs-body h2,.cs-h3,.cs-panel h3,.cs-gk b,.cs-mp b,.cs-q{font-variant-numeric:lining-nums}
.ar-head .cs-wide .ar-dek{max-width:760px}
.cs-body{padding-bottom:70px;font-size:1.06rem;line-height:1.72}
.cs-body h2{font-size:clamp(1.7rem,3vw,2.2rem);margin:58px 0 16px;line-height:1.15}
.cs-body>p,.cs-body>ul,.cs-body>ol{max-width:760px}
.cs-body p{margin:0 0 1.15em;color:var(--t1)}
.cs-body a{color:var(--accent);text-underline-offset:3px}
.cs-body li{margin:0 0 .6em}
.cs-body li::marker{color:var(--accent)}
.cs-h3{font-size:1.5rem;margin:40px 0 12px}
.cs-ill{margin:24px 0 0;padding:14px 18px;border-left:2px solid var(--steel);background:var(--panel);font-size:.95rem;color:var(--t2)}
.cs-ill b{color:var(--paper)}
.cs-note{font-size:.95rem;color:var(--t3)!important}
.cs-list{padding-left:1.25em}
/* phase map */
.cs-map{margin:30px 0 14px;display:grid;grid-template-columns:repeat(6,1fr);gap:8px 6px}
.cs-mp{padding:14px 14px 16px;background:var(--panel);border:1px solid var(--line);border-top:3px solid var(--accent);font-size:.84rem;line-height:1.45;color:var(--t2)}
.cs-mp b{display:block;font-family:var(--display);font-size:1.35rem;font-weight:500;color:var(--paper);margin-bottom:4px}
.cs-mp.d1{grid-column:1/3}.cs-mp.d2{grid-column:2/4;margin-top:0}.cs-mp.d3{grid-column:3/5}.cs-mp.d4{grid-column:4/7}
.cs-mg{grid-column:1/7;display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:6px}
.cs-mg i{font-style:normal;text-align:center;font-size:.72rem;letter-spacing:.06em;padding:9px 4px;border:1px solid var(--line);color:var(--paper);background:var(--ink-2,var(--panel));line-height:1.3}
/* the phase boxes overlap a little by design: stack them in rows */
.cs-map{grid-auto-flow:row}
.cs-mp.d1{grid-row:1}.cs-mp.d2{grid-row:2}.cs-mp.d3{grid-row:3}.cs-mp.d4{grid-row:4}
.cs-mg{grid-row:5}
/* tracker */
.cs-grid{margin:22px 0 6px;border:1px solid var(--line);overflow-x:auto}
.cs-gr{display:grid;grid-template-columns:minmax(210px,1.5fr) repeat(6,minmax(70px,1fr));min-width:720px}
.cs-gc{padding:11px 10px;border-bottom:1px solid var(--line);border-right:1px solid var(--line);font-size:.86rem}
.cs-gc:last-child{border-right:0}
.cs-gr:last-child .cs-gc{border-bottom:0}
.cs-gh .cs-gc{background:var(--panel);}
.cs-gk{font:inherit;cursor:pointer;color:var(--paper);text-align:left;border-top:0;border-left:0;display:flex;flex-direction:column;gap:2px}
.cs-gk b{font-family:var(--display);font-size:1.25rem;font-weight:500;color:var(--accent)}
.cs-gk span{font-size:.7rem;color:var(--t3);line-height:1.25}
.cs-gk:hover,.cs-gk:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.cs-gk.on{background:var(--panel-2,var(--panel));box-shadow:inset 0 -3px 0 var(--accent)}
.cs-gn{color:var(--paper)}
.cs-gn small{display:block;color:var(--t3);font-size:.74rem;margin-top:2px}
.cs-gv{display:flex;align-items:center;justify-content:center;font-weight:500;color:var(--paper);background:color-mix(in srgb,var(--accent) calc(var(--v)*.62%),var(--ink))}
.cs-gv span{background:rgba(19,17,16,.62);color:#F4EFE6;padding:1px 7px;border-radius:2px;font-size:.8rem}
:root[data-theme="light"] .cs-gv{background:color-mix(in srgb,#B8913F calc(var(--v)*.7%),#FFFCF7)}
.cs-leg2{font-size:.82rem!important;color:var(--t4)!important}
/* detail */
.cs-detail{margin:26px 0 10px;border:1px solid var(--line);background:var(--panel)}
.cs-tabs{display:flex;flex-wrap:wrap;border-bottom:1px solid var(--line)}
.cs-tab{font:inherit;font-size:.84rem;background:none;border:0;border-right:1px solid var(--line);color:var(--t2);padding:13px 16px;cursor:pointer}
.cs-tab span{display:none}
.cs-tab:hover,.cs-tab:focus-visible{color:var(--accent);outline:none}
.cs-tab.on{background:var(--ink);color:var(--paper);box-shadow:inset 0 -3px 0 var(--accent);font-weight:500}
@media(min-width:760px){.cs-tab span{display:inline;color:var(--t3);margin-left:4px}}
.cs-panel{padding:26px 26px 28px}
.cs-detail.js .cs-panel{display:none}
.cs-detail.js .cs-panel.on{display:block}
.cs-detail:not(.js) .cs-panel+.cs-panel{border-top:1px solid var(--line)}
.cs-ph{font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin:0 0 8px!important}
.cs-panel h3{font-size:1.9rem;margin:0}
.cs-panel h3 em{font-size:1rem;color:var(--t3);font-family:var(--body);font-style:normal}
.cs-q{font-family:var(--display);font-size:1.3rem;line-height:1.35;color:var(--t2);font-weight:300;margin:10px 0 18px!important;max-width:60ch}
.cs-tw{overflow-x:auto}
.cs-t{width:100%;border-collapse:collapse;font-size:.92rem;line-height:1.5;min-width:640px}
.cs-t th,.cs-t td{padding:12px 14px;border-top:1px solid var(--line);text-align:left;vertical-align:top;color:var(--t1)}
.cs-t thead th{font-size:.68rem;letter-spacing:.14em;text-transform:uppercase;color:var(--t4);font-weight:600;border-top:0}
.cs-t tbody th{width:24%;font-weight:500;color:var(--paper)}
.cs-t tbody th small{display:block;font-weight:400;color:var(--t3);font-size:.78rem;margin-top:3px}
.cs-two{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:22px;padding-top:20px;border-top:1px solid var(--line)}
@media(max-width:760px){.cs-two{grid-template-columns:1fr}.cs-panel{padding:20px 16px}}
.cs-two h4,.cs-gaps h4{font-size:.7rem;letter-spacing:.18em;text-transform:uppercase;color:var(--t4);font-family:var(--body);font-weight:600;margin:0 0 6px}
.cs-two p{font-size:.95rem;margin:0 0 1em!important}
.cs-stop{padding:16px 18px;border:1px solid #A84A38;border-left-width:3px;background:rgba(168,74,56,.08)}
.cs-stop h4{color:#E39A84}
:root[data-theme="light"] .cs-stop h4{color:#8A3524}
.cs-stop ul{margin:0;padding-left:1.1em;font-size:.93rem}
.cs-stop li{margin-bottom:.5em}
/* snapshot */
.cs-snap{margin:22px 0 10px;padding:20px 22px;border:1px solid var(--line);background:var(--panel)}
.cs-sr{display:grid;grid-template-columns:minmax(150px,230px) 1fr 110px;gap:6px 16px;align-items:center;padding:8px 0}
.cs-sl{font-size:.92rem;color:var(--paper)}
.cs-bar{position:relative;height:16px;background:var(--ink);border:1px solid var(--line)}
:root[data-theme="light"] .cs-bar{background:#FFFCF7}
.cs-bar i{position:absolute;left:0;top:0;bottom:0}
.cs-bar i.g,.cs-leg .g{background:#4E9C73}.cs-bar i.a,.cs-leg .a{background:#D1A03A}.cs-bar i.r,.cs-leg .r{background:#C4543F}
.cs-bar u{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--paper)}
.cs-sv{font-size:.84rem;color:var(--t3)}.cs-sv b{color:var(--paper);font-weight:600}
@media(max-width:620px){.cs-sr{grid-template-columns:1fr 90px}.cs-sl{grid-column:1/3}}
.cs-leg{font-size:.82rem!important;color:var(--t3)!important}
.cs-leg span{display:inline-block;width:11px;height:11px;margin:0 6px 0 12px;vertical-align:-1px}
.cs-leg span:first-child{margin-left:0}
.cs-gaps{margin:20px 0}
.cs-gaps ul{padding-left:1.2em}
.cs-body .ar-keys{max-width:760px}
:root[data-theme="light"] .cs-body a{color:var(--atext,#74551F)}
:root[data-theme="light"] .cs-gk b,:root[data-theme="light"] .cs-ph{color:var(--atext,#74551F)}
@media(max-width:760px){.cs-map{grid-template-columns:1fr}.cs-mp.d1,.cs-mp.d2,.cs-mp.d3,.cs-mp.d4,.cs-mg{grid-column:1/-1;grid-row:auto}.cs-mg{grid-template-columns:repeat(2,1fr)}.cs-mg i{grid-column:auto!important}}
@media print{.cs-detail.js .cs-panel{display:block!important}.cs-tabs{display:none}}
'''

JS = r'''(function(){var d=document.getElementById('detail');if(!d)return;d.classList.add('js');
var P=d.querySelectorAll('.cs-panel'),T=d.querySelectorAll('.cs-tab'),K=document.querySelectorAll('.cs-gk');
function show(i,scroll){P.forEach(function(p){p.classList.toggle('on',+p.dataset.gate===i)});
T.forEach(function(t){var o=+t.dataset.gate===i;t.classList.toggle('on',o);t.setAttribute('aria-selected',o)});
K.forEach(function(k){k.classList.toggle('on',+k.dataset.gate===i)});
if(scroll)d.scrollIntoView({behavior:'smooth',block:'start'})}
T.forEach(function(t){t.addEventListener('click',function(){show(+t.dataset.gate,false)})});
K.forEach(function(k){k.addEventListener('click',function(){show(+k.dataset.gate,true)})});
show(0,false)})();'''

HEAD = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s | Praise Koobee</title>
<meta name="description" content="%(desc)s">
<meta name="author" content="Praise Koobee">
<meta name="robots" content="%(robots)s">
<meta name="theme-color" content="#131110">
<link rel="canonical" href="%(site)s%(path)s">
<meta property="og:url" content="%(site)s%(path)s">
<meta property="og:site_name" content="Praise Koobee">
<meta property="og:type" content="article">
<meta property="og:title" content="%(title)s | Praise Koobee">
<meta property="og:description" content="%(desc)s">
<meta property="og:locale" content="en_CA">
<link rel="icon" href="data:image/svg+xml,%%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%%3E%%3Crect width='64' height='64' fill='%%23131110'/%%3E%%3Crect x='5' y='5' width='54' height='54' fill='none' stroke='%%23C9A961' stroke-width='2'/%%3E%%3Ctext x='32' y='44' font-family='Georgia,Times,serif' font-size='30' letter-spacing='1' fill='%%23C9A961' text-anchor='middle'%%3EPK%%3C/text%%3E%%3C/svg%%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<script>(function(){try{var t=localStorage.getItem("pk-theme"),q=location.search.match(/[?&]theme=(light|dark)/);if(q){t=q[1];localStorage.setItem("pk-theme",t)}if(t==="light")document.documentElement.setAttribute("data-theme","light")}catch(e){}})()</script>
<link rel="stylesheet" href="/pk.css">
<link rel="stylesheet" href="/article.css">
<link rel="stylesheet" href="/casestudy.css">
<link rel="stylesheet" href="/theme.css">
</head>
<body data-route="learning-hub">
%(nav)s
%(body)s
%(footer)s
<script src="/nav.js"></script>
<script src="/pk.js"></script>
<script src="/theme.js"></script>
<script>%(js)s</script>
</body>
</html>
'''

src = open(os.path.join(ROOT, 'learning-hub/articles/why-improvements-slip-back/index.html'), encoding='utf-8').read()
nav = re.search(r'<!-- pk-nav:start -->.*?<!-- pk-nav:end -->', src, re.S).group(0)
foot = re.search(r'<!-- pk-footer:start -->.*?<!-- pk-footer:end -->', src, re.S).group(0)
page = HEAD % dict(title='Getting a new site ready to operate, gate by gate',
                   desc='A worked example (invented figures) of the 4D Approach along the capital gates G0 to G5, for operational readiness: what must be ready, who owns it, what proves it, what stops the gate.',
                   robots='index, follow, max-snippet:-1, max-image-preview:large' if PUBLISH else 'noindex, nofollow',
                   site=SITE, path=PATH, nav=nav, footer=foot, body=BODY, js=JS)
os.makedirs(os.path.join(ROOT, PATH.strip('/')), exist_ok=True)
open(os.path.join(ROOT, PATH.strip('/'), 'index.html'), 'w', encoding='utf-8').write(page)
open(os.path.join(ROOT, 'casestudy.css'), 'w', encoding='utf-8').write(CSS)
print('case study written')
