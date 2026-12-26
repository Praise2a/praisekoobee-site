// Fictional training cases. Times represent modeled lost capacity only.
export const drills=[
 ['Forklift near miss','Dispatch crossing','A picker steps into a reversing lane. Nobody is hurt.','Stop traffic and separate people from vehicles. Report the near miss.','Ask the driver to sound the horn and finish the load.','A stack blocks the marked walkway and forces a detour.','Logistics · clear and barricade the pedestrian route.','Record driver error and leave the layout unchanged.','Traffic lead verifies separation and clear sight lines.','The driver has returned to the cab.',.75],
 ['Fire evacuation','Welder bay','The fire alarm sounds. Smoke is visible near a cabinet.','Follow the emergency plan, evacuate, report to muster and account for people.','Wait for a second alarm before notifying the crew.','The muster list excludes a visiting technician.','Incident command · reconcile the visitor register and report anyone missing to responders.','Use employee headcount alone.','Incident command confirms accountability and all-clear. Authorized personnel release equipment.','The siren stopped and the shift lead wants to resume.',2],
 ['Suspended coil','Coil store','The travel path crosses an open contractor route.','Keep everyone clear and alert the lift supervisor to halt the operation safely.','Allow pedestrians to pass with a spotter.','The exclusion barrier was removed during unloading.','Lifting supervisor · restore controlled access and review the lift plan.','Place a warning in the next shift report only.','Lift supervisor confirms load secured and exclusion controls verified.','The crane operator has acknowledged the radio call.',1],
 ['Guard failure','Cutoff saw','A guard switch fails its functional check.','Hold the machine and refer isolation to authorized staff under site procedures.','Rely on the emergency stop alone.','The switch mounting is loose and the last test was missed.','Maintenance · correct mounting and reinstate documented functional tests.','Reset the warning and defer the test.','Authorized personnel confirm guard tests, isolation release and area clearance.','The replacement switch has arrived.',1.5],
 ['Fume extraction loss','Weld station','Extraction has stopped and fumes are accumulating.','Stop affected work, move clear and alert the designated response team.','Reduce line speed and watch the plume.','The airflow alarm was left disabled after filter work.','Ventilation lead · restore extraction and validate the alarm.','Ask operators to report visible smoke instead.','Qualified staff verify airflow, exposure controls and safe re-entry.','The air looks clear from the aisle.',1],
 ['Hydraulic leak','Forming stand','An operator reports a mist near a pressurized hose.','Keep clear, restrict access and call the authorized response team.','Ask a nearby operator to identify the leak up close.','Inspection records show repeated hose abrasion.','Maintenance · address hose routing and protection under site energy controls.','Replace the hose without investigating the contact point.','Authorized team verifies integrity, cleanup and formal release.','The visible mist has stopped.',1.25],
 ['Contractor isolation','Slitting line','A contractor is waiting to enter for jam clearance. The isolation record is incomplete.','Block access and involve the site isolation authority.','Accept a verbal assurance from the outgoing shift.','The handover omits a stored energy source.','Isolation authority · reconcile energy sources and contractor handover under site procedures.','File the incomplete checklist with a note.','Authorized team documents verified isolation for work, completed work, personnel clearance and controlled release.','The contractor says the task is finished.',1.5],
 ['Electrical fault','Control room','A damaged feeder is reported at the drive cabinet.','Restrict access and refer the fault to qualified electrical personnel.','Continue while the drive display is normal.','A cable entry has no protection against sharp edges.','Electrical lead · correct the damage and protect the cable entry.','Record a nuisance alarm only.','Qualified staff document testing and formal return to service.','The display lights up again.',1.5]
]
export function scenario(day,choice){
 const id=choice>=0?choice:(day-1)%4===0?(day-1)/4:-1
 return drills[id]?id:-1
}
export function panel(r){
 const [title,area,signal,safe,unsafe,evidence,fix,miss,clear,premature]=drills[r.drill]
 const stage=r.stage
 const question=[
  ['Immediate response',signal,safe,unsafe],
  ['Investigate and assign',evidence,fix,miss],
  ['Corrective action underway',fix],
  ['Verify before restart','Which record supports a simulated release?',clear,premature]
 ][stage]
 const button=i=>'<button data-response="'+i+'">'+question[i+2]+'</button>'
 return '<b>DAY '+r.day+' · '+area+' · SIMULATED HOLD</b><h2>'+title+'</h2><p><strong>'+question[0]+'</strong> · '+question[1]+'</p>'+
 (stage===2?'<p>Production stopped for '+r.safety+' h. Verification follows the modeled delay.</p>':(r.day+stage)%2?button(1)+button(0):button(0)+button(1))+
 (r.retry?'<p role="alert">Hold remains. '+[safe,fix,'',clear][stage]+'</p>':'')+
 '<small>Training only. Real releases require qualified personnel and site procedures.</small>'
}
export function record(s){
 const rows=s.log.filter(r=>r.safety)
 if(!rows.length)return ''
 return '<h3>Safety register · '+rows.length+' closed · '+rows.reduce((h,r)=>h+r.safety,0)+' h stopped</h3>'+rows.slice().reverse().map(r=>{
  const d=drills[r.drill]
  return '<details><summary>Day '+r.day+' · '+d[0]+' · '+r.safety+' h · '+r.misses+(r.misses===1?' retry':' retries')+'</summary><p>'+d[5]+'</p><p>'+d[6]+'</p><p>'+d[8]+'</p></details>'
 }).join('')
}
