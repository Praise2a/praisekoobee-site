// Three continuous factors or three mixture components. Rows always carry
// *physical fractions* on the simplex, not percentages or pseudocomponents.
import {qr,line,term,t95,invalid,norm2,dot,seq,sum,avg,groupBy,constant,mainCols,
  factorial,prediction} from './stats.js'

export const ROTATABLE_ALPHA=8**.25
const tol=1e-8
const midpoint=[1/3,1/3,1/3]
const origin=[0,0,0]
const vertices=[[1,0,0],[0,1,0],[0,0,1]]
const edgeMids=points=>points.map((x,i)=>x.map((v,j)=>(v+points[(i+1)%points.length][j])/2))
const isMix=id=>['4A','4B','4C'].includes(id)

function basePlan(id,face,centers) {
  switch(id) {
    case '3A': {
      const alpha=face?1:ROTATABLE_ALPHA
      const axes=vertices.flatMap(v=>[-alpha,alpha].map(a=>v.map(w=>a*w || 0)))
      return [...factorial(3),...axes,...seq(centers,()=>origin)]
    }
    case '3B': {
      const pairs=factorial(2)
      return [2,1,0].flatMap(i=>pairs.map(x=>[...x.slice(0,i),0,...x.slice(i)]))
        .concat(seq(centers,()=>origin))
    }
    case '4A': {
      // Degree-three simplex lattice, including all edge thirds and the centroid.
      const lattice=seq(4,i=>seq(4-i,j=>[i/3,j/3,(3-i-j)/3])).flat()
      return [...lattice,midpoint,midpoint]
    }
    case '4B': return [...vertices,...edgeMids(vertices),midpoint,midpoint,midpoint]
    case '4C': {
      // Traverse the feasible hexagon in order, then bisect each actual edge.
      const corners=[[.55,.30,.15],[.55,.15,.30],[.30,.15,.55],
        [.15,.30,.55],[.15,.55,.30],[.30,.55,.15]]
      return [...corners,...edgeMids(corners),midpoint,midpoint,midpoint]
    }
    default:throw RangeError('Unknown surface or mixture mission: '+id)
  }
}
export function design(id,opts={}) {
  const reps=Number(opts.reps??1),centers=Number(opts.centers??(id==='3A'?6:3))
  if(![1,2].includes(reps)) throw RangeError('Choose one or two complete replicates.')
  if(!isMix(id) && (!Number.isInteger(centers) || centers<3 || centers>6))
    throw RangeError('Choose 3 to 6 centers for this surface design.')
  if(Number(opts.blocks??1)!==1) throw RangeError('This mission uses one block.')
  const base=basePlan(id,!!opts.face,centers)
  return seq(reps).flatMap(r=>base.map((x,i)=>({x:[...x],block:1,std:r*base.length+i+1})))
}

