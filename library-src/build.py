"""Builds /library/templates/ (landing + category pages) and /library/qa/ using lean-sensei/index.html as the page shell.
Usage: python3 -I build.py <site root>.  Add a template: append to TEMPLATES (file goes in library/templates/files/).
Categories with no templates are not shown."""
import sys,re,os,html
SITE=sys.argv[1]
E=lambda s: html.escape(s,quote=True)

CATS={
 'audits-and-checklists':('Audits and Checklists','Scored audit sheets and checklists you can take into an area, with space for evidence and follow-up actions.'),
 'problem-solving':('Problem Solving','Structured reports and worksheets for working a problem from facts to cause to action to check.'),
}
TEMPLATES=[
 dict(cat='audits-and-checklists',slug='5s-audit-workbook',cover='5',tag='Template',title='5S Audit Workbook',sub='Excel workbook \u00b7 one-page audit form',short='A one-page 5S audit form with a score table, totals and a radar chart. Five check items for each of Sort, Set in Order, Shine, Standardize and Sustain, scored 0 to 5.',kind='Excel \u00b7 1 page',spec='Excel workbook, one printable page, 25 check items scored 0 to 5, radar chart, action log and score history',fmt='Excel workbook (.xlsx)',file='5s-audit-workbook.xlsx',size='19 KB',
  desc='A one-page 5S audit form for a single work area: five check items for each of Sort, Set in Order, Shine, Standardize and Sustain, with a score table, totals and a radar chart that work themselves out.',
  inside=[('5S Audit','The form. Area, manager, auditor and date at the top. Five blocks of five check items, each scored 0 to 5 with a column for the evidence you saw. Each block gives a subtotal and an average. Scores of 2 or lower turn red, 4 and 5 turn green. It prints on one landscape page.'),
          ('Category table and radar chart','Average score for each of the five categories, the previous score you type in, and the % change, plus total points, the 5S score as a percentage of the maximum, and a five-axis radar chart.'),
          ('Actions','A log for 40 findings: question number, finding, action, owner, target date and status. Overdue items and items with no owner or date are flagged.'),
          ('History','One row per audit, pasted from the form, with a trend chart for each category.')],
  use=['Print the form, or use a laptop or tablet in the area. Score what you can see, and write down where you saw it.',
       'Score all 25 check items. Leave one blank only if it truly does not apply, and say why. The form shows how many are scored.',
       'Log every item scored 2 or lower on the Actions sheet with an owner and a target date.',
       'At the next audit, type the previous category averages and 5S score into the Previous score column to see the change.'],
  notes=['The scale is 0 to 5: 0 nothing in place, up to 5 done, routine, and checked by someone outside the team, with evidence. The wording is my working convention, not a standard.',
         'The audit tool in the Lean Sensei 5S course uses a 0 to 4 scale. Do not compare scores between the two.',
         'The workbook sets no pass mark. Agree with your site what score is acceptable before the first audit.',
         'Calibrate the auditors. Two people scoring the same area often differ by a point, so audit one area together before scoring separately.',
         'The workbook is blank and the sheets are not locked. Change the check items to fit your site, and update the formula ranges if you add or remove rows.'],
  links=[('Lean Sensei 03: 5S and Visual Management','/lean-sensei/5s-visual-management/'),('5S Workplace Transformation game','/lean-games/5s-workplace/'),('Glossary: 5S','/library/glossary/#/term/5s'),('Glossary: Red tagging','/library/glossary/#/term/red-tagging')],
  preview=True),
 dict(cat='problem-solving',slug='a3-problem-solving-report',cover='3',tag='Template',title='A3 Problem-Solving Report',sub='Excel workbook \u00b7 prints on A3',short='A one-sheet problem-solving report in the A3 style, from background and current condition to root cause, countermeasures and follow-up, with a mentor notes box.',kind='Excel \u00b7 A3',spec='Excel workbook, one A3 sheet with seven sections, Pareto helper',fmt='Excel workbook (.xlsx)',file='a3-problem-solving-report.xlsx',size='13 KB',
  desc='A one-sheet problem-solving report in the A3 style: background, current condition, goal, root cause analysis, countermeasures, implementation plan and follow-up, with a box for your mentor\'s questions.',
  inside=[('A3 Report','One sheet set up for landscape A3 (it also prints on A4 or Letter at a smaller scale). Left side: background, current condition with a measures table and space for a chart, and the goal with a gap column. Right side: a five-why table with evidence, the root cause and how it was verified, countermeasures, an implementation plan with a status list and late dates in red, and follow-up against the goal.'),
          ('Pareto','Enter causes or defect types and counts. It works out the cumulative percentage and draws a bar chart to paste into the current-condition section.'),
          ('Read Me','How to use the sheet, and its limits.')],
  use=['Go and see the problem where it happens, and talk to the people who do the work, before you write anything.',
       'Fill in the sections in order. Goal and root cause both depend on facts you collected.',
       'Take the draft to your mentor and write the questions you get in the notes box. Revise the sheet.',
       'Do not choose countermeasures until the root cause has been checked. Come back to section 7 once the actions have had time to show a result.'],
  notes=['The sheet is a tool for a conversation. Filling it in at a desk without going to see the problem is the commonest way to waste it.',
         'The seven sections are the common layout. Teams vary them, so rename headings to match your site, but keep the order: facts, goal, cause, action, check.',
         'The tables have room for 3 to 6 rows. If you need many more actions, the problem is probably too broad for one sheet.',
         'Nothing here is locked, and the example prompts are only prompts. No data is pre-filled.'],
  links=[('Glossary: A3 problem-solving','/library/glossary/#/term/a3-problem-solving'),('Glossary: Five whys','/library/glossary/#/term/five-whys'),('Glossary: Pareto','/library/glossary/#/term/pareto'),('Glossary: PDCA','/library/glossary/#/term/pdca'),('Glossary: A3 coaching','/library/glossary/#/term/a3-coaching')],
  preview=False),
]

