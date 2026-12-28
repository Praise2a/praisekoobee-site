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
 dict(cat='audits-and-checklists',slug='5s-audit-workbook',cover='5',tag='Template',title='5S Audit Checklist',sub='Excel workbook \u00b7 one-page audit form',short='A one-page 5S audit checklist for any plant: 25 check items in five blocks, each scored 0 to 4, with subtotals, a total out of 100 and a target score of 80.',kind='Excel \u00b7 1 page',spec='Excel workbook, one page, 25 check items scored 0 to 4, target score, filled-in example',fmt='Excel workbook (.xlsx)',file='5s-audit-workbook.xlsx',size='X KB',
  desc='A one-page 5S audit checklist for a single work area. Twenty-five plain-language check items sit in five blocks: Sort, Set Locations and Limits, Shine and Sweep, Standardise and Sustain. You score each 0 to 4 and the sheet adds up the subtotals and the total against a target of 80 out of 100.',
  inside=[('5S Audit (blank)','The working sheet. Audit area, auditor and date at the top, then 25 check items, each with a question that can be answered by looking or by asking an operator. A 0 to 4 score is entered in the column for that score. Subtotals for each of the five blocks and the actual score out of 100 fill in themselves, and the actual score turns green when it reaches the target. It prints on one landscape page.'),
          ('5S Audit (example)','The same sheet with invented sample scores and a note, so you can see how a finished audit reads. The names and scores are made up. Do not use it for a real audit.')],
  use=['Print the sheet, or use a laptop or tablet in the area. Write the area and the date, and walk the area with the checklist.',
       'Score each check item 0 to 4 by typing the score in its own column. Score what you can see, and ask an operator where the item says to.',
       'Compare the actual score with the target. The target of 80 is editable, so agree the number with your site before the first audit.',
       'Write the findings under Notes, give each an owner and a date, and audit the area again to see whether the score moved.'],
  notes=['The scale is 0 to 4: 0 very poor, 1 poor, 2 average, 3 good, 4 very good. It is the same 0 to 4 range as the audit tool in the Lean Sensei 5S course.',
         'The maximum is 100 (25 items at 4 points). The target of 80 is a starting figure, not a standard, so change it to the level your site agrees.',
         'The sheet has no action log or history. Keep findings in the Notes box or in your own action tracker.',
         'Calibrate the auditors. Two people scoring the same area often differ by a point, so audit one area together before scoring separately.',
         'The sheets are not locked. Change the check items to fit your site, and update the subtotal formulas if you add or remove rows.'],
  links=[('Lean Sensei 03: 5S and Visual Management','/lean-sensei/5s-visual-management/'),('5S Workplace Transformation game','/lean-games/5s-workplace/'),('Glossary: 5S','/library/glossary/#/term/5s'),('Glossary: Red tagging','/library/glossary/#/term/red-tagging')],
  preview=True),
 dict(cat='problem-solving',slug='a3-problem-solving-report',cover='3',tag='Template',title='A3 Problem-Solving Report',sub='Word document \u00b7 one landscape page',short='The A3 problem-solving layout on one landscape page, from background and current conditions to analysis, countermeasures, plan and follow-up. Layout by John Shook and David Verble.',kind='Word \u00b7 1 page',spec='Word document, one landscape page, seven sections with prompts',fmt='Word document (.docx)',file='a3-problem-solving-report.docx',size='X KB',
  desc='The A3 problem-solving layout as an editable Word page: title and owner and date, then seven boxes that follow the flow of the report. The prompts in each box are the ones printed on the original form, and the layout is credited to John Shook and David Verble.',
  inside=[('The A3 page','One landscape page. The title and an owner and date strip at the top. On the left: I. Background, II. Current Conditions (with a dotted line above \u201cWhat is the problem?\u201d), III. Goals/Targets and IV. Analysis. On the right: V. Proposed Countermeasures, VI. Plan and VII. Followup. Arrows show the reading order, and a line carries the analysis across to the countermeasures.'),
          ('Prompts','Each box carries the question it answers, for example \u201cWhy are you talking about it?\u201d for Background and \u201cWhat is the root cause(s) of the problem?\u201d for Analysis. Replace or delete them as you fill the box in.'),
          ('Source line','The form ends with \u201cSource: John Shook and David Verble\u201d. Keep it if you share the page.')],
  use=['Go and see the problem where it happens, and talk to the people who do the work, before you write anything.',
       'Fill in the boxes in order, I to VII. Charts, graphs and drawings can be pasted into the Current Conditions box.',
       'Choose the simplest analysis tool that shows cause and effect clearly, and put it in Analysis, for example a five-why chain or a fishbone.',
       'Take the draft to your mentor and revise it. Do not settle on countermeasures until the root cause has been checked, and come back to Followup once the actions have had time to show a result.'],
  notes=['Layout and prompts follow the A3 template credited on the form to John Shook and David Verble. This is not an original design of this site, and the source line stays in the file.',
         'The page is set up as US Letter landscape. For A4 or A3 paper, change the paper size in Word under Layout, or choose \u201cScale to paper size\u201d in the print settings.',
         'The A3 is a tool for a conversation. Filling it in at a desk without going to see the problem is the commonest way to waste it.',
         'The boxes are fixed in size. If a box fills up, the problem is probably too broad for one page.',
         'Teams vary the headings. Rename them to suit your site, but keep the order: facts, goal, cause, action, check.'],
  links=[('Glossary: A3 problem-solving','/library/glossary/#/term/a3-problem-solving'),('Glossary: Five whys','/library/glossary/#/term/five-whys'),('Glossary: PDCA','/library/glossary/#/term/pdca'),('Glossary: A3 coaching','/library/glossary/#/term/a3-coaching'),('LEI: A3 Problem-Solving resource guide','https://www.lean.org/lexicon-terms/a3-report/')],
  preview=False),
 dict(cat='problem-solving',slug='root-cause-analysis-workbook',cover='F',tag='Template',title='Root Cause Analysis Workbook',sub='Fishbone, 5 Whys and Action Tracker',short='Three connected sheets for working a problem to its cause and to action: a fishbone diagram that draws itself, a 5 Whys chain of one to ten steps, and an action tracker with status counts and a chart.',kind='Excel \u00b7 3 sheets',spec='Excel workbook, fishbone with sub-causes, 5 Whys (1 to 10), action tracker, no macros',fmt='Excel workbook (.xlsx)',file='root-cause-analysis-workbook.xlsx',size='X KB',
  desc='A root cause workbook in three connected sheets. Type the problem and the causes and the fishbone diagram draws itself. Work the 5 Whys on a sheet that opens as many steps as you choose. Carry the result to an action tracker that counts progress by status. There are no macros, and every sheet prints on one page.',
  inside=[('Fishbone Diagram','Type the problem in one cell and it appears at the head of the fish. There are six categories (Machine, Man, Material, Method, Measurement and Environment, which you can rename) with up to three causes in each, and next to each cause you pick how many sub-causes it has, from 0 to 5. Those rows open for typing and are drawn on the diagram with their lines and arrows. Empty causes are skipped, so what you type stacks with no gaps. It prints the diagram only, without the entry table.'),
          ('5 Whys','Choose how many whys you need, from 1 to 10 (it starts at 5). That many Why and Reason boxes open as a staircase, with a Measure box after the last reason. The problem box starts from the fishbone problem statement. Text left in a step you have closed turns red with a \u201cNot used\u201d note.'),
          ('Action Items','A tracker for up to 30 actions with project name and manager, department, owner, priority and status from drop-down lists, assigned and due dates, and a progress percentage. Counts by status and a chart update by themselves. The first action carries over the Measure from the 5 Whys sheet.'),
          ('How to use','Step-by-step instructions for each sheet, the printing notes and the limits of the workbook.')],
  use=['Go and see the problem first. Type a clear problem statement on the Fishbone sheet, with what, where and how much.',
       'Fill the fishbone with the team. Rename the six categories if they do not suit, type causes and say how many sub-causes each has.',
       'Pick the most likely cause and take it to the 5 Whys sheet. Choose how many whys you need and stop when you reach a cause you can act on and check.',
       'Turn the countermeasure into actions with an owner, a due date and a status, and review the tracker at every meeting until the actions are closed.'],
  notes=['Each cause can have up to five sub-causes. Keep each cause and sub-cause to about 40 characters so it fits on one line of the diagram. Longer text runs over the lines.',
         'The 5 Whys sheet takes 1 to 10 whys. The sheets print on one page each: Letter works for typical use, but for ten whys or a full 30-row action list use Legal or 11 x 17 paper, because the type gets small.',
         'There are no macros. Everything is built from cells, formulas and conditional formatting, so it opens in Excel or Excel for the web. Closed rows and boxes cannot be hidden without a macro, so they stay as blank space.',
         'Do not insert or delete rows or columns on the Fishbone sheet: the diagram is aligned to the grid. A hidden Calc sheet supports the diagram and should not be edited.',
         'The pictures on this page are printed pages from the workbook with invented example data. The workbook you download is blank.',
         'A fishbone lists possible causes, not proven ones. Check a cause against facts before you act on it.'],
  links=[('Glossary: Fishbone diagram','/library/glossary/#/term/fishbone'),('Glossary: Five whys','/library/glossary/#/term/five-whys'),('Glossary: Root cause verification','/library/glossary/#/term/root-cause-verification'),('A3 Problem-Solving Report template','/library/templates/a3-problem-solving-report/')],
  gallery=[('rca-1-fishbone.png','A fishbone diagram with six categories and sub-causes, printed from the workbook, for an invented sealing problem','Fishbone Diagram (invented example)'),('rca-2-5whys.png','A five-step 5 Whys staircase printed from the workbook, with an invented example','5 Whys (invented example)'),('rca-3-action-items.png','The action items tracker printed from the workbook, with invented actions','Action Items (invented example)')],
  preview=False),
 dict(cat='problem-solving',slug='fmea-template',cover='M',tag='Template',title='FMEA Template',sub='Excel workbook \u00b7 failure modes and effects analysis',short='A process FMEA worksheet that works out the risk priority number for you, with rating scales to adapt, a worked example and room for the action and the rescore.',kind='Excel \u00b7 4 sheets',spec='Excel workbook, 14 failure-mode rows, RPN worked out, rescore after action, worked example',fmt='Excel workbook (.xlsx)',file='fmea-template.xlsx',href='/six-sigma-sensei/downloads/fmea-template/fmea-template.xlsx',path='/six-sigma-sensei/downloads/fmea-template/fmea-template.xlsx',nozip=True,size='X KB',
  desc='A process FMEA worksheet. For each failure mode you record the effect, the cause and the current controls, score severity, occurrence and detection from 1 to 10, and the sheet works out the risk priority number (RPN). A second set of columns holds the action, its owner and date, and the rescored S, O, D and RPN after the action.',
  inside=[('FMEA','The working sheet, in three bands: what could go wrong today (process step, failure mode, effect, severity, cause, occurrence, current controls, detection and RPN), what we will do (recommended action, owner, target date, action taken), and after the action (S, O, D and the new RPN). Yellow cells are for you to fill in. It is formatted for 14 failure modes; copy a row down for more.'),
          ('Example','The same sheet filled in with simulated data from a coating and slitting line, and a chart of the RPN for each row. Change a score and the RPN and the chart follow. The data is invented.'),
          ('Scales','Example rating scales for severity, occurrence and detection. They are examples written for this template. Agree your own wording for your product and process before you score.'),
          ('How to use','Seven short steps from listing the failure modes to keeping the sheet alive.')],
  use=['List each step of the process (a process FMEA) or each function (a design FMEA), one row per failure mode.',
       'Write the effect on the customer or the next step, then the cause. One cause per row; add a row for a second cause.',
       'Agree the rating scales, then score S, O and D from 1 to 10. The RPN fills in when all three are entered.',
       'Record the current controls: what prevents the cause, and what would detect the failure.',
       'Read the severity 9 and 10 rows first, then sort by RPN. Choose actions for the top items and name an owner and a date.',
       'When an action is done, write what was done and rescore S, O and D to see the new RPN. Review the sheet whenever the process, the product or a complaint changes.'],
  notes=['The RPN is severity times occurrence times detection, so it runs from 1 to 1,000. It is a way to sort the list, not a measure of risk. Read severity 9 and 10 first whatever the RPN says.',
         'Two failure modes can have the same RPN with very different meaning: a rare, severe, hard-to-detect failure and a common, mild, easily detected one. Look at the three scores, not only the product.',
         'The scales are examples. Scoring is only useful if the team uses the same meaning for each number, so agree the wording for your own product first.',
         'The worked example and its chart use simulated data. The download is the same file used in the Six Sigma Sensei lessons, linked below.',
         'The sheet is not locked. Add rows below the last one, and copy the RPN formulas down with them.'],
  links=[('Six Sigma Sensei: Risk analysis and FMEA','/six-sigma-sensei/black-belt/analyze/risk-analysis-and-management/risk-analysis-and-fmea/'),('Yellow Belt: Finding waste and failure risk','/six-sigma-sensei/yellow-belt/analyze-phase/process-analysis-tools/finding-waste-and-failure-risk/'),('Root Cause Analysis Workbook','/library/templates/root-cause-analysis-workbook/'),('Pugh Matrix template','/library/templates/pugh-matrix/')],
  gallery=[('fmea-blank.png','The blank FMEA worksheet with its three bands and yellow input cells','The blank worksheet'),('fmea-example.jpg','The worked example: six failure modes with scores, RPN, actions and a bar chart of RPN today and after the action, using simulated data','Worked example and chart (simulated data)')],
  preview=False),
 dict(cat='problem-solving',slug='control-chart-template',cover='C',tag='Template',title='Control Chart Template',sub='Excel workbook \u00b7 ten charts with the eight tests',short='Ten control charts in one workbook, from X-bar and R to CUSUM and short-run. Limits, charts and the eight tests for special causes update as you type, up to 40 samples on each tab.',kind='Excel \u00b7 14 sheets',spec='Excel workbook, ten chart types, eight Nelson tests you can switch on and off, up to 40 samples per tab, no macros',fmt='Excel workbook (.xlsx)',file='control-chart-template.xlsx',href='/six-sigma-sensei/downloads/control-chart-template/control-chart-template.xlsx?v=20261225-1',path='/six-sigma-sensei/downloads/control-chart-template/control-chart-template.xlsx',nozip=True,size='X KB',
  desc='A control chart workbook with a tab for each of ten charts: X-bar and R, X-bar and S, individuals and moving range, p, np, c, u, EWMA, CUSUM and short-run. Type or paste your data into the yellow cells and the limits, the chart and the flags for the eight tests for special causes update as you go. Each tab takes up to 40 samples, and the example data on every tab is simulated.',
  inside=[('Ten chart tabs','Xbar-R, Xbar-S, I-MR, p, np, c, u, EWMA, CUSUM and Short-run. Each has a short note on when to use it, an example you can overwrite or clear, a table, and a chart with the centre line and limits labelled with their values. Blue is the data, green the centre line and dark red the limits.'),
          ('Limits that step','Limits are worked for each point. When the sample size (p, np, X-bar, X-bar and S) or the area of opportunity (u) changes, the limits step with it. That is correct, so do not replace them with an average.'),
          ('The eight tests','Each point that fails a test is marked with a red square carrying the rule number, and a Rules broken column lists every rule it breaks. You switch each rule on or off in row 4 of the tab. Rules 1 to 4 are on to start.'),
          ('All 8 rules','A simulated furnace temperature process that goes through eight events, one for each rule, with all eight rules on. It shows what each test looks like when it fires.'),
          ('Constants and How to use','A Constants tab with d2, d3, c4, c5 and the factors A2, A3, D3, D4, B3 and B4 for subgroups of 2 to 25, and a How to use tab with twelve short notes.')],
  use=['Pick the tab for your data using the table above. Measurements in subgroups use Xbar-R or Xbar-S, one measurement at a time uses I-MR, defective units use p or np, and defects use c or u.',
       'Type over the yellow cells, or clear the example first. Blank rows are ignored, and each tab takes up to 40 samples.',
       'Read the chart and the Rules broken column. Switch on the rules you want to apply and keep rules 5 to 8 for X-bar, individuals and short-run charts.',
       'When a point signals, look for a special cause: check the measurement first, then the process. Rework the limits only after the cause has been removed.'],
  guide=[('Measurements in subgroups of 2 to 10, and the range is a good measure of spread','Xbar-R'),('Measurements in larger subgroups (10 or more), or when the standard deviation is the better measure of spread','Xbar-S'),('One measurement per sample: a batch, a day, a shipment','I-MR'),('Counts of defective units, sample size varies from sample to sample','p'),('Counts of defective units, the same sample size every time','np'),('Counts of defects, the same area of opportunity every time','c'),('Counts of defects, the area of opportunity changes','u'),('Small, sustained shifts that a point-by-point chart is slow to catch','EWMA or CUSUM'),('Several products on one line, each with too few points for its own chart','Short-run')],
  notes=[
         'The eight tests are those of Lloyd Nelson (Journal of Quality Technology, October 1984), as listed in the workbook. Older Western Electric rules use eight, not nine, in a row on one side of the centre line.',
         'Rules 5 to 8 use the sigma zones and are meant for the X-bar, individuals and short-run charts. Use rules 1 to 4 on R, S, moving range, p, np, c and u charts, and every extra rule raises the false alarm rate. EWMA and CUSUM charts carry no run rules.',
         'Limits are worked from all the rows you type. To set limits from a stable baseline only, type that stretch first, paste the limit columns as values, and keep adding points beside them.',
         'The pictures on this page are the workbook with its simulated example data. There are no macros in the file.',
         'The download is the same file used in the Six Sigma Sensei control lessons, so it is not part of the Starter Set zip.'],
  links=[('Black Belt: Choose the chart and read the rules','/six-sigma-sensei/black-belt/control/statistical-process-control-spc/choose-the-chart-select-variables-and-read-rules/'),('Black Belt: X-bar and R chart','/six-sigma-sensei/black-belt/control/statistical-process-control-spc/xbar-r-chart-and-signals/'),('Black Belt: X-bar and S, and individuals charts','/six-sigma-sensei/black-belt/control/statistical-process-control-spc/xbar-s-and-individuals-charts/'),('Black Belt: Attribute charts and chart choice','/six-sigma-sensei/black-belt/control/statistical-process-control-spc/attribute-charts-and-chart-choice/'),('Black Belt: p, np, c and u charts','/six-sigma-sensei/black-belt/control/statistical-process-control-spc/p-np-c-and-u-charts-with-changing-sample-size/'),('Black Belt: EWMA, CUSUM and short-run','/six-sigma-sensei/black-belt/control/statistical-process-control-spc/ewma-cusum-and-short-run-charts/'),('Black Belt: The eight tests for special causes','/six-sigma-sensei/black-belt/control/statistical-process-control-spc/the-eight-tests-for-special-causes/')],
  gallery=[('cc-xbar-r.jpg','The X-bar and R tab: a chart of subgroup means and a chart of ranges with centre lines and limits, using simulated data','Xbar-R tab (simulated data)'),('cc-p-chart.jpg','The p chart tab with stepped control limits for varying sample sizes, using simulated data','p chart tab, stepped limits (simulated data)'),('cc-all-8-rules.jpg','The All 8 rules tab: four charts of a simulated furnace temperature process with sigma zones, and points failing tests marked in red','All 8 rules tab (simulated data)')],
  preview=False),
 dict(cat='decision-tools',slug='pugh-matrix',cover='P',tag='Template',title='Pugh Matrix',sub='Excel workbook \u00b7 project prioritisation',short='Score up to ten projects 1 to 5 against eight weighted criteria. Weighted scores and ranks work themselves out, and a rubric defines every score.',kind='Excel \u00b7 3 sheets',spec='Excel workbook, 10 projects, 8 weighted criteria, weighted score and rank',fmt='Excel workbook (.xlsx)',file='pugh-matrix.xlsx',size='X KB',
  desc='A weighted scoring matrix for ranking competing projects or options. Score each against eight criteria, 1 to 5, and the sheet gives a weighted score and a rank. A rubric and detailed definitions say what each score means.',
  inside=[('Scoring','The working sheet. A weight row you can change, then up to ten projects scored 1 to 5 against eight criteria. The weighted score and the rank fill in by themselves, the top rank turns green and a check warns if the weights do not add up to 100. It prints on one landscape page.'),
          ('Rubric','The thresholds for scores 5 to 1 on every criterion, the weight of each criterion with the reason for it, and a note on the two criteria that run in opposite directions.'),
          ('Detailed Definitions','A plain-language definition of every score level, for use in a scoring session.')],
  use=['Agree the criteria and the weights as a team before any project is scored, and change the orange weight row if you need to. The weights should total 100.',
       'List the projects or options in the first column.',
       'Score each project 1 to 5 on every criterion, using the Rubric. Write down the evidence behind each score.',
       'Read the rank, then look at the individual scores behind it: a project can rank well and still score 1 on a criterion that matters.'],
  notes=['This sheet scores every option 1 to 5 on a common scale and ranks the weighted totals. A classic Pugh matrix instead compares each option with a baseline using better, same or worse. The criteria and layout follow a scoring workbook built for capital project prioritisation; the rubric and definitions here are written to be general.',
         'Operational Risk Reduction and Project Execution Risk run in opposite directions: 5 means the risk you carry today is critical, and 5 on execution means the project is easy to deliver.',
         'Scores are judgement. A weighted total looks precise, so check whether a different set of weights would change the ranking before you act on it.',
         'Projects with the same weighted score share a rank. A project with an empty score is still ranked, so finish scoring before you read the rank.',
         'The criteria, weights and thresholds are starting points. Replace them with the ones that fit your decision.'],
  links=[('Glossary: Countermeasure matrix','/library/glossary/#/term/countermeasure-matrix'),('A3 Problem-Solving Report template','/library/templates/a3-problem-solving-report/'),('Glossary: A3 problem-solving','/library/glossary/#/term/a3-problem-solving')],
  preview=False),
 dict(cat='decision-tools',slug='swot-analysis',cover='W',tag='Template',title='SWOT Analysis',sub='Excel workbook \u00b7 one page',short='List strengths, weaknesses, opportunities and threats on one printable page, mark what matters most, and turn the top items into three actions.',kind='Excel \u00b7 1 page',spec='Excel workbook, four boxes of ten items, priority rating, action list, guiding questions',fmt='Excel workbook (.xlsx)',file='swot-analysis.xlsx',size='X KB',
  desc='A one-page SWOT worksheet. Internal factors (strengths and weaknesses) sit above external factors (opportunities and threats), each item gets a priority, and the page ends with the three actions that follow from them. A second sheet of guiding questions helps a group get started.',
  inside=[('SWOT','The working page. Scope, date, facilitator and participants at the top, four boxes of ten items each, a High, Medium or Low priority drop-down on every item with a count of the High items in each box, and space for the top three actions with an owner and a due date. It prints on one portrait page.'),
          ('Guiding Questions','Eight prompts for each of the four boxes, to start a group conversation. Use the ones that fit your scope and add your own.')],
  use=['Name the scope: one site, one process, one product or one decision. A SWOT of a whole organization is too broad to act on.',
       'Ask the group the guiding questions for each box and write what comes up, one idea per line.',
       'Rate each item High, Medium or Low priority and look at the count of High items in each box.',
       'Choose up to three actions at the bottom: build on a strength, fix a weakness, take an opportunity or guard against a threat. Give each an owner and a date.'],
  notes=['Strengths and weaknesses are inside your control, and opportunities and threats are outside it. If you can change it yourself, it belongs in the top half.',
         'A SWOT records views, not facts. Where you can, add the data behind an item before it drives a decision.',
         'The sheet does not score or weight items. The priority rating is a prompt for discussion, so agree what High means before you start.',
         'The Industry Toolkits page for SWOT explains the method in more depth.'],
  links=[('Industry Toolkits: SWOT','/consulting/strategy/#fw-swot'),('Pugh Matrix template','/library/templates/pugh-matrix/'),('A3 Problem-Solving Report template','/library/templates/a3-problem-solving-report/')],
  preview=False),
]

