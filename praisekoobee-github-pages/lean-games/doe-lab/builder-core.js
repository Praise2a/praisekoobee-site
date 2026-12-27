import {matrices} from './conference.js'
import {seq,qr,term,norm2} from './stats.js'
export const letter=i=>String.fromCharCode(65+i%26)+(i>=26?'2':'')
const requireValue=(ok,message)=>{if(!ok)throw Error(message)}
const bits=n=>n.toString(2).split('1').length-1
const sign=(row,mask)=>bits(row&mask)%2?1:-1
const matrix=n=>matrices[n].map(row=>[...row].map(c=>c==='+'?1:c==='-'?-1:0))
export const order=k=>Object.keys(matrices).map(Number).find(n=>n>=k)
export const pbSizes=[12,20,24,28,36,40,44,48]
const pb=(n,k)=>matrix(n).map((row,i)=>row.map((v,j)=>(i===j?1:v))).map(row=>row.slice(1,k+1).map(v=>row[0]*v))
const product=sets=>sets.reduce((a,b)=>a.flatMap(row=>b.map(x=>[...row,x])),[[]])
const two=levels=>product(seq(levels,()=>[-1,1]))
const word=(s,p)=>{
 const letters=[...s]
 requireValue(s.length>=2&&new Set(letters).size===s.length&&letters.every(c=>c>='A'&&c<letter(p)),'Use products of distinct base factors, such as AB.')
 return letters.reduce((v,c)=>v|(1<<(c.charCodeAt(0)-65)),0)
}
const tokens=s=>s.toUpperCase().trim().split(/[\s,;]+/).filter(Boolean)
const letters=m=>seq(15).filter(i=>m>>i&1).map(letter).join('')
// Choose the longest shortest defining word at each extension. This is a greedy search.
export function fraction(k,p,custom){
 const masks=seq(p,i=>1<<i),polarities=masks.map(()=>1)
 let resolution=Infinity
 const given=custom==null?null:tokens(custom)
 if(given)requireValue(given.length===k-p,'Enter one generator for each added factor, in order.')
 const distance=seq(2**p,bits)
 for(let j=p;j<k;j++){
  let mask,polarity=1
  if(given){
   const match=given[j-p].match(/^([A-Z])=(-?)([A-Z]+)$/)
   requireValue(match&&match[1]===letter(j),'Expected a generator for '+letter(j)+', for example '+letter(j)+'=ABC.')
   mask=word(match[3],p);polarity=match[2]?-1:1
  }else{
   mask=distance.indexOf(Math.max(...distance))
  }
  requireValue(!masks.includes(mask),'Two factors would be identical or opposite.')
  resolution=Math.min(resolution,1+distance[mask])
  masks.push(mask);polarities.push(polarity)
  const old=distance.slice()
  for(let i=0;i<distance.length;i++)distance[i]=Math.min(old[i],1+old[i^mask])
 }
 return {masks,resolution:isFinite(resolution)?resolution:'Full',generators:masks.slice(p).map((m,i)=>letter(p+i)+'='+(polarities[p+i]<0?'-':'')+letters(m)).join(', '),
 rows:()=>seq(2**p,i=>masks.map((m,j)=>polarities[j]*sign(i,m)*(bits(m)%2?1:-1)))}
}
export function compile(o){
 const {type,k,reps,centers,p}=o
 let state=o.seed
 const shuffle=a=>{
  if(o.random)for(let i=a.length-1;i>0;i--){
   state=(Math.imul(1664525,state)+1013904223)>>>0
   const j=Math.floor((state+.5)/4294967296*(i+1))
   ;[a[j],a[i]]=[a[i],a[j]]
  }
  return a
 }
 const rows=[],notes=[]
 const add=(x,block,rep,wp=0)=>rows.push({x,block,rep,wp,std:rows.length+1})
 const cap=n=>requireValue(n<=65536,'This worksheet exceeds 65,536 runs. Reduce levels or replicates.')
 let base,blocks=[],nBlocks=1
 if(type==='split'){
  const h=o.hard,e=k-h
  const f=fraction(e,p),subplot=f.rows()
  const whole=two(h)
  cap(whole.length*subplot.length*reps*o.sub)
  notes.push(whole.length*reps+' whole plots × '+subplot.length*o.sub+' subplots. First '+h+' factor(s) held fixed. Subplot resolution '+f.resolution+'. '+(f.generators?'Local subplot generators (A = first easy factor) '+f.generators:''))
  for(let r=1;r<=reps;r++)whole.forEach((x,w)=>{
   for(let j=0;j<o.sub;j++)subplot.forEach(y=>add([...x,...y],o.block?r:1,r,(r-1)*whole.length+w+1))
  })
 }else{
  if(type==='dsd'){
   const n=order(k),a=matrix(n).map(row=>row.slice(0,k))
   base=[...a,...a.map(row=>row.map(v=>-v)),Array(k).fill(0)]
   notes.push('Continuous factors · '+n+'-column conference construction. Main effects are orthogonal. Check aliasing before adding interactions.')
  }else if(type==='pb'){
   base=pb(p,k)
   notes.push('Plackett–Burman type orthogonal screen. Interactions can bias main effects.')
  }else if(type==='tag'){
   base=arrayDesign(o.q,p,k)
   notes.push('Static L'+p+' array. Columns use an independent orthogonal construction. Check interactions before assigning factors.')
  }else if(type==='general'){
   cap(o.levels.reduce((a,v)=>a*v.length,reps))
   base=product(o.levels.map(a=>seq(a.length)))
  }else if(type==='ccd'||type==='bb'){
   base=type==='ccd'?two(k):[]
   if(type==='ccd'){
    const alpha=o.alpha||2**(k/4)
    for(let j=0;j<k;j++)for(const s of [-1,1])base.push(seq(k,i=>i===j?s*alpha:0))
    notes.push('Axial distance '+alpha.toFixed(4)+'. Check axial settings against equipment limits.')
   }else{
    for(let i=0;i<k;i++)for(let j=0;j<i;j++)for(const [a,b] of two(2))base.push(seq(k,t=>t===i?a:t===j?b:0))
    notes.push('Pairwise Box–Behnken construction.')
   }
  }else{
   const f=fraction(k,p,type==='custom'?o.gen:null)
   base=f.rows()
   notes.push('Resolution '+f.resolution+'. '+(f.generators||'All corners included.'))
   blocks=tokens(o.blocks||'').map(s=>word(s,p))
   requireValue(blocks.length<=p,'Too many block generators.')
   const span=new Set([0])
   for(const b of blocks){
    requireValue(!span.has(b),'Block generators must be independent.')
    for(const m of [...span])span.add(b^m)
   }
   requireValue(!f.masks.some(m=>span.has(m)),'A block is confounded with a main effect. Change the block generators.')
   nBlocks=span.size
  }
  const count=nBlocks*(o.block?reps:1)
  cap(base.length*reps+centers*(type==='pb'?reps:count))
  for(let r=1;r<=reps;r++){
   const offset=o.block?(r-1)*nBlocks:0
   base.forEach((x,i)=>add(x,1+offset+blocks.reduce((b,m,j)=>b+((bits(i&m)%2)<<j),0),r))
   if(type==='pb')for(let j=0;j<centers;j++)add(Array(k).fill(0),offset+1,r)
  }
  if(type!=='pb')for(let b=1;b<=count;b++)for(let j=0;j<centers;j++)add(Array(k).fill(0),b,0)
 }
 const groups=new Map()
 for(const r of rows){
  if(!groups.has(r.block))groups.set(r.block,new Map())
  const g=groups.get(r.block)
  if(!g.has(r.wp))g.set(r.wp,[])
  g.get(r.wp).push(r)
 }
 const runs=[...groups.values()].flatMap(g=>shuffle([...g.values()]).flatMap(shuffle))
 return {runs,notes,blocks:groups.size}
}
export function fitPlan(plan,o,y,model){
 const {runs,blocks}=plan
 requireValue(y.length===runs.length&&y.every(Number.isFinite),'Supply one numeric response per run in run order.')
 const names=['Constant'],columns=[runs.map(()=>1)]
 const append=(name,fn)=>{names.push(name);columns.push(runs.map(fn))}
 for(let b=2;b<=blocks;b++)append('Block '+b,r=>+(r.block===b))
 for(let i=0;i<o.k;i++){
  if(['general','tag'].includes(o.type))o.levels[i].slice(1).forEach((v,j)=>append(o.names[i]+' · '+v,r=>+(r.x[i]===j+1)))
  else append(o.names[i],r=>r.x[i])
 }
 if(model==='quadratic')for(let i=0;i<o.k;i++)append(letter(i)+'²',r=>r.x[i]**2)
 if(model!=='main')for(let i=0;i<o.k;i++)for(let j=0;j<i;j++)append(letter(j)+' × '+letter(i),r=>r.x[i]*r.x[j])
 const df=y.length-columns.length
 requireValue(df>=0&&columns.length<=150&&y.length*columns.length**2<80000000,'Model too large for this worksheet. Reduce terms or use more runs for an underspecified design.')
 const result=qr(runs.map((_,i)=>columns.map(c=>c[i])),y)
 requireValue(result,'Terms are aliased. Reduce the model or change the design.')
 // Match the mission engine's numerical-zero safeguard: roundoff is
 // not independent process variation and cannot support t tests.
 const sse=result.sse<=1e-24*Math.max(1,norm2(y))?0:result.sse
 const mse=df>0&&sse>0?sse/df:0
 return {df,sse,terms:names.map((name,i)=>term(name,result.b[i],result.varB[i]*mse,df)),residuals:sse?result.residuals:result.residuals.map(()=>0)}
}

