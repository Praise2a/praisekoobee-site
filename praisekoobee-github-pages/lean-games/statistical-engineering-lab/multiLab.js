import {esc} from './plot.js?v=steps23'
const sum=a=>a.reduce((s,v)=>s+v,0),avg=a=>sum(a)/a.length,dot=(a,b)=>sum(a.map((v,i)=>v*b[i]))
const seq=n=>Array.from({length:n},(_,i)=>i),transpose=a=>a[0].map((_,j)=>a.map(r=>r[j]))
const unique=a=>[...new Set(a)],square=t=>t*t
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
export const multi={loadings:[],clRows:[],clVars:[],lda2:[0],caPair:[0,1],mca3:[0,1,2]}
export const multiFile=['Pipe-Patterns.csv',['Diameter_mm','Wall_mm','Hardness_HV','Mill','Shift','Indication']]
function eigen(a){
 const I=seq(a.length),b=a.map(r=>r.slice()),V=I.map(i=>I.map(j=>+(i===j)))
 for(let iter=0;iter<100*I.length**2;iter++){
  let p=0,q=1
  for(const i of I)for(const j of I)if(i<j&&Math.abs(b[i][j])>Math.abs(b[p][q])){p=i;q=j}
  if(Math.abs(b[p][q])<1e-13)break
  const angle=.5*Math.atan2(2*b[p][q],b[q][q]-b[p][p]),c=Math.cos(angle),s=Math.sin(angle)
  for(const m of [b,V])for(const row of m)[row[p],row[q]]=[c*row[p]-s*row[q],s*row[p]+c*row[q]]
  for(const j of I)[b[p][j],b[q][j]]=[c*b[p][j]-s*b[q][j],s*b[p][j]+c*b[q][j]]
 }
 return I.map(i=>({value:b[i][i],v:V.map(r=>r[i])})).sort((a,b)=>b.value-a.value)
}
function map(points,names,xlabel,ylabel){
 return {kind:'scatter',x:points.map(r=>r[0]),y:points.map(r=>r[1]),xlabel,ylabel,pointNames:names,refs:[0],mark:0}
}
export function multiRun(k,cols,names,table){
 const [y,x,z]=cols,n=y.length,I=seq(n)
 if(k==='caPair'||k==='mca3'){
  const levels=cols.map(unique)
  check(levels.every(v=>v.length>=2&&v.length<=10),'Use two to ten categories per variable.')
  const simple=k==='caPair'
  let counts,labels
  if(simple){
   counts=levels[0].map(a=>levels[1].map(b=>I.filter(i=>y[i]===a&&x[i]===b).length))
   labels=levels[1]
  }else{
   counts=I.map(i=>levels.flatMap((v,j)=>v.map(t=>+(cols[j][i]===t))))
   labels=levels.flatMap((v,j)=>v.map(t=>names[j]+' · '+t))
  }
  const total=sum(counts.map(sum)),rows=counts.map(r=>sum(r)/total),c=transpose(counts).map(r=>sum(r)/total)
  const S=counts.map((row,i)=>row.map((v,j)=>(v/total-rows[i]*c[j])/Math.sqrt(rows[i]*c[j])))
  const T=transpose(S),eig=eigen(T.map(u=>T.map(v=>dot(u,v)))).filter(t=>t.value>1e-10)
  check(eig.length,'No measurable association in this table.')
  const inertia=sum(eig.map(t=>t.value))
  let running=0
  table(simple?'Analysis of Contingency Table':'Analysis of Indicator Matrix',['Axis','Inertia','Proportion','Cumulative'],eig.map((t,j)=>[j+1,t.value,t.value/inertia,running+=t.value/inertia]))
  const points=c.map((v,i)=>[0,1].map(j=>eig[j]?eig[j].v[i]*Math.sqrt(eig[j].value/v):0))
  if(simple){
   table('Row Profiles',[names[0],...labels,'Mass'],counts.map((a,i)=>[levels[0][i],...a.map(v=>v/sum(a)),rows[i]]))
   S.forEach((v,i)=>points.push([0,1].map(j=>eig[j]?dot(v,eig[j].v)/Math.sqrt(rows[i]):0)))
   labels=labels.concat(levels[0])
  }
  table('Principal Coordinates',['Category','Axis 1','Axis 2'],points.map((v,i)=>[labels[i],...v]))
  return {chart:map(points,labels,'Component 1','Component 2'),note:'Read inertia before interpreting the map. Compare distances within one category set. Axis signs may reverse. '+(eig.length===1?'Only one axis has positive inertia.':'Sparse categories can dominate the map.')}
 }
 if(k==='lda2'){
  const groups=unique(y),g=groups.length
  check(g>=2&&g<=10&&groups.every(t=>y.filter(v=>v===t).length>=3),'Use two to ten groups with three or more observations each.')
  const means=groups.map(t=>[x,z].map(r=>avg(r.filter((_,i)=>y[i]===t))))
  const [u,v]=[x,z].map((r,j)=>r.map((t,i)=>t-means[groups.indexOf(y[i])][j]))
  const a=dot(u,u)/(n-g),b=dot(u,v)/(n-g),c=dot(v,v)/(n-g),det=a*c-b*b
  check(det>1e-12*a*c,'The pooled covariance is singular. Check the predictors.')
  const coefs=means.map(([p,q])=>{
   const d=(c*p-b*q)/det,e=(a*q-b*p)/det
   return [-.5*(d*p+e*q),d,e]
  })
  const pred=I.map(i=>{const scores=coefs.map(t=>dot(t,[1,x[i],z[i]]));return groups[scores.indexOf(Math.max(...scores))]})
  const correct=I.filter(i=>pred[i]===y[i]).length
  table('Summary of Classification',['Put into Group',...groups],groups.map(t=>[t,...groups.map(s=>I.filter(i=>pred[i]===t&&y[i]===s).length)]))
  table('Linear Discriminant Function',['Term',...groups],transpose(coefs).map((v,i)=>[i?names[i]:'Constant',...v]))
  table('Classification',[names[1],names[2],'True Group','Predicted Group'],I.map(i=>[x[i],z[i],y[i],pred[i]]))
  return {chart:{kind:'scatter',x,y:z,xlabel:names[1],ylabel:names[2],signals:I.filter(i=>y[i]!==pred[i])},note:correct+' of '+n+' training observations classified correctly. Red squares indicate errors. Equal priors and common covariance are assumed. Validate on unseen material.'}
 }
 const std=cols.map(r=>{
  const m=avg(r),s=Math.sqrt(sum(r.map(v=>square(v-m)))/(n-1))
  check(s>0,'Each measurement needs variation.')
  return r.map(v=>(v-m)/s)
 })
 const R=std.map(r=>std.map(v=>dot(r,v)/(n-1)))
 if(k==='loadings'){
  const eigenvalues=eigen(R)
  check(eigenvalues[1].value>1e-10,'Two independent directions are required.')
  const load=names.map((_,i)=>eigenvalues.slice(0,2).map(t=>t.v[i]*Math.sqrt(t.value)))
  table('Unrotated Factor Loadings and Communalities',['Variable','Factor 1','Factor 2','Communality'],load.map((v,i)=>[names[i],...v,dot(v,v)]))
  table('Variance Explained',['Factor','Variance','% Var'],eigenvalues.slice(0,2).map((t,i)=>[i+1,t.value,100*t.value/3]))
  return {chart:map(load,names,'Factor 1','Factor 2'),note:'Principal component extraction on correlations, two factors and no rotation. Communality is the fraction of standardized variance retained. Confirm the factor count before naming latent drivers.'}
 }
 const vars=k==='clVars'
 check(vars||n<=100,'Use at most 100 rows for the observation dendrogram.')
 const items=vars?std:transpose(std),labels=vars?names:I.map(i=>String(i+1))
 const d=items.map((u,i)=>items.map((v,j)=>vars?(1-Math.max(-1,Math.min(1,R[i][j])))/2:Math.sqrt(sum(u.map((t,h)=>square(t-v[h]))))))
 const max=vars?1:Math.max(...d.flat())
 let clusters=items.map((_,i)=>({id:i,leaves:[i],height:0})),rows=[]
 while(clusters.length>1){
  let best=Infinity,p,q
  clusters.forEach((a,i)=>clusters.forEach((b,j)=>{
   if(i>=j)return
   const list=a.leaves.flatMap(h=>b.leaves.map(l=>d[h][l]))
   const distance=vars?avg(list):Math.max(...list)
   if(distance<best){best=distance;p=i;q=j}
  }))
  const a=clusters[p],b=clusters[q],leaves=a.leaves.concat(b.leaves)
  clusters[p]={id:a.id,leaves,height:best,a,b};clusters.splice(q,1)
  rows.push([rows.length+1,clusters.length,100*(1-best/max),best,labels[a.id],labels[b.id],leaves.length])
 }
 table('Amalgamation Steps',['Step','Clusters','Similarity Level','Distance Level','Cluster 1','Cluster 2','Size'],rows)
 return {chart:{tree:clusters[0],labels},note:vars?'Average linkage uses (1 − correlation) / 2. Check whether variables share a physical driver before removing a measurement.':'Complete linkage uses standardized Euclidean distances. Inspect large merge distances and check whether groups repeat on the next shift.'}
}
export function treePlot({tree,labels}){
 const width=Math.max(800,labels.length*25),step=(width-140)/labels.length
 let i=0,svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' 490" role="img" aria-label="Dendrogram" font-family="Arial" font-size="13" text-anchor="middle"><rect width="100%" height="100%" fill="white"/><text x="'+width/2+'" y="27" font-size="20">Dendrogram</text><text transform="translate(20 225) rotate(-90)">Distance</text>'
 const scale=tree.height||1
 for(let j=0;j<=5;j++)svg+='<text x="58" y="'+(407-68*j)+'">'+Number((scale*j/5).toPrecision(3))+'</text>'
 function draw(node){
  const y=402-340*node.height/scale
  if(!node.a){
   const x=92+(i++ + .5)*step
   svg+='<text x="'+x+'" y="426">'+esc(labels[node.id].slice(0,18))+'</text>'
   return [x,y]
  }
  const [u,v]=draw(node.a),[s,t]=draw(node.b)
  svg+='<path d="M'+u+' '+v+'V'+y+'H'+s+'V'+t+'" stroke="#1464a0" stroke-width="1.8" fill="none"><title>Distance '+node.height+'</title></path>'
  return [(u+s)/2,y]
 }
 draw(tree)
 return svg+'</svg>'
}
