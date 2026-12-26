import {avg} from './stats.js'
import {fitStudy} from './inference.js'

const axis=[-1,0,1]
const grid=axis.flatMap(a=>axis.flatMap(b=>axis.map(c=>[a,b,c])))
const corners=grid.filter(x=>!x.includes(0))
const blends=n=>Array.from({length:n+1},(_,i)=>Array.from({length:n-i+1},(_,j)=>[i/n,j/n,(n-i-j)/n])).flat()
const noise=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random())
const logistic=v=>1/(1+Math.exp(-v))
const clip=v=>Math.min(1,Math.max(0,v))
const weld=['Power · kW','Speed · m/min','Force · kN']
const welding=[[170,190],[18,22],[40,48]]
// Each specification gives the unacceptable and ideal ends of a linear desirability ramp.
export const studies=[
 ['Screening','Weld defects','Screen weld settings for a lower probability of rejection. Inspect 50 independent parts per run.',weld,welding,[['Reject %',18,3]],'binary',
 (a,b,c)=>[100*Array.from({length:50},()=>+(Math.random()<logistic(-2-.65*a+.7*b-.35*c))).reduce((u,v)=>u+v)/50]],
 ['Factorial','Wall thickness','Reduce thickness variation. Each run measures a fresh group of 12 tubes.', ['Roll gap · mm','Speed · m/min','Tension · kN'],[[4,6],[18,22],[30,50]],[['Thickness SD · mm',.2,.06]],'spread',
 (a,b,c)=>Array.from({length:12},()=>5+.1*a+.12*Math.exp(.28*a+.3*b-.25*c+.22*a*b)*noise())],
 ['Response surface','Furnace temperature','Balance strength and energy while adjusting heat treatment.', ['Temperature · °C','Time · min','Flow · L/min'],[[800,900],[8,16],[20,40]],[['Strength · MPa',525,555],['Energy · kWh/t',530,475]],'quadratic',
 (a,b,c)=>[552+14*a+9*b+6*c-23*a*a-16*b*b-12*c*c+6*a*b+3*noise(),500+26*a+18*b+7*c+5*noise()]],
 ['Factorial','Scrap under budget','Choose the most informative settings within a trial budget of $500 per run. Compare scrap rates.',weld,welding,[['Scrap %',8,2]],'pairs',
 (a,b,c)=>[5-1.1*a+.8*b-.6*c+1.2*a*b+.35*noise()]],
 ['Mixture','Alloy composition','Find a blend of three pre-alloyed feeds that balances hardness and cost. Fractions must total one.', ['Feed A · %','Feed B · %','Feed C · %'],[[0,100],[0,100],[0,100]],[['Hardness · HV',210,255],['Cost · $/kg',5,3]],'mix',
 (a,b,c)=>[210*a+240*b+185*c+125*a*b+45*a*c+65*b*c+2*noise(),3*a+5*b+4*c]],
 ['Response surface','Mill performance','Trade off yield, throughput and energy demand in the same operating window.',weld,welding,[['Yield %',90,98],['Throughput · t/h',35,48],['Energy · kWh/t',530,460]],'quadratic',
 (a,b,c)=>[97+1.2*a-2*b+c-3*a*a-2*b*b-c*c+1.5*a*b+.35*noise(),42+6*b-2*c+noise(),490+25*a-18*b+9*c+4*noise()]],
 ['Taguchi','Equipment under load','Keep vibration low across four load conditions. Maximize smaller-is-better signal-to-noise ratio.', ['Speed · rpm','Pressure · bar','Flow · L/min'],[[400,600],[3,5],[20,40]],[['S/N · dB',-14,-4]],'robust',
 (a,b,c)=>[-1,-.5,.5,1].map(z=>3+.6*a+.4*b*b-.4*c+(.6+.3*a)*z+.12*noise())]
].map(([family,title,task,names,ranges,goals,type,simulate])=>({family,title,task,names,ranges,goals,type,simulate}))

