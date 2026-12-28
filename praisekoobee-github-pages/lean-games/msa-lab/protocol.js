// Each entry describes a field study. Worksheet inputs contain only analysis columns.
const crossed=[
 'Two inspectors disagree on tube wall thickness. Can the mill distinguish actual pipe differences from repeatability and reproducibility (R&R) error?',
 'Select stable tubes spanning normal process variation across heats. Mark one axial position and clock angle per tube. For example, choose 10 tubes, three regular appraisers and three rounds.',
 'Have every appraiser independently measure every tube once per round in randomized order. Remove and reseat the gauge between readings. Hide earlier results. Ten × three × three gives 90 readings.',
 'Record tube ID, appraiser, trial and thickness in mm. Check for one result per combination. Inspect within-tube ranges before comparing appraiser means and part separation. If technique dominates, standardize seating and repeat the study.']
const type=[
 'Can one inspector reliably measure a known thickness before the gauge goes onto the inspection line?',
 'Choose a certified master near the decision point. Verify the certificate, uncertainty and tolerance width. Let the master and instrument reach the same temperature.',
 'Have one trained appraiser measure the same mark 50 times under consistent conditions. Lift and reseat between readings. Do not re-zero between trials to improve the result.',
 'Record one reading per row in acquisition order. Set the certified reference separately. Compare mean bias and repeatability with the allowed error. Investigate calibration or fixturing before repeating.']
const linear=[
 'A gauge passes at the midpoint. Could it still accept undersize wall at the thin end or reject good heavy-wall pipe?',
 'Select certified masters distributed across the operating range. An example uses five values from 4.800 to 5.200 mm with ten repeats each.',
 'Shuffle the masters within each round. One appraiser measures each master independently at the marked point, reseating each time. Keep all 50 values.',
 'Enter certified reference and reading in mm per row. Bias equals reading minus reference. Inspect bias versus reference, slope and uncertainty. Verify the entire span after calibration.']
const stable=[
 'A pipe mill sees thickness readings rise across shifts. Is the inspection gauge drifting? Verify a stable master before changing roll settings or releasing suspect pipe.',
 'Reserve a certified 5.000 mm master for the simulation. On the floor, identify one stable check standard, mark the contact location and fix the fixture, method and timing. Assign the shift inspector.',
 'At the same point each shift, clean and seat the master and take one independent reading. Keep shift order. Log shift, time, appraiser, temperature, gauge ID and any maintenance. Example for the shift log — shift 01, 07:00, Avery, 21 °C, G01, 5.002 mm.',
 'Paste only the mm readings in chronological order. Check shifts 1–20 for special causes before freezing limits. The first 19 absolute differences estimate short-term variation. Shift 21 compares with shift 20. Continue through shift 40 in the simulation. Never sort by value or silently bridge missed shifts.',
 'Check the moving range for abrupt changes, then the individual readings for shifts and trends. Verify any alarm against a second certified standard. Trace product since the last verified check and follow the mill hold procedure. Document cause, corrective action and confirmation before release.']
const agreement=[
 'Inspectors disagree on seam indications. Which decisions could ship a defective weld or scrap sound tube?',
 'Have a qualified panel establish a hidden reference for each specimen. Include conforming, defective and borderline welds. A deliberately balanced training set cannot estimate the plant defect rate.',
 'Use coded samples and consistent lighting. For example, three appraisers each classify 30 samples twice in separately randomized rounds without feedback. Keep all 180 calls.',
 'Record sample, appraiser, trial, decision and the separate master classification. Compare repeatability, agreement between inspectors and agreement with the master. Review false accepts and false rejects separately. Without a standard, accuracy remains unknown.']
const nested=[
 'Testing consumes each weld coupon. Can equivalent coupons support a reliable comparison of inspectors?',
 'Prepare separate lots for each appraiser from comparable production. Verify within-lot homogeneity and cut enough adjacent coupons for each replicate. Give every lot a unique identifier.',
 'Randomly allocate lots to one appraiser each. Test a fresh coupon per trial in randomized order. For example, three appraisers × five lots each × three coupons gives 45 tests.',
 'Record lot, appraiser, trial and result. Keep coupon identity in the field log. A lot belongs to only one appraiser. If coupons differ materially within lots, their variation confounds repeatability.']
