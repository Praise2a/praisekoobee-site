/* Instructional incremental cash-flow comparison. Not a PROFIT score or gate. */
(() => {
'use strict';
const root=document.getElementById('decision-guide');
if(!root)return;
const el=id=>root.querySelector('#fg-'+id);
const ids=['a-cost','a-gross','a-opex','b-cost','b-gross','b-opex','years','discount','baseline'];
const money=(n,d=0)=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD',currencyDisplay:'narrowSymbol',minimumFractionDigits:d,maximumFractionDigits:d}).format(n);
const values=()=>Object.fromEntries(ids.map(id=>[id,el(id).valueAsNumber]));
const invalid=()=>ids.some(id=>!el(id).validity.valid || !Number.isFinite(el(id).valueAsNumber));
function result(x,c,v,years,rate){
 const net=x-c;
 let npv=-v;
 for(let t=1;t<=years;t++)npv+=net/Math.pow(1+rate,t);
 return {net,npv,pay:net>0?v/net:null};
}
function clear(){
 for(const id of ['loss','a-net','b-net','a-npv','b-npv','a-pay','b-pay'])el(id).textContent='—';
 for(const ch of ['a','b'])el(ch+'-bar').style.width='0';
 el('decision').textContent='Correct the missing or out-of-range assumptions before comparing options.';
 el('note').textContent='';
}
function update(){
 if(invalid()){
  el('error').textContent='Enter finite non-negative dollar amounts, a whole 1–30-year horizon and a 0–100% discount rate.';clear();return;
 }
 el('error').textContent='';
 const v=values(),years=v.years,rate=v.discount/100;
 const a=result(v['a-gross'],v['a-opex'],v['a-cost'],years,rate);
 const b=result(v['b-gross'],v['b-opex'],v['b-cost'],years,rate);
 el('loss').textContent=money(v.baseline);
 const scale=Math.max(Math.abs(a.npv),Math.abs(b.npv),1);
 for(const [name,r] of [['a',a],['b',b]]){
  el(name+'-net').textContent=money(r.net);
  el(name+'-npv').textContent=money(r.npv,2);
  el(name+'-pay').textContent=r.pay===null?'Not reached (no positive cash flow)':r.pay.toFixed(2)+' years'+(r.pay>years?' (beyond horizon)':'');
  const bar=el(name+'-bar'),width=50*Math.abs(r.npv)/scale;
  bar.style.left=(r.npv>=0?50:50-width)+'%';bar.style.width=width+'%';bar.classList.toggle('negative',r.npv<0);
 }
 const max=Math.max(0,a.npv,b.npv),round=x=>Math.round(x*100);
 const leaders=[['Do nothing',0],['Option A (retrofit)',a.npv],['Option B (replacement)',b.npv]].filter(([,x])=>round(x)===round(max)).map(([name])=>name);
 el('decision').textContent='Financial comparison only: '+(leaders.length>1?leaders.join(' and ')+' tie for the highest NPV.':leaders[0]+' has the highest incremental NPV.')+' The gate committee must still consider all eight problem-impact dimensions, realistic alternatives, implementation and threats.';
 el('note').textContent=(Math.max(v['a-gross'],v['b-gross'])>v.baseline?'One or more gross benefits exceed the entered avoidable-loss estimate; support additional benefits with evidence and avoid double counting. ':'')+'The baseline loss estimate is context only: the NPV is calculated from incremental net cash flows versus doing nothing.';
}
root.addEventListener('input',update);
el('reset').addEventListener('click',()=>{for(const id of ids)el(id).value=el(id).defaultValue;update()});
update();
})();
