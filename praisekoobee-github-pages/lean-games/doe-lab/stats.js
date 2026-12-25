// DOE Lab | Stage 1. Coded settings, one response per independent experimental unit.
// Run order is assigned by the game, not here. In 2C and 2D preserve whole plots.
const seq = (n, fn = i => i) => Array.from({length:n}, (_,i) => fn(i))
const sum = a => a.reduce((z,v) => z + v, 0)
const dot = (a,b) => a.reduce((z,v,i) => z + v*b[i], 0)
const norm2 = a => dot(a,a)
const avg = a => sum(a) / a.length
const letter = i => 'ABCDEFGHIJK'[i]
const key = x => x.join(',')
const opposite = x => x.map(v => -v)
const factorial = k => seq(2**k, r => seq(k, i => (r >> i) & 1 ? 1 : -1))
const binary = v => Math.abs(v) === 1
const coded = v => binary(v) || v === 0
const centered = x => x.every(v => v === 0)
const signedProduct = x => x.reduce((p,z) => z*p, 1)

function basePlan(id,n) {
  switch (id) {
    case '1A': // Paley order 12. Eleven circulant rows plus an all-low row.
      return seq(12, r => seq(n,i => r===11 ? -1 :
        ([0,1,3,4,5,9].includes((r-i+11)%11) ? 1 : -1)))
    case '1B': { // Symmetric conference matrix C, C'C = 5I. Stack C, -C and 0.
      const C = seq(6,i=>seq(6,j=> i===j ? 0 :
        i===0 || j===0 || [1,4].includes((i-j+5)%5) ? 1 : -1))
      return C.concat(C.map(opposite), [seq(6,()=>0)])
    }
    case '2A': return factorial(3)
    case '2B': return factorial(3).map(x => [...x,signedProduct(x)])
    case '2C': return [-1,1].flatMap(a => factorial(2).map(x=>[a,...x]))
    case '2D': return [-1,1].flatMap(c => seq(9,i => [i%3-1,Math.floor(i/3)-1,c]))
    default: throw RangeError('Unknown DOE mission: '+id)
  }
}

export function design(id,opts={}) {
  const reps = Number(opts.reps ?? 1), n = Number(opts.n ?? 8)
  const centers = id==='2A' ? Number(opts.centers ?? 5) : 0
  const blocks = Number(opts.blocks ?? 1)
  const split = id==='2C' || id==='2D'
  if (!Number.isInteger(reps) || reps<1 || !Number.isInteger(centers) || centers<0)
    throw RangeError('Use a positive replicate count and a nonnegative center count.')
  if (id==='1A' && (!Number.isInteger(n) || n<8 || n>11))
    throw RangeError('A 12-run screening design here uses 8 to 11 factors.')
  if (!split && blocks!==1 && blocks!==reps)
    throw RangeError('Use one block or one complete replicate per block.')
  const base = basePlan(id,n), rows = []
  const add = (x,block) => rows.push({x:x.slice(),block,std:rows.length+1})
  if (split) {
    const m = base.length/2
    for(let r=0;r<reps*3;r++) {
      base.forEach((x,i)=>add(x,2*r+1+Math.floor(i/m)))
    }
  } else {
    for(let r=0;r<reps;r++) {
      const block = blocks===1 ? 1 : r+1
      base.forEach(x=>add(x,block))
      if (opts.fold && id==='1A') base.forEach(x=>add(opposite(x),block))
      // A full mirror would reproduce the same half when the defining word is even.
      if (opts.fold && id==='2B') base.forEach(([a,b,c,d])=>add([a,b,c,-d],block))
    }
    for(let i=0;i<centers;i++) add([0,0,0],1+i%blocks)
  }
  return rows
}

