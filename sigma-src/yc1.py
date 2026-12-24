"""Yellow Belt course, part 1: Part I (Fundamentals, sections B to E) and Part II (Define). Original wording, invented data."""
from yc_base import *

LESSONS = []
def add(**k): LESSONS.append(k)

# ---------------------------------------------------------------- I.B Lean foundations
_steps = [('Cut', 30, 1200), ('Weld', 40, 900), ('Inspect', 25, 685)]   # (step, value-adding minutes, wait before next step)
_va = sum(s[1] for s in _steps); _wait = sum(s[2] for s in _steps); _lead = _va + _wait
assert _lead == 2880
_pce = 100 * _va / _lead; _wsh = 100 * _wait / _lead
add(key=('I', 'B'), slug='waste-and-flow', title='Waste and flow', level='Understand', minutes=35,
    summary='See where an order waits, and match a lean tool to the kind of waste.',
    hook='Where does the time go?',
    scenario='A standard order for steel tube takes six working days from receipt to shipment. The people doing the work are busy all day. The customer still asks why it takes so long.',
    predict=('what share of those six days do you think the order is actually being worked on?', [('a', 'About half.'), ('b', 'About a quarter.'), ('c', 'Less than one tenth.')], 'Keep your answer. You will compute the real figure from the step times. In most plants it is a shock, and busy people and an idle order can both be true at once.'),
    objective='Describe lean as removing waste so work flows, name the common kinds of waste, and say what just-in-time, kanban, poka-yoke and value stream mapping each do. You will compute how much of a lead time is value-adding. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Lean starts from the customer\u2019s view of value: a step is value-adding only if the customer would pay for it and it changes the product the right way for the first time. Most of what fills a lead time is waiting. Lean fails when it is treated as a cost-cutting list, when waste is cut in one step and pushed to the next, or when people are blamed for waste the system creates.')
        + h('Terms in plain language') + ul('<b>Waste:</b> work or waiting that adds cost but no value. Common kinds are waiting, moving things, extra inventory, over-processing, overproduction, defects and unused skills.', '<b>Lead time:</b> the elapsed time from the customer\u2019s order to delivery.', '<b>Value-adding time:</b> the minutes in which the product is really being changed in a way the customer values.', '<b>Process cycle efficiency (PCE):</b> value-adding time divided by lead time, as a percentage.')
        + h('The lean toolbox, in one line each') + ul('<b>Just-in-time (JIT):</b> make and move only what the next step needs, when it needs it.', '<b>Kanban:</b> a signal, such as a card or an empty bin, that tells the previous step to make more. It limits work in progress.', '<b>Poka-yoke:</b> a design that makes a mistake hard or impossible, such as a fixture that only accepts the part one way round.', '<b>Value stream mapping:</b> a picture of every step and wait from order to delivery, with times, so you can see where the time goes.')
        + h('Reading the result') + p('PCE is rarely above a few percent in an office or a job shop. A low figure does not mean people are lazy. It means orders wait for the next step, a batch, a signature or a machine. Attack the wait, not the working time.'),
    example_title='A second setting: a purchase request',
    example=p('A purchase request is typed in five minutes, approved in two minutes and ordered in ten. It takes eight working days (3,840 minutes at 480 a day) from request to order.')
        + p('Value-adding time is at most 5 + 10 = 15 minutes, because approval does not change what the buyer receives. PCE is 15 / 3,840 = %.1f%%.' % (100 * 15 / 3840))
        + h('The realistic mistake') + p('A manager asks the typist to type faster. A typist who saves one minute improves PCE by about a hundredth of a percentage point.')
        + h('The correction') + p('Map where the request waits: in an inbox for the approver, then in a queue for the buyer. Limit the number of open requests with a visible signal (a kanban idea) so work moves in small batches. The wait is the target.'),
    data=tbl('Order for steel tube, one day = 480 minutes (%s)' % SIM, ['Step', 'Value-adding minutes', 'Minutes waiting afterwards'], [(a, b, c) for a, b, c in _steps]),
    nums_intro='<p>Total lead time is six working days. Round percentages to one decimal.</p>',
    nums=[num('n_lead', 'Lead time', _lead, 0.5, 'Six days times 480 minutes.', 'min'), num('n_va', 'Value-adding time', _va, 0.5, 'Add the value-adding column.', 'min'),
          num('n_pce', 'Process cycle efficiency', round(_pce, 1), 0.06, 'Value-adding time divided by lead time, times 100.', '%'), num('n_wait', 'Share of lead time spent waiting', round(_wsh, 1), 0.06, 'Waiting minutes divided by lead time, times 100.', '%')],
    checked='lead time %d min, value-adding %d min, PCE %.1f%%, waiting %.1f%%.' % (_lead, _va, _pce, _wsh),
    decide=('lean', 'Orders wait 1,200 minutes before welding. Which action goes after that wait?', [('a', 'A. Buy a faster welder to cut welding time.'), ('b', 'B. Limit how many orders can sit between cutting and welding, and signal the cutter to stop when the limit is reached.'), ('c', 'C. Add an extra inspection after welding.')], 'b',
            {'a': 'Welding is only 40 minutes. Even halving it changes the lead time by less than one percent.', 'b': 'Right: capping work in progress with a signal makes the queue visible and shortens the wait. That is the kanban idea.', 'c': 'Inspection adds a step and a wait. It does not shorten the queue before welding.'}),
    write=('In three or four sentences, explain to a supervisor why asking people to work faster will not shorten this order\u2019s lead time, using your PCE figure.',
           p('\u201cThe order is only being worked on for 95 of 2,880 minutes, about 3.3%. The other 96.7% is waiting between steps. If everyone worked 10% faster, we would save under ten minutes out of 2,880. Shortening the lead time means shortening the waits: limiting how much work sits between steps and making the queue visible.\u201d'),
           rub3(('r1', 'Uses the figures', ('No numbers', 'A number without its meaning', 'Quotes PCE or the waiting share and what it means')), ('r2', 'Argues from waiting', ('Blames effort or people', 'Mentions waiting', 'Shows that speeding up work barely changes lead time')), ('r3', 'Points at a lean remedy', ('None', 'Vague', 'Names limiting work in progress or a pull signal')))),
    check=[('Which is the best example of waste in lean terms?', [('a', 'An order waiting two days for the next step.'), ('b', 'A welder welding a customer\u2019s tube.'), ('c', 'A customer paying an invoice.')], 'a', {'a': 'Waiting adds time and cost without changing the product.', 'b': 'This is value-adding work.', 'c': 'This is the customer\u2019s act, not waste in the process.'}),
           ('What does a kanban signal do?', [('a', 'It tells the previous step to make more only when more is needed.'), ('b', 'It speeds up every machine.'), ('c', 'It records customer complaints.')], 'a', {'a': 'It pulls work, and limits work in progress.', 'b': 'A signal controls what is made, not how fast machines run.', 'c': 'This is a different tool.'}),
           ('A fixture lets a part be loaded only one way. This is a:', [('a', 'Kanban.'), ('b', 'Poka-yoke.'), ('c', 'Value stream map.')], 'b', {'a': 'Kanban is a pull signal.', 'b': 'It prevents an error by design.', 'c': 'A map is a picture of the flow.'}),
           ('Value-adding time is 12 minutes in a lead time of 480 minutes. What is PCE?', [('a', '2.5%'), ('b', '25%'), ('c', '40%')], 'a', {'a': '12 / 480 = 0.025, or 2.5%.', 'b': 'Divide 12 by 480, not 48.', 'c': 'This is far too high.'}),
           ('What is a value stream map for?', [('a', 'Showing every step and wait with times, so you see where time goes.'), ('b', 'Assigning blame for delays.'), ('c', 'Listing the team members.')], 'a', {'a': 'It makes the waits visible.', 'b': 'It describes the process, not people.', 'c': 'That is a roles list.'})],
    assign='Pick one order or request in your area. Note the clock time at each step it is touched and each time it is waiting. Add the waiting.',
    review='What share of the elapsed time was waiting, and what is it waiting for?',
    terms=[('Waste', 'Work or waiting that adds cost but no value to the customer.'), ('Lead time', 'Elapsed time from order to delivery.'), ('PCE', 'Value-adding time divided by lead time.'), ('Kanban', 'A signal that triggers production only when needed.')])

