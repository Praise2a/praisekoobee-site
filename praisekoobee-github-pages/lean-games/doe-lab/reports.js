import {map,trace} from './maps.js'
import {actual,meets,families,gaussian,random,letter,shuffle} from './missions.js'
import {esc,table,fmt,saveFile} from './ui.js'
import * as ordinary from './stats.js'
import * as surfaces from './stats2.js'
import * as taguchi from './taguchi.js'
import {renderAnalysis} from './charts.js'
import {renderSurface} from './surfaces.js'
import {renderRobust} from './robust-plots.js'
import {point} from './methods.js'
import {audit,equation} from './report-math.js'
import {runChart,influence,signedNormal,halfNormal,terrain,gagePlots} from './report-plots.js'
import {workbook,download,graphImage} from './report-export.js'

const num=v=>Number.isFinite(v)?v!==0&&Math.abs(v)<.0001?v.toExponential(3):fmt(v,5):'—'
const pct=v=>Number.isFinite(v)?fmt(100*v,2)+'%':'—'
const button=(cmd,name,attr='')=>'<button type="button" data-rp="'+cmd+'" '+attr+'>'+name+'</button>'
const card=(title,content)=>'<section class="rp-card"><h3>'+title+'</h3>'+content+'</section>'
const note=t=>'<p class="rp-note">'+t+'</p>'
const grid=a=>table(a[0],a.slice(1).map(row=>row.map(v=>typeof v==='number'?num(v):esc(v??'—'))))
function example(m,engine){
 const rand=random(17291),rob=engine===taguchi
 const plan=engine.design(m.id,{reps:m.id==='2A'?2:1,centers:m.id==='2A'?4:undefined,n:8})
 const rows=rob||['2C','2D'].includes(m.id)?plan:shuffle(plan,1357)
 const batches=new Map()
 return rows.map(r=>{
   if(!batches.has(r.block))batches.set(r.block,gaussian(rand))
   const mean=m.model(r.x,r),offset=(m.id==='2C'?3:m.id==='2D'?.12:0)*batches.get(r.block)
   return {...r,y:mean+offset+m.sd*gaussian(rand)*(rob?mean:1),y2:m.model2?m.model2(r.x)+gaussian(rand)*(m.sd2||0):null}
 })
}
function diagnostics(d){
 const data=[['Run','Observed','Fit','Residual','Std residual','Leverage','Cook D','Deleted residual','Review'],...d.runs.map(r=>[r.order,r.y,r.fit,r.e,r.z,r.h,r.cook,r.deleted,r.flags.join(', ')])]
 return data
}
function coefficients(d,id){
 const two=['1A','2A','2B','2C'].includes(id)
 return [['Term','Estimate','SE','t','df','p','95% lower','95% upper','VIF','Seq SS','Adj SS',...(two?['Effect']:[])],
 ...d.coeff.map(t=>[t.name,t.b,t.se,t.t,t.df,t.p,t.lo,t.hi,t.vif,t.seq,t.partial,...(two?[/^[A-K]+(\/−?[A-K]+)?$/.test(t.name)?2*t.b:null]:[])])]
}
function anova(f){
 return [['Source','df','SS','MS','F','p','Error stratum'],...f.anova.map(t=>[t.name,t.df,t.ss,t.ms,t.f,t.p,t.stratum||''])]
}
function stats(d){
 return [['S','R²','Adjusted R²','Predicted R²','PRESS','Error df'],[d.s,d.r2,d.adj,d.pred,d.press,d.split?null:d.df]]
}
function metrics(items){
 return '<div class="rp-metrics">'+items.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'
}
function fitSummary(d){
 return metrics(d.split?[['R²',pct(d.r2)],['Whole df',d.coeff[0].df],['Subplot df',d.coeff.find(t=>t.stratum==='Subplot')?.df],['Observations',d.runs.length]]:
 [['S',num(d.s)],['R²',pct(d.r2)],['R² adjusted',pct(d.adj)],['R² predicted',pct(d.pred)]])
}
function estimateReport(d,m){
 const alias=d.coeff.some(t=>t.name.includes('/'))
 const special=m.id==='2D'
 return card('Coefficients & 95% confidence limits',grid(coefficients(d,m.id))+
 note('Effects use high minus low for two-level contrasts. Intervals are pointwise. Sequential SS follows the displayed order. Adjusted SS conditions on the other terms. '+(d.split?'Use the stratum-specific tests in ANOVA.':d.mix?'The no-intercept blend model uses component contrasts in ANOVA.':'VIF measures variance inflation from the remaining columns.'))+
 (alias?note('Paired terms share a column. The coefficient estimates the combined effect. The equation uses the first member as its representative.'):''))
 +card(d.mix?'Equation in component fractions':'Coded equation','<p class="rp-equation">'+esc(equation(d.coeff,m.factors))+'</p>'+
 (special?note('A² and B² represent category contrasts 3x² − 2. Numeric interpolation between categories is inappropriate.'):'<h4>Equation in operating units</h4><p class="rp-equation">'+esc(equation(d.coeff,m.factors,true))+'</p>')+
 note(m.factors.map((f,i)=>letter(i)+' = '+f.name+' '+f.unit).join(' &nbsp; / &nbsp; '))+
 (m.id==='2A'?note('Curvature equals 1 at the joint center and 0 at the corners. Do not interpolate this indicator.'):'')+
 (d.coeff.some(t=>t.name.startsWith('Block'))?note('Block terms retain contrast coding. Use zero for average block conditions.'):''))
}
function graphTools(container){
 for(const svg of container.querySelectorAll('svg[viewBox]')){
   if(svg.classList.contains('ic')||svg.hasAttribute('data-ready'))continue
   svg.dataset.ready='1'
   const row=document.createElement('div')
   row.className='rp-graphbar'
   row.innerHTML=button('zoom','Enlarge')+button('copy','Copy chart')+button('png','PNG')
   svg.after(row)
 }
}
export function openReports(m,source,coach,count=3,handover=null){
 const id=m.id,rob=id.startsWith('5'),surface=/^[34]/.test(id),mix=id.startsWith('4')
 const engine=rob?taguchi:surface?surfaces:ordinary
 const original=source||example(m,engine)
 m={...m,factors:m.factors.slice(0,original[0].x.length),confirmN:count}
 const F=m.factors,fields=m.response2?['y','y2']:['y']
 const titles=[m.response,m.response2],units=[m.unit,m.unit2]
 let rows=original.map(r=>({...r})),which=0,current='Summary',fits,d,fit,ys,active,edits=0,poor=0,rot=38,axis=2,hold=0
 const name='DOE-'+id
 const dialog=document.createElement('dialog')
 dialog.className='doe rp';dialog.setAttribute('aria-label','DOE statistical workspace')
 document.body.append(dialog)
 const $=q=>dialog.querySelector(q)
 const sourceLabel=()=> (source?'Mission trials':'Sample study')+(edits?' · '+edits+' edited values':'')
 const worksheet=()=>[['RunOrder','StdOrder','PtType','Block',...F.map(f=>f.name+' '+f.unit),...(rob?['Noise 1','Noise 2','Noise 3',...(id==='5B'?['Signal']:[])]:[]),...fields.map((_,j)=>titles[j]+' '+units[j])],
 ...rows.map((r,i)=>[i+1,r.std,point(id,r.x),r.block,...r.x.map((v,j)=>actual(F[j],v)),...(rob?[...r.noise,...(id==='5B'?[r.signal]:[])]:[]),...fields.map(k=>r[k])])]
 function recalc(){
   fits=fields.map(k=>engine.analyze(id,rows.map(r=>({...r,y:r[k]}))))
   fit=fits[which];ys=rows.map(r=>r[fields[which]])
   active={...m,response:titles[which],unit:units[which]}
   d=audit(fit,ys)
 }
 recalc()
 const groups=[
 ['Study',['Summary','Decision brief','Worksheet','Gage R&R']],
 ['Analysis',rob?['Robust design']:!d?[]:['Model & ANOVA','Coefficients',...(!d.mix&&!d.split&&!d.coeff.some(t=>t.name.includes('/'))?['Compare models']:[]),'Fits & influence']],
 ['Graphs',rob?['Run chart']:!d?['Run chart']:['Run chart',...(mix?['Simplex','Response trace']:!surface?['Response map']:[]),...(!surface?['Effects',...(id!=='2D'?['Half-normal',...(fit.terms.filter(t=>Number.isFinite(t.t)).length>=3?['Normal effects']:[])]:[]),'Main effects',...(id.startsWith('2')||id==='1A'&&fit.terms.some(t=>t.name==='AB')?['Interactions']:[]),...(['2A','2B','2C'].includes(id)?['Cube']:[])]:[]),'Residuals']],
 ['Prediction',surface?['3D surface','Optimizer']:rob?[]:d?['Prediction']:[]],
 ['Reference',['Methods']]]
 const list=groups.flatMap(g=>g[1])
 dialog.innerHTML='<div class="rp-top"><div><small>PRAISE KOOBEE &nbsp; / &nbsp; DOE LAB</small><strong>Statistical workspace</strong></div><div>'+button('csv','CSV')+button('xlsx','Excel')+button('print','Print / PDF')+button('close','Close ×')+'</div></div>'+
 '<div class="rp-layout"><aside aria-label="Output navigator">'+groups.map(([key,items])=>items.length?'<small>'+key+'</small>'+items.map(item=>button('view',item,'data-item="'+esc(item)+'"')).join(''):'').join('')+'</aside>'+
 '<div class="rp-doc"><div class="rp-meta"><select aria-label="Navigate output">'+list.map(item=>'<option>'+esc(item)+'</option>').join('')+'</select><span></span>'+button('coach','Interpretation')+'</div><div class="rp-title"></div><div class="rp-coach"></div><article></article><div class="rp-bottom">Praise Koobee &nbsp; / &nbsp; Industrial experiments &nbsp; • &nbsp; Simulated data</div></div></div><output role="status"></output>'
 const article=$('article')
 const observer=new MutationObserver(()=>graphTools(article))
 observer.observe(article,{childList:true,subtree:true})
 dialog.onclose=()=>{observer.disconnect();dialog.remove()}
 dialog.showModal()
 let timeout
 function message(t){$('output').textContent=t;clearTimeout(timeout);timeout=setTimeout(()=>$('output').textContent='',3600)}
 const context=()=>id+' · '+families[id]+' · '+rows.length+' runs · '+sourceLabel()
 function summary(){
   const dynamic=id==='5B',unit=dynamic?'mL/m':units[which]
   const target=dynamic?'10 ± 0.2 mL/m':which?m.goal2:m.goal+' '+m.unit
   const highlights=rob?metrics([['Control settings',fit.groups.length],['Noise patterns',8],['Signals',dynamic?3:1],['Target',esc(m.goal)]]):d?fitSummary(d):''
   const values=rob?fit.groups.map(g=>dynamic?g.slope:g.mean):ys
   const n=values.length
   if(!n)return note('Complete every noise cycle before summarizing the results.')
   const center=ordinary.avg(values),ordered=[...values].sort((a,b)=>a-b)
   const sd=Math.sqrt(ordinary.norm2(values.map(v=>v-center))/(n-1))
   const median=(ordered[Math.floor((n-1)/2)]+ordered[Math.floor(n/2)])/2
   const pass=values.filter(v=>surface?(which?v<=(mix?4+1e-9:530):v>=(mix?94:525)):meets(m,v)).length
   const both=surface?rows.filter(r=>meets(m,r.y,r.y2)).length:null
   const kind=dynamic?'cycle slopes':rob?'cycle means':'runs'
   const reading=v=>fmt(v,4)+' '+unit
   const performance='<b>'+pass+' of '+n+' '+kind+' ('+pct(pass/n)+')</b> met the '+esc(dynamic?'slope':titles[which].toLowerCase())+' target of '+esc(target)+'. '+
     (surface?'<b>'+both+' of '+n+'</b> met both limits. ':'')+'The observed range was '+fmt(ordered[0],4)+' to '+reading(ordered[n-1])+'.'
   let caution='',action='',detail=''
   const actionLink=(view,text)=>button('view',text,'data-item="'+esc(view)+'"')
   if(rob){
     const ranked=fit.groups.map((g,i)=>({...g,i})).filter(g=>Number.isFinite(g.sn)).sort((a,b)=>b.sn-a.sn)
     const top=ranked[0]
     caution=top?'Cycle '+(top.i+1)+' had the highest signal-to-noise ratio ('+fmt(top.sn,2)+' dB). Its '+(dynamic?'slope':'mean')+' of '+reading(values[top.i])+(meets(m,values[top.i])?' met':' missed')+' the target.':'No cycle had an estimable signal-to-noise ratio. Check the within-cycle variation.'
     action='Compare stability across noise conditions, then confirm the target on fresh cycles.'
     detail=card('Stability across control settings',table(['Cycle',dynamic?'Slope':'Mean','S/N (dB)','Target'],values.map((v,i)=>[i+1,num(v),num(fit.groups[i].sn),meets(m,v)?'Met':'Missed']))+actionLink('Robust design','Compare noise responses'))
   }else if(d){
     const flagged=d.runs.filter(r=>r.flags.length)
     const lack=fit.anova.find(t=>t.name==='Lack of fit'&&Number.isFinite(t.p)&&t.p<.05)
     const key=d.coeff.filter(t=>/^[A-K]$/.test(t.name)).sort((a,b)=>Math.abs(b.b)-Math.abs(a.b))
     const screen=['1A','2A','2B','2C'].includes(id)
     const calc=mix&&which===1
     if(d.split){
       caution='The '+new Set(rows.map(r=>r.block)).size+' independent '+(id==='2C'?'heats':'shift windows')+' determine how precisely you can estimate the hard-to-change factor. Runs within a window share its conditions.'
       action='Review the whole-unit and subplot residuals separately before choosing settings.'
     }else if(calc){
       caution='Blend cost is calculated from the recipe. An exact cost fit says nothing about coating consistency.'
       action='Check the coating score prediction interval before selecting a low-cost recipe.'
     }else if(d.pred==null){
       caution=d.df===0?'The model uses all '+n+' runs to estimate '+d.coeff.length+' coefficients. There is no independent error estimate.':d.r2==null?'The response has no measurable spread. R² cannot be interpreted.':'At least one run is essential to estimating the model. Leave-one-out prediction cannot be assessed.'
       action='Add independent replicates to assess prediction error before using these estimates for a production decision.'
     }else{
       const gap=100*(d.r2-d.pred)
       caution='The model explains '+pct(d.r2)+' of observed variation. Predicted R² is '+pct(d.pred)+' when each run is left out in turn'+(gap>.005?', a gap of '+fmt(gap,2)+' percentage points.':'.')
       if(d.pred<0)caution+=' The sum of squared prediction errors is '+fmt(-100*d.pred,2)+'% higher than the sum of squared deviations from the overall mean.'
       if(d.pred<0||d.df<=3)caution+=' With '+d.coeff.length+' coefficients fitted to '+n+' runs, individual trials can strongly affect the estimates. A high R² can reflect noise as well as repeatable effects.'
       action=d.pred<0?'Treat the fit as exploratory. Check influential trials and confirm the leading effects with independent runs.':lack?'The lack-of-fit test suggests the model misses a pattern. Review the model form before optimization.':id==='1A'?'Check whether interactions could explain the leading effects. Use a follow-up design to separate them.':'Check residuals for drift and changing spread, then verify the candidate on fresh stock.'
     }
     const model=fit.anova.find(t=>t.name==='Model')
     const fitText=d.split?'Each error stratum has its own estimate of spread. A pooled S would hide that distinction.':
       (d.s==null?'': 'S estimates the residual standard deviation at '+reading(d.s)+'. ')+
       'The fit uses '+d.coeff.length+' coefficients with '+d.df+' error degrees of freedom. '+
       (d.adj!=null?'Adjusted R² is '+pct(d.adj)+' after accounting for the number of terms. ':'')+
       (d.press!=null&&!calc?'Leave-one-out root mean squared error is '+reading(Math.sqrt(d.press/n))+' (PRESS '+num(d.press)+'). ':'')+
       (Number.isFinite(model?.p)?'Overall model F = '+num(model.f)+' with p = '+num(model.p)+'.':'')
     detail=card('Model reliability',note(fitText)+
       (flagged.length?note('Review '+flagged.length+' flagged '+(flagged.length===1?'trial':'trials')+' in the operator log. '+flagged.slice(0,4).map(r=>'Run '+r.order+' · '+r.flags.join(', ')).join(' / ')+'. A flag alone does not justify removing a trial.'):'')+
       '<div class="rp-actions">'+actionLink('Fits & influence','Inspect individual runs')+(list.includes('Compare models')?actionLink('Compare models','Compare simpler models'):'')+'</div>')
     if(screen&&key.length){
       const leading=key.slice(0,3)
       detail+=card('Largest estimated main effects',note('Each effect is the fitted change from low to high in '+unit+', averaged across the other coded factors. A negative sign means the response falls. Interactions can change the effect at a specific setting.')+
         table(['Control','Low → high','Effect','95% interval','p-value'],leading.map(t=>{
           const f=F[t.name.charCodeAt(0)-65]
           return [t.name+' · '+f.name,actual(f,-1)+' → '+actual(f,1)+' '+f.unit,num(2*t.b),t.lo==null?'Unavailable':num(2*t.lo)+' to '+num(2*t.hi),num(t.p)]
         }))+note('Ranked by absolute magnitude. These pointwise intervals do not adjust for comparing multiple terms.')+actionLink('Effects','Review all effects'))
     }
   }
   return highlights+card('What the results mean',note(performance)+note(caution)+note('<b>Next step</b> · '+action))+
     card(esc(titles[which])+' by run',runChart(ys,titles[which]+' · '+units[which])+
       note((dynamic?'The chart shows pump output at different speeds. The statistics below summarize fitted slopes. ':rob?'The statistics below summarize the nine cycle means. ':'')+'These trials deliberately vary settings. The percentage meeting target does not estimate production yield.')+
       table(['Mean','Median','Sample SD','Minimum','Maximum'],[[center,median,sd,ordered[0],ordered[n-1]].map(num)]))+
     detail+(fit.notes||[]).map(n=>note(esc(n))).join('')+
     (d?card('Analysis of variance',grid(anova(fit))):'')+
     card('Factor key',table(['Code','Factor','Unit','Observed settings'],F.map((f,i)=>[letter(i),f.name,f.unit,[...new Set(rows.map(r=>r.x[i]))].sort((a,b)=>a-b).map(v=>actual(f,v)).join(' · ')])))
 }
 function brief(){
   const tested=new Map(rows.map(r=>[r.x.join(','),r.x]))
   const trials=[...tested.values()].map(x=>{
     const [a,b]=fits.map(f=>f.predict(x,count))
     const supported=Number.isFinite(a.mean)&&!a.extrapolation&&(!b||Number.isFinite(b.mean)&&!b.extrapolation)
     const ok=supported&&meets(m,a.mean,b?.mean)
     const loss=surface?b.mean:rob?-a.sn:id==='2C'?Math.abs(a.mean-205):id==='2B'?-a.mean:a.mean
     return {a,b,x,ok,loss}
   })
   const feasible=trials.filter(t=>t.ok&&Number.isFinite(t.loss)&&(!rob||Number.isFinite(t.a.sn))).sort((a,b)=>a.loss-b.loss)
   const best=feasible[0]
   const describe=x=>F.map((f,i)=>f.name+' '+actual(f,x[i])+' '+f.unit).join(' · ')
   const reference=handover&&!edits
   const target=esc(m.goal+' '+m.unit+(surface?' · '+m.goal2:''))
   const output=reference?card('Recorded decision · '+(handover.release==='0'?'Release with monitoring':handover.release==='1'?'Hold for investigation':'No release decision'),note(describe(handover.x))+
      table(['Response','Predicted','Confirmed','Prediction check'],handover.pp.map((p,i)=>[i?m.response2:id==='5B'?'Slope':m.response,num(p.mean),num(i?handover.r.y2:handover.r.y),['Outside','Inside'][+handover.r.inside[i]]+(mix&&i===1?' calculated tolerance':' interval')]).map((row,i)=>{if(handover.r.inside[i]==null)row[3]='Unavailable';return row}))+
      note((handover.r.pass?'Target met. ':'Target missed. ')+(handover.r.pass&&handover.r.inside.every(v=>v===true)?'The simulation supports monitored release.':'Hold and investigate the gap before release.'))):''
   return card('Production question',note(esc(m.objective))+note('Acceptance target · '+target)+note('This report uses simulated data. Verify recommendations independently before any plant change.'))+
     output+card('What the trial settings support',note('Ranked settings meeting the fitted targets · '+feasible.length+' of '+tested.size+' tested combinations. '+(rob?'Ranked by highest predicted S/N.':surface?'Ranked by lowest fitted cost or energy.':'Only tested settings are compared.'))+
     (best?note('<b>Candidate for confirmation</b><br>'+describe(best.x))+table(['Setting',id==='5B'?'Slope':m.response,'95% prediction interval',...(surface?[m.response2]:rob?['S/N dB']:[])],feasible.slice(0,3).map(({x,a,b})=>[x.map((v,i)=>actual(F[i],v)).join(' / '),num(a.mean),a.lo==null?'Unavailable':num(a.lo)+' – '+num(a.hi),...(surface?[num(b.mean)]:rob?[num(a.sn)]:[])]))+
     (best.a.lo!=null&&(!meets(m,best.a.lo,best.b?.hi??best.b?.mean)||!meets(m,best.a.hi,best.b?.hi??best.b?.mean))?note('<b>Check the margin.</b> The leading estimate meets the target, but a prediction interval extends beyond a limit.'):'')+
     note('Intervals apply to the average of '+count+(rob?' new cycles.':' new independent trials.')+' Screening several candidates can overstate performance. Confirm on fresh stock.') :note('Review the operating limits and the model before choosing a confirmation run.')))+
     card('Next shift',note(esc(m.caution))+note(esc(coach))+(edits?note('Edited scenario. The recorded release decision applies only to the original data.'):''))
 }
 function sheet(){
   const data=worksheet()
   return note('Edit the response columns and select Refit. Changes affect only this workspace until it closes. Export to keep your copy. Calculated recipe cost stays fixed.')+
   '<div class="rp-actions">'+button('refit','Refit responses')+button('reset','Restore original')+'</div>'+
   table(data[0],data.slice(1).map((r,i)=>r.map((v,j)=>{
     const l=j-r.length+fields.length
     if(l<0||mix&&l===1)return esc(v)
     return '<input type="number" step="any" required data-cell="'+i+' '+l+'" aria-label="Run '+(i+1)+' '+titles[l]+'" value="'+v+'">'
   })))
 }
 function compare(){
   const allowed=t=>/^[A-K²]+$/.test(t.name)&&!(d.coeff.some(a=>a.name.includes('/'))&&t.name.length===1)
   return note('Explore a smaller model. Adding an interaction or square retains its parent terms. Blocks, the center contrast and aliased columns stay fixed. The mission uses the original model.')+
    '<div class="rp-choices">'+d.coeff.map((t,i)=>'<label><input type="checkbox" data-term="'+i+'" checked '+(!allowed(t)?'disabled':'')+'>'+esc(t.name)+'</label>').join('')+'</div><div class="rp-comparison"></div>'
 }
 function refitTerms(el){
   const boxes=[...article.querySelectorAll('[data-term]')]

   const parent=(a,b)=>a!==b&&a.length<=b.length&&[...a].every(l=>b.includes(l))
   if(el){
     const name=d.coeff[+el.dataset.term].name
     for(const b of boxes){
       const other=d.coeff[+b.dataset.term].name
       if(b.disabled||b===el)continue
       if(el.checked&&parent(other,name))b.checked=true
       if(!el.checked&&parent(name,other))b.checked=false
     }
   }
   const keep=boxes.filter(b=>b.checked).map(b=>+b.dataset.term)
   const alt=audit(fit,ys,keep)
   $('.rp-comparison').innerHTML=table(['Model','S','Adjusted R²','Predicted R²','PRESS','Error df'],[['Original',d],['Selected',alt]].map(([k,o])=>[k,num(o.s),pct(o.adj),pct(o.pred),num(o.press),o.df]))+
    note('Use engineering knowledge alongside prediction error. Repeated selection on this dataset can make validation look too optimistic.')+estimateReport(alt,m)
 }
 function predict(){
   return note('Select tested factor levels. Predictions use the mission model and the average of '+count+' new runs, subject to the design limits.')+
    '<div class="rp-choices">'+F.map((f,i)=>'<label>'+esc(f.name)+'<select data-factor="'+i+'">'+[...new Set(rows.map(r=>r.x[i]))].map(v=>'<option value="'+v+'">'+actual(f,v)+' '+f.unit+'</option>').join('')+'</select></label>').join('')+'</div><div class="rp-pred"></div>'
 }
 function updatePrediction(){
   const x=[...article.querySelectorAll('[data-factor]')].map(el=>+el.value)
   const p=fit.predict(x,count)
   $('.rp-pred').innerHTML=!Number.isFinite(p.mean)||p.extrapolation?note('Unsupported combination. Choose a tested setting.'):metrics([['Estimate',num(p.mean)],['95% PI low',num(p.lo)],['95% PI high',num(p.hi)],['Target',m.goal]])
 }
 function draw(){
   $('.rp-doc').scrollTop=0
   $('.rp-meta span').textContent=context()
   $('.rp-meta select').value=current
   for(const b of dialog.querySelectorAll('aside [data-item]'))b.setAttribute('aria-current',String(b.dataset.item===current))
   const dual=fields.length>1&&!['Decision brief','Worksheet','Gage R&R','Optimizer','Methods'].includes(current)
   $('.rp-title').innerHTML='<h2>'+esc(current)+'</h2>'+(dual?titles.map((t,i)=>button('response',esc(t),'data-index="'+i+'" aria-pressed="'+(i===which)+'"')).join(''):'')
   $('.rp-coach').textContent=({
     'Decision brief':'Use this page for shift handover. Distinguish fitted estimates from fresh measurements.',
     'Residuals':'Check the scatter around zero. A funnel suggests uneven variance. A run-order trend suggests drift. Look for systematic departures on the normal plot.',
     'Compare models':'Select or remove terms and compare predicted R² with adjusted R². The worksheet and mission model remain intact.',
     'Coefficients':'Read the units and coding before interpreting a sign. A confidence interval that includes zero leaves the direction uncertain.',
     'Fits & influence':'Check unusually influential trials against the operator log. Investigate the reason before changing any observation.',
     'Worksheet':'Rows are independent runs or planned observations within a group. Repeated readings of a single piece are not design replicates.',
     'Model & ANOVA':'Check error degrees of freedom first. Compare p-values with effect sizes and the process target. Inspect the residual plots before recommending a setting.'
   })[current]||(current==='Gage R&R'?'The gauge exercise uses separate reference measurements. Compare repeatability with operator variation.':coach)
   article.className=''
   article.replaceChildren()
   switch(current){
    case 'Summary':article.innerHTML=summary();break
    case 'Decision brief':article.innerHTML=brief();break
    case 'Worksheet':article.innerHTML=sheet();break
    case 'Coefficients':article.innerHTML=estimateReport(d,m);break
    case 'Compare models':article.innerHTML=compare();refitTerms();break
    case 'Prediction':article.innerHTML=predict();updatePrediction();break
    case 'Fits & influence':
     article.innerHTML=(d.runs.every(r=>Number.isFinite(r.cook))?card('Influence by run',influence(d)+note('Dashed reference at 4/n. Investigate flagged trials before considering exclusion.')):'')+
       note(d.split?'Ordinary deletion diagnostics would ignore shared whole-unit error. Inspect both residual strata.':'Flags use |standardized residual| > 2, leverage > 2p/n or Cook’s D > 4/n. A dash indicates an unavailable diagnostic.')+grid(diagnostics(d));break
    case 'Gage R&R':article.innerHTML=button('g1','Gauge Q1','aria-pressed="'+!poor+'"')+button('g2','Gauge Q2','aria-pressed="'+!!poor+'"')+gagePlots(m,poor);break
    case 'Normal effects':article.innerHTML=card('Signed standardized effects',signedNormal(fit)+note('Look for separated terms at either end. Signs show direction. Shared error estimates and aliases limit interpretation.'));break
    case 'Response trace':trace(article,x=>fit.predict(x).mean,F.map(f=>esc(f.name)),esc(titles[which]));break
    case 'Simplex':
    case 'Response map':
     article.innerHTML=note(mix?'Blends sum to 100%. Compare the two target boundaries before confirming a substitution.':id==='1B'?'Model slice within coded bounds. Untested combinations need confirmation.':'Discrete predictions only. Unestimated curvature or aliases make intermediate settings unreliable.')+'<div class="map-host"></div>'
     map(article.querySelector('.map-host'),{names:F.map(f=>esc(f.name)),points:rows.map(r=>r.x),mix,continuous:id==='1B',label:esc(titles[which]),physical:(i,v)=>actual(F[i],v),predict:x=>fit.predict(x).mean,pass:x=>meets(m,fits[0].predict(x).mean,fits[1]?.predict(x).mean)})
     break
    case 'Half-normal':article.innerHTML=card('Half-normal plot of effects',halfNormal(fit)+note('Look for terms separated from the trend. Magnitudes omit direction. Treat this as an exploratory screen, especially with few terms or different error strata.'));break
    case 'Run chart':article.innerHTML=card(titles[which],runChart(ys,titles[which]+' · '+units[which]));break
    case 'Robust design':renderRobust(article,m,rows,fit);break
    case 'Optimizer':renderSurface(article,{...m,desirability:true},rows,...fits,x=>message('Candidate · '+x.map((v,i)=>actual(F[i],v)+' '+F[i].unit).join(' / ')))
      $('.ds-go').textContent='Show candidate settings';break
    case '3D surface':
     article.innerHTML='<div class="rp-choices"><label>Rotate<input type="range" min="-180" max="180" value="'+rot+'" data-rotate></label>'+
     (mix?'':'<label>Hold constant<select data-axis>'+F.map((f,i)=>'<option value="'+i+'" '+(axis===i?'selected':'')+'>'+f.name+'</option>').join('')+'</select></label><label>Fixed level<select data-level>'+[-1,0,1].map(v=>'<option value="'+v+'" '+(hold===v?'selected':'')+'>'+actual(F[axis],v)+' '+F[axis].unit+'</option>').join('')+'</select></label>')+
     '</div><div class="rp-mesh"></div>';mesh();break
    case 'Methods':
     article.innerHTML=card('Study design',note(esc(m.why))+note(esc(m.caution)))+
      card('How to read the output',note('One accepted trial contributes one response. Interval estimates assume a suitable model and error structure. PRESS sums squared leave-one-out errors. Predicted R² equals 1 − PRESS / total corrected SS. Values below zero are retained.')+
      note('A dash marks a statistic that is unavailable or inapplicable. Split plots use separate errors. Robust designs use noise cycles. A simulated gauge exercise is separate from the production worksheet.')+
      '<p><a target="_blank" rel="noopener" href="https://support.minitab.com/en-us/minitab/help-and-how-to/statistical-modeling/doe/how-to/factorial/analyze-factorial-design/interpret-the-results/key-results/">Minitab · interpreting factorial results ↗</a></p><p><a target="_blank" rel="noopener" href="https://www.itl.nist.gov/div898/handbook/pri/section4/pri4.htm">NIST · analysis of DOE data ↗</a></p>'+note('Independent educational simulator. Calculations run in your browser.')) ;break
    default:{
     if(current==='Residuals'&&!(fit.df>0&&fit.sse>0)){article.innerHTML=note('A residual plot needs independent error degrees of freedom and nonzero residual spread. Check for a saturated model or a calculated response.');break}
     article.className='rp-linked'
     renderAnalysis(article,active,rows.map((r,i)=>({...r,y:ys[i]})),fit)
     const tab=[...article.querySelectorAll('[role=tab]')].find(t=>t.textContent===current)
     tab?.click()
    }
   }
   graphTools(article)
 }
 function mesh(){$('.rp-mesh').innerHTML=terrain(m,rows,fit,which,rot,axis,hold)}
 function excel(){
   const sheets={Study:[['DOE Lab','Praise Koobee'],['Study',context()],['Source','Simulated'],['Objective',m.objective],['Response',m.response],['Target',m.goal],['Response 2',m.response2],['Target 2',m.goal2]],Worksheet:worksheet()}
   fits.forEach((f,i)=>{
     const a=audit(f,rows.map(r=>r[fields[i]])),suffix=' '+(i+1)
     if(a){
       sheets['Summary'+suffix]=stats(a);sheets['Coefficients'+suffix]=coefficients(a,id)
       sheets['ANOVA'+suffix]=anova(f);sheets['Diagnostics'+suffix]=diagnostics(a)
     }else if(f.groups)sheets.Cycles=[['Group','A coded','B coded','C coded','Mean','SD','Slope','S-N dB'],...f.groups.map((g,j)=>[j+1,...g.x,g.mean,g.sd,g.slope,g.sn])]
   })
   download(name+'.xlsx',workbook(sheets))
   message('Excel · applied worksheet and full model results')
 }
 function printView(){
   const win=window.open('','_blank')
   if(!win){message('Allow a print window, then try again.');return}
   const view=article.cloneNode(true)
   view.querySelectorAll('input,select').forEach((el,i)=>{
     const src=article.querySelectorAll('input,select')[i]
     el.replaceWith(document.createTextNode(src.tagName==='SELECT'?src.selectedOptions[0]?.text:src.type==='checkbox'?(src.checked?'✓ ':'× '):src.value))
   })
   view.querySelectorAll('details').forEach(el=>el.open=true)
   const css=[...document.querySelectorAll('style,link[rel=stylesheet]')].filter(el=>el.tagName==='STYLE'?/\.doe[ {.-]|\.rp-/.test(el.textContent):/\/(doe-lab|charts|reports|surfaces|robust-plots)\.css/.test(el.href)).map(el=>el.outerHTML).join('')
   win.document.write('<!doctype html><html data-theme="light"><meta charset="utf-8"><base href="'+esc(location.href)+'"><title>'+name+' · '+esc(current)+'</title>'+css+'<style>@page{size:landscape;margin:12mm;background:white}html[data-theme=light],html[data-theme=light] body{color-scheme:light;background:white!important;color:#172e44!important;margin:0}body .doe.rp{position:static;width:100%;max-width:none;padding:0;display:block;max-height:none;height:auto;overflow:visible}body .doe.rp h2{color:#163950;font:600 23px system-ui;margin:10px 0 6px}body .rp .rp-letterhead{display:block;letter-spacing:.12em;color:white;background:#163950;border-bottom:3px solid #118171;padding:11px 14px;font-size:12px;print-color-adjust:exact}body .rp .rp-card{margin:9px 0;padding:11px;break-inside:avoid}body .rp article p{font-size:12px;max-width:none;margin:6px 0}body .rp article .rp-card h3{margin:0 0 6px}body .rp .dr-plot{break-inside:avoid}body .rp .rp-figure{max-height:245px}body .rp .rp-actions{display:none}body .rp :is(.scroll,.dr-scroll,article){overflow:visible;max-height:none}body .rp table :is(td,th){font-size:9px;padding:3px;white-space:normal}body .rp button,.rp-graphbar{display:none!important}svg,tr{break-inside:avoid}</style><main class="doe rp"><b class="rp-letterhead">PRAISE KOOBEE &nbsp; / &nbsp; DOE LAB &nbsp; • &nbsp; SIMULATED STUDY</b><h2>'+esc(current)+(current==='Decision brief'?'':' · '+esc(active.response))+'</h2><p>'+esc(context())+'</p>'+view.outerHTML+'</main>')
   win.onload=()=>win.print()
   win.document.close()
 }
 dialog.oninput=e=>{if(e.target.hasAttribute('data-cell'))e.target.dataset.dirty='true';if(e.target.hasAttribute('data-rotate')){rot=+e.target.value;mesh()}}
 dialog.onchange=e=>{
   const el=e.target
   if(el.matches('.rp-meta select')){if(article.querySelector('[data-dirty]')){el.value=current;message('Refit the changed readings or restore the original worksheet first.');return}current=el.value;draw()}
   if(el.hasAttribute('data-term'))refitTerms(el)
   if(el.hasAttribute('data-factor'))updatePrediction()
   if(el.hasAttribute('data-axis')){axis=+el.value;draw()}
   if(el.hasAttribute('data-level')){hold=+el.value;mesh()}
 }
 dialog.onclick=async e=>{
   const b=e.target.closest('[data-rp]')
   if(!b)return
   const action=b.dataset.rp
   if(action==='close')return dialog.close()
   if(action==='dismiss')return
   if(action==='coach'){$('.rp-coach').hidden=!$('.rp-coach').hidden;return}
   if(['csv','xlsx','view','print','close'].includes(action)&&current==='Worksheet'&&article.querySelector('[data-dirty]')){
     message('Refit the changed readings or restore the original worksheet first.');return
   }
   if(action==='csv')return saveFile(name+'-worksheet',worksheet())
   if(action==='xlsx')return excel()
   if(action==='print')return printView()
   if(['zoom','png','copy'].includes(action)){
     const svg=b.parentElement.previousElementSibling
     if(action==='zoom'){
       const modal=document.createElement('dialog')
       modal.className='rp-big';modal.innerHTML=button('dismiss','Close ×')+'<div></div>'
       const clone=svg.cloneNode(true)
       modal.querySelector('div').className='doe-report doe-surfaces'
       modal.querySelector('div').append(clone)
       modal.querySelector('button').onclick=()=>modal.close()
       modal.onclose=()=>modal.remove()
       dialog.append(modal);modal.showModal();return
     }
     try{message(await graphImage(svg,id+' · '+(svg.getAttribute('aria-label')||current)+' · '+sourceLabel(),action==='copy'))}catch{message('Unable to save this chart. Use Print / PDF.')}
     return
   }
   if(action==='view')current=b.dataset.item
   if(action==='response'){which=+b.dataset.index;recalc()}
   if(action==='g1'||action==='g2')poor=+(action==='g2')
   if(action==='reset'){rows=original.map(r=>({...r}));edits=0;recalc()}
   if(action==='refit'){
     const draft=rows.map(r=>({...r}))
     for(const field of article.querySelectorAll('[data-cell][data-dirty]')){
       const [i,j]=field.dataset.cell.split(' ').map(Number)
       const value=field.valueAsNumber
       if(!Number.isFinite(value)||Math.abs(value)>1e9||rob&&value<=0){field.focus();message('Enter valid finite readings. Robust responses must be positive.');return}
       draft[i][fields[j]]=value
     }
     rows=draft;edits=rows.reduce((a,r,i)=>a+fields.filter(k=>r[k]!==original[i][k]).length,0)
     recalc();current='Summary';message('Refitted · mission record unchanged')
   }
   if(action!=='dismiss')draw()
 }
 draw()
}