// Tail probabilities via the regularized incomplete beta continued fraction.
// Evaluate upper tails directly rather than subtracting an almost-unit CDF.
function logGamma(z) {
  const c = [676.5203681218851,-1259.1392167224028,771.3234287776531,
    -176.6150291621406,12.507343278686905,-0.13857109526572012,
    9.984369578019572e-6,1.5056327351493116e-7]
  let s=0.9999999999998099
  for(let i=0;i<c.length;i++) s+=c[i]/(z+i)
  const t=z+6.5
  return 0.9189385332046727+(z-0.5)*Math.log(t)-t+Math.log(s)
}
function betaCF(a,b,x) {
  const nz = v=>Math.abs(v)<1e-280 ? 1e-280 : v
  let c=1,d=1/nz(1-(a+b)*x/(a+1)),h=d
  for(let i=1;i<=500;i++) {
    const k=2*i
    let f=i*(b-i)*x/((a-1+k)*(a+k))
    d=1/nz(1+f*d); c=nz(1+f/c); h*=c*d
    f=-(a+i)*(a+b+i)*x/((a+k)*(a+1+k))
    d=1/nz(1+f*d); c=nz(1+f/c)
    const step=c*d
    h*=step
    if (Math.abs(step-1)<1e-14) return h
  }
  throw RangeError('Beta fraction did not converge')
}
function betaI(a,b,x) {
  if (x<=0 || x>=1) return x<=0 ? 0 : 1
  const k=Math.exp(logGamma(a+b)-logGamma(a)-logGamma(b)+a*Math.log(x)+b*Math.log1p(-x))
  const p=x<(a+1)/(a+b+2) ? k*betaCF(a,b,x)/a : 1-k*betaCF(b,a,1-x)/b
  return Math.min(1,Math.max(0,p))
}
function fp(f,d,e) { return betaI(e/2,d/2,e/(e+d*f)) }
function t95(df) {
  let l=0,h=16
  for(let i=0;i<52;i++) {
    const m=(l+h)/2
    if(fp(m*m,1,df)>.05) l=m
    else h=m
  }
  return h
}

// Twice-reorthogonalized modified Gram-Schmidt, solving Rb = Q'y.
// Keep R^-1 for leverage, contrast SE and new observation prediction.
function qr(X,y) {
  const p=X[0].length, n=X.length
  if(p>n) return null
  const Q=[], R=seq(p,()=>seq(p,()=>0))
  for(let i=0;i<p;i++) {
    const v=X.map(row=>row[i])
    const initial=Math.sqrt(norm2(v))
    for(let k=0;k<2;k++) for(let j=0;j<i;j++) {
      const d=dot(Q[j],v)
      R[j][i]+=d
      for(let l=0;l<n;l++) v[l]-=d*Q[j][l]
    }
    const length=Math.sqrt(norm2(v))
    if(length<1e-10*Math.max(1,initial)) return null
    R[i][i]=length
    Q.push(v.map(a=>a/length))
  }
  const U=seq(p,()=>seq(p,()=>0))
  for(let i=p-1;i>=0;i--) {
    for(let j=i;j<p;j++) {
      let s=+(i===j)
      for(let k=i+1;k<=j;k++) s-=R[i][k]*U[k][j]
      U[i][j]=s/R[i][i]
    }
  }
  const qty=Q.map(q=>dot(q,y)), b=U.map(u=>dot(u,qty))
  const residuals=X.map((x,i)=>y[i]-dot(x,b))
  const leverage=x=>sum(seq(p,j=>dot(x,U.map(u=>u[j]))**2))
  return {b,residuals,leverage,varB:U.map(norm2),sse:norm2(residuals)}
}