COVER5='''<svg class="lt-cover" viewBox="0 0 300 400" role="img" aria-label="Cover of the 5S Audit Workbook: a dark sheet with five rising bars labelled Sort, Set in Order, Shine, Standardize, Sustain"><rect width="300" height="400" fill="#131110"/><rect x="14" y="14" width="272" height="372" fill="none" stroke="#C9A961" stroke-opacity=".45"/><text x="34" y="52" font-family="IBM Plex Sans,Arial,sans-serif" font-size="9" letter-spacing="2.6" fill="#C9A961">PRAISE KOOBEE &#183; TEMPLATE</text><line x1="34" y1="66" x2="64" y2="66" stroke="#C9A961"/><text x="34" y="112" font-family="Cormorant Garamond,Georgia,serif" font-size="38" fill="#EFEBE4">5S Audit</text><text x="34" y="152" font-family="Cormorant Garamond,Georgia,serif" font-size="38" font-style="italic" fill="#C9A961">Workbook</text><text x="34" y="182" font-family="IBM Plex Sans,Arial,sans-serif" font-size="10.5" fill="#B5ADA3">25 check items, scored 0 to 5,</text><text x="34" y="198" font-family="IBM Plex Sans,Arial,sans-serif" font-size="10.5" fill="#B5ADA3">on one printable page.</text><g fill="#C9A961"><rect x="40" y="318" width="34" height="14" opacity=".35"/><rect x="82" y="302" width="34" height="30" opacity=".5"/><rect x="124" y="286" width="34" height="46" opacity=".65"/><rect x="166" y="270" width="34" height="62" opacity=".8"/><rect x="208" y="254" width="34" height="78"/></g><g font-family="IBM Plex Sans,Arial,sans-serif" font-size="7.5" fill="#B5ADA3" text-anchor="middle"><text x="57" y="346">Sort</text><text x="99" y="346">Set in Order</text><text x="141" y="346">Shine</text><text x="183" y="346">Standardize</text><text x="225" y="346">Sustain</text></g><text x="34" y="372" font-family="IBM Plex Sans,Arial,sans-serif" font-size="8" letter-spacing="1.8" fill="#8A8278">EXCEL WORKBOOK</text></svg>'''

COVER3='''<svg class="lt-cover" viewBox="0 0 300 400" role="img" aria-label="Cover of the A3 Problem-Solving Report: a dark sheet with a two-column page layout"><rect width="300" height="400" fill="#131110"/><rect x="14" y="14" width="272" height="372" fill="none" stroke="#C9A961" stroke-opacity=".45"/><text x="34" y="52" font-family="IBM Plex Sans,Arial,sans-serif" font-size="9" letter-spacing="2.6" fill="#C9A961">PRAISE KOOBEE &#183; TEMPLATE</text><line x1="34" y1="66" x2="64" y2="66" stroke="#C9A961"/><text x="34" y="112" font-family="Cormorant Garamond,Georgia,serif" font-size="38" fill="#EFEBE4">A3 Problem-</text><text x="34" y="152" font-family="Cormorant Garamond,Georgia,serif" font-size="38" font-style="italic" fill="#C9A961">Solving Report</text><text x="34" y="182" font-family="IBM Plex Sans,Arial,sans-serif" font-size="10.5" fill="#B5ADA3">Background to follow-up,</text><text x="34" y="198" font-family="IBM Plex Sans,Arial,sans-serif" font-size="10.5" fill="#B5ADA3">on one sheet.</text><g fill="none" stroke="#C9A961" stroke-opacity=".75"><rect x="40" y="226" width="102" height="30"/><rect x="40" y="262" width="102" height="52"/><rect x="40" y="320" width="102" height="30"/><rect x="152" y="226" width="108" height="42"/><rect x="152" y="274" width="108" height="34"/><rect x="152" y="314" width="108" height="36"/></g><g fill="#C9A961"><rect x="40" y="226" width="102" height="4"/><rect x="40" y="262" width="102" height="4"/><rect x="40" y="320" width="102" height="4"/><rect x="152" y="226" width="108" height="4"/><rect x="152" y="274" width="108" height="4"/><rect x="152" y="314" width="108" height="4"/></g><text x="34" y="372" font-family="IBM Plex Sans,Arial,sans-serif" font-size="8" letter-spacing="1.8" fill="#8A8278">EXCEL WORKBOOK &#183; PRINTS ON A3</text></svg>'''