function validMix(id,x) {
  const lo=id==='4C'?.15:0, hi=id==='4C'?.55:1
  return Math.abs(sum(x)-1)<=tol && x.every(v=>v>=lo-tol && v<=hi+tol)
}
function validPoint(x) { return Array.isArray(x)&&x.length===3&&x.every(Number.isFinite) }
function region(id,x,alpha) {
  if(isMix(id)) return validMix(id,x)
  const a=x.map(Math.abs).sort((u,v)=>v-u)
  // Facets of a 3-factor BBD cuboctahedron or a CCD with 1 <= alpha <= 2.
  return id==='3B' ? a[0]<=1+tol && sum(a)<=2+tol :
    a[0]+(alpha-1)*a[1]<=alpha+tol
}
function modelCols(id) {
  const cols=mainCols(3)
  if(!isMix(id)) {
    cols.unshift(constant)
    for(let i=0;i<3;i++) cols.push({name:'ABC'[i]+'²',calc:x=>x[i]**2})
  }
  cols.push({name:'AB',calc:x=>x[0]*x[1]},{name:'AC',calc:x=>x[0]*x[2]},
    {name:'BC',calc:x=>x[1]*x[2]})
  return cols
}
const pointKey=x=>x.map(v=>Math.round(v*1e8)).join(',')
export function analyze(id,rows) {
  const mixture=isMix(id)
  if(!mixture && !['3A','3B'].includes(id))return invalid('Select a surface or mixture mission.')
  if(!Array.isArray(rows)||!rows.length||rows.some(r=>!validPoint(r?.x)||!Number.isFinite(r?.y)))
    return invalid('Measurements or settings are missing. Resolve incomplete trials first.')
  if(mixture && rows.some(r=>!validMix(id,r.x)))
    return invalid('Every blend must meet component limits and total exactly 100%.')
  if(new Set(rows.map(r=>r.block??1)).size>1)
    return invalid('Stage 2 models assume one block. Resolve lot or block changes before fitting.')
  const alpha=id==='3A' && rows.some(r=>r.x.some(a=>Math.abs(a)>1+tol))?ROTATABLE_ALPHA:1
  const notes=[]
  const cols=modelCols(id),p=cols.length
  const features=x=>cols.map(c=>c.calc(x))
  const y=rows.map(r=>r.y),X=rows.map(r=>features(r.x)),fit=qr(X,y)
  if(!fit)return invalid('This matrix cannot estimate the proposed model. Restore missing, distinct design points before trying again.')
  const mu=avg(y),n=y.length,ss=norm2(y.map(v=>v-mu))
  const floor=1e-24*Math.max(1,norm2(y)),df=n-p
  const sse=fit.sse>floor?fit.sse:0,mse=df>0?sse/df:null
  const terms=cols.map((c,i)=>{
    const t=term(c.name,fit.b[i],fit.varB[i]*mse,df,'Run')
    // Pure-component coefficients are baseline predictions, not independent effects.
    if(mixture && i<3) { t.t=null; t.p=null }
    return t
  })
  const anova=[line('Model',p-1,Math.max(0,ss-sse),mse,df)]
  if(mixture) {
    // Test b_A=b_B=b_C conditional on the included blending terms. Since
    // A+B+C=1, the reduced model replaces those three columns by an intercept.
    const sameLinear=qr(X.map(v=>[1,...v.slice(3)]),y)
    if(sameLinear) anova.push(line('Linear contrasts',2,Math.max(0,sameLinear.sse-sse),mse,df))
    notes.push('Scheffé quadratic with no intercept. Use fractions summing to 1. A, B and C are pure-component predictions, so individual tests against zero are omitted. Linear contrasts test whether these three predictions are equal with blend terms retained.')
    if(id==='4C')notes.push('Pure vertices are outside the feasible hexagon. Interpret the fitted surface only where every fraction lies between 15% and 55%.')
    if(id==='4B')notes.push('The seven distinct formulations allow one lack-of-fit degree of freedom against the quadratic, with pure error from repeats.')
  } else {
    notes.push('Second-order model in coded factors. The linear coefficient is the slope at the center. Quadratic terms estimate curvature and products estimate interactions.')
    if(id==='3B') notes.push('Box–Behnken leaves the corners untested. Predictions with |A| + |B| + |C| > 2 or any |factor| > 1 are extrapolations.')
    else notes.push(alpha===1?'Face-centered CCD. Axial distance 1 keeps the design inside the factor limits. It is not rotatable.':
      'Rotatable CCD. Axial distance 8^(¼) ≈ 1.682. Combinations beyond the convex hull of the cube and star points are extrapolations.')
  }
  for(let i=mixture?3:1;i<p;i++) anova.push(line(cols[i].name,1,fit.b[i]**2/fit.varB[i],mse,df))
  anova.push(line('Error',df,sse))
  const sites=groupBy(rows,r=>pointKey(r.x))
  const pureDF=n-sites.size,lackDF=sites.size-p
  if(pureDF>0 && lackDF>0) {
    const pureSS=sum([...sites.values()].map(rs=>{
      const means=avg(rs.map(r=>r.y))
      return sum(rs.map(r=>(r.y-means)**2))
    }))
    anova.push(line('Lack of fit',lackDF,Math.max(0,sse-pureSS),pureSS>floor?pureSS/pureDF:null,pureDF))
    anova.push(line('Pure error',pureDF,pureSS>floor?pureSS:0))
    if(pureSS<=floor && sse>0) notes.push('Repeated points show zero variation. Lack-of-fit F test unavailable.')
  }
  anova.push(line('Total',n-1,ss))
  if(!df||!mse) notes.push('No estimable residual spread. Tests and prediction limits withheld. A calculated blend price can be deterministic.')
  if(mixture && ss<=floor)notes.push('Constant response. R² is undefined.')
  if(rows.some(r=>!region(id,r.x,alpha))) notes.push('Review actual settings. At least one trial is outside the planned design region.')
  notes.push('Adjusted term sums of squares need not add. Intervals are 95% per response for the average of fresh independent trials. They do not include optimizer selection uncertainty.')
  const crit=mse>0?t95(df):null
  const predict=(x,count=1)=>{
    if(!validPoint(x) || (mixture && !validMix(id,x))) return {...prediction(null,null),extrapolation:true}
    const v=features(x),mean=dot(v,fit.b)
    const half=crit!==null && count>0?crit*Math.sqrt(mse*(1/count+fit.leverage(v))):null
    return {...prediction(mean,half),extrapolation:!region(id,x,alpha)}
  }
  return {X,terms,anova,df,sse,mse,r2:ss>floor?1-sse/ss:null,
    adj:ss>floor && df>0 ? 1-mse*(n-1)/ss:null,residuals:fit.residuals,predict,notes}
}

