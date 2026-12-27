// Case prompts describe the synthetic worksheet only. No conclusions are hard-coded.
export const studies=[
{
 title:'Which shift needs a setup review?',
 problem:'The mill makes 5.00 mm nominal pipe. Inspectors suspect that Shift B runs heavier than the other crews. A blanket roll adjustment could push another shift below its target.',
 impact:'If monthly scrap spending rose from $15,000 to $42,000, the annual increase would be $324,000. Those are scenario assumptions. The worksheet cannot attribute any spending to a shift.',
 aim:'Compare the three population means at 5% significance. Identify pairs worth investigating against a 0.05 mm engineering review threshold.',
 why:'Wall thickness is continuous and shift is one categorical factor with three independent groups. A single overall test avoids running three unadjusted t tests.',
 sample:'Randomly select five distinct tubes per shift for this pilot. Match grade, diameter, gage position and production window. Rotate coil lots across shifts where feasible. If the same tubes are remeasured, use a matched design.',
 read:'Compare the p-value with α. A small P supports a difference somewhere. For each Tukey interval, check whether it excludes zero and whether the entire interval lies beyond ±0.05 mm in one direction. A significant difference may still be too small to act on.',
 act:'Trace the largest practically important gap to incoming strip, setup records and gage calibration. Run a controlled trial, then compare new matched lots and track scrap cost separately.'
},
{
 title:'What should the handover report say?',
 problem:'A supervisor has been reporting only the last tube from each shift. Management needs a defensible baseline for the full inspection sample.',
 impact:'An unrepresentative last reading can trigger unnecessary setup work or mask variation.',
 aim:'Summarize the typical wall thickness, spread, extremes and number of usable readings.',
 why:'This is a description of the observed sample. No population comparison or hypothesis test is needed.',
 sample:'Use one reading per selected tube and retain the shift label. Equal samples per shift describe an equally weighted mix. Weight by actual production volumes for a production-wide estimate.',
 read:'Check the omitted count first. Compare mean with median and the full range with Q3 − Q1. A large difference can indicate tails or mixed groups. A short standard error does not guarantee consistent tubes.',
 act:'Include sample size, units, center and spread on the handover. Repeat by shift with the same sampling plan before treating this as a baseline.'
},
{
 title:'Is the mill producing two thickness bands?',
 problem:'Inspectors suspect thin and heavy readings are being pooled into one average. Management wants to see the frequency pattern across the entire sample.',
 impact:'Adjusting one set point for a mixed population could increase rework on another product.',
 aim:'Find occupied thickness intervals, gaps and possible clusters without assuming a normal distribution.',
 why:'A histogram preserves the frequency of readings across numeric intervals. A single average loses that shape.',
 sample:'Collect wall readings at consistent precision. Keep raw values and coil IDs. Increase the sample across independent lots before interpreting apparent peaks.',
 read:'Hover over bars to read their intervals. Look for empty bins between peaks. With just 15 readings, rounding and bin placement can create apparent gaps.',
 act:'Split suspected clusters by shift and material. Repeat with more observations and different bin widths in Minitab before changing settings.'
},
{
 title:'Which crew has the widest middle spread?',
 problem:'The quality lead wants to compare consistency across shifts without allowing a single unusual tube to dominate the comparison.',
 impact:'A crew with a wider spread may need targeted inspection even when its center looks acceptable.',
 aim:'Compare group medians, interquartile ranges and unusually distant readings.',
 why:'Grouped boxes summarize the middle half of each group on one scale. A test of means alone cannot locate unusual readings.',
 sample:'Use comparable sampling windows and the same inspection method. Record the lot and time of each extreme. Five tubes per group give very uncertain quartiles.',
 read:'Compare box heights for spread and horizontal median marks for location. Dots beyond whiskers are candidates for review. Quartile conventions can shift the fences in small samples.',
 act:'Recheck flagged tubes with a verified gage. Document assignable causes and compare spreads from a larger follow-up sample.'
},
{
 title:'Do all the readings support the shift summary?',
 problem:'An operator questions whether one unusual tube created the apparent shift difference. The supervisor needs to inspect every measurement by crew.',
 impact:'A single recording mistake could misdirect an entire maintenance shift.',
 aim:'Identify overlap, repeated values and isolated observations while keeping every tube visible.',
 why:'With a small grouped sample, plotting each observation reveals detail that a box or average can hide.',
 sample:'Retain the tube identifier and one independent result per tube. Record repeated instrument readings separately so they do not inflate the sample.',
 read:'Compare the nearest readings across shifts and the spread within each group. Hover to identify original worksheet rows. Overlapping groups can still have different means.',
 act:'Verify isolated readings against inspection records. Collect another balanced sample and check whether the separation repeats.'
},
{
 title:'Does thicker incoming strip travel through the mill?',
 problem:'Receiving wants to know whether tubes made from thicker steel strip also tend to have thicker finished walls. Inspect the paired measurements before fitting a model.',
 impact:'A false association could lead to inappropriate supplier restrictions.',
 aim:'Inspect direction, curvature, clusters and isolated points for incoming strip versus finished wall.',
 why:'Two numeric readings belong to the same tube. A paired plot preserves their relationship while two separate distributions do not.',
 sample:'Match Strip_mm to Wall_mm on the same tube. Record coil and shift for follow-up. Tube_ID is an identifier and has no physical meaning as a predictor.',
 read:'Follow the point cloud from left to right. Compare the sign of r with its direction. Look for different trends within shifts and isolated high-leverage points.',
 act:'Repeat across coils within each shift. Check incoming gage calibration and possible confounding before revising supplier terms.'
},
{
 title:'Is the process centered on 5.00 mm?',
 problem:'After a roll adjustment the mill manager needs to check the average against a nominal wall of 5.00 mm. Actual performance may deviate in either direction.',
 impact:'A persistent offset may consume excess steel or reduce the margin above a lower specification.',
 aim:'Evaluate the mean against 5.00 mm using a two-sided test at 5% significance and estimate the uncertainty.',
 why:'One numeric sample is compared with a fixed reference. Population standard deviation is unknown. Test a single stable population or justify the sampled mix first.',
 sample:'Sample independent tubes representative of the intended production mix. The demonstration pools shifts with equal weights. Inspect the shift pattern before trusting a pooled inference.',
 read:'If the target lies outside the matching two-sided interval, reject equality at that significance level. Check whether the size of the offset matters and whether pooling shifts is defensible.',
 act:'If shifts differ, examine the offset within each shift. Confirm any correction on new production. Use an equivalence study for a claim of acceptable closeness.'
},
{
 title:'Can incoming strip predict finished wall?',
 problem:'The process engineer wants a planning equation for expected finished wall thickness from a measured incoming strip thickness.',
 impact:'Unvalidated predictions could cause unnecessary coil rejection or release of unsuitable material.',
 aim:'Estimate the change in finished wall for each 0.01 mm increase in incoming thickness within the sample range.',
 why:'The response and predictor are continuous. A linear fit provides a slope and intercept when the relationship is approximately straight.',
 sample:'Pair incoming Strip_mm and final Wall_mm for each tube. Collect across the operating range. Reserve new coils for validation and record shift, grade and roll settings.',
 read:'Multiply the fitted slope by 0.01 to estimate the expected wall change in mm. R² describes variation explained in this sample. Check residuals versus fitted values and time before relying on predictions.',
 act:'Compare predictions with measurements on reserved coils. Record average error and large misses by shift. Keep final inspection until the model is independently validated.'
}
]

