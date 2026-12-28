import {fmt} from './methods.js?v=audit7'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function plot(model,title,yName,xName,color){
 const {k,all,keys,groups,data,u}=model
 const hist=[1,2,6,11,12].includes(k),paired=!!u
 const label=(x,y,s,anchor='middle',size=13)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'">'+esc(s)+'</text>'
 const line=(a,b,c,d,stroke='#95a9ba',w=1)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 535" role="img" aria-label="'+esc(title)+'" style="font-family:Arial;background:white;fill:#222">'+label(400,29,title.slice(0,75),'middle',20)
 if(model.comparison&&model.showInterval){
  svg=svg.replace('800 535','800 385')
  const {lower,upper,estimate,target,confidence}=model.comparison
  const lo=Math.min(lower,target),hi=Math.max(upper,target),span=hi-lo||1
  const pos=x=>110+580*(x-lo)/span
  svg+=label(400,58,confidence+'% confidence interval · '+([6,12].includes(k)?'Population mean':'Mean difference (first − second)'))
  svg+=line(70,260,730,260)
  for(let i=0;i<=4;i++){
   const x=lo+span*i/4
   svg+=line(pos(x),112,pos(x),265,'#d7e4ed')+label(pos(x),286,fmt(x))
  }
  svg+='<g stroke-dasharray="6 4">'+line(pos(target),103,pos(target),260,'#ba501a',2)+'</g>'+label(pos(target),93,'H₀ · '+fmt(target))
  svg+=line(pos(lower),176,pos(upper),176,color,4)
  for(const x of [lower,upper])svg+=line(pos(x),163,pos(x),189,color,3)
  svg+='<circle cx="'+pos(estimate)+'" cy="176" r="8" fill="'+color+'"><title>'+fmt(estimate)+'</title></circle>'
  svg+=label(pos(estimate),151,fmt(estimate),'middle',16)
  return svg+label(400,322,'Lower '+fmt(lower)+'    ·    Upper '+fmt(upper))+label(400,355,'Dashed line · Hypothesized value')+'</svg>'
 }
 const prob=p=>p<.001?"<0.001":p.toFixed(3)
 const frame=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="none" stroke="#555"/>'
 const grid='#ddd',blue='#004b99'
 const dot=(x,y,tip)=>'<circle cx="'+x+'" cy="'+y+'" r="4.6" fill="'+color+'"><title>'+esc(tip)+'</title></circle>'
 const bar=(x,y,w,h,tip)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'" fill-opacity=".48" stroke="#444"><title>'+esc(tip)+'</title></rect>'
 const axis=(x,y,text)=>'<g transform="translate('+x+' '+y+') rotate(-90)">'+label(0,0,text.slice(0,44),'middle',16)+'</g>'
 const interval=(X,y,l,m,h)=>line(X(l),y,X(h),y,blue,1.6)+line(X(l),y-6,X(l),y+6,blue,2)+line(X(h),y-6,X(h),y+6,blue,2)+dot(X(m),y,fmt(m))
 function scale(a,b,start,end,pad=.07){
  const d=(b-a||Math.abs(a)*.1||1)*pad
  const lo=a-d,hi=b+d
  const map=v=>start+(end-start)*(v-lo)/(hi-lo)
  const raw=(hi-lo)/5,base=10**Math.floor(Math.log10(raw))
  const step=[1,2,2.5,5,10].find(x=>x*base>=raw)*base
  map.ticks=[]
  for(let i=0;i<12;i++){
   const value=(Math.ceil(lo/step)+i)*step
   if(value>hi)break
   map.ticks.push(value)
  }
  return map
 }
 const ticks=(X,top,bottom)=>X.ticks.map(v=>line(X(v),top,X(v),bottom,grid)+label(X(v),bottom+20,fmt(v))).join('')
 const titleLine=(s,y=52)=>label(400,y,s.slice(0,88),'middle',15)
 if(k===0&&model.showInterval){
  const pairs=model.tables[3][2],height=Math.max(535,155+pairs.length*35)
  svg=svg.replace('800 535','800 '+height)
  const X=scale(Math.min(0,...pairs.map(r=>r[2])),Math.max(0,...pairs.map(r=>r[3])),170,765)
  svg+=titleLine('Differences of Means for '+yName)+ticks(X,75,height-80)+frame(170,75,595,height-155)
  svg+='<g stroke-dasharray="8 5">'+line(X(0),75,X(0),height-80,'#21674f',1.8)+'</g>'
  pairs.forEach(([key,estimate,lower,upper],i)=>{
   const y=75+(height-155)*(i+.5)/pairs.length
   svg+=label(158,y+4,key.slice(0,19),'end')+line(170,y,765,y,grid)+interval(X,y,lower,estimate,upper)
  })
  return svg+label(40,height-24,'An interval excluding zero indicates a significant difference between the two means.','start',14)+'</svg>'
 }
 const {n,m,s,v,lo,hi,q1,med,q3}=all
 const pair=(l,r,y)=>label(561,y,l,'start',13)+label(781,y,r,'end',13)
 if(k===9){
  svg+=titleLine('Normal')
  const X=scale(lo,hi,84,545)
  const limit=Math.max(2.5,jStat.normal.inv(1-.25/n,0,1))
  const Z=z=>268-190*z/limit
  svg+=ticks(X,78,458)+axis(21,268,'Percent')+label(315,507,yName.slice(0,42),'middle',16)
  for(const p of [1,5,10,25,50,75,90,95,99]){
   const pos=Z(jStat.normal.inv(p/100,0,1))
   svg+=line(84,pos,545,pos,grid)+label(76,pos+4,p,'end')
  }
  svg+=frame(84,78,461,380)+'<defs><clipPath id="normalArea"><rect x="84" y="78" width="461" height="380"/></clipPath></defs><g clip-path="url(#normalArea)">'+line(X(m-limit*s),78+380,X(m+limit*s),78,'#b51e24',1.7)+'</g>'
  data.slice().sort((a,b)=>a.y-b.y).forEach((d,i)=>{
   const p=(i+.625)/(n+.25)
   svg+=dot(X(d.y),Z(jStat.normal.inv(p,0,1)),'Row '+d.i+' · '+fmt(d.y)+' · '+fmt(100*p)+'%')
  })
  ;[['Mean',fmt(m)],['StDev',fmt(s)],['N',n],['AD',fmt(model.normal.ad)],['P-Value',prob(model.normal.pv)]].forEach(([l,r],i)=>svg+=pair(l,esc(r),97+i*22))
  return svg+'</svg>'
 }
 function histogram(X,bottom,height){
  const count=hi===lo?1:Math.ceil(Math.log2(n)+1)
  const bins=Array(count).fill(0),w=(hi-lo||1)/count,base=hi===lo?lo-.5:lo
  for(const value of v)bins[Math.min(count-1,Math.floor((value-base)/w))]++
  const density=x=>n*w*jStat.normal.pdf(x,m,s)
  const max=Math.max(...bins,k===8?density(m):0)
  const step=Math.max(1,Math.ceil(max/5)),Y=b=>bottom-b*height/(max*1.08)
  for(let i=step;i<=max;i+=step){
   svg+=line(84,Y(i),k===8?545:768,Y(i),grid)
   if(k!==8)svg+=label(74,Y(i)+4,i,'end')
  }
  bins.forEach((b,i)=>svg+=bar(X(base+i*w),Y(b),X(base+w)-X(base),bottom-Y(b),fmt(base+i*w)+' to '+fmt(base+(i+1)*w)+' · '+b))
  if(k===8){
   const points=Array.from({length:181},(_,i)=>{const x=lo+(hi-lo)*(i/150-.1);return X(x)+','+Y(density(x))})
   svg+='<polyline fill="none" stroke="#b51e24" stroke-width="2.5" points="'+points.join(' ')+'"/>'
  }
 }
 if(k===8){
  const {ad,pv,confidence,interval:meanCI}=model.normal
  const X=scale(lo,hi,84,545,.1)
  svg+=ticks(X,60,246)
  histogram(X,246,186)
  svg+=frame(84,60,461,186)+frame(84,282,461,55)
  const spread=1.5*(q3-q1),a=v.find(x=>x>=q1-spread),b=v.findLast(x=>x<=q3+spread)
  svg+=line(X(a),309,X(q1),309,'#444')+line(X(q3),309,X(b),309,'#444')+bar(X(q1),296,X(q3)-X(q1),26,'IQR')+line(X(med),296,X(med),322,'#333',2)
  for(const x of [a,b])svg+=line(X(x),301,X(x),317,'#444')
  for(const x of v)if(x<a||x>b)svg+=dot(X(x),309,fmt(x))
  const alpha=1-confidence/100
  // Conservative distribution-free median bounds from binomial order statistics.
  let rank=0
  while(rank<n/2&&jStat.binomial.cdf(rank,n,.5)<=alpha/2)rank++
  const limits=rank?[v[rank-1],v[n-rank]]:null
  const C=scale(Math.min(...meanCI,...(limits||[])),Math.max(...meanCI,...(limits||[])),84,545)
  svg+=label(315,365,confidence+'% Confidence Intervals','middle',15)+ticks(C,380,476)+frame(84,380,461,96)
  svg+=label(75,410,'Mean','end')+interval(C,406,meanCI[0],m,meanCI[1])+label(75,453,'Median','end')
  svg+=limits?interval(C,449,limits[0],med,limits[1]):label(314,453,'Sample too small for finite bounds')
  const skew=n/((n-1)*(n-2))*v.reduce((t,x)=>t+((x-m)/s)**3,0)
  const kurt=n*(n+1)/((n-1)*(n-2)*(n-3))*v.reduce((t,x)=>t+((x-m)/s)**4,0)-3*(n-1)**2/((n-2)*(n-3))
  svg+=label(671,63,'Anderson-Darling Normality Test')
  ;[['A-Squared',fmt(ad)],['P-Value',prob(pv)],['Mean',fmt(m)],['StDev',fmt(s)],['Variance',fmt(s*s)],['Skewness',fmt(skew)],['Kurtosis',fmt(kurt)],['N',n],['Minimum',fmt(lo)],['1st Quartile',fmt(q1)],['Median',fmt(med)],['3rd Quartile',fmt(q3)],['Maximum',fmt(hi)]].forEach(([l,r],i)=>svg+=pair(l,esc(r),83+18*i+(i>=2?10:0)+(i>=8?10:0)))
  const sdCI=[1-alpha/2,alpha/2].map(p=>s*Math.sqrt((n-1)/jStat.chisquare.inv(p,n-1)))
  ;[['Mean',meanCI],['Median*',limits],['StDev',sdCI]].forEach(([name,bounds],i)=>{
   svg+=label(671,351+53*i,confidence+'% Confidence Interval for '+name)
   if(bounds)svg+=pair(fmt(bounds[0]),fmt(bounds[1]),372+53*i)
   else svg+=label(671,372+53*i,'Unavailable')
  })
  return svg+label(84,522,'* Median limits use binomial order statistics. Coverage is at least the stated level.','start',12)+'</svg>'
 }
 const fit=k===7,anova=k===0
 const top=fit||anova?82:60,end=fit?545:768,bottom=458
 const X=u?scale(u.lo,u.hi,84,end):scale(lo===hi?lo-.5:lo,lo===hi?hi+.5:hi,84,end)
 if(hist){
  svg+=ticks(X,top,bottom)+axis(21,260,'Frequency')
  histogram(X,bottom,bottom-top)
 }else{
  const bounds=anova?groups.flatMap(g=>g.limits):[lo,hi]
  if(fit)bounds.push(model.intercept+model.slope*u.lo,model.intercept+model.slope*u.hi)
  const bands=[]
  if(fit&&model.bands){
   const n=data.length,crit=jStat.studentt.inv(.5+model.confidence/200,n-2)
   for(const pred of [false,true]){
    if(!(model.bands&(pred?2:1)))continue
    const pts=Array.from({length:81},(_,i)=>{
     const x=u.lo+i*(u.hi-u.lo)/80,estimate=model.intercept+model.slope*x
     const h=crit*model.fit[0]*Math.sqrt(Number(pred)+1/n+(x-u.m)**2/u.ss)
     bounds.push(estimate-h,estimate+h)
     return [x,estimate-h,estimate+h]
    })
    bands.push({pts,pred})
   }
  }
  if(Number.isFinite(model.reference))bounds.push(model.reference)
  const Y=scale(Math.min(...bounds),Math.max(...bounds),bottom,top)
  for(const z of Y.ticks)svg+=line(84,Y(z),end,Y(z),grid)+label(75,Y(z)+4,fmt(z),'end')
  svg+=axis(20,260,yName)
  if(Number.isFinite(model.reference)){
   const py=Y(model.reference)
   svg+=line(84,py,end,py,'#964607',1.3)+label(end-5,py-5,'Ref = '+fmt(model.reference),'end',12)
  }
  bands.forEach(({pts,pred},j)=>{
   const hue=pred?'#793a91':'#00865b',py=200+j*26
   for(const k of [1,2])svg+='<polyline stroke="'+hue+'" fill="none" stroke-dasharray="6 3" stroke-width="1.6" points="'+pts.map(p=>X(p[0])+','+Y(p[k])).join(' ')+'"/>'
   svg+=line(572,py,603,py,hue,2)+label(611,py+4,model.confidence+'% '+(pred?'PI':'CI'),'start')
  })
  if(u){
   svg+=ticks(X,top,bottom)
   if(fit){
    svg+=titleLine(model.equation)+line(X(u.lo),Y(model.intercept+model.slope*u.lo),X(u.hi),Y(model.intercept+model.slope*u.hi),'#b51e24',2)
    model.fit.forEach((val,i)=>svg+=pair(['S','R-sq','R-sq(adj)'][i],i?val:fmt(val),103+23*i))
   }
   data.forEach(d=>svg+=dot(X(d.x),Y(d.y),'Row '+d.i+' · '+d.x+', '+d.y))
  }else{
   const center=i=>84+684*(i+.5)/keys.length
   if(anova)svg+=titleLine(model.confidence+'% CI for the Mean')+label(84,526,'The pooled standard deviation is used to calculate the intervals.','start',12)
   groups.forEach((g,i)=>{
    const x=center(i),w=Math.min(48,198/keys.length)
    svg+=label(x,479,keys[i].slice(0,Math.floor(76/keys.length)))
    if(anova){
     if(i)svg+=line(center(i-1),Y(groups[i-1].m),x,Y(g.m),blue)
     svg+=line(x,Y(g.limits[0]),x,Y(g.limits[1]),blue,1.8)+dot(x,Y(g.m),fmt(g.m))
     for(const v of g.limits)svg+=line(x-10,Y(v),x+10,Y(v),blue,2)
     return
    }
    const span=1.5*(g.q3-g.q1),a=g.v.find(n=>n>=g.q1-span),b=g.v.findLast(n=>n<=g.q3+span)
    if(k===3){
     svg+=line(x,Y(a),x,Y(g.q1),'#333')+line(x,Y(g.q3),x,Y(b),'#333')+bar(x-w,Y(g.q3),2*w,Y(g.q1)-Y(g.q3),'IQR')+line(x-w,Y(g.med),x+w,Y(g.med),'#333',2)
     for(const v of [a,b])svg+=line(x-w/2,Y(v),x+w/2,Y(v),'#333')
    }
    const seen=new Map()
    for(const d of data.filter(d=>d.x===keys[i])){
     if(k===3&&d.y>=a&&d.y<=b)continue
     const count=seen.get(d.y)||0;seen.set(d.y,count+1)
     svg+=dot(x+Math.min(w,Math.ceil(count/2)*9)*(count%2?1:-1),Y(d.y),'Row '+d.i+' · '+d.x+' · '+d.y)
    }
   })
  }
 }
 return svg+frame(84,top,end-84,bottom-top)+label((84+end)/2,505,(hist?yName:xName).slice(0,58),'middle',16)+'</svg>'
}
