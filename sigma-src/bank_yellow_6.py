"""Yellow Belt question bank, batch 6: Domain I (Six Sigma foundations), second set. Numeric answers are recomputed in checks()."""
import math
from bank_lib import make, check
Q = make('yellow', 'YB', 'I', 100)
I = []
def a(*x, **k): I.append(Q(*x, **k))

a('Understand', 'easy', 'Six Sigma purpose', 'Which statement best describes the goal of Six Sigma?',
  'Reduce variation and defects so processes meet customer requirements consistently', ['Reduce staff numbers', 'Increase inspection at the end of the line', 'Raise prices'], 'The focus is on process performance and consistency.', ['Headcount is not the aim.', 'Inspection does not remove the cause.', 'Prices are unrelated.'])
a('Understand', 'easy', 'DMAIC', 'What does the \u201cM\u201d in DMAIC stand for?',
  'Measure', ['Manage', 'Motivate', 'Monitor'], 'The second phase establishes the baseline by measuring.', ['Manage is not a phase.', 'Motivate is not a phase.', 'Monitor is part of Control, not a phase name.'])
a('Understand', 'medium', 'DMAIC', 'Which activity belongs in the Improve phase?',
  'Testing and implementing solutions that address the root causes', ['Writing the charter', 'Collecting baseline data', 'Setting up a control chart for the gain'], 'Improve applies solutions to the causes found.', ['That is Define.', 'That is Measure.', 'That is Control.'])
a('Understand', 'medium', 'DMAIC', 'A team has the baseline data but has not yet found the causes of the problem. Which phase is next?',
  'Analyze', ['Control', 'Define', 'Improve'], 'Finding the causes is the purpose of Analyze.', ['Control comes last.', 'Define comes first.', 'Improve follows Analyze.'])
a('Understand', 'easy', 'Belt roles', 'In the Six Sigma belt structure, which role usually leads larger projects and coaches Green Belts?',
  'Black Belt', ['Yellow Belt', 'White Belt', 'Customer'], 'Black Belts lead complex projects and mentor others.', ['Yellow Belts support projects.', 'A White Belt has basic awareness.', 'Customers are not part of the belt structure.'])
a('Understand', 'medium', 'Champion', 'The champion on an improvement project is usually:',
  'A senior leader who supports the project and removes barriers', ['A temporary employee', 'The data collector', 'A supplier'], 'Champions give the project executive backing.', ['The role is senior.', 'Data collection is a team task.', 'Suppliers are outside the organization.'])
a('Understand', 'medium', 'Lean principles', 'Which is a lean principle?',
  'Define value from the customer\u2019s point of view', ['Maximize inventory', 'Inspect quality in at the end', 'Make as much as the equipment can produce'], 'Lean starts by asking what the customer values.', ['Lean reduces inventory.', 'Lean builds quality in.', 'Lean makes what is needed.'])
a('Understand', 'medium', 'Value stream', 'A value stream is:',
  'All the steps, value-added and not, that bring a product or service to the customer', ['Only the value-added steps', 'The company\u2019s financial statements', 'A list of suppliers'], 'It spans the whole flow from request to delivery.', ['It includes non-value-added steps.', 'It is not a financial document.', 'Suppliers are only part of it.'])
a('Understand', 'medium', 'Eight wastes', 'Which of these is NOT one of the eight wastes?',
  'Cleaning', ['Overproduction', 'Waiting', 'Unused talent'], 'Cleaning is part of 5S, not a named waste.', ['Overproduction is a waste.', 'Waiting is a waste.', 'Underused skills are the eighth waste.'])
a('Apply', 'easy', 'Eight wastes', 'A report is checked by three people when one check is enough. Which waste is this?',
  'Overprocessing', ['Overproduction', 'Transportation', 'Waiting'], 'More work than the customer needs is overprocessing.', ['Overproduction is making too much.', 'Transportation moves items.', 'Waiting is idle time.'])
a('Apply', 'easy', 'Eight wastes', 'Parts that need to be remade because they do not meet the specification are which waste?',
  'Defects', ['Inventory', 'Motion', 'Transportation'], 'Work that must be redone or scrapped is waste from defects.', ['Inventory is excess stock.', 'Motion is excess movement.', 'Transportation is moving items.'])
a('Apply', 'medium', 'Eight wastes', 'Two weeks of raw material is stored beside a line that uses one day\u2019s worth. Which waste is this?',
  'Inventory', ['Waiting', 'Defects', 'Motion'], 'Material held beyond need is inventory waste.', ['Waiting concerns idle people or product.', 'Defects are failures.', 'Motion concerns movement of people.'])