function term(name,b,v,df,stratum) {
  const se=v>0 && df>0 ? Math.sqrt(v) : null
  const t=se!==null ? b/se : null
  return {name,b,se,t,p:t===null?null:fp(t*t,1,df),df,stratum}
}
function line(name,df,ss,denom=null,denDF=null,stratum='') {
  const ms=df>0 ? ss/df : null
  const f=ms!==null && denom>0 && denDF>0 ? ms/denom : null
  return {name,df,ss,ms,f,p:f===null?null:fp(f,df,denDF),stratum,denDF}
}
function invalid(message) {
  return {terms:[],r2:null,adj:null,sse:null,mse:null,df:null,anova:[],residuals:[],
    predict:()=>({mean:null,lo:null,hi:null}),notes:[message]}
}
const constant = {name:'Constant',calc:()=>1}
const mainCols = k => seq(k,i=>({name:letter(i),calc:x=>x[i]}))
const groupBy = (rows,fn) => {
  const groups = new Map()
  for(const r of rows) {
    const k=fn(r)
    if(!groups.has(k)) groups.set(k,[])
    groups.get(k).push(r)
  }
  return groups
}
const prediction=(mean,half)=>({mean,lo:half===null?null:mean-half,hi:half===null?null:mean+half})
function ordinary(id,rows) {
  const k=rows[0].x.length,n=rows.length, notes=[]
  const levels = [...new Set(rows.map(r=>r.block??1))]
  const blocks=levels.slice(1).map(l=>({name:'Block '+l,calc:(x,g)=>+(g===l)-+(g===levels[0])}))
  const cols=[constant,...blocks,...mainCols(k)]
  const pairs=(i,j,name=letter(i)+letter(j))=>cols.push({name,calc:x=>x[i]*x[j]})
  let support=x=>x.every(binary)
  if(id==='1A') {
    const observed=new Set(rows.map(r=>key(r.x)))
    const mirrored=rows.filter(r=>observed.has(key(opposite(r.x)))).length
    if(mirrored>=12) {
      pairs(0,1)
      notes.push('Full sign foldover. Main effects separate from all two-factor interactions. AB was preselected for follow-up. Other interactions may still bias AB.')
    } else notes.push('Main effects only. In the planned 12 runs each main column correlates ±⅓ with two-factor columns that exclude it. Unmodelled interactions can inflate residual error or bias coefficients.')
    support=x=>x.every(binary)
  } else if(id==='1B') {
    for(const i of [0,3]) cols.push({name:letter(i)+'²',calc:x=>x[i]**2})
    support=x=>x.every(v=>v>=-1 && v<=1)
    notes.push('Screening model specified before trials. Fit six linear terms plus A² and D² for heat and angle. Main effects are clear of second-order terms in the planned design. Other curvature or interactions can bias the squares. Thirteen runs cannot estimate a full quadratic.')
  } else if(id==='2A') {
    pairs(0,1);pairs(0,2);pairs(1,2)
    cols.push({name:'ABC',calc:signedProduct})
    const center=rows.some(r=>centered(r.x))
    if(center) cols.push({name:'Curvature',calc:x=>+centered(x)})
    support=x=>x.every(binary) || center && centered(x)
    notes.push(center ? 'Curvature is the center mean minus the average of the eight corners, adjusted for any blocks. It cannot identify individual squares. Predict only corners or the center.' : 'No center trials. Curvature is untestable.')
  } else {
    const signs=new Set(rows.map(r=>signedProduct(r.x)).filter(binary))
    const half=signs.size===1, sign=[...signs][0]
    if(half) {
      const sep=sign===1?'/':'/−'
      pairs(0,1,'AB'+sep+'CD'); pairs(0,2,'AC'+sep+'BD'); pairs(0,3,'AD'+sep+'BC')
      support=x=>x.every(binary) && signedProduct(x)===sign
      notes.push('Resolution IV. I = '+(sign===1?'':'−')+'ABCD. Each two-factor coefficient combines an alias pair. Replicating the half does not separate them. Reverse D only and augment to all 16 corners.')
    } else {
      for(let i=0;i<4;i++) for(let j=i+1;j<4;j++) pairs(i,j)
      notes.push('Both halves used. Main effects and six two-factor terms fitted. Three- and four-factor terms are pooled in residual error.')
    }
  }
  const features=(x,g)=>cols.map(c=>c.calc(x,g))
  const X=rows.map(r=>features(r.x,r.block??1))
  const y=rows.map(r=>r.y),mu=avg(y),ss=norm2(y.map(z=>z-mu))
  const fit=qr(X,y)
  if(!fit) return invalid('Design lacks independent columns. Check settings, blocks and missed runs. Restore missing combinations before fitting this model.')
  const df=n-cols.length, zero=fit.sse<=1e-24*Math.max(1,norm2(y))
  const sse=zero?0:fit.sse, mse=df>0?sse/df:null
  const terms=cols.map((c,i)=>term(c.name,fit.b[i],mse*fit.varB[i],df,'Run'))
  const anova=[line('Model',cols.length-1,Math.max(0,ss-sse),mse,df)]
  // Adjusted (partial) SS. They add to model SS only in orthogonal fits.
  for(let i=1;i<cols.length;i++) {
    anova.push(line(cols[i].name,1,fit.b[i]**2/fit.varB[i],mse,df))
  }
  anova.push(line('Error',df,sse))
  const groups=groupBy(rows,r=>key(r.x)+'|'+(r.block??1))
  const pureDF=n-groups.size, lackDF=df-pureDF
  if(pureDF>0 && lackDF>0) {
    const pureSS=sum([...groups.values()].map(group=>{
      const v=group.map(r=>r.y), m=avg(v)
      return norm2(v.map(z=>z-m))
    }))
    anova.push(line('Lack of fit',lackDF,Math.max(0,sse-pureSS),pureSS/pureDF,pureDF))
    anova.push(line('Pure error',pureDF,pureSS))
  }
  anova.push(line('Total',n-1,ss))
  if(!df) notes.push('Saturated fit. No independent error degrees of freedom. Replicate the design to estimate uncertainty, p-values and prediction limits.')
  else if(zero) notes.push('No measurable residual variation. SE, p-values and prediction limits withheld.')
  else if(!pureDF) notes.push('No within-block replication. Tests and intervals assume the omitted terms are negligible.')
  if(blocks.length) notes.push('Fixed block effects sum to zero. Forecasts are conditional on average block conditions, excluding variation between future lots.')
  notes.push('Adjusted term sums of squares need not add. Coded two-level effects equal twice the coefficient. Prediction limits are pointwise 95% limits for the mean of independent new runs.')
  const crit=mse>0?t95(df):null
  const predict=(x,count=1)=>{
    if(!Array.isArray(x)||x.length!==k||!x.every(Number.isFinite)||!support(x)) return prediction(null,null)
    const v=features(x,null), mean=dot(v,fit.b)
    return prediction(mean,crit!==null && count>0 ? crit*Math.sqrt(mse*(1/count+fit.leverage(v))) : null)
  }
  return {X,terms,r2:ss>0?1-sse/ss:null,adj:ss>0&&df>0?1-mse*(n-1)/ss:null,
    df,sse,mse,anova,residuals:fit.residuals,predict,notes}
}

