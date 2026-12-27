import {esc} from './plot.js?v=spread9'
import {fmt} from './methods.js?v=tp11'
const pct=p=>(100*p).toFixed(3)+'%'
// Integrate conditional normal rejection over R = sqrt(chi-square(df)).
// Normalize Simpson weights in log space around the density mode.
function tCurve(df,a,cdf){
 const root=Math.sqrt(df),m=Math.sqrt(df-1)
 const critical=df===1?1/Math.tan(Math.PI*a/2):jStat.studentt.inv(1-a/2,df)
 const start=Math.max(0,m-10),steps=df===1?4096:df<6?1024:256
 const weights=[],bounds=[]
 let total=0
 for(let i=0;i<=steps;i++){
  const r=start+(m+10-start)*i/steps
  const log=m?(df-1)*Math.log(r/m)-(r-m)*(r+m)/2:-r*r/2
  const w=Math.exp(log)*(i===0||i===steps?1:i%2?4:2)
  weights.push(w);bounds.push(critical*r/root);total+=w
 }
 return h=>{
  if(h>bounds[steps]+10)return 1
  let sum=0
  for(let i=0;i<=steps;i++)sum+=weights[i]*(cdf(h-bounds[i])+cdf(-h-bounds[i]))
  return Math.min(1,sum/total)
 }
}
export function plan(mode,n,d,p,s,a,k=18){
 const two=k===20,paired=k===21,min=k===18?1:2
 const name=['1-Sample Z','1-Sample t','2-Sample t','Paired t'][k-18]
 const unit=two?'tubes per group':paired?'complete pairs':'independent tubes'
 const spread=paired?'SD of paired differences':two?'Common SD':k===19?'Planning SD':'Known σ'
 const term=two?'μ₁ − μ₂':paired?'μᴅ':'μ − μ₀'

 if(!(s>0&&Number.isFinite(s)&&a>0&&a<1))throw Error('Enter a positive standard deviation and a valid α.')
 if(mode!=='n'&&!(Number.isInteger(n)&&n>=min&&n<=1e7))throw Error('Use a whole sample size from '+min+' to 10,000,000.')
 if(mode!=='d'&&!(d>0&&Number.isFinite(d)))throw Error('Enter a positive difference in mm.')
 if(mode!=='p'&&!(p>a&&p<1))throw Error('Target power must exceed α and be less than 1.')
 const z=jStat.normal.inv(1-a/2,0,1),cdf=x=>jStat.normal.cdf(x,0,1)
 const curves=new Map()
 const power=(size,delta)=>{
  const h=Math.abs(delta/s)*Math.sqrt(size/(two?2:1))
  if(k===18)return cdf(h-z)+cdf(-h-z)
  if(!curves.has(size))curves.set(size,tCurve((size-1)*(two?2:1),a,cdf))
  return curves.get(size)(h)
 }
 if(mode==='n'){
  let lo=min-1,hi=1e7
  if(power(hi,d)<p)throw Error('This plan requires more than 10 million observations.')
  while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(power(mid,d)>=p)hi=mid;else lo=mid}
  n=hi
 }
 if(mode==='d'){
  let lo=0,hi=14
  while(hi<4096&&power(n,hi*s/Math.sqrt(n))<p)hi*=2
  for(let i=0;i<65;i++){const mid=(lo+hi)/2;if(power(n,mid*s/Math.sqrt(n))>=p)hi=mid;else lo=mid}
  d=hi*s/Math.sqrt(n)
 }
 const actual=power(n,d),limit=Math.max(d*1.2,5*s/Math.sqrt(n))
 if(!Number.isFinite(limit)||!Number.isFinite(actual)||!d)throw Error('Use a realistic measurement scale.')
 const note='With '+n+' '+unit+(two?' ('+2*n+' total)':'')+' and '+spread+' = '+fmt(s)+' mm, a true mean shift of ±'+fmt(d)+' mm is detected in '+pct(actual)+' of repeated studies. The chance of missing it is '+pct(1-actual)+'.'+(mode==='n'&&n>min?' With '+(n-1)+' '+unit+', power falls to '+pct(power(n-1,d))+'.':'')
 return {name,term,spread,unit,mode,n,d,p,s,a,actual,note,limit,power}
}
export function planReport({name,term,spread,unit,mode,n,d,p,s,a,actual}){
 return '<h3>'+name+' Test</h3><p>Testing '+term+' = 0 versus '+term+' ≠ 0<br>α = '+a+' &nbsp; '+spread+' = '+fmt(s)+' mm</p><h3>Results</h3><div class="scroll"><table><thead><tr><th>Difference (mm)</th><th>Sample Size<br>('+unit+')</th><th>Target Power</th><th>Actual Power</th></tr></thead><tbody><tr><td>'+fmt(d)+'</td><td>'+n+'</td><td>'+(mode==='p'?'—':fmt(p))+'</td><td>'+actual.toFixed(6)+'</td></tr></tbody></table></div>'
}
export function planPlot({name,unit,n,d,actual,limit,power,low=-limit,high=limit,label="Difference (mm)"},custom,color){
 const X=x=>66+600*(x-low)/(high-low),Y=y=>328-250*y
 let marks='',path=''
 for(let i=0;i<=4;i++){
  const x=low+(high-low)*i/4,y=i/4
  marks+='<path stroke="#ddd" d="M66 '+Y(y)+'h600 M'+X(x)+' 78v250"/><text x="43" y="'+(Y(y)+4)+'">'+y+'</text><text x="'+X(x)+'" y="350">'+Number(x.toPrecision(4))+'</text>'
 }
 for(let i=-180;i<=180;i++){const x=low+(high-low)*(i+180)/360;path+=(i===-180?'M':'L')+X(x)+' '+Y(power(n,x))}
 return '<svg viewBox="0 0 720 394" role="img" aria-label="Power curve for '+n+' '+unit+'" text-anchor="middle" font-family="Arial" font-size="14" fill="#26384b"><text x="366" y="26" font-size="19" font-weight="bold">'+esc(custom.slice(0,60)||'Power Curve for '+name+' Test')+'</text><text x="366" y="52">'+n+' '+unit+' · Power = '+pct(actual)+'</text><rect x="66" y="78" width="600" height="250" fill="white"/>'+marks+'<path stroke="#666" fill="none" d="M66 78v250h600"/><path fill="none" stroke="'+color+'" stroke-width="2.6" d="'+path+'"/><path stroke="#b45021" stroke-dasharray="5 4" fill="none" d="M66 '+Y(actual)+'H'+X(d)+'V328"/><circle fill="#b45021" cx="'+X(d)+'" cy="'+Y(actual)+'" r="5"/><text x="366" y="381">'+label+'</text><text transform="translate(16 203) rotate(-90)">Power</text></svg>'
}
