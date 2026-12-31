(() => {
 'use strict';
 const f=document.getElementById('scale-form'), results=document.getElementById('scale-results'),
 error=document.getElementById('scale-error'),summary=document.getElementById('scale-summary');
 if(!f||!results)return;
 const val=name=>f.elements[name].valueAsNumber, fmt=n=>n.toFixed(2);
 const cuts={10:[97,94,89],11:[97.2,94.3,89.6]};
 const load=day=>{
  const sample=day===2?[[0,0],[100,94],[100,89]]:[[200,194],[100,94],[0,0]];
  sample.forEach((x,i)=>{f.elements['in'+i].value=x[0];f.elements['out'+i].value=x[1]});
  f.elements.step.value='11';f.elements.commit.checked=true;
  render();
 };
 function render(){
  error.hidden=true;results.replaceChildren();results.removeAttribute('data-expected');results.removeAttribute('data-target');summary.textContent='';
  const step=Number(f.elements.step.value), rows=Array.from({length:3},(_,i)=>({id:i+1,input:val('in'+i),actual:val('out'+i),target:cuts[step]?.[i]}));
  if(step===11&&!f.elements.commit.checked){error.textContent='No commitment, no above-median step. Choose V10 or record a hypothetical improvement commitment before evaluating V11.';error.hidden=false;return}
  if(!cuts[step]||!rows.every(r=>[r.input,r.actual].every(Number.isFinite)&&r.input>=0&&r.actual>=0&&r.actual<=r.input)||!rows.some(r=>r.input>0)){
   error.textContent='Enter nonnegative input and good-output tons, actual output no greater than input, and positive total input. A product with no input must have zero good output.';error.hidden=false;return;
  }
  const active=rows.filter(r=>r.input>0).map(r=>({...r,expected:r.input*r.target/100}));
  const input=active.reduce((s,r)=>s+r.input,0),actual=active.reduce((s,r)=>s+r.actual,0),expected=active.reduce((s,r)=>s+r.expected,0);
  summary.textContent='V'+step+' blended target: '+fmt(100*expected/input)+'% · actual yield: '+fmt(100*actual/input)+'% · gap: '+fmt(actual-expected)+' tons ('+fmt(input)+' tons input).';
  results.dataset.expected=String(expected);results.dataset.target=String(100*expected/input);
  active.forEach(r=>{
   const card=document.createElement('section');card.className='dp-card';card.dataset.product=r.id;
   card.innerHTML='<h4>Product '+r.id+' · V'+step+'</h4><p class="dp-value">'+fmt(r.target)+'% target</p><div class="dp-track" aria-hidden="true"><span style="width:'+r.target+'%"></span></div><dl><dt>Input tons</dt><dd>'+fmt(r.input)+'</dd><dt>Expected output</dt><dd>'+fmt(r.expected)+'</dd><dt>Actual good output</dt><dd>'+fmt(r.actual)+'</dd><dt>Actual yield</dt><dd>'+fmt(100*r.actual/r.input)+'%</dd><dt>Gap · tons</dt><dd>'+fmt(r.actual-r.expected)+'</dd></dl>';
   results.append(card);
  });
 }
 f.addEventListener('submit',e=>{e.preventDefault();render()});
 f.addEventListener('reset',()=>setTimeout(render,0));
 f.querySelectorAll('[data-day]').forEach(b=>b.addEventListener('click',()=>load(Number(b.dataset.day))));
 f.elements.step.addEventListener('change',render);f.elements.commit.addEventListener('change',render);
 render();
})();
