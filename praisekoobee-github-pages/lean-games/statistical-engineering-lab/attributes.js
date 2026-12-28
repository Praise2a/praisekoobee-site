import {detect,signalTable} from './signals.js?v=attr15'
import {fmt} from './methods.js?v=attr15'
import {esc} from './plot.js?v=ci13'
export function attributes(k,rows,y,x,selected){
 const laney=k>=47
 if(laney)k=k===47?30:33
 const bin=k<32,rate=k===30||k===33,c=k===32
 if(!c&&x===y)throw Error('Select separate count and subgroup size columns.')
 if(rows.length<2)throw Error('Supply at least two inspections.')
 function read(i,j){
  const s=rows[i][j].trim(),v=Number(s)
  if(!s||!Number.isFinite(v)||v<0||v>1e9||(!Number.isInteger(v)&&(j===y||bin)))throw Error('Check row '+(i+1)+'. Use nonnegative whole counts and positive inspection sizes.')
  return v
 }
 const sizes=rows.map((_,i)=>c?1:read(i,x))
 const counts=rows.map((_,i)=>{
  const v=read(i,y)
  if(!sizes[i]||bin&&v>sizes[i])throw Error('Row '+(i+1)+' needs positive exposure and rejected tubes cannot exceed inspected tubes.')
  return v
 })
 const sum=a=>a.reduce((t,v)=>t+v,0),mean=sum(counts)/sum(sizes)
 if(!mean||bin&&mean===1)throw Error('No estimated variation. Review the inspection counts.')
 const values=counts.map((v,i)=>rate?v/sizes[i]:v)
 const center=sizes.map(n=>rate?mean:mean*n)
 const sd=sizes.map(n=>Math.sqrt(mean*(bin?1-mean:1)*(rate?1/n:n)))
 let sigmaZ=1
 if(laney){
  const z=values.map((v,i)=>(v-mean)/sd[i])
  sigmaZ=sum(z.slice(1).map((v,i)=>Math.abs(v-z[i])))/(z.length-1)/1.128
  if(sigmaZ<1e-12)throw Error('All standardized rates are identical. Sigma Z cannot provide useful control limits.')
  sd.forEach((s,i)=>sd[i]=s*sigmaZ)
 }
 const lo=center.map((m,i)=>Math.max(0,m-3*sd[i]))
 const hi=center.map((m,i)=>Math.min(bin?(rate?1:sizes[i]):Infinity,m+3*sd[i]))
 const name=['Fraction rejected','Rejected tubes','Defects','Defects per unit'][k-30]
 const panel={values,center,lo,hi,name,...detect(values,selected,center,sd)}
 const note=(panel.flags.length?'Investigate inspection rows '+panel.flags.join(', ')+'.':'No signals under the selected tests.')+' Limits use all inspections. Check sampling consistency and dispersion before changing the process.'
 const result={panel,selected,mean,sizes,counts,note,k}
 if(laney){
  result.sigmaZ=sigmaZ
  result.summary=rows.length+' samples · Sigma Z = '+sigmaZ.toFixed(4)
  result.html='<h3>Laney '+(bin?'P′':'U′')+' Chart</h3><p>Sigma Z = '+sigmaZ.toFixed(4)+' · '+(sigmaZ>1?'Wider':sigmaZ<1?'Narrower':'Unchanged')+' limits compared with the conventional chart. Check product mix, sampling and time order before attributing the difference to the process.</p>'+attributeReport(result)
 }
 return result
}
export function attributeReport({panel:p,selected,mean,sizes,counts,k}){
 const variable=new Set(sizes).size>1
 return '<h3>'+p.name+'</h3><p>'+(k<32?'Overall fraction rejected':k===32?'Mean defects per audit':'Defects per exposure unit')+' = '+fmt(mean)+(k===31&&!variable?' · Expected rejects per lot = '+fmt(p.center[0]):'')+' · '+(variable?'Limits vary with inspection size':'Constant inspection size')+'</p>'+signalTable([p],selected)+
 '<details><summary>Inspect all point values and control limits</summary><div class="scroll"><table><thead><tr><th>Row</th><th>Count</th><th>Size</th><th>Value</th><th>LCL</th><th>CL</th><th>UCL</th><th>Tests</th></tr></thead><tbody>'+p.values.map((v,i)=>'<tr><td>'+(i+1)+'</td><td>'+counts[i]+'</td><td>'+sizes[i]+'</td><td>'+fmt(v)+'</td><td>'+fmt(p.lo[i])+'</td><td>'+fmt(p.center[i])+'</td><td>'+fmt(p.hi[i])+'</td><td>'+(p.hits[i+1]?.join(', ')||'—')+'</td></tr>').join('')+'</tbody></table></div></details>'
}
 // Minitab labels unequal-size limits using the last subgroup.
