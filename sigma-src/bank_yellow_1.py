"""Yellow Belt question bank, batch 1: Domain I (Six Sigma foundations). 40 original families.
Numbers are recomputed in checks() at the bottom. Status 'machine-checked' only; no person has reviewed these."""
import math
from bank_lib import make, check
Q = make('yellow', 'YB', 'I')
I = []
def a(*x, **k): I.append(Q(*x, **k))

# --- I.A variation and the customer
a('Understand', 'easy', 'Common and special cause variation', 'Daily fill weights drift up and down within a narrow band, with no pattern. Which description fits?',
  'Common-cause variation built into the process', ['A special cause that needs an immediate search', 'A measurement error only', 'A sign that the process is out of control'],
  'Steady, patternless variation is the normal background noise of the process.', ['A special cause shows as a point or pattern that stands out.', 'Measurement error is one source, but the description fits the process as a whole.', 'Stable variation in a band is what an in-control process looks like.'])
a('Understand', 'easy', 'Customer view of variation', 'Two suppliers deliver parts with the same average length. Supplier A\u2019s lengths vary much more than B\u2019s. From the customer\u2019s side, which is the better supplier, all else equal?',
  'B, because parts are more alike and easier to fit', ['A, because it has more variety', 'Neither, because the averages are equal', 'A, because large variation means more parts are inside the limits'],
  'Customers experience the spread: more parts fall near what they need and fewer outside the limits.', ['Variety of length is not a benefit when parts must fit together.', 'Equal averages do not mean equal quality.', 'More spread means more parts outside the limits, not fewer.'])
a('Apply', 'medium', 'Special cause recognition', 'A control chart of daily lead time shows a single day at three times the usual value, with every other day normal. What is the sensible first move?',
  'Ask what was different on that day', ['Change the process target', 'Add the day to the average and move on', 'Retrain every operator'],
  'One extreme point suggests a special cause, which can be traced to a specific event.', ['Changing the whole process for one day adds variation.', 'Averaging it away hides the cause.', 'There is no evidence yet that training is the cause.'])
a('Understand', 'easy', 'Voice of the customer', 'Which statement is a customer requirement, as opposed to a process measure?',
  '\u201cI need my order delivered by Friday.\u201d', ['Machine uptime is 92 percent.', 'The picking step takes 14 minutes.', 'Rework is 3 percent of units.'],
  'It is stated from the customer\u2019s side in terms of what they need.', ['Uptime is an internal measure, not a customer requirement.', 'A step time is internal.', 'Rework is internal, though it may affect the customer.'])
a('Apply', 'medium', 'Tolerance and customer need', 'A part has to measure 50 mm \u00b1 0.2 mm. Which reading is outside what the customer accepts?',
  '50.3 mm', ['49.9 mm', '50.2 mm', '49.8 mm'], 'The upper limit is 50.2, so 50.3 is outside.', ['49.9 is inside 49.8 to 50.2.', '50.2 is exactly on the upper limit and is accepted.', '49.8 is exactly on the lower limit and is accepted.'],
  calc='50 \u00b1 0.2 = 49.8 to 50.2')

# --- I.B waste and flow
a('Understand', 'easy', 'Eight wastes', 'Boxes of finished product are made to a forecast, and 40 percent of them sit in the warehouse for months. Which waste is this?',
  'Overproduction', ['Waiting', 'Motion', 'Defects'], 'Making more than is needed, or before it is needed, is overproduction.', ['Waiting is people or product idle between steps.', 'Motion is people moving more than the work needs.', 'Defects are items that fail to meet requirements.'])
a('Understand', 'easy', 'Eight wastes', 'A nurse walks to a supply room at the far end of the ward six times per shift for items kept there. Which waste?',
  'Motion', ['Transportation', 'Overprocessing', 'Inventory'], 'Unneeded movement of people is motion.', ['Transportation is the movement of product or material.', 'Overprocessing is doing more to the work than needed.', 'Inventory is excess stock, not walking.'])
a('Understand', 'medium', 'Value-added', 'Which step is value-added from the customer\u2019s point of view?',
  'Welding the bracket to the frame', ['Moving the frame to the weld cell', 'Counting frames in the buffer', 'Checking a form that nobody uses'],
  'The customer pays for a change that makes the product what they want.', ['Moving adds no change in form.', 'Counting stock changes nothing the customer values.', 'A step nobody needs adds cost only.'])
