import {residualPanel} from './charts.js'
import {fmt} from './maps.js'
import {saveFile} from './ui.js'
import {fp,qr} from './stats.js'

const pct=v=>v===null?'—':fmt(v*100)+'%'
const prob=v=>v!=null&&v<.0001?'&lt;0.0001':fmt(v)
const details=(label,body)=>'<details><summary>'+label+'</summary>'+body+'</details>'
export function review(root,s,f,full,options,table,apply){
 const binary=s.type==='binary',transformable=['quadratic','mix','pairs'].includes(s.type)&&!f.exact
 const scale=f.profile?(f.lambda===0?'G ln(response / G)':'G [(response / G)^λ − 1] / λ'):binary?'Log odds':f.lambda===null?'Response':f.lambda===0?'ln(response)':'(response^λ − 1) / λ'
 const equation=scale+' = '+f.terms.map(([name,b],i)=>(b<0?' − ':i?' + ':'')+fmt(Math.abs(b))+(name==='Constant'?'':' '+name)).join('')
 const optional=full.terms.filter(([name])=>name.length===2)
 const edit=!f.exact&&(optional.length||transformable)?details('Model terms and transformation',
 '<p>Main terms stay in the equation to preserve hierarchy. Remove an interaction or square only when the process and supporting trials justify it.</p>'+
 '<div class="ax-row">'+optional.map(([name])=>'<label><input type="checkbox" value="'+name+'" '+(options.omit?.includes(name)?'':'checked')+'>'+name+'</label>').join('')+'</div>'+
 (transformable?'<label>Response scale<select>'+[['none','Original'],['log','Natural logarithm'],['auto','Box–Cox · profile likelihood']].map(([v,n])=>'<option value="'+v+'" '+(options.transform===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label>':'')+
 '<button type="button" data-refit>Refit model</button> <button type="button" data-backward>Backward selection</button><p>Backward selection starts from the full model and drops the least significant optional term while its p-value exceeds 0.05. Treat selected-model p-values and intervals as exploratory.</p><p role="alert"></p>'):''
 const interval=(b,se)=>se?fmt(b-f.crit*se)+' to '+fmt(b+f.crit*se):'—'
 const diagnostics=f.diagnostics.map(({h,residual,std,cook,fitted},i)=>[i+1,...[fitted,residual,std,h,cook].map(fmt),[Math.abs(std)>2?'Residual':'',h>2*f.terms.length/f.y.length?'Leverage':'',cook>4/f.y.length?'Influence':''].filter(Boolean).join(', ')])
 const cols=['Run','Fit',binary?'Deviance residual':'Residual','Standardized','Leverage','Cook’s D','Review']
 const coeff=table(['Term','Estimate','SE','95% interval','p',...(binary?['Odds ratio']:[])],f.terms.map(([name,b,se,p,odds])=>[name,fmt(b),fmt(se),interval(b,se),prob(p),...(binary?[fmt(odds)]:[])]))
 let body=''
 if(!binary&&!f.exact){
 const lack=f.anova.find(a=>a.name==='Lack of fit')
 const message=lack?.p!=null?(lack.p<.05?'Lack of fit is significant at 5%. Investigate missing terms before using the optimizer.':'No significant lack of fit at 5%. Confirm the setting with fresh trials.'):'A separate lack-of-fit test needs replicated settings with nonzero variation and additional distinct settings beyond the fitted terms.'
 body='<div class="ax-summary">'+[['R²',pct(f.r2)],['Adjusted R²',pct(f.adj)],['Predicted R²',pct(f.pred)],['PRESS',fmt(f.press)]].map(([n,v])=>'<div>'+n+'<strong>'+v+'</strong></div>').join('')+'</div>'+
 '<p>'+(f.pred!==null&&f.pred<0?'Leave-one-out prediction error exceeds the variation around the overall mean. Treat this model as exploratory. ':'')+message+'</p>'+
 details('Analysis of variance',table(['Source','df','SS','MS','F','p'],f.anova.map(r=>[r.name,r.df,fmt(r.ss),fmt(r.ms),fmt(r.f),prob(r.p)]))+'<p>Pure error uses independent runs at identical settings. The regression test compares the current model with a constant response.</p>')+
 (f.variance?details('Four-in-one residual plots','<div class="doe-report">'+residualPanel(f)+'</div>'):'')
 }
 if(binary){
 const p=f.fit.p.reduce((a,b)=>a+b)/f.y.length
 const nullD=f.y.reduce((a,v)=>{const r=v/100;return a+100*((r?r*Math.log(r/p):0)+(r<1?(1-r)*Math.log((1-r)/(1-p)):0))},0)
 const G=Math.max(0,nullD-f.fit.deviance)
 body='<p>Likelihood ratio against intercept alone · '+fmt(G)+' on '+(f.terms.length-1)+' df · approximate p '+prob(fp(G/(f.terms.length-1),f.terms.length-1,1e6))+'. Fitted values are reject percentages. Deviance residuals are on the binomial scale.</p>'
 }
 root.innerHTML=edit+'<p class="ax-equation">'+equation+'</p>'+
 (f.profile?'<p>Geometric mean G = '+fmt(f.G)+' · λ = '+f.lambda+' · approximate 95% profile range '+f.profile.range.join(' to ')+'. Search grid −2 to 2 in steps of 0.05. A range reaching a boundary may extend beyond it.</p>':'')+
 (f.lambda!==null?'<p>Statistics use the transformed scale. The map and optimizer show back-transformed fitted values, which estimate typical outcomes. Intervals are conditional on the selected transformation.</p>':'')+
 body+details('Model coefficients · coded units',coeff)+
 (f.exact?'':details('Influence by run',table(cols,diagnostics)+'<p>Review absolute standardized residuals above 2, leverage above twice its mean and Cook’s D above 4/n. Check operating records before dropping any run.</p><button data-export>Download diagnostics CSV</button>'))
 const button=root.querySelector('[data-refit]')
 if(button)button.onclick=()=>{
 const omit=[...root.querySelectorAll('input:not(:checked)')].map(el=>el.value)
 try{apply({omit,transform:root.querySelector('select')?.value})}
 catch(e){root.querySelector('[role=alert]').textContent=e.message}
 }
 const backward=root.querySelector('[data-backward]')
 if(backward)backward.onclick=()=>{
 try{apply({omit:[],transform:root.querySelector('select')?.value},true)}
 catch(e){root.querySelector('[role=alert]').textContent=e.message}
 }
 const download=root.querySelector('[data-export]')
 if(download)download.onclick=()=>saveFile('DOE-diagnostics',[cols,...diagnostics])
}

// Describe confounding for omitted candidate terms on the actual run matrix.
export function aliases(points,X,type){
 if(!['binary','pairs','spread'].includes(type))return ''
 const labels=['I','A','B','C','AB','AC','BC']
 const effects=['AB','AC','BC','ABC'].slice(X[0].length-4)
 const lines=effects.map(name=>{
 const y=points.map(x=>[...name].reduce((v,c)=>v*x['ABC'.indexOf(c)],1))
 const fit=qr(X,y)
 const expression=fit.b.map((v,i)=>Math.abs(v)<1e-7?'':(v<0?' − ':' + ')+fmt(Math.abs(v))+' '+labels[i]).join('').replace(/^ \+ /,'')
 return name+' · '+(!expression?'orthogonal to fitted terms':(fit.sse<1e-9?'fully aliased with ':'projects onto ')+expression)
 })
 return details('Alias structure',lines.join('<br>')+'<p>Replication improves precision. Additional distinct settings are needed to break aliases.</p>')
}

import {power} from './methods.js'
// At the coded center of the other factors, the high-minus-low contrast is 2b.
export function planPower(root,X,type,reps){
 if(!['quadratic','pairs','spread'].includes(type))return
 const fit=qr(X,X.map(()=>1)),n=X.length,p=X[0].length
 root.insertAdjacentHTML('beforeend',details('Power and replication planner',
 '<p>Plan a two-sided test of a coded main effect at 5% significance. Enter the high-minus-low difference and expected residual SD on the '+(type==='spread'?'log SD':'original response')+' scale. Each replicate repeats the complete design independently.</p>'+
 '<div class="ax-row"><label>Factor<select data-factor><option>A</option><option>B</option><option>C</option></select></label><label>Difference<input type="number" step="any" value="1" data-delta></label><label>Residual SD<input type="number" step="any" value="1" data-sd></label><label>Target power (%)<input type="number" value="80" data-target></label></div><p class="ax-band" data-result></p>'))
 const area=root.lastElementChild
 const el=k=>area.querySelector('[data-'+k+']')
 function update(){
 const delta=el('delta').valueAsNumber,sd=el('sd').valueAsNumber,target=el('target').valueAsNumber/100
 if(!(delta>0&&sd>0&&target>0&&target<1)){el('result').textContent='Enter positive values with a target below 100%.';return}
 const v=fit.varB[1+el('factor').selectedIndex]
 const at=r=>power(r/v,n*r-p,delta,sd,.05)
 let r=1
 while(r<=10&&n*r<=300&&!(at(r)>=target))r++
 el('result').textContent='Current power · '+(at(reps)===null?'needs error degrees of freedom':pct(at(reps)))+' · '+(r>10||n*r>300?'Target exceeds this study’s run limit.':'Minimum for target · '+r+' replicate(s), '+n*r+' trials. Change Replicates above and recreate the plan to use it.')
 }
 area.oninput=update;update()
}