// Representatives of one-dimensional subspaces over GF(q). For q=4 use x²+x+1.
export function arrayDesign(q,n,k){
 if(n===12)return pb(n,k).map(row=>row.map(v=>(v+1)/2))
 const d=Math.round(Math.log(n)/Math.log(q))
 const vectors=product(seq(d,()=>seq(q)))
 const columns=vectors.filter(v=>v.find(x=>x)!==undefined&&v.find(x=>x)===1).slice(0,k)
 const mul=(a,b)=>a*b===0?0:a===1?b:b===1?a:a===b?5-a:1
 return vectors.map(r=>columns.map(c=>c.reduce((s,v,i)=>q===4?s^mul(r[i],v):(s+r[i]*v)%q,0)))
}

// Balanced whole-plot means estimate hard-factor effects. Within-plot
// contrasts remove the plot intercept before fitting easy-factor effects.
export function splitFit(plan,o,y){
 const {runs,blocks}=plan
 requireValue(y.length===runs.length&&y.every(Number.isFinite),'Supply one numeric response per run in run order.')
 const plots=new Map()
 runs.forEach((r,i)=>{
  if(!plots.has(r.wp))plots.set(r.wp,[])
  plots.get(r.wp).push(i)
 })
 const means=new Map([...plots].map(([wp,a])=>[wp,a.reduce((v,i)=>v+y[i],0)/a.length]))
 const first=[...plots.values()].map(a=>runs[a[0]])
 const wholeX=first.map(r=>[1,...seq(blocks-1,j=>Number(r.block===j+2)),...r.x.slice(0,o.hard)])
 const withinX=runs.map(r=>r.x.slice(o.hard))
 const wholeY=[...means.values()],subY=runs.map((r,i)=>y[i]-means.get(r.wp))
 const whole=qr(wholeX,wholeY),sub=qr(withinX,subY)
 requireValue(whole&&sub,'Terms are aliased. Add independent whole plots or use a different design.')
 const wholeDf=plots.size-wholeX[0].length,subDf=runs.length-plots.size-withinX[0].length
 const make=(names,fit,df,stratum,response)=>{
  const mse=df>0&&fit.sse>1e-24*Math.max(1,norm2(response))?fit.sse/df:0
  return names.map((name,i)=>term(name,fit.b[i],fit.varB[i]*mse,df,stratum))
 }
 return {wholeDf,subDf,terms:[...make(['Constant',...seq(blocks-1,j=>'Block '+(j+2)),...o.names.slice(0,o.hard)],whole,wholeDf,'Whole plot',wholeY),...make(o.names.slice(o.hard),sub,subDf,'Subplot',subY)]}
}