a('Apply', 'medium', 'Eight wastes', 'A skilled technician spends most of the day on filing and data entry instead of technical work. Which waste is this?',
  'Unused talent', ['Overproduction', 'Inventory', 'Transportation'], 'Not using people\u2019s skills is the eighth waste.', ['Overproduction is making too much.', 'Inventory is stock.', 'Transportation is moving items.'])
a('Understand', 'medium', 'Continuous flow', 'Moving toward single-piece or small-batch flow usually:',
  'Shortens lead time and exposes problems sooner', ['Raises work in progress', 'Lengthens lead time', 'Hides defects'], 'Small batches reveal problems quickly and flow faster.', ['Smaller batches lower work in progress.', 'It shortens lead time.', 'It makes defects visible.'])
a('Apply', 'medium', 'Lead time arithmetic', 'A process has 12 minutes of value-added time and 108 minutes of waiting. What is the total lead time?',
  '120 minutes', ['12 minutes', '96 minutes', '108 minutes'], '12 + 108 = 120 minutes.', ['That is only the value-added time.', 'That subtracts instead of adding.', 'That is only the waiting.'], calc='12+108')
a('Apply', 'medium', 'Process efficiency', 'A process has 12 minutes of value-added time in a 120-minute lead time. What share of the lead time is value-added?',
  '10 percent', ['90 percent', '12 percent', '1.2 percent'], '12 / 120 = 0.10.', ['That is the non-value-added share.', 'That is the minutes, not the percentage.', 'That divides by 1,000.'], calc='12/120')
a('Apply', 'medium', 'Cost of poor quality', 'A plant has 30,000 dollars of scrap, 20,000 dollars of rework, 10,000 dollars of warranty claims and 15,000 dollars of inspection. What is the total cost of poor quality counting failure and appraisal costs?',
  '75,000 dollars', ['60,000 dollars', '30,000 dollars', '50,000 dollars'], 'Adding the four items gives 75,000.', ['That leaves out inspection.', 'That is scrap only.', 'That is scrap plus rework only.'], calc='30+20+10+15')
a('Understand', 'medium', 'Cost of poor quality', 'Training operators in a new method so defects do not occur is a:',
  'Prevention cost', ['Internal failure cost', 'External failure cost', 'Appraisal cost'], 'Spending to stop defects before they occur is prevention.', ['Internal failure is defects found inside.', 'External failure is defects found by customers.', 'Appraisal is inspection.'])
a('Apply', 'medium', 'Sigma level', 'A process makes 3 defects in a million opportunities. Which statement is most accurate?',
  'It performs at a very high sigma level, near six', ['It performs at a low sigma level', 'It cannot be compared with other processes', 'The sigma level is zero'], 'Very few defects per million means a very high sigma level.', ['Few defects means a high level.', 'DPMO allows comparison.', 'A level of zero would mean most output defective.'])
a('Apply', 'medium', 'DPMO', 'A process has a DPMO of 6,210. About how many defects are expected in 1,000,000 opportunities?',
  '6,210', ['621', '62,100', '1,000,000'], 'DPMO is by definition defects per million opportunities.', ['That is one tenth.', 'That is ten times too many.', 'That is the number of opportunities.'])
a('Apply', 'hard', 'DPMO', 'A form has 10 opportunities for error. 2,000 forms are checked and 80 errors found. What is the DPMO?',
  '4,000', ['40,000', '400', '8,000'], '80 / (2,000 \u00d7 10) \u00d7 1,000,000 = 4,000.', ['That ignores that each form has 10 opportunities.', 'That uses 100 opportunities.', 'That uses 5 opportunities.'], calc='80/(2000*10)*1e6')
a('Apply', 'medium', 'Yield', 'A step makes 500 units and 25 are scrapped. What is the yield?',
  '95 percent', ['5 percent', '25 percent', '97.5 percent'], '(500 \u2212 25) / 500 = 0.95.', ['That is the scrap rate.', 'That is the count of scrap.', 'That is not the arithmetic.'], calc='475/500')
a('Apply', 'hard', 'Rolled throughput yield', 'Two steps have yields of 90 percent and 80 percent. What is the rolled throughput yield?',
  '72 percent', ['85 percent', '170 percent', '10 percent'], '0.90 \u00d7 0.80 = 0.72.', ['That is the simple average.', 'A yield cannot exceed 100 percent.', 'That subtracts instead of multiplying.'], calc='.9*.8')
a('Apply', 'medium', 'Unit counting', 'A shipment of 100 units has 6 units with one defect each and 2 units with two defects each. How many defects are there in total?',
  '10', ['8', '12', '2'], '6 \u00d7 1 + 2 \u00d7 2 = 10 defects, found on 8 defective units.', ['That counts the defective units, not the defects.', 'That miscounts the two-defect units.', 'That counts only the units with two defects.'], calc='6+4')
