import {table,f} from './ui.js?v=nelson58'
import {cdf,agreementCI} from './quality.js?v=nelson58'
import {logGamma} from '../doe-lab/stats.js'
const sum=a=>a.reduce((u,v)=>u+v,0)
const mean=a=>sum(a)/a.length
// Upper tail of a chi-square with integer df, by gamma recurrence.
function tail(df,x){
 if(!Number.isFinite(x))return null
 if(x===0)return 1
 const h=x/2
 let q=df%2?2*cdf(-Math.sqrt(x)):Math.exp(-h)
 for(let j=df%2?.5:1;j<df/2;j++)q+=Math.exp(j*Math.log(h)-h-logGamma(j+1))
 return Math.min(1,q)
}
function kappas(m,cats){
 const n=m.length,r=m[0].length,pairs=n*r*(r-1)
 const counts=m.map(row=>{
  const c=new Map()
  for(const v of row)c.set(v,(c.get(v)||0)+1)
  return c
 })
 const freq=cats.map(c=>sum(counts.map(row=>row.get(c)||0))/(n*r))
 const p2=sum(freq.map(x=>x*x)),p3=sum(freq.map(x=>x**3))
 const obs=sum(counts.map(row=>sum([...row.values()].map(v=>v*(v-1)))))/pairs
 const se=Math.sqrt(2/pairs)
 const out=cats.map((c,i)=>{
  const p=freq[i],both=sum(counts.map(row=>{const v=row.get(c)||0;return v*(v-1)}))/pairs
  return p>0&&p<1?[(both-p*p)/(p*(1-p)),se]:[null,null]
 })
 out.push(p2<1?[(obs-p2)/(1-p2),se*Math.sqrt(Math.max(0,p2+p2*p2-2*p3))/(1-p2)]:[null,null])
 return out
}
export function agreementTables(study,level=.95,full=true,showErrors=true){
 const {matrices,all,parts,N,R,ref,ops,results,known,order}=study
 const cats=order.length?order:[...new Set([...all.flat(),...(known?ref:[])])].sort()
 let html='<p>Samples = '+N+' · Appraisers = '+ops.length+' · Trials = '+R+'. A match requires agreement on every applicable rating of a sample. Intervals use exact binomial bounds, one-sided at 0% and 100%.</p>'
 function block(title,combined,standard){
  const list=combined?[all]:matrices
  const prefix=combined?[]:['Appraiser'],id=j=>combined?[]:[ops[j]]
  const counts=[],stats=[],ordinal=[],errors=[]
  list.forEach((m,j)=>{
   const record=results[combined?ops.length:j],k=record[standard?2:1],r=m[0].length
   const ci=agreementCI(k,N,level)
   counts.push([...id(j),N,k,(100*k/N).toFixed(2),'('+ci.map(v=>(v*100).toFixed(2)).join(', ')+')'])
   if(standard&&showErrors){
    const mixed=m.filter(row=>new Set(row).size>1).length
    const wrong=cats.map(c=>m.filter((row,i)=>ref[i]===c&&new Set(row).size===1&&row[0]!==c).length)
    errors.push([...id(j),...wrong,mixed,N-k])
   }
   if(!full)return
   const sets=standard?m[0].map((_,h)=>kappas(m.map((row,i)=>[row[h],ref[i]]),cats)):[kappas(m,cats)]
   ;[...cats,'Overall'].forEach((name,i)=>{
    const vals=sets.map(a=>a[i]).filter(v=>v[0]!==null)
    const valid=vals.length===sets.length
    const est=valid?mean(vals.map(v=>v[0])):null
    const se=valid?Math.sqrt(sum(vals.map(v=>v[1]**2)))/vals.length:null
    const z=se?est/se:null
    stats.push([...id(j),name,f(est,6),f(se,7),f(z,4),z===null?'—':cdf(-z).toFixed(4)])
   })
   if(order.length){
    const v=record[standard?7:6]
    if(standard){
     const se=Math.sqrt(2*(2*N+5)/(9*N*(N-1)*r)),z=Number.isFinite(v)?(v+(v>0?-2:2)/(r*N*(N-1)))/se:null
     ordinal.push([...id(j),f(v,6),f(se,7),f(z),z===null?'—':cdf(-z).toFixed(4)])
    }else{
     const chi=Number.isFinite(v)?v*r*(N-1):NaN
     ordinal.push([...id(j),f(v,6),f(chi),N-1,Number.isFinite(chi)?tail(N-1,chi).toFixed(4):"—"])
    }
   }
  })
  html+='<section class="session"><h3>'+title+'</h3><h4>Assessment Agreement</h4>'+table([...prefix,'# Inspected','# Matched','Percent',Number((100*level).toFixed(4))+'% CI'],counts)
  if(errors.length)html+='<h4>Assessment Disagreement</h4>'+table([...prefix,...cats.map(c=>'All wrong when standard is '+c),'Mixed','# Disagreed'],errors)
  if(full)html+='<h4>Fleiss’ Kappa Statistics</h4>'+table([...prefix,'Response','Kappa','SE Kappa','Z','P(vs > 0)'],stats)
  if(ordinal.length)html+='<h4>Kendall’s '+(standard?'Correlation Coefficient':'Coefficient of Concordance')+'</h4>'+table([...prefix,...(standard?['Coef','SE Coef','Z','P']:['Coef','Chi-Sq','DF','P'])],ordinal)
  html+='</section>'
 }
 if(R>1)block('Within Appraisers',false,false)
 if(known)block('Each Appraiser vs Standard',false,true)
 if(ops.length>1)block('Between Appraisers',true,false)
 if(known&&ops.length>1)block('All Appraisers vs Standard',true,true)
 if(full&&known)html+='<p>For comparisons with the standard, kappa is averaged over paired rating columns. A dash marks an undefined statistic.</p>'
 if(showErrors&&known){
  const bad=parts.map((p,i)=>[p,ref[i],...matrices.map(m=>m[i].filter(v=>v!==ref[i]).length)]).filter(r=>r.slice(2).some(Boolean))
  html+='<h3>Disagreement by Sample · Incorrect Ratings</h3>'+(bad.length?table(['Sample','Standard',...ops],bad):'<p>No disagreements.</p>')
 }
 return html
}