# ---------------------------------------------------------------- I.C Roles
add(key=('I', 'C'), slug='who-does-what', title='Who does what on an improvement project', level='Understand', minutes=25,
    summary='Match each Six Sigma role to what it decides and what it does.',
    hook='Who should have been told?',
    scenario='A Yellow Belt on a project to shorten order release finds that one clerk is skipping the inspection check on urgent orders. The Yellow Belt is not sure who needs to hear this, or who can decide what to do about it.',
    predict=('who should hear about it first?', [('a', 'The team leader or Green/Black Belt running the project.'), ('b', 'The CEO.'), ('c', 'Nobody until the final report.')], 'Keep your answer. The lesson shows who owns what, so that bad news travels to the person who can act, quickly and without surprise.'),
    objective='Describe the roles on a Six Sigma project (team member, Yellow, Green, Black and Master Black Belt, process owner, champion, sponsor) and say who decides, who does and who clears obstacles. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Improvement fails more often from a missing owner than from a missing tool. Roles say who decides what. A role chart fails when titles are treated as rank and not as responsibilities, or when the process owner is never asked.')
        + h('The roles, by what they do') + ul('<b>Team member:</b> does tasks, brings knowledge of the work, collects data.', '<b>Yellow Belt:</b> trained in the basics, supports projects, runs small improvements in their own area.', '<b>Green Belt:</b> leads a bounded project part-time, with their own job as well.', '<b>Black Belt:</b> leads larger or more technical projects, usually full-time, and coaches Green Belts.', '<b>Master Black Belt:</b> trains and coaches Black Belts, and helps the organization choose and deploy projects.', '<b>Process owner:</b> runs the process day to day and must live with the change. Their agreement decides whether the improvement sticks.', '<b>Champion:</b> a senior leader who removes obstacles, links the project to business goals and helps choose it.', '<b>Sponsor:</b> the person who provides resources and approves the project. In some organizations the champion and the sponsor are one person.')
        + h('A working rule') + p('Facts go to the project lead quickly. Decisions about the process go to the process owner. Resources and priorities go to the sponsor or champion. A Yellow Belt who finds a problem reports it, with evidence, to the project lead and does not fix it alone.'),
    example_title='A second setting: a missing signature',
    example=p('On an invoice project, a team member sees that approvals stall whenever one director is away. The Yellow Belt has no authority over approvals.')
        + h('The realistic mistake') + p('Telling the director\u2019s assistant to forward invoices to someone else without telling anyone. The next audit finds invoices approved by an unauthorised person.')
        + h('The correction') + p('The Yellow Belt gives the project lead the evidence: eleven invoices stalled, and the dates. The lead takes it to the process owner, who decides on a delegate. If the owner cannot act, the champion clears it. Each person acts inside their own role.'),
    data=tbl('Who is the right first contact?', ['Situation', 'First contact'], [('Fact about how the work is really done', 'Project lead'), ('Decision to change the written procedure', 'Process owner'), ('Need for another person\u2019s time for two weeks', 'Sponsor or champion'), ('Request for help with a statistics method', 'Black Belt or Master Black Belt')]),
    nums=None,
    decide=('role', 'The process owner disagrees with a change the team has tested and proven in a pilot. What is the best next step?', [('a', 'A. Implement it anyway, since the data proves it.'), ('b', 'B. Take the pilot evidence and the owner\u2019s concerns to the champion or sponsor, and ask the owner what evidence would change their mind.'), ('c', 'C. Drop the project.')], 'b',
            {'a': 'Without the owner the change will not stick, and you also bypass their authority.', 'b': 'Right: the owner has to live with it, so treat the concern as information, and use the champion to settle it if needed.', 'c': 'A disagreement is not a reason to stop. It is a reason to talk with the right people.'}),
    write=('A teammate on your project sees a packer skipping a step on urgent orders. In three or four sentences, write the message you would send, to whom, and what you would include.',
           p('\u201cTo: the project lead. I watched three urgent orders on Tuesday afternoon, between 14:00 and 15:30. On one of them the verification step was skipped before release. I have the order numbers and the times in the log. I have not spoken to the packer or changed anything. I suggest we count how often it happens before the process owner decides on a control.\u201d'),
           rub3(('r1', 'Right recipient', ('Wrong or no recipient', 'A senior person who cannot act', 'The project lead, with the owner as next')), ('r2', 'Evidence, not opinion', ('Opinion or blame', 'Some facts', 'Specific facts: what, when, how many')), ('r3', 'Stays within role', ('Changes things alone', 'Unclear', 'States that nothing was changed and proposes the next step')))),
    check=[('Who removes organizational obstacles and links the project to business goals?', [('a', 'Champion.'), ('b', 'Team member.'), ('c', 'Yellow Belt.')], 'a', {'a': 'This is the champion\u2019s role.', 'b': 'Team members do tasks.', 'c': 'Yellow Belts support the project.'}),
           ('Who must live with the new process every day?', [('a', 'Process owner.'), ('b', 'Master Black Belt.'), ('c', 'Sponsor only.')], 'a', {'a': 'Their buy-in decides whether the improvement lasts.', 'b': 'The Master Black Belt coaches and deploys.', 'c': 'The sponsor funds and approves.'}),
           ('Which is typical for a Green Belt?', [('a', 'Leads a bounded project alongside a regular job.'), ('b', 'Trains Black Belts.'), ('c', 'Approves the budget.')], 'a', {'a': 'Right.', 'b': 'That is a Master Black Belt role.', 'c': 'That is the sponsor.'}),
           ('A Yellow Belt finds a problem. The best first action is to:', [('a', 'Report it with evidence to the project lead.'), ('b', 'Fix it quietly.'), ('c', 'Post it on social media.')], 'a', {'a': 'Facts go to the lead.', 'b': 'This bypasses the owner.', 'c': 'This is neither professional nor effective.'}),
           ('Who coaches Black Belts and helps choose which projects to run?', [('a', 'Master Black Belt.'), ('b', 'Yellow Belt.'), ('c', 'Team member.')], 'a', {'a': 'Right.', 'b': 'Yellow Belts support projects.', 'c': 'Team members do tasks.'})],
    assign='Write down, for one improvement in your area, the name of the process owner, the champion and the person leading it. If a name is missing, that is your first finding.',
    review='Which role on your list has the least time for the project, and what does that change?',
    terms=[('Process owner', 'The person responsible for how the process runs day to day.'), ('Champion', 'A senior leader who removes obstacles and links the project to goals.'), ('Sponsor', 'The person who provides resources and approves the project.')])

# ---------------------------------------------------------------- I.D (1) Teams
add(key=('I', 'D'), slug='teams-and-how-they-develop', title='Teams and how they develop', level='Understand', minutes=30,
    summary='Recognise the kind of team and the stage it is in, and respond to the stage.',
    hook='Why is the team arguing in week three?',
    scenario='A cross-functional team starts a project. Week one was polite. In week three two members argue about who owns the data collection and one says the project plan is pointless.',
    predict=('what does this most likely mean?', [('a', 'The team is failing and should be replaced.'), ('b', 'It is a normal stage most teams go through.'), ('c', 'The project lead is incompetent.')], 'Keep your answer. The lesson names the stage and what usually helps.'),
    objective='Name common team types (continuous improvement, self-managed, cross-functional), describe the stages of team development, and match a helpful response to each stage. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Most improvement work is done by teams, so how a team behaves matters as much as the method. The stage model is a guide. It fails when you use it to label people, or assume every team moves through the stages in order and on schedule.')
        + h('Types of team') + ul('<b>Continuous improvement team:</b> a standing group that keeps improving one area.', '<b>Self-managed team:</b> runs its own work and decisions with little supervision.', '<b>Cross-functional team:</b> brings people from different departments to fix a problem that crosses them. Most Six Sigma project teams are of this kind.')
        + h('Stages of development') + ul('<b>Forming:</b> people are polite and unsure. Needs: clear purpose, roles and ground rules.', '<b>Storming:</b> disagreement about roles, methods and leadership. Needs: open discussion, agreed decision rules, a leader who stays calm.', '<b>Norming:</b> the team agrees how it works. Needs: reinforce habits, share workload.', '<b>Performing:</b> the team works well together. Needs: protection from interruptions and recognition.', '<b>Adjourning:</b> the project ends. Needs: a review of what was learned and thanks.')
        + p('Storming is not a sign of failure. A team that skips it often avoids the hard topics and pays later.'),
    example_title='A second setting: a new shift team',
    example=p('A self-managed shift team has a new member who wants the logbook kept differently. The rest say it has always been done one way. For two weeks they argue.')
        + h('The realistic mistake') + p('The supervisor tells them to stop arguing and says the old way stays. The new member goes quiet, and the logbook problem remains.')
        + h('The correction') + p('Recognise storming. Ask what the logbook is for, agree what an entry must show, and let the team choose the format. Write the decision down. The team moves to norming because the rule is theirs.'),
    data=tbl('Behaviours seen in the team this week', ['Behaviour', 'Stage it points to'], [('People ask what the project is for', 'Forming'), ('Two members dispute who owns data collection', 'Storming'), ('Members agree a template for the meeting notes', 'Norming'), ('The team hits its milestones without prompting', 'Performing')]),
    decide=('stage', 'In week three, two members argue about roles. What helps most?', [('a', 'A. Tell them to put it aside and follow the plan.'), ('b', 'B. Hold a short session to settle who owns what, and write the decisions down.'), ('c', 'C. Split the team in two.')], 'b',
            {'a': 'Suppressed disagreement returns later in worse form.', 'b': 'Right: storming needs clear roles and agreed rules, written down so they stick.', 'c': 'This removes the friction by removing the team.'}),
    write=('Describe a team you have been on. Name the stage it was in at a moment you remember, the sign that told you, and one thing that helped or would have helped. Three or four sentences.',
           p('\u201cOur data-collection team was storming in week three: two of us disagreed about who would visit the night shift, and one person said the check sheet was pointless. We agreed a single owner for each shift and a format for the check sheet in a thirty-minute meeting and put it on the wall. What helped was making the decision explicit, rather than letting it drift.\u201d'),
           rub3(('r1', 'Names a stage correctly', ('None or wrong', 'Stage named without evidence', 'Right stage and the sign that showed it')), ('r2', 'Specific', ('Generic', 'Some detail', 'Concrete moment and people involved (no names needed)')), ('r3', 'Practical response', ('None', 'Vague', 'A clear action suited to the stage')))),
    check=[('Which team type is usually used for a Six Sigma project that crosses departments?', [('a', 'Cross-functional.'), ('b', 'Self-managed only.'), ('c', 'None of these.')], 'a', {'a': 'The problem crosses departments, so the team does too.', 'b': 'Self-managed describes how a team is run.', 'c': 'One of them fits.'}),
           ('In which stage do members argue about roles and methods?', [('a', 'Forming.'), ('b', 'Storming.'), ('c', 'Adjourning.')], 'b', {'a': 'Forming is polite and unsure.', 'b': 'Right.', 'c': 'Adjourning is the close of the project.'}),
           ('What is the main need in the forming stage?', [('a', 'Clear purpose, roles and ground rules.'), ('b', 'Prizes.'), ('c', 'A new leader.')], 'a', {'a': 'People need to know what the team is for and how it works.', 'b': 'Not yet.', 'c': 'Not a general answer.'}),
           ('The project ends and the team reviews what it learned. Which stage?', [('a', 'Performing.'), ('b', 'Adjourning.'), ('c', 'Norming.')], 'b', {'a': 'Performing is the productive stage.', 'b': 'Right.', 'c': 'Norming is agreeing how to work.'}),
           ('A team skips the disagreements entirely. What is the risk?', [('a', 'Hard topics come out later, when they cost more.'), ('b', 'None.'), ('c', 'The team will be too fast.')], 'a', {'a': 'Unspoken issues tend to return.', 'b': 'There is usually a cost.', 'c': 'Speed is not the issue.'})],
    assign='Think of a group you work in. Which stage is it in? Write the one behaviour that tells you.',
    review='What does the team need from you right now, given its stage?',
    terms=[('Cross-functional team', 'People from different departments working on a problem that spans them.'), ('Storming', 'The stage of open disagreement about roles and methods.')])

