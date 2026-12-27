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
export function attributePlot({panel:p},title,color){
 const n=p.values.length,max=1.08*Math.max(...p.values,...p.hi),dx=660/n,X=i=>95+(i+.5)*dx,Y=v=>350-280*v/max
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 440" role="img" aria-label="'+esc(title)+'" font-family="Arial" font-size="14" text-anchor="middle" fill="#24384b"><rect width="800" height="440" fill="white"/><text x="400" y="27" font-size="20">'+esc(title.slice(0,65))+'</text><text x="400" y="51" fill="#167341">Center line</text><text x="213" y="51" fill="#b22">Upper and lower limits</text><text x="593" y="51" fill="#b22">■ Special cause signal</text><text transform="translate(18 210) rotate(-90)">'+p.name+'</text>'
 for(let i=0;i<=5;i++){
  const v=max*i/5
  svg+='<path stroke="#ddd" d="M95 '+Y(v)+'h660"/><text x="85" text-anchor="end" y="'+(Y(v)+5)+'">'+Number(v.toPrecision(3))+'</text>'
 }
 const ticks=Math.min(n,10)
 for(let i=0;i<ticks;i++){
  const j=Math.round(i*(n-1)/(ticks-1))
  svg+='<text x="'+X(j)+'" y="375">'+(j+1)+'</text>'
 }
 for(const a of [p.lo,p.hi,p.center])svg+='<path fill="none" stroke="'+(a===p.center?'#167341':'#b22')+'" stroke-width="1.6" d="M95 '+Y(a[0])+a.map(v=>' V'+Y(v)+' h'+dx).join('')+'"/>'
 svg+='<polyline fill="none" stroke="'+color+'" points="'+p.values.map((v,i)=>X(i)+','+Y(v)).join(' ')+'"/>'
 p.values.forEach((v,i)=>{
  const tests=p.hits[i+1]
  svg+='<g transform="translate('+X(i)+' '+Y(v)+')"><title>Row '+(i+1)+' · '+fmt(v)+(tests?' · Tests '+tests.join(', '):'')+'</title>'+(tests?'<rect x="-4" y="-4" width="8" height="8" fill="#b22"/>':'<circle r="3" fill="'+color+'"/>')+'</g>'
 })
 return svg+'<text x="425" y="410">Inspection sequence</text></svg>'
}
