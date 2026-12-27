import {fmt} from './methods.js'
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function plot(model,title,yName,xName,color){
 const {k,all,keys,groups,data,u}=model
 const hist=[1,2,6].includes(k),paired=!!u
 const label=(x,y,s,anchor='middle',size=13)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'">'+esc(s)+'</text>'
 const line=(a,b,c,d,stroke='#95a9ba',w=1)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 385" role="img" aria-label="'+esc(title)+'" style="font-family:Arial;background:white;fill:#193958">'+label(400,29,title.slice(0,75),'middle',18)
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
 svg+='<g transform="translate(19 183) rotate(-90)">'+label(0,0,(hist?'Frequency':yName).slice(0,32))+'</g>'+label(427,359,(hist?yName:xName).slice(0,60))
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