# cover palettes: original (dark) colours -> new colours. Same hexes as the options Praise picked from.
_BASE={'sheet':'#0F0E0D','edge':'#F3EEE6','ttl':'#F3EDE4','acc':'#CDB894','mut':'#8D816C','sub':'#A8977A','foot':'#9A8F7D','l1':'#34302B','l2':'#38332D'}
PAL={
 'navy':dict(sheet='#12324A',edge='#FFFFFF',ttl='#FFFFFF',acc='#89EDE0',mut='#89EDE0',sub='#B9D3E2',foot='#B9D3E2',l1='#3B5B73',l2='#4A6C85',band=None,nm='navy sheet with mint lettering'),
 'white':dict(sheet='#FFFFFF',edge='#C3D3DE',ttl='#12324A',acc='#08736A',mut='#08736A',sub='#4A6579',foot='#4A6579',l1='#D0DEE7',l2='#B5C9D6',band='#08736A',nm='white sheet with a teal band'),
 'teal':dict(sheet='#08736A',edge='#FFFFFF',ttl='#FFFFFF',acc='#A2E6DD',mut='#A2E6DD',sub='#D3F2EE',foot='#D3F2EE',l1='#3A938B',l2='#58A79F',band=None,nm='teal sheet'),
}
def _paint(g,pk,x,y,w,h):
    P=PAL[pk]
    # two-step swap so one colour is never remapped twice
    for i,k in enumerate(_BASE): g=g.replace(_BASE[k],'@@%d@@'%i)
    for i,k in enumerate(_BASE): g=g.replace('@@%d@@'%i,P[k])
    g=g.replace('Cormorant Garamond,Georgia,serif','IBM Plex Sans,Arial,sans-serif').replace('font-style="italic"','')
    if P['band']:
        g=g.replace('<line x1="%.1f"'%(x+.13*w),'<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/><line x1="%.1f"'%(x,y,w,.045*h,P['band'],x+.13*w),1)
    return g