studies.push({
 title:'Is one average enough for the release meeting?',
 problem:'The shipping team wants a one-page picture of pipe wall thickness before dispatch. Averages alone might conceal two production bands or an isolated thin tube.',
 impact:'Releasing a mixed lot based on its mean could pass costly defects to the customer.',
 aim:'Combine a distribution, a boxplot and an interval estimate for the mean. Identify which lots deserve a separate review.',
 why:'A graphical summary shows center, shape, spread and uncertainty together. A histogram alone does not show how precisely the mean was estimated.',
 sample:'Record one gage reading per randomly selected tube. Sample proportionally across coils for a lot estimate. Our balanced shift example is illustrative. Pooling different populations can distort the curve.',
 read:'Compare the histogram to the normal curve, then compare the box median with the mean. The confidence interval measures uncertainty in the mean. It is neither a tolerance interval nor a customer limit.',
 act:'Split the data by shift or steel grade if distinct bands appear. Repeat the summary on new lots and verify conformance using the actual customer limits.'
},{
 title:'Can quality use a normal model for tail risk?',
 problem:'Quality wants to estimate the chance of exceptionally thin walls using a fitted normal distribution. The engineer suspects the combined readings may have a different shape.',
 impact:'An inappropriate distribution can underestimate the frequency of extreme measurements and lead to insufficient inspection.',
 aim:'Test whether independent readings are consistent with a normal population at 5% significance and identify departures on a probability plot.',
 why:'The Anderson–Darling test emphasizes the tails of the distribution. A comparison of means cannot answer this question.',
 sample:'Select independent tubes across a stable run and retain time, grade and shift. Check for rounded or censored values. For a regression study, examine model residuals instead of pooled wall readings.',
 read:'Read the vertical axis as cumulative percent on a normal probability scale. Look for a bend, separate bands or departures at the ends. Compare the approximate p-value to α. A small sample can miss important differences.',
 act:'Check for mixed shifts, recording errors or process changes before choosing a different distribution. Replicate with independent data. Never remove a tail observation merely to increase the p-value.'
})

