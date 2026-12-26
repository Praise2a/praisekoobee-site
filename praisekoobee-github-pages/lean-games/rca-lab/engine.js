// Synthetic production cases. A unit is a distinct inspected opportunity.
const cases=[
['Weld integrity','welder','Seam indications exceed the acceptance limit on line 2. Two lots reached the customer.','tubes','UT rejects','after an electrode change','before the change',86,325,
 'The operator heard the squeeze stand chatter under load. Both shifts reported the same symptom.','The force trace sags during the weld. A regulator overhaul was deferred.','Reference pieces pass repeatability checks. Matched coils reproduce the pattern on both shifts.',
 ['Squeeze pressure drift','High carbon heat','Night crew settings'],['Rebuild regulator and verify force under load','Restrict incoming heats','Repeat shift training'],
 'Release checks used the setpoint rather than the measured force.','Verify actual force and interlock release against the approved range.','Hold suspect lots, trace shipments and arrange qualified reinspection.'],
['Yield loss','saw','End trim exceeds the routing allowance on the heavy-wall family.','cuts','excess trim','after diameter changes','on repeat runs',112,88,
 'Both crews see extra trim on the first run after a size change.','Recipe history shows the old trim offset remained active after the new diameter loaded.','Laser length and tape agree. Incoming stock lengths overlap across groups.',
 ['Wrong diameter offset retained','Short incoming stock','Laser drift'],['Reset and validate offsets at each recipe change','Buy longer stock','Replace length sensor'],
 'The first-off sheet checks finished length but omits trim loss.','Require first-off trim reconciliation and recipe confirmation.','Segregate affected cuts and check trim against the routing allowance.'],
['Customer returns','inspection','Bundle labels identify the wrong traceability heat after split orders.','bundles','heat mismatches','on split orders','on single orders',64,620,
 'Dispatch reports duplicate labels after a split order is reopened.','The print queue reuses the parent heat when the child order has no refreshed key.','Independent barcode readers decode the same heat. Physical tags are legible.',
 ['Parent heat cached on split','Damaged barcode reader','Illegible label stock'],['Bind each print to the child order heat','Replace scanners','Upgrade label stock'],
 'Packers scanned the label twice without checking the physical tag.','Block dispatch on independent heat-to-order mismatch.','Stop dispatch, identify affected customers and reconcile physical heat tags.'],
['Equipment trips','forming','The forming drive trips on extended production runs.','run windows','thermal trips','above 45 minutes','below 45 minutes',72,1240,
 'Trips occur after thermal soak even with a different operator and coil supplier.','Cooling differential pressure climbed after the filter service interval was extended.','Independent temperature readings confirm the rise. Motor current stays inside the normal band.',
 ['Restricted cooling filter','Excess drive current','Faulty temperature channel'],['Restore cooling flow and set a differential-pressure service limit','Replace drive motor','Replace temperature sensor'],
 'Shift rounds did not record filter differential pressure.','Alarm on rising filter restriction and assign a response owner.','Keep the unit offline for qualified maintenance review and identify exposed production.'],
['Dimensional variation','lathe','Thread pitch diameter exceeds the drawing tolerance on the second cell.','couplings','oversize threads','late in tool life','early in tool life',95,115,
 'The thread check tightens as the insert approaches the end of its counter.','Tool history shows the counter resets when the job restarts, even with the same insert.','Two calibrated gauges agree. Material lots show the same early and late pattern.',
 ['Insert life counter resets','Ring gauge bias','Hardness variation'],['Track accumulated cuts by insert ID','Replace ring gauges','Narrow hardness band'],
 'Only the first piece was checked after restart.','Verify pitch diameter at defined wear intervals and hold overdue checks.','Hold product since last accepted measurement and inspect to the drawing.'],
['Energy intensity','annealer','Furnace energy per tonne exceeds the grade-specific operating target.','production hours','over-target hours','following standby','during steady runs',105,260,
 'Operators see the exhaust damper remain open after standby.','The controller log shows the standby command persists after the run signal.','A portable meter confirms usage. Like-for-like comparisons hold grade and throughput constant.',
 ['Standby damper command persists','Meter scaling error','Heavy product mix'],['Correct and qualify the standby transition logic','Recalibrate energy meters','Change the production mix'],
 'Monthly averages conceal start-up losses.','Trend energy per tonne by grade and operating state with a response limit.','Flag affected campaigns and restrict restarts pending an authorized engineering review.'],
['Safety near misses','coil','Camera review identified pedestrian incursions into a restricted transfer zone. No injury was reported.','simulated crossings','zone incursions','at the temporary route','at the permanent route',48,0,
 'The workforce representative reports that the temporary walkway ends at a blind corner.','Change records show a barrier was moved during construction without a revised traffic plan.','A second observer confirms the video coding. Lighting and shift timing are comparable.',
 ['Unprotected temporary walkway','Low lighting','New crew assignment'],['Engineer physical separation and review the traffic plan','Increase lighting','Repeat induction'],
 'The route change bypassed the pre-use safety review.','Require documented EHS authorization and a barrier audit before route release.','Suspend transfers, isolate the area and escalate to the authorized safety team.'],
['Production constraint','plant','Dispatch misses the hourly schedule while finished pipe waits upstream of packing.','hourly windows','schedule misses','with mixed bundles','with uniform bundles',123,410,
 'Packing waits for a shared strapping cart during mixed campaigns.','Time stamps show the cart is assigned to two stations at the same time.','Scanner timestamps agree with observations. Upstream mill speeds are comparable.',
 ['Shared cart scheduling conflict','Low upstream speed','Scanning delays'],['Reserve cart capacity and sequence bundle changes','Increase upstream speed','Replace dispatch scanners'],
 'The board showed total output but hid queue age.','Monitor queue age by station and escalate blocked transfers.','Protect priority orders and reconcile the queue with dispatch.']
].map(([name,cam,issue,unit,defect,is,isnt,count,loss,voice,log,check,causes,fixes,escape,detect,contain],i)=>({name,cam,issue,unit,defect,is,isnt,count,loss,voice,log,check,causes,fixes,escape,detect,contain,id:'NL-'+String(101+i),safe:i===6}))
const stages=['Define','Contain','Evidence','Root cause','Correct','Verify','Control','Case file']
const methods=['8D','A3','DMAIC','PDCA']
const phases=[
 ['D0–D2','D3','D4','D4','D5','D6','D7','D8'],
 ['Background','Current condition','Current condition','Cause analysis','Countermeasures','Results','Follow-up','Review'],
 ['Define','Measure','Measure','Analyze','Improve','Improve','Control','Handover'],
 ['Plan','Plan','Plan','Plan','Do','Check','Act','Review']]