_SID=[0]
def _cover(x,y,w,h,kind,lines,ed,pk='navy'):
    s=w/168.0; F='font-family="IBM Plex Sans,Arial,sans-serif"'; S='font-family="Cormorant Garamond,Georgia,serif"'
    g='<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="#000" opacity=".30" filter="url(#sh)"/>'%(x+3*s,y+5*s,w,h)
    g+='<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="#F3EEE6"/><rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="#0F0E0D"/>'%(x+1.8*s,y+1.8*s,w,h,x,y,w,h)
    lx=x+.13*w
    g+='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#CDB894" stroke-width=".7"/>'%(lx,y+.17*h,lx+.07*w,y+.17*h)
    g+='<text x="%.1f" y="%.1f" %s font-size="%.1f" letter-spacing="%.1f" fill="#8D816C">PRAISE KOOBEE &#183; TEMPLATE</text>'%(lx,y+.215*h,F,3.4*s,.9*s)
    for i,l in enumerate(lines): g+='<text x="%.1f" y="%.1f" %s font-size="%.1f" fill="#F3EDE4">%s</text>'%(lx,y+.30*h+i*19.5*s,S,18.5*s,l)
    ty=y+.30*h+len(lines)*19.5*s
    g+='<text x="%.1f" y="%.1f" %s font-size="%.1f" font-style="italic" fill="#A8977A">%s</text>'%(lx,ty-3*s+8*s,S,7.4*s,ed)
    by=ty+17*s
    for i,wd in enumerate((.74,.70,.52)): g+='<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="#34302B"/>'%(lx,by+i*5.2*s,wd*w*.9,1.1*s)
    g+='<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="none" stroke="#38332D" stroke-width=".7"/>'%(lx,by+22*s,.74*w,6.5*s)
    dx=x+.52*w; dy=y+.90*h
    if kind=='stairs':
        pts='M%.1f %.1f'%(dx,dy)
        for i in range(5): pts+=' L%.1f %.1f L%.1f %.1f'%(dx+i*.085*w,dy-i*5.2*s,dx+(i+1)*.085*w,dy-i*5.2*s)
        g+='<path d="%s" fill="none" stroke="#8D816C" stroke-width=".8"/><circle cx="%.1f" cy="%.1f" r="1.5" fill="#CDB894"/>'%(pts,dx+5*.085*w,dy-4*5.2*s)
    elif kind=='grid':
        gx=dx; gy=dy-24*s; cw=.1*w; ch_=8*s
        g+='<g fill="none" stroke="#8D816C" stroke-width=".8">'
        for i in range(4): g+='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>'%(gx,gy+i*ch_,gx+3*cw,gy+i*ch_)
        for i in range(4): g+='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>'%(gx+i*cw,gy,gx+i*cw,gy+3*ch_)
        g+='</g><g stroke="#CDB894" stroke-width="1"><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/></g>'%(gx+cw*.3,gy+ch_*.5,gx+cw*.7,gy+ch_*.5,gx+cw*.5,gy+ch_*.2,gx+cw*.5,gy+ch_*.8,gx+cw*1.3,gy+ch_*1.5,gx+cw*1.7,gy+ch_*1.5)
    elif kind=='cc':
        cx=dx; cy=dy-12*s; cw=.30*w
        pts=[(0,0),(.1,-7),(.2,3),(.3,-2),(.4,6),(.5,-4),(.6,2),(.7,-3),(.8,9),(.9,12),(1,8)]
        g+='<g fill="none" stroke="#8D816C" stroke-width=".7"><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke-dasharray="2 2"/><line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/></g>'%(cx,cy-11*s,cx+cw,cy-11*s,cx,cy,cx+cw,cy,cx,cy+11*s,cx+cw,cy+11*s)
        g+='<polyline fill="none" stroke="#CDB894" stroke-width=".9" points="%s"/>'%' '.join('%.1f,%.1f'%(cx+a*cw,cy-b*s*.8) for a,b in pts)
    elif kind=='bars':
        bx=dx; by_=dy-4*s; bw_=.045*w
        g+='<g fill="none" stroke="#8D816C" stroke-width=".8">'+''.join('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f"/>'%(bx+i*(bw_+3*s),by_-hh*s,bw_,hh*s) for i,hh in enumerate((6,11,17,24)))+'</g><circle cx="%.1f" cy="%.1f" r="1.4" fill="#CDB894"/>'%(bx+3*(bw_+3*s)+bw_/2,by_-26*s)
    elif kind=='fish':
        fx=dx; fy=dy-13*s; fw=.30*w
        ln='<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f"/>'
        g+='<g fill="none" stroke="#8D816C" stroke-width=".8">'+ln%(fx,fy,fx+fw,fy)
        for fr in (.25,.58):
            g+=ln%(fx+fw*fr,fy-10*s,fx+fw*(fr+.17),fy)+ln%(fx+fw*fr,fy+10*s,fx+fw*(fr+.17),fy)
        g+='</g><circle cx="%.1f" cy="%.1f" r="1.4" fill="#CDB894"/>'%(fx+fw,fy)
    elif kind=='quad':
        qx=dx; qy=dy-22*s; qs=9*s
        g+='<g fill="none" stroke="#8D816C" stroke-width=".8"><rect x="%.1f" y="%.1f" width="%.1f" height="%.1f"/><rect x="%.1f" y="%.1f" width="%.1f" height="%.1f"/><rect x="%.1f" y="%.1f" width="%.1f" height="%.1f"/><rect x="%.1f" y="%.1f" width="%.1f" height="%.1f"/></g><circle cx="%.1f" cy="%.1f" r="1.4" fill="#CDB894"/>'%(qx,qy,qs,qs,qx+qs+2*s,qy,qs,qs,qx,qy+qs+2*s,qs,qs,qx+qs+2*s,qy+qs+2*s,qs,qs,qx+qs*.5,qy+qs*.5)
    else:
        bw=.17*w; bh=22*s
        g+='<g fill="none" stroke="#8D816C" stroke-width=".8"><rect x="%.1f" y="%.1f" width="%.1f" height="%.1f"/><rect x="%.1f" y="%.1f" width="%.1f" height="%.1f"/><rect x="%.1f" y="%.1f" width="%.1f" height="%.1f"/></g>'%(dx,dy-bh,bw,bh*.55,dx,dy-bh*.4,bw,bh*.4,dx+bw+3*s,dy-bh,bw,bh)
    g+='<text x="%.1f" y="%.1f" %s font-size="%.1f" fill="#9A8F7D">Praise Koobee</text>'%(lx,y+.945*h,S,6.4*s)
    return _paint(g,pk,x,y,w,h)