studies.push({
 title:'Do two relief crews need different roll settings?',
 problem:'Before the trial, production selected shifts A and B for a comparison. Each crew ran different tubes of the same grade. Their wall readings may have different spreads.',
 impact:'Changing both setups could disrupt a crew already on target.',
 aim:'Estimate the difference in average wall thickness between A and B. Test equality without assuming equal variances.',
 why:'Two independent samples have unknown spreads. Welch’s method allows different variances and sample sizes. For three shifts together use the omnibus analysis instead.',
 sample:'Choose independent tubes within each shift. Set the contrast before looking at results. The example excludes Shift C. Review coil mix and outliers, especially with five readings per shift.',
 read:'A negative estimate means the first shift averaged thinner walls. Compare the interval with zero and with an engineering threshold such as 0.05 mm. Selecting the largest gap after examining many pairs changes the false alarm risk.',
 act:'Check incoming strip, lot and gage differences. Repeat the planned comparison on fresh production before changing settings.'
},{
 title:'How much thickness changes during forming?',
 problem:'The mill measures incoming strip and the corresponding finished wall on each tracked tube. Engineering wants to quantify average thickness reduction.',
 impact:'An incorrect allowance can waste steel or leave too little wall thickness.',
 aim:'Estimate the mean incoming minus finished thickness and test whether it differs from zero.',
 why:'The two readings belong to the same physical unit. Subtracting within tubes accounts for differences in initial strip thickness.',
 sample:'Keep one matched pair per row. Verify traceability, comparable gages and measurement positions. Check independent tubes and approximate normality of their differences. Rows missing either reading are omitted together.',
 read:'A positive value indicates a thinner finished wall on average. The confidence interval covers plausible mean reductions. Individual tubes can change by more or less.',
 act:'Check gage bias before attributing reduction to forming. Repeat the study with independent coils and compare the interval against the process allowance.'
},{
 title:'Has the reference stand drifted?',
 problem:'A metrology station checks a 5.00 mm reference. For this exercise a separate validated study establishes a stable population standard deviation of 0.020 mm.',
 impact:'A biased station can incorrectly release or reject production.',
 aim:'Test for a shift in either direction and estimate the mean reading with known population spread.',
 why:'These independent normal readings have an externally established population standard deviation. If the spread must be estimated from the sample, use a one-sample t procedure.',
 sample:'Reference_mm is a separate synthetic calibration series. Its rows are unrelated to the production tubes. Confirm stable temperature, independent readings and applicability of the supplied spread.',
 read:'Subtract the certified value from the mean to estimate bias. Compare the target to the interval and the size of the bias to the approved calibration criterion.',
 act:'Check the reference certificate, environment and calibration records. Verify any correction with fresh independent readings.'
})

studies.push({
 title:'Has the first-pass rejection rate changed?',
 problem:'An ERW pipe mill rejected 27 of 450 independently sampled tubes on their first ultrasonic seam inspection. The established planning rate is 4%.',
 impact:'Extra rejects consume repair capacity. A lower rate could also signal an inspection change.',
 aim:'Test whether the rejection probability differs from 4% in either direction and estimate its plausible range.',
 why:'Each inspected tube has one of two outcomes. The count is compared with one fixed probability. The Wilson score approach avoids the zero-width intervals of the simple Wald method at the boundaries.',
 sample:'Enter 27 events in 450 trials and a target of 0.04. Randomly sample distinct tubes under stable conditions. Include every inspected tube in the denominator.',
 read:'Compare the two-sided score p-value with α. The table reports proportions. Multiply by 100 to read percentages. A planning rate is not a specification limit.',
 act:'Check steel grade, weld settings, gage performance and inspection criteria. Confirm any change on a fresh sample before adjusting capacity.'
},{
 title:'Do two mills have different first-pass yields?',
 problem:'Line 1 rejected 24 of 400 tubes and Line 2 rejected 12 of 420 different tubes. Both lines ran comparable pipe grades.',
 impact:'A sustained rejection gap could justify a focused weld-process investigation.',
 aim:'Estimate the rejection-rate gap between the independent lines and test whether it differs from zero.',
 why:'Each line provides an independent binary sample. The normal test uses separate proportions. Fisher’s exact test conditions on the table margins and is especially helpful for sparse counts.',
 sample:'Use 24 events from 400 trials for Sample 1 and 12 from 420 for Sample 2. Count each inspected tube once and match the observation windows, grades and acceptance rules.',
 read:'Positive differences mean Line 1 rejected a higher share. An absolute difference of 0.03 is three percentage points. The normal interval and exact test use different methods and can disagree near the cutoff.',
 act:'Compare the estimated gap with the cost of rework. Audit the inspection stations and repeat with comparable lots before attributing the difference to a line.'
})

