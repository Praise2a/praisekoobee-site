"""Yellow Belt question bank, batch 5: Domain V (Improve and Control). Numeric answers are recomputed in checks(). Status 'machine-checked' only."""
from bank_lib import make, check
Q = make('yellow', 'YB', 'V')
I = []
def a(*x, **k): I.append(Q(*x, **k))

# --- V.A improvement techniques
a('Understand', 'easy', 'PDCA', 'The four steps of the PDCA cycle, in order, are:',
  'Plan, do, check, act', ['Define, measure, analyze, improve', 'Sort, set in order, shine, standardize', 'Sense, decide, control, adjust'], 'PDCA is plan, do, check, act, repeated for continuous improvement.', ['That is the DMAIC sequence, not PDCA.', 'Those are the first four of the 5S steps.', 'That is not a recognized improvement cycle.'])
a('Understand', 'easy', 'Kaizen', 'Kaizen is best described as:',
  'Continuous improvement through many small changes by everyone', ['A single large project by consultants', 'A tool for computing a sigma level', 'A type of control chart'], 'Kaizen means small, steady, people-driven improvement.', ['It is not limited to large projects.', 'It does not compute a sigma level.', 'It is a mindset, not a chart.'])
a('Understand', 'medium', 'Kaizen event', 'A kaizen event usually:',
  'Brings a team together for a few days to improve one process', ['Lasts a year', 'Is run by one person alone', 'Replaces all training'], 'Events are short, focused and team-based.', ['They are short.', 'They are a team activity.', 'They do not replace training.'])
a('Understand', 'easy', '5S', 'Which 5S step means a place for everything and everything in its place?',
  'Set in order', ['Sort', 'Shine', 'Sustain'], 'Set in order arranges items so they are easy to find and return.', ['Sort removes what is not needed.', 'Shine cleans and inspects.', 'Sustain keeps the habit going.'])
a('Understand', 'medium', 'SMED', 'SMED (single-minute exchange of dies) aims to:',
  'Shorten changeover time', ['Increase batch size', 'Lengthen setup', 'Remove inspection'], 'Quicker changeovers allow smaller batches and more flexibility.', ['Smaller batches are the benefit.', 'It shortens setup.', 'It does not remove inspection.'])
a('Apply', 'medium', 'SMED', 'A changeover takes 60 minutes. Moving 20 minutes of preparation to be done while the machine is still running reduces the machine downtime to:',
  '40 minutes', ['20 minutes', '80 minutes', '60 minutes'], 'External work is moved outside the stoppage: 60 \u2212 20 = 40.', ['That is the amount moved, not what remains.', 'That adds instead of subtracting.', 'That ignores the change.'], calc='60-20')
a('Understand', 'medium', 'Standard work', 'The main reason for standard work is to:',
  'Make the best-known method repeatable and a base for improvement', ['Stop all change', 'Replace operators', 'Hide problems'], 'A stable method shows where problems are and gives a base for change.', ['Standards are improved, not frozen.', 'People still do the work.', 'It exposes problems.'])
a('Understand', 'medium', 'Kanban', 'A kanban card in a pull system signals:',
  'That the next step needs more of a part', ['That the forecast has changed', 'That a defect has been found', 'That a shift has ended'], 'It authorizes replenishment based on actual use.', ['Forecasts are not the trigger.', 'Defect signals are separate.', 'Shifts do not trigger replenishment.'])
a('Apply', 'medium', 'Takt time', 'A plant works 450 minutes a shift and customers need 90 units a shift. What is the takt time?',
  '5 minutes per unit', ['0.2 minutes per unit', '45 minutes per unit', '540 minutes per unit'], 'Takt = available time / demand = 450 / 90 = 5.', ['That divides demand by time.', 'That divides by 10, not 90.', 'That multiplies instead of dividing.'], calc='450/90')