QA=[
 ('5S and Visual Management',[
  ('Where do I start 5S in an area that is already cluttered?',
   '<p>Start with one area, not the whole plant. Photograph it first, so you have a before picture and can show what changed. Then sort: put a red tag on everything you cannot say is needed for the work done there, and move tagged items to a holding area for a set period (two weeks is common, but the length is your call). Only after that decide fixed places for what remains.</p><p>Do not start with painting lines or buying shadow boards. Those only make a cluttered layout look tidy.</p>',
   [('Glossary: 5S','/library/glossary/#/term/5s'),('Glossary: Red tagging','/library/glossary/#/term/red-tagging'),('Play the 5S game','/lean-games/5s-workplace/')]),
  ('Why do 5S results fade after a few weeks?',
   '<p>Usually because nothing in the week requires anyone to look at the area. Sort, Set in Order and Shine can be done in a few days with enough effort. Standardize and Sustain are the ones that need an owner, a routine and a leader who asks about it.</p><p>Check three things: is there a written standard that says what normal looks like, does every audit finding have an owner and a date, and does a leader walk the area on a routine. The 5S audit workbook has questions on each of these.</p>',
   [('5S Audit Workbook','/library/templates/5s-audit-workbook/'),('Lean Sensei 03: 5S and Visual Management','/lean-sensei/5s-visual-management/')]),
  ('What is the difference between 5S and visual management?',
   '<p>5S is the discipline of keeping the workplace sorted, laid out, clean and standardized. Visual management is the use of signs, boards, colours and signals so that anyone can tell at a glance whether the work is normal or abnormal. 5S makes visual management possible: a fixed place for every item is what makes a missing item visible.</p>',
   [('Glossary: Visual management','/library/glossary/#/term/visual-management'),('Glossary: Andon','/library/glossary/#/term/andon')]),
 ]),
 ('Flow and Pull',[
  ('How do I calculate takt time?',
   '<p>Takt time is the net available production time divided by customer demand for the same period. Net available time is the shift less planned breaks, meetings and other planned stops.</p><p>Example with made-up numbers: a shift of 8 hours has 60 minutes of breaks and meetings, so 420 minutes, or 25,200 seconds, are available. Demand is 420 units per shift. Takt time is 25,200 / 420 = 60 seconds. Takt is not cycle time: takt is what the customer needs, cycle time is what the process does.</p>',
   [('Glossary: Takt time','/library/glossary/#/term/takt-time'),('Glossary: Cycle time','/library/glossary/#/term/cycle-time')]),
  ('How many kanban cards do I need?',
   '<p>A common sizing formula is N = D x (L + S) / C, where D is demand per day, L is the replenishment lead time in days, S is a safety allowance in days and C is the quantity in one container. Round up to a whole number of cards.</p><p>The formula gives you a starting number, not the right one. The safety allowance is a judgement about how stable the process is, so treat the first number as a trial, watch how the cards move, and reduce it as the causes of delay are removed.</p>',
   [('Glossary: Kanban','/library/glossary/#/term/kanban'),('Lean Sensei: Pull, Kanban and Heijunka','/lean-sensei/pull-kanban-and-heijunka/')]),
  ('What is the difference between push and pull?',
   '<p>In a push system a process makes what the schedule says and sends it on whether or not the next process needs it. In a pull system a process makes only what the downstream process has used, and the signal to make it comes from that use, often through a kanban or a supermarket. Push piles up inventory between steps. Pull limits it to the amount you set.</p>',
   [('Glossary: Pull production','/library/glossary/#/term/pull-production'),('Glossary: Push production','/library/glossary/#/term/push-production')]),
  ('Why does cutting WIP shorten lead time?',
   '<p>Little\'s Law: in a stable system, work in process equals throughput multiplied by lead time. Rearranged, lead time is WIP divided by throughput. If throughput stays the same and you halve the WIP, you halve the lead time.</p><p>The condition matters: the system has to be stable and you have to measure in consistent units. It is also why a WIP limit is one of the cheapest lean controls you can put in place.</p>',
   [('Glossary: Little\'s Law','/library/glossary/#/term/littles-law'),('Glossary: WIP control','/library/glossary/#/term/wip-control')]),
  ('What is the difference between cycle time, takt time and lead time?',
   '<p>Cycle time is how long a process takes to complete one unit. Takt time is how often the customer needs one. Lead time is how long a unit spends in the whole system from order to delivery, including all the waiting. A process can have a cycle time well under takt and still have a long lead time, because most of lead time is queues, not work.</p>',
   [('Glossary: Lead time','/library/glossary/#/term/lead-time'),('Value stream mapping course','/lean-sensei/value-stream-mapping/')]),
 ]),
 ('Equipment and Quality',[
  ('What is the difference between OEE and TEEP?',
   '<p>Both measure how much of the time an asset spends making good product at the ideal rate. OEE uses planned production time as its base: OEE = availability x performance x quality. TEEP uses all calendar time as its base, so TEEP = OEE x utilization, where utilization is planned production time divided by calendar time.</p><p>Use OEE to find losses inside the time you planned to run. Use TEEP when the question is whether you need more equipment, because it shows how much of the clock the asset is not scheduled at all.</p>',
   [('Glossary: OEE','/library/glossary/#/term/oee'),('Glossary: TEEP','/library/glossary/#/term/teep'),('Lean Sensei: OEE, OOE and TEEP','/lean-sensei/oee-ooe-and-teep/')]),
  ('What is the difference between jidoka and poka-yoke?',
   '<p>Jidoka means the process stops itself, or the operator can stop it, when an abnormality occurs, so a defect is not passed on. Poka-yoke is a device or method that makes an error impossible or immediately obvious. They work together: a poka-yoke detects the error, and jidoka is the rule that the line stops and the problem is dealt with instead of being worked around.</p>',
   [('Glossary: Jidoka','/library/glossary/#/term/jidoka'),('Glossary: Poka-yoke','/library/glossary/#/term/poka-yoke'),('Jidoka game','/lean-games/jidoka-andon/')]),
  ('Where do I start with a long changeover?',
   '<p>Separate the steps into internal (done while the machine is stopped) and external (can be done while it runs), and move everything you can to external first. That is usually the cheapest gain. Then shorten what is left by simplifying and standardizing the internal steps, and watch a real changeover, ideally on video, rather than relying on the procedure as written.</p>',
   [('Glossary: SMED','/library/glossary/#/term/smed'),('SMED changeover game','/lean-games/smed-changeover/')]),
 ]),
 ('Standard Work and Improvement',[
  ('What is the difference between standardized work and an SOP?',
   '<p>An SOP describes how a task should be done. Standardized work, as used in the Toyota system, is built on takt time, a fixed sequence of work and the standard amount of work in process, and it is written from observation of the actual work. It is also expected to change: when someone finds a better way, the standard is revised.</p>',
   [('Glossary: Standardized work','/library/glossary/#/term/standardized-work'),('Glossary: SOPs','/library/glossary/#/term/sops'),('Lean Sensei: Standard Work','/lean-sensei/standard-work/')]),
  ('How do I run a gemba walk that is more than a tour?',
   '<p>Pick a purpose before you go: a process, a metric that is off, or a standard you want to check. Go to where the work is done, watch it long enough to see the cycle, and ask questions about what you see rather than giving instructions. Write down what you saw and follow up on what you said you would do, or people stop taking the walks seriously.</p>',
   [('Glossary: Gemba walks','/library/glossary/#/term/gemba-walks'),('Glossary: Genchi genbutsu','/library/glossary/#/term/genchi-genbutsu')]),
  ('When should I use a kaizen event and when daily kaizen?',
   '<p>Daily kaizen is small improvement by the people doing the work, in the normal week. A kaizen event is a short, focused effort by a cross-functional team on one process, used when the change needs several functions in the room at once, such as a layout change or a changeover reduction. Events are not a substitute for the daily habit. If the event gains fade, the usual reason is that there is no daily routine to keep them.</p>',
   [('Glossary: Kaizen events','/library/glossary/#/term/kaizen-events'),('Glossary: Daily kaizen','/library/glossary/#/term/daily-kaizen')]),
  ('Which constraint do I work on first?',
   '<p>In Theory of Constraints terms, the one that limits the output of the whole system. Find the bottleneck, get all it can produce out of it (no idle time, no defects in front of it), make everything else follow its pace, then add capacity at the bottleneck if that is still not enough. When it stops being the limit, find the next one. Improving a step that is not the constraint does not raise system output.</p>',
   [('Glossary: Bottleneck analysis','/library/glossary/#/term/bottleneck-analysis'),('Lean Sensei: Theory of Constraints','/lean-sensei/theory-of-constraints/')]),
 ]),
 ('Strategy and Deployment',[
  ('What does a project need to enter the Asymmetric Funnel?',
   '<p>A business case tied to safety, quality, cost, delivery or people. Nothing enters at L1 without one. L2 is the project backlog, where feasibility is finished. L3 is the split point and works as a WIP limit, run with Scrumban, so only as many projects start as the organization can finish. L5 is change management, using the Knowledge, Ability and Reinforcement parts of ADKAR.</p><p>The G-Framework page describes all the levels.</p>',
   [('G-Framework','/frameworks/g-framework/')]),
 ]),
]

