import {fmt} from './methods.js?v=means6'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function plot(model,title,yName,xName,color){
 const {k,all,keys,groups,data,u}=model
 const hist=[1,2,6].includes(k),paired=!!u
 const label=(x,y,s,anchor='middle',size=13)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'">'+esc(s)+'</text>'
 const line=(a,b,c,d,stroke='#95a9ba',w=1)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 385" role="img" aria-label="'+esc(title)+'" style="font-family:Arial;background:white;fill:#193958">'+label(400,29,title.slice(0,75),'middle',18)
 if(model.comparison){
  const {lower,upper,estimate,target,confidence}=model.comparison
  const lo=Math.min(lower,target),hi=Math.max(upper,target),span=hi-lo||1
  const pos=x=>110+580*(x-lo)/span
  svg+=label(400,58,confidence+'% confidence interval · '+(k===12?'Population mean':'Mean difference (first − second)'))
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
 if(k===8||k===9){
  const {n,m,s,v,lo,hi,q1,med,q3}=all
  const {ad,pv,interval,confidence}=model.normal
  const summary=k===8
  const pad=(hi-lo)*.06
  const min=Math.min(lo,...(interval||[]))-pad,max=Math.max(hi,...(interval||[]))+pad
  const X=x=>85+480*(x-min)/(max-min)
  const zmax=Math.max(2.65,jStat.normal.inv(1-.25/n,0,1))
  const Z=z=>185-125*z/zmax
  const bottom=summary?199:310
  const curve=[]
  if(summary){
   const bins=Array(Math.ceil(Math.log2(n)+1)).fill(0),w=(hi-lo)/bins.length
   for(const value of v)bins[Math.min(bins.length-1,Math.floor((value-lo)/w))]++
   const density=x=>n*w*jStat.normal.pdf(x,m,s)
   const height=Math.ceil(Math.max(...bins,density(m))/3)*3,Y=count=>bottom-140*count/height
   for(let i=0;i<=3;i++){
    const count=height*i/3
    svg+=line(85,Y(count),565,Y(count),'#dae4ee')+label(76,Y(count)+4,count,'end')
   }
   svg+=label(85,48,'Frequency','start',12)
   bins.forEach((count,i)=>{
    svg+='<rect x="'+X(lo+i*w)+'" y="'+Y(count)+'" width="'+(X(lo+w)-X(lo))+'" height="'+(bottom-Y(count))+'" fill="'+color+'" stroke="white"><title>'+fmt(lo+i*w)+' to '+fmt(lo+(i+1)*w)+' · '+count+'</title></rect>'
   })
   for(let i=0;i<=160;i++){
    const x=min+(max-min)*i/160
    curve.push([X(x),Y(density(x))])
   }
   const fence=1.5*(q3-q1),a=v.find(x=>x>=q1-fence),b=v.findLast(x=>x<=q3+fence)
   svg+=label(76,234,'Boxplot','end',12)+line(X(a),230,X(b),230,color,2)
   for(const value of [a,b])svg+=line(X(value),222,X(value),238,color,2)
   svg+='<rect x="'+X(q1)+'" y="218" width="'+(X(q3)-X(q1))+'" height="24" fill="#deedf6" stroke="'+color+'"/>'+line(X(med),218,X(med),242,color,3)
   for(const value of v)if(value<a||value>b)svg+='<circle cx="'+X(value)+'" cy="230" r="3" fill="'+color+'"><title>'+fmt(value)+'</title></circle>'
   svg+=label(76,283,'Mean CI','end',12)+line(X(interval[0]),279,X(interval[1]),279,color,3)
   for(const value of interval)svg+=line(X(value),271,X(value),287,color,2)
   svg+='<circle cx="'+X(m)+'" cy="279" r="5" fill="'+color+'"/>'
  }else{
   svg+=label(85,48,'Cumulative percent','start',12)
   for(const pct of [1,5,10,25,50,75,90,95,99]){
    const y=Z(jStat.normal.inv(pct/100,0,1))
    svg+=line(85,y,565,y,'#dae4ee')+label(76,y+4,pct+'%','end',12)
   }
   for(const x of [Math.max(min,m-s*zmax),Math.min(max,m+s*zmax)])curve.push([X(x),Z((x-m)/s)])
   const ordered=data.slice().sort((a,b)=>a.y-b.y)
   ordered.forEach((d,i)=>{
    const p=(i+.625)/(n+.25)
    svg+='<circle cx="'+X(d.y)+'" cy="'+Z(jStat.normal.inv(p,0,1))+'" r="3.7" fill="'+color+'"><title>Row '+d.i+' · '+fmt(d.y)+' · '+fmt(p*100)+'%</title></circle>'
   })
  }
  svg+='<polyline fill="none" stroke="#c75416" stroke-width="2.4" points="'+curve.join(' ')+'"/>'
  svg+=line(85,310,565,310)+line(85,60,85,bottom)
  for(let i=0;i<=4;i++)svg+=label(85+120*i,330,fmt(min+(max-min)*i/4))
  svg+=label(325,354,yName.slice(0,43))+label(325,376,summary?'Orange curve · Fitted normal density scaled to bin counts':'Orange line · Fitted normal distribution','middle',12)
  svg+=label(599,71,'Anderson–Darling','start',16)+line(599,82,780,82)
  const items=[['N',n],['Mean',fmt(m)],['StDev',fmt(s)],['A²',fmt(ad)],['P-value',pv<.0001?'< 0.0001':fmt(pv)]]
  if(summary)items.push(['Median',fmt(med)],[confidence+'% CI low',fmt(interval[0])],['CI high',fmt(interval[1])])
  items.forEach(([l,r],i)=>svg+=label(599,107+27*i,l,'start',14)+label(780,107+27*i,r,'end',14))
  return svg+'</svg>'
 }
 let low=all.lo,high=all.hi,bins=[],width=0,left=u?.lo,right=u?.hi
 if(hist){
  const count=low===high?1:Math.ceil(Math.log2(all.n)+1)
  left=low===high?low-.5:low;right=low===high?high+.5:high
  width=(right-left)/count;bins=Array(count).fill(0)
  for(const d of data)bins[Math.min(count-1,Math.floor((d.y-left)/width))]++
  low=0;high=Math.ceil(Math.max(...bins)/5)*5
 }else{
  let pad=(high-low)*.1||1;low-=pad;high+=pad
 }
 const Y=v=>306-246*(v-low)/(high-low),X=v=>94+666*(v-left)/(right-left)
 for(let i=0;i<=5;i++){
  let val=low+(high-low)*i/5,pos=Y(val)
  svg+=line(94,pos,760,pos,'#dee6ee')+label(86,pos+4,fmt(val),'end')
  if(hist||paired)svg+=label(94+666*i/5,327,fmt(left+(right-left)*i/5))
 }
 svg+=line(94,60,94,306)+line(94,306,760,306)
 svg+='<g transform="translate(19 183) rotate(-90)">'+label(0,0,(hist?'Frequency':yName+' (Y)').slice(0,32))+'</g>'+label(427,359,(hist?yName:xName+' (X)').slice(0,60))
 function dot(x,y,text){svg+='<circle cx="'+x+'" cy="'+Y(y)+'" r="4.5" fill="'+color+'" opacity=".85"><title>'+esc(text)+'</title></circle>'}
 if(hist){
  bins.forEach((b,i)=>{svg+='<rect x="'+X(left+i*width)+'" y="'+Y(b)+'" width="'+666/bins.length+'" height="'+(306-Y(b))+'" fill="'+color+'" stroke="white"><title>'+fmt(left+i*width)+' to '+fmt(left+(i+1)*width)+' · '+b+' readings</title></rect>'})
 }else if(paired){
  data.forEach(d=>dot(X(d.x),d.y,'Row '+d.i+' · '+d.x+', '+d.y))
  if(k===7)svg+=line(X(left),Y(model.intercept+model.slope*left),X(right),Y(model.intercept+model.slope*right),'#c4521a',2)
 }else{
  groups.forEach((g,i)=>{
   const x=94+666*(i+.5)/keys.length,w=Math.min(38,220/keys.length)
   svg+=label(x,328,keys[i].slice(0,Math.floor(74/keys.length)))
   const span=1.5*(g.q3-g.q1),a=g.v.find(n=>n>=g.q1-span),b=g.v.findLast(n=>n<=g.q3+span)
   if(k===3){
    svg+=line(x,Y(a),x,Y(b),color,2)+line(x-w/2,Y(a),x+w/2,Y(a),color)+line(x-w/2,Y(b),x+w/2,Y(b),color)
    svg+='<rect x="'+(x-w)+'" y="'+Y(g.q3)+'" width="'+(2*w)+'" height="'+(Y(g.q1)-Y(g.q3))+'" fill="#e0eef6" stroke="'+color+'"/>'+line(x-w,Y(g.med),x+w,Y(g.med),color,3)
   }
   const same=new Map()
   for(const d of data.filter(d=>d.x===keys[i])){if(k===3&&d.y>=a&&d.y<=b)continue
    const count=same.get(d.y)||0;same.set(d.y,count+1)
    dot(x+Math.min(w,Math.ceil(count/2)*9)*(count%2?1:-1),d.y,'Row '+d.i+' · '+d.x+' · '+d.y)}
   if(k!==3)svg+=line(x-w,Y(g.m),x+w,Y(g.m),'#cb571b',3)
  })
  if(k!==3)svg+=label(427,378,'Orange lines show group means','middle',12)
 }
 return svg+'</svg>'
}
