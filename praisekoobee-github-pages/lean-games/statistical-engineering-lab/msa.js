import {fmt} from './methods.js?v=msa18'
import {esc} from './plot.js?v=ci13'
import {d2,d3,control,controlReport,controlPlot} from './control.js?v=msa18'
const sum=a=>a.reduce((t,x)=>t+x,0),mean=a=>sum(a)/a.length
const ss=(a,m=mean(a))=>sum(a.map(v=>(v-m)**2))
const unique=a=>[...new Set(a)].sort((a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true}))
const requireValue=(test,msg)=>{if(!test)throw Error(msg)}
const pT=(t,df)=>2*jStat.studentt.cdf(-Math.abs(t),df)
const pF=(f,a,b)=>f===0?1:jStat.centralF.cdf(1/f,b,a)
function table(name,heads,rows){
 return '<h3>'+name+'</h3><div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(typeof x==='number'?fmt(x):x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
function nested(v,part,op,T){
 const ops=unique(op),b=ops.length
 const batches=ops.map(o=>unique(part.filter((_,i)=>op[i]===o)))
 const a=batches[0].length
 requireValue(a>=2&&b>=2&&batches.every(p=>p.length===a),'Use equal numbers of at least two batches per operator with at least two operators.')
 const cells=ops.map((o,i)=>batches[i].map(p=>v.filter((_,j)=>op[j]===o&&part[j]===p)))
 const r=cells[0][0].length
 requireValue(r>=2&&r<=8&&cells.every(row=>row.every(c=>c.length===r)),'Use 2–8 equal replicates per operator and batch.')
 const means=cells.map(row=>row.map(mean))
 const O=a*r*ss(means.map(mean)),P=r*sum(means.map(row=>ss(row))),E=sum(cells.flatMap(row=>row.map(c=>ss(c))))
 const dof=b-1,dp=b*(a-1),de=b*a*(r-1),mo=O/dof,mp=P/dp,me=E/de
 requireValue(me>0&&mp>0,'Check repeatability and between-batch variation before fitting the nested model.')
 const repro=Math.max(0,(mo-mp)/(a*r)),piece=Math.max(0,(mp-me)/r),grr=me+repro,total=grr+piece
 const ndc=Math.max(1,Math.floor(1.41*Math.sqrt(piece/grr)))
 const sources=[['Total Gage R&R',grr],['Repeatability',me],['Reproducibility',repro],['Part-to-Part',piece],['Total Variation',total]]
 const html=table('Gage R&R (Nested)',['Source','DF','SS','MS','F','P'],[
 ['Operator',dof,O,mo,mo/mp,pF(mo/mp,dof,dp)],['Part (Operator)',dp,P,mp,mp/me,pF(mp/me,dp,de)],['Repeatability',de,E,me,'',''],['Total',v.length-1,O+P+E,'','','']])+
 table('Variance Components',['Source','VarComp','%Contribution (of VarComp)'],sources.map(([q,x])=>[q,x,100*x/total]))+
 table('Gage Evaluation',['Source','StdDev (SD)','Study Var (6 × SD)','%Study Var (%SV)','%Tolerance (SV/Toler)'],sources.map(([q,x])=>[q,Math.sqrt(x),6*Math.sqrt(x),100*Math.sqrt(x/total),600*Math.sqrt(x)/T]))
 return {T,parts:batches[0],batches,ops,cells,means,sources,total,grr,ndc,html,summary:b+' operators × '+a+' batches × '+r+' replicates',note:'Number of distinct categories = '+ndc+'. Gage R&R uses '+fmt(600*Math.sqrt(grr)/T)+'% of tolerance. Each operator and batch combination is treated as a distinct batch. Check specimen homogeneity before attributing repeat variation to the instrument.'}
}

function crossed(v,part,op,T){
 const parts=unique(part),ops=unique(op),a=parts.length,b=ops.length,N=v.length,r=N/(a*b)
 requireValue(a>=2&&b>=2&&Number.isInteger(r)&&r>=2,'Use at least two parts and two operators with equal replication of at least two per cell.')
 requireValue(r<=8,"Use 2–8 trials per cell for this range-based chart exercise.")
 const cells=ops.map(o=>parts.map(p=>v.filter((_,i)=>part[i]===p&&op[i]===o)))
 requireValue(cells.every(row=>row.every(c=>c.length===r)),'Each operator must measure every part the same number of times.')
 const means=cells.map(row=>row.map(mean)),m=mean(v),pm=parts.map((_,j)=>mean(means.map(row=>row[j]))),om=means.map(mean)
 const A=ss(pm,m)*b*r,B=ss(om,m)*a*r
 const I=sum(means.flatMap((row,i)=>row.map((x,j)=>(x-pm[j]-om[i]+m)**2)))*r
 const E=sum(cells.flatMap(row=>row.map(c=>ss(c))))
 const da=a-1,db=b-1,di=da*db,de=a*b*(r-1),mi=I/di,me=E/de
 requireValue(me>0,'No repeat variation. Check the measurement resolution and replicate readings.')
 const p=pF(mi/me,di,de),pool=p>=.05
 const repeat=pool?(I+E)/(di+de):me,den=pool?repeat:mi,df=pool?di+de:di
 const interaction=pool?0:Math.max(0,(mi-me)/r)
 const operator=Math.max(0,(B/db-den)/(a*r)),piece=Math.max(0,(A/da-den)/(b*r))
 const repro=operator+interaction,grr=repeat+repro,total=grr+piece
 const ndc=Math.max(1,Math.floor(1.41*Math.sqrt(piece/grr)))
 const sources=[['Total Gage R&R',grr],['Repeatability',repeat],['Reproducibility',repro],['Operator',operator],...pool?[]:[['Part × Operator',interaction]],['Part-to-Part',piece],['Total Variation',total]]
 const anova=(q,d,S)=>[q,d,S,S/d,S/d/den,pF(S/d/den,d,df)]
 const rows=[anova('Part',da,A),anova('Operator',db,B),...pool?[]:[['Part × Operator',di,I,mi,mi/me,p]],['Repeatability',pool?di+de:de,pool?I+E:E,repeat,'',''],['Total',N-1,A+B+I+E,'','','']]
 const headers=['Source','DF','SS','MS','F','P']
 const full=(q,d,S)=>[q,d,S,S/d,mi?S/d/mi:'—',mi?pF(S/d/mi,d,di):'—']
 const html=table('Two-Way ANOVA Table With Interaction',headers,[full('Part',da,A),full('Operator',db,B),['Part × Operator',di,I,mi,mi/me,p],['Repeatability',de,E,me,'',''],rows.at(-1)])+
 (pool?table('Two-Way ANOVA Table Without Interaction',headers,rows):'')+
 '<p>Part × Operator P = '+fmt(p)+'. '+(pool?'Interaction pooled into repeatability at α = 0.05.':'Interaction retained at α = 0.05.')+' Negative variance estimates are set to zero.</p>'+
 table('Variance Components',['Source','VarComp','%Contribution (of VarComp)'],sources.map(([q,x])=>[q,x,100*x/total]))+
 table('Gage Evaluation',['Source','StdDev (SD)','Study Var (6 × SD)','%Study Var (%SV)','%Tolerance (SV/Toler)'],sources.map(([q,x])=>[q,Math.sqrt(x),6*Math.sqrt(x),100*Math.sqrt(x/total),600*Math.sqrt(x)/T]))
 return {html,T,cells,parts,ops,means,sources,total,grr,ndc,p,pool,summary:a+' parts × '+b+' operators × '+r+' repeats',note:'Number of distinct categories = '+ndc+'. Gage R&R uses '+fmt(600*Math.sqrt(grr)/T)+'% of tolerance. '+(repeat>repro?'Repeatability dominates. Check probe seating and surface preparation.':'Reproducibility dominates. Compare operator methods and part interactions.')}
}
export function msa(k,rows,y,x,j,ref,T){
 const num=(row,col,i)=>{
  const value=row[col]?.trim()
  requireValue(value&&Number.isFinite(+value)&&Math.abs(+value)<1e30,'Check the numeric value in row '+(i+1)+'.')
  return +value
 }
 const v=rows.map((row,i)=>num(row,y,i)),N=v.length
 requireValue(N>=3,'Provide at least three readings.')
 if(k!==42)requireValue(T>0&&Number.isFinite(T),'Enter a positive tolerance width or process variation.')
 const base={k,v,summary:N+' measurements'}
 if(k===39||k===41||k===43){
  requireValue(new Set([y,x,j]).size===3,'Choose three distinct columns.')
  const part=rows.map(row=>row[x]?.trim())
  requireValue(part.every(Boolean),'Each measurement needs a part identifier.')
  if(k===39||k===43){
   const op=rows.map(row=>row[j]?.trim())
   requireValue(op.every(Boolean),'Each measurement needs an operator.')
   return {...base,...(k===43?nested:crossed)(v,part,op,T)}
  }
  const X=rows.map((row,i)=>num(row,j,i)),levels=unique(X),bias=v.map((q,i)=>q-X[i])
  requireValue(levels.length>=3&&unique(part).length===levels.length&&levels.every(z=>{
   const parts=part.filter((_,i)=>X[i]===z)
   return parts.length>=2&&unique(parts).length===1
  }),'Use at least three distinct references, one part per reference and two or more readings per part.')
  const mx=mean(X),my=mean(bias),xx=ss(X),slope=sum(X.map((q,i)=>(q-mx)*(bias[i]-my)))/xx,intercept=my-slope*mx
  const s=Math.sqrt(sum(X.map((q,i)=>(bias[i]-intercept-slope*q)**2))/(N-2))
  requireValue(s>0,'Residual variation is required for inference.')
  const se=s/Math.sqrt(xx),p=pT(slope/se,N-2),linear=Math.abs(slope)*T
  const coef=(name,b,e)=>[name,b,e,b/e,pT(b/e,N-2)]
  const html=table('Gage Linearity',['Predictor','Coef','SE Coef','T','P'],[coef('Constant',intercept,s*Math.sqrt(1/N+mx*mx/xx)),coef('Reference',slope,se)])+
   table('Process variation',['S','Linearity','%Linearity','Average bias'],[[s,linear,100*Math.abs(slope),my]])+
   table('Gage Bias',['Reference','N','Bias','%Bias','P'],levels.map(q=>{const a=bias.filter((_,i)=>X[i]===q);return [q,a.length,mean(a),100*Math.abs(mean(a))/T,ss(a)?pT(mean(a)/Math.sqrt(ss(a)/(a.length-1)/a.length),a.length-1):'—']}))
  return {...base,X,bias,mx,my,slope,intercept,s,xx,p,html,levels,note:'Slope P = '+fmt(p)+'. '+(p<.05?'Bias changes with reference size. Verify calibration across the range before applying any single correction.':'No significant linear slope detected. Check individual biases and curvature separately.')}
 }
 requireValue(Number.isFinite(ref),'Enter the certified reference.')
 const m=mean(v),bias=m-ref
 if(k===42){
  const chart=control(27,rows,y,1,[1,2])
  return {...base,chart,html:table('Reference check',['Certified value','Mean','Average bias'],[[ref,m,bias]])+controlReport(chart),note:chart.note+' Review flagged shifts against calibration and temperature records. Stable readings can still be biased.'}
 }
 const s=Math.sqrt(ss(v)/(N-1))
 requireValue(s>0,'Repeat readings must show variation.')
 const se=s/Math.sqrt(N),t=bias/se,p=pT(t,N-1),h=jStat.studentt.inv(.975,N-1)*se
 const cg=.2*T/(6*s),cgk=(.1*T-Math.abs(bias))/(3*s)
 const html=table('Type 1 Gage Study',['N','Reference','Mean','StDev','6 × StDev','Tolerance'],[[N,ref,m,s,6*s,T]])+
 table('Bias test · H₀ is zero bias',['Bias','95% lower','95% upper','T','DF','P'],[[bias,bias-h,bias+h,t,N-1,p]])+
 table('Capability',['Cg','Cgk','%Tolerance (repeatability)','%Tolerance (repeatability and bias)'],[[cg,cgk,20/cg,cgk>0?20/cgk:'Outside allowance']])
 return {...base,ref,T,m,cg,cgk,bias,p,html,note:'Bias = '+fmt(bias)+'. '+(p<.05?'Evidence of a systematic offset.':'Insufficient evidence of a systematic offset.')+' Compare its size with the engineering allowance. Confirm calibration independently.'}
}

export function msaPlot(m,title,color){
 if(m.k===42)return controlPlot(m.chart,title,color)
 const text=(x,y,s,size=13,fill='#18344d')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'">'+esc(s)+'</text>'
 const path=(a,c,d='none')=>'<polyline points="'+a.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="1.7" stroke-dasharray="'+d+'"/>'
 const line=(x,y,b,t,c,d)=>path([[x,y],[b,t]],c,d)
 const dot=(x,y,c,v)=>'<circle cx="'+x+'" cy="'+y+'" r="3.3" fill="'+c+'"><title>'+esc(v)+'</title></circle>'
 const blue='#245484',red='#bc3428',green='#0a7965',gray='#d6e1eb'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 '+([39,43].includes(m.k)?650:433)+'" role="img" aria-label="'+esc(title)+'" font-family="Arial" text-anchor="middle"><rect width="820" height="650" fill="white"/>'+text(410,28,title.slice(0,70),19)
 function frame(top,values,labels,name){
  const a=Math.min(...values),b=Math.max(...values),Y=v=>top+232-212*(v-a)/(b-a||1)
  const X=i=>105+650*i/(labels.length-1)
  for(let i=0;i<=4;i++){
   const v=a+(b-a)*i/4
   svg+=line(90,Y(v),770,Y(v),gray)+text(52,Y(v)+4,Number(v.toPrecision(5)),12)
  }
  labels.forEach((s,i)=>{if(i%Math.ceil(labels.length/10)===0||i===labels.length-1)svg+=text(X(i),top+255,String(s).slice(0,9),12)})
  svg+=text(420,top+280,name,14)
  return {X,Y}
 }
 if(m.k===39||m.k===43){
  const {parts,ops,means,cells,total,T}=m,a=parts.length,b=ops.length,r=cells[0][0].length
  const all=cells.flat(2),grand=mean(all),ranges=cells.flat().map(v=>Math.max(...v)-Math.min(...v))
  const rb=mean(ranges),sigma=rb/d2[r],h=3*sigma*d3[r]
  const palette=[color,green,red,'#744098','#bb7310']
  const col=i=>palette[i]||'hsl('+i*71+' 55% 38%)'
  svg+=text(410,49,'Study variation = 6σ  ·  '+(T?'Tolerance = '+fmt(T)+'  ·  ':'')+m.summary,13)
  function panel(index,name,data,labels,draw){
   const x=14+index%2*402,y=65+Math.floor(index/2)*199
   const lo=Math.min(...data),hi=Math.max(...data)
   const X=i=>x+63+(i+.5)*316/labels.length,Y=v=>y+145-103*(v-lo)/(hi-lo||1)
   svg+=text(x+220,y+14,name,14)+line(x+60,y+155,x+382,y+155,gray)
   for(let i=0;i<=2;i++){
    const v=lo+(hi-lo)*i/2
    svg+=text(x+28,Y(v)+3,Number(v.toPrecision(5)),11)+line(x+60,Y(v),x+382,Y(v),gray)
   }
   labels.forEach((l,i)=>{if(i%Math.ceil(labels.length/9)===0)svg+=text(X(i),y+171,String(l).slice(0,6),10)})
   draw(X,Y,x,y)
  }
  const metrics=[0,1,2,m.sources.length-2].map(i=>m.sources[i][1])
  const bars=metrics.map(v=>[100*v/total,100*Math.sqrt(v/total),...(T?[600*Math.sqrt(v)/T]:[])])
  panel(0,'Components of Variation',[0,100,...bars.flat()],['R&R','Repeat','Reprod','Part'],(X,Y,x,y)=>{
   const names=['%Contribution','%Study Var',...(T?['%Tolerance']:[])]
   names.forEach((s,i)=>{svg+=text(x+115+105*i,y+29,s,11,col(i))})
   bars.forEach((row,i)=>row.forEach((v,j)=>{svg+='<rect x="'+(X(i)+13*j-(T?19:13))+'" y="'+Y(v)+'" width="12" height="'+(Y(0)-Y(v))+'" fill="'+col(j)+'"><title>'+names[j]+' '+fmt(v)+'</title></rect>'}))
  })
  if(m.k===43){
   panel(1,'Measurement by Part (Operator)',all,m.batches.flat(),(X,Y,x,y)=>{
    means.forEach((row,i)=>{
     svg+=text(x+63+(i+.5)*316/b,y+29,String(ops[i]).slice(0,8),11)
     cells[i].forEach((c,j)=>c.forEach(v=>{svg+=dot(X(i*a+j),Y(v),'#a8b5c5',fmt(v))}))
     svg+=path(row.map((v,j)=>[X(i*a+j),Y(v)]),color)
     row.forEach((v,j)=>{svg+=dot(X(i*a+j),Y(v),color,m.batches[i][j]+' · '+fmt(v))})
    })
   })
  }else panel(1,'Measurement by Part',all,parts,(X,Y)=>{
   const pm=parts.map((_,i)=>mean(means.map(row=>row[i])))
   cells.forEach(row=>row.forEach((v,i)=>v.forEach(q=>{svg+=dot(X(i),Y(q),'#a8b5c5',fmt(q))})))
   svg+=path(pm.map((q,i)=>[X(i),Y(q)]),color)
   pm.forEach((q,i)=>{svg+=dot(X(i),Y(q),color,parts[i]+' · '+fmt(q))})
  })
  function grouped(idx,name,values,center,width){
   const l=idx===2?Math.max(0,center-width):center-width,u=center+width
   panel(idx,name,[...values,l,u],m.batches?.flat()||values.map((_,j)=>parts[j%a]),(X,Y,x,y)=>{
    for(const q of [l,center,u])svg+=line(x+60,Y(q),x+382,Y(q),q===center?green:red)
    ops.forEach((o,i)=>{
     const pos=x+63+i*316/b
     if(i)svg+=line(pos,y+34,pos,y+155,'#999','3 3')
     if(i%Math.ceil(b/7)===0)svg+=text(pos+158/b,y+30,String(o).slice(0,8),11)
     const row=values.slice(i*a,i*a+a)
     svg+=path(row.map((v,j)=>[X(i*a+j),Y(v)]),color)
     row.forEach((v,j)=>{svg+=dot(X(i*a+j),Y(v),v<l||v>u?red:color,o+' · '+(m.batches?.[i][j]||parts[j])+' · '+fmt(v))})
    })
   })
  }
  grouped(2,'R Chart by Operator',ranges,rb,h)
  grouped(4,'Xbar Chart by Operator',means.flat(),grand,3*sigma/Math.sqrt(r))
  panel(3,'Measurement by Operator',all,ops,(X,Y)=>{
   const w=Math.min(24,95/b)
   cells.forEach((row,i)=>{
    const a=row.flat().sort((u,v)=>u-v),q=p=>{const h=(a.length+1)*p-1,j=Math.floor(h);return a[j]+(a[j+1]-a[j])*(h-j)}
    const l=q(.25),u=q(.75),d=1.5*(u-l),inliers=a.filter(t=>t>=l-d&&t<=u+d)
    svg+=line(X(i),Y(inliers[0]),X(i),Y(inliers.at(-1)),blue)+'<rect x="'+(X(i)-w)+'" y="'+Y(u)+'" width="'+2*w+'" height="'+(Y(l)-Y(u))+'" fill="#b4cee5" stroke="'+blue+'"/>'
    for(const t of [inliers[0],q(.5),inliers.at(-1)])svg+=line(X(i)-w,Y(t),X(i)+w,Y(t),blue)
    for(const t of a)if(t<l-d||t>u+d)svg+=dot(X(i),Y(t),red,fmt(t))
   })
   svg+=path(cells.map((row,i)=>[X(i),Y(mean(row.flat()))]),color)
  })
  if(m.k===39)panel(5,'Part × Operator Interaction',means.flat(),parts,(X,Y,x,y)=>{
   means.forEach((row,i)=>{
    if(i<6)svg+=text(x+90+i*51,y+29,String(ops[i]).slice(0,6),11,col(i))
    svg+=path(row.map((v,j)=>[X(j),Y(v)]),col(i))
    row.forEach((v,j)=>{svg+=dot(X(j),Y(v),col(i),ops[i]+' · '+parts[j]+' · '+fmt(v))})
   })
  })
 }else if(m.k===40){
  const d=m.T*.1,{X,Y}=frame(85,[...m.v,m.ref-d,m.ref+d],m.v.map((_,i)=>i+1),'Repeat number · Measurement')
  svg+=text(410,60,'Reference ±10% of tolerance width',14,red)
  for(const v of [m.ref-d,m.ref,m.ref+d])svg+=line(90,Y(v),770,Y(v),v===m.ref?green:red,'5 3')
  svg+=path(m.v.map((q,i)=>[X(i),Y(q)]),color)
  m.v.forEach((q,i)=>{svg+=dot(X(i),Y(q),color,fmt(q))})
  svg+=text(410,405,'Green = certified reference · Red = study allowance, separate from control limits')
 }else{
  const low=Math.min(...m.X),high=Math.max(...m.X),grid=Array.from({length:101},(_,i)=>low+i*(high-low)/100)
  const X=x=>105+(x-low)*650/(high-low)
  const predict=(x,j)=>m.intercept+m.slope*x+j*jStat.studentt.inv(.975,m.v.length-2)*m.s*Math.sqrt(1/m.v.length+(x-m.mx)**2/m.xx)
  const {Y}=frame(85,[0,...m.bias,...grid.flatMap(x=>[predict(x,-1),predict(x,1)])],grid.filter((_,i)=>i%20===0).map(fmt),'Reference (X) · Bias (Y)')
  svg+=text(410,60,'Bias versus reference · Dashed curves show 95% confidence limits for mean bias',14)
  svg+=line(90,Y(0),770,Y(0),green)
  for(const j of [-1,0,1])svg+=path(grid.map(x=>[X(x),Y(predict(x,j))]),red,j?'5 4':'none')
  m.bias.forEach((v,i)=>{svg+=dot(X(m.X[i]),Y(v),color,fmt(v))})
  for(const q of m.levels){
   const b=mean(m.bias.filter((_,i)=>m.X[i]===q))
   svg+='<rect x="'+(X(q)-4)+'" y="'+(Y(b)-4)+'" width="8" height="8" fill="'+red+'"><title>Mean bias '+fmt(b)+'</title></rect>'
  }
  svg+=text(410,404,'Green = zero bias · Red = fitted regression')
 }
 return svg+'</svg>'
}