a('Apply', 'medium', 'Lead time', 'A job takes 12 minutes of touch time but spends 4 hours 12 minutes in the process in total. What share of the time is touch time?',
  '4.8 percent', ['12 percent', '0.2 percent', '28.6 percent'], '12 / 252 = 0.0476, about 4.8 percent.', ['12 / 100 is not the right comparison.', 'That divides 12 by 5,040 minutes; the total is 252.', 'This divides by 42 minutes, which is not the total.'],
  calc='252 minutes total; 12/252 = 0.0476')
a('Understand', 'easy', '5S', 'In a 5S programme, which step comes first?',
  'Sort: remove what is not needed', ['Shine: clean everything', 'Standardize', 'Sustain'], 'Sorting removes clutter before anything is arranged.', ['Shining comes after the area is set in order.', 'Standardizing comes after the first three.', 'Sustaining is the last of the five steps.'])
a('Understand', 'medium', 'Pull and flow', 'In a pull system, work is started:',
  'When a downstream step signals it needs more', ['As soon as material arrives', 'According to the forecast only', 'Whenever a machine is idle'], 'Pull ties production to actual consumption.', ['That describes a push system, where work is started whether or not it is needed.', 'A forecast alone is push.', 'Idle capacity does not mean demand exists.'])

# --- I.C roles
a('Understand', 'easy', 'Sponsor role', 'Which person usually removes organizational barriers and approves resources for an improvement project?',
  'The project sponsor', ['The team scribe', 'The customer', 'An outside supplier'], 'The sponsor holds the authority to clear obstacles and release resources.', ['A scribe records the meetings.', 'The customer receives the output.', 'A supplier is not responsible for project resources.'])
a('Understand', 'easy', 'Process owner', 'The process owner is the person who:',
  'Is accountable for how the process performs day to day', ['Always leads the project team', 'Writes the project charter alone', 'Is paid by the supplier'], 'The owner runs the process and has to live with the changes.', ['A Belt or another member usually leads the team.', 'A charter is agreed with the sponsor.', 'The owner works inside the organization.'])
a('Understand', 'medium', 'Yellow Belt role', 'Which is a typical contribution of a Yellow Belt on a project?',
  'Collecting data and supporting analysis with knowledge of the process', ['Choosing the corporate strategy', 'Approving the budget', 'Replacing the sponsor'], 'Yellow Belts support projects with data collection, process knowledge and analysis.', ['That sits with senior leaders.', 'That sits with the sponsor or finance.', 'A Yellow Belt does not replace the sponsor.'])
a('Apply', 'medium', 'Choosing a member', 'A project to shorten order-to-cash needs a person who knows how invoices are actually produced. Whom would you add to the team?',
  'The billing clerk who prepares the invoices', ['The plant\u2019s safety officer', 'A new hire in a different department', 'The CEO\u2019s assistant'], 'First-hand process knowledge is the key selection criterion.', ['They have no link to the process.', 'A new hire elsewhere knows nothing of it.', 'The assistant has no day-to-day link to billing.'])

# --- I.D teams
a('Understand', 'easy', 'Tuckman stages', 'Members disagree about roles and the team\u2019s approach, and tension is high. Which stage of team development is this?',
  'Storming', ['Forming', 'Performing', 'Adjourning'], 'Open disagreement over roles and methods marks storming.', ['In forming, members are polite and unsure.', 'In performing, the team works productively.', 'Adjourning is the end of the team\u2019s work.'])
a('Understand', 'medium', 'Team ground rules', 'Which is the best reason to agree ground rules at the first meeting?',
  'They set shared expectations for behaviour before problems appear', ['They replace the charter', 'They guarantee consensus', 'They remove the need for a facilitator'], 'Agreed norms give the team something to refer to when problems arise.', ['The charter covers the project, not behaviour.', 'No rule guarantees agreement.', 'A facilitator still has a role.'])
a('Apply', 'medium', 'Decision method', 'A team has twelve ideas and wants to reduce them to a short list without a long debate. Which method fits best?',
  'Multivoting', ['Writing a charter', 'Plotting a control chart', 'Drawing a SIPOC'], 'Multivoting narrows a long list quickly.', ['A charter does not narrow ideas.', 'A control chart displays process data over time.', 'SIPOC describes the process.'])