studies.push({
 title:'Has reference thickness become less consistent?',
 problem:'The historical standard deviation of reference readings was 0.020 mm. The mill needs to know whether dispersion has changed after a tooling adjustment.',
 impact:'A wider distribution can increase thin-wall rejects even with the same average.',
 aim:'Test for a change in either direction and estimate the current population standard deviation.',
 why:'One independent normal sample is compared with a fixed historical benchmark. If the benchmark is itself uncertain, compare both samples.',
 sample:'Use Reference_mm from 15 distinct tubes. Keep the grade, measurement location and calibration procedure constant.',
 read:'Compare the interval in millimeters with 0.020 mm. The variance column is in square millimeters. A two-sided test detects both increased and decreased variation.',
 act:'Check the time sequence and measurement system before changing tooling. If an upper limit matters, assess the upper bound against that requirement.'
},{
 title:'Do shifts A and B hold wall thickness equally consistently?',
 problem:'Two crews run the same pipe size. Their average thicknesses differ, but the supervisor wants to compare variation within each shift.',
 impact:'Changing the set point can correct a location shift while leaving excessive spread untouched.',
 aim:'Estimate the ratio of wall thickness standard deviations for A relative to B and test against 1.',
 why:'Two independent groups allow a direct comparison of dispersion. The F test requires normal populations and is sensitive to isolated extreme readings.',
 sample:'Use Wall_mm as the response (Y) and Shift as the factor (X). Select A first and B second. Exclude C. Each shift contributes five separate tubes.',
 read:'A ratio below 1 indicates less observed variation on A. A wide interval spanning 1 leaves both directions plausible.',
 act:'Check gage agreement and sample additional independent coils on both shifts before transferring a setup practice.'
},{
 title:'Is wall thickness variation consistent across all three crews?',
 problem:'Before pooling three shifts for a capability study, the process engineer needs to check whether within-shift variation differs.',
 impact:'A common spread estimate could hide a shift with unusually high reject risk.',
 aim:'Assess whether the three population spreads differ and quantify uncertainty by shift.',
 why:'Median-centered Levene compares absolute deviations within groups. Bartlett uses variances directly and requires normality. Choose the primary method before reviewing p-values.',
 sample:'Use Wall_mm (Y) by Shift (X) with five independent tubes per crew. Record coil source and tool age. Five observations give little power to detect moderate differences.',
 read:'The lab uses Levene as the primary test. The second row shows Bartlett for comparison. Overlapping intervals alone cannot settle the global hypothesis.',
 act:'Investigate any signal with multiplicity-adjusted comparisons. Check stability and shift means separately before pooling data.'
})

studies.push({
 title:'How many tubes should the mill inspect after a roll change?',
 problem:'The mill targets a 5.000 mm wall. A shift of 0.010 mm in either direction matters. Assume the population standard deviation is known to be 0.020 mm.',
 impact:'Too few samples can miss a costly shift. Excess inspection delays release.',
 aim:'Find the minimum number of independent tubes for 90% power at a two-sided 5% significance level.',
 why:'Plan a one-sample Z test because the reference mean is fixed and population spread is known. If spread must be estimated from this sample, plan a one-sample t test instead.',
 sample:'Randomly select distinct tubes across the stable run. Avoid counting repeated gage readings on one tube as independent samples. Check for serial correlation and coil effects.',
 read:'Compare target and actual power. Whole tubes make actual power slightly higher than requested in many designs. Try halving the difference and compare the inspection burden.',
 act:'Record the assumptions before sampling. If only 30 tubes are available, solve for power and decide whether the risk of missing the shift is acceptable.'
})

studies.push({
 title:'How many tubes should verify the new sizing rolls?',
 problem:'A pilot run suggests a wall thickness standard deviation of 0.020 mm. The population spread is unknown. A departure of 0.010 mm from 5.000 mm requires investigation.',
 impact:'Releasing the rolls after a small trial risks missing a sustained wall shift.',
 aim:'Plan a two-sided test of one mean at 5% significance and 90% power.',
 why:'A fixed target and one sample call for a one-sample t design. The pilot spread is a planning assumption. Estimate spread again during the test.',
 sample:'Select independent tubes through a stable run. Check approximate normality and avoid clustering measurements on one coil.',
 read:'Compare the sample requirement with the known-spread Z plan. Student’s t accounts for estimating spread from the study.',
 act:'Repeat with 0.025 mm spread to check sensitivity before booking inspection time.'
},{
 title:'How many tubes should compare two forming setups?',
 problem:'Setup A and setup B produce different tubes. A 0.010 mm difference in mean wall thickness matters. Pilot data suggest a common within-setup standard deviation of 0.020 mm.',
 impact:'An underpowered comparison may overlook a setup that shifts material consumption.',
 aim:'Plan equal independent groups for 90% power at 5% two-sided significance.',
 why:'Setup (X) has two independent groups. Wall thickness (Y) is continuous. The pooled t design assumes normal populations with equal variances.',
 sample:'Balance grade and coil source. Randomize independent experimental units. Tubes from one shared setup run may be correlated. Use replicated runs if setup is assigned by run.',
 read:'Sample size applies to each setup. Double it for total tubes. The standard deviation describes variation within a setup.',
 act:'Verify the equal-spread assumption. Replan if variability differs materially or allocation is unequal.'
},{
 title:'How many tubes should compare two thickness gages?',
 problem:'Each tube is measured by both gages at the same mark. The pilot standard deviation of paired differences is 0.020 mm. A mean bias of 0.010 mm matters.',
 impact:'A systematic offset could change which tubes pass inspection.',
 aim:'Plan complete pairs for 90% power to detect bias in either direction at 5% significance.',
 why:'Gage (X) changes within each tube. Analyze the difference in readings (Y) on each tube. Assume approximately normal differences independent across tubes.',
 sample:'Randomize gage order. Match by tube and location. Keep one complete pair per independent tube and define the sign as A minus B.',
 read:'Each pair needs two readings. Missing one reading removes the pair. Use the spread of the differences, even if individual gage readings vary much more.',
 act:'Budget for incomplete pairs. Assess agreement separately because a test of mean bias cannot establish interchangeability.'
})

