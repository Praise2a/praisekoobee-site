import {detect,signalTable} from './signals.js?v=attr15'
import {fmt} from './methods.js?v=spc14'
import {esc} from './plot.js?v=ci13'
const avg=v=>v.reduce((a,b)=>a+b,0)/v.length
export const d2=[0,0,1.128379,1.692569,2.058751,2.325929,2.534413,2.704357,2.847201]
export const d3=[0,0,.852502,.888368,.879808,.864082,.84804,.83321,.81983]
export function control(k,rows,y,size,selected=[1]){
 const single=k===27,sChart=k===29,n=single?1:size
 if(!single&&(!Number.isInteger(n)||n<2||n>(sChart?100:8)))throw Error('Use a whole subgroup size from 2 to '+(sChart?100:8)+'.')
 const v=rows.map((r,i)=>{
  const s=r[y].trim()
  if(!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)||!(Math.abs(+s)<1e50))throw Error('Check reading at row '+(i+1)+'. Preserve time order and resolve missing values.')
  return +s
 })
 if(v.length%n||v.length<2*n)throw Error('Supply at least two complete groups of '+n+'. Current row count is '+v.length+'.')
 const points=[],spreads=[]
 for(let i=0;i<v.length;i+=n){
  const group=v.slice(i,i+n),m=avg(group)
  points.push(m)
  if(single){if(i)spreads.push(Math.abs(v[i]-v[i-1]))}
  else spreads.push(sChart?Math.sqrt(group.reduce((t,x)=>t+(x-m)**2,0)/(n-1)):Math.max(...group)-Math.min(...group))
 }
 const b=avg(spreads),m=avg(points),r=single?2:n
 if(!(b>0))throw Error('No within-sample variation. Check gage resolution and subgroup order before estimating limits.')
 const c=sChart?Math.sqrt(2/(n-1))*Math.exp(jStat.gammaln(n/2)-jStat.gammaln((n-1)/2)):d2[r]
 const sigma=b/c
 function panel(name,values,center,width,offset,positive){
  const lo=positive?Math.max(0,center-width):center-width,hi=center+width
  const tests=positive?selected.filter(id=>id<=4):selected
  return {name,values,center,lo,hi,offset,...detect(values,tests,values.map(()=>center),values.map(()=>width/3),offset)}
 }
 const panels=[panel(single?'Individual Value':'Sample Mean',points,m,3*sigma/Math.sqrt(n),1,false),
 panel(single?'Moving Range':sChart?'Sample StDev':'Sample Range',spreads,b,3*sigma*(sChart?Math.sqrt(1-c*c):d3[r]),single?2:1,true)]
 const count=panels.reduce((t,p)=>t+p.flags.length,0)
 const note=(count?count+' flagged chart point(s). Investigate the variation chart first, then the location chart.':'No signals under the selected tests. This alone cannot establish stability.')+' Limits use all rows, including signals. Verify causes before revising the baseline.'+(points.length<20?' Few plotted points. Treat limits as preliminary.':'')
 return {k,n,sigma,panels,note,selected}
}
export function controlReport({panels,sigma,selected}){
 return '<h3>Control limits</h3><p>Estimated within-process σ = '+fmt(sigma)+'</p><div class="scroll"><table><thead><tr><th>Chart</th><th>Lower limit</th><th>Center</th><th>Upper limit</th><th>Flagged points</th></tr></thead><tbody>'+panels.map(p=>'<tr><td>'+p.name+'</td><td>'+fmt(p.lo)+'</td><td>'+fmt(p.center)+'</td><td>'+fmt(p.hi)+'</td><td>'+(p.flags.join(', ')||'None')+'</td></tr>').join('')+'</tbody></table></div>'+signalTable(panels,selected)
}
export function controlPlot({panels,k},title,color){
 const count=panels[0].values.length,X=i=>100+542*(i-1)/(count-1)
 const h=568+(panels.length-2)*246
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 '+h+'" role="img" aria-label="'+esc(title)+'" font-family="Arial" font-size="13" fill="#223444" text-anchor="middle"><rect width="800" height="'+h+'" fill="white"/><text x="400" y="26" font-size="19">'+esc(title.slice(0,70))+'</text>'
 panels.forEach(({name,values,lo,hi,center,offset,flags,hits},j)=>{
  const top=46+j*246,a=Math.min(lo,...values),b=Math.max(hi,...values),Y=x=>top+184-168*(x-a)/(b-a)
  svg+='<rect x="90" y="'+top+'" width="562" height="200" fill="none" stroke="#728090"/><text transform="translate(22 '+(top+100)+') rotate(-90)">'+name+'</text>'
  for(const [key,x] of [['UCL',hi],['CL',center],['LCL',lo]]){
   const stroke=key==='CL'?'#188047':'#ba3535'
   svg+='<path stroke="'+stroke+'" d="M90 '+Y(x)+'h562"/><text x="660" y="'+(Y(x)+4)+'" text-anchor="start" fill="'+stroke+'">'+key+' = '+fmt(x)+'</text>'
  }
  for(let i=0;i<=4;i++){
   const x=a+(b-a)*i/4
   svg+='<text x="84" y="'+(Y(x)+4)+'" text-anchor="end">'+Number(x.toPrecision(4))+'</text>'
  }
  const ticks=Math.min(9,count)
  for(let i=0;i<ticks;i++){
   const q=1+Math.round(i*(count-1)/(ticks-1))
   svg+='<text x="'+X(q)+'" y="'+(top+219)+'">'+q+'</text>'
  }
  svg+='<polyline fill="none" stroke="'+color+'" points="'+values.map((v,i)=>X(i+offset)+','+Y(v)).join(' ')+'"/>'
  values.forEach((v,i)=>{
   const t=i+offset,x=X(t),y=Y(v),bad=flags.includes(t)
   svg+=(bad?'<rect x="'+(x-4)+'" y="'+(y-4)+'" width="8" height="8" fill="#bd2222">':'<circle cx="'+x+'" cy="'+y+'" r="'+(count>100?2:3.5)+'" fill="'+color+'">')+'<title>'+t+' · '+fmt(v)+(bad?' · Tests '+hits[t].join(', '):'')+'</title>'+(bad?'</rect>':'</circle>')
  })
 })
 return svg+'<text x="370" y="'+(h-30)+'">'+(k===27?'Observation':'Subgroup')+'</text><text x="400" y="'+(h-9)+'" fill="#ad2525">Red squares indicate special-cause signals</text></svg>'
}
