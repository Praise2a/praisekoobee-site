import {rules} from '../statistical-engineering-lab/signals.js?v=attr15'
import {table,f} from './ui.js?v=nelson58'
export function stabilityOutput(a,y){
 const panels=[['Individuals',y,1,a.lo,a.c,a.hi,a.I],['Moving Range',a.mr,2,0,a.d,a.upper,a.M]]
 const X=i=>78+570*(i-1)/(y.length-1)
 const text=(x,h,s,anchor='middle',color='#24384a')=>'<text x="'+x+'" y="'+h+'" fill="'+color+'" text-anchor="'+anchor+'">'+s+'</text>'
 const line=(x,h,end,b,color,dash='')=>'<path d="M'+x+' '+h+'L'+end+' '+b+'" stroke="'+color+'" stroke-dasharray="'+dash+'"/>'
 const svg=panels.map(([name,values,start,l,c,u,test],j)=>{
 const top=51+j*233,low=Math.min(l,...values),high=Math.max(u,...values),Y=v=>top+158-140*(v-low)/(high-low||1)
 let s=text(72,top-11,name+' (mm)','start')+'<rect x="72" y="'+top+'" width="582" height="174" fill="white" stroke="#acb6c0"/>'
 const boundary=X(20.5)
 s+=line(boundary,top,boundary,top+174,'#778795','4 4')
 for(let i=0;i<5;i++){
 const v=low+(high-low)*i/4
 if(i&&low===high)break
 s+=line(72,Y(v),654,Y(v),'#e4e9ed')+text(65,Y(v)+4,f(v,5),'end')
 }
 const mid=Math.max(top+22,Math.min(top+152,Y(c)))
 if(a.d>0)[[u,'UCL',Math.min(mid-18,Y(u))],[c,j?'MR̅':'X̄',mid],[l,'LCL',Math.max(mid+18,Y(l))]].forEach(([v,label,h],i)=>{
 const color=i===1?'#168044':'#c53230'
 s+=line(72,Y(v),654,Y(v),color)+line(654,Y(v),664,h,color)+text(668,h+4,label+' = '+f(v,5),'start',color)
 })
 s+='<polyline fill="none" stroke="#2267ac" stroke-width="1.4" points="'+values.map((v,i)=>X(i+start)+','+Y(v)).join(' ')+'"/>'
 let last=-20
 values.forEach((v,i)=>{
 const n=i+start,x=X(n),h=Y(v),hit=test.hits[n]
 const tip='<title>Shift '+n+' · '+f(v,6)+' mm'+(hit?' · Tests '+hit.join(', '):'')+'</title>'
 s+=hit?'<rect x="'+(x-3)+'" y="'+(h-3)+'" width="6" height="6" fill="#cf202b">'+tip+'</rect>':'<circle cx="'+x+'" cy="'+h+'" r="'+(y.length>100?1.6:2.8)+'" fill="#175b9a">'+tip+'</circle>'
 if(hit&&x-last>11){s+=text(x,h-6,hit[0],'middle','#b71723');last=x}
 })
 for(let i=0;i<=8;i++){const n=Math.round(1+i*(y.length-1)/8);s+=text(X(n),top+190,n)}
 return s
 }).join('')
 const results=panels.flatMap(([name,,,,,,test],j)=>rules.slice(0,j?4:8).map((r,i)=>{
 const shifts=test.flags.filter(n=>test.hits[n].includes(i+1))
 return [name,(i+1)+' · '+r,...[true,false].map(base=>shifts.filter(n=>(n<=20)===base).join(', ')||'—')]
 }))
 return '<p>Historical estimates from shifts 1–20 · moving range length = 2 · σ̂ = MR̅ / 1.128 = '+f(a.d/1.128379167,6)+' mm</p>'+
 '<div class="plot spc"><h3>I-MR Chart of Reference Readings</h3><svg role="img" aria-label="I-MR Chart of Reference Readings" viewBox="0 0 790 512">'+text(648,17,'Baseline 1–20  |  Monitoring from 21','end')+svg+text(360,500,'Shift')+'</svg></div>'+
 (a.d?'<p>Green marks the center. Red lines show control limits. The dashed divider follows shift 20. Red squares mark signals. Numbers identify the first failed test where space permits. The table lists every matching window by its ending shift, including windows that cross the divider.</p>':'<p>Zero baseline range. Check gauge resolution and recorded precision. Collect a new baseline before interpreting tests.</p>')+
 table(['Chart','LCL','Center','UCL'],panels.map(([name,,,l,c,u])=>[name,a.d?f(l,6):'—',f(c,6),a.d?f(u,6):'—']))+
 '<h3>Test Results for Special Causes</h3><p>Individuals use Nelson tests 1–8. Moving ranges use tests 1–4. Check range signals first. Additional tests increase false alarm risk.</p>'+
 (a.d?table(['Chart','Test','Baseline shifts','Monitoring shifts'],results):'')+
 '<details><summary>Individual values and moving ranges</summary>'+table(['Shift','Phase','Reading','I tests','MR','MR tests'],y.map((v,i)=>[i+1,i<20?'Baseline':'Monitoring',f(v,6),a.I.hits[i+1]?.join(', ')||'—',i?f(a.mr[i-1],6):'—',a.M.hits[i+1]?.join(', ')||'—']))+'</details>'
}