for(const [title,problem,impact,why,sample,read,act] of [
 ['Can a weld adjustment halve the rejection rate?', 'A stable historical rejection rate is 6%. The mill wants to detect a change to 3% after a weld adjustment.','A short trial may miss a worthwhile reduction in rework.','Each tube has a binary result (Y). Compare one proportion against a fixed benchmark.','Select independent tubes across the stable run. Count each tube once at first inspection.','Enter 0.06 as the hypothesis and 0.03 as the comparison. A drop of three percentage points halves rejects.','If the baseline also has sampling uncertainty, plan an independent comparison instead.'],
 ['How many tubes should compare two weld lines?', 'Line A is expected to reject 6% and line B 3%. Both rates will be estimated during the trial.','Insufficient inspection could conceal a costly line difference.','Line (X) defines independent samples. Rejection (Y) is binary. Use equal allocation.','Balance grade, diameter and inspection criteria. Randomly sample distinct tubes on each line.','Use A as baseline and B as comparison. Read n per line and the combined inspection volume.','Review expected reject counts before scheduling the inspectors. Investigate any differences in product mix.'],
 ['Can a new guide reduce thickness variation?', 'Historical wall thickness SD is 0.025 mm. A new guide should reduce it to 0.020 mm.','Variation drives thin-wall scrap even at the correct average.','Compare the spread of continuous thickness (Y) with one fixed standard. Use a normal population.','Verify the gage and take independent readings on separate tubes during stable operation.','Use 0.020 ÷ 0.025 = 0.8. This means 20% lower standard deviation and 36% lower variance.','Check distribution shape and stability before relying on chi-square planning.'],
 ['Do two roll sets produce different thickness variation?', 'The first roll set may produce an SD of 0.030 mm compared with 0.020 mm for the second.','A wider spread raises sorting and downgrade costs.','Roll set (X) defines two groups. Compare wall thickness (Y) spread using a normal-theory F test.','Use independent tubes and replicated production runs. Avoid confounding roll set with grade or crew.','Enter 1.5 for the SD ratio. The variance ratio is 2.25. Sample size applies to each roll set.','Inspect both distributions for skew and outliers. Replan with a robust method if the normal model is doubtful.'],
 ['How large should a three-setting forming trial be?', 'Three forming settings may differ by 0.020 mm between the highest and lowest mean wall thickness. Within-setting SD is 0.020 mm.','An undersized trial wastes machine time and may miss a meaningful setting effect.','Setting (X) is one factor with three levels. Wall thickness (Y) is continuous. Plan an overall analysis of variance.','Randomize independent trials across settings with equal replication. Multiple readings from a single run are subsamples.','Enter three levels. The maximum difference is a range of means, not a tolerance width. Multiply n by three for total independent units.','Plan follow-up comparisons and allow for multiplicity before committing trial material.']
])studies.push({title,problem,impact,aim:'Determine the required sample size for 90% power at a 5% significance level.',why,sample,read,act})

for(const [title,problem,why,sample,act] of [
 ['Did the wall reading jump between inspections?','One tube is measured at each inspection. The crew suspects a sudden gage or process change.','With one continuous measurement per time point, consecutive absolute differences estimate short-term variation.','Use one independent thickness reading per interval. Preserve the sequence. Check for autocorrelation.','Compare flagged observations with gage checks, weld settings and coil changes. A single jump can affect two consecutive moving ranges.'],
 ['Did small batches lose wall consistency?','Five consecutive tubes are sampled each hour. A roll adjustment may have shifted the average or widened the spread.','The range summarizes variation within a small rational subgroup. The mean tracks changes across hours.','Use consecutive groups of five from one stable operating condition. This exercise supports sizes 2–8.','Trace any large range back to all five tubes. Check adjustment times before interpreting changes in the mean.'],
 ['Are larger inspection batches stable?','Ten tubes are checked after each production interval. The engineer suspects a temporary increase in wall variation.','Sample standard deviation uses all observations and is preferred over the range for larger groups.','Use ten independent tubes per interval under comparable conditions. This exercise supports equal subgroup sizes 2–100.','Compare high-spread groups with gage reproducibility, strip variation and tooling records.']
])studies.push({title,problem,why,sample,act,impact:'Reacting to routine variation can increase scrap. Missing a real change can leave suspect production unexamined.',aim:'Identify unusual variation in wall thickness (Y) and locate the affected observations in production order.',read:'Start with the lower chart. Match each flagged point to its source rows. For subgroup j of size n, inspect rows (j − 1)n + 1 through jn. Test 1 checks individual points beyond three standard deviations. Select Tests 2 and 3 to check for sustained runs and trends. Each signal is recorded at the end of the qualifying sequence.'})

