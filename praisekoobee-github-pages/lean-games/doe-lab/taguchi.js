// L9(3^4) columns 1–3 crossed with all three binary noises.
// Signals are measured values. Control and environmental levels are coded.
import {seq,sum,avg,norm2,dot,factorial,groupBy,key,qr,t95,prediction} from './stats.js'

const controls=seq(9,r=>[Math.floor(r/3)-1,r%3-1,(Math.floor(r/3)+r%3)%3-1])
const noiseArray=factorial(3)
const signals=id=>id==='5B'?[20,30,40]:[1]
const valid=x=>Array.isArray(x)&&x.length===3&&x.every(v=>[-1,0,1].includes(v))
const cellKey=r=>key([...r.noise,r.signal])
const aligned=v=>v.every(Number.isFinite)

export function design(id) {
  if(!['5A','5B'].includes(id)) throw RangeError('Select static or dynamic Taguchi design.')
  let std=0
  return controls.flatMap((x,i)=>noiseArray.flatMap(noise=>
    signals(id).map(signal=>({x:[...x],noise:[...noise],signal,block:i+1,std:++std}))))
}

// One independently crossed outer cycle. The dynamic regression has a fixed zero
// reference and 24 - 1 residual df. No correction/subtraction in either S/N ratio.
export function summarize(id,rows) {
  const y=rows.map(r=>r.y),mean=avg(y),sd=Math.sqrt(norm2(y.map(v=>v-mean))/(y.length-1))
  const M=rows.map(r=>r.signal),dynamic=id==='5B'
  const slope=dynamic?dot(M,y)/norm2(M):null
  const residuals=y.map((v,i)=>v-(dynamic?slope*M[i]:mean))
  const mse=norm2(residuals)/(rows.length-1)
  const signal=dynamic?slope:mean
  const sn=mse>0 && signal!==0 ? 10*Math.log10(signal**2/mse) : null
  return {x:[...rows[0].x],block:rows[0].block,mean,sd,sn,slope,mse}
}

// Orthogonal contrasts on the nine trial summaries, not on the individual noise
// conditions. The two residual df correspond to the unused fourth column of L9.
const features=x=>[1,...x,...x.map(v=>3*v*v-2)]
const blank=()=>({...prediction(null,null),sn:null})
const invalid=message=>({groups:[],effects:[],predict:blank,notes:[message]})
export function analyze(id,rows) {
  const dynamic=id==='5B',size=dynamic?24:8
  if(!['5A','5B'].includes(id)||!Array.isArray(rows)||rows.length!==9*size)
    return invalid('Complete all nine balanced outer cycles before estimating factor effects.')
  if(rows.some(r=>!Number.isFinite(r?.y)||!valid(r.x)||!Array.isArray(r.noise)||r.noise.length!==3||
    !r.noise.every(v=>Math.abs(v)===1)||!signals(id).includes(r.signal)))
    return invalid('Missing or invalid setting, signal, noise challenge or measurement.')
  const grouped=groupBy(rows,r=>key(r.x))
  const groups=[]
  for(const x of controls) {
    const trial=grouped.get(key(x))
    if(trial?.length!==size || new Set(trial.map(cellKey)).size!==size)
      return invalid('Each L9 setting needs all distinct noise and signal combinations. Reconcile the trial log first.')
    groups.push(summarize(id,trial))
  }
  const levelMean=(rows,k)=>aligned(rows.map(t=>t[k])) ? avg(rows.map(t=>t[k])) : null
  const effects=seq(3,i=>({name:'ABC'[i],levels:[-1,0,1].map(v=>{
    const g=groups.filter(t=>t.x[i]===v)
    return {value:v,sn:levelMean(g,'sn'),mean:levelMean(g,'mean'),slope:levelMean(g,'slope')}
  })}))
  const X=groups.map(g=>features(g.x)),z=groups.map(g=>dynamic?g.slope:g.mean)
  const loc=qr(X,z),sn=groups.every(g=>Number.isFinite(g.sn))?qr(X,groups.map(g=>g.sn)):null
  const df=groups.length-loc.b.length
  const mse=loc.sse>1e-24*Math.max(1,norm2(z)) ? loc.sse/df : 0
  const critical=t95(df)
  function predict(x,n=1) {
    if(!valid(x)) return blank()
    const v=features(x),mean=dot(loc.b,v)
    const half=mse>0 && n>0?critical*Math.sqrt(mse*(loc.leverage(v)+1/n)):null
    return {...prediction(mean,half),sn:sn?dot(sn.b,v):null}
  }
  const notes=[
    dynamic?'Dynamic response. Each setting has 24 readings. Fit Y = bM through zero, b = ΣMY / ΣM². MSE = Σ(Y − bM)² / 23. S/N = 10 log₁₀(b²/MSE) dB, unadjusted. Target the slope. Raw response SD includes deliberate signal changes.':
      'Static nominal-the-best. Each setting has 8 readings. S/N = 10 log₁₀(mean² / s²) dB with sample SD (7 df), unadjusted. Compare relative variation before targeting the mean.',
    'L9 averages assume additive control effects. Interactions may be confounded with main effects. The predicted S/N is a point estimate in dB.',
    'Approximate 95% prediction limits apply to the average '+(dynamic?'slope':'mean')+' of fresh complete balanced outer cycles. Fit the nine summaries with 7 coefficients and 2 residual df, assuming independent cycles with similar variance. Individual parts can vary much more.'
  ]
  if(!sn) notes.push('Zero response or zero variance in a cycle. Undefined S/N values and the S/N prediction are withheld.')
  if(!mse) notes.push('There is no measurable unexplained cycle variation. Prediction limits are withheld.')
  return {groups,effects,predict,notes}
}