a('Understand', 'medium', 'Pilot', 'Why run a pilot before rolling out a change everywhere?',
  'To test the change on a small scale and learn what to adjust', ['To avoid collecting data', 'To make the change permanent at once', 'To skip training'], 'A pilot reveals problems at low cost.', ['Data is needed to judge the pilot.', 'A pilot is a trial.', 'Training is still needed.'])
a('Apply', 'medium', 'Pilot evaluation', 'A pilot on one shift cut defects from 8 percent to 4 percent, but that shift had an unusually experienced crew. What is the best next step?',
  'Repeat or extend the pilot on another crew before deciding', ['Roll out to every shift now', 'Claim the change caused the whole drop', 'Cancel the change'], 'The crew is a competing explanation, so test again.', ['The result may not carry over.', 'Cause is not established.', 'There is some evidence of benefit.'])
a('Apply', 'medium', 'Percent reduction', 'Defects fall from 8 percent to 4 percent. What is the percent reduction in the defect rate?',
  '50 percent', ['4 percent', '2 percent', '100 percent'], '(8 \u2212 4) / 8 = 0.50.', ['That is the final rate, not the reduction.', 'That is the ratio, not the reduction.', 'Defects have not been eliminated.'], calc='(8-4)/8')
a('Understand', 'medium', 'Brainstorming improvement', 'Which technique helps a team generate improvement ideas by building on one another\u2019s ideas?',
  'Brainstorming', ['A control chart', 'A scatter plot', 'A check sheet'], 'Brainstorming builds quantity and variety.', ['A control chart monitors a process.', 'A scatter plot shows a relationship.', 'A check sheet collects counts.'])
a('Understand', 'medium', 'Poka-yoke', 'Which of these is a poka-yoke device?',
  'A guide that stops a part from being loaded the wrong way', ['A sign saying \u201cLoad carefully\u201d', 'A procedure of five pages', 'A supervisor who checks all parts'], 'The device prevents the error physically.', ['A sign depends on attention.', 'A procedure depends on memory.', 'A supervisor catches errors afterwards.'])
a('Understand', 'medium', 'Visual management', 'A board that shows daily output against target is an example of:',
  'Visual management', ['A control plan', 'A pilot', 'A gauge study'], 'It makes the status visible at a glance.', ['A control plan is a document of controls.', 'A pilot is a trial.', 'A gauge study measures the gauge.'])
a('Apply', 'medium', 'Waste elimination', 'Which action removes waiting waste?',
  'Balancing the work so a step is not idle while it waits for the previous one', ['Increasing the batch size', 'Adding more inventory', 'Adding more approvals'], 'Balancing flow reduces idle time.', ['Bigger batches add waiting.', 'More inventory adds waiting.', 'More approvals add waiting.'])

# --- V.B control
a('Understand', 'easy', 'Control chart', 'A control chart plots a measure over time with:',
  'A centre line and upper and lower control limits', ['Specification limits only', 'A pie of categories', 'Only the target'], 'The limits show the expected natural variation.', ['Specification limits are the customer\u2019s limits.', 'A pie chart is a different display.', 'The target alone cannot show variation.'])
a('Understand', 'medium', 'Control limits', 'Control limits are different from specification limits because control limits:',
  'Come from the process data, while specification limits come from the customer', ['Are set by the customer', 'Are always the same as specification limits', 'Have no use'], 'Control limits describe what the process does; specifications describe what is required.', ['The customer sets specifications.', 'They are usually different.', 'They are used to detect special causes.'])
a('Apply', 'medium', 'Chart signals', 'On a control chart, one point lies above the upper control limit. What does this suggest?',
  'A special cause may be present and should be investigated', ['The process is perfectly in control', 'The specification has changed', 'The measurement system is perfect'], 'A point beyond the limit is a signal.', ['A point beyond the limit is not in control.', 'The specification is a separate matter.', 'The gauge is not mentioned.'])
a('Apply', 'medium', 'Chart signals', 'Eight points in a row fall on the same side of the centre line. What does this suggest?',
  'A shift in the process average', ['Normal random variation', 'A mistake in the chart', 'That the process is capable'], 'A long run on one side is unlikely by chance.', ['This is not typical random scatter.', 'There is no sign of a chart mistake.', 'Capability is a separate question.'])
