"""Green Belt question bank, concept families for Domains V (Improve) and VI (Control). Original. Machine-checked only."""
from bank_lib import make
QV = make('green', 'GB', 'V', 200); QVI = make('green', 'GB', 'VI', 200)
A, B = [], []
def v(*x): A.append(QV(*x))
def c(*x): B.append(QVI(*x))
v('Understand', 'medium', 'DOE vocabulary', 'In a designed experiment, a factor is:',
  'A controlled input that is varied on purpose', ['The measured output', 'A random error term', 'A fixed specification limit'], 'Factors are the inputs whose effect is studied.', ['The output is the response.', 'Random error is the noise.', 'Limits are not varied.'])
v('Understand', 'medium', 'Randomisation', 'Why randomise the run order of an experiment?',
  'To keep drift and hidden factors from lining up with a factor', ['To make the experiment faster', 'To avoid replicating', 'To remove the need for a control'], 'Random order spreads unknown influences across runs.', ['Randomising does not speed anything.', 'Replicates are still needed for error.', 'Controls remain useful.'])
v('Understand', 'medium', 'Replication', 'Replicating the runs of an experiment mainly helps to:',
  'Estimate the pure experimental error', ['Increase the number of factors', 'Avoid randomisation', 'Fix the factor levels'], 'Repeats at the same settings show the noise.', ['Replication does not add factors.', 'Randomisation is still needed.', 'Levels are set in the design.'])
v('Understand', 'medium', 'One factor at a time', 'What is the main weakness of changing one factor at a time?',
  'It cannot detect interactions between factors', ['It uses too many factors', 'It always gives the wrong main effects', 'It requires more skill than a factorial'], 'Interactions appear only when factors change together.', ['It changes factors singly.', 'Main effects may be fine; interactions are missed.', 'It needs less skill, not more.'])
v('Understand', 'medium', 'Full factorial runs', 'How many runs are in a full factorial with 3 factors at 2 levels each, with no replicates?',
  '8', ['6', '9', '3'], '2 \u00d7 2 \u00d7 2 = 8 combinations.', ['That adds the factors and levels wrongly.', 'That treats it as 3 squared.', 'That counts factors only.'])
v('Understand', 'medium', 'Confirmation run', 'After finding best settings in an experiment, what should the team do before changing the standard?',
  'Run confirmation trials at those settings', ['Skip testing and adopt them', 'Add more factors', 'Delete the experimental data'], 'Confirmation shows the prediction holds in practice.', ['Adopting without a check risks error.', 'More factors are not the next step.', 'The data are the evidence.'])
v('Understand', 'medium', 'Pilot purpose', 'Why pilot a solution before full rollout?',
  'To learn what works and what breaks at small scale and low risk', ['To avoid collecting data', 'To delay the project on purpose', 'To remove the sponsor from the decision'], 'A pilot limits the cost of being wrong.', ['Data are needed to judge a pilot.', 'Delay is not the purpose.', 'The sponsor decides on the evidence.'])
v('Understand', 'medium', 'Poka-yoke', 'Which is the strongest form of mistake-proofing?',
  'A fixture that makes the wrong assembly physically impossible', ['A warning sign', 'An extra inspection', 'A reminder in training'], 'Prevention beats detection and warnings.', ['Signs can be ignored.', 'Inspection detects after the error.', 'Training relies on memory.'])
v('Understand', 'medium', 'SMED', 'Which action is a first step in reducing a changeover?',
  'Separate internal work from external work and move externals outside the stoppage', ['Add more people to the stoppage', 'Lengthen the changeover to make it safer', 'Skip documenting the changeover'], 'Doing external work while the machine runs shortens the stoppage.', ['More people do not remove the need to sort.', 'A longer stop adds loss.', 'Without a record you cannot improve it.'])
v('Understand', 'medium', 'Kanban', 'What happens in a kanban system when a card returns to the supplier?',
  'It authorises replenishment of the container', ['It cancels the order', 'It raises the safety stock', 'It records a defect'], 'The returned card is the signal to produce.', ['The card does not cancel.', 'Safety stock is set by the sizing calculation.', 'It is not a defect log.'])
v('Understand', 'medium', 'FMEA after action', 'After an improvement is made, what should be done with the FMEA?',
  'Re-score the risk and compare the new RPN with the old', ['Delete it', 'Keep the old scores unchanged', 'Only record the date'], 'A new RPN shows whether the action worked.', ['The record shows learning.', 'Unchanged scores hide the effect.', 'A date alone shows nothing.'])