export function selfTest() {
  const out=[]
  const check=(name,pass,detail)=>out.push({name,pass:!!pass,detail})
  const close=(a,b)=>Math.abs(a-b)<1e-8
  for(const [id,n,unique] of [['3A',20,15],['3B',15,13],['4A',12,10],['4B',9,7],['4C',15,13]]) {
    const rows=design(id),points=rows.map(r=>r.x)
    const draws=points.map(x=>pointKey(x))
    const ok=points.length===n && new Set(draws).size===unique &&
      design(id,{reps:2}).length===n*2
    if(isMix(id)){
      check(id+' · simplex',ok && draws.filter(a=>a===pointKey(midpoint)).length===3 &&
        points.every(x=>validMix(id,x)) && seq(3).every(i=>close(sum(points.map(x=>x[i])),n/3)) &&
        (id!=='4C'|| points.filter(x=>x.includes(.15)&&x.includes(.55)).length===6),
        n+' blends, '+unique+' distinct recipes. All totals, bounds and symmetric column means verified.')
    } else {
      const col=i=>points.map(x=>x[i])
      check(id+' · surface',ok&&seq(3).every(i=>close(sum(col(i)),0)&&
        seq(i).every(j=>close(dot(col(i),col(j)),0))) &&
        (id==='3B'?points.every(x=>sum(x.map(Math.abs))<=2):
          points.filter(x=>x.some(a=>close(Math.abs(a),ROTATABLE_ALPHA))).length===6 &&
          close(sum(col(0).map(x=>x**4)),3*sum(points.map(([x,y])=>x*x*y*y))) &&
          design(id,{face:true}).every(r=>r.x.every(v=>Math.abs(v)<=1))),
        n+' runs, '+unique+' sites. '+(id==='3B'?'No all-extreme corners.':'Rotatable fourth moments and face-centered limits.'))
    }
    const beta=isMix(id)?[60,80,90,7,-2,5]:[100,7,5,-2,-5,2,1,3,2,-1]
    const response=([a,b,c])=>(isMix(id)?60*a+80*b+90*c+7*a*b-2*a*c+5*b*c:
      100+7*a+5*b-2*c-5*a*a+2*b*b+c*c+3*a*b+2*a*c-b*c)
    const rows2=rows.map(r=>({...r,y:response(r.x)}))
    // Add equal and opposite errors at duplicate points. Fitted coefficients
    // remain known exactly, with SSE = 2 and pure error df = n - unique.
    rows2[n-1].y++; rows2[n-2].y--
    const fit=analyze(id,rows2)
    const pred=fit.predict(isMix(id)?midpoint:origin,3)
    check(id+' · known coefficients',fit.terms.length===beta.length&&
      fit.terms.every((t,i)=>close(t.b,beta[i]))&&close(fit.sse,2)&&
      fit.anova.some(r=>r.name==='Pure error'&&r.df===n-unique&&close(r.ss,2))&&
      pred.lo<pred.mean && pred.hi>pred.mean,
      'Known polynomial recovered. Pure error accounts for SSE = 2 and interval contains point prediction.')
  }
  return out
}
