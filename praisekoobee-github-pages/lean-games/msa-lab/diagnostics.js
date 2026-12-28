import {variation,byOperator,valuesPlot} from './panels.js?v=nelson58'
import {table,esc,plot,pct,f} from './ui.js?v=nelson58'
import {agreementCI as binCI} from './quality.js?v=nelson58'
import {avg,seq} from './studies.js?v=nelson58'

// Appraisers share a common vertical percent scale. The combined estimate is tabulated separately.
export function intervals({results,N,R,known},level=.95,repeat=true,standard=true,together=true){
 const keys=[]
 if(repeat&&R>1)keys.push(1)
 if(standard&&known)keys.push(2)
 if(!keys.length)return ''
 const rows=results.slice(0,-1),names=['','Within Appraisers','Appraiser vs Standard']
 const start=Math.max(0,Math.floor(10*Math.min(...rows.flatMap(row=>keys.map(j=>binCI(row[j],N,level)[0]))))-1)*10
 const Y=v=>244-206*(v*100-start)/(100-start)
 function chart(j){
  const W=Math.max(360,80+rows.length*66),X=i=>55+(i+.5)*(W-75)/rows.length
  let body='<text x="'+W/2+'" y="20" text-anchor="middle">'+names[j]+'</text><rect x="55" y="32" width="'+(W-75)+'" height="218" stroke="#777" fill="white"/>'
  for(let t=100;t>=start;t-=start<30?20:10){
   const y=Y(t/100)
   body+='<path stroke="#ddd" d="M55 '+y+'H'+(W-20)+'"/><text x="48" y="'+(y+4)+'" text-anchor="end">'+t+'</text>'
  }
  rows.forEach((row,i)=>{
   const v=row[j]/N,[lo,hi]=binCI(row[j],N,level),x=X(i)
   body+='<g><title>'+esc(row[0])+' · '+pct(v)+' ('+pct(lo)+', '+pct(hi)+')</title><path stroke="#aa2024" d="M'+x+' '+Y(lo)+'V'+Y(hi)+'"/>'
   for(const y of [Y(lo),Y(hi)])body+='<path stroke="#235679" d="M'+(x-4)+' '+(y-4)+'l8 8m0 -8l-8 8"/>'
   body+='<circle cx="'+x+'" cy="'+Y(v)+'" r="3.5" fill="#005eab"/><text x="'+x+'" y="268" text-anchor="middle">'+esc(row[0].length>9?row[0].slice(0,8)+'…':row[0])+'</text></g>'
  })
  return '<svg role="img" aria-label="'+names[j]+'" viewBox="0 0 '+W+' 300">'+body+'<text transform="translate(14 142) rotate(-90)" text-anchor="middle">Percent</text><text x="'+(W/2)+'" y="292" text-anchor="middle">Appraiser</text></svg>'
 }
 const panel=a=>'<div class="plot"><h3>Assessment Agreement · '+a.map(j=>names[j]).join(' and ')+'</h3><div class="agreement-panels">'+a.map(chart).join('')+'</div><p>● Percent matched　× '+pct(level)+' exact confidence bounds</p></div>'
 return together?panel(keys):keys.map(j=>panel([j])).join('')
}

export function diagnostics(k,rows,P,ops,R,names,variances,total,g,tol){
 const e=k===0?variances[0]:variances.at(-1)
 const categories=['Gage R&R','Repeatability','Reproducibility','Part-To-Part'],vs=[g,e,Math.max(0,g-e),total-g]
 let out='<h3>Components of variation</h3><p>Compare measurement error with part variation and the tolerance width. Total R&R includes all non-part terms.</p>'
 const measures=[v=>100*v/total,v=>100*Math.sqrt(v/total),v=>600*Math.sqrt(v)/tol]
 const max=Math.max(100,...vs.flatMap(v=>measures.map(fn=>fn(v))))
 out+=variation(categories,vs,measures,max)
 const stations=[...new Set(rows.map(t=>t.station||0))].sort((a,b)=>a-b)
 const stationMeans=[]
 for(const station of stations){
  const key=k===6?' · Station '+(station+1):''
  const cells=ops.map((_,j)=>seq(P,i=>rows.filter(t=>t.i===i&&t.j===j&&(t.station||0)===station).map(t=>t.y)))
  const means=cells.map(group=>group.map(avg)),ranges=cells.map(group=>group.map(a=>Math.max(...a)-Math.min(...a)))
  const rb=avg(ranges.flat()),center=avg(means.flat()),upper=rb*[0,0,3.267,2.574,2.282,2.114][R],delta=rb*[0,0,1.88,1.023,.729,.577][R]
  const labels=seq(P,i=>(k===5?'Lot ':'P')+(i+1))
  const limits=(mid,d)=>[mid-d,mid,mid+d]
  const control=(title,series,limits)=>{
   const fails=series.flatMap((values,j)=>values.flatMap((v,i)=>v<limits[0]||v>limits[2]?[[ops[j],labels[i],f(v,6),v>limits[2]?'Above UCL':'Below LCL']]:[]))
   return byOperator(title+key,series,labels,ops,limits)+'<p>LCL / center / UCL · '+limits.map(v=>f(v,6)).join(' / ')+' mm · '+fails.length+' points outside limits.</p>'+
    (fails.length?'<details><summary>Test 1 results · '+title+key+'</summary>'+table(['Appraiser','Part','Value (mm)','Signal'],fails)+'</details>':'')
  }
  out+=control('R chart by operator',ranges,[0,rb,upper])+control('X̄ chart by operator',means,limits(center,delta))+'<p>Test 1 marks points outside the limits. Parts are grouped by appraiser, so chronological runs are not tested here. Check unusually large ranges first. Part means outside the X̄ limits can indicate useful discrimination between parts.</p>'
  const grouped=k===5?cells.flat():seq(P,i=>cells.flatMap(a=>a[i]))
  const dots=(name,groups,labels)=>valuesPlot(name+key,groups,labels)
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
