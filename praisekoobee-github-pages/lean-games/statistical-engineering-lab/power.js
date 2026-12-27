import {esc} from './plot.js?v=spread9'
import {fmt} from './methods.js?v=power10'
const pct=p=>(100*p).toFixed(3)+'%'
export function plan(mode,n,d,p,s,a){
 if(!(s>0&&Number.isFinite(s)&&a>0&&a<1))throw Error('Enter a positive known standard deviation and a valid α.')
 if(mode!=='n'&&!(Number.isInteger(n)&&n>=1&&n<=1e7))throw Error('Use a whole sample size from 1 to 10,000,000.')
 if(mode!=='d'&&!(d>0&&Number.isFinite(d)))throw Error('Enter a positive difference in mm.')
 if(mode!=='p'&&!(p>a&&p<1))throw Error('Target power must exceed α and be less than 1.')
 const z=jStat.normal.inv(1-a/2,0,1),cdf=x=>jStat.normal.cdf(x,0,1)
 const power=(size,delta)=>{const h=delta/s*Math.sqrt(size);return cdf(h-z)+cdf(-h-z)}
 if(mode==='n'){
  let lo=0,hi=1e7
  if(power(hi,d)<p)throw Error('This plan requires more than 10 million observations.')
  while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(power(mid,d)>=p)hi=mid;else lo=mid}
  n=hi
 }
 if(mode==='d'){
  let lo=0,hi=14
  for(let i=0;i<65;i++){const mid=(lo+hi)/2;if(power(n,mid*s/Math.sqrt(n))>=p)hi=mid;else lo=mid}
  d=hi*s/Math.sqrt(n)
 }
 const actual=power(n,d),limit=Math.max(d*1.2,5*s/Math.sqrt(n))
 if(!Number.isFinite(limit)||!Number.isFinite(actual)||!d)throw Error('Use a realistic measurement scale.')
 const note='With '+n+' independent tubes and known σ = '+fmt(s)+' mm, a true mean shift of ±'+fmt(d)+' mm is detected in '+pct(actual)+' of repeated studies. The chance of missing it is '+pct(1-actual)+'.'+(mode==='n'&&n>1?' With '+(n-1)+' tubes, power falls to '+pct(power(n-1,d))+'.':'')
 return {mode,n,d,p,s,a,actual,note,limit,power}
}
export function planReport({mode,n,d,p,s,a,actual}){
 return '<h3>1-Sample Z Test</h3><p>Testing μ = μ₀ versus μ ≠ μ₀<br>Calculating power for μ = μ₀ + Δ<br>α = '+a+' &nbsp; Assumed standard deviation = '+fmt(s)+' mm</p><h3>Results</h3><div class="scroll"><table><thead><tr><th>Difference (mm)</th><th>Sample Size</th><th>Target Power</th><th>Actual Power</th></tr></thead><tbody><tr><td>'+fmt(d)+'</td><td>'+n+'</td><td>'+(mode==='p'?'—':fmt(p))+'</td><td>'+actual.toFixed(6)+'</td></tr></tbody></table></div>'
}
export function planPlot({n,d,actual,limit,power},custom,color){
 const X=x=>366+300*x/limit,Y=y=>328-250*y
 let marks='',path=''
 for(let i=0;i<=4;i++){
  const x=limit*(i-2)/2,y=i/4
  marks+='<path stroke="#ddd" d="M66 '+Y(y)+'h600 M'+X(x)+' 78v250"/><text x="43" y="'+(Y(y)+4)+'">'+y+'</text><text x="'+X(x)+'" y="350">'+Number(x.toPrecision(4))+'</text>'
 }
 for(let i=-180;i<=180;i++){const x=limit*(i/180);path+=(i===-180?'M':'L')+X(x)+' '+Y(power(n,x))}
 return '<svg viewBox="0 0 720 394" role="img" aria-label="Two-sided power curve for '+n+' tubes" text-anchor="middle" font-family="Arial" font-size="14" fill="#26384b"><text x="366" y="26" font-size="19" font-weight="bold">'+esc(custom.slice(0,60)||'Power Curve for 1-Sample Z Test')+'</text><text x="366" y="52">Sample size = '+n+' · Power = '+pct(actual)+'</text><rect x="66" y="78" width="600" height="250" fill="white"/>'+marks+'<path stroke="#666" fill="none" d="M66 78v250h600"/><path fill="none" stroke="'+color+'" stroke-width="2.6" d="'+path+'"/><path stroke="#b45021" stroke-dasharray="5 4" fill="none" d="M66 '+Y(actual)+'H'+X(d)+'V328"/><circle fill="#b45021" cx="'+X(d)+'" cy="'+Y(actual)+'" r="5"/><text x="366" y="381">Difference (mm)</text><text transform="translate(16 203) rotate(-90)">Power</text></svg>'
}