def link_templates():
    out=[]
    for k,(name,desc) in CATS.items():
        items=[t for t in TEMPLATES if t['cat']==k]
        if items: out.append((k,name,desc,items))
    return out

def shell():
    src=open(SITE+'/lean-sensei/index.html',encoding='utf8').read()
    a=src.index('<article class="page" id="view-lean-sensei">')
    head=src[:a]
    foot=src[src.index('<footer>'):src.index('</footer>')+9]
    sc=src.index('<script>\n(function',src.index('</footer>')); script=src[sc:src.index('</script>',sc)+9]
    return head,foot,script

CSS='''<style>
.lt-top{margin:0 0 34px}
.lt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
.lt-card{position:relative;display:flex;flex-direction:column;gap:12px;border:1px solid var(--line);background:var(--panel);padding:24px 24px 18px;transition:border-color .18s,transform .18s;min-height:200px}
.lt-card:hover{border-color:var(--c-5a4e36,#5A4E36);transform:translateY(-2px)}
.lt-card h2{font-size:1.55rem;line-height:1.15}
.lt-card h2 a{text-decoration:none}.lt-card h2 a:hover{color:var(--accent-2)}
.lt-card h2 a::after{content:"";position:absolute;inset:0}
.lt-card p{font-size:.92rem;color:var(--muted);line-height:1.55}
.lt-foot{margin-top:auto;border-top:1px solid var(--line);padding-top:12px;display:flex;justify-content:space-between;font-size:.72rem;letter-spacing:.14em;text-transform:uppercase}
.lt-foot span{color:var(--muted)}.lt-foot b{color:var(--accent);font-weight:500}
.lt-item{padding:0;border:0;background:none}
.lt-prod{border:1px solid #2E2A27;border-radius:18px;overflow:hidden;background:#1B1917;display:flex;flex-direction:column}.lt-one{max-width:430px}
.lt-pgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px;align-items:stretch;margin-bottom:10px}
.lt-bundle{grid-column:1/-1;flex-direction:row}.lt-bundle .lt-shelf{flex:0 0 46%}.lt-bundle .lt-pbody{flex:1}
.lt-detail{display:grid;grid-template-columns:minmax(300px,430px) minmax(0,1fr);gap:40px;align-items:start}
.lt-shelf2{gap:0;align-items:flex-end}.lt-shelf2 .lt-c-a{height:210px;margin-right:-28px;position:relative;z-index:1}.lt-shelf2 .lt-c-b{height:250px;position:relative;z-index:2;margin-bottom:0}
.lt-items{list-style:none;margin:0 0 16px;padding:0}.lt-items li{display:flex;justify-content:space-between;gap:16px;border-top:1px solid #2E2A27;padding:11px 0;font-size:.92rem}.lt-items li:last-child{border-bottom:1px solid #2E2A27}.lt-items a{color:#EFEBE4;text-decoration:none}.lt-items a:hover{color:#E0C786}.lt-items span{color:#9A938B;font-size:.82rem}
.lt-free{font-size:.78rem;color:#9A938B!important;margin:0 0 12px;text-align:center}
.lt-dl i{display:inline-block;width:22px;height:1px;background:currentColor;vertical-align:middle;margin-left:10px}
.lt-pbody h2 a{color:inherit!important;text-decoration:none}
@media (max-width:860px){.lt-pgrid{grid-template-columns:1fr}.lt-bundle{flex-direction:column}.lt-bundle .lt-shelf{flex:none}.lt-detail{grid-template-columns:1fr}.lt-one{max-width:none}}
.lt-shelf{display:flex;justify-content:center;align-items:center;min-height:330px;padding:36px 20px;background:linear-gradient(180deg,#EFE8DC,#E3D9C9)}
.lt-cover{height:250px;width:auto;box-shadow:0 14px 28px rgba(0,0,0,.35),0 0 0 2px rgba(255,252,247,.85)}
.lt-pbody{flex:1;display:flex;flex-direction:column;padding:28px 30px 30px;background:#1B1917;color:#CFC8BE}.lt-pbody h2{color:#EFEBE4!important}.lt-pbody .lt-tag,.lt-pbody .lt-sub,.lt-pbody .lt-look{color:#C9A961!important}.lt-pbody .lt-tag{border-color:#C9A961}
.lt-pbody .lt-dl{background:linear-gradient(90deg,#9C8760,#EBE0C8 52%,#B49A66);color:#17120A!important;box-shadow:0 8px 22px rgba(201,169,97,.18)}.lt-pbody .lt-dl:hover{background:linear-gradient(90deg,#B49A66,#F3EAD6 52%,#C9AE78)}.lt-desc{flex:1}.lt-tag{display:inline-block;align-self:flex-start;font-size:.62rem;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);border:1px solid var(--accent);padding:5px 10px;margin-bottom:14px}
.lt-pbody h2{font-size:1.9rem;margin:0}
.lt-sub{font-size:.62rem;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin:4px 0 14px}
.lt-desc{font-size:.95rem;color:#CFC8BE;margin-bottom:16px}
.lt-spec{font-size:.8rem;color:#CFC8BE;background:#131110;border:1px solid #2E2A27;padding:11px 14px;margin-bottom:18px}
.lt-look{display:block;font-size:.68rem;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);text-decoration:none;margin-bottom:18px;padding-bottom:18px;border-bottom:1px solid #2E2A27}
.lt-dl{display:block;text-align:center;margin:0}
.lt-pbody .lt-dl{display:block;text-align:center;border-radius:999px;padding:16px 22px;margin:0}
.lt-item{scroll-margin-top:90px}
.lt-fmt{display:inline-block;font-size:.64rem;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);border:1px solid var(--line);padding:4px 10px;border-radius:999px;margin-bottom:14px}
.lt-item .lead{color:var(--t2);max-width:68ch;margin-bottom:18px}
.lt-dl{display:inline-block;background:var(--accent);color:#17120A;text-decoration:none;font-size:.74rem;letter-spacing:.14em;text-transform:uppercase;font-weight:600;padding:13px 22px;margin:0 14px 18px 0}
.lt-dl:hover{background:var(--accent-2)}
.lt-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:30px;margin-top:10px}
.lt-cols h3{font-family:var(--body);font-size:.68rem;letter-spacing:.2em;text-transform:uppercase;color:var(--accent);font-weight:500;margin-bottom:10px}
.lt-cols ul,.lt-cols ol{margin:0;padding-left:18px;font-size:.92rem;color:var(--t2)}.lt-cols li{margin:0 0 9px}
.lt-cols li b{color:var(--paper)}
.lt-links{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.lt-links a{font-size:.78rem;color:var(--t2);border:1px solid var(--line);padding:6px 12px;border-radius:999px;text-decoration:none}
.lt-links a:hover{color:var(--paper);border-color:var(--accent)}
.lt-prev{margin-bottom:26px}.lt-prev summary{cursor:pointer;font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-top:20px}
.lt-prev table{width:100%;border-collapse:collapse;margin-top:12px;font-size:.86rem}
.lt-prev th,.lt-prev td{border:1px solid var(--line);padding:7px 10px;text-align:left;vertical-align:top;color:var(--t2)}
.lt-prev th{color:var(--paper);white-space:nowrap}
.qa-bar{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:0 0 26px}
.qa-bar input{flex:1 1 240px;max-width:380px;background:var(--panel);border:1px solid var(--line);color:var(--paper);font:inherit;font-size:.92rem;padding:11px 16px;border-radius:999px}
.qa-bar input:focus{border-color:var(--accent);outline:none}
.qa-tabs{display:flex;gap:8px;flex-wrap:wrap}
.qa-tabs button{font:inherit;font-size:.66rem;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);background:none;border:1px solid var(--line);padding:9px 14px;border-radius:999px;cursor:pointer}
.qa-tabs button:hover{color:var(--paper)}
.qa-tabs button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#17120A}
.qa-group h2{font-size:1.5rem;margin:34px 0 8px;color:var(--accent-2)}
.qa-group[hidden],.qa-q[hidden]{display:none}
.qa-q{border-bottom:1px solid var(--line)}
.qa-q summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:20px;padding:18px 0;font-family:var(--display);font-size:1.4rem;line-height:1.25}
.qa-q summary::-webkit-details-marker{display:none}.qa-q summary::after{content:"+";color:var(--accent);font-family:var(--body)}
.qa-q[open] summary::after{content:"\\2212"}
.qa-a{padding:0 0 20px;max-width:72ch;color:var(--t2);font-size:.97rem}.qa-a p{margin:0 0 12px}
.qa-none{display:none;color:var(--muted);padding:26px 0}
.lt-note{color:var(--muted);font-size:.88rem;max-width:72ch;margin-bottom:56px}
</style>
'''