for(const [title,problem,why,sample,read,act] of [
 ['Is the fraction of rejected tubes changing?','Inspection volume changes by lot. The quality team needs to monitor first-pass rejection as a share of all inspected tubes.','A binomial model describes independent pass or fail outcomes with a common baseline probability.','Use Rejected as count (Y) and Inspected as sample size. Count each rejected tube once.','The center is total rejects divided by total inspected. Smaller lots have wider limits.','Check suspect lots for changes in diameter mix, inspection settings and weld current.'],
 ['How many tubes need rework per inspection?','The rework bay receives rejects from samples of 200 tubes. The supervisor wants a count for planning capacity.','Independent yes/no outcomes give a binomial count. Equal samples make the counts directly comparable.','Use Rejects_per_200 as count (Y) and Fixed_size for the inspected quantity.','Compare the raw count with the expected number of rejects. If sizes vary, both the expected count and limits change.','Check rework tickets and inspector consistency before changing staffing.'],
 ['Are surface flaws increasing in a fixed area?','Inspectors count every surface flaw in an equal area of pipe coating during each audit. A tube can have multiple flaws.','A Poisson count model assumes comparable area, a stable rate and independent defect occurrences.','Use Surface_defects as count (Y). Keep the area and inspection method fixed.','The center is the mean count per audit. A count can exceed the number of pipes inspected.','Trace clusters to coating batches and surface preparation. Use a U chart if inspected area changes.'],
 ['Do weld indications rise per metre?','Ultrasonic inspection covers different lengths each shift. Engineers need the number of weld indications per metre.','Poisson rates allow changing exposure. Events should be independent with a common underlying rate per metre.','Use Weld_defects as count (Y) and Weld_metres as exposure. Count each distinct indication once.','The center is total indications divided by total metres. Longer lengths give narrower limits.','Check calibration and inspection coverage, then match flagged shifts to welder settings.']
])studies.push({title,problem,why,sample,read,act,impact:'Unnecessary adjustments interrupt production. A missed change can increase downstream repair costs.',aim:'Monitor time-ordered inspections and identify when the process warrants investigation.'})

studies.push({
 title:'Can the mill consistently meet wall thickness specifications?',
 problem:'A customer requires 5.000 mm wall thickness with limits of 4.950 and 5.050 mm. Quality collected 40 time-ordered subgroups of five tubes. The release team needs to understand variation within a subgroup and across the full run.',
 impact:'Thin walls can compromise pressure performance. Excess thickness raises steel consumption. A short-term estimate alone may miss changes across shifts.',
 aim:'Compare potential and overall capability, quantify departures from target and decide whether a normal model is credible for predicting rejects.',
 why:'Wall thickness (Y) is continuous. Normal capability analysis compares a stable process with engineering specifications. First check the measurement system, independence and distribution shape. The lab screens for three-sigma signals and applies the Anderson–Darling normality test at 5%.',
 sample:'Measure five consecutive tubes at each interval under common conditions. Use one grade and diameter. Keep all rows in time order. Do not group unrelated measurements to improve the result.',
 read:'Cp and Pp compare tolerance width with six standard deviations. Cpk and Ppk also reflect centering. Cpm penalizes deviation from target. Compare observed parts per million with model estimates. Z.Bench converts both fitted tails to an equivalent one-sided sigma level.',
 act:'Review flagged groups on Xbar-R and check coil and tooling logs. Investigate unusual readings before estimating future defect rates. If a stable process remains nonnormal, choose a justified distribution. Apply the customer’s capability threshold only after validating the analysis.'
})