# ---------------------------------------------------------------- I.D (2) Decision tools and communication
_votes = [('A', 7), ('B', 6), ('C', 5), ('D', 4), ('E', 3), ('F', 3), ('G', 2), ('H', 1), ('I', 1), ('J', 0), ('K', 0), ('L', 0)]
assert sum(v for _, v in _votes) == 8 * 4
_carry = sum(1 for _, v in _votes if v >= 5)
add(key=('I', 'D'), slug='deciding-together', title='Deciding together', level='Apply', minutes=35,
    summary='Run a multivoting round, know when to use brainstorming and the nominal group technique, and keep a record.',
    hook='How does a team pick from twelve ideas without a fight?',
    scenario='A team of eight has brainstormed twelve ideas for reducing late shipments. They cannot agree, and the loudest person keeps winning.',
    predict=('which way of choosing do you expect to be fairest?', [('a', 'The most senior person decides.'), ('b', 'Everyone votes in private, and the counts decide the short list.'), ('c', 'Keep discussing until everyone agrees.')], 'Keep your answer. The tools below are built to give quiet people the same weight as loud ones.'),
    objective='Use brainstorming, multivoting and the nominal group technique, and explain how agendas, minutes and status reports help a team deliver. You will tally a multivote. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('A team that decides by the loudest voice loses ideas from quieter members. These tools separate generating ideas from judging them, and give each person a say. They fail when you judge during brainstorming, when the vote becomes the decision without checking the facts, or when no one records what was decided.')
        + h('Three decision tools') + ul('<b>Brainstorming:</b> produce as many ideas as possible. No criticism, no judging, build on others\u2019 ideas. Goal: quantity.', '<b>Multivoting:</b> narrow a long list. Each person gets a limited number of votes, often about a third of the number of ideas, and spreads them across the ideas they like. Add up the votes and carry the top ideas forward.', '<b>Nominal group technique (NGT):</b> each person writes ideas silently, ideas are collected round the table with no debate, clarified, then ranked privately and the rankings are totalled. It gives quiet members equal weight.')
        + h('Keeping the team on track') + ul('<b>Agenda:</b> sent before the meeting, with the purpose, topics, times and who leads each.', '<b>Meeting minutes:</b> a short record of decisions, actions, owners and dates. Not a transcript.', '<b>Project status report:</b> a short, regular summary of progress against plan, issues, risks and what is needed. It keeps sponsors informed without surprise.')
        + p('A vote is a way to narrow a list. It is not proof that an idea is right. After the vote, check the leading ideas against data.'),
    example_title='A second setting: a safety suggestion list',
    example=p('A crew of six has produced ten suggestions for reducing hand injuries. Each person gets three votes. The tally is 5, 4, 3, 3, 1, 1, 1, 0, 0, 0, which is 18 votes (6 times 3).')
        + h('The realistic mistake') + p('The supervisor picks the idea with five votes and announces it as the crew\u2019s choice. Nobody checks whether it addresses the injuries that actually occurred.')
        + h('The correction') + p('Carry the top three forward, then compare each with the injury log: which injuries would each have prevented? The vote narrowed the list; the data decides.'),
    data=tbl('Multivote tally: eight members, four votes each (%s)' % SIM, ['Idea', 'Votes'], _votes),
    nums_intro='<p>Rule for this team: carry forward every idea with at least five votes.</p>',
    nums=[num('n_tot', 'Total votes cast', 32, 0, 'Eight members times four votes.'), num('n_top', 'Top idea\u2019s share of all votes', round(100 * 7 / 32, 1), 0.06, 'Seven divided by the total, times 100.', '%'), num('n_carry', 'Ideas carried forward', _carry, 0, 'Count the ideas with five or more votes.')],
    checked='total 32 votes; top idea 7/32 = %.1f%%; %d ideas have five or more votes.' % (100 * 7 / 32, _carry),
    decide=('vote', 'The top-voted idea has seven votes out of 32. What is the best next step?', [('a', 'A. Implement it, because the team chose it.'), ('b', 'B. Check the top ideas against the data on late shipments before choosing.'), ('c', 'C. Run the vote again until a clear winner appears.')], 'b',
            {'a': 'A vote shows preference, not evidence.', 'b': 'Right: use the vote to narrow, then test against facts.', 'c': 'Re-voting until you like the result defeats the purpose.'}),
    write=('Write a five-line set of meeting minutes for a 30-minute meeting where the team carried three ideas forward and agreed to test them against the data. Include a decision, three actions with owners and dates.',
           p('\u201cDecision: carry ideas A, B and C forward from the multivote (7, 6 and 5 votes). Actions: (1) Priya to pull late-shipment data by cause for the last 13 weeks, by Friday 10 Jan. (2) Marcus to estimate effort for each idea by Tuesday 14 Jan. (3) Chen to book 45 minutes on Wednesday 15 Jan to review.\u201d'),
           rub3(('r1', 'States the decision', ('Missing', 'Vague', 'Clear and specific')), ('r2', 'Actions have owners and dates', ('No owners or dates', 'Owners or dates', 'Every action has both')), ('r3', 'Short and usable', ('Rambling', 'Acceptable', 'Short enough to read in a minute')))),
    check=[('Which rule belongs in brainstorming?', [('a', 'No criticism of ideas while they are being generated.'), ('b', 'Each idea is argued until agreed.'), ('c', 'The leader chooses.')], 'a', {'a': 'Judging comes later, so ideas keep coming.', 'b': 'Arguing blocks ideas.', 'c': 'That removes the point of a team.'}),
           ('Multivoting is mainly used to:', [('a', 'Narrow a long list.'), ('b', 'Prove an idea is right.'), ('c', 'Generate ideas.')], 'a', {'a': 'Right.', 'b': 'A vote shows preference only.', 'c': 'That is brainstorming.'}),
           ('Which tool has people write ideas silently first and rank them privately?', [('a', 'Nominal group technique.'), ('b', 'Kanban.'), ('c', 'Gantt chart.')], 'a', {'a': 'This keeps one voice from dominating.', 'b': 'Not a decision tool.', 'c': 'A planning chart.'}),
           ('Twelve people each get four votes. How many votes are cast in total?', [('a', '16'), ('b', '48'), ('c', '12')], 'b', {'a': 'Multiply the number of people by votes each.', 'b': '12 times 4 = 48.', 'c': 'This is the number of people.'}),
           ('What belongs in meeting minutes?', [('a', 'Decisions, actions, owners and dates.'), ('b', 'Every word said.'), ('c', 'Only the leader\u2019s opinions.')], 'a', {'a': 'Short and useful.', 'b': 'A transcript is too long to use.', 'c': 'Minutes record the team\u2019s outcomes.'})],
    assign='At your next meeting, write down only the decisions and actions with an owner and date. Send them within a day.',
    review='Which action was unclear or without an owner, and what did that cost?',
    terms=[('Multivoting', 'Narrowing a list by giving each person a limited number of votes.'), ('NGT', 'A structured method: silent ideas, round-robin sharing, private ranking.'), ('Minutes', 'A short record of decisions, actions, owners and dates.')])