def page(head,foot,script,route,title,desc,canon,crumbs,body):
    h=head
    h=h.replace('Lean Sensei. | Praise Koobee',title+' | Praise Koobee')
    for pat in ('<meta name="description" content="','<meta property="og:description" content="','<meta name="twitter:description" content="'):
        h=re.sub('('+re.escape(pat)+')[^"]*',lambda m:m.group(1)+E(desc),h)
    h=re.sub(r'(<meta property="og:title" content=")[^"]*',lambda m:m.group(1)+E(title)+' | Praise Koobee',h)
    h=re.sub(r'(<meta name="twitter:title" content=")[^"]*',lambda m:m.group(1)+E(title)+' | Praise Koobee',h)
    h=h.replace('https://praisekoobee.com/lean-sensei/',canon)
    items=','.join('{"@type":"ListItem","position":%d,"name":"%s","item":"%s"}'%(i+1,n,u) for i,(n,u) in enumerate(crumbs))
    h=re.sub(r'<script type="application/ld\+json">.*?</script>','<script type="application/ld+json">{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[%s]}</script>'%items,h,count=1,flags=re.S)
    h=h.replace('<body data-route="lean-sensei">','<body data-route="%s">'%route)
    h=h.replace('</head>',CSS+'</head>',1)
    tail=('<section class="crossbar"><div class="wrap"><p>Running an improvement system that is not holding, or standing one up from scratch?</p><a href="/advisory/">How I work &rarr;</a></div></section>\n\n')
    end='\n'+script+'\n<script src="/theme.js"></script><script src="/library-nav.js"></script></body></html>\n'
    return h+body+tail+foot+end

