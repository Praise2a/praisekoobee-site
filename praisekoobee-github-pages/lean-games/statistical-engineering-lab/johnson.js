import {logPhi,fmt} from './methods.js?v=laney21'
import {esc} from './plot.js?v=steps23'
const sum=v=>v.reduce((s,x)=>s+x,0)
function normal(values){
 const v=values.slice().sort((a,b)=>a-b),n=v.length,m=sum(v)/n,s=Math.sqrt(sum(v.map(x=>(x-m)**2))/(n-1))
 if(!(s>0&&Number.isFinite(s)))throw Error('Use finite measurements with variation.')
 const ad=-n-sum(v.map((x,i)=>(2*i+1)*(logPhi((x-m)/s)+logPhi((m-v[n-1-i])/s))))/n
 const a=ad*(1+.75/n+2.25/(n*n))
 const p=a<.2?-Math.expm1(-13.436+101.14*a-223.73*a*a):a<.34?-Math.expm1(-8.318+42.796*a-59.938*a*a):a<.6?Math.exp(.9177-4.279*a-1.38*a*a):a>13?0:Math.exp(1.2937-5.709*a+.0186*a*a)
 return {v,m,s,ad,p,values}
}
export function johnson(y,criterion,table){
 if(y.length<10||!(criterion>0&&criterion<1))throw Error('Use at least ten observations and a p-value criterion between zero and one.')
 const original=normal(y),{v}=original,n=v.length,candidates=[]
 function add(family,z,fn,expression){
  const values=y.map(fn)
  if(!values.every(Number.isFinite)||Math.max(...values)===Math.min(...values))return
  const fit=normal(values)
  candidates.push({...fit,family,z,expression})
 }
 const quant=t=>{
  const h=Math.min(n-1,Math.max(0,n*jStat.normal.cdf(t,0,1)-.5)),i=Math.floor(h)
  return v[i]+(h-i)*(v[Math.min(n-1,i+1)]-v[i])
 }
 for(let j=5;j<=125;j++){
  const z=j/100,[u,l,h,w]=[-3,-1,1,3].map(i=>quant(i*z)),a=l-u,b=h-l,c=w-h
  if(Math.min(a,b,c)<=0)continue
  if(a*c>b*b){
   const r=Math.exp(Math.acosh((a+c)/(2*b)))
   const P=(c-b/r)/(r-1/r)/(r-1),Q=(b-P*(r-1))/(1-1/r)
   const xi=l-P+Q,scale=2*Math.sqrt(P*Q)
   if(scale>0)add('SU',z,x=>Math.asinh((x-xi)/scale),'asinh((Y − ('+xi+')) / '+scale+')')
  }else if(a*c<b*b){
   const t=(a+b)*(b+c)/(a*c)-2,r=Math.exp(Math.acosh(t/2))
   const K=(a*r-b)/(b*r*r-a*r)
   const L=u-a*(1+K*r)/(r-1),U=u+a*(1+K*r)/(K*(r-1))
   if(K>0&&L<v[0]&&U>v[n-1])add('SB',z,x=>Math.log((x-L)/(U-x)),'ln((Y − ('+L+')) / ('+U+' − Y))')
  }
  if(b>a){
   const L=u-a*a/(b-a)
   if(L<v[0])add('SL',z,x=>Math.log(x-L),'ln(Y − ('+L+'))')
  }
 }
 const best=candidates.sort((a,b)=>b.p-a.p)[0]
 const selected=original.p<=criterion&&best&&best.p>criterion
 const fits=[original,...best?[best]:[]]
 table('Anderson-Darling Normality Test',['Data','N','AD','P-Value'],fits.map((r,i)=>[i?'Best candidate · '+r.family:'Original',n,r.ad,r.p]))
 if(best)table('Transformation Selection',['Family','Z','P-Value criterion','Decision'],[[best.family,best.z,criterion,selected?'Transform':original.p>criterion?'Keep original':'No acceptable fit']])
 if(selected){
  table('Transformation Function',['Family','Standardized transformation'],[[best.family,'('+best.expression+' − ('+best.m+')) / '+best.s]])
  table('Transformed Data',['Row','Original','Transformed'],y.map((t,i)=>[i+1,t,(best.values[i]-best.m)/best.s]))
 }
 return {chart:{johnson:fits},note:(selected?'The candidate exceeds the criterion. Apply the same monotone function to specification limits before any capability analysis.':original.p>criterion?'The original data already exceed the criterion. Retain their units.':'No candidate exceeded the criterion. Check process stability and alternative distributions.')+' This training search uses interpolated quantiles, a 0.01 grid and approximate Anderson–Darling p-values. Desktop parameters can differ. Validate on fresh data.'}
}
export function johnsonGraph(fits,title){
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 440" font-family="Arial" font-size="13" text-anchor="middle" role="img" aria-label="'+esc(title)+'"><rect width="850" height="440" fill="white"/><text x="425" y="32" font-size="20">Johnson Transformation</text>'
 fits.forEach(({v,m,s,ad,p,family},j)=>{
  const start=60+410*j,X=x=>start+324*(x-v[0])/(v.at(-1)-v[0]),Y=z=>207-44*z
  svg+='<text x="'+(start+162)+'" y="59">Normal Probability Plot · '+(j?family+' candidate':'Original')+'</text><rect x="'+start+'" y="70" width="324" height="274" fill="none" stroke="#87939b"/>'
  for(const t of [1,10,50,90,99]){
   const y=Y(jStat.normal.inv(t/100,0,1))
   svg+='<text x="'+(start-24)+'" y="'+(y+4)+'">'+t+'%</text><path d="M'+start+' '+y+'h324" stroke="#e1e6eb"/>'
  }
  const a=Math.max(v[0],m-3*s),b=Math.min(v.at(-1),m+3*s)
  svg+='<path d="M'+X(a)+' '+Y((a-m)/s)+'L'+X(b)+' '+Y((b-m)/s)+'" stroke="#b83224" stroke-width="2"/>'
  v.forEach((x,i)=>{svg+='<circle cx="'+X(x)+'" cy="'+Y(jStat.normal.inv((i+.7)/(v.length+.4),0,1))+'" r="3" fill="#1565ad"><title>'+fmt(x)+'</title></circle>'})
  for(let i=0;i<4;i++){
   const x=v[0]+i*(v.at(-1)-v[0])/3
   svg+='<text x="'+X(x)+'" y="365">'+Number(x.toPrecision(4))+'</text>'
  }
  svg+='<text x="'+(start+162)+'" y="403">AD = '+fmt(ad)+'   ·   P-Value = '+fmt(p)+'</text>'
 })
 return svg+'</svg>'
}