studies.push({
 title:'How often could coating thickness miss its limits?',
 problem:'The coating contract accepts 50 to 180 µm. The sample is visibly right-skewed. Quality needs an estimate of both thin and excessive coating.',
 impact:'Undercoating increases corrosion exposure. Excess coating wastes material and may interfere with fit.',
 aim:'Estimate observed and fitted parts per million beyond each limit and compare overall capability under two models.',
 why:'Coating thickness (Y) is positive. A lognormal model represents multiplicative variation. A two-parameter Weibull model provides a second tail shape.',
 sample:'Use Coating_um in production order. Select Lognormal, enter 50 and 180, then repeat with Weibull. Keep the same readings and limits.',
 read:'Compare both tails separately. Ppk uses the nearer specification on the equivalent normal scale. Fitted rejects can be nonzero even if none were observed.',
 act:'Investigate process signals and check the proposed distribution on another production run. If the models disagree substantially, collect more tail data.'
},{
 title:'Which distribution describes coating thickness?',
 problem:'The mill has 120 independent readings from a coating run. Engineers disagree about the model to use for estimating rare thin spots.',
 impact:'A model that fits the middle but misses the lower tail may underestimate corrosion risk.',
 aim:'Compare normal, lognormal and Weibull fits to the same measurements.',
 why:'Maximum likelihood estimates the parameters of each candidate. Anderson–Darling emphasizes tail discrepancies. AIC compares relative fit with a parameter penalty.',
 sample:'Use Coating_um. Verify positive uncensored measurements from one stable grade and a consistent inspection method.',
 read:'Look for departures from the diagonal at both ends. Compare AIC and the raw Anderson–Darling statistic. The lab uses maximum likelihood throughout and omits distribution-specific p-values.',
 act:'Retain physically plausible candidates and check predictions against independent measurements before choosing a capability model.'
},{
 title:'Can a power transformation stabilize coating readings?',
 problem:'A coating line shows right-skewed individual measurements. The engineer wants a working scale for charting consecutive inspections.',
 impact:'A poor scale can distort the apparent frequency of process signals.',
 aim:'Find the Box-Cox power that minimizes standardized moving-range variation and compare it with a simple log transformation.',
 why:'The standardized objective allows comparison across powers. Moving ranges depend on row order. Reordering readings changes the study.',
 sample:'Keep Coating_um in production sequence. Run Optimal, then choose 0 for natural logs. Export the transformed readings for comparison.',
 read:'Inspect the profile near its minimum. A shallow minimum may support a simpler power. Compare the quantile plots and check for remaining tail curvature.',
 act:'Verify the chosen scale on a new run. Transform specifications consistently and keep original measurements for customer reporting.'
},{
 title:'Should the mill release its capability report?',
 problem:'The customer asks for evidence that 5.000 mm pipe walls consistently meet limits of 4.950 and 5.050 mm. A single index may hide intermittent disturbances.',
 impact:'An unrepresentative baseline can create false confidence in future shipments.',
 aim:'Review six linked views of stability, distribution and process spread before signing off.',
 why:'Time order reveals process changes that a histogram can hide. The capability indices are meaningful only under defensible process and model assumptions.',
 sample:'Use Wall_mm and five consecutive tubes per subgroup. Preserve all 40 groups. Use size 1 for individual observations or 10 to examine larger groups.',
 read:'Read the dispersion chart before the mean chart. Check recent groups, compare the red overall and dashed blue within fits, then review normal quantiles and the spread comparison.',
 act:'Trace highlighted periods to coil and tooling records. Address assignable causes and collect a new stable baseline before predicting customer risk.'
})

for(const [title,problem,aim,why,sample,read,act] of [
 ['Can three inspectors distinguish pipe walls reliably?','Three inspectors use one ultrasonic gage on ten marked pipe sections. The tolerance runs from 4.95 to 5.05 mm.','Separate repeatability and reproducibility (R&R) from genuine part differences.','A balanced crossed random-effects analysis of variance (ANOVA) estimates part, operator, interaction and repeat error components. Assume independent errors and representative parts and operators.','Select Reading_mm (Y), Part (X₁) and Operator (X₂). Enter tolerance width 0.10 mm. Use three blind repeats per combination, randomized within each trial.','Compare %Contribution on the variance scale with %Study Var on the standard deviation scale. The number of distinct categories estimates discrimination across this part mix.','Review contact pressure, couplant and location marks with the inspectors. Recheck using a representative range of parts after improvement.'],
 ['Does one gage read a certified block correctly?','One operator measures a certified 5.000 mm block 50 times. The full product tolerance is 0.100 mm.','Estimate repeatability and test the mean offset against zero.','One reference isolates short-term precision and bias. Treat reference uncertainty as negligible and check that readings are independent.','Use Reading_mm (Y), reference 5 and tolerance width 0.10. Reposition the probe for every repeat without changing the method.','A positive bias means the gage reads high. Compare the confidence interval with zero and the Cg and Cgk indices against the approved acceptance criteria.','Check reference certification and zero adjustment. Repeat on an independent block before releasing the instrument.'],
 ['Does gage error increase on thicker pipe?','The calibration shop suspects opposite errors on thin and thick walls. A single average bias may hide them.','Test for a slope in measurement bias across the operating range.','Regress signed error (Y) on certified thickness (X). Assume independent errors of similar variance across the standards.','Use Reading_mm, Block and Reference_mm. Enter historical process variation 0.12 mm. One operator measures five certified standards in random order, 12 times each.','Inspect bias at each reference. Percent linearity equals 100 times the absolute slope. A small average bias can coexist with a significant slope.','Verify calibration across the full range. Review probe selection, sound velocity settings and block condition.'],
 ['Has the reference reading drifted over successive shifts?','The mill checks the same 5.000 mm standard at each shift start. Operators report a recent jump.','Locate changes in gage behavior over time.','An individuals and moving range chart (I-MR) tracks changes in level and short-term dispersion on one unchanged standard.','Use Reading_mm (Y) in shift order and reference 5. Keep the block, operator method and temperature conditions comparable.','The center line estimates the observed process mean. Compare that mean separately with the certified reference. Limits use all readings and are preliminary.','Trace the first signal to calibration, probe changes and temperature records. Review affected inspections and establish a verified stable baseline.']
])studies.push({title,problem,aim,why,sample,read,act,impact:'Measurement error can reject acceptable pipe, release nonconforming pipe or prompt unnecessary mill adjustments.'})