# ---------------------------------------------------------------- I.E (1) Quality tools
_pa = [('Scratches', 46), ('Dents', 28), ('Burrs', 14), ('Wrong length', 7), ('Other', 5)]
_tot = sum(v for _, v in _pa); assert _tot == 100
_cum = []; _c = 0
for _n, _v in _pa: _c += _v; _cum.append(_c)
add(key=('I', 'E'), slug='the-seven-basic-quality-tools', title='The basic quality tools', level='Apply', minutes=40,
    summary='Pick the right basic tool for the question, and read a Pareto chart.',
    hook='Which chart answers which question?',
    scenario='A paint line produces many defects. Everyone has an opinion about the main cause. You have a month of defect counts and a free afternoon.',
    predict=('what should you chart first?', [('a', 'Every defect type, ranked by count.'), ('b', 'A fishbone diagram of all possible causes.'), ('c', 'A scatter plot of paint temperature against time of day.')], 'Keep your answer. Ranking the problems tells you where to look. The other tools are for the next questions.'),
    objective='Select and use Pareto charts, cause-and-effect diagrams, flowcharts, run charts, check sheets, scatter diagrams and histograms for the question they answer. You will build and read a Pareto table. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('A chart is chosen by the question you are asking. The same data can be shown seven ways and only one will answer your question. Charts fail when they are drawn without a question, when the categories are too fine, or when the data behind them is shaky.')
        + h('Question, tool, what it shows') + tbl('Basic tools', ['Tool', 'Answers the question', 'How it looks'], [('Check sheet', 'What is happening, and how often?', 'A tally form filled in as events occur'), ('Pareto chart', 'Which few causes matter most?', 'Bars from largest to smallest, with a cumulative line'), ('Cause-and-effect diagram', 'What could cause this problem?', 'A fishbone with branches for categories of causes'), ('Flowchart', 'What are the steps?', 'Boxes and arrows from start to finish'), ('Run chart', 'What happens over time?', 'A line of values in time order'), ('Scatter diagram', 'Are two measures related?', 'Dots with one measure on each axis'), ('Histogram', 'How is the data spread?', 'Bars showing how often values fall in each range')])
        + h('Reading a Pareto chart') + p('Sort categories from the biggest count to the smallest. Add a running total as a percentage. The few categories that reach roughly 80% of the total are where to start. The 80/20 pattern is a tendency and not a law. Merge small categories into \u201cOther\u201d, and keep \u201cOther\u201d the last bar.'),
    example_title='A second setting: customer complaints',
    example=p('Complaints in a quarter: late delivery 60, wrong item 25, damaged 10, billing 5, a total of 100. The running totals are 60, 85, 95 and 100 percent.')
        + h('The realistic mistake') + p('The team starts a project on billing, because one billing complaint was from a major customer.')
        + h('The correction') + p('Late delivery is 60% by count and late delivery plus wrong item is 85%. Start there. If the cost per complaint differs a lot (a large customer lost), weight the chart by cost and say so.'),
    data=tbl('Paint defects in one month, 100 units inspected (%s)' % SIM, ['Defect', 'Count', 'Running total'], [(n, v, c) for (n, v), c in zip(_pa, _cum)]),
    nums_intro='<p>The table already ranks the defects. Work out the running percentage yourself.</p>',
    nums=[num('n_two', 'Share of all defects from the top two types', round(100 * _cum[1] / _tot, 1), 0.06, 'Add the top two counts, divide by the total, times 100.', '%'), num('n_cats', 'Number of types needed to reach at least 80%', 3, 0, 'Use the running totals.'), num('n_ncat', 'Count of the third type as a share of all defects', round(100 * 14 / _tot, 1), 0.06, 'Burrs divided by the total, times 100.', '%')],
    checked='top two = %d of %d = %.1f%%; three types reach %d%%; burrs = %.1f%%.' % (_cum[1], _tot, 100 * _cum[1] / _tot, _cum[2], 100 * 14 / _tot),
    decide=('tool', 'You want to know whether paint thickness and run-off defects move together. Which tool?', [('a', 'A. Pareto chart.'), ('b', 'B. Scatter diagram.'), ('c', 'C. Flowchart.')], 'b',
            {'a': 'Pareto ranks categories by count. It does not show a relationship between two measures.', 'b': 'Right: a scatter diagram plots one measure against another.', 'c': 'A flowchart shows steps, not relationships.'}),
    write=('Three or four sentences. Based on the Pareto table, where would you point the improvement effort first, and what would you check before starting?',
           p('\u201cScratches and dents make up 74% of the defects and with burrs 88%, so I would start with scratches. Before starting I would check how defects were counted, whether the counts are from one inspector, and whether scratches cost more or less to fix than dents. If the costs differ a lot, I would weight the chart by cost.\u201d'),
           rub3(('r1', 'Uses the ranking', ('Ignores the chart', 'Names the largest category', 'Uses the cumulative share to justify the focus')), ('r2', 'Checks data quality', ('None', 'Mentions it', 'Names a specific check (inspector, definition, period)')), ('r3', 'Considers cost', ('No', 'Hints', 'Asks whether the categories differ in cost or impact')))),
    check=[('A Pareto chart shows:', [('a', 'Categories ranked by size with a running total.'), ('b', 'Values over time.'), ('c', 'Process steps.')], 'a', {'a': 'Right.', 'b': 'That is a run chart.', 'c': 'That is a flowchart.'}),
           ('Which tool is a tally form filled in as events occur?', [('a', 'Check sheet.'), ('b', 'Histogram.'), ('c', 'Scatter diagram.')], 'a', {'a': 'Right.', 'b': 'A histogram plots the spread of values.', 'c': 'It plots two measures.'}),
           ('You need to see whether a measure is drifting over days. Which tool?', [('a', 'Run chart.'), ('b', 'Pareto chart.'), ('c', 'Fishbone.')], 'a', {'a': 'It shows values in time order.', 'b': 'Pareto ranks categories.', 'c': 'A fishbone lists possible causes.'}),
           ('A team brainstorms possible causes of late shipments, grouped under people, method, machine, material. Which tool?', [('a', 'Cause-and-effect (fishbone).'), ('b', 'Histogram.'), ('c', 'Run chart.')], 'a', {'a': 'Right.', 'b': 'A histogram shows spread of values.', 'c': 'It shows time order.'}),
           ('Counts are 50, 30, 15 and 5 (total 100). What share do the top two make up?', [('a', '50%'), ('b', '80%'), ('c', '95%')], 'b', {'a': 'That is the top one.', 'b': '(50 + 30) / 100 = 80%.', 'c': 'That is the top three.'})],
    assign='Take one month of defect or complaint records in your area. Count them by type and rank them. What are the top two?',
    review='What would change in your ranking if you weighted by cost?',
    terms=[('Pareto chart', 'Bars ranked largest to smallest with a running total.'), ('Check sheet', 'A form used to tally events as they happen.'), ('Histogram', 'A chart of how often values fall in each range.')])