const expanded=[
 'The same tube gets different readings at two inspection stations. Can both stations use the same release criteria?',
 'Choose tubes across the production range. Mark a common measurement point and identify each station, gauge and appraiser. Decide whether the stations represent specific fixtures or a wider population.',
 'Cross every operator with every tube at every station. Rotate station order and randomize tubes within each round. Ten tubes × three operators × two stations × two repeats gives 120 results.',
 'Record tube, appraiser, trial, station and reading. Check every cell has equal replication. Inspect station differences and interactions before aligning fixtures and rerunning.']
const studies=[crossed,type,linear,stable,agreement,nested,expanded]
const shared=['Select representative parts and trained appraisers. Use the same marked location and method on each part.','Randomize measurement order and collect equal independent repeats for every part and appraiser combination. Record part, appraiser and reading per row.']
const tools=[
 ['How can the mill prevent run order or memory from biasing a gauge study?','List unique parts and appraisers. Choose the number of rounds and randomization settings. Save the seed and original assignment sheet.',...crossed.slice(2)],
 ['How can inspectors evaluate borderline welds without seeing the expected answer?','Choose coded samples and define categories with a qualified panel. Store the answer key separately. Generate a randomized assignment sheet with one row per decision.',...agreement.slice(2)],
 agreement,crossed,
 ['Does the pass/fail gauge change decisions near the required thickness limit?','Select certified masters spanning both sides of one limit, with extra levels near the transition. Specify the correct limit direction.','Present each master repeatedly in mixed order, for example 20 times per level. Reset between trials. Record each binary decision before revealing the reference.','Enter reference, acceptance count and total trials per master. Include intermediate acceptance rates. Compare the estimated transition with the specification and investigate threshold bias.'],
 ['How many pipes must receiving inspect to decide whether to accept a shipment?','Define a homogeneous lot and agree on acceptable and rejectable quality levels and producer and consumer risks before sampling.','Calculate the plan first. Randomly select the required number across bundles. Count each nonconforming tube once for a binomial plan or every defect for a Poisson plan.','Log lot ID, sampled IDs, inspection results and sample size. Enter the observed count for the calculated size. Accept only at or below the acceptance number. Follow the disposition procedure for a failed lot.'],
 ['Can wall measurements support an incoming lot decision against a single specification limit?','Confirm a stable approximately normal population, capable gauge and one limit. Set quality levels and risks. Use known dispersion only with independent historical evidence.','Generate the plan before inspection. Draw the specified random sample across bundles. Take one measurement per unit at the prescribed position.','Retain all sample IDs and readings. Enter the mean and appropriate standard deviation. Compare the standardized distance from the limit with the plan criterion. Escalate if assumptions fail.'],
 ['Do thickness differences follow individual pipes or appraiser technique?',...shared,'Compare part profiles across appraisers. Investigate crossings with a balanced R&R study before changing the process.'],
 ['Which part and appraiser combinations have unusually wide spread?',...shared,'Keep individual readings. Compare within-cell spread and location on the same scale. Inspect the fixture and repeat any flagged combination under a documented protocol.'],
 ['Could skew or one extreme observation distort the measurement summary?','Sample one consistent product, gauge and method. Keep different nominal thicknesses separate.','Collect independent measurements across the target run. Save IDs and acquisition order separately and paste one numeric reading per row.','Compare paired distances from the median. Trace departures to original records. Symmetry alone does not establish normality.'],
 type,linear,stable]
export function protocol(i,worksheet=false){
 const entry=worksheet&&i===3?[crossed,nested,expanded][document.getElementById('design')?.selectedIndex||0]:(worksheet?tools:studies)[i]
 const [problem,...steps]=entry
 document.getElementById('case').innerHTML='<h3>Problem to solve</h3><p>'+problem+'</p><details><summary>How to conduct the experiment and collect data</summary><ol>'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol><p><b>Data integrity.</b> Record the date, procedure revision, equipment ID, calibration status and units. Keep raw precision and a copy of the original log. Flag missing or unusual results and document deviations. Never replace missing values with zero or discard a reading because it fails a test. Resolve gaps before analysis.</p><p>'+ (worksheet?'Replace example data with your observations using the column order shown below.':'Run study generates simulated observations. Measure one advances one reading. For field data, open Quality tools &amp; worksheets and choose the corresponding analysis.')+'</p></details>'
}
