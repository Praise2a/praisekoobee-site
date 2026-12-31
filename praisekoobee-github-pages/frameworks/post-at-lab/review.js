(()=>{
 const card=document.querySelector('.kpi-demo');
 const readings=[86,87,88,87.5,89,89.5,88,88.6];
 const weeks=card.querySelector('.kd-weeks');
 const points=card.querySelector('#kd-points');
 const tabs=card.querySelector('.kd-tabs');
 function select(group,i){
   Array.from(group.children).forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
 }
 function week(i){
   select(weeks,i);
   const review=i>0 && readings[i]<90 && readings[i-1]<90;
   card.querySelector('.kd-read strong').textContent=readings[i].toFixed(1)+'%';
   card.querySelector('.kd-read span').textContent='Week '+(i+1);
   card.querySelector('.kd-read b').textContent=review?'Review due':'Monitor';
   card.querySelector('.kd-info div:last-child p').textContent=review?
    'Two consecutive weeks below 90% trigger a delay review. Assign corrective actions and check first-pass yield.':
    'Check next week’s reading. Two consecutive weeks below 90% trigger a review. Track first-pass yield alongside uptime.';
   Array.from(points.children).forEach((dot,j)=>{
     dot.setAttribute('r',j===i?6:4);
     dot.setAttribute('fill',j===i?'#ffd18a':'#69e2ca');
   });
 }
 readings.forEach((v,i)=>{
   const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
   dot.setAttribute('cx',22.5+45*i);
   dot.setAttribute('cy',15+(90-v)*20);
   points.append(dot);
   const b=document.createElement('button');
   b.type='button';b.textContent='W'+(i+1);
   b.setAttribute('aria-label','Week '+(i+1)+', '+v+'%');
   b.onclick=()=>week(i);weeks.append(b);
 });
 week(7);
 Array.from(tabs.children).forEach((b,i)=>b.onclick=()=>{
   select(tabs,i);
   card.querySelectorAll('.kd-info>div').forEach((el,j)=>el.hidden=i!==j);
 });
 for(const group of [weeks,tabs])group.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();
   const buttons=Array.from(group.children);
   const next=buttons[(buttons.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length];
   next.focus();next.click();
 };
})();
