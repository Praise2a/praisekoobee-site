import {esc} from './plot.js?v=rates8'
const pct=x=>(100*x).toFixed(2)+'%'
const fixed=x=>x.toFixed(6)
const prob=x=>x<.001?'&lt;0.001':x.toFixed(3)
const ci=(l,h)=>'('+fixed(l)+', '+fixed(h)+')'
// Sum conditional table probabilities relative to their largest log weight.
// Include ties in both tails, following the probability-ordering convention.
function fisher(a,b){
 const total=a.x+b.x,lo=Math.max(0,total-b.n),hi=Math.min(total,a.n)
 const log=new Float64Array(hi-lo+1)
 let peak=0
 for(let i=lo;i<hi;i++){
  const w=log[i-lo]+Math.log((a.n-i)*(total-i)/((i+1)*(b.n-total+i+1)))
  log[i-lo+1]=w
  peak=Math.max(peak,w)
 }
 let tail=0,sum=0
 for(const v of log){
  const mass=Math.exp(v-peak)
  if(v<=log[a.x-lo]+1e-8)tail+=mass
  sum+=mass
 }
 return tail/sum
}
export function rates(k,counts,target,confidence){
 const two=k===14
 const samples=counts.slice(0,two?2:1).map(([x,n])=>{
  if(!Number.isInteger(n)||n<1||n>1000000||!Number.isInteger(x)||x<0||x>n)throw Error('Use whole counts. Trials must be 1 to 1,000,000 per sample and events must be between zero and trials.')
  return {n,x,p:x/n}
 })
 if(!two&&!(target>0&&target<1))throw Error('Enter a hypothesized proportion between 0 and 1, such as 0.04 for 4%.')
 const [a,b]=samples,alpha=1-confidence/100,z=jStat.normal.inv(1-alpha/2,0,1)
 const estimate=two?a.p-b.p:a.p
 const variance=s=>s.p*(1-s.p)/s.n
 const se=two?Math.sqrt(variance(a)+variance(b)):Math.sqrt(target*(1-target)/a.n)
 const stat=se?(estimate-target)/se:null
 const p=se?jStat.erfc(Math.abs(stat)/Math.SQRT2):null
 const exact=two?fisher(a,b):null
 const den=1+z*z/a.n
 const center=two?estimate:(estimate+z*z/(2*a.n))/den
 const half=two?z*se:z*Math.sqrt(variance(a)+z*z/(4*a.n*a.n))/den
 const low=two?center-half:Math.max(0,center-half),high=two?center+half:Math.min(1,center+half)
 const sparse=two?samples.some(s=>Math.min(s.x,s.n-s.x)<10):Math.min(a.n*target,a.n*(1-target))<10
 const decision=two&&sparse?exact:p
 const note=(two?'First minus second = '+(100*estimate).toFixed(2)+' percentage points. ':'Observed rejection rate = '+pct(estimate)+'. ')+(sparse?'Small counts. '+(two?'Use Fisher’s exact result here. Treat the normal interval with caution. ':'Check an exact method before making a decision. '):'')+(two&&sparse?'Fisher’s exact test':two?'The separate-estimates test':'The score test')+(decision<alpha?' finds evidence of a difference':' finds insufficient evidence of a difference')+' at α = '+(alpha.toFixed(2))+'.'
 return {k,samples,target,confidence,estimate,low,high,p,stat,exact,note,se,all:{n:samples.reduce((v,s)=>v+s.n,0)}}
}
export function rateReport(m){
 const {samples,target,confidence,estimate,low,high,p,stat,exact,se}=m,two=m.k===14
 const table=(headers,rows)=>'<div class="scroll"><table><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table></div>'
 const test=two?'p₁ − p₂':'p'
 return '<h3>Method</h3><p>'+(two?'Difference = p₁ − p₂ · Separate estimates':'Wilson-score · No continuity correction')+'</p><h3>Descriptive Statistics</h3>'+
 table([...(two?['Sample']:[]),'N','Event','Sample p',...(two?[]:[confidence+'% CI for p'])],samples.map((s,i)=>[...(two?[i+1]:[]),s.n,s.x,fixed(s.p),...(two?[]:[ci(low,high)])]))+
 (two?'<h3>Estimation for Difference</h3>'+table(['Difference',confidence+'% CI for Difference'],[[fixed(estimate),se?ci(low,high):'Unavailable']])+'<p>CI based on normal approximation</p>':'')+
 '<h3>Test</h3><p>Null hypothesis         H₀   '+test+' = '+target+'</p><p>Alternative hypothesis  H₁   '+test+' ≠ '+target+'</p>'+
 table(['Method','Z-Value','P-Value'],[[two?'Normal approximation':'Score',se?stat.toFixed(2):'—',se?prob(p):'—'],...(two?[['Fisher’s exact','—',prob(exact)]]:[])])
}
export function ratePlot(m,title,color){
 const two=m.k===14,name=esc((title||(two?'Difference in Rejection Rates':'Rejection Rate')).slice(0,65))
 const unit=two?'percentage points':'%'
 const value=x=>(x*100).toFixed(2)
 const left=Math.min(m.low,m.target),right=Math.max(m.high,m.target)
 const X=x=>110+580*(x-left)/(right-left||1)
 const text=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>'
 const line=(x,y,u,v)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'"/>'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 325" role="img" aria-label="'+name+'" style="background:white;font:16px Arial">'+text(400,30,name)+text(400,57,'Supplementary lab figure · '+m.confidence+'% confidence interval')
 if(!m.se)return svg+text(400,155,'No estimated variation. See Fisher’s exact test above.')+'</svg>'
 svg+='<g stroke="#ac431e" stroke-dasharray="6 4">'+line(X(m.target),100,X(m.target),238)+'</g>'+text(X(m.target),91,'H₀ · '+value(m.target))
 svg+='<g stroke="'+color+'" stroke-width="3">'+line(X(m.low),172,X(m.high),172)+[m.low,m.high].map(x=>line(X(x),160,X(x),184)).join('')+'</g><circle cx="'+X(m.estimate)+'" cy="172" r="7" fill="'+color+'"/>'+text(X(m.estimate),147,value(m.estimate))
 svg+='<g stroke="#555">'+line(110,238,690,238)+'</g>'
 for(let i=0;i<=5;i++)svg+=text(110+i*116,260,value(left+(right-left)*i/5))
 return svg+text(400,301,(two?'Sample 1 − Sample 2':'Event rate')+' ('+unit+')')+'</svg>'
}
