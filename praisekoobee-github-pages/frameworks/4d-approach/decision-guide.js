(() => {
 'use strict';
 const root=document.getElementById('capital-review'); if(!root)return;
 const phases=[["Discover", "Confirm the baseline and identify gaps.", "Executive sponsor accepts the baseline and gap register.", ["Original requirements and budget reviewed", "Current operating model understood", "Regulatory, technology and workflow changes recorded", "Department leaders consulted individually"]], ["Design", "Validate what the users actually need.", "Each user group validates its requirements; department leads sign off individually.", ["Department and room-type workshops completed", "Current workflows mapped and needs derived from tasks", "Enterprise standards and supportability checked", "Requirements validated with each user group"]], ["Decide", "Reconcile trade-offs and approved funding.", "Priorities approved, budget reconciled, recommendations endorsed and logged.", ["Safety, regulatory, dependency and opening-day priorities reviewed", "Validated program cost reconciled to approved funding", "Competing departmental requests worked into a recommendation", "Governance recommendation and decision log prepared"]], ["Deliver", "Carry the validated program to readiness.", "End users, not the project team, confirm readiness.", ["Procurement and installation coordinated with construction turnover", "Training and competency sign-off completed", "Commissioning and defect closeout reviewed", "Evidence prepared for end-user readiness confirmation"]]];
 let current=0; const state=phases.map(p=>p[3].map(()=>false));
 const find=id=>document.getElementById(id);
 function status(){
  const p=phases[current], gaps=p[3].filter((_,i)=>!state[current][i]);
  find('capital-gaps').replaceChildren(...gaps.map(v=>{const li=document.createElement('li');li.textContent=v;return li;}));
  find('capital-status').textContent=gaps.length?'Evidence review incomplete. Review the missing items before seeking sign-off.':'All listed evidence marked reviewed. Seek the published named gate sign-off; this is not approval.';
 }
 function select(i){
  current=i;const p=phases[i];root.querySelectorAll('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stage===i)));
  find('capital-phase-label').textContent='Phase '+(i+1)+' of 4';find('capital-phase-title').textContent=p[0];find('capital-phase-purpose').textContent=p[1];find('capital-next').textContent=p[2];
  const field=find('capital-evidence');field.querySelectorAll('label').forEach(e=>e.remove());
  p[3].forEach((txt,j)=>{const lab=document.createElement('label'),input=document.createElement('input'),span=document.createElement('span');input.type='checkbox';input.dataset.evidence=j;input.checked=state[i][j];span.textContent=txt;lab.append(input,span);field.append(lab);});
  status();
 }
 root.addEventListener('click',event=>{const b=event.target.closest('button[data-stage]');if(b)select(+b.dataset.stage);if(event.target.closest('#capital-reset')){state.forEach(row=>row.fill(false));select(0);}});
 root.addEventListener('change',event=>{const input=event.target;if(input.matches('[data-evidence]')){state[current][+input.dataset.evidence]=input.checked;status();}});
 select(0);
})();