// Balanced, completely randomized split plots with a random batch/window intercept.
// First remove fixed treatment means. Then partition residuals into the whole-unit
// component and within-unit deviations. Tests never pool those two errors.
function splitFit(id,rows) {
  const furnace=id==='2C',j=furnace?0:2,m=furnace?4:9
  const n=rows.length, groups=groupBy(seq(n),i=>rows[i].block)
  const perLevel=[0,0], complete=basePlan(id)
  for(const indices of groups.values()) {
    const level=rows[indices[0]].x[j]
    const observed=new Set(indices.map(i=>key(rows[i].x)))
    if(indices.length!==m || !binary(level) ||
        !complete.filter(x=>x[j]===level).every(x=>observed.has(key(x)))) {
      return invalid('Mixed settings or missing subplots within a whole unit. Repeat the affected window as a complete randomized unit before the two-stratum analysis.')
    }
    perLevel[(level+1)/2]++
  }
  if(perLevel[0]!==perLevel[1] || perLevel[0]<2) {
    return invalid('This balanced analysis needs equal independent whole units per hard setting (at least two). Rebuild missing units or use a mixed model.')
  }

  const cols=[{...constant,whole:true}]
  const groupsByTerm=['A','B','C','AB','AC','BC','ABC']
  for(const label of groupsByTerm) {
    let terms=[{name:'',calc:()=>1}]
    for(const char of label) {
      const i=char.charCodeAt(0)-65
      const axes=[{name:char,calc:x=>x[i]}]
      if(!furnace && i<2) axes.push({name:char+'²',calc:x=>3*x[i]*x[i]-2})
      terms=terms.flatMap(a=>axes.map(b=>({
        name:a.name+b.name,calc:x=>a.calc(x)*b.calc(x)
      })))
    }
    cols.push(...terms.map(t=>({...t,whole:label===letter(j),label})))
  }
  const features=x=>cols.map(c=>c.calc(x))
  const X=rows.map(r=>features(r.x)),y=rows.map(r=>r.y)
  const fit=qr(X,y)
  if(!fit) return invalid('The split-plot treatment model is not estimable.')
  const {residuals}=fit,wholeResiduals=[],subResiduals=[]
  for(const indices of groups.values()) {
    const mean=avg(indices.map(i=>residuals[i]))
    for(const i of indices) {
      wholeResiduals[i]=mean
      subResiduals[i]=residuals[i]-mean
    }
  }
  const scale=1e-24*Math.max(1,norm2(y))
  const stratum=(name,res,df)=>{
    const raw=norm2(res), ss=raw<=scale?0:raw
    return {name,df,ss,ms:ss/df}
  }
  const wp=stratum('Whole',wholeResiduals,groups.size-2)
  const sp=stratum('Subplot',subResiduals,(groups.size-2)*(m-1))
  const terms=cols.map((c,i)=>{
    const e=c.whole?wp:sp
    return term(c.name,fit.b[i],fit.varB[i]*e.ms,e.df,e.name)
  })
  const anova=groupsByTerm.map(label=>{
    const indices=seq(cols.length).filter(i=>cols[i].label===label)
    const e=label===letter(j)?wp:sp
    const ss=sum(indices.map(i=>fit.b[i]**2/fit.varB[i]))
    return line(label,indices.length,ss,e.ms,e.df,e.name)
  })
  const mu=avg(y), total=norm2(y.map(v=>v-mu))
  anova.push(line(furnace?'Batch within A':'Window within C',wp.df,wp.ss,null,null,wp.name),
    line('Subplot error',sp.df,sp.ss,null,null,sp.name),line('Total',n-1,total))
  const notes=[
    furnace?'A is randomized between batches. Test A against batch-within-A error. B, C and all interactions use subplot error.':
      'Test shift C against window-within-shift error. Supplier A and die B are categorical. A and B use (−1, 0, 1) and squared labels use (1, −2, 1) as contrasts only. Use joint F tests for the full factor effects. Shift comparisons are observational when times cannot be randomized.',
    'Balanced random-intercept analysis. R² compares fixed treatment means to total variation. No pooled MSE or adjusted R². Raw residuals include whole-unit offsets.',
    'Approximate 95% Satterthwaite prediction limits assume a fresh independent '+(furnace?'batch':'window')+' for each confirmation run.'
  ]
  if(!sp.ms || !wp.ms) notes.push('One error stratum has zero variation. Its tests and the combined prediction limits are withheld.')
  const cache=new Map()
  const predict=(x,count=1)=>{
    if(!Array.isArray(x) || !complete.some(v=>v.every((a,i)=>x[i]===a) && x.length===v.length))
      return prediction(null,null)
    const v=features(x),mean=dot(v,fit.b)
    if(!wp.ms || !sp.ms || !(count>0)) return prediction(mean,null)
    // h decomposes into orthogonal fixed contrasts. A new observation's
    // variance is MSwhole/m + MSsub*(m-1)/m in expectation.
    let wh=1/(count*m), sh=(m-1)/(count*m)
    for(let i=0;i<cols.length;i++) {
      const weight=fit.varB[i]*v[i]**2
      if(cols[i].whole) wh+=weight
      else sh+=weight
    }
    const a=wh*wp.ms,b=sh*sp.ms
    const df=(a+b)**2/(a*a/wp.df+b*b/sp.df)
    if(!cache.has(df)) cache.set(df,t95(df))
    return prediction(mean,cache.get(df)*Math.sqrt(a+b))
  }
  return {X,terms,r2:total>0?1-(sp.ss+wp.ss)/total:null,adj:null,
    sse:sp.ss+wp.ss,df:wp.df+sp.df,mse:null,anova,residuals,wholeResiduals,subResiduals,predict,notes}
}