const branches=['People','Machine','Method','Material','Measurement','Environment']
const forms={
 '8D':[
 ['D0 · Plan and emergency response','Trigger / complaint reference','Urgency, exposure and immediate response','Customer notification and deadline'],
 ['D1 · Build the team','Sponsor / champion','Team leader','Cross-functional members, roles and authority'],
 ['D2 · Describe the problem','Problem statement','Scope and exclusions','Customer requirement / specification','Baseline source and period'],
 ['D3 · Interim containment','Containment boundary and affected quantities','Disposition and traceability','Containment owner / date','Verification and removal criteria'],
 ['D4 · Verify causes','Occurrence mechanism and evidence','Escape point and evidence','Systemic cause and evidence','Rejected hypotheses and rationale'],
 ['D5 · Choose permanent actions','Options and selection rationale','Occurrence action','Escape action','Risks, validation plan and approvals'],
 ['D6 · Implement and validate','Implementation record and effective date','Validation results and acceptance criteria','Containment removal authorization'],
 ['D7 · Prevent recurrence','PFMEA / control plan revisions','Work instructions and training','Horizontal deployment and audit date'],
 ['D8 · Recognize and close','Lessons learned','Team recognition','Customer concurrence / closure reference','Open risks and follow-up']],
 'A3':[['1 · Background','Business need'],['2 · Current condition','Observed gap'],['3 · Target condition','Measurable goal and date'],['4 · Cause analysis','Mechanism and evidence'],['5 · Countermeasures','Actions and rationale'],['6 · Implementation plan','Who, what and when'],['7 · Check results','Actual versus target'],['8 · Follow-up','Standardization and next check']],
 'DMAIC':[['Define · Project charter','Business case','Problem statement','SMART goal','Scope in / out','Voice of customer and CTQs','Sponsor, belt and team','Milestones and resources','Suppliers, inputs, process, outputs, customers'],['Measure','Operational definition and unit','Sampling plan and data sources','Measurement system assessment','Baseline capability and cost of poor quality'],['Analyze','Stratification and Pareto findings','Candidate causes and test design','Verified causes / evidence','Assumptions and limitations'],['Improve','Alternatives and decision criteria','Pilot design and implementation','Risk assessment and change approval','Results and financial impact'],['Control','Monitoring and reaction plan','Ownership transfer and training','Finance validation','Sustainment audit and closure']].map(a=>a.concat(['Gate decision / open items','Reviewer and review date'])),
 'PDCA':[['Plan','Problem and baseline','Aim and prediction','Proposed change','Measures, sample and schedule'],['Do','Owner and start date','Trial conditions','Observations and deviations'],['Check','Actual results','Expected versus actual','Unintended consequences'],['Act','Adopt, adapt or abandon','Standard work and ownership','Next cycle and due date']],
 '5W2H':[['Problem definition','What happened?','Where observed?','When did it begin?','Who is affected?','Why does it matter?','How was it detected?','How much / how many?']],
 'Is / Is Not':['What','Where','When','Extent'].map(n=>[n,'Is','Is not','Distinction','Change / timing','Evidence reference']),
 '5 Whys':['Occurrence','Escape','System'].flatMap(t=>Array.from({length:5},(_,i)=>[t+' · Why '+(i+1),'Question','Answer / causal link','Evidence ID or verification needed'])),
 '6M fishbone':branches.map(b=>[b,'Candidate causes','Supporting or contradicting evidence','Test and disposition']),
 'CAPA':['Finding / source','Correction or containment','Root cause / evidence','Action type','Action description','Risk / priority','Owner','Due date','Status','Completion date','Implementation evidence','Effectiveness criteria','Review date and result','Residual risk','Verified by','Closure approval / date'],
 'Control plan':['Process step / number','Equipment / tooling','Characteristic ID','Product characteristic','Process characteristic','Special classification','Requirement / tolerance','Measurement method','Sample size','Frequency','Control method / record','Responsible role','Reaction, isolation and escalation','Restart authority'],
 'Benefits':[['Financial validation','Baseline period and volume','Cost basis / source','Expected annual volume','Gross avoided cost','Recurring cost','One-time implementation expense','Net benefit and assumptions','Finance reviewer / sign-off date']]
}
const meta=['Organization / site','Document number','Revision','Date','Process / product','Customer / order','Prepared by','Team leader','Reviewer','Approval reference / date','Revision history']
function fresh(c){return {step:0,seen:[],attempts:[],runs:[],actions:[],spent:0,hold:false,proven:false,fixed:false,verified:false,closed:false,notes:{},fields:{},rows:{CAPA:1,'Control plan':1},meta:{'Organization / site':'Northline Steel & Tube · simulation','Document number':c.id,'Process / product':c.name,Revision:'01'},doc:'8D',feedback:''}}