def w(path,txt):
    p=SITE+path; os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w',encoding='utf8').write(txt)

def main():
    head,foot,script=shell(); cats=link_templates()
    # templates: landing (cards) + one page per template; old category addresses redirect
    import zipfile,importlib.util
    spec=importlib.util.spec_from_file_location('mw',os.path.join(os.path.dirname(os.path.abspath(__file__)),'questions.py')); QM=importlib.util.module_from_spec(spec); spec.loader.exec_module(QM)
    FD=SITE+'/library/templates/files/'
    # one zip with every template plus a short readme
    zname='audit-and-a3-starter-set.zip'
    with zipfile.ZipFile(FD+zname,'w',zipfile.ZIP_DEFLATED) as z:
        for t_ in TEMPLATES:
            zi=zipfile.ZipInfo(t_['file'],(2026,12,23,0,0,0)); zi.compress_type=zipfile.ZIP_DEFLATED; z.writestr(zi,open(FD+t_['file'],'rb').read())
        zi=zipfile.ZipInfo('README.txt',(2026,12,23,0,0,0)); zi.compress_type=zipfile.ZIP_DEFLATED
        z.writestr(zi,'Audit and A3 Starter Set\nFrom praisekoobee.com/library/templates/\n\n'+''.join('%s\n  %s\n  Page: https://praisekoobee.com/library/templates/%s/\n\n'%(t_['title'],t_['desc'],t_['slug']) for t_ in TEMPLATES)+'Both files are blank Excel workbooks. Cells with a pale yellow fill are for you to fill in. Read the Read Me sheet in each first.\n')
    zsize=os.path.getsize(FD+zname)//1024
    def cover_of(t_): return COVER5 if t_['cover']=='5' else COVER3
    def card(t_):
        return ('<article class="lt-prod"><div class="lt-shelf">%s</div><div class="lt-pbody"><span class="lt-tag">%s</span><h2><a href="/library/templates/%s/">%s</a></h2><p class="lt-sub">%s</p><p class="lt-desc">%s</p><p class="lt-spec">%s</p>'
                '<a class="lt-look" href="/library/templates/%s/">See what&#8217;s inside &rarr;</a><p class="lt-free">Free download. No sign-up.</p><a class="lt-dl" href="/library/templates/files/%s" download>Download <i></i></a></div></article>\n')%(
                cover_of(t_),E(t_['tag']),t_['slug'],E(t_['title']),E(t_['sub']),E(t_['short']),E(t_['spec']),t_['slug'],t_['file'])
    names=' and '.join(t_['title'] for t_ in TEMPLATES)
    rows=''.join('<li><a href="/library/templates/%s/">%s</a><span>%s</span></li>'%(t_['slug'],E(t_['title']),E(t_['kind'])) for t_ in TEMPLATES)
    shelf2='<div class="lt-shelf lt-shelf2">%s%s</div>'%(COVER5.replace('class="lt-cover"','class="lt-cover lt-c-a"'),COVER3.replace('class="lt-cover"','class="lt-cover lt-c-b"'))
    bundle=('<article class="lt-prod lt-bundle">%s<div class="lt-pbody"><span class="lt-tag">Collection &middot; %d templates</span><h2>Audit and A3 Starter Set</h2><p class="lt-desc">Both templates in one download: a one-page 5S audit for checking an area, and an A3 report for working the problems the audit turns up.</p>'
            '<ul class="lt-items">%s</ul><p class="lt-spec">%d Excel workbooks in one zip file</p><p class="lt-free">Free download. No sign-up.</p><a class="lt-dl" href="/library/templates/files/%s" download>Download the set <i></i></a></div></article>\n')%(shelf2,len(TEMPLATES),rows,len(TEMPLATES),zname)
    cards=''.join(card(t_) for t_ in TEMPLATES)+bundle
    body=('<article class="page" id="view-templates"><div class="wrap"><a class="back" href="/">&larr; Home</a>\n<div class="page-head lt-top"><span class="status-label"><i></i>Library &middot; Templates</span>\n'
          '<h1 style="margin-top:20px">Working <em>Templates.</em></h1>\n<p class="standfirst">Blank, editable Excel files for the routines this site teaches. Download one and use it in your own area. Each template has a page that says what is in it and where it is weak.</p></div>\n'
          '<div class="lt-pgrid">\n%s</div>\n<p class="lt-note" style="margin-top:30px">Missing one you need? <a href="/advisory/#enquire">Tell me</a>.</p></div></article>\n')%cards
    w('/library/templates/index.html',page(head,foot,script,'library-templates','Templates','Blank, editable Excel templates for lean work: a one-page 5S audit and an A3 problem-solving report, free to download.','https://praisekoobee.com/library/templates/',[('Praise Koobee','https://praisekoobee.com/'),('Library','https://praisekoobee.com/library/glossary/'),('Templates','https://praisekoobee.com/library/templates/')],body))
    for t_ in TEMPLATES:
        inside=''.join('<li><b>%s.</b> %s</li>'%(E(a_),E(c_)) for a_,c_ in t_['inside'])
        use=''.join('<li>%s</li>'%E(x_) for x_ in t_['use'])
        notes=''.join('<li>%s</li>'%E(x_) for x_ in t_['notes'])
        links=''.join('<a href="%s">%s</a>'%(u_,E(n_)) for n_,u_ in t_['links'])
        prev=''
        if t_.get('preview'):
            rws=''.join('<tr><th scope="row">%d</th><td>%s</td><td>%s</td><td>%s</td></tr>'%(i*5+j+1,E(p_),E(l_),E(q_)) for i,(p_,qs_) in enumerate(QM.AUDIT) for j,(l_,q_) in enumerate(qs_))
            prev='<details class="lt-prev"><summary>Preview the 25 check items</summary><table><thead><tr><th>Q</th><th>Category</th><th>Check item</th><th>Question</th></tr></thead><tbody>%s</tbody></table></details>'%rws
        b=('<article class="page" id="view-template"><div class="wrap"><a class="back" href="/library/templates/">&larr; All templates</a>\n<div class="page-head lt-top"><span class="status-label"><i></i>Templates</span>\n<h1 style="margin-top:20px">%s</h1>\n<p class="standfirst">%s</p></div>\n'
           '<section class="lt-item" id="%s"><div class="lt-detail"><div class="lt-prod lt-one"><div class="lt-shelf">%s</div><div class="lt-pbody"><span class="lt-tag">%s</span><p class="lt-sub" style="margin-top:0">%s</p><p class="lt-spec">%s</p><p class="lt-free">Free download. No sign-up. %s, %d KB.</p><a class="lt-dl" href="/library/templates/files/%s" download>Download <i></i></a></div></div>'
           '<div class="lt-text">%s<div class="lt-cols"><div><h3>What is inside</h3><ul>%s</ul></div><div><h3>How to use it</h3><ol>%s</ol></div></div>'
           '<div class="lt-cols"><div><h3>Notes and limits</h3><ul>%s</ul></div></div><div class="lt-links">%s</div></div></div></section>\n<p class="lt-note">Also available in the <a href="/library/templates/">Audit and A3 Starter Set</a>, one download with both templates.</p></div></article>\n')%(
           E(t_['title']),E(t_['desc']),t_['slug'],cover_of(t_),E(t_['tag']),E(t_['sub']),E(t_['spec']),E(t_['fmt']),os.path.getsize(FD+t_['file'])//1024,t_['file'],prev,inside,use,notes,links)
        w('/library/templates/%s/index.html'%t_['slug'],page(head,foot,script,'library-templates',t_['title']+' | Templates',t_['desc'],'https://praisekoobee.com/library/templates/%s/'%t_['slug'],[('Praise Koobee','https://praisekoobee.com/'),('Templates','https://praisekoobee.com/library/templates/'),(t_['title'],'https://praisekoobee.com/library/templates/%s/'%t_['slug'])],b))
    for old,new_ in (('audits-and-checklists','5s-audit-workbook'),('problem-solving','a3-problem-solving-report')):
        w('/library/templates/%s/index.html'%old,'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Moved | Praise Koobee</title><meta name="robots" content="noindex"><link rel="canonical" href="https://praisekoobee.com/library/templates/%s/"><meta http-equiv="refresh" content="0; url=/library/templates/%s/"><script>location.replace("/library/templates/%s/"+location.hash.replace(/^#[a-z0-9-]+$/,""))</script></head><body><p><a href="/library/templates/%s/">This template has moved</a>.</p></body></html>\n'%(new_,new_,new_,new_))
    cats=TEMPLATES
    # Q&A
    tabs='<button type="button" aria-pressed="true" data-g="">All</button>'
    grp=''; n=0
    for gi,(g,qs) in enumerate(QA):
        tabs+='<button type="button" aria-pressed="false" data-g="g%d">%s</button>'%(gi,E(g))
        grp+='<section class="qa-group" data-g="g%d"><h2>%s</h2>'%(gi,E(g))
        for q,a,ls in qs:
            n+=1
            lk=''.join('<a href="%s">%s</a>'%(u,E(t)) for t,u in ls)
            grp+='<details class="qa-q"><summary>%s</summary><div class="qa-a">%s<div class="lt-links">%s</div></div></details>'%(E(q),a,lk)
        grp+='</section>'
    js='''<script>(function(){var q=document.getElementById('qa-s'),tabs=document.querySelectorAll('.qa-tabs button'),gs=document.querySelectorAll('.qa-group'),none=document.getElementById('qa-none'),g='';
function run(){var s=q.value.trim().toLowerCase(),any=false;gs.forEach(function(G){var vis=0;G.querySelectorAll('.qa-q').forEach(function(d){var ok=(!g||G.getAttribute('data-g')===g)&&(!s||d.textContent.toLowerCase().indexOf(s)>-1);d.hidden=!ok;if(ok)vis++;if(s&&ok)d.open=true});G.hidden=!vis;if(vis)any=true});none.style.display=any?'none':'block'}
q.addEventListener('input',run);tabs.forEach(function(b){b.addEventListener('click',function(){g=b.getAttribute('data-g');tabs.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});run()})});run()})();</script>
'''
    body=('<article class="page" id="view-qa"><div class="wrap"><a class="back" href="/">&larr; Home</a>\n<div class="page-head lt-top"><span class="status-label"><i></i>Library &middot; Q&amp;A</span>\n'
          '<h1 style="margin-top:20px">Lean <em>Q&amp;A.</em></h1>\n<p class="standfirst">Questions that come up again and again when a team starts using lean tools, answered briefly and linked to the course, game or glossary entry that goes deeper. These are questions I chose, not reader submissions. Numbers in examples are made up.</p></div>\n'
          '<div class="qa-bar"><label class="visually-hidden" for="qa-s" style="position:absolute;left:-9999px">Search the questions</label><input id="qa-s" type="search" placeholder="Search the questions" autocomplete="off"><div class="qa-tabs" role="group" aria-label="Topic">%s</div></div>\n'
          '<div>%s</div><p class="qa-none" id="qa-none" role="status">No question matches. <a href="/advisory/#enquire">Ask me yours.</a></p>\n'
          '<p class="lt-note" style="margin-top:34px">%d questions so far. Have one that is not here? <a href="/advisory/#enquire">Send it through the contact form</a> and it may be added to this page.</p></div></article>\n%s')%(tabs,grp,n,js)
    w('/library/qa/index.html',page(head,foot,script,'library-qa','Lean Q&A','Short answers to common lean questions on 5S, takt time, kanban, OEE, changeovers, standard work and more, linked to the courses and glossary.','https://praisekoobee.com/library/qa/',[('Praise Koobee','https://praisekoobee.com/'),('Library','https://praisekoobee.com/library/glossary/'),('Q&A','https://praisekoobee.com/library/qa/')],body))
    print('built',len(cats),'categories',n,'questions')
main()