a('Understand', 'medium', 'Control plan', 'A control plan should include:',
  'What to monitor, how often, the limits and who reacts when a signal appears', ['A list of brainstormed causes', 'The charter signatures only', 'The sponsor\u2019s travel plan'], 'It keeps the gain by setting out monitoring and reaction.', ['Causes belong to Analyze.', 'Signatures are not the plan.', 'Travel is unrelated.'])
a('Understand', 'medium', 'Reaction plan', 'A reaction plan states:',
  'What to do when a measure goes out of its limits', ['Who to dismiss', 'The price of the product', 'The date the project started'], 'It tells people how to respond to a signal.', ['It is not for dismissal.', 'Price is unrelated.', 'The start date is not a reaction.'])
a('Understand', 'easy', 'Process owner', 'Who takes over the improved process after the project closes?',
  'The process owner', ['The project sponsor only', 'The consultant', 'The customer'], 'The owner keeps the controls and monitors results.', ['The sponsor oversees but the owner runs it.', 'Consultants leave.', 'The customer does not run the process.'])
a('Understand', 'medium', 'Sustaining the gain', 'Which is the most important reason improvements often slip back?',
  'There is no monitoring or owner to keep the new method in place', ['Improvements always fail', 'The data was perfect', 'The customer asked for it'], 'Without controls and ownership, people drift back.', ['Not all improvements fail.', 'Data quality is not the explanation.', 'Customer request does not cause slippage.'])
a('Apply', 'medium', 'Audit', 'A weekly audit finds that operators have started using the old, longer method again. Which response is best?',
  'Find out why, for example whether the new method is harder, and fix the cause', ['Reprimand everyone', 'Cancel the audit', 'Change the chart colour'], 'Understanding why behaviour reverted guides a lasting fix.', ['A reprimand does not address the cause.', 'The audit gave the signal.', 'Cosmetic changes do not help.'])
a('Understand', 'medium', 'Training and documentation', 'After a process change, the work instructions should be:',
  'Updated, with the people trained on the new method', ['Left unchanged', 'Hidden from operators', 'Written only by the supervisor'], 'People need clear, current instructions.', ['Old instructions cause confusion.', 'Operators need them.', 'Those who do the work should be involved.'])
a('Apply', 'medium', 'Capability reading', 'A process is in control but only 85 percent of parts meet the specification. What does this mean?',
  'It is stable but not capable of meeting the requirement without improvement', ['It is unstable', 'It is capable', 'The specification is too wide'], 'Control means predictable; capability compares the process with the requirement.', ['Stability and capability differ.', 'A shortfall means it is not capable.', 'Nothing says the specification is wide.'])
a('Understand', 'medium', 'Project handover', 'A sound handover to the process owner includes:',
  'The control plan, the data and the results, with agreed responsibilities', ['Only a thank-you note', 'A list of team members', 'The project invoice'], 'The owner needs what is required to keep the gain.', ['Thanks alone does not transfer control.', 'Names alone do not help.', 'Invoices are unrelated.'])
a('Apply', 'hard', 'Control limits arithmetic', 'A chart has a centre line of 20 and control limits at 20 \u00b1 6. A new point is plotted at 27. What is the conclusion?',
  'It is above the upper limit of 26, so it is a signal', ['It is inside the limits', 'It is below the lower limit', 'The limits are wrong'], 'The upper limit is 26, and 27 is above it.', ['27 is outside 14 to 26.', '27 is above, not below.', 'The limits are correct as given.'], calc='20+6=26; 27>26')

def checks():
    assert 60 - 20 == 40 and 450 / 90 == 5 and (8 - 4) / 8 == 0.5 and 20 + 6 == 26 and 27 > 26
    return check(I)
ITEMS = I
if __name__ == '__main__': print(len(I), checks())