v('Understand', 'medium', 'Brainstorm solutions', 'Which approach best generates improvement ideas without judging them too early?',
  'Brainstorming followed by structured selection against criteria', ['Voting on the first idea', 'Letting the manager choose', 'Copying another plant exactly'], 'Divergence first, then selection by criteria.', ['Voting early limits options.', 'A manager alone may anchor the choice.', 'Copying ignores local conditions.'])
v('Understand', 'medium', 'Cost-benefit', 'Which cost belongs in the cost-benefit analysis of a solution?',
  'Both the one-time cost and the running cost, against the savings', ['Only the purchase price', 'Only the training cost', 'Only the cost of the study'], 'A fair comparison uses all costs over the period.', ['Running costs can exceed purchase.', 'Training is one part only.', 'Study cost is a sunk cost.'])
v('Understand', 'medium', 'Implementation risk', 'What is a good way to reduce risk when rolling out a change?',
  'Plan the rollout in stages with a rollback option', ['Roll out everywhere at once on a Friday', 'Train only the managers', 'Avoid telling the affected staff'], 'Stages and rollback limit damage.', ['A big-bang change maximises risk.', 'The operators need training too.', 'Concealment breeds resistance.'])
v('Understand', 'medium', 'Resistance to change', 'Which action most reduces resistance to a new method?',
  'Involve the people who do the work in designing it', ['Announce it by memo only', 'Impose it without explanation', 'Delay training until after go-live'], 'Participation builds ownership.', ['A memo gives no voice.', 'Imposition invites resistance.', 'Training should come first.'])
v('Understand', 'medium', 'Value stream', 'Why map the future state before changing a process?',
  'To agree the target flow and the steps to reach it', ['To avoid measuring the current state', 'To replace the charter', 'To eliminate the need for a pilot'], 'A future-state map is the target.', ['Current state data are still needed.', 'The charter remains.', 'A pilot still tests the idea.'])
v('Understand', 'medium', 'Theory of constraints', 'In a line of steps, where does improvement raise total output the most?',
  'At the constraint, the step with the least capacity', ['At the step with the most capacity', 'At the first step only', 'At the cheapest step to change'], 'The constraint limits the whole line.', ['Extra capacity elsewhere does not raise output.', 'Position does not decide.', 'Cost ease does not decide the effect.'])
v('Apply', 'hard', 'Interpreting interaction', 'In an experiment the effect of speed is large at low pressure and almost zero at high pressure. This shows:',
  'An interaction between speed and pressure', ['No interaction', 'A measurement error', 'That pressure has no effect'], 'The effect of one factor depends on the level of the other.', ['No interaction would show equal effects.', 'Nothing here points to error.', 'Pressure may well have an effect of its own.'])
v('Apply', 'hard', 'Selecting settings', 'An experiment shows pressure strongly lowers scrap and speed has only an effect at low pressure. Which settings suit a plant that wants low scrap and high throughput?',
  'High pressure and high speed', ['Low pressure and high speed', 'Low pressure and low speed', 'High pressure and low speed with no checks'], 'At high pressure speed has little effect, so throughput is gained at little cost.', ['Low pressure makes speed matter and scrap rises.', 'That gives up throughput and quality.', 'Lower speed is not needed.'])
v('Understand', 'medium', 'Lean tool choice', 'Large piles of work wait between steps. Which tool addresses this most directly?',
  'A pull system that limits work in process', ['A larger inspection team', 'A bigger forecast', 'Longer shifts'], 'Limiting WIP shortens queues.', ['Inspection does not reduce queues.', 'A forecast does not limit work.', 'Longer shifts add output without fixing flow.'])
v('Understand', 'medium', 'Standard work', 'Why write standard work for an improved method?',
  'So everyone follows the same best-known method and the gain can be held', ['To prevent any later improvement', 'To replace training', 'To avoid measuring results'], 'Standard work is the baseline for the next improvement.', ['Improvement continues from the standard.', 'Training still teaches it.', 'Measurement checks it.'])
v('Understand', 'medium', 'Solution selection', 'Which method ranks candidate solutions against weighted criteria?',
  'A prioritisation matrix', ['A run chart', 'A histogram', 'A scatter diagram'], 'It scores options on agreed criteria.', ['A run chart shows time order.', 'A histogram shows distribution.', 'A scatter diagram shows a relation.'])