studies.push({
 title:'How much variation comes from destructive coating tests?',
 problem:'Three technicians section different pipe batches for microscopy. Each receives ten batches and cuts two comparable coupons per batch. The full tolerance width is 0.10 mm.',
 impact:'Differences between coupons can be mistaken for poor technician repeatability and lead to unnecessary retraining.',
 aim:'Separate repeat variation, operator variation and batch differences when the same coupon cannot be tested twice.',
 why:'Batches are nested within operators. The model assumes independent random operators, comparable batch populations and homogeneous replicate specimens. A crossed model would require shared parts.',
 sample:'Use Thickness_mm (Y), Batch (X₁) and Operator (X₂). Enter a tolerance width of 0.10. Assign batches randomly and verify that adjacent coupons are comparable.',
 read:'The denominator for the operator F test is the batch-within-operator mean square. The batch test uses repeat error. Negative variance estimates are set to zero.',
 act:'Verify coupon homogeneity, cutting technique and preparation before assigning the observed error to the gage. Compare the study variation with the required measurement resolution.'
},{
 title:'Do weld inspectors classify the same coupons correctly?',
 problem:'Three inspectors classify 50 weld coupons as Pass or Reject twice. Each coupon has a verified reference decision. A consistent but wrong call can still release a defective weld.',
 impact:'False acceptance creates customer risk. False rejection consumes reinspection and repair time.',
 aim:'Compare repeat agreement, agreement between inspectors and agreement with the known reference.',
 why:'The response is a nominal category. Exact matching measures consistency across all trials. Fleiss’ kappa accounts for expected chance agreement and depends on category prevalence.',
 sample:'Use Rating (Y), Coupon (X₁), Appraiser (X₂) and Standard. Randomize each blind round. Keep trials in chronological order within each coupon and appraiser. Use the same number of trials for every coupon and inspector.',
 read:'Within-appraiser agreement requires identical ratings across trials. Against the standard, every trial must be correct. A unanimous wrong decision counts as between-appraiser agreement only.',
 act:'Open the disagreement table. Prioritize false acceptances and review borderline indications against the approved acceptance criteria. Repeat the blind exercise on new coupons.'
})

studies.push({
 title:'How often does a finished tube fail release?',problem:'Shipping needs a reject forecast. Lots vary in size and a single tube can fail several tests.',impact:'Counting every failed test inflates replacement orders.',aim:'Estimate the long-run fraction of tubes rejected and its uncertainty.',why:'Each inspected tube has one pass or fail outcome. Assume independent outcomes with a common probability.',sample:'Pair Rejected with Inspected for each lot in time order.',read:'Compare the P chart limits across lot sizes. A small lot has wider limits. Look for a persistent relationship between size and rejection rate.',act:'Investigate signals by product and shift before forecasting. Multiply the stable pooled fraction by the next order quantity.'
},{
 title:'How many weld repairs should the mill expect?',problem:'The inspection team needs to plan repairs for a kilometre of weld. Runs differ in length.',impact:'A raw count can make longer runs look worse even with identical weld quality.',aim:'Estimate indications per metre with a confidence interval.',why:'Count separate defects along a continuous length. Assume independent events with a constant rate per metre.',sample:'Pair Weld_defects with Weld_metres in inspection order. Count every distinct indication.',read:'A rising cumulative rate can reflect a change in welding conditions. Check the U chart and compare short and long runs.',act:'Investigate unusual lots and clusters. For a stable process multiply defects per metre by 1,000 to forecast indications per kilometre.'
})

for(const bin of [true,false])studies.push({
 title:bin?'Do large inspection lots trigger too many rejection alarms?':'Does weld defect variation follow the Poisson model?',
 problem:bin?'Rejection fractions vary across campaigns even when the inspection method is unchanged. Large lots produce tight binomial limits.':'Long weld inspections can include clusters of indications. The variance of the counts may differ from the expected Poisson variance.',
 impact:'Excess alarms waste investigation time. Limits that are too wide can hide real changes.',
 aim:bin?'Compare conventional and adjusted limits for the fraction of tubes rejected.':'Estimate a dispersion adjustment for the number of defects per metre.',
 why:'Standardizing each rate accounts for different sample sizes. Moving ranges between adjacent standardized values estimate the remaining variation.',
 sample:bin?'Use Rejected and Inspected by lot. A rejected tube counts once.':'Use Weld_defects and Weld_metres by lot. Count every indication.',
 read:'Compare the same rows on the conventional '+(bin?'P':'U')+' chart. Sigma Z of 1.5 expands the distance to each limit by 50% before clipping to the feasible range.',
 act:'Review product families and shift patterns. Separate distinct processes before changing the alarm policy. Never widen limits solely to clear an alarm.'
})