_SN=[0]
def _scene(label,covers):
    _SN[0]+=1; n=_SN[0]
    s=('<svg viewBox="0 0 453 287" role="img" aria-label="%s"><defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF4F8"/><stop offset="1" stop-color="#E1EBF2"/></linearGradient><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFDDE7"/><stop offset="1" stop-color="#C0D1DD"/></linearGradient><filter id="sh" x="-20%%" y="-20%%" width="140%%" height="140%%"><feGaussianBlur stdDeviation="4"/></filter></defs>'
            '<rect width="453" height="287" fill="url(#bg)"/><rect y="244" width="453" height="43" fill="url(#fl)"/><rect y="244" width="453" height="1" fill="#000" opacity=".08"/>%s</svg>')%(label,covers)
    for k in ('bg','fl','sh'): s=s.replace('id="%s"'%k,'id="%s%d"'%(k,n)).replace('url(#%s)'%k,'url(#%s%d)'%(k,n))
    return s
L5=['5S Audit','Checklist']; L3=['A3 Problem-','Solving Report']
COVER_PK={'P':'teal','5':'navy','C':'white','M':'navy','F':'teal','W':'navy','3':'white'}
def scene_single(k):
    pk=COVER_PK[k]; nm=PAL[pk]['nm']
    D={'P':('Pugh Matrix','a small grid line drawing','grid',['Pugh','Matrix'],'Excel workbook, prioritisation'),
       '5':('5S Audit Checklist','a five-step staircase line drawing','stairs',L5,'Excel workbook'),
       'C':('Control Chart Template','a control chart line drawing','cc',['Control Chart','Template'],'Excel workbook'),
       'M':('FMEA Template','four rising bars','bars',['FMEA','Template'],'Excel workbook'),
       'F':('Root Cause Analysis Workbook','a fishbone line drawing','fish',['Root Cause','Analysis'],'Excel workbook'),
       'W':('SWOT Analysis','a four-box line drawing','quad',['SWOT','Analysis'],'Excel workbook, prints on one page'),
       '3':('A3 Problem-Solving Report','a two-column page line drawing','sheet',L3,'Word document, one page')}[k]
    return _scene('Cover of the %s, a %s with %s'%(D[0],nm,D[1]),_cover(145,26,162,228,D[2],D[3],D[4],pk))
SCENE_SET=_scene('Covers of the 5S Audit Checklist, the Root Cause Analysis Workbook, the A3 Problem-Solving Report, the Pugh Matrix and the SWOT Analysis standing together, in navy, white and teal',_cover(6,138,84,118,'stairs',L5,'Excel workbook',COVER_PK['5'])+_cover(72,118,96,136,'fish',['Root Cause','Analysis'],'Excel workbook',COVER_PK['F'])+_cover(146,96,108,152,'sheet',L3,'Word document',COVER_PK['3'])+_cover(232,72,120,169,'grid',['Pugh','Matrix'],'Excel workbook',COVER_PK['P'])+_cover(316,46,132,186,'quad',['SWOT','Analysis'],'Excel workbook',COVER_PK['W']))