export function selfTest() {
  const out=[]
  const check=(name,pass,detail)=>out.push({name,pass:!!pass,detail})
  const close=(v,w)=>Number.isFinite(v)&&Math.abs(v-w)<1e-9
  for(const id of ['5A','5B']) {
    const rows=design(id),dynamic=id==='5B',size=dynamic?24:8
    const pairwise=seq(3).every(i=>seq(i).every(j=>
      new Set(controls.map(x=>key([x[i],x[j]]))).size===9))
    const blocks=groupBy(rows,r=>r.block)
    const complete=blocks.size===9&&[...blocks.values()].every(g=>
      g.length===size && new Set(g.map(cellKey)).size===size &&
      g.every(r=>signals(id).includes(r.signal)) &&
      seq(3).every(i=>sum(g.map(r=>r.noise[i]))===0 &&
        seq(i).every(j=>sum(g.map(r=>r.noise[i]*r.noise[j]))===0)))
    check(id+' · orthogonal arrays',rows.length===size*9 && pairwise && complete,
      'Each control pair covers all 9 combinations. '+size+' distinct balanced outer readings per setting.')
    // Output = (target + C) M ± 2. The balanced perturbation is orthogonal to M.
    const target=dynamic?10:80
    const reference=analyze(id,rows.map(r=>({...r,y:(target+r.x[2])*r.signal+2*r.noise[0]})))
    const v=4*size/(size-1)
    check(id+' · S/N and location',reference.groups.length===9 && reference.groups.every(g=>{
      const z=target+g.x[2]
      return close(dynamic?g.slope:g.mean,z) && close(g.mse,v) && close(g.sn,10*Math.log10(z*z/v))
    }) && close(reference.predict([0,0,0]).mean,target),
    'Known response, ±2 balanced noise. Location, unbiased residual mean square and unadjusted dB ratio.')
    const extra=analyze(id,rows.map(r=>({...r,y:(target+r.x[2]+(r.block===1?1:0))*r.signal+2*r.noise[0]})))
    const x=[0,-1,1]
    const bounds=extra.predict(x,3)
    check(id+' · prediction',bounds.hi>bounds.lo && bounds.hi<extra.predict(x,1).hi &&
      !analyze(id,rows.slice(1)).groups.length,
    'Three-cycle limits narrower than one-cycle limits. Missing crossing rejected.')
  }
  return out
}
