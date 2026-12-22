/* Training content part 1: Levels 1 and 2. Content only. */
(function (g) {
  var JD = g.JD = g.JD || {}, B = JD.b, C = JD.content, F = JD.fs, D = JD.fsData, K = JD.calc;
  var p = B.p, h = B.h, ul = B.ul, ol = B.ol, note = B.note, table = B.table, check = B.check, fig = B.fig, box = B.box, act = B.act, widget = B.widget, worked = B.worked, sim = B.sim, src = B.src;
  function formula(name, expr, vars, units) { return box(name, ['<strong>' + expr + '</strong>'].concat(vars).concat(units ? ['<em>Units:</em> ' + units] : [])); }
  var SRC = src([['Hirano, H. (1995). 5 Pillars of the Visual Workplace: The Sourcebook for 5S Implementation. Productivity Press.', ''], ['Galsworth, G. D. (1997). Visual Systems: Harnessing the Power of the Visual Workplace. AMACOM.', ''], ['Liker, J. K. (2004). The Toyota Way: 14 Management Principles from the World\'s Greatest Manufacturer. McGraw-Hill.', ''], ['Ohno, T. (1988). Toyota Production System: Beyond Large-Scale Production. Productivity Press.', '']]);
  C.levels = C.levels || {};
  C.levels[1] = {
    title: JD.cfg.levelTitles[1], color: '#D9A441',
    intro: 'What 5S is, what it is not, how it connects to waste and to the Toyota Production System, and why an organised workplace makes problems visible instead of hiding them.',
    objectives: ['Define 5S and name the five pillars with their Japanese terms.', 'Explain how a tidy, organised, standardised workplace supports flow, quality and safety, and why the benefits are not automatic.', 'Link workplace disorder to the eight wastes.', 'Say how 5S differs from housekeeping.', 'Spot unneeded items, missing standards and unsafe conditions at a workstation.'],
    lessons: [
      { id: '1.1', title: 'What is 5S?', blocks: [
        p('5S is a method for organising a workplace so that the work can be done safely, consistently and with little searching, and so that anything abnormal shows itself. It has five steps: Sort, Set in order, Shine, Standardize and Sustain. The names come from five Japanese words that begin with S: seiri, seiton, seiso, seiketsu and shitsuke.'),
        p('It is not a cleaning campaign. A cleaned workstation that nobody has organised and nobody will check again is back to its old state in a month. 5S works when it is used to make normal visible, so that a missing tool, a leak or a pile of stock stands out the moment someone looks.'),
        h('Where it sits in Lean and the Toyota Production System'),
        p('The Toyota Production System is built on just-in-time and jidoka, and both depend on a stable, visible workplace. Taiichi Ohno wrote about making problems visible so they can be solved at the place they occur (Toyota Production System, 1988). 5S is the groundwork: the basic discipline of a workplace in which standard work can be followed, flow can be seen and abnormalities can be caught. Jeffrey Liker lists a stable, standardised workplace as the foundation of the house of Toyota in The Toyota Way (2004).'),
        p('The 5S practice is Japanese in origin. It was taught widely outside Japan in the 1990s through books such as Hiroyuki Hirano\'s 5 Pillars of the Visual Workplace (1995). Sources differ on who first formalised it, so this course does not credit a single inventor. Some organisations add a sixth S for safety, which is why you may see "5S+1". The safety content here is built into every pillar and does not depend on a sixth word.'),
        fig('fiveS', 'The five pillars. Each step supports the next. Sustain keeps the earlier steps from sliding back.'),
        h('What 5S supports'),
        ul(['Process stability: tools, materials and information are where the standard says, every time.', 'Waste elimination: less searching, walking and waiting.', 'Visual management: the workplace tells you whether things are normal.', 'A base for standard work and for improvement.']),
        check('The main purpose of 5S in the Toyota Production System is best described as:', 'A basis for a stable, visible workplace in which standards can be followed and abnormalities show up.', ['A way to make the plant look tidy for visitors.', 'A cleaning schedule for the night shift.', 'A tool to reduce headcount.'], 'Tidiness is a by-product. The point is stability and visibility, so that problems are seen at the place they occur.'),
        SRC
      ] },
      { id: '1.2', title: 'The five pillars', blocks: [
        table(['Pillar', 'Japanese term', 'Meaning', 'What it looks like at a workstation'], [['Sort', 'Seiri', 'Separate what is needed from what is not, and deal with the rest', 'Red tags on unneeded items, a holding area, fewer things at the bench'], ['Set in order', 'Seiton', 'A place for everything, arranged by how it is used', 'Shadow boards, labels, markings, tools within reach in proportion to use'], ['Shine', 'Seiso', 'Clean, and use cleaning to inspect', 'Leaks, cracks and loose parts found and reported while cleaning'], ['Standardize', 'Seiketsu', 'Make the first three steps the standard way of working', 'Cleaning and inspection checklists, photographs of the normal state'], ['Sustain', 'Shitsuke', 'Discipline: keep doing it, check it, improve it', 'Audits, leaders walking the area, findings closed on time']]),
        p('Translations vary. Seiketsu is often rendered as "standardize" and sometimes as "cleanliness" in the sense of keeping the first three S in a clean, orderly state; shitsuke is rendered as "sustain" or "discipline". The English words are a teaching aid, not a standard. What matters is that your site agrees on what each step means and writes it down.'),
        h('Examples from a steel plant'),
        ul(['Sort: a forming mill bay holds spare roll parts from a retired product. Each is tagged and moved to the holding area until the owner decides.', 'Set in order: the feeler gauges, torque wrench and marker used every shift live on a board at the stand, each in its own outline.', 'Shine: while wiping down the stand, the operator finds a coolant hose weeping at a clamp and a guard bolt missing, and reports both.', 'Standardize: a one-page standard with photographs shows the area as it should look and what to check at the start of each shift.', 'Sustain: the area supervisor and a peer from another bay audit weekly, and findings go on the board with an owner and a date.']),
        check('Which pillar is concerned with making the first three steps the normal way of working?', 'Standardize (seiketsu).', ['Sort (seiri).', 'Shine (seiso).', 'Sustain (shitsuke).'], 'Standardize writes down and makes visible what Sort, Set in order and Shine established. Sustain then keeps it going.'),
        SRC
      ] },
      { id: '1.3', title: 'Why 5S matters', blocks: [
        p('A well-run 5S effort can reduce searching, make the workplace easier to read, shorten walks and make abnormalities easier to spot. None of that is automatic. Each benefit depends on how well the work was done and whether it lasts.'),
        table(['Possible benefit', 'How it comes about', 'What it depends on'], [['Less searching', 'Every tool has a place, and a gap shows when it is missing', 'The place is labelled, used, and checked'], ['Better visibility', 'Unneeded items removed, normal conditions marked', 'Clutter does not creep back'], ['Better material flow', 'Walkways clear, material staged where it is used', 'Staging limits are respected'], ['Easier abnormality detection', 'Clean equipment shows leaks and wear', 'Operators know what normal looks like and report'], ['Less unnecessary movement', 'Frequently used items sit near the point of use', 'Layout matches how the work is really done'], ['More consistent work', 'Same place, same condition, every shift', 'There is a standard and people follow it'], ['Better access to tools', 'Items in marked, reachable places', 'Heavy and hazardous items stored safely'], ['Better housekeeping', 'Cleaning is part of the routine', 'Cleaning has an owner and a frequency']]),
        note('Do not promise a number up front. How much time you save depends on how much you were losing. The calculators in this course turn a measured loss into time released, and they show why time released is not the same as money saved.'),
        check('A supervisor says 5S will always cut search time by half. The best response is:', 'It can reduce search time, but how much depends on the starting condition and on whether the changes last. Measure before and after.', ['Agree: that is what 5S does.', 'Disagree: 5S has no effect on search time.', 'Say it will cut it by exactly one quarter.'], 'Benefits are possible, not automatic. Use measured baseline values and re-measure.')
      ] },
      { id: '1.4', title: '5S and Lean waste', blocks: [
        p('Disorder is a source of waste. Each of the eight wastes has a version that a poor workplace creates.'),
        table(['Waste', 'What disorder does', 'A 5S response'], [['Motion', 'Walking to fetch tools kept far from the point of use, reaching, bending', 'Set in order by frequency of use, put heavy things at waist height'], ['Transportation', 'Material moved to clear space, carried over long routes', 'Defined staging zones, clear walkways'], ['Waiting', 'Waiting for a tool, a fixture or a forklift stuck behind clutter', 'A place for everything, clear aisles'], ['Inventory', 'Excess supplies and parts at the station', 'Sort, and set maximum levels with visual limits'], ['Defects', 'Wrong or worn tool used, contamination, mix-up of materials', 'Labels, colour coding, cleaning that finds wear'], ['Overprocessing', 'Searching for specification, re-checking because the standard is not visible', 'Visible standards at the point of use'], ['Overproduction', 'Extra work in process piled at the bench because there is no limit', 'Marked locations that hold only the standard amount'], ['Underutilised talent', 'Operators are never asked how the area should be laid out', 'Operators design and own the standard']]),
        p('5S does not remove the cause of overproduction or most queues, which are scheduling and flow problems, but it makes them visible. A pile of work in process that is too big for its marked space is a signal that something upstream is producing too fast.'),
        check('Operators walk 40 metres several times a shift to fetch a gauge stored in a cabinet across the area. Which waste is this and which pillar helps most?', 'Motion, and Set in order (move the gauge near the point of use in proportion to how often it is used).', ['Overproduction, and Sort.', 'Defects, and Shine.', 'Inventory, and Sustain.'], 'The walking is motion. Placing items by frequency of use is the job of Set in order.')
      ] },
      { id: '1.5', title: '5S versus housekeeping', blocks: [
        p('Housekeeping keeps an area clean and tidy. 5S asks for more. It is a method for deciding what belongs, arranging it for the work, finding abnormalities, writing the standard down and checking it. Compare the two.'),
        table(['', 'Housekeeping', '5S'], [['Aim', 'A clean, tidy area', 'A workplace organised for the work, in which problems show'], ['Who decides what is kept', 'Whoever cleans', 'The people who do the work, with the owner\'s approval'], ['Standards', 'Often unwritten', 'Visual standards, checklists and photographs of the normal state'], ['Cleaning', 'Removes dirt', 'Inspects the equipment, finds and reports abnormalities'], ['Follow-up', 'A tidy-up before a visit', 'Scheduled audits, findings with owners and dates'], ['Link to improvement', 'Weak', 'Strong: the standard is the baseline for kaizen']]),
        p('A workplace can score well on housekeeping and badly on 5S. A spotless station where nobody can tell a missing tool from a stored one has housekeeping and no visual standard.'),
        h('Practise: the cluttered workstation'),
        p('Activity 1 shows a cluttered workstation. Find the unneeded items, the missing visual standards, the unsafe conditions, the excessive movement and the poor tool organisation.'),
        act(1),
        check('Which statement best separates 5S from housekeeping?', '5S organises the workplace for the work, sets visual standards and uses cleaning to find abnormalities, with follow-up.', ['5S is cleaning done more often.', 'Housekeeping is for offices and 5S is for plants.', 'There is no difference.'], 'Cleaning and tidiness are parts of 5S, but without a standard, inspection and follow-up it is housekeeping.')
      ] }
    ]
  };
  /* ---------- Level 2 ---------- */
  var t = function (n, title, concept, example, assume, limit, ex) { return B.topic({ n: n, title: title, concept: concept, example: example, assume: assume, limit: limit, ex: ex }); };
  C.levels[2] = {
    title: JD.cfg.levelTitles[2], color: '#6BA7D6',
    intro: 'Each pillar in turn: what to do, how to decide, what to check and what usually goes wrong.',
    objectives: ['Sort with red tags, frequency of use, a holding area and the owner\'s approval.', 'Set in order by point of use, frequency, ergonomics and safety.', 'Treat cleaning as inspection and find abnormalities.', 'Write a visual 5S standard with ownership and frequency.', 'Diagnose why 5S slips and plan corrective actions that last.'],
    lessons: [
      { id: '2.1', title: 'Seiri: Sort', blocks: [
        p('Sort separates what the work needs from everything else. The aim is a workstation that holds only what is used there, in the amounts used. Everything else is identified, tagged and handled by a defined rule.'),
        h('Necessary or not'),
        ul(['Ask what the item is for, how often it is used, and who owns it.', 'Used every shift: keep at the point of use. Used weekly or monthly: keep near but not on the bench. Rarely used: store away from the work area. Not used and not needed: tag it.', 'Check the standard and the safety rules before deciding. A rarely used lock-out device or fire equipment is necessary even if it looks unused.']),
        h('Red tagging'),
        fig('redtag', 'A red tag records what the item is, where it was found, why it was tagged and what the owner decided.'),
        p('A red tag is a visible mark on an item that has been questioned. The tag stays on until a person with authority decides. Tagged items move to a red-tag holding area, where they are listed and dated. Four dispositions are common: keep (and give it a place), relocate (needed but not here), repair or replace, and dispose of through the approved procedure.'),
        note('Do not discard anything on your own judgement. Equipment, materials and records may be assets, may carry a regulatory retention rule, or may belong to someone else. Disposal goes through the owner\'s approval and the site\'s approved procedure, and hazardous items follow the hazardous-waste procedure.'),
        table(['Condition', 'Typical disposition', 'Why'], [['Used every shift', 'Keep at the point of use', 'The work needs it close'], ['Used once a month', 'Relocate to storage near the area', 'Frees the bench, still reachable'], ['Damaged but needed', 'Repair or replace; tag until done', 'Do not leave a damaged tool in use or in the area'], ['Duplicate or unidentified', 'Red tag and hold', 'An owner must confirm before anything moves on'], ['Obsolete', 'Dispose through the approved procedure, after approval', 'Authorisation and records come first']]),
        h('Practise'),
        p('Activity 2 gives you a workstation of tools and materials. Choose a disposition for each item and record the approval for any disposal.'),
        act(2),
        check('A box of unlabelled bolts is found under a bench and nobody knows who owns it. What should the team do?', 'Red tag it and put it in the holding area until an owner is found and decides.', ['Throw it away to save time.', 'Put it back under the bench.', 'Send it to the scrap bin without telling anyone.'], 'Unknown ownership is not permission. The tag and the holding area give someone time to claim it, and the decision stays with the owner.')
      ] },
      { id: '2.2', title: 'Seiton: Set in order', blocks: [
        p('Set in order gives every needed item a place, arranged by how it is used. A good arrangement means anybody can find an item, take it, use it and put it back, and can see at once when it is missing.'),
        h('How to decide where things go'),
        ul(['Frequency of use: the more often an item is used, the closer it goes. In the teaching model of this course, items used 20 or more times a shift sit within about 1.5 metres, items used 3 to 19 times within about 3 metres, and rare items go to storage. Those distances are for training, not a rule; set yours from the real work.', 'Sequence of use: put items in the order they are used.', 'Point of use: store where the item is used, not where it is convenient to stock.', 'Ergonomics: frequent items between knee and shoulder height, heavy items low, nothing to be lifted from above the shoulder.', 'Safety: flammables in the approved cabinet, heavy items low, nothing in walkways, exits or in front of safety equipment.']),
        h('Tools for it'),
        fig('shadow', 'A shadow board: an outline for each tool. A gap shows at once what is missing.'),
        ul(['Shadow boards and tool outlines. Foam or panel cut-outs work as well as paint.', 'Labels on the item and on its place, using the same code.', 'Floor markings for walkways, staging and storage locations. The colours and signs must follow the site\'s own standard, which usually follows national or international safety rules.', 'Storage zones, bins and racks with maximum levels shown.']),
        formula('Retrieval time', 'Retrieval = search time + 2 x distance / walking speed + handling', ['Search time: seconds to find the item.', 'Distance: metres one way from the working position.', 'Walking speed: about 1.2 metres per second for planning.'], 'Seconds.'),
        widget('retrieval'),
        p('The calculator shows the point of Set in order: search is often the larger part, and a label and a fixed place cut it more than a few metres of distance.'),
        h('Practise'),
        p('Activity 3 gives you a tool board to fill. Place each tool by use, respect the safety limits and see what it does to retrieval time.'),
        act(3),
        check('Torque wrenches are heavy and used a few times a shift. Where should they go?', 'Low, within about 3 metres, on a board or shelf that carries the weight.', ['On the top shelf above the bench.', 'On the floor in the walkway.', 'In the flammables cabinet.'], 'Heavy items go low. The walkway and the top shelf are both unsafe, and the flammables cabinet is for flammables only.')
      ] },
      { id: '2.3', title: 'Seiso: Shine', blocks: [
        p('Shine means cleaning the area and the equipment, and using the cleaning to find what is wrong. It is the pillar where 5S meets maintenance. Cleaning is inspection.'),
        p('Wiping a machine down with your hands and eyes close to it shows what a glance does not: a weeping hose, a hairline crack in a bracket, a missing bolt, an oil film under a gearbox, a frayed cable, wear on a belt. If the equipment is dirty, these hide. If it is cleaned and checked on a routine, they show while they are small.'),
        h('What to look for'),
        table(['Abnormality', 'Typical signs', 'What the operator does'], [['Leak', 'Drip, wet patch, residue at joints and clamps', 'Report, contain it safely, tag the machine as the site procedure says'], ['Damage', 'Cracks, dents, wear on belts and guards', 'Report with a tag and a note'], ['Contamination', 'Build-up of swarf, dust, coolant', 'Clean, trace the source, report'], ['Missing or loose parts', 'Missing bolts, loose guards', 'Do not run the equipment if a guard is affected; follow the safety procedure'], ['Cable and hose condition', 'Frayed, exposed, kinked', 'Report; isolate if there is a risk']]),
        note('Cleaning does not authorise anyone to bypass a guard, open energised equipment or work on live systems. Follow lock-out and the site safety rules. If cleaning means entering a hazardous area, it needs the right permit and training.'),
        p('Look for the source. If swarf piles up every shift behind the stand, wiping it is housekeeping. Finding where it comes from and fixing it is Shine.'),
        h('Practise'),
        p('Activity 4 shows a machine. Mark the abnormalities you would report. Some points are normal, and marking them is a false alarm.'),
        act(4),
        check('An operator wipes up a small puddle of oil under a gearbox every shift and says it is just part of the job. What is the right response?', 'Treat it as an abnormality: report it, find the source and fix it.', ['Keep wiping. It is housekeeping.', 'Ignore it: the floor is clean.', 'Cover it with a mat.'], 'A recurring leak is a symptom. The point of cleaning as inspection is that the leak is found and fixed.')
      ] },
      { id: '2.4', title: 'Seiketsu: Standardize', blocks: [
        p('Standardize makes the results of Sort, Set in order and Shine the normal way of working. It writes down what the area should look like and what has to be done to keep it that way, in a form that can be seen on the floor.'),
        h('The parts of a 5S standard'),
        ul(['A picture of the normal state: a photograph or drawing of the area, with the positions of items and the markings.', 'Cleaning standard: what is cleaned, with what, how often, by whom.', 'Inspection points: what to look at during cleaning and what counts as abnormal.', 'A checklist, short enough to be used.', 'An owner for the area and for the standard, and a revision date.', 'A common code for colours, labels and signs across the site, within the safety rules.']),
        p('Standards fail in two ways. They are too long, so nobody reads them, or they are written for the auditor and not for the person doing the work. Write it with the people who work there, and keep it to what is needed.'),
        h('Practise'),
        p('Activity 5 asks you to design a 5S standard for a workstation: choose the cleaning frequency, the owner, the inspection points and the visual standards.'),
        act(5),
        check('Which is the better standard for the cleaning of a forming mill stand?', 'Every shift, by the stand\'s operator, checking leaks, fasteners, hoses and contamination, with a photo of the normal state.', ['Once a quarter, by a contractor, looking at the colour of the paint.', 'When someone notices.', 'Once a year, before the audit.'], 'A standard has a frequency, an owner and useful inspection points. The operator is the person who notices change first.')
      ] },
      { id: '2.5', title: 'Shitsuke: Sustain', blocks: [
        p('Sustain is the discipline of keeping the first four steps in place, and it is where most 5S efforts fail. A big first push produces a clean, organised area. Six months later the old clutter has returned. The reasons are usually management reasons, not people reasons.'),
        h('What sustains it'),
        ul(['Leadership involvement: leaders walk the area on a routine, ask about the standard and act on findings.', 'Ownership: the people in the area own the standard and are asked to improve it.', 'Time: the cleaning and checking are part of the shift and are scheduled, not squeezed in.', 'Routine audits: short, regular, with trained people, and an audit result leads to action.', 'Feedback and coaching: when something slips, a conversation, not blame.', 'Follow-up: findings have an owner and a date, and are closed.', 'Resources: someone has to be able to buy the labels and the bins, and fix the leak.']),
        h('Typical reasons it slides back'),
        table(['Symptom', 'Likely cause', 'Corrective action that lasts'], [['Items drift off the shadow board', 'No time to return them, or the board does not match the work', 'Check the layout with the operators, allow time in the standard'], ['Audit scores fall after a visit', '5S was prepared for the audit', 'Audit often, short, unannounced, with peers'], ['Same finding repeats', 'Findings are not tracked or the cause is not fixed', 'Owner, date and root cause on every finding'], ['Operators say it is not their job', 'Cleaning is assigned elsewhere', 'Put it in the operator\'s standard work'], ['Leaders do not walk the area', 'No routine and no expectation', 'A tier or gemba walk with questions about the standard']]),
        h('Practise'),
        p('Activity 10 shows an area where 5S has deteriorated. Pick the reasons and the corrective actions that fit the evidence.'),
        act(10),
        check('Audit scores are high on audit day and low in the weeks between. The most likely cause is:', '5S is being prepared for audits instead of being part of daily work.', ['The audit checklist is too short.', 'The area has too many tools.', 'The operators do not like cleaning.'], 'A score that tracks the audit calendar is a sign of event-driven 5S. Routine, short, unannounced checks and leader routines address it.')
      ] }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