# ---------------------------------------------------------------- I.E (2) Metrics
_units, _defects, _opp = 400, 52, 6
_dpu = _defects / _units; _dpmo = _defects / (_units * _opp) * 1e6
_ys = [0.97, 0.95, 0.98]; _rty = 1
for _y in _ys: _rty *= _y
add(key=('I', 'E'), slug='six-sigma-metrics', title='Six Sigma metrics', level='Apply', minutes=40,
    summary='Calculate DPU, DPMO and rolled throughput yield, and say what each can hide.',
    hook='Ninety-seven percent good looks fine. Does it?',
    scenario='A line has three steps. Each step passes 95% to 98% of what it receives. The plant manager says every step is above 95% and the line is fine.',
    predict=('about what share of units do you expect to come out right the first time through all three steps?', [('a', 'About 97%.'), ('b', 'About 90%.'), ('c', 'About 80%.')], 'Keep your answer. Yields multiply, so a line is worse than any one step. You will compute it.'),
    objective='Calculate and interpret defects per unit (DPU), defects per million opportunities (DPMO), rolled throughput yield (RTY), cycle time and cost of poor quality (COPQ). Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Metrics turn a feeling into a number you can track. Each measures something different, so the same process can look good on one and bad on another. They fail when opportunities are counted loosely, when yield is reported step by step, or when cost of poor quality is ignored.')
        + h('The metrics') + ul('<b>DPU = defects / units.</b> Average number of defects per unit. A unit can have more than one defect.', '<b>DPMO = defects / (units \u00d7 opportunities per unit) \u00d7 1,000,000.</b> Allows comparison between products with different complexity. An opportunity is a chance for a defect that you have defined and can count.', '<b>Rolled throughput yield (RTY):</b> the chance a unit passes every step first time. For independent steps it is the product of the step yields.', '<b>Cycle time:</b> the time to complete one unit of work at a step. Compare with the pace the customer needs.', '<b>Cost of poor quality (COPQ):</b> the cost of failure: scrap, rework, warranty, returns, and the cost of finding and preventing it. It is rarely fully captured in the accounts.')
        + h('A worked calculation') + p('400 units, 52 defects found, 6 opportunities per unit: DPU = 52 / 400 = 0.13. DPMO = 52 / (400 \u00d7 6) \u00d7 1,000,000 = %s. Three steps at 97%%, 95%% and 98%%: RTY = 0.97 \u00d7 0.95 \u00d7 0.98 = %.3f, or %.1f%%.' % (format(round(_dpmo), ','), _rty, 100 * _rty))
        + p('Opportunity counts are a judgement. Two teams that count opportunities differently get different DPMO for the same quality, so compare DPMO only when the definition is the same.'),
    example_title='A second setting: invoices',
    example=p('1,000 invoices, 90 errors found, 5 fields that could be wrong. DPU = 0.09. DPMO = 90 / (1,000 \u00d7 5) \u00d7 1,000,000 = 18,000. Steps: entry 99%, coding 96%, approval 98%. RTY = 0.99 \u00d7 0.96 \u00d7 0.98 = 0.931, or 93.1%.')
        + h('The realistic mistake') + p('The team reports \u201cevery step is 96% or better\u201d. About seven out of every hundred invoices still need rework somewhere.')
        + h('The correction') + p('Report RTY and the rework cost. The cost of poor quality often makes the case for the project: seven rework loops in a hundred, at 20 minutes each, is a measurable cost.'),
    data=tbl('Line data (%s)' % SIM, ['Item', 'Value'], [('Units inspected', _units), ('Defects found', _defects), ('Opportunities per unit', _opp), ('Step 1 yield', '97%'), ('Step 2 yield', '95%'), ('Step 3 yield', '98%')]),
    nums_intro='<p>Give DPU to two decimals, DPMO to the nearest whole number and RTY as a percentage to one decimal.</p>',
    nums=[num('n_dpu', 'DPU', round(_dpu, 2), 0.006, 'Defects divided by units.'), num('n_dpmo', 'DPMO', round(_dpmo), 2, 'Defects over units times opportunities, times a million.'), num('n_rty', 'Rolled throughput yield', round(100 * _rty, 1), 0.06, 'Multiply the three yields as decimals, then times 100.', '%')],
    checked='DPU %.2f; DPMO %s; RTY %.1f%%.' % (_dpu, format(round(_dpmo), ','), 100 * _rty),
    decide=('met', 'Each of three steps is at 95% or better. Which statement is right about the line?', [('a', 'A. The line is at 95% or better.'), ('b', 'B. The line first-pass yield can be below every step\u2019s yield.'), ('c', 'C. Yield cannot be calculated.')], 'b',
            {'a': 'Yields multiply, so the line is below its worst step.', 'b': 'Right: 0.97 \u00d7 0.95 \u00d7 0.98 is about 0.903.', 'c': 'It can, when steps are treated as independent.'}),
    write=('Three or four sentences. Explain to the plant manager why \u201cevery step is above 95%\u201d does not mean the line is above 95%, using your RTY figure.',
           p('\u201cThe three steps each pass most units, but a unit has to pass all three first time. 0.97 \u00d7 0.95 \u00d7 0.98 is about 0.90, so roughly one unit in ten is reworked or scrapped somewhere. The line figure is the one the customer and the cost of rework feel, so that is the figure to track.\u201d'),
           rub3(('r1', 'Uses the multiplication', ('No', 'Mentions it', 'Shows the product and the result')), ('r2', 'Plain language', ('Jargon only', 'Some jargon', 'Clear to a non-specialist')), ('r3', 'Links to cost', ('No', 'Hints', 'Says what the loss means in rework or scrap')))),
    check=[('DPU is:', [('a', 'Defects divided by units.'), ('b', 'Units divided by defects.'), ('c', 'Defects times units.')], 'a', {'a': 'Right.', 'b': 'Inverted.', 'c': 'Not a rate.'}),
           ('RTY for independent steps is found by:', [('a', 'Multiplying the step yields.'), ('b', 'Averaging them.'), ('c', 'Taking the lowest.')], 'a', {'a': 'Right.', 'b': 'An average overstates the line yield.', 'c': 'The lowest is a bound, not the line yield.'}),
           ('Why must DPMO use a consistent definition of an opportunity?', [('a', 'Otherwise comparisons are misleading.'), ('b', 'It does not matter.'), ('c', 'Opportunities are always one per unit.')], 'a', {'a': 'Right.', 'b': 'It changes the number.', 'c': 'They vary by product.'}),
           ('Steps yield 90% and 90%. What is RTY?', [('a', '90%'), ('b', '81%'), ('c', '100%')], 'b', {'a': 'That is one step.', 'b': '0.9 \u00d7 0.9 = 0.81.', 'c': 'Not possible.'}),
           ('Which is part of the cost of poor quality?', [('a', 'Scrap and rework.'), ('b', 'The sales team\u2019s travel.'), ('c', 'Electricity bills for the office.')], 'a', {'a': 'Right.', 'b': 'Not related to quality failure.', 'c': 'Not related.'})],
    assign='Choose a process with two or three steps. Find or estimate each step\u2019s first-time-right rate. Multiply them.',
    review='What does the line-level figure tell you that the step figures do not?',
    terms=[('DPU', 'Defects per unit.'), ('DPMO', 'Defects per million opportunities.'), ('RTY', 'Rolled throughput yield: the chance a unit passes all steps first time.'), ('COPQ', 'Cost of poor quality: the cost of failures and of finding and preventing them.')])

# ---------------------------------------------------------------- II.A (1) VOC to CTQ
add(key=('II', 'A'), slug='voice-of-the-customer-to-ctq', title='Voice of the customer to CTQ', level='Understand', minutes=35,
    summary='Turn what a customer says into a characteristic you can measure.',
    hook='\u201cYou are always late.\u201d What do you measure?',
    scenario='A customer says: \u201cYour deliveries are unreliable.\u201d The team nods. Nobody can say what number would show it getting better.',
    predict=('what turns that complaint into something measurable?', [('a', 'Ask what \u201con time\u201d means to them and measure against it.'), ('b', 'Send the customer a survey about satisfaction.'), ('c', 'Add a delivery tracker.')], 'Keep your answer. The step from a comment to a measure with a limit is the core of this lesson.'),
    objective='Define the voice of the customer (VOC) and describe how needs are translated into quantifiable critical-to-quality (CTQ) characteristics. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Customers speak in complaints and wishes. A project needs a measure. A CTQ is the bridge: a characteristic of the product or service, with a limit, that matters to the customer. It fails when it is written without asking the customer, when the limit is a guess, or when the measure cannot be collected.')
        + h('The steps') + ol('<b>Collect the voice of the customer:</b> complaints, returns, interviews, surveys, orders lost, warranty claims.', '<b>Find the need behind each comment:</b> ask what the customer is trying to do.', '<b>Translate to a measurable characteristic:</b> what could be counted or timed?', '<b>Set a limit:</b> what is good enough, agreed with the customer where possible.', '<b>Define how to measure it,</b> so everyone counts the same way.')
        + tbl('Examples', ['What the customer says', 'Need behind it', 'CTQ (characteristic and limit)'], [('Your deliveries are unreliable', 'Parts arrive when production needs them', 'Delivery within the agreed one-day window'), ('The tubes don\u2019t fit', 'Tubes assemble first time', 'Length 1,000 mm \u00b1 2 mm'), ('Invoices are a mess', 'Invoices can be paid without queries', 'Zero errors in the five key fields')])
        + p('Not everything customers say is a CTQ. Keep the ones that matter most and that you can measure.'),
    example_title='A second setting: a help desk',
    example=p('A user says: \u201cNobody ever fixes my problem.\u201d Behind it is the need for a working system. Candidate CTQs: time to first response (within 2 hours), and time to resolution (within 2 working days), and fixed on the first contact.')
        + h('The realistic mistake') + p('The team measures \u201ccalls answered\u201d because it is easy. The score improves and the complaints continue.')
        + h('The correction') + p('Ask the customer what \u201cfixed\u201d means, and measure it at their limit: resolved within 2 days and not reopened within 7.'),
    data=tbl('Deliveries in a quarter against the customer\u2019s one-day window (%s)' % SIM, ['Item', 'Value'], [('Deliveries', 120), ('Inside the one-day window', 102), ('Outside the window', 18)]),
    nums_intro='<p>CTQ: delivery inside the agreed one-day window.</p>',
    nums=[num('n_out', 'Share of deliveries outside the window', 15.0, 0.06, 'Eighteen divided by 120, times 100.', '%'), num('n_in', 'Share inside the window', 85.0, 0.06, 'One hundred minus the share outside.', '%')],
    checked='18 / 120 = 15.0% outside; 85.0% inside.',
    decide=('ctq', 'Which of these is a CTQ?', [('a', 'A. Customers want better service.'), ('b', 'B. Delivery within the agreed window, counted from the dispatch record.'), ('c', 'C. Make deliveries more reliable.')], 'b',
            {'a': 'This is a wish, with no measure and no limit.', 'b': 'Right: it has a characteristic, a limit and a way to count.', 'c': 'This is a goal without a measure.'}),
    write=('A customer says: \u201cYour technicians take forever to arrive.\u201d Write a CTQ: the need behind it, a measurable characteristic, a limit, and how it would be measured. Three or four sentences.',
           p('\u201cNeed: the equipment is back in service quickly. Characteristic: time from the service call being logged to a technician arriving on site. Limit: within four working hours, to be confirmed with the customer. Measured from the time stamps on the work order system.\u201d'),
           rub3(('r1', 'Need behind the comment', ('Repeats the complaint', 'Partly', 'States the underlying need')), ('r2', 'Measurable with a limit', ('Neither', 'One of them', 'A clear measure and limit')), ('r3', 'How it is measured', ('Not stated', 'Vague', 'Names the data source')))),
    check=[('What does CTQ stand for?', [('a', 'Critical to quality.'), ('b', 'Cost to quote.'), ('c', 'Control the queue.')], 'a', {'a': 'Right.', 'b': 'Not the term.', 'c': 'Not the term.'}),
           ('Why is \u201cimprove service\u201d not a CTQ?', [('a', 'It has no measure and no limit.'), ('b', 'It is too short.'), ('c', 'Customers never say it.')], 'a', {'a': 'A CTQ must be measurable.', 'b': 'Length is not the problem.', 'c': 'They often say similar things.'}),
           ('Where do you find the voice of the customer?', [('a', 'Complaints, returns, interviews, surveys.'), ('b', 'Only internal reports.'), ('c', 'Only the sales forecast.')], 'a', {'a': 'Right.', 'b': 'Internal reports are not the customer\u2019s voice.', 'c': 'A forecast is not the voice.'}),
           ('18 of 120 deliveries miss the window. What share is late?', [('a', '15%'), ('b', '18%'), ('c', '85%')], 'a', {'a': '18 / 120 = 15%.', 'b': 'Divide by 120, not 100.', 'c': 'This is the share on time.'}),
           ('Which step comes after finding the need behind a comment?', [('a', 'Translate it into a measurable characteristic.'), ('b', 'Launch the project.'), ('c', 'Close the complaint.')], 'a', {'a': 'Right.', 'b': 'Too early.', 'c': 'Not a step.'})],
    assign='Take one customer complaint from the past month. Write the need behind it and a CTQ with a limit.',
    review='Would the customer agree with your limit? How would you find out?',
    terms=[('VOC', 'Voice of the customer: what customers say about their needs and problems.'), ('CTQ', 'A measurable characteristic, with a limit, that matters to the customer.')])