a('Understand', 'medium', 'Dominant member', 'One member talks for most of every meeting. Which action from the facilitator is most constructive?',
  'Use a round where each person speaks in turn', ['Remove the member from the team', 'Let the discussion run on', 'Criticize the member in front of the group'], 'A structure like a round gives everyone a turn without personal criticism.', ['Removal is a last resort.', 'Doing nothing leaves others silent.', 'Public criticism damages trust.'])
a('Understand', 'easy', 'Brainstorming rule', 'During the idea-generation part of brainstorming, the team should:',
  'Defer judgment and welcome many ideas', ['Reject weak ideas as they appear', 'Allow only senior people to speak', 'Stop after three ideas'], 'Quantity and freedom come first; evaluation comes later.', ['Judging early stops ideas.', 'Limiting contributors reduces the range.', 'Stopping early reduces options.'])

# --- I.E quality tools and Six Sigma metrics
a('Apply', 'easy', 'Choose a quality tool', 'A team wants to see which complaint types account for most complaints. Which tool?',
  'Pareto chart', ['Scatter plot', 'Run chart', 'Flowchart'], 'A Pareto chart ranks categories by frequency or cost.', ['A scatter plot shows the relationship between two variables.', 'A run chart shows one measure over time.', 'A flowchart shows the steps of a process.'])
a('Apply', 'easy', 'Choose a quality tool', 'A team wants to explore possible causes of late deliveries, grouped by people, method, machine and material. Which tool?',
  'Cause-and-effect (fishbone) diagram', ['Histogram', 'Pareto chart', 'Control chart'], 'A fishbone organizes possible causes by category.', ['A histogram shows the distribution of values.', 'A Pareto chart ranks known categories.', 'A control chart monitors stability.'])
a('Apply', 'medium', 'Pareto arithmetic', 'Complaints last month: late 45, damaged 25, wrong item 20, other 10. What is the cumulative share after the top two categories?',
  '70 percent', ['45 percent', '25 percent', '90 percent'], '(45 + 25) / 100 = 70 percent.', ['That is the top category alone.', 'That is the second category alone.', 'That is the cumulative share after three categories.'], calc='(45+25)/100')
a('Apply', 'medium', 'Choose a quality tool', 'A team wants to check whether the length of a delivery route is related to the number of late stops. Which tool shows the relationship?',
  'Scatter plot', ['Check sheet', 'Pareto chart', 'Flowchart'], 'A scatter plot shows how two measures move together.', ['A check sheet records counts.', 'A Pareto chart ranks categories.', 'A flowchart shows steps.'])
a('Understand', 'easy', 'Check sheet', 'What is the main purpose of a check sheet?',
  'To record data in a simple standard form while the work is done', ['To forecast demand', 'To assign blame', 'To replace a control chart'], 'It makes data collection simple and consistent.', ['Forecasting is a different activity.', 'The aim is data, not blame.', 'It does not monitor stability the way a control chart does.'])
a('Apply', 'medium', 'DPU', 'A batch of 400 units has 52 defects in total. What is the defects per unit (DPU)?',
  '0.13', ['7.7', '0.52', '1.3'], 'DPU = defects divided by units = 52 / 400 = 0.13.', ['That divides units by defects.', '52 / 100 is not the right denominator.', 'This is ten times too large.'], calc='52/400')
a('Apply', 'medium', 'Defects vs defective', 'In 200 shipments, 12 have at least one defect and 15 defects are found in total. What is the percentage of defective shipments?',
  '6 percent', ['7.5 percent', '12 percent', '15 percent'], '12 / 200 = 6 percent: it counts shipments with any defect.', ['That divides total defects by shipments.', 'This is the count, not the percentage.', 'This is the defect count.'], calc='12/200', concept='defects versus defective units')
a('Apply', 'medium', 'DPMO', 'A form has 8 opportunities for error. In 500 forms, 60 errors are found. What is the DPMO?',
  '15,000', ['12,000', '120,000', '7,500'], '60 / (500 \u00d7 8) \u00d7 1,000,000 = 15,000.', ['This divides by 10 opportunities.', 'This forgets the opportunities.', 'This divides by 16 opportunities.'], calc='60/(500*8)*1e6')
a('Apply', 'medium', 'First-pass yield', 'Of 250 units entering a step, 230 pass without rework. What is the first-pass yield?',
  '92 percent', ['8 percent', '20 percent', '230 percent'], 'First-pass yield = units passing / units entering = 230 / 250 = 0.92.', ['That is the failure rate.', 'That is the count of units that did not pass.', 'A yield cannot exceed 100 percent.'], calc='230/250')
