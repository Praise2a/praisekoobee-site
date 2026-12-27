import {fmt} from './methods.js?v=audit7'
import {esc} from './plot.js?v=audit7'
const ci=(l,h)=>'('+fmt(l)+', '+fmt(h)+')'
const pct=x=>(100*x).toFixed(2)+'%'
const pv=x=>x<.001?'<0.001':x.toFixed(3)
const paragraph=s=>'<p>'+esc(s)+'</p>'
const title=s=>'<h3>'+esc(s)+'</h3>'
function table(name,cols,rows){
 return title(name)+'<div class="scroll"><table><thead><tr>'+cols.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+(typeof v==='number'?fmt(v):esc(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
const desc='Descriptive Statistics'
function inference(m,y,x){
 const {k,all:a,confidence,comparison:c}=m
 const z=k===12,paired=k===11,welch=k===10
 const mu=welch?'μ₁ − μ₂':paired?'μd':'μ'
 const limits=ci(c.lower,c.upper)
 let out=''
 if(welch||paired){
  const names=paired?[y,x]:m.keys
  if(welch)out=title('Method')+paragraph('μ₁ and μ₂ are the population means of '+y+' for '+x+' = '+names[0]+' and '+names[1]+', respectively.')+paragraph('Difference = μ₁ − μ₂. Equal variances are not assumed.')
  out+=table(desc+(welch?' · '+y:''),[welch?x:'Sample','N','Mean','StDev','SE Mean'],m.samples.map((g,i)=>[names[i],g.n,g.m,g.s,g.se]))
  out+=paired?table('Estimation for Paired Difference',['Mean','StDev','SE Mean',confidence+'% CI for μd'],[[a.m,a.s,c.se,limits]])+paragraph('μd is the population mean of '+y+' − '+x+'.'):table('Estimation for Difference',['Difference',confidence+'% CI for Difference'],[[c.estimate,limits]])
 }else{
  out+=table(desc,['N','Mean','StDev','SE Mean',confidence+'% CI for μ'],[[a.n,a.m,a.s,c.se,limits]])+paragraph('μ is the population mean of '+y+'.')
  if(z)out+=paragraph('Known standard deviation = '+fmt(m.sigma))
 }
 return out+title('Test')+paragraph('Null hypothesis          H₀   '+mu+' = '+fmt(c.target))+paragraph('Alternative hypothesis   H₁   '+mu+' ≠ '+fmt(c.target))+table('',z?['Z-Value','P-Value']:['T-Value','DF','P-Value'],[[c.t.toFixed(2),...(z?[]:[welch?c.df.toFixed(2):c.df]),pv(c.pv)]])
}
// Insert and absorb overlapping letter sets for significant Tukey pairs.
function grouping(m){
 let sets=[m.groups.map((_,i)=>i)]
 for(const [i,j] of m.significant){
  const next=sets.flatMap(s=>s.includes(i)&&s.includes(j)?[s.filter(v=>v!==i),s.filter(v=>v!==j)]:[s])
  sets=next.filter((s,i)=>!next.some((t,j)=>(s.length<t.length||s.length===t.length&&j<i)&&s.every(v=>t.includes(v))))
 }
 const order=m.groups.map((_,i)=>i).sort((i,j)=>m.groups[j].m-m.groups[i].m)
 sets.sort((a,b)=>order.findIndex(i=>a.includes(i))-order.findIndex(i=>b.includes(i)))
 return order.map(i=>[m.keys[i],m.groups[i].n,m.groups[i].m,sets.map((s,j)=>s.includes(i)?String.fromCharCode(65+j):'').filter(Boolean).join(' ')])
}
export function report(m,y,x,missing){
 if(m.k>=15)return spreadReport(m,y,x)
 const {all:a,k,tables:t,confidence}=m
 if(k===6||k>=10)return inference(m,y,x)
 if(k===0){
  const [factor,error,total]=t[0][2].map(r=>r.slice())
  factor[0]=x;factor[4]=factor[4].toFixed(2);factor[5]=pv(factor[5]);error.push('','');total.push('','','')
  const [s,r,adj]=t[1][2][0]
  const press=m.groups.reduce((sum,g)=>sum+g.ss/(1-1/g.n)**2,0)
  let out=title('Method')+paragraph('Null hypothesis          H₀   All population means are equal.')+paragraph('Alternative hypothesis   H₁   At least one population mean differs.')+paragraph('Significance level   α = '+fmt(1-confidence/100)+'     ·     Equal variances assumed')+
   table('Factor Information',['Factor','Levels','Values'],[[x,m.keys.length,m.keys.join(', ')]])+
   table('Analysis of Variance',['Source','DF','Adj SS','Adj MS','F-Value','P-Value'],[factor,error,total])+
   table('Model Summary',['S','R-sq','R-sq(adj)','R-sq(pred)'],[[s,pct(r/100),pct(adj/100),pct(Math.max(0,1-press/total[2]))]])+
   table('Means',[x,'N','Mean','StDev',confidence+'% CI'],m.groups.map((g,i)=>[m.keys[i],g.n,g.m,g.s,ci(...g.limits)]))+paragraph('Pooled StDev = '+fmt(s))
  if(t[3])out+=table('Grouping Information Using the Tukey Method and '+confidence+'% Confidence',[x,'N','Mean','Grouping'],grouping(m))+paragraph('Groups with no shared letter differ significantly.')+table(...t[3])
  return out
 }
 if(k===7){
  const {n,ss}=a,df=n-2
  const e=m.data.reduce((s,d)=>s+(d.y-m.intercept-m.slope*d.x)**2,0),b=Math.max(0,ss-e)
  const f=b/(e/df),p=f===0?1:jStat.centralF.cdf(1/f,df,1)
  m.fit=[Math.sqrt(e/df),pct(b/ss),pct(1-(e/df)/(ss/(n-1)))]
  m.equation=y+' = '+fmt(m.intercept)+(m.slope<0?' − ':' + ')+fmt(Math.abs(m.slope))+' '+x
  return title('Regression Equation')+paragraph(m.equation)+table('Model Summary',['S','R-sq','R-sq(adj)'],[m.fit])+table('Analysis of Variance',['Source','DF','SS','MS','F','P'],[['Regression',1,b,b,Number.isFinite(f)?f:'—',Number.isFinite(f)?pv(p):'—'],['Error',df,e,e/df,'',''],['Total',n-1,ss,'','','']])
 }
 if(k===1)return table('Statistics',['Variable','N','N*','Mean','SE Mean','StDev','Minimum','Q1','Median','Q3','Maximum'],[[y,a.n,missing,a.m,a.se,a.s,a.lo,a.q1,a.med,a.q3,a.hi]])
 return '<details class="extras"><summary>Additional lab statistics</summary>'+t.map(row=>table(...row)).join('')+'</details>'
}

function spreadReport(m,y,x){
 const {k,confidence,target,groups,keys,tests}=m
 const term=k===15?'σ':k===16?'σ₁/σ₂':'all population standard deviations'
 const h=k===17?'H₀  All population standard deviations are equal.    H₁  At least one differs.':'H₀  '+term+' = '+fmt(target)+'    H₁  '+term+' ≠ '+fmt(target)
 const limits=k===16?[]:[(k===17?'Bonferroni ':'')+confidence+'% CI for σ']
 return title('Method')+paragraph(k===17?'Levene uses absolute deviations from group medians. Bartlett and the Bonferroni intervals assume normal populations. Results from both settings appear together.':'Two-sided normal-theory analysis of independent observations.')+
 table('Descriptive Statistics',[k===15?'Variable':x,'N','StDev','Variance',...limits],groups.map((a,i)=>[k===15?y:keys[i],a.n,a.s,a.s**2,...(limits.length?[ci(a.lower,a.upper)]:[])]))+
 (k===16?table('Ratio of Standard Deviations',['Sample 1','Sample 2','Ratio',confidence+'% CI using F'],[[...keys,m.estimate,ci(m.lower,m.upper)]]):'')+
 title('Hypotheses')+paragraph(h)+table('Tests',['Method','DF','Test Statistic','P-Value'],tests.map(([name,d,t,p])=>[name,d,t,pv(p)]))
}
export function spreadPlot(m,y,custom,color){
 const multi=m.k===17,ratio=m.k===16
 const points=multi?m.groups.map((a,i)=>[m.keys[i],a.s,a.lower,a.upper]):[[ratio?'Ratio':'StDev',m.estimate,m.lower,m.upper]]
 const high=Math.max(multi?0:m.target,...points.map(p=>p[3]))*1.08
 const X=v=>140+520*v/high,H=140+points.length*48
 const label=custom||((ratio?'Ratio of Standard Deviations':'Standard Deviation')+' of '+y)
 return '<svg viewBox="0 0 720 '+H+'" role="img" aria-label="'+esc(label)+'" font-family="Arial" font-size="14" text-anchor="middle" fill="#253444"><text x="360" y="25" font-size="18" font-weight="bold">'+esc(label.slice(0,65))+'</text><text x="360" y="47">'+m.confidence+'% '+(multi?'Bonferroni ':'')+'Confidence Interval'+(multi?'s':'')+'</text><rect x="140" y="62" width="520" height="'+(H-120)+'" fill="#fff" stroke="#999"/>'+
 Array.from({length:6},(_,i)=>'<path stroke="#ddd" d="M'+(140+i*104)+' 63 V'+(H-59)+'"/><text x="'+(140+i*104)+'" y="'+(H-36)+'">'+Number((high*i/5).toPrecision(4))+'</text>').join('')+
 (multi?'':'<path stroke="#bf3827" stroke-dasharray="5 4" d="M'+X(m.target)+' 62 V'+(H-58)+'"/>')+
 points.map(([key,s,l,u],i)=>'<g transform="translate(0 '+(90+i*48)+')"><text x="128" y="5" text-anchor="end">'+esc(key.slice(0,15))+'</text><path stroke="'+color+'" stroke-width="2" d="M'+X(l)+' -6 v12 m0 -6 H'+X(u)+' m0 -6 v12"/><circle cx="'+X(s)+'" r="5" fill="'+color+'"/></g>').join('')+
 '<text x="400" y="'+(H-9)+'">'+(ratio?'σ₁/σ₂':'Standard deviation')+(multi?'':'   ·   Red line at '+fmt(m.target))+'</text></svg>'
}