# ---------------------------------------------------------------- II.A (2) Project selection and stakeholders
_w = dict(impact=0.5, ease=0.3, fit=0.2)
_cand = [('Late shipments', 5, 3, 4), ('Paint scrap', 4, 4, 3), ('Invoice errors', 3, 5, 2)]
_sc = [round(i * _w['impact'] + e * _w['ease'] + f * _w['fit'], 2) for _, i, e, f in _cand]
add(key=('II', 'A'), slug='choosing-projects-and-people', title='Choosing projects and understanding stakeholders', level='Understand', minutes=35,
    summary='Score candidate projects against agreed criteria, and map the people the project affects.',
    hook='Which project first, and who will care?',
    scenario='Three improvement ideas are on the table and there is time for one. Each has a champion. A second question is hiding behind the first: who will be affected, and can any of them stop it?',
    predict=('how should the team pick?', [('a', 'The idea with the loudest champion.'), ('b', 'Score each on agreed criteria and compare the totals.'), ('c', 'The cheapest idea.')], 'Keep your answer. Scoring is not exact, but it exposes the reasoning so people can argue about the criteria, not the person.'),
    objective='Describe how projects are identified and selected as suitable for DMAIC, and identify the stakeholders a project affects and how each can influence it. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('Resources are limited. A scoring matrix turns a debate about people into a debate about criteria. It fails when the weights are chosen to favour a pet project, when scores are guesses, or when the total is treated as exact.')
        + h('What makes a project suitable for DMAIC') + ul('There is a gap between current and desired performance that you can measure.', 'The cause is not yet known. If the fix is already obvious, just do it.', 'It matters to the customer or the business, with a number attached.', 'It is small enough to finish in months, and the team has access to the data.')
        + h('A scoring matrix') + p('List candidates down the side and criteria across the top, such as impact, ease and strategic fit. Give each criterion a weight and each candidate a score from 1 to 5. Multiply, add, and compare. Treat close totals as ties.')
        + h('Stakeholders') + p('A stakeholder is anyone affected by the project or able to influence it: end users, subject matter experts, process owners, managers, suppliers, customers. For each, ask how they are affected and how much they can help or block. High influence and high impact means keep closely engaged. High impact and low influence means keep informed and listen. Low impact means monitor.'),
    example_title='A second setting: a warehouse',
    example=p('Three candidates: faster picking (impact 4, ease 2, fit 3), fewer damaged pallets (3, 4, 4), better slotting (5, 2, 4). With weights 0.5, 0.3 and 0.2: faster picking 3.2, damaged pallets 3.5, slotting 3.9.')
        + h('The realistic mistake') + p('The team picks slotting, then discovers the forklift drivers who would have to move 4,000 locations were not consulted and resist the plan.')
        + h('The correction') + p('Do a stakeholder pass before the decision. The drivers are high-impact and moderately influential. Involve them in design, or the best-scoring project fails in the field.'),
    data=tbl('Candidate projects, scores 1 to 5, weights: impact 0.5, ease 0.3, strategic fit 0.2', ['Project', 'Impact', 'Ease', 'Fit'], [(n, i, e, f) for n, i, e, f in _cand]),
    nums_intro='<p>Weighted score = 0.5 \u00d7 impact + 0.3 \u00d7 ease + 0.2 \u00d7 fit.</p>',
    nums=[num('n_s1', 'Score: late shipments', _sc[0], 0.006, 'Multiply each score by its weight and add.'), num('n_s2', 'Score: paint scrap', _sc[1], 0.006, 'Same method.'), num('n_s3', 'Score: invoice errors', _sc[2], 0.006, 'Same method.')],
    checked='late shipments %.2f; paint scrap %.2f; invoice errors %.2f.' % tuple(_sc),
    decide=('stk', 'A high-influence manager is strongly affected by the project but has not been involved. What is the best approach?', [('a', 'A. Keep them informed after the project.'), ('b', 'B. Engage them early and often, and use their knowledge in the design.'), ('c', 'C. Ignore them to avoid delay.')], 'b',
            {'a': 'Late information from a person who can stop the project is a risk.', 'b': 'Right: high influence and high impact means close engagement.', 'c': 'This often delays the project later.'}),
    write=('Pick a project idea from your own work. List three stakeholders, how each is affected and how each could help or block it. Four to six sentences.',
           p('\u201cProject: shorten order release. Packers are affected most (their routine changes) and can block it by not following the new step. The dispatch supervisor is affected (more holds) and can help by owning the control. The customer service lead is affected little but can supply the complaint data, and benefits.\u201d'),
           rub3(('r1', 'Names real stakeholders', ('Generic', 'Some named', 'Specific roles')), ('r2', 'Says how each is affected', ('No', 'For some', 'For each')), ('r3', 'Says how each can help or block', ('No', 'Partly', 'Clear for each')))),
    check=[('A DMAIC project suits a problem where:', [('a', 'The gap is measurable and the cause is not yet known.'), ('b', 'The fix is obvious.'), ('c', 'There is no data.')], 'a', {'a': 'Right.', 'b': 'Just do it.', 'c': 'You need data access.'}),
           ('A weighted score is 0.5 \u00d7 4 + 0.3 \u00d7 2 + 0.2 \u00d7 3. What is it?', [('a', '3.2'), ('b', '9.0'), ('c', '2.0')], 'a', {'a': '2.0 + 0.6 + 0.6 = 3.2.', 'b': 'Weights were not applied.', 'c': 'Impact alone is 2.0.'}),
           ('Two projects score 3.4 and 3.5. How should you read this?', [('a', 'Effectively a tie. Consider other factors.'), ('b', 'The second is clearly better.'), ('c', 'The scores are wrong.')], 'a', {'a': 'Scores are rough judgements.', 'b': 'The gap is small.', 'c': 'No evidence of that.'}),
           ('Which is a stakeholder?', [('a', 'Anyone affected by or able to influence the project.'), ('b', 'Only the sponsor.'), ('c', 'Only the customer.')], 'a', {'a': 'Right.', 'b': 'Too narrow.', 'c': 'Too narrow.'}),
           ('High impact and high influence means:', [('a', 'Engage closely.'), ('b', 'Ignore.'), ('c', 'Inform once at the end.')], 'a', {'a': 'These people can make or break it.', 'b': 'Risky.', 'c': 'Too late.'})],
    assign='List the people affected by one change planned in your area. Mark each as high or low influence and high or low impact.',
    review='Who is high influence and has not yet been asked?',
    terms=[('Stakeholder', 'Anyone affected by or able to influence the project.'), ('Scoring matrix', 'A table that scores options on weighted criteria.')])