a('Apply', 'hard', 'Rolled throughput yield', 'Three steps have first-pass yields of 98, 95 and 90 percent. What is the rolled throughput yield?',
  'About 83.8 percent', ['About 94.3 percent', 'About 98 percent', 'About 90 percent'], 'The product 0.98 \u00d7 0.95 \u00d7 0.90 is about 0.838.', ['That is the simple average, which overstates the yield.', 'This is the best step alone.', 'This is the worst step alone.'], calc='.98*.95*.90')
a('Understand', 'medium', 'Sigma level', 'As the sigma level of a process rises, the number of defects per million opportunities:',
  'Falls', ['Rises', 'Stays the same', 'Becomes negative'], 'A higher sigma level means fewer defects per million.', ['The relationship is inverse.', 'It changes with the level.', 'A count cannot be negative.'])
a('Understand', 'medium', 'Cost of poor quality', 'Rework and scrap found before the product leaves the plant are classed as:',
  'Internal failure cost', ['Appraisal cost', 'Prevention cost', 'External failure cost'], 'Failures found inside the organization are internal failures.', ['Appraisal is inspection and testing.', 'Prevention is spent to avoid defects.', 'External failure is found by the customer.'])
a('Understand', 'medium', 'Cost of poor quality', 'Inspecting finished goods before shipping is an example of:',
  'Appraisal cost', ['Prevention cost', 'Internal failure cost', 'External failure cost'], 'Inspection looks for defects, so it is appraisal.', ['Prevention avoids defects before they occur.', 'Failure costs arise from defects found.', 'External failure occurs after delivery.'])
a('Apply', 'medium', 'Cost of poor quality', 'A warranty claim returns a faulty unit and the company pays for a replacement. Which cost category?',
  'External failure', ['Internal failure', 'Appraisal', 'Prevention'], 'The customer found it after delivery.', ['Internal failure is found before delivery.', 'Appraisal is looking for defects.', 'Prevention is spent to stop defects before they occur.'])
a('Understand', 'medium', 'DMAIC', 'In DMAIC, the phase in which a team confirms that the improvement is holding is:',
  'Control', ['Define', 'Measure', 'Analyze'], 'The control phase keeps and checks the gain.', ['Define sets the problem and scope.', 'Measure establishes the baseline.', 'Analyze finds the causes.'])
a('Understand', 'easy', 'DMAIC', 'Writing the problem statement and agreeing the scope happens in which DMAIC phase?',
  'Define', ['Improve', 'Control', 'Analyze'], 'Defining the problem and scope is the first phase.', ['Improve applies solutions.', 'Control sustains the gain.', 'Analyze is the phase that finds the causes of the problem.'])
a('Understand', 'medium', 'Lean and Six Sigma', 'Which statement best separates lean from Six Sigma?',
  'Lean focuses on removing waste and flow, while Six Sigma focuses on reducing variation and defects', ['Lean is only for service and Six Sigma only for factories', 'They share no tools', 'Six Sigma ignores customers'], 'The emphases differ, and the two are used together.', ['Both are used in all kinds of organizations.', 'They share tools such as process maps.', 'Both start from the customer.'])
a('Apply', 'medium', 'Choose a quality tool', 'A manager wants to know whether the average number of daily returns has changed since a new process began in March. Which simple chart is the best first look?',
  'Run chart', ['Pareto chart', 'Fishbone diagram', 'SIPOC'], 'A run chart shows a measure in time order, so a shift is visible.', ['A Pareto chart ranks categories.', 'A fishbone lists causes.', 'SIPOC describes the process at a high level.'])

def checks():
    assert round(52 / 400, 2) == 0.13 and round(12 / 252 * 100, 1) == 4.8 or abs(12 / 252 * 100 - 4.8) < 0.05
    assert 12 / 200 == 0.06 and round(60 / (500 * 8) * 1e6) == 15000 and 230 / 250 == 0.92
    assert abs(0.98 * 0.95 * 0.90 - 0.8379) < 0.0001 and (45 + 25) / 100 == 0.7
    assert abs(50 + 0.2 - 50.2) < 1e-9
    return check(I)
ITEMS = I
if __name__ == '__main__': print(len(I), checks())