export function attributePanel({panel,sizes,k,bin=k===30,axis:editAxis},color,compact=false){
  let svg=''
  function text(x,y,t,size=12,anchor='middle'){svg+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+(compact?size:size+2)+'">'+esc(String(t))+'</text>'}
  const center=['P̄','NP̄','C̄','Ū'][k-30]||'CL'
  const axis=['Proportion','Sample Count','Sample Count','Sample Count per Unit'][k-30]||panel.axis
  const left=compact?82:96,right=compact?448:689,top=compact?67:54,bottom=compact?220:354,n=panel.values.length
  const peak=Math.max(...panel.values,...panel.hi)
  const span=peak-Math.min(...panel.lo,...panel.values)
  const unit=10**Math.floor(Math.log10(span/5))
  let step=[1,2,2.5,5,10].map(v=>v*unit).find(v=>v>=span/5)||10*unit
  let decimals=Math.max(0,Math.ceil(-Math.log10(step))+(String(step/unit).startsWith('2.5')?1:0))
  let base=Math.max(panel.split?-Infinity:0,Math.floor(Math.min(...panel.lo,...panel.values)/step)*step)
  let ticks=Math.ceil((peak-base)/step)
  const limits=editAxis?.(base,base+ticks*step,Math.min(...panel.values,...panel.lo),peak)
  if(limits){
   base=limits[0];ticks=5;step=(limits[1]-base)/ticks
   decimals=Math.min(10,Math.max(1,Math.ceil(-Math.log10(step))+2))
  }
  const X=i=>left+(i+.5)*(right-left)/n
  const Y=v=>bottom-7-(bottom-top-17)*(v-base)/(ticks*step)
  const digits=panel.axis&&!panel.split?2:panel.axis?Math.min(10,Math.max(4,decimals+1)):k===31||k===32?2:peak<.1?5:4
  const format=v=>v!==0&&(Math.abs(v)<10**-digits/2||Math.abs(v)>=10000)?v.toExponential(3):v.toFixed(digits)
  if(compact)text((left+right)/2,54,bin?'P Chart':'U Chart',15)
  svg+='<rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'" fill="white" stroke="#777"/>'
  svg+='<text transform="translate(17 '+(top+bottom)/2+') rotate(-90)">'+axis+'</text>'
  for(let j=0;j<=ticks;j++){
   const v=base+j*step,y=Y(v)
   svg+='<path d="M'+(left-4)+' '+y+'H'+right+'" stroke="#e3e3e3"/>'
   text(left-7,y+4,v.toFixed(Math.min(10,decimals)),12,'end')
  }
  const stride=Math.ceil(n/15)
  for(let i=0;i<n;i+=stride){
   svg+='<path d="M'+X(i)+' '+bottom+'v4" stroke="#777"/>'
   text(X(i),bottom+17,i+1)
  }
  text((left+right)/2,bottom+36,panel.axis?'Observation':'Sample')
  if(new Set(sizes).size>1)svg+='<text x="28" y="'+(bottom+55)+'"  text-anchor="start" font-style="italic">Tests performed with unequal sample sizes.</text>'
  if(panel.split){
   const x=left+panel.split*(right-left)/n
   svg+='<path d="M'+x+' '+top+'V'+bottom+'" stroke="#788696" stroke-dasharray="4 3"/>'
   text((x+left)/2,top-6,'Before');text((right+x)/2,top-6,'After')
  }
  const labels=[panel.hi[n-1],panel.center[n-1],panel.lo[n-1]].map(Y)
  labels[1]=Math.max(top+16,Math.min(bottom-16,labels[1]))
  labels[0]=Math.min(labels[0],labels[1]-16)
  labels[2]=Math.max(labels[2],labels[1]+16)
  ;[panel.hi,panel.center,panel.lo].forEach((arr,j)=>{
   let path='M'+left+' '+Y(arr[0])
   arr.forEach((v,i)=>{path+='V'+Y(v)+'H'+(left+(i+1)*(right-left)/n)})
   svg+='<path d="'+path+'" stroke="'+(j===1?'#258443':'#b31520')+'" fill="none" stroke-width="1.5"/>'
   text(right+6,labels[j]+4,['UCL',center,'LCL'][j]+'='+(arr[n-1]===0?'0':format(arr[n-1])),12,'start')
  })
  svg+='<polyline points="'+panel.values.map((v,i)=>X(i)+','+Y(v)).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="1.4"/>'
  panel.values.forEach((v,i)=>{
   const x=X(i),y=Y(v),flag=panel.hits[i+1]
   const tip='<title>Sample '+(i+1)+' · '+format(v)+' · '+center+' '+format(panel.center[i])+' · LCL '+format(panel.lo[i])+' · UCL '+format(panel.hi[i])+'</title>'
   if(flag){
    svg+='<rect x="'+(x-4)+'" y="'+(y-4)+'" width="8" height="8" fill="#c31522">'+tip+'</rect>'
    svg+='<text x="'+x+'" y="'+(y<top+19?y+17:y-8)+'" fill="#c31522">'+flag.join(',')+'</text>'
   }else svg+='<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="'+color+'">'+tip+'</circle>'
  })
  return svg
}
export function attributePlot(a,title,color){
 const sub=a.sigmaZ?'Sigma Z = '+a.sigmaZ.toFixed(5):a.subtitle
 const sigma=sub?'<text x="415" y="45" font-size="14">'+esc(sub)+'</text>':''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 430" role="img" aria-label="'+esc(title)+'" font-family="Arial" font-size="13" text-anchor="middle" fill="#24384b"><rect width="830" height="430" fill="white"/><text x="415" y="24" font-size="19">'+esc(title.slice(0,65))+'</text>'+sigma+attributePanel(a,color)+'</svg>'
}