a('Apply', 'medium', 'Defective vs defect', 'In the same shipment of 100 units, 6 units have one defect and 2 units have two defects. What is the percentage of defective units?',
  '8 percent', ['10 percent', '6 percent', '2 percent'], '8 units are defective out of 100.', ['That is the defect count over units.', 'That counts only single-defect units.', 'That counts only double-defect units.'], calc='8/100')
a('Understand', 'medium', 'Project benefits', 'Which is a financial benefit a Yellow Belt project might measure?',
  'Reduced scrap and rework cost', ['The number of meetings held', 'The size of the team', 'The number of slides in the report'], 'Savings from less scrap and rework are a direct benefit.', ['Meetings are an activity.', 'Team size is an input.', 'Slide count is not a benefit.'])
a('Understand', 'medium', 'Voice of the process', 'The voice of the process is best described as:',
  'What the process actually delivers, as shown by its data', ['What the customer wants', 'What management hopes for', 'What the competitor does'], 'It comes from process data, such as a control chart.', ['That is the voice of the customer.', 'Hopes are not data.', 'Competitor behaviour is a separate input.'])
a('Understand', 'medium', 'Voice of the customer', 'Comparing the voice of the process to the voice of the customer shows:',
  'How well the process meets what the customer needs', ['How much the product costs', 'Who is to blame for defects', 'The size of the team'], 'The gap tells the team where to improve.', ['Cost is separate.', 'The comparison is about performance, not blame.', 'Team size is unrelated.'])
a('Understand', 'easy', 'Critical to quality', 'A characteristic that matters directly to the customer\u2019s satisfaction is called:',
  'Critical to quality (CTQ)', ['Critical to blame', 'Non-critical', 'Internal only'], 'CTQs are the requirements the customer values.', ['That is not a Six Sigma term.', 'The opposite of what is described.', 'It concerns the customer.'])
a('Understand', 'medium', 'Gemba', 'A gemba walk means:',
  'Going to where the work is done to see it first-hand', ['Reviewing reports in the office', 'Interviewing customers by phone', 'Reading a procedure'], 'Gemba is the place where value is created.', ['That is the opposite.', 'That is a different activity.', 'That does not show the work.'])
a('Understand', 'medium', 'Standard work', 'Which statement about standard work is true?',
  'It documents the current best method so the process is repeatable', ['It stops all improvement', 'It is only for managers', 'It replaces training'], 'A standard is a base to improve from.', ['Standards are improved.', 'It is for those who do the work.', 'It supports training.'])
a('Understand', 'medium', 'Team behaviour', 'A team member keeps arriving late and quietly stops contributing. Which response is best first?',
  'Talk with the member privately to understand the reason', ['Remove the member without a word', 'Mention it in front of the whole team', 'Ignore it'], 'A private conversation respects the person and finds the cause.', ['Removal without discussion damages trust.', 'Public criticism harms the team.', 'Ignoring leaves the problem.'])
a('Understand', 'medium', 'Consensus', 'Which statement best describes a consensus decision?',
  'Everyone can live with and support the decision, even if it was not their first choice', ['Everyone\u2019s first choice is chosen', 'The leader decides alone', 'The majority wins and the minority leaves'], 'Consensus is broad acceptance, not unanimity of preference.', ['That is rarely possible.', 'That is not consensus.', 'That is a vote.'])
a('Understand', 'medium', 'Nominal group technique', 'In the nominal group technique, ideas are first:',
  'Written silently by each person before sharing', ['Debated openly', 'Chosen by the leader', 'Voted on before they are written'], 'Silent writing gives everyone an equal start.', ['Discussion follows.', 'The group chooses.', 'Voting comes after the ideas are listed.'])
a('Understand', 'medium', 'Meeting management', 'Which practice makes a meeting more effective?',
  'Sending an agenda in advance and recording actions with owners and dates', ['Leaving the purpose open', 'Holding it with everyone invited', 'Avoiding any follow-up'], 'Clear preparation and follow-up produce results.', ['A clear purpose helps.', 'Only needed people should attend.', 'Follow-up is how decisions become action.'])

def checks():
    assert 12 + 108 == 120 and 12 / 120 == 0.10 and 30 + 20 + 10 + 15 == 75
    assert round(80 / (2000 * 10) * 1e6) == 4000 and 475 / 500 == 0.95 and abs(0.9 * 0.8 - 0.72) < 1e-9
    assert 6 + 2 * 2 == 10 and 6 + 2 == 8
    return check(I)
ITEMS = I
if __name__ == '__main__': print(len(I), checks())
