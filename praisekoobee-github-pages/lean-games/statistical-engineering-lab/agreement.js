import {fmt} from './methods.js?v=msa19'
import {esc} from './plot.js?v=ci13'
const unique=v=>[...new Set(v)].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}))
function kappa(groups){
 const totals=new Map(),q=groups[0].length,N=groups.length
 let same=0
 for(const row of groups){
  const counts=new Map()
  for(const x of row){
   counts.set(x,(counts.get(x)||0)+1)
   totals.set(x,(totals.get(x)||0)+1)
  }
  for(const n of counts.values())same+=n*(n-1)
 }
 const observed=same/(N*q*(q-1)),chance=[...totals.values()].reduce((s,n)=>s+(n/(N*q))**2,0)
 return chance===1?NaN:(observed-chance)/(1-chance)
}
export function agreement(rows,y,x,j,z){
 const data=rows.map(row=>[x,j,y,z].map(i=>row[i]?.trim()))
 if(new Set([x,j,y,z]).size<4||data.some(row=>row.some(v=>!v)))throw Error('Choose distinct sample, appraiser, rating and standard columns with complete values.')
 const samples=unique(data.map(r=>r[0])),ops=unique(data.map(r=>r[1])),n=samples.length
 const repeats=data.length/(n*ops.length)
 if(n<2||ops.length<2||!Number.isInteger(repeats)||repeats<2)throw Error('Use at least two samples, two appraisers and two complete trials each.')
 const bySample=new Map()
 for(const [id,op,rating,standard] of data){
  if(!bySample.has(id))bySample.set(id,{standard,ratings:new Map()})
  const item=bySample.get(id)
  if(item.standard!==standard)throw Error('Each sample must have one consistent known standard.')
  if(!item.ratings.has(op))item.ratings.set(op,[])
  item.ratings.get(op).push(rating)
 }
 const refs=samples.map(id=>bySample.get(id).standard)
 const cells=ops.map(op=>samples.map(id=>bySample.get(id).ratings.get(op)))
 if(cells.some(row=>row.some(v=>v?.length!==repeats)))throw Error('Every appraiser must rate every sample equally often.')
 const all=samples.map((_,i)=>cells.flatMap(row=>row[i]))
 function score(groups,ref){
  const matches=groups.map((a,i)=>a.every(v=>v===(ref?refs[i]:a[0])))
  const count=matches.filter(Boolean).length
  const lo=count?jStat.beta.inv(count===n?.05:.025,count,n-count+1):0
  const hi=count===n?1:jStat.beta.inv(count===0?.95:.975,count+1,n-count)
  const coefficient=ref
   ?groups[0].reduce((total,_,j)=>total+kappa(groups.map((a,i)=>[a[j],refs[i]])),0)/groups[0].length
   :kappa(groups)
  return {count,p:100*count/n,lo:100*lo,hi:100*hi,kappa:coefficient}
 }
 const within=cells.map(row=>score(row,false)),against=cells.map(row=>score(row,true))
 const between=score(all,false),standard=score(all,true)
 const table=(title,values,labels)=>'<h3>'+title+'</h3><div class="scroll"><table><thead><tr><th>Appraiser</th><th># Inspected</th><th># Matched</th><th>Percent</th><th>95% CI</th><th>Fleiss’ κ</th></tr></thead><tbody>'+values.map((s,i)=>'<tr><td>'+esc(labels[i])+'</td><td>'+n+'</td><td>'+s.count+'</td><td>'+s.p.toFixed(2)+'</td><td>('+s.lo.toFixed(2)+', '+s.hi.toFixed(2)+')</td><td>'+fmt(s.kappa)+'</td></tr>').join('')+'</tbody></table></div>'
 const html=table('Within Appraisers',within,ops)+table('Each Appraiser vs Standard',against,ops)+table('Between Appraisers',[between],['All'])+table('All Appraisers vs Standard',[standard],['All'])+
 '<details><summary>Review disagreements by sample</summary><div class="scroll"><table><thead><tr><th>Sample</th><th>Standard</th>'+ops.map(o=>'<th>'+esc(o)+'</th>').join('')+'</tr></thead><tbody>'+samples.map((id,i)=>all[i].every(q=>q===refs[i])?'':'<tr><td>'+esc(id)+'</td><td>'+esc(refs[i])+'</td>'+cells.map(row=>'<td>'+esc(row[i].join(' / '))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>'
 return {ops,within,against,between,standard,html,summary:n+' samples × '+ops.length+' appraisers × '+repeats+' trials',note:between.count+' of '+n+' samples received unanimous ratings. '+(between.count-standard.count)+(between.count-standard.count===1?' was':' were')+' unanimously misclassified. Compare repeated ratings with the standard before revising inspection criteria. A dash indicates undefined kappa.'}
}
export function agreementPlot(m,title,color){
 const size=Math.max(800,150*m.ops.length),half=size/2
 const text=(x,y,t,s=13)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'">'+esc(t)+'</text>'
 const line=(a,b,c,d,col)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+col+'"/>'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' 448" role="img" aria-label="'+esc(title)+'" font-family="Arial" text-anchor="middle" fill="#1b364a"><rect width="100%" height="100%" fill="white"/>'+text(half,30,title.slice(0,65),20)
 const min=Math.max(0,Math.floor(Math.min(...[...m.within,...m.against].map(a=>a.lo))/10)*10-10),Y=v=>350-250*(v-min)/(100-min)
 ;[m.within,m.against].forEach((values,j)=>{
  const left=half*j+55,w=half-80
  svg+=text(left+w/2,69,j?'Appraiser vs Standard':'Within Appraisers',16)
  for(let i=0;i<=5;i++){
   const q=min+i*(100-min)/5
   svg+=line(left,Y(q),left+w,Y(q),'#d7e1ea')+text(left-25,Y(q)+4,q+'%',12)
  }
  values.forEach(({p,lo,hi},i)=>{
   const x=left+(i+.5)*w/values.length
   svg+=line(x,Y(lo),x,Y(hi),'#ba3232')+text(x,376,m.ops[i].slice(0,10))
   for(const h of [lo,hi])svg+=line(x-4,Y(h)-4,x+4,Y(h)+4,color)+line(x-4,Y(h)+4,x+4,Y(h)-4,color)
   svg+='<circle cx="'+x+'" cy="'+Y(p)+'" r="4" fill="'+color+'"><title>'+p.toFixed(2)+'%</title></circle>'
  })
 })
 return svg+text(half,420,'Appraiser · Points show agreement · Crosses mark 95% confidence limits')+'</svg>'
}