export function analyze(id,rows) {
  if(!Array.isArray(rows)||!rows.length) return invalid('Record trials before analysing the design.')
  const k=rows[0]?.x?.length
  if(!(id==='1A' ? k>=8 && k<=11 : k===({'1B':6,'2A':3,'2B':4,'2C':3,'2D':3})[id]))
    return invalid('Invalid factor count for this mission.')
  if(rows.some(r=>!Number.isFinite(r?.y)||!Array.isArray(r.x)||r.x.length!==k||!r.x.every(Number.isFinite)))
    return invalid('One or more trials have missing measurements or settings. Resolve these before fitting the model.')
  if (id==='2C'||id==='2D') return splitFit(id,rows)
  const plan=basePlan(id,k)
  const outOfPlan=rows.some(({x})=>!plan.some(v=>key(v)===key(x)) &&
    !(id==='2A'&&centered(x)) && !(id==='2B'&&x.every(binary)) &&
    !(id==='1A' && plan.some(v=>key(v)===key(opposite(x)))))
  if(id==='2A'&&rows.some(({x})=>!centered(x)&&!x.every(binary)))
    return invalid('The center contrast needs exact corners and true centers. Resolve off-plan trial settings before computing curvature.')
  const fit=ordinary(id,rows)
  if(outOfPlan) fit.notes.push('Actual settings differ from the planned matrix. Check loss of balance and aliasing before trusting the fit.')
  return fit
}

