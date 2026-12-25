"""Master Black Belt bank, computed families added after the content pass (replace repeated templates). Original; machine-checked only."""
import math
from scipy import stats as ss
from bank_master_lib import *

# I: payback with uneven savings
flows = [-120000, 30000, 50000, 60000, 70000]
cum = 0; yr = 0
for t, f in enumerate(flows):
    cum += f
    if cum >= 0: yr = t; break
frac = (-(cum - flows[yr])) / flows[yr]
pb = (yr - 1) + frac
N('I', 'Payback with uneven savings', 'Apply', 'medium', 'A project costs $120,000 and saves $30,000, $50,000, $60,000 and $70,000 in years 1 to 4. Savings arrive evenly through each year. What is the simple payback in years?', f2(pb),
  [(f2(sum(flows[1:]) / 4 and 120000 / (sum(flows[1:]) / 4)), 'That divides cost by the average yearly saving, which ignores when savings arrive.'), ('4.00', 'That waits for the last year of savings.'), (f2(yr), 'That counts whole years only and ignores the part of year 3.')],
  'Add savings until the $120,000 is recovered: $80,000 after two years, then $40,000 of year 3\u2019s $60,000.', calc='2 + 40,000 / 60,000 = %.2f' % pb)

# II: takt time
N('II', 'Takt time', 'Apply', 'easy', 'A cell works 2 shifts of 7.5 hours a day with 45 minutes of breaks in each shift. Customers need 540 units a day. What is the takt time in seconds per unit?', f1((2 * (7.5 * 60 - 45) * 60) / 540),
  [(f1((2 * 7.5 * 3600) / 540), 'That forgets to take out breaks.'), (f1(((7.5 * 60 - 45) * 60) / 540), 'That uses one shift of time against the full daily demand.'), (f1((2 * 7.5 * 60 - 45) * 60 / 540), 'That takes the break out of only one of the two shifts.')],
  'Takt is available time divided by demand: 2 x 405 minutes = 810 minutes = 48,600 seconds over 540 units.', calc='48,600 / 540 = 90')

# III: crash slope, path variance, EV from percent complete, schedule variance, 95 percent date, cost variance percent
N('III', 'Crashing cost slope', 'Apply', 'hard', 'A task takes 10 days at a cost of $8,000. Crashed, it takes 7 days at $11,300. What is the crash cost per day saved?', money(1100),
  [(money(11300 / 7), 'That is the crashed cost per day of work.'), (money(3300), 'That is the total extra cost, not per day.'), (money(11300 - 8000 / 10 * 7), 'That mixes the crashed and normal rates.')],
  'Extra cost over days saved: 3,300 / 3 = 1,100.', calc='(11,300 - 8,000) / (10 - 7)')
v = [4.0, 9.0, 1.0, 4.0]
N('III', 'Variance of a path', 'Apply', 'hard', 'Four independent tasks on the critical path have PERT variances of 4, 9, 1 and 4 days squared. What is the standard deviation of the path duration?', f2(math.sqrt(sum(v))),
  [(f2(sum(v)), 'That is the variance, not the standard deviation.'), (f2(sum(math.sqrt(x) for x in v)), 'That adds standard deviations; variances add.'), (f2(math.sqrt(sum(v) / 4)), 'That averages the variances.')],
  'Add the variances (18), then take the square root.', calc='sqrt(18)')
bac, pc = 480000, 0.35
N('III', 'Earned value from percent complete', 'Apply', 'easy', 'A project has a budget at completion of $480,000 and is 35 percent complete by work. What is the earned value?', money(bac * pc),
  [(money(bac * (1 - pc)), 'That is the value of the work still to do.'), (money(bac / pc), 'That divides instead of multiplying.'), (money(bac * pc * 0.5), 'That halves the value without a reason.')],
  'Earned value is percent complete times budget at completion.', calc='0.35 x 480,000')
ev, pv = 150000, 175000
N('III', 'Schedule variance', 'Apply', 'medium', 'At a review earned value is $150,000 and planned value is $175,000. What is the schedule variance?', money(ev - pv),
  [(money(pv - ev), 'The sign is reversed.'), (f2(ev / pv), 'That is the schedule performance index, not the variance.'), (money(ev + pv), 'That adds the two values.')],
  'Schedule variance is earned value minus planned value; negative means behind.', calc='150,000 - 175,000')
mu, sd = 50, math.sqrt(16)
N('III', 'Completion date with 95 percent confidence', 'Apply', 'hard', 'A critical path has expected duration 50 days and variance 16 days squared. Treating it as normal, by which day is the project 95 percent likely to be complete (z = 1.645)?', f1(mu + 1.645 * sd),
  [(f1(mu + 1.96 * sd), 'That uses the two-sided 95 percent value.'), (f1(mu + 1.645 * 16), 'That multiplies by the variance, not the standard deviation.'), (f1(mu + 1.645), 'That ignores the spread of the path.')],
  'Add 1.645 standard deviations to the mean.', calc='50 + 1.645 x 4')

# IV: instructors needed
N('IV', 'Instructor capacity', 'Apply', 'medium', 'A program must run 24 five-day classes within a 20-week window. An instructor can teach one class a week at most. How many instructors are needed?', '2',
  [('1', 'One instructor can teach only 20 classes in 20 weeks.'), ('4', 'That assumes each instructor teaches only 12 classes.'), ('24', 'That assigns one instructor per class.')],
  'Each instructor can deliver 20 classes in 20 weeks, so 24 classes need 24 / 20 = 1.2, rounded up to 2.', calc='24 / 20')

# VI: interaction effect
ym, yp, pm, pp = 20.0, 30.0, 22.0, 46.0
a_low = (20.0, 26.0); a_high = (30.0, 52.0)  # (B low, B high) at A low and A high
ie = ((a_high[1] - a_high[0]) - (a_low[1] - a_low[0])) / 2
N('VI', 'Interaction effect', 'Apply', 'hard', 'In a 2^2 design the mean responses are: A low, B low 20; A low, B high 26; A high, B low 30; A high, B high 52. What is the AB interaction effect?', f1(ie),
  [(f1((a_high[0] + a_high[1] - a_low[0] - a_low[1]) / 2), 'That is the main effect of A.'), (f1(ie * 2), 'That is the difference of the two B effects, not half of it.'), (f1((a_high[1] - a_low[0]) / 2), 'That compares only two corners.')],
  'The B effect is 6 at low A and 22 at high A; the interaction is half the difference of those, 8.0.', calc='((52-30) - (26-20)) / 2')
ev, ac = 150000, 175000
N('III', 'Cost variance', 'Apply', 'medium', 'At a review earned value is $150,000 and actual cost is $175,000. What is the cost variance as a percentage of earned value?', pct((ev - ac) / ev),
  [(pct((ac - ev) / ev), 'The sign is reversed.'), (pct((ev - ac) / ac), 'That divides by actual cost, not earned value.'), (pct(ev / ac - 1 + 1), 'That is the cost performance index as a percentage.')],
  'Cost variance is earned value minus actual cost, here -25,000, over earned value.', calc='-25,000 / 150,000')