# ---------------------------------------------------------------- II.A (3) SIPOC and supply chain
add(key=('II', 'A'), slug='sipoc-and-the-supply-chain', title='SIPOC and the supply chain', level='Apply', minutes=35,
    summary='Draw a SIPOC for a process and see how suppliers affect a project plan.',
    hook='What is in scope, and where does it start?',
    scenario='A team is asked to improve \u201cthe order process\u201d. Each person describes a different start and end. Meanwhile the tube supplier has a lead time of two weeks that nobody has put in the plan.',
    predict=('what should the team do before mapping steps in detail?', [('a', 'Agree on a one-page picture of suppliers, inputs, process, outputs and customers.'), ('b', 'Start fixing the steps.'), ('c', 'Wait for management to define it.')], 'Keep your answer. A SIPOC gives everyone the same boundary, in one page.'),
    objective='Use a SIPOC (suppliers, inputs, process, outputs, customers) to define a process, and describe how the supply chain relates to project planning. Level: Apply.',
    learn=h('Why the tool matters, and when it fails') + p('Before improving a process you need to agree on what it is. A SIPOC is a high-level table that fixes the boundary and names who supplies and who receives. It fails when it is filled with detail (it should be four to seven high-level steps), when inputs and outputs are confused, or when customers are forgotten.')
        + h('The columns') + ul('<b>Suppliers:</b> who or what provides inputs, inside or outside the company.', '<b>Inputs:</b> what the process needs: materials, information, equipment.', '<b>Process:</b> four to seven high-level steps, from the first trigger to the last.', '<b>Outputs:</b> what the process produces: products, information, decisions.', '<b>Customers:</b> who receives the outputs, internal or external.')
        + p('Read it from the right: customers and outputs first, because they define value. Fill it left to right when you check for missing inputs.')
        + h('Supply chain and the project plan') + p('A supply chain is the network of suppliers, makers and carriers that move material from source to customer. It touches projects in two ways: a supplier\u2019s lead time can set the earliest date for a pilot, and a change inside the process can create a problem for a supplier or a carrier. Put external lead times in the plan and talk to the suppliers early.'),
    example_title='A second setting: paying supplier invoices',
    example=tbl('SIPOC for invoice payment', ['Suppliers', 'Inputs', 'Process', 'Outputs', 'Customers'], [('Vendors', 'Invoice', 'Receive', 'Approved invoice', 'Vendors (paid)'), ('Purchasing', 'Purchase order', 'Match to order', 'Payment', 'Finance'), ('Receiving', 'Receipt record', 'Approve', 'Remittance advice', 'Auditors'), ('', '', 'Schedule payment', '', '')], rowhead=False)
        + h('The realistic mistake') + p('The team lists \u201capprove\u201d as an input. An approval is an action in the process. The input is the invoice and the receipt record.')
        + h('The correction') + p('Check each column: suppliers and customers are people or groups, inputs and outputs are things, and the process is verbs. Then ask who is missing. Here the auditors receive output and were not in the first draft.'),
    data=tbl('Planning check: tube supplier (%s)' % SIM, ['Item', 'Value'], [('Pilot needs tube on site by project day', 20), ('Supplier lead time, working days', 14)]),
    nums_intro='<p>Counting in project days, when must the order be placed so that the tube arrives by day 20?</p>',
    nums=[num('n_ord', 'Latest day to place the order', 6, 0, 'Day 20 minus the 14-day lead time.', 'project day')],
    checked='20 \u2212 14 = day 6.',
    decide=('sip', 'On a SIPOC for order release, which item is in the wrong column?', [('a', 'A. Suppliers: purchasing, customer service.'), ('b', 'B. Inputs: customer order, inspection record.'), ('c', 'C. Outputs: verify the record.')], 'c',
            {'a': 'Suppliers are the people or groups giving inputs.', 'b': 'Inputs are things the process needs.', 'c': 'Right: \u201cverify the record\u201d is an action, so it belongs in the process column.'}),
    write=('Draft a SIPOC for a process you know. Give two entries per column and say where the process starts and ends. Five to eight lines.',
           p('\u201cProcess: release a shipment. Starts when an order is packed, ends when the carrier signs for it. Suppliers: packing, quality. Inputs: packed order, inspection record. Process: check record, label, book carrier, load. Outputs: shipment, shipping documents. Customers: the buyer, finance (invoicing).\u201d'),
           rub3(('r1', 'Boundary stated', ('No', 'Start or end only', 'Clear start and end')), ('r2', 'Columns used correctly', ('Mixed', 'Mostly right', 'All correct')), ('r3', 'Customers included', ('No', 'External only', 'Internal and external considered')))),
    check=[('What does SIPOC stand for?', [('a', 'Suppliers, inputs, process, outputs, customers.'), ('b', 'Systems, inventory, planning, operations, control.'), ('c', 'Sales, input, price, orders, cost.')], 'a', {'a': 'Right.', 'b': 'Not the term.', 'c': 'Not the term.'}),
           ('How many high-level steps should the process column have, roughly?', [('a', 'Four to seven.'), ('b', 'Fifty.'), ('c', 'One.')], 'a', {'a': 'High-level only.', 'b': 'Too detailed for a SIPOC.', 'c': 'Too little to define the boundary.'}),
           ('A supplier needs 10 working days. You need the part on day 25. The latest order day is:', [('a', 'Day 15'), ('b', 'Day 35'), ('c', 'Day 25')], 'a', {'a': '25 \u2212 10 = 15.', 'b': 'You added.', 'c': 'That ignores lead time.'}),
           ('Which is an output?', [('a', 'Remittance advice sent to the vendor.'), ('b', 'The purchase order the process receives.'), ('c', 'The buyer.')], 'a', {'a': 'It is produced by the process.', 'b': 'This is an input.', 'c': 'A person is a supplier or customer.'}),
           ('Why include the supply chain in project planning?', [('a', 'Supplier lead times can set the earliest date for a pilot.'), ('b', 'It is a formality.'), ('c', 'Suppliers do not affect projects.')], 'a', {'a': 'Right.', 'b': 'It affects dates.', 'c': 'They often do.'})],
    assign='Draw a SIPOC on one page for a process you work in. Show it to the people at each end.',
    review='Who at either end disagreed with your boundary?',
    terms=[('SIPOC', 'A one-page table: suppliers, inputs, process, outputs, customers.'), ('Supply chain', 'The network that moves material and information from source to customer.')])

# ---------------------------------------------------------------- II.B (1) Charter and communication plan
add(key=('II', 'B'), slug='the-project-charter', title='The project charter and communication plan', level='Understand', minutes=35,
    summary='Write a problem statement, scope and goal, and plan who hears what and when.',
    hook='Is this a project, or an argument?',
    scenario='The team has a keen sponsor and an unclear brief: \u201cfix late shipments\u201d. Some think it covers returns. Nobody knows what \u201cfixed\u201d would look like.',
    predict=('what should come first?', [('a', 'A one-page charter that fixes the problem, scope and goal.'), ('b', 'A kick-off party.'), ('c', 'A solution.')], 'Keep your answer. The charter is the team\u2019s contract with its sponsor.'),
    objective='Describe the purpose of a project charter and its parts (problem statement, scope, baseline, goal), and explain why a communication plan matters. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('A charter is a short agreement between the team and the sponsor. It prevents scope drift and gives the team a target. It fails when the problem statement includes a solution, when the baseline is a guess, or when the goal has no date.')
        + h('The parts') + ul('<b>Problem statement:</b> what is wrong, where, since when, how big, and the effect. No causes and no solutions.', '<b>Scope:</b> what is in and out, so the team knows where to stop.', '<b>Baseline data:</b> the measured current performance, with its period.', '<b>Goal:</b> a measurable target with a date, such as \u201cfrom 15% late to 5% late by 30 September\u201d.')
        + tbl('A weak and a better problem statement', ['Weak', 'Better'], [('We need better delivery performance, so let\u2019s add a tracker.', '15% of deliveries (18 of 120) in the second quarter missed the customer\u2019s one-day window, up from 9% a year ago, causing expediting costs and two complaints from the largest customer.')], rowhead=False)
        + h('Communication plan') + p('A short table: who needs to know, what, how often, by what means and who sends it. It prevents surprises. Sponsors want a summary and risks, process owners want what changes for them, teams want next actions.'),
    example_title='A second setting: a help desk charter',
    example=p('Problem: 22% of tickets in the last quarter were reopened within 7 days (330 of 1,500), against a target of 10%. Scope: tickets raised through the portal, excluding hardware repair. Baseline: 22%. Goal: reduce reopened tickets from 22% to 10% by 30 November.')
        + h('The realistic mistake') + p('The charter says \u201cimprove the knowledge base\u201d. That is a solution, chosen before the cause is known.')
        + h('The correction') + p('Keep the charter to the problem, the scope, the baseline and the goal. Causes are found in Analyze.'),
    data=tbl('Baseline and goal (%s)' % SIM, ['Item', 'Value'], [('Deliveries in the quarter', 120), ('Late', 18), ('Goal: late share by 30 September', '5%')]),
    nums_intro='<p>Late share today is 18 of 120. The goal is 5%.</p>',
    nums=[num('n_base', 'Baseline late share', 15.0, 0.06, 'Eighteen divided by 120, times 100.', '%'), num('n_pts', 'Reduction needed, in percentage points', 10.0, 0.06, 'Fifteen minus five.', 'points'), num('n_rel', 'Reduction needed as a share of today\u2019s late share', round(100 * 10 / 15, 1), 0.06, 'Ten divided by fifteen, times 100.', '%'), num('n_lates', 'Late deliveries in a quarter of 120 at the goal', 6, 0, 'Five percent of 120.')],
    checked='baseline 15.0%; down 10 points; a 66.7% reduction; 6 late deliveries at the goal.',
    decide=('char', 'Which problem statement is best?', [('a', 'A. We need a new tracking system for deliveries.'), ('b', 'B. Between April and June, 15% of deliveries (18 of 120) missed the customer\u2019s one-day window, up from 9%, causing expediting costs.'), ('c', 'C. Delivery is bad because the carrier is slow.')], 'b',
            {'a': 'This is a solution.', 'b': 'Right: where, when, how big, and the effect. No solution and no assumed cause.', 'c': 'This states a cause, without evidence.'}),
    write=('Write a problem statement and a goal for a problem in your own area. Use invented numbers if you do not have the real ones. Three or four sentences.',
           p('\u201cProblem: in the last quarter 12% of invoices (96 of 800) were returned with errors, up from 8%, delaying payment by an average of six days. Goal: reduce returned invoices to 4% by 30 November. Scope: invoices raised from the order system; credit notes are out of scope.\u201d'),
           rub3(('r1', 'States the problem with numbers', ('Vague', 'Some numbers', 'What, where, when, how big, and effect')), ('r2', 'No solution in it', ('Includes a solution', 'Hints at one', 'Clean')), ('r3', 'Measurable goal with a date', ('No', 'Measure without a date', 'Measure, target and date')))),
    check=[('Which is a part of a charter?', [('a', 'Problem statement, scope, baseline, goal.'), ('b', 'A list of solutions.'), ('c', 'The final report.')], 'a', {'a': 'Right.', 'b': 'Solutions come later.', 'c': 'This comes at the end.'}),
           ('Why leave solutions out of the problem statement?', [('a', 'The cause has not been found yet.'), ('b', 'Solutions are always wrong.'), ('c', 'Sponsors dislike them.')], 'a', {'a': 'Right.', 'b': 'They may be right, but need evidence.', 'c': 'Not the reason.'}),
           ('Late share goes from 20% to 5%. The reduction in percentage points is:', [('a', '15'), ('b', '75'), ('c', '4')], 'a', {'a': '20 \u2212 5 = 15 points.', 'b': 'This is the relative reduction.', 'c': 'This is the ratio.'}),
           ('What does a communication plan state?', [('a', 'Who needs what information, how often, by whom.'), ('b', 'Only the meeting schedule.'), ('c', 'The solution.')], 'a', {'a': 'Right.', 'b': 'Too narrow.', 'c': 'Not its purpose.'}),
           ('Scope tells the team:', [('a', 'What is in and out of the project.'), ('b', 'The solution.'), ('c', 'The cause.')], 'a', {'a': 'Right.', 'b': 'Not yet known.', 'c': 'Not yet known.'})],
    assign='Write a problem statement for something in your area. Have someone who does not know the area read it. Can they say what is wrong and how big it is?',
    review='What did the reader ask that you had left out?',
    terms=[('Charter', 'A short agreement between the team and sponsor: problem, scope, baseline, goal.'), ('Baseline', 'The measured current performance.')])