export function features(type,[a,b,c]){
 const linear=[1,a,b,c],pairs=[a*b,a*c,b*c]
 switch(type){
 case 'mix':return [a,b,c,...pairs]
 case 'binary':return linear
 case 'robust':return [...linear,a*a,b*b,c*c]
 case 'quadratic':return [...linear,...pairs,a*a,b*b,c*c]
 default:return [...linear,...pairs]
 }
}
export function candidates(t){
 if(t==='mix')return blends(6)
 if(t==='robust')return grid.filter(([a,b,c])=>(a+b+1-c)%3===0)
 return t==='quadratic'?grid:corners
}
export function standard(t){
 if(t==='mix')return blends(3)
 if(t==='quadratic')return grid.filter(x=>x.filter(Boolean).length===2).concat([[0,0,0],[0,0,0],[0,0,0]])
 return candidates(t)
}
// Rank-building greedy start followed by single-point determinant exchanges.
// Ridge only during initialization. The reported design uses unregularized information.
export function logDet(X,ridge=0){
 const M=X[0].map((_,i)=>X[0].map((_,j)=>X.reduce((s,x)=>s+x[i]*x[j],i===j?ridge:0)))
 let score=0
 for(let i=0;i<M.length;i++){
 const pivot=M[i][i]
 if(pivot<1e-10)return -Infinity
 score+=Math.log(pivot)
 for(let j=i+1;j<M.length;j++)for(let k=i+1;k<M.length;k++)M[j][k]-=M[j][i]*M[i][k]/pivot
 }
 return score
}
export function optimal(t,n){
 const pool=candidates(t),X=pool.map(x=>features(t,x)),chosen=[]
 if(!Number.isInteger(n)||n<X[0].length||n>pool.length)throw Error('Choose '+X[0].length+' to '+pool.length+' distinct settings for this model.')
 for(let i=0;i<n;i++)chosen.push(X.filter(x=>!chosen.includes(x)).map(x=>[x,logDet([...chosen,x],1e-7)]).sort((a,b)=>b[1]-a[1])[0][0])
 let score=logDet(chosen)
 for(let pass=0;pass<50;pass++){
 let swap
 chosen.forEach((_,i)=>X.forEach(x=>{
 if(chosen.includes(x))return
 const test=chosen.slice();test[i]=x
 const value=logDet(test)
 if(value>score+1e-8){score=value;swap=[i,x]}
 }))
 if(!swap)break
 chosen[swap[0]]=swap[1]
 }
 return {points:chosen.map(x=>pool[X.indexOf(x)]),score}
}
export function run(s,x){
 const raw=s.simulate(...x)
 const y=s.type==='spread'?[Math.sqrt(raw.reduce((v,r)=>v+(r-avg(raw))**2,0)/(raw.length-1))]:
 s.type==='robust'?[-10*Math.log10(avg(raw.map(v=>v*v)))]:raw
 return {x,raw,y}
}
export function models(s,rows,options=[]){
 return s.goals.map((_,j)=>fitStudy(s.type,features,rows,j,options[j]))
}
export function score(y,goals){
 const parts=y.map((v,i)=>!Number.isFinite(v)?0:clip((v-goals[i][1])/(goals[i][2]-goals[i][1])))
 return {parts,D:parts.reduce((a,b)=>a*b,1)**(1/parts.length)}
}
export function search(s,models,goals,points){
 const opts=s.type==='mix'?blends(45):s.type==='quadratic'?Array.from({length:21**3},(_,i)=>[i%21,Math.floor(i/21)%21,Math.floor(i/441)].map(v=>v/10-1)).filter(x=>x.reduce((a,b)=>a+Math.abs(b),0)<=2.00001):s.type==='robust'?grid:points
 return opts.map(x=>({x,...score(models.map(m=>m.predict(x)),goals)})).sort((a,b)=>b.D-a.D)[0]
}