v('Understand', 'medium', 'Pilot analysis', 'A pilot line improves by 2 points and the control line by 0.5. The best estimate of the effect is:',
  '1.5 points', ['2 points', '0.5 points', '2.5 points'], 'Subtract the control change from the pilot change.', ['That ignores the control line.', 'That is the control change.', 'That adds instead of subtracting.'])
c('Understand', 'medium', 'Control chart purpose', 'The main purpose of a control chart is to:',
  'Tell common-cause from special-cause variation', ['Show whether specifications are met', 'Rank causes by cost', 'Estimate sample size'], 'Control limits describe what the process does when stable.', ['Specifications are separate.', 'A Pareto ranks causes.', 'Sample size comes from other formulas.'])
c('Understand', 'medium', 'Special cause', 'A point falls outside the control limits. This indicates:',
  'A likely special cause that should be investigated', ['A specification failure', 'That the limits are wrong', 'That the sample was too small'], 'A point beyond the limits is rare under common-cause variation.', ['Limits and specifications are different things.', 'The limits are computed from the process.', 'Sample size is a design matter.'])
c('Understand', 'medium', 'Chart choice', 'Which chart suits the weight of single items measured once an hour?',
  'Individuals and moving range', ['X-bar and R with subgroup 5', 'p chart', 'c chart'], 'One measurement per time point calls for an individuals chart.', ['X-bar needs subgroups.', 'A p chart is for proportions.', 'A c chart is for counts of defects.'])
c('Understand', 'medium', 'Chart choice', 'Which chart suits the number of surface defects found on each 100-metre coil?',
  'c chart', ['p chart', 'X-bar and R', 'Individuals only'], 'Defects per constant-size unit use a c chart.', ['A p chart counts defective items.', 'X-bar suits measurements.', 'Counts need a count chart.'])
c('Understand', 'medium', 'Chart choice', 'Which chart suits the proportion of rejected cartons when the daily sample size varies?',
  'p chart', ['c chart', 'np chart', 'Range chart'], 'A proportion with varying n uses a p chart.', ['A c chart counts defects.', 'An np chart needs a constant sample.', 'A range chart shows spread.'])
c('Understand', 'medium', 'Rational subgroups', 'Good subgroups for an X-bar chart are made of:',
  'Consecutive items made under the same conditions', ['Items from different shifts mixed together', 'Items chosen from the whole day at random', 'The same item measured repeatedly'], 'Within-subgroup variation should reflect short-term noise only.', ['Mixing shifts hides differences between them.', 'A day-wide sample blends many conditions.', 'Repeat readings measure the gauge, not the process.'])
c('Understand', 'medium', 'Eight in a row', 'Eight consecutive points on the same side of the centre line indicate:',
  'A likely shift in the process mean', ['That the process is stable', 'A measurement unit change only', 'That the limits should be widened'], 'Such runs are unlikely by chance.', ['Stability would show a mix of sides.', 'Units are not implied.', 'Limits should not be widened to hide a signal.'])
c('Understand', 'medium', 'Recalculating limits', 'When should control limits be recalculated?',
  'After a confirmed, lasting change in the process', ['Whenever a point is out of control', 'Every week', 'When the customer asks for tighter limits'], 'Limits describe the process as it is; they change when it does.', ['A signal is a reason to investigate, not to move the limits.', 'Routine recalculation chases drift.', 'Customer limits are specifications.'])
c('Understand', 'medium', 'Specification limits on charts', 'Why should specification limits not be drawn as control limits?',
  'They describe what the customer wants, not what the process does', ['They are always narrower', 'They change every shift', 'They are computed from the range'], 'Control limits come from the process data.', ['They may be wider or narrower.', 'They do not change by shift.', 'They are set by requirements.'])
c('Understand', 'medium', 'Control plan', 'A control plan for an improved process typically lists:',
  'The characteristic, method, frequency, limits, reaction and owner', ['Only the project cost', 'Only the team members', 'Only the baseline data'], 'It tells who checks what, how often, and what to do.', ['Cost is not a control element.', 'Names without actions do not control anything.', 'Baseline data are background.'])
c('Understand', 'medium', 'Audits', 'Why audit the use of a new standard work?',
  'To confirm it is followed and find where it slips', ['To punish operators', 'To replace the control chart', 'To lower the sample size'], 'Audits show whether the gain is being held.', ['Audits are for learning.', 'Charts and audits serve different roles.', 'Audits do not set sample size.'])
