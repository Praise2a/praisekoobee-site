import {esc,plot,pct,f} from './ui.js'
import {binCI} from './quality.js'
import {avg,seq} from './studies.js'

// Horizontal intervals leave room for names and avoid connecting categorical observations.
export function intervals({results,N,R,known},level=.95,repeat=true,standard=true,together=true){
 const keys=[]
 if(repeat&&R>1)keys.push(1)
 if(standard&&known)keys.push(2)
 if(!keys.length)return ''
 const names=['','Within appraiser','Against standard'],colors=['','#096c68','#a74710']
 function chart(series){
  const title=series.map(j=>names[j]).join(' · '),step=series.length*24+26,H=results.length*step+43
  let body=seq(5,i=>'<path stroke="#ccdce2" d="M'+(15+i*104)+' 24V'+H+'"/><text x="'+(15+i*104)+'" y="16" text-anchor="middle">'+25*i+'%</text>').join('')
  results.forEach((row,i)=>{
   const y=40+step*i
   body+='<text x="15" y="'+y+'">'+esc(row[0].slice(0,45))+'</text>'
   series.forEach((j,k)=>{
    const hits=row[j],v=hits/N,[lo,hi]=binCI(hits,N,level),x=n=>15+416*n
    body+='<g transform="translate(0 '+(y+15+k*24)+')" stroke="'+colors[j]+'"><title>'+esc(row[0])+' · '+names[j]+' · '+hits+'/'+N+' · '+pct(lo)+' – '+pct(hi)+'</title><path stroke-width="2" d="M'+x(lo)+' -5v10m0 -5H'+x(hi)+'m0 -5v10"/><circle cx="'+x(v)+'" r="5" fill="'+colors[j]+'"/><text stroke="none" x="442" y="4">'+pct(v)+'</text></g>'
   })
  })
  return '<div class="plot"><h3>'+title+'</h3><div class="legend">'+series.map(j=>'<span style="color:'+colors[j]+'">● '+names[j]+'</span>').join(' ')+'</div><svg role="img" aria-label="'+title+'" viewBox="0 0 500 '+H+'">'+body+'</svg></div>'
 }
 return (together?chart(keys):keys.map(j=>chart([j])).join(''))+'<p>Bars show '+pct(level)+' exact binomial intervals. A sample counts only when all applicable ratings agree. The final row combines every appraiser. Wide intervals suggest collecting more independent samples.</p>'
}

export function diagnostics(k,rows,P,ops,R,names,variances,total,g,tol){
 const categories=['Total R&R',...names],vs=[g,...variances]
 let out='<h3>Components of variation</h3><p>Compare measurement error with part variation and the tolerance width. Total R&R includes all non-part terms.</p>'
 const measures=[v=>100*v/total,v=>100*Math.sqrt(v/total),v=>600*Math.sqrt(v)/tol]
 const max=Math.max(100,...vs.flatMap(v=>measures.map(fn=>fn(v))))
 const series=['Contribution','Study variation','Tolerance']
 const percent=x=>x>0&&x<.01?'&lt;0.01%':x.toFixed(x>0&&x<.1?2:1)+'%'
 out+='<div class="plot variation" role="group" aria-label="Components of variation">'+
  '<div class="variation-key">'+series.map((label,j)=>`<span class="series-${j}">${label}</span>`).join('')+'</div>'+
  categories.map((name,i)=>`<div class="variation-group"><strong>${esc(name)}</strong><div>${measures.map((fn,j)=>{
   const x=fn(vs[i])
   return `<div class="variation-row series-${j}"><span style="width:${100*x/max}%"><i></i></span><span aria-label="${series[j]} ${x.toFixed(3)}%">${percent(x)}</span></div>`
  }).join('')}</div></div>`).join('')+'</div>'
 const stations=[...new Set(rows.map(t=>t.station||0))].sort((a,b)=>a-b)
 const stationMeans=[]
 for(const station of stations){
  const key=k===6?' · Station '+(station+1):''
  const cells=ops.map((_,j)=>seq(P,i=>rows.filter(t=>t.i===i&&t.j===j&&(t.station||0)===station).map(t=>t.y)))
  const means=cells.map(group=>group.map(avg)),ranges=cells.map(group=>group.map(a=>Math.max(...a)-Math.min(...a)))
  const rb=avg(ranges.flat()),center=avg(means.flat()),upper=rb*[0,0,3.267,2.574,2.282,2.114][R],delta=rb*[0,0,1.88,1.023,.729,.577][R]
  const labels=seq(P,i=>(k===5?'Lot ':'P')+(i+1))
  const limits=(mid,d)=>[mid-d,mid,mid+d]
  const control=(title,series,limits)=>plot(title+key,series,labels,ops,limits)+'<p>LCL / center / UCL · '+limits.map(v=>f(v)).join(' / ')+' mm · '+series.flat().filter(v=>v<limits[0]||v>limits[2]).length+' points outside limits.</p>'
  out+=control('R chart by operator',ranges,[0,rb,upper])+control('X̄ chart by operator',means,limits(center,delta))+'<p>Check unusually large ranges first. Part means outside the X̄ limits can indicate useful discrimination between parts.</p>'
  const grouped=k===5?cells.flat():seq(P,i=>cells.flatMap(a=>a[i]))
  const dots=(name,groups,labels)=>plot(name+key,seq(groups[0].length,i=>groups.map(a=>a[i])),labels,[],[],true)
  out+=dots('Measurements by part · mm',grouped,k===5?ops.flatMap((_,i)=>seq(P,n=>(i+1)+'/'+(n+1))):labels)
  out+=dots('Measurements by operator · mm',cells.map(a=>a.flat()),ops.map((_,j)=>'Op '+(j+1)))
  out+='<p>'+ops.map((name,j)=>'Op '+(j+1)+' · '+esc(name)).join(' / ')+(k===5?'. Each lot belongs to one operator. Part labels show operator/lot.':'')+'</p>'
  if(k===6)out+=plot('Part × operator'+key,means,labels,ops)
  stationMeans.push(means.map(avg))
  if(k===0){
   const d2=[0,0,1.128,1.693,2.059,2.326][R]
   out+=plot('EMP · main effects by operator',stationMeans,ops.map((_,j)=>'Op '+(j+1)),[],limits(center,3*rb/d2/Math.sqrt(P*R)))+
    plot('EMP · mean ranges by operator',[ranges.map(avg)],ops.map((_,j)=>'Op '+(j+1)),[],[Math.max(0,rb-(upper-rb)/Math.sqrt(P)),rb,rb+(upper-rb)/Math.sqrt(P)])+
    '<p>Compare operator averages for offsets and mean ranges for differences in consistency. Dashed lines use approximate three-sigma limits under common repeatability and no operator effect. Inspect part × operator interaction before attributing a shift to bias.</p>'
  }
 }
 if(k===6)out+=plot('Operator × station · mm',stationMeans,ops.map((_,j)=>'Op '+(j+1)),stations.map(j=>'Station '+(j+1)))+plot('Part × station · mm',stations.map(j=>seq(P,i=>avg(rows.filter(t=>t.i===i&&(t.station||0)===j).map(t=>t.y)))),seq(P,i=>'P'+(i+1)),stations.map(j=>'Station '+(j+1)))
 return out
}
