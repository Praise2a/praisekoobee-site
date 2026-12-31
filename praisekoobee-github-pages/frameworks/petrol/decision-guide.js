/* Owner review practice only: no quantitative scoring, no authority to approve. */
(() => {
'use strict';
const root=document.getElementById('decision-guide');if(!root)return;
const el=id=>root.querySelector('#fg-'+id);
const states=Array.from(root.querySelectorAll('.fg-state'));
const names={pending:'Needs evidence',ready:'Evidence reviewed',constraint:'Constraint: plan required',mitigated:'Mitigation documented; gate review required'};
const money=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',currencyDisplay:'narrowSymbol',minimumFractionDigits:0,maximumFractionDigits:2}).format(n);
const percent=x=>(x>0?'+':x<0?'−':'')+Math.abs(x).toFixed(2)+'%';
function update(){
 const status=states.map((s,i)=>{s.closest('.fg-check').dataset.status=s.value;el('tag-'+i).textContent=names[s.value];return s.value});
 const reviewed=status.filter(s=>s==='ready'||s==='mitigated').length,mitigated=status.filter(s=>s==='mitigated').length,blocked=status.filter(s=>s==='constraint').length;
 el('count').textContent=reviewed+' of 6 dimensions reviewed without an unresolved constraint'+(mitigated?' ('+mitigated+' documented mitigation '+(mitigated===1?'requires':'require')+' gate review)':'');
 el('progress').style.width=(reviewed*100/6)+'%';
 const central=el('central').valueAsNumber,low=el('low').valueAsNumber,high=el('high').valueAsNumber;
 const valid=['central','low','high'].every(id=>el(id).validity.valid&&Number.isFinite(el(id).valueAsNumber))&&low<=central&&central<=high;
 let band=false;
 if(!valid){
  el('error').textContent='Enter a positive central estimate and non-negative low and high values ordered low ≤ central ≤ high.';
  for(const id of ['g1','g2','deviation','range'])el(id).textContent='—';
  el('actual').style.width='0';
 }else{
  el('error').textContent='';
  const l=(low-central)/central*100,h=(high-central)/central*100;
  band=low>=central*.9-1e-8&&high<=central*1.1+1e-8;
  el('g1').textContent=money(.5*central)+' – '+money(1.5*central);
  el('g2').textContent=money(.9*central)+' – '+money(1.1*central);
  el('deviation').textContent=percent(l)+' / '+percent(h);
  el('range').textContent=band?'Entered deterministic bounds lie within the illustrative ±10% G2 band; confidence still needs evidence.':'Entered deterministic bounds extend beyond the illustrative ±10% G2 band. Tighten and validate assumptions.';
  const clamp=x=>Math.min(100,Math.max(0,x+50));
  el('actual').style.left=clamp(l)+'%';el('actual').style.width=(clamp(h)-clamp(l))+'%';
 }
 const blockers=[];
 if(!valid)blockers.push('invalid savings inputs');
 else if(!band)blockers.push('savings range outside target band');
 if(blocked)blockers.push(blocked+' unresolved constraint'+(blocked===1?'':'s'));
 if(status.includes('pending'))blockers.push(status.filter(s=>s==='pending').length+' dimension(s) needing evidence');
 el('decision').textContent=blockers.length?'Replan or gather evidence before presenting this exercise as ready: '+blockers.join('; ')+'. No gate decision has been made.':'Evidence review and illustrative range are ready to discuss at G2'+(mitigated?', subject to review of documented mitigations':'')+'. The actual go/no-go and CAPEX decision remain the gate committee’s responsibility.';
}
root.addEventListener('input',update);
root.addEventListener('change',update);
el('preset').addEventListener('click',()=>{['ready','pending','ready','mitigated','constraint','ready'].forEach((x,i)=>states[i].value=x);['central','low','high'].forEach(id=>el(id).value=el(id).defaultValue);update()});
el('reset').addEventListener('click',()=>{states.forEach(s=>s.value='pending');['central','low','high'].forEach(id=>el(id).value=el(id).defaultValue);update()});
update();
})();
