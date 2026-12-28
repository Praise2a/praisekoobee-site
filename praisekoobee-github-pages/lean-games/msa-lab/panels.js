import {esc,f} from './ui.js?v=nelson58'
import {avg} from './studies.js?v=nelson58'
const text=(x,y,t,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+esc(String(t))+'</text>'
const line=(x,y,x2,y2,c='#ddd')=>'<path stroke="'+c+'" d="M'+x+' '+y+'L'+x2+' '+y2+'"/>'
const panel=(title,body,w=740)=>'<div class="plot"><h3>'+esc(title)+'</h3><svg role="img" aria-label="'+esc(title)+'" viewBox="0 0 '+w+' 285">'+body+'</svg></div>'
export function variation(labels,values,measures,max){
 const top=Math.ceil(max/20)*20,colors=['#2878b5','#bd4437','#259566']
 let body=''
 for(let i=0;i<=5;i++)body+=line(58,235-39*i,724,235-39*i)+text(50,239-39*i,+(top*i/5).toPrecision(5),'end')
 ;['%Contribution','%Study Var','%Tolerance'].forEach((s,j)=>{
  body+='<rect x="'+(140+j*160)+'" y="8" width="13" height="13" fill="'+colors[j]+'"/>'+text(158+j*160,19,s,'start')
 })
 values.forEach((v,i)=>{
  const x=140+i*165
  body+=text(x,255,labels[i])
  measures.forEach((op,j)=>{
   const value=op(v),h=195*value/top
   body+='<rect x="'+(x-48+j*32)+'" y="'+(235-h)+'" width="31" height="'+h+'" fill="'+colors[j]+'"><title>'+esc(labels[i])+' · '+f(value,3)+'%</title></rect>'
  })
 })
 return panel('Components of Variation',body)
}
export function byOperator(title,groups,labels,ops,limits){
 const width=Math.max(575,ops.length*105),w=width+210,n=labels.length
 const span=[...groups.flat(),...limits],lo=Math.min(...span),hi=Math.max(...span)
 const X=(j,i)=>78+(j+(i+.5)/n)*width/ops.length
 const Y=v=>hi===lo?140:230-(v-lo)*180/(hi-lo)
 let body=''
 for(let j=0;j<=(hi===lo?0:4);j++){
  const v=lo+(hi-lo)*j/4
  body+=line(78,Y(v),78+width,Y(v))+text(70,Y(v)+4,f(v,5),'end')
 }
 let last=18
 for(const j of [2,1,0]){
  const y=Y(limits[j]);last=Math.max(last+15,y+4)
  body+=line(78,y,width+78,y,j===1?'#20814b':'#b22b28')+text(width+84,last,['LCL','CL','UCL'][j]+' = '+f(limits[j],5),'start')
 }
 groups.forEach((g,j)=>{
  body+=text(X(j,(n-1)/2),20,ops[j].slice(0,14))
  if(j)body+=line(X(j,-.5),31,X(j,-.5),235,'#999')
  body+='<polyline fill="none" stroke="#0c64ab" points="'+g.map((v,i)=>X(j,i)+','+Y(v)).join(' ')+'"/>'
  g.forEach((v,i)=>{
   const flag=v<limits[0]||v>limits[2],x=X(j,i),y=Y(v)
   if(i%Math.ceil(ops.length*n/14)===0)body+=text(x,250,labels[i])
   const tip='<title>'+esc(ops[j])+' · '+esc(labels[i])+' · '+f(v,6)+'</title>'
   body+=flag?text(x,y-6,'1')+'<rect x="'+(x-3)+'" y="'+(y-3)+'" width="6" height="6" fill="#bd2727">'+tip+'</rect>':'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#075992">'+tip+'</circle>'
  })
 })
 return panel(title,body+text(78+width/2,274,'Part within operator panel'),w)
}
export function valuesPlot(name,groups,labels){
 const data=groups.flat(),a=Math.min(...data),b=Math.max(...data)
 const X=i=>85+625*(i+.5)/groups.length,Y=v=>a===b?130:230-190*(v-a)/(b-a)
 let body=''
 for(let j=0;j<=(a===b?0:4);j++){
  const v=a+(b-a)*j/4
  body+=line(85,Y(v),710,Y(v))+text(78,Y(v)+4,f(v,5),'end')
 }
 groups.forEach((g,i)=>{
  const x=X(i)
  if(i%Math.ceil(groups.length/12)===0)body+=text(x,254,labels[i])
  for(const v of g)body+='<circle cx="'+x+'" cy="'+Y(v)+'" r="2.7" fill="#145fa6" fill-opacity=".65"><title>'+esc(labels[i])+' · '+f(v,6)+'</title></circle>'
 })
 body+='<polyline fill="none" stroke="#222" stroke-width="1.4" points="'+groups.map((g,i)=>X(i)+','+Y(avg(g))).join(' ')+'"/>'
 groups.forEach((g,i)=>{body+='<rect x="'+(X(i)-3)+'" y="'+(Y(avg(g))-3)+'" width="6" height="6"><title>Mean '+f(avg(g),6)+'</title></rect>'})
 return panel(name,body+text(390,18,'● Individual readings    ■ Group means'))
}