# ---------------------------------------------------------------- II.B (2) Planning
_acts = {'A': (3, []), 'B': (4, ['A']), 'C': (2, ['A']), 'D': (5, ['B', 'C']), 'E': (2, ['D'])}
_es = {}; _ef = {}
for _k in 'ABCDE':
    _d, _pre = _acts[_k]; _es[_k] = max([_ef[x] for x in _pre], default=0); _ef[_k] = _es[_k] + _d
_dur = max(_ef.values())
_lf = {}; _ls = {}
for _k in reversed('ABCDE'):
    _succ = [x for x in 'ABCDE' if _k in _acts[x][1]]
    _lf[_k] = min([_ls[x] for x in _succ], default=_dur); _ls[_k] = _lf[_k] - _acts[_k][0]
_slack = {k: _ls[k] - _es[k] for k in 'ABCDE'}
assert _dur == 14 and _slack['C'] == 2 and _slack['B'] == 0
add(key=('II', 'B'), slug='planning-the-work', title='Planning the work', level='Understand', minutes=40,
    summary='Break the work down, draw a Gantt chart, find the critical path, and use tollgates.',
    hook='Which task delays the whole project?',
    scenario='A project has five tasks and a deadline. One task is late by two days. Does the project finish late?',
    predict=('does a two-day delay on any task delay the project by two days?', [('a', 'Yes, always.'), ('b', 'No. It depends on whether the task is on the critical path.'), ('c', 'No, never.')], 'Keep your answer. Some tasks have slack and some have none. Which is which is the point of the lesson.'),
    objective='Define a work breakdown structure (WBS) and a Gantt chart, find the critical path and slack in a small activity network, select among the common project tools, and explain how phase reviews (tollgates) are used. Level: Understand.',
    learn=h('Why the tool matters, and when it fails') + p('A plan makes the work and its dependencies visible, so that you can see what threatens the date. Plans fail when tasks are too big to track, when dependencies are missed, or when nobody checks the plan against reality.')
        + h('The tools') + ul('<b>Work breakdown structure (WBS):</b> a tree that splits the project into smaller deliverables and tasks until each can be assigned and estimated.', '<b>Gantt chart:</b> bars on a time scale, one for each task, showing start, length and overlap. Good for monitoring progress.', '<b>Activity network diagram:</b> boxes and arrows showing which tasks must finish before others can start. It shows the critical path.', '<b>Affinity diagram:</b> groups many ideas into themes.', '<b>Matrix chart:</b> shows relationships between two lists, such as tasks and owners.', '<b>Relations chart:</b> shows cause-and-effect links between issues.', '<b>Tree diagram:</b> breaks a goal into the means to reach it.')
        + h('Critical path and slack') + p('The critical path is the longest chain of dependent tasks. It sets the earliest finish. A delay on it delays the project, day for day. Slack is how long a task can slip without delaying the end. Tasks on the critical path have zero slack.')
        + h('Tollgates') + p('A tollgate is a review at the end of a phase, such as the end of Define or Measure. The team shows what it found, the sponsor decides: go, adjust, or stop. Tollgates keep the sponsor informed and stop work from running on without a reason.'),
    example_title='A second setting: a small move',
    example=p('Moving a packing bench: plan the layout (2 days), then order floor markings (3 days) and move equipment (4 days) in parallel after the layout, then train staff (2 days). Paths: layout-markings-train = 7 days, layout-move-train = 8 days. The critical path is the move and takes 8 days. Markings have one day of slack.')
        + h('The realistic mistake') + p('The team speeds up the markings to save time. The finish date does not change.')
        + h('The correction') + p('Look for speed-ups on the critical path: the move. Protect it from delays and keep an eye on tasks that have only a little slack.'),
    data=tbl('Tasks, durations in days and what must finish first (%s)' % SIM, ['Task', 'Days', 'After'], [(k, _acts[k][0], ', '.join(_acts[k][1]) or 'start') for k in 'ABCDE']),
    nums_intro='<p>Task D needs both B and C to finish. Task E follows D.</p>',
    nums=[num('n_dur', 'Shortest possible project length', _dur, 0, 'Find the longest chain: A, B, D, E.', 'days'), num('n_pathb', 'Length of the path A, C, D, E', _ef['A'] and (3 + 2 + 5 + 2), 0, 'Add the durations.', 'days'), num('n_slack', 'Slack on task C', _slack['C'], 0, 'The critical path length minus the length of the path through C.', 'days')],
    checked='critical path A-B-D-E = %d days; path A-C-D-E = %d days; slack on C = %d days.' % (_dur, 3 + 2 + 5 + 2, _slack['C']),
    decide=('cp', 'Task C is delayed by one day. What happens to the project end date?', [('a', 'A. It moves one day.'), ('b', 'B. It does not move, because C has two days of slack.'), ('c', 'C. It moves two days.')], 'b',
            {'a': 'Only if C were on the critical path.', 'b': 'Right: C can slip two days before it affects the end.', 'c': 'This overstates the effect.'}),
    write=('Break a small project from your own work (a move, a training day, an audit) into six or seven tasks with durations and dependencies. Name the critical path. Five or six lines.',
           p('\u201cRoom re-layout: A plan (1 day); B order signs (3, after A); C move racks (2, after A); D relabel (1, after B and C); E check (1, after D). Paths: A-B-D-E = 6 days, A-C-D-E = 5 days. Critical path: A, B, D, E, 6 days. C has 1 day of slack.\u201d'),
           rub3(('r1', 'Tasks and durations', ('Missing', 'Some', 'Clear and plausible')), ('r2', 'Dependencies', ('None', 'Partly', 'Complete')), ('r3', 'Critical path identified', ('No', 'Named without working', 'Named with the path lengths')))),
    check=[('A WBS is:', [('a', 'A tree that splits a project into smaller pieces of work.'), ('b', 'A staff list.'), ('c', 'A budget.')], 'a', {'a': 'Right.', 'b': 'Not the tool.', 'c': 'Not the tool.'}),
           ('What does a Gantt chart show?', [('a', 'Tasks as bars on a time scale.'), ('b', 'Customer needs.'), ('c', 'Defect counts.')], 'a', {'a': 'Right.', 'b': 'Not its purpose.', 'c': 'Not its purpose.'}),
           ('The critical path is:', [('a', 'The longest chain of dependent tasks.'), ('b', 'The cheapest chain.'), ('c', 'The shortest chain.')], 'a', {'a': 'It sets the minimum project length.', 'b': 'Not defined by cost.', 'c': 'It is the longest.'}),
           ('A task has zero slack. What does a one-day delay do?', [('a', 'Delays the project by one day.'), ('b', 'Nothing.'), ('c', 'Cancels it.')], 'a', {'a': 'Right.', 'b': 'Only slack absorbs delay.', 'c': 'No.'}),
           ('What is a tollgate review for?', [('a', 'Deciding at the end of a phase whether to go on, adjust or stop.'), ('b', 'Charging a fee.'), ('c', 'Writing the final report.')], 'a', {'a': 'Right.', 'b': 'No.', 'c': 'No.'})],
    assign='Break down a task you will do next month into steps and estimate each. Which path is longest?',
    review='Which step on the critical path is most likely to slip, and what would you do?',
    terms=[('WBS', 'Work breakdown structure: a tree of deliverables and tasks.'), ('Critical path', 'The longest chain of dependent tasks.'), ('Slack', 'How long a task can slip without delaying the end.'), ('Tollgate', 'A phase review with a go, adjust or stop decision.')])