c('Understand', 'medium', 'PDCA', 'In the PDCA cycle, what happens in the Check step?',
  'Results are compared with the plan and the baseline', ['The plan is first written', 'The change is first carried out', 'The standard is rewritten without data'], 'Check compares outcome with expectation.', ['Writing the plan is Plan.', 'Carrying out is Do.', 'Rewriting follows from the check, in Act.'])
c('Understand', 'medium', 'TPM', 'Which activity is part of autonomous maintenance?',
  'Operators clean and inspect equipment against a standard', ['Outsourcing all repairs', 'Running machines until they fail', 'Removing all checks'], 'Operators spot early wear.', ['Autonomous maintenance involves operators.', 'Run-to-fail is the opposite of TPM.', 'Checks are central.'])
c('Understand', 'medium', 'OEE parts', 'Time lost to a changeover reduces which part of OEE?',
  'Availability', ['Performance', 'Quality', 'None of them'], 'Planned stops and setup reduce run time.', ['Performance concerns speed during run time.', 'Quality concerns good output.', 'It reduces available time.'])
c('Understand', 'medium', 'OEE parts', 'Small stops and running below the ideal rate reduce which part of OEE?',
  'Performance', ['Availability', 'Quality', 'Cycle count'], 'Speed loss is a performance loss.', ['Availability is run time against planned time.', 'Quality concerns defects.', 'Cycle count is not a part of OEE.'])
c('Understand', 'medium', 'Reaction plan', 'What belongs in a reaction plan?',
  'Actions to take and by whom when the process shows a signal', ['The sponsor\u2019s travel plan', 'The data set from the project', 'A list of all past defects'], 'People need to know what to do the moment a signal appears.', ['Travel is irrelevant.', 'Data are not actions.', 'History does not tell what to do now.'])
c('Understand', 'medium', 'Handover', 'What is the sign of a good project handover?',
  'The process owner accepts the standard, chart and control plan', ['The project team keeps running the process forever', 'The data are archived and nobody owns the chart', 'The sponsor stops asking about results'], 'Ownership is what holds a gain.', ['The team should step back.', 'Without an owner the chart dies.', 'Silence is not acceptance.'])
c('Understand', 'medium', 'Mistake-proofing in control', 'Which control is strongest for a process step that causes errors?',
  'A design that prevents the error', ['A sign reminding people', 'A checklist alone', 'A weekly report'], 'Prevention does not rely on attention.', ['Signs rely on memory.', 'Checklists rely on discipline.', 'Reports are after the fact.'])
c('Apply', 'hard', 'Reading a chart', 'An X-bar chart shows no points out of control, but the capability index is 0.8. What does this mean?',
  'The process is stable but not capable of meeting the specification', ['The process is out of control', 'The specification is too wide', 'The chart is wrong'], 'Stability and capability are different properties.', ['No signal means stable.', 'A low index suggests a narrow specification or a wide spread.', 'The chart can be correct.'])
c('Apply', 'hard', 'Sustaining', 'Yield has been creeping down for ten weeks after an improvement, with no point beyond a limit. What should the team do?',
  'Investigate the run below the centre line as a likely shift or drift', ['Do nothing, because no point is out', 'Widen the limits', 'Close the project as successful'], 'A long run on one side is a signal in itself.', ['Absence of a point beyond a limit does not mean stability.', 'Widening would hide the signal.', 'The gain is leaking, so closure is premature.'])
v('Understand', 'medium', 'Mistake-proofing types', 'A sensor stops the machine when a part is loaded the wrong way round. This type of poka-yoke is called:',
  'A control (prevention) device', ['A warning sign', 'A checklist', 'A training aid'], 'It stops the error from continuing without relying on the person.', ['A sign only advises.', 'A checklist depends on discipline.', 'Training depends on memory.'])
c('Understand', 'medium', 'Individuals chart', 'On an individuals chart, the limits are based on:',
  'The average moving range between consecutive points', ['The specification limits', 'The range of the whole data set', 'The customer\u2019s tolerance'], 'The moving range estimates short-term variation.', ['Specifications are not process limits.', 'The whole-set range includes drift.', 'Tolerance is a requirement.'])
ITEMS_V = A; ITEMS_VI = B