export function selfTest() {
  const results=[]
  const check=(name,pass,detail)=>results.push({name,pass:!!pass,detail})
  const near=(x,v)=>Number.isFinite(x) && Math.abs(x-v)<1e-9
  const col=(rows,j)=>rows.map(r=>r.x[j])
  const pairs=(rows,i,j)=>rows.map(r=>r.x[i]*r.x[j])
  const orthogonal=(rows,k,s)=>seq(k).every(i=>{
    const x=col(rows,i)
    return !sum(x) && norm2(x)===s && seq(i).every(j=>!dot(x,col(rows,j)))
  })
  const pb=design('1A',{n:11}),mirror=design('1A',{n:11,fold:true})
  check('1A · Plackett–Burman',pb.length===12 && orthogonal(pb,11,12) &&
    seq(11).every(i=>seq(i).every(j=>seq(j).every(l=>Math.abs(dot(col(pb,l),pairs(pb,i,j)))===4))),
    '12 runs, 11 balanced orthogonal main columns, absolute interaction correlation ⅓ for distinct letters.')
  check('1A · mirror',mirror.length===24 && orthogonal(mirror,11,24) &&
    seq(11).every(i=>seq(i).every(j=>seq(j).every(l=>dot(col(mirror,l),pairs(mirror,i,j))===0))),
    '24 runs, no main versus pair correlation.')
  const ds=design('1B')
  check('1B · definitive',ds.length===13 && orthogonal(ds,6,10) &&
    ds.filter(r=>centered(r.x)).length===1 &&
    seq(6).every(i=>seq(6).every(j=>seq(j+1).every(l=>!dot(col(ds,i),pairs(ds,j,l))))),
    '13 runs, one center, main columns orthogonal to all second-order terms.')
  const cube=design('2A')
  check('2A · full',cube.length===13 && orthogonal(cube,3,8) &&
    new Set(cube.map(r=>key(r.x))).size===9 && cube.filter(r=>centered(r.x)).length===5,
    'All 8 corners and 5 center points.')
  const fr=design('2B'),aug=design('2B',{fold:true})
  check('2B · half and complement',fr.length===8 && orthogonal(fr,4,8) &&
    fr.every(r=>signedProduct(r.x)===1) && aug.length===16 &&
    new Set(aug.map(r=>key(r.x))).size===16 && !dot(pairs(aug,0,1),pairs(aug,2,3)),
    'AB = CD in 8 runs. D-only fold separates them in 16.')
  for(const [id,j,m] of [['2C',0,4],['2D',2,9]]) {
    const plan=design(id), windows=groupBy(plan,r=>r.block)
    const fit=analyze(id,plan.map(r=>({...r,y:r.block+Math.sin(r.std)})))
    check(id+' · independent whole units',plan.length===6*m && windows.size===6 &&
      [...windows.values()].every(rs=>rs.length===m && rs.every(r=>r.x[j]===rs[0].x[j]) &&
      new Set(rs.map(r=>key(r.x))).size===m) && sum(col(plan,j))===0 &&
      fit.anova.some(a=>a.stratum==='Whole'&&a.df===4) &&
      fit.anova.some(a=>a.stratum==='Subplot'&&a.df===4*(m-1)) &&
      near(sum(fit.anova.slice(0,-1).map(a=>a.ss)),fit.anova.at(-1).ss),
      '6 units × '+m+' distinct subplots. Error df 4 and '+4*(m-1)+'. SS add to total.')
  }
  // Independent reference: numpy.linalg.lstsq, scipy.stats.t and scipy.stats.f
  const y=[8,15,7,18,7,9,2,11,11,16,5,20,6,10,3,17]
  const known=analyze('2A',design('2A',{centers:0,reps:2}).map((r,i)=>({...r,y:y[i]})))
  check('QR · reference regression',near(known.terms[1]?.b,4.1875) &&
    near(known.sse,28.5) && near(known.r2,.9368683372559878) &&
    near(known.terms[1]?.p,.000020546395844459634) && near(fp(3.25,4,32),.024038504199435144) &&
    near(known.predict([-1,-1,-1],3).lo,5.526740822228028),
    '16 observations. A = 4.1875, SSE = 28.5, R² = 0.936868, PI lower limit = 5.52674.')
  const sat=analyze('2B',fr.map(r=>({...r,y:r.std})))
  check('Inference safeguards',sat.df===0 && sat.terms.every(t=>t.p===null)
    && sat.predict(fr[0].x).lo===null && !analyze('2A',cube).terms.length,
    'No invented p-values, intervals or zero-filled missing responses.')
  return results
}

// Shared numerical routines for subsequent DOE Lab design families.
export {qr,line,term,t95,invalid,norm2,dot,seq,sum,avg,groupBy,constant,mainCols,key,factorial,prediction}
export {betaI,fp,logGamma}