G='/library/glossary/#/term/'
QA=[
 ('Strategy and the Asymmetric Funnel',[
  ('What does a project need to enter the Asymmetric Funnel?',
   '<p>A strong business case tied to a company strategic objective, across safety, quality, cost, delivery and people. Nothing enters at G1 without one. G2 is the project backlog, where feasibility is finished. G3 is the neck: a hard work-in-process limit, run with Scrumban. Knowledge and Ability are built and shown at G4, and Reinforcement is G5.</p><p>The G-Framework page walks through all six gates.</p>',
   [('G-Framework','/frameworks/g-framework/')]),
  ('How many projects should we run at once?',
   '<p>The framework does not give a number, because the right one depends on who actually executes the work. What it does say is that G3 has an explicit limit, that work is pulled from G2 only when something in G3 finishes, and that the pull follows resource availability.</p><p>A common starting point, which the framework does not set: start from the crews or people who do the execution, set the cap lower than feels comfortable, and watch how long items sit in G3. Raise it only when work finishes steadily and nothing is waiting on the same few people. The framework page names queue aging, rather than sprint completion, as the health measure.</p>',
   [('G-Framework: the neck is a WIP limit','/frameworks/g-framework/'),('Glossary: WIP control',G+'wip-control'),('Glossary: Little\'s Law',G+'littles-law')]),
  ('What belongs in a business case before a project starts?',
   '<p>The G-Framework page sets the requirement but no template: the case must tie the work to a company strategic objective, in the five dimensions of safety, quality, cost, delivery and people. A project that serves cost and nothing else should say so openly.</p><p>Beyond that, the page implies three things you can put in the case: a named owner (G1 is where someone owns it), a baseline measure, because G4 compares results against the original baseline, and a statement of what the line will have to keep doing once the project team leaves. Feasibility comes later, at G2.</p>',
   [('G-Framework','/frameworks/g-framework/'),('PETROL feasibility checklist','/frameworks/petrol/')]),
  ('Why finish feasibility before a project waits in the backlog?',
   '<p>Because execution slots are scarce by design. If a project is pulled into G3 and then cannot land, for example the outage window is not available or the crew was never committed, it uses a slot while everything behind it waits. The queue pays for the project that was not ready.</p><p>That is why G2 holds only work that is ready to start, and why PETROL runs there as a required step.</p>',
   [('G-Framework','/frameworks/g-framework/'),('PETROL','/frameworks/petrol/')]),
  ('How do I stop a project that is not working?',
   '<p>Treat stopping as a decision made in the same place and by the same people as starting. The framework page says that if you want something started, something has to finish or has to be explicitly stopped. A project stopped at G0 or G1 costs a few hours. One that drags on inside G3 holds a scarce slot.</p><p>It helps to agree, when the project enters, what result by when would make you stop it. Then stopping is applying a rule, not an accusation.</p>',
   [('G-Framework','/frameworks/g-framework/')]),
  ('Why do improvements slip back after the project team leaves?',
   '<p>The G-Framework page gives a structural reason: change effort is spent on the launch (Awareness and Desire), and it withdraws just when Knowledge, Ability and Reinforcement are due. A result that the project team is still producing has been demonstrated, not validated.</p><p>Its answer is to make G4 ask two questions, did the numbers move and can the people who own the work produce the result without us, and to make G5 auditable: a named line owner, a review that actually runs, a live measure and a way to catch drift.</p>',
   [('G-Framework','/frameworks/g-framework/'),('Glossary: Kamishibai boards',G+'kamishibai'),('Glossary: Leader standard work',G+'leader-standard-work')]),
 ]),
 ('5S and Visual Management',[
  ('Where do I start 5S in an area that is already cluttered?',
   '<p>Start with one area, not the whole plant. Photograph it first, so you have a before picture and can show what changed. Then sort: put a red tag on everything you cannot say is needed for the work done there, and move tagged items to a holding area for a set period (two weeks is common, but the length is your call). Only after that decide fixed places for what remains.</p><p>Do not start with painting lines or buying shadow boards. Those only make a cluttered layout look tidy.</p>',
   [('Glossary: 5S',G+'5s'),('Glossary: Red tagging',G+'red-tagging'),('Play the 5S game','/lean-games/5s-workplace/')]),
  ('Why do 5S results fade after a few weeks?',
   '<p>Usually because nothing in the week requires anyone to look at the area. Sort, Set in Order and Shine can be done in a few days with enough effort. Standardize and Sustain are the ones that need an owner, a routine and a leader who asks about it.</p><p>Check three things: is there a written standard that says what normal looks like, does every audit finding have an owner and a date, and does a leader walk the area on a routine. The 5S audit checklist has check items on each of these.</p>',
   [('5S Audit Checklist','/library/templates/5s-audit-workbook/'),('Lean Sensei 03: 5S and Visual Management','/lean-sensei/5s-visual-management/')]),
  ('What is the difference between 5S and visual management?',
   '<p>5S is the discipline of keeping the workplace sorted, laid out, clean and standardized. Visual management is the use of signs, boards, colours and signals so that anyone can tell at a glance whether the work is normal or abnormal. 5S makes visual management possible: a fixed place for every item is what makes a missing item visible.</p>',
   [('Glossary: Visual management',G+'visual-management'),('Glossary: Andon',G+'andon')]),
  ('How do I run a 5S audit without it turning into a score chase?',
   '<p>Make the score the start of a conversation. Write down the evidence for every score, log each low score as an action with an owner and a date, and look at the trend and the weakest category rather than the total. Calibrate auditors by auditing one area together first, because two people often differ by a point.</p><p>If a low score leads to blame, people will start to score generously or hide problems. The audit questions in the course treat that as a Sustain failure: low scores should lead to action, not blame.</p>',
   [('5S Audit Checklist','/library/templates/5s-audit-workbook/'),('Glossary: Kamishibai boards',G+'kamishibai')]),
 ]),
 ('Flow and Pull',[
  ('How do I calculate takt time?',
   '<p>Takt time is the net available production time divided by customer demand for the same period. Net available time is the shift less planned breaks, meetings and other planned stops.</p><p>Example with made-up numbers: a shift of 8 hours has 60 minutes of breaks and meetings, so 420 minutes, or 25,200 seconds, are available. Demand is 420 units per shift. Takt time is 25,200 / 420 = 60 seconds. Takt is not cycle time: takt is what the customer needs, cycle time is what the process does.</p>',
   [('Glossary: Takt time',G+'takt-time'),('Glossary: Cycle time',G+'cycle-time')]),
  ('Does takt time still work when every order is different?',
   '<p>Takt still exists, because it only needs time and demand: net available time divided by total demand for the period. What changes is that the work content differs by product, so one takt number does not tell you whether a given order will fit.</p><p>Two things help. Build a yamazumi chart for the heaviest variants as well as the average, and look at the peaks. And level the mix: heijunka and mixed-model scheduling spread the heavy and light orders through the day so that stations are not hit with a run of heavy ones. The limit is real: if the variation is very large, balancing to averages fails, and you are better off with flexible, cross-trained crews than a tight balance.</p>',
   [('Glossary: Yamazumi charts',G+'yamazumi'),('Glossary: Mixed-model scheduling',G+'mixed-model-scheduling'),('Glossary: Heijunka',G+'heijunka')]),
  ('How many kanban cards do I need?',
   '<p>A common sizing formula is N = D x (L + S) / C, where D is demand per day, L is the replenishment lead time in days, S is a safety allowance in days and C is the quantity in one container. Round up to a whole number of cards.</p><p>The formula gives you a starting number, not the right one. The safety allowance is a judgement about how stable the process is, so treat the first number as a trial, watch how the cards move, and reduce it as the causes of delay are removed.</p>',
   [('Glossary: Kanban',G+'kanban'),('Lean Sensei: Pull, Kanban and Heijunka','/lean-sensei/pull-kanban-and-heijunka/')]),
  ('What is the difference between push and pull?',
   '<p>In a push system a process makes what the schedule says and sends it on whether or not the next process needs it. In a pull system a process makes only what the downstream process has used, and the signal to make it comes from that use, often through a kanban or a supermarket. Push piles up inventory between steps. Pull limits it to the amount you set.</p>',
   [('Glossary: Pull production',G+'pull-production'),('Glossary: Push production',G+'push-production')]),
  ('Why does cutting WIP shorten lead time?',
   '<p>Little\'s Law: in a stable system, work in process equals throughput multiplied by lead time. Rearranged, lead time is WIP divided by throughput. If throughput stays the same and you halve the WIP, you halve the lead time.</p><p>The condition matters: the system has to be stable and you have to measure in consistent units. It is also why a WIP limit is one of the cheapest lean controls you can put in place.</p>',
   [('Glossary: Little\'s Law',G+'littles-law'),('Glossary: WIP control',G+'wip-control')]),
  ('What is the difference between cycle time, takt time and lead time?',
   '<p>Cycle time is how long a process takes to complete one unit. Takt time is how often the customer needs one. Lead time is how long a unit spends in the whole system from order to delivery, including all the waiting. A process can have a cycle time well under takt and still have a long lead time, because most of lead time is queues, not work.</p>',
   [('Glossary: Lead time',G+'lead-time'),('Value stream mapping course','/lean-sensei/value-stream-mapping/')]),
  ('When is it too early to level the schedule with heijunka?',
   '<p>When the basics are not stable. Levelling before basic stability exists is one of the common mistakes: if the process breaks down or makes defects unpredictably, a level schedule just spreads the disruption. Heijunka also needs changeovers short enough to run a mix, and a small finished-goods stock to absorb the difference between the level plan and actual orders.</p><p>Review the pattern when demand shifts, or it will drift away from what customers actually buy.</p>',
   [('Glossary: Heijunka',G+'heijunka'),('Lean Sensei: Pull, Kanban and Heijunka','/lean-sensei/pull-kanban-and-heijunka/')]),
 ]),
 ('Line Balancing and Changeovers',[
  ('How do I balance a line against takt?',
   '<p>Compute takt, list the work elements with their times and the order they must be done in, then assign elements to stations without letting any station exceed takt. The minimum number of stations is the total work content divided by takt, rounded up. Balance efficiency is the total work content divided by the number of stations times the longest station time.</p><p>Example with made-up numbers: total work content 270 seconds, takt 60 seconds, so at least 5 stations (4.5 rounded up). If the longest station ends up at 58 seconds, balance efficiency is 270 / (5 x 58) = 93%. Draw it as a yamazumi chart, try the moves on paper, then verify on the floor.</p>',
   [('Lean Sensei: Line Balancing','/lean-sensei/line-balancing/'),('Glossary: Line balancing',G+'line-balancing'),('Glossary: Yamazumi charts',G+'yamazumi')]),
  ('Why does the balance look fine on paper but operators are still overloaded?',
   '<p>Usually one of the mistakes listed for line balancing: times were taken from standards that nobody observed, walking was left out, or the balance used average times for a mix with a lot of variation. A yamazumi chart is a snapshot of average times and does not show variation.</p><p>Go and time the work again at the station, include the walking, and check the heaviest variant, not the average one.</p>',
   [('Glossary: Line balancing',G+'line-balancing'),('Glossary: Time studies',G+'time-studies')]),
  ('Where do I start with a long changeover?',
   '<p>Separate the steps into internal (done while the machine is stopped) and external (can be done while it runs), and move everything you can to external first. That is usually the cheapest gain. Then shorten what is left by simplifying and standardizing the internal steps, and watch a real changeover, ideally on video, rather than relying on the procedure as written.</p>',
   [('Glossary: SMED',G+'smed'),('SMED changeover game','/lean-games/smed-changeover/')]),
  ('How short does a changeover have to be?',
   '<p>There is no universal figure. The name SMED points at a goal of single-digit minutes, but the glossary notes that is a goal, not a target for every case. Measure from the last good part of the old product to the first good part of the new one, and judge the result by what it lets you do.</p><p>A useful test is EPEI, every part every interval: the time in which you can run every product once. If the interval is longer than customers or your supermarkets need, changeovers (or capacity) are still too long.</p>',
   [('Glossary: EPEI',G+'epei'),('Glossary: Changeover time',G+'changeover-time')]),
 ]),
 ('Equipment and Quality',[
  ('What is the difference between OEE and TEEP?',
   '<p>Both measure how much of the time an asset spends making good product at the ideal rate. OEE uses planned production time as its base: OEE = availability x performance x quality. TEEP uses all calendar time as its base, so TEEP = OEE x utilization, where utilization is planned production time divided by calendar time.</p><p>Use OEE to find losses inside the time you planned to run. Use TEEP when the question is whether you need more equipment, because it shows how much of the clock the asset is not scheduled at all.</p>',
   [('Glossary: OEE',G+'oee'),('Glossary: TEEP',G+'teep'),('Lean Sensei: OEE, OOE and TEEP','/lean-sensei/oee-ooe-and-teep/')]),
  ('Our OEE is low. Where do I look first?',
   '<p>Split the loss into its three parts: availability (stops), performance (slow running and minor stops) and quality (defects), then into the six big losses behind them. The part with the largest loss is where to look, and a stop log or run chart will tell you more than the headline number.</p><p>Check the ideal cycle time before you trust the result. If it is set wrongly, performance is wrong, and so is OEE.</p>',
   [('Glossary: Six big losses',G+'six-big-losses'),('Glossary: OEE',G+'oee'),('Lean Sensei: OEE, OOE and TEEP','/lean-sensei/oee-ooe-and-teep/')]),
  ('Why track first-pass yield as well as scrap?',
   '<p>Scrap counts only the units thrown away. First-pass yield counts only units that were good the first time, so reworked units count as failures. A process can have little scrap and still spend a lot of time on rework. For a chain of processes, rolled throughput yield is the product of each step\'s first-pass yield, which shows how quickly small losses add up.</p>',
   [('Glossary: First-pass yield',G+'fpy'),('Glossary: Rework rate',G+'rework-rate')]),
  ('What is the difference between jidoka and poka-yoke?',
   '<p>Jidoka means the process stops itself, or the operator can stop it, when an abnormality occurs, so a defect is not passed on. Poka-yoke is a device or method that makes an error impossible or immediately obvious. They work together: a poka-yoke detects the error, and jidoka is the rule that the line stops and the problem is dealt with instead of being worked around.</p>',
   [('Glossary: Jidoka',G+'jidoka'),('Glossary: Poka-yoke',G+'poka-yoke'),('Jidoka game','/lean-games/jidoka-andon/')]),
 ]),
 ('Theory of Constraints',[
  ('Which constraint do I work on first?',
   '<p>In Theory of Constraints terms, the one that limits the output of the whole system. Find the bottleneck, get all it can produce out of it (no idle time, no defects in front of it), make everything else follow its pace, then add capacity at the bottleneck if that is still not enough. When it stops being the limit, find the next one. Improving a step that is not the constraint does not raise system output.</p>',
   [('Glossary: Bottleneck analysis',G+'bottleneck-analysis'),('Lean Sensei: Theory of Constraints','/lean-sensei/theory-of-constraints/')]),
  ('How do I find the real bottleneck?',
   '<p>Use capacity and queue analysis. Compare each step\'s capacity with the demand it has to meet, and look at where work piles up: a queue in front of a step, with starved steps after it, points at the constraint. Check it against what you see over a representative period, not one bad day.</p><p>Remember to look again after you improve it. The glossary lists not re-checking as a common mistake, because the constraint moves.</p>',
   [('Glossary: Bottleneck analysis',G+'bottleneck-analysis'),('Glossary: Theory of Constraints',G+'toc')]),
  ('Why not push every machine to full utilization?',
   '<p>Because utilization above what the constraint can absorb only builds inventory. In a lean system, running every resource flat out is a way of making work-in-process, not output. Keep the constraint working on the right tasks, and pace the other steps to it. That is the "subordinate" step in the five focusing steps.</p><p>Targeting 100 percent utilization is listed as a common mistake in the glossary.</p>',
   [('Glossary: Capacity utilization',G+'capacity-utilization'),('Glossary: Theory of Constraints',G+'toc')]),
  ('What is drum-buffer-rope in plain words?',
   '<p>The drum is the schedule of the constraint, which sets the pace for everyone. The buffer is a cushion of work or time placed before the constraint so that it never starves. The rope is the signal that links the release of material at the first step to the drum, so that work-in-process does not build up in between.</p><p>It needs a stable, identifiable constraint, and the common mistakes are making the buffer too large and ignoring how often the buffer is being used up.</p>',
   [('Glossary: Drum-buffer-rope',G+'drum-buffer-rope'),('Lean Sensei: Theory of Constraints','/lean-sensei/theory-of-constraints/')]),
 ]),
 ('Standard Work and Improvement',[
  ('What is the difference between standardized work and an SOP?',
   '<p>An SOP describes how a task should be done. Standardized work, as used in the Toyota system, is built on takt time, a fixed sequence of work and the standard amount of work in process, and it is written from observation of the actual work. It is also expected to change: when someone finds a better way, the standard is revised.</p>',
   [('Glossary: Standardized work',G+'standardized-work'),('Glossary: SOPs',G+'sops'),('Lean Sensei: Standard Work','/lean-sensei/standard-work/')]),
  ('How do I write standard work that operators will actually use?',
   '<p>Write it from watching the real work, with the operators, not from the office. Time the elements, agree the best known sequence, and put the standard where the work is done. Operators who take part in setting the standard are the ones most likely to notice when it no longer matches the job. Then audit it and revise it, because an unreviewed standard soon stops matching the job.</p>',
   [('Lean Sensei: Standard Work','/lean-sensei/standard-work/'),('Glossary: Standardized work',G+'standardized-work'),('5S Audit Checklist','/library/templates/5s-audit-workbook/')]),
  ('How do I run a gemba walk that is more than a tour?',
   '<p>Pick a purpose before you go: a process, a metric that is off, or a standard you want to check. Go to where the work is done, watch it long enough to see the cycle, and ask questions about what you see rather than giving instructions. Write down what you saw and follow up on what you said you would do, or people stop taking the walks seriously.</p>',
   [('Glossary: Gemba walks',G+'gemba-walks'),('Glossary: Genchi genbutsu',G+'genchi-genbutsu')]),
  ('When should I use a kaizen event and when daily kaizen?',
   '<p>Daily kaizen is small improvement by the people doing the work, in the normal week. A kaizen event is a short, focused effort by a cross-functional team on one process, used when the change needs several functions in the room at once, such as a layout change or a changeover reduction. Events are not a substitute for the daily habit. If the event gains fade, the usual reason is that there is no daily routine to keep them.</p>',
   [('Glossary: Kaizen events',G+'kaizen-events'),('Glossary: Daily kaizen',G+'daily-kaizen')]),
 ]),
 ('Problem Solving',[
  ('When do I use 5 Whys, and when an A3?',
   '<p>5 Whys is a technique: you ask why repeatedly, checking each answer at the gemba, until you reach a cause you can act on. An A3 is the whole report, from background and current condition through goal, root cause, countermeasures and plan to follow-up, written on one sheet and discussed with a coach.</p><p>Use 5 Whys by itself for a short, fresh problem with a clear chain of causes. Use an A3 for a problem of medium complexity, where you need data, several people to agree, and a record of how you got there. The 5 Whys then sits inside the root cause section.</p>',
   [('A3 Problem-Solving Report template','/library/templates/a3-problem-solving-report/'),('Glossary: A3 problem-solving',G+'a3-problem-solving'),('Glossary: 5 Whys',G+'five-whys')]),
  ('How do I know I have found the root cause?',
   '<p>A cause on a diagram is a hypothesis until it is tested. Verify it: predict what should happen if the cause is real, then test and compare, for example by switching the factor on and off, comparing data with and without it, or running a controlled test. Only verified causes get countermeasures.</p><p>Watch for confirmation bias, where you only look for evidence that fits. On an A3, say in the Analysis box how the cause was verified before you move on to countermeasures.</p>',
   [('Glossary: Root cause verification',G+'root-cause-verification'),('A3 Problem-Solving Report template','/library/templates/a3-problem-solving-report/')]),
  ('How do I choose between several possible fixes?',
   '<p>Use a decision matrix so the comparison is explicit. Agree the criteria and their weights first, before anyone has a favourite, then score each option against every criterion. A classic Pugh matrix compares each option with a baseline as better, the same or worse. A weighted scoring matrix, like the template here, scores each option 1 to 5 and ranks the weighted totals.</p><p>Treat the result as a screening step. Scores are judgement, so write the evidence for each one, check whether different weights change the ranking, and test the leader before committing. The countermeasure matrix in the glossary is a similar tool that also lists owner and date.</p>',
   [('Pugh Matrix template','/library/templates/pugh-matrix/'),('Glossary: Countermeasure matrix',G+'countermeasure-matrix')]),
  ('How do I run a SWOT so it leads to something?',
   '<p>Start with a narrow scope: one site, one process or one decision. List the items in four boxes, then ask the group which few matter most, because an unranked list of thirty points leads nowhere. Strengths and weaknesses are inside your control, opportunities and threats are outside it.</p><p>Finish with up to three actions, each with an owner and a date. Without that step a SWOT is a discussion, not a plan. Treat the items as views to be tested with data, not as facts.</p>',
   [('SWOT Analysis template','/library/templates/swot-analysis/'),('Industry Toolkits: SWOT','/consulting/strategy/#fw-swot')]),
  ('Why does every 5 Whys end at "human error"?',
   '<p>Because the chain stopped too early. "Human error" is a symptom, and stopping there is listed as a common mistake with the technique. Poorly used 5 Whys leads to blaming people.</p><p>Keep asking why the process allowed the error: unclear standard, missing training, poor layout, a tool that fits the wrong way. Verify each answer at the gemba. Often the countermeasure is error-proofing, not a reminder to be more careful.</p>',
   [('Glossary: 5 Whys',G+'five-whys'),('Glossary: Poka-yoke',G+'poka-yoke')]),
 ]),
 ('People and Change',[
  ('What do I do when operators do not want the change?',
   '<p>Find out what is actually missing before treating it as resistance. ADKAR gives five things to check: do they know why (Awareness), do they want it (Desire), do they know how (Knowledge), can they do it under real conditions (Ability), and does something keep asking for it afterwards (Reinforcement).</p><p>Ask them directly, in the area, and listen. The G-Framework page argues the gap is often in the later elements: training that stayed with supervisors instead of the crews, or nobody checking the new way after launch. Involving operators in writing the standard also closes part of the gap.</p>',
   [('G-Framework: change management','/frameworks/g-framework/'),('Glossary: Respect for people',G+'respect-for-people')]),
  ('How do I keep supervisors doing their daily checks?',
   '<p>Give the checks a standard and a reviewer. Leader standard work lists what each leader does each shift and week, with timing and a checklist, and adherence is reviewed with the next level up. A kamishibai board makes the checks visible, and tier meetings create a regular place to raise problems.</p><p>The common failures are writing the routine from the office, overfilling the day, and not acting on red cards. If a red card produces no action, the checks become a formality and people stop doing them.</p>',
   [('Glossary: Leader standard work',G+'leader-standard-work'),('Glossary: Kamishibai boards',G+'kamishibai'),('Glossary: Tier meetings',G+'tier-meetings')]),
  ('How do I make sure training carries over to the floor?',
   '<p>The G-Framework page separates Knowledge from Ability. Knowledge is the classroom: standards updated, work instructions rewritten, training delivered to the crews who will run the process, not only to the supervisors who sat in the project meetings. Ability is the floor: can they do it on nights, short-handed, with the usual variation in material and schedule pressure.</p><p>Check ability by watching real work, and treat the project as not finished until the line can produce the result without the project team.</p>',
   [('G-Framework','/frameworks/g-framework/'),('Lean Sensei: Standard Work','/lean-sensei/standard-work/')]),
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
.lt-pgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;align-items:stretch;margin-bottom:10px}
.lt-prod{display:flex;flex-direction:column;background:#1B1917;border:1px solid rgba(205,184,148,.14);border-radius:18px;overflow:hidden;color:#D9CFC3}
.lt-shot{display:block;background:#E1EBF2;line-height:0}.lt-shot svg{width:100%;height:auto;display:block}
.lt-pbody{flex:1;display:flex;flex-direction:column;padding:26px}
.lt-tag{align-self:flex-start;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#CDB894!important;border:1px solid #CDB894;padding:6px 10px;margin-bottom:16px}
.lt-pbody h2{font-size:26px;line-height:1.15;margin:0;color:#F3EDE4!important}
.lt-pbody h2 a{color:inherit!important;text-decoration:none}
.lt-sub{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#CDB894!important;margin:4px 0 14px}
.lt-desc{font-size:15px;line-height:1.6;color:#D9CFC3!important;margin:0 0 18px;flex:1}
.lt-spec{font-size:12px;line-height:1.5;color:#F3EDE4!important;background:#131110;padding:8px 10px;margin:0 0 4px}
.lt-look{display:inline-flex;align-items:center;gap:10px;min-height:44px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#CDB894!important;text-decoration:none}
.lt-look i{font-style:normal;transition:transform .35s}.lt-look:hover i{transform:translateX(6px)}
.lt-buy{margin-top:auto;border-top:1px solid rgba(205,184,148,.18);padding-top:16px}
.lt-free{font-size:13px;color:#9A938B!important;margin:0 0 12px;text-align:center}
.lt-dl i{display:inline-block;width:22px;height:1px;background:currentColor;vertical-align:middle;margin-left:10px}
.lt-pbody .lt-dl{display:flex;align-items:center;justify-content:center;min-height:52px;width:100%;padding:0 30px;border-radius:999px;font-size:12px;font-weight:500;letter-spacing:.18em;text-transform:uppercase;text-decoration:none;color:#0F0E0D!important;background:linear-gradient(100deg,#8A7350 0%,#D9C6A0 28%,#F4E9CF 46%,#B49A72 64%,#8A7350 100%);box-shadow:0 10px 30px -12px rgba(138,115,80,.6),inset 0 1px 0 rgba(255,255,255,.5);margin:0}
.lt-pbody .lt-items{list-style:none;margin:0 0 14px;padding:0}.lt-items li{display:flex;justify-content:space-between;gap:12px;border-top:1px solid rgba(205,184,148,.18);padding:10px 0;font-size:14px}.lt-items li:last-child{border-bottom:1px solid rgba(205,184,148,.18)}.lt-items a{color:#F3EDE4!important;text-decoration:none}.lt-items a:hover{color:#E0C786!important}.lt-items span{color:#9A938B;font-size:12px;white-space:nowrap}
.lt-detail{display:grid;grid-template-columns:minmax(300px,453px) minmax(0,1fr);gap:40px;align-items:start}.lt-one{max-width:453px}
@media (max-width:680px){.lt-pgrid{grid-template-columns:1fr}.lt-detail{grid-template-columns:1fr}.lt-one{max-width:none}}
.lt-item{scroll-margin-top:90px}
.lt-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:30px;margin-top:10px}
.lt-cols h3{font-family:var(--body);font-size:.68rem;letter-spacing:.2em;text-transform:uppercase;color:var(--accent);font-weight:500;margin-bottom:10px}
.lt-cols ul,.lt-cols ol{margin:0;padding-left:18px;font-size:.92rem;color:var(--t2)}.lt-cols li{margin:0 0 9px}
.lt-cols li b{color:var(--paper)}
.lt-links{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
.lt-links a{font-size:.78rem;color:var(--t2);border:1px solid var(--line);padding:6px 12px;border-radius:999px;text-decoration:none}
.lt-links a:hover{color:var(--paper);border-color:var(--accent)}
.lt-prev{margin-bottom:26px}.lt-prev summary{cursor:pointer;font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-top:20px}
.lt-prev table,.lt-guide table{width:100%;border-collapse:collapse;margin-top:12px;font-size:.86rem}
.lt-prev th,.lt-prev td,.lt-guide th,.lt-guide td{border:1px solid var(--line);padding:7px 10px;text-align:left;vertical-align:top;color:var(--t2)}
.lt-prev th,.lt-guide th{color:var(--paper);white-space:nowrap}.lt-guide{margin:4px 0 26px}.lt-guide h3{font-size:.72rem;letter-spacing:.16em;text-transform:uppercase;color:var(--accent-2);margin:0 0 4px}
.qa-bar{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:0 0 26px}
.lt-ask{order:3;font-size:.7rem;letter-spacing:.16em;text-transform:uppercase;color:var(--accent);text-decoration:none;margin-left:auto}.qa-bar input{flex:1 1 240px;max-width:380px;background:var(--panel);border:1px solid var(--line);color:var(--paper);font:inherit;font-size:.92rem;padding:11px 16px;border-radius:999px}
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
:root[data-theme="light"] .qa-group h2{font-size:1.95rem;font-weight:600;color:#74551F;border-top:2px solid #B49A66;padding-top:20px;margin:54px 0 6px}
:root[data-theme="light"] .qa-group:first-child h2{margin-top:30px}
:root[data-theme="light"] .qa-q summary{font-size:1.3rem;font-weight:500;color:var(--paper)}
.lt-gal{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:6px 0 26px}.lt-gal1{grid-template-columns:1fr}.lt-gal2{grid-template-columns:repeat(2,1fr)}.lt-gal figure{margin:0}.lt-gal img{width:100%;height:auto;display:block;background:#fff;border:1px solid var(--line)}.lt-gal figcaption{font-size:.78rem;color:var(--muted);margin-top:6px}@media(max-width:760px){.lt-gal,.lt-gal2{grid-template-columns:1fr}}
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
    import openpyxl
    _ws=openpyxl.load_workbook(SITE+'/library/templates/files/5s-audit-workbook.xlsx')['5S Audit (blank)']
    AUD=[]
    _blocks=[('Sort',7,11,'B','C','D'),('Set Locations and Limits',12,16,'B','C','D'),('Shine and Sweep',17,21,'B','C','D'),('Standardise',7,11,'K','L','M'),('Sustain',12,16,'K','L','M')]
    for _nm,_r0,_r1,_n,_l,_d in _blocks: AUD.append((_nm,[(_ws['%s%d'%(_n,_r)].value,_ws['%s%d'%(_l,_r)].value,_ws['%s%d'%(_d,_r)].value) for _r in range(_r0,_r1+1)]))
    FD=SITE+'/library/templates/files/'
    # one zip with every template plus a short readme
    ZT=[x for x in TEMPLATES if not x.get('nozip')]
    zname='template-starter-set.zip'
    with zipfile.ZipFile(FD+zname,'w',zipfile.ZIP_DEFLATED) as z:
        for t_ in ZT:
            zi=zipfile.ZipInfo(t_['file'],(2026,12,23,0,0,0)); zi.compress_type=zipfile.ZIP_DEFLATED; z.writestr(zi,open(FD+t_['file'],'rb').read())
        zi=zipfile.ZipInfo('README.txt',(2026,12,23,0,0,0)); zi.compress_type=zipfile.ZIP_DEFLATED
        z.writestr(zi,'Template Starter Set\nFrom praisekoobee.com/library/templates/\n\n'+''.join('%s\n  %s\n  Page: https://praisekoobee.com/library/templates/%s/\n\n'%(t_['title'],t_['desc'],t_['slug']) for t_ in ZT)+'These are blank Excel and Word templates. Start with the instructions at the top of each main sheet, and read the Read Me or Rubric sheet where there is one.\n')
    zsize=os.path.getsize(FD+zname)//1024
    def cover_of(t_): return scene_single(t_['cover'])
    def DLH(t_): return t_.get('href') or '/library/templates/files/'+t_['file']
    def SZ(t_): return os.path.getsize(SITE+t_['path'] if t_.get('path') else FD+t_['file'])//1024
    def card(t_):
        return ('<article class="lt-prod"><a class="lt-shot" href="/library/templates/%s/" tabindex="-1" aria-hidden="true">%s</a><div class="lt-pbody"><span class="lt-tag">%s</span><h2><a href="/library/templates/%s/">%s</a></h2><p class="lt-sub">%s</p><p class="lt-desc">%s</p><p class="lt-spec">%s</p>'
                '<a class="lt-look" href="/library/templates/%s/">See what&#8217;s inside <i>&rarr;</i></a><div class="lt-buy"><p class="lt-free">Free download. No sign-up.</p><a class="lt-dl" href="%s" download>Download <i></i></a></div></div></article>\n')%(
                t_['slug'],cover_of(t_),E(t_['tag']),t_['slug'],E(t_['title']),E(t_['sub']),E(t_['short']),E(t_['spec']),t_['slug'],DLH(t_))
    rows=''.join('<li><a href="/library/templates/%s/">%s</a><span>%s</span></li>'%(t_['slug'],E(t_['title']),E(t_['kind'])) for t_ in ZT)
    bundle=('<article class="lt-prod lt-bundle"><div class="lt-shot">%s</div><div class="lt-pbody"><span class="lt-tag">Collection &middot; %d templates</span><h2>Template Starter Set</h2><p class="lt-sub">Excel and Word files, one download</p><p class="lt-desc">Five of the templates on this page in one zip file (the FMEA template is a separate download): the one-page 5S audit checklist for checking an area, the A3 report for working the problems it finds, the root cause workbook for finding the cause, the Pugh matrix for choosing between the fixes, and the SWOT page for setting the scene.</p>'
            '<ul class="lt-items">%s</ul><p class="lt-spec">%d files in one zip file</p><div class="lt-buy" style="margin-top:14px"><p class="lt-free">Free download. No sign-up.</p><a class="lt-dl" href="/library/templates/files/%s" download>Download the set <i></i></a></div></div></article>\n')%(SCENE_SET,len(ZT),rows,len(ZT),zname)
    cards=''.join(card(t_) for t_ in TEMPLATES)+bundle
    body=('<article class="page" id="view-templates"><div class="wrap"><a class="back" href="/">&larr; Home</a>\n<div class="page-head lt-top"><span class="status-label"><i></i>Library &middot; Templates</span>\n'
          '<h1 style="margin-top:20px">Working <em>Templates.</em></h1>\n<p class="standfirst">Blank, editable Excel and Word files for the routines this site teaches. Download one and use it in your own area. Each template has a page that says what is in it and where it is weak.</p></div>\n'
          '<div class="lt-pgrid">\n%s</div>\n<p class="lt-note" style="margin-top:30px">Missing one you need? <a href="/advisory/#enquire">Ask for it</a>.</p></div></article>\n')%cards
    w('/library/templates/index.html',page(head,foot,script,'library-templates','Templates','Blank, editable Excel and Word templates for lean work: a one-page 5S audit and an A3 problem-solving report, free to download.','https://praisekoobee.com/library/templates/',[('Praise Koobee','https://praisekoobee.com/'),('Library','https://praisekoobee.com/library/glossary/'),('Templates','https://praisekoobee.com/library/templates/')],body))
    for t_ in TEMPLATES:
        inside=''.join('<li><b>%s.</b> %s</li>'%(E(a_),E(c_)) for a_,c_ in t_['inside'])
        use=''.join('<li>%s</li>'%E(x_) for x_ in t_['use'])
        notes=''.join('<li>%s</li>'%E(x_) for x_ in t_['notes'])
        links=''.join('<a href="%s">%s</a>'%(u_,E(n_)) for n_,u_ in t_['links'])
        prev=''
        if t_.get('preview'):
            rws=''.join('<tr><th scope="row">%d</th><td>%s</td><td>%s</td><td>%s</td></tr>'%(n_,E(p_),E(l_),E(q_)) for p_,qs_ in AUD for n_,l_,q_ in qs_)
            prev='<details class="lt-prev"><summary>Preview the 25 check items</summary><table><thead><tr><th>Q</th><th>Category</th><th>Check item</th><th>Question</th></tr></thead><tbody>%s</tbody></table></details>'%rws
        if t_.get('gallery'):
            prev=('<div class="lt-gal%s">%s</div>'%((' lt-gal1' if len(t_['gallery'])==1 else ' lt-gal2' if len(t_['gallery'])==2 else ''),''.join('<figure><a href="/library/templates/img/%s"><img src="/library/templates/img/%s" alt="%s" loading="lazy" ></a><figcaption>%s</figcaption></figure>'%(f_,f_,E(a_),E(c_)) for f_,a_,c_ in t_['gallery'])))
        if t_.get('guide'):
            prev+='<div class="lt-guide"><h3>Which chart do I use?</h3><table><thead><tr><th>What you have</th><th>Tab</th></tr></thead><tbody>%s</tbody></table></div>'%''.join('<tr><td>%s</td><th scope="row">%s</th></tr>'%(E(a_),E(b_)) for a_,b_ in t_['guide'])
        b=('<article class="page" id="view-template"><div class="wrap"><a class="back" href="/library/templates/">&larr; All templates</a>\n<div class="page-head lt-top"><span class="status-label"><i></i>Templates</span>\n<h1 style="margin-top:20px">%s</h1>\n<p class="standfirst">%s</p></div>\n'
           '<section class="lt-item" id="%s"><div class="lt-detail"><div class="lt-prod lt-one"><div class="lt-shot">%s</div><div class="lt-pbody"><span class="lt-tag">%s</span><p class="lt-sub" style="margin-top:0">%s</p><p class="lt-spec">%s</p><div class="lt-buy"><p class="lt-free">Free download. No sign-up. %s, %d KB.</p><a class="lt-dl" href="%s" download>Download <i></i></a></div></div></div>'
           '<div class="lt-text">%s<div class="lt-cols"><div><h3>What is inside</h3><ul>%s</ul></div><div><h3>How to use it</h3><ol>%s</ol></div></div>'
           '<div class="lt-cols"><div><h3>Notes and limits</h3><ul>%s</ul></div></div><div class="lt-links">%s</div></div></div></section>\n%s</div></article>\n')%(
           E(t_['title']),E(t_['desc']),t_['slug'],cover_of(t_),E(t_['tag']),E(t_['sub']),E(t_['spec']),E(t_['fmt']),SZ(t_),DLH(t_),prev,inside,use,notes,links,('' if t_.get('nozip') else '<p class="lt-note">Also available in the <a href="/library/templates/">Template Starter Set</a>, one download with the other templates.</p>'))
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
          '<h1 style="margin-top:20px">Lean <em>Q&amp;A.</em></h1>\n<p class="standfirst">Questions that come up again and again when a team starts using lean tools, answered briefly and linked to the course, game or glossary entry that goes deeper. These questions were chosen for this page, not sent in by readers. Numbers in examples are made up.</p></div>\n'
          '<div class="qa-bar"><a class="lt-ask" href="/advisory/#enquire">Ask a question &rarr;</a><label class="visually-hidden" for="qa-s" style="position:absolute;left:-9999px">Search the questions</label><input id="qa-s" type="search" placeholder="Search the questions" autocomplete="off"><div class="qa-tabs" role="group" aria-label="Topic">%s</div></div>\n'
          '<div>%s</div><p class="qa-none" id="qa-none" role="status">No question matches. <a href="/advisory/#enquire">Ask yours.</a></p>\n'
          '<p class="lt-note" style="margin-top:34px">%d questions so far. Have one that is not here? <a href="/advisory/#enquire">Send it through the contact form</a> and it may be added to this page.</p></div></article>\n%s')%(tabs,grp,n,js)
    w('/library/qa/index.html',page(head,foot,script,'library-qa','Lean Q&A','Short answers to common lean questions on 5S, takt time, kanban, OEE, changeovers, standard work and more, linked to the courses and glossary.','https://praisekoobee.com/library/qa/',[('Praise Koobee','https://praisekoobee.com/'),('Library','https://praisekoobee.com/library/glossary/'),('Q&A','https://praisekoobee.com/library/qa/')],body))
    import glob as _g
    ids=set()
    for f_ in _g.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','glossary-src','content','*.txt')):
        for ln in open(f_,encoding='utf8'):
            if ln.startswith('## '): ids.add(ln[3:].split('|')[0].strip())
    red=__import__('json').load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','glossary-src','redirects.json')))
    bad=[]
    for g_,qs_ in QA:
        for q_,a_,ls_ in qs_:
            for n_,u_ in ls_:
                if u_.startswith('/library/glossary/#/term/'):
                    i_=u_.split('/term/')[1]
                    if i_ not in ids and i_ not in red: bad.append((q_,u_))
                else:
                    pth=SITE+u_.split('#')[0]
                    if not os.path.exists(pth+('index.html' if pth.endswith('/') else '')): bad.append((q_,u_))
    print('BAD LINKS',bad)
    print('built',len(cats),'categories',n,'questions')
main()
