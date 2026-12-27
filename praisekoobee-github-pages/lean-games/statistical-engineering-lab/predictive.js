// Teaching implementations of CART, bootstrap aggregation and squared-error boosting.
// Continuous predictors only. The holdout never participates in split selection.
const range=n=>Array.from({length:n},(_,i)=>i)
const sum=a=>a.reduce((s,v)=>s+v,0),avg=a=>sum(a)/a.length
const check=(ok,message)=>{if(!ok)throw Error(message)}
export function roc(y,p){
 const pos=sum(y),neg=y.length-pos
 check(pos>0&&neg>0,'The holdout needs both classes to estimate ROC and lift.')
 const order=range(y.length).sort((a,b)=>p[b]-p[a])
 let tp=0,fp=0,area=0
 const rows=[['Above maximum',0,0,0,null]]
 order.forEach((i,j)=>{
  if(y[i]===1)tp++;else fp++
  if(p[order[j+1]]===p[i])return
  const last=rows.at(-1)
  area+=(fp/neg-last[1])*(tp/pos+last[2])/2
  rows.push([p[i],fp/neg,tp/pos,(j+1)/y.length,tp/(j+1)/(pos/y.length)])
 })
 return {rows,area}
}
function tree(indices,x,y,depth,rng,min){
 const total=sum(indices.map(i=>y[i])),n=indices.length,node={n,value:total/n}
 if(depth===0||n<min*2)return node
 let best=1e-12
 for(const j of rng?[Math.floor(rng()*x.length)]:range(x.length)){
  const col=x[j],sorted=indices.slice().sort((a,b)=>col[a]-col[b])
  let left=0
  for(let k=1;k<n;k++){
   left+=y[sorted[k-1]]
   const lo=col[sorted[k-1]],hi=col[sorted[k]]
   if(k<min||n-k<min||lo===hi)continue
   const gain=(left-total*k/n)**2*n/(k*(n-k))
   if(gain>best){best=gain;node.j=j;node.cut=lo+(hi-lo)/2}
  }
 }
 if(node.j!=null){
  const l=[],r=[]
  for(const i of indices)(x[node.j][i]<=node.cut?l:r).push(i)
  node.left=tree(l,x,y,depth-1,rng,min)
  node.right=tree(r,x,y,depth-1,rng,min)
 }
 return node
}
function predict(node,x,i){
 while(node.left)node=x[node.j][i]<=node.cut?node.left:node.right
 return node.value
}
function leaves(node,names,path=[],rows=[]){
 if(node.left){
  const name=names[node.j],cut=Number(node.cut.toPrecision(7))
  leaves(node.left,names,[...path,name+' ≤ '+cut],rows)
  leaves(node.right,names,[...path,name+' > '+cut],rows)
 }else rows.push([path.join(' and ')||'No split',node.n,node.value])
 return rows
}
export function predictive(key,y,x,names,param,table,stats){
 const binary=['cartC','forest','roc'].includes(key),n=y.length,cut=Math.floor(.7*n),train=range(cut),test=range(n-cut).map(j=>j+cut)
 check(n>=30,'Use at least 30 ordered rows. The final 30% are reserved for testing.')
 check(!binary||y.every(v=>v===0||v===1),'Use a 0/1 outcome with 1 coding the event.')
 check(!binary||new Set(y.slice(0,cut)).size===2,'Include both 0 and 1 in training.')
 const forest=key==='forest'||key==='roc',boost=key==='boost'
 const size=forest||boost?param:1,depth=forest?5:boost?2:param
 check(Number.isInteger(size)&&size>0&&size<=150&&Number.isInteger(depth)&&depth>=1&&depth<=6,'Choose 1–150 trees or a single-tree depth of 1–6.')
 const baseline=avg(y.slice(0,cut)),fitted=range(n).map(()=>boost?baseline:0)
 let seed=6901,first
 const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const oobN=range(cut).map(()=>0),oob=oobN.slice()
 for(let b=0;b<size;b++){
  const bag=forest?train.map(()=>Math.floor(rng()*cut)):train,used=new Set(bag)
  const residual=boost?train.map(i=>y[i]-fitted[i]):y
  const model=tree(bag,x,residual,depth,forest?rng:null,3)
  if(!b)first=model
  for(let i=0;i<n;i++){
   const v=predict(model,x,i)
   fitted[i]+=boost?.1*v:v/size
   if(forest&&i<cut&&!used.has(i)){oobN[i]++;oob[i]+=v}
  }
 }
 const pred=fitted.slice(cut),obs=y.slice(cut)
 const rows=test.map((i,j)=>[i+1,obs[j],pred[j],binary?+(pred[j]>=.5):obs[j]-pred[j]])
 let chart={kind:'line',x:test.map(i=>i+1),y:obs,other:pred,primary:'Observed',otherName:'Prediction',xlabel:'Holdout row',ylabel:binary?'Event probability':'Response',probability:binary}
 stats({'Training N':cut,'Test N':n-cut,Trees:size,'Max depth':depth,'Minimum leaf':3},'Model settings')
 let note=''
 if(binary){
  const confusion=[[0,0],[0,0]]
  obs.forEach((v,j)=>confusion[v][+(pred[j]>=.5)]++)
  const [[tn,fp],[fn,tp]]=confusion
  table('Confusion matrix · cutoff 0.50',['Actual','Predicted 0','Predicted 1'],[[0,tn,fp],[1,fn,tp]])
  const metrics={'Accuracy %':100*(tp+tn)/test.length,'Sensitivity':tp+fn?tp/(tp+fn):'Undefined','Specificity':tn+fp?tn/(tn+fp):'Undefined',Brier:avg(pred.map((v,j)=>(v-obs[j])**2))}
  if(forest){
   const used=train.filter(i=>oobN[i]>0)
   metrics['OOB N']=used.length
   metrics['OOB error']=used.length?avg(used.map(i=>Number(+(oob[i]/oobN[i]>=.5)!==y[i]))):'Undefined'
  }
  if(new Set(obs).size===2){
   const curve=roc(obs,pred)
   metrics.AUC=curve.area
   table('ROC and cumulative lift',['Cutoff','False positive rate','True positive rate','Selected share','Lift'],curve.rows)
   if(key==='roc'){
    const fpr=curve.rows.map(r=>r[1])
    chart={kind:'line',x:fpr,y:curve.rows.map(r=>r[2]),other:fpr,primary:'ROC',otherName:'Chance',xlabel:'False positive rate',ylabel:'True positive rate',probability:true}
   }
  }else if(key==='roc')throw Error('The holdout needs both classes to estimate ROC and lift.')
  else note='Only one class occurs in the holdout. AUC is undefined. '
  stats(metrics,'Holdout performance')
  note+='The model missed '+fn+' events and raised '+fp+' false alarms. Compare both costs before selecting a threshold.'
 }else{
  const errors=obs.map((v,j)=>v-pred[j]),rmse=Math.sqrt(avg(errors.map(v=>v*v))),ref=Math.sqrt(avg(obs.map(v=>(v-baseline)**2)))
  stats({'Test MAE':avg(errors.map(Math.abs)),'Test RMSE':rmse,'Mean baseline RMSE':ref,'Training RMSE':Math.sqrt(avg(train.map(i=>(fitted[i]-y[i])**2)))},'Validation')
  note=rmse<ref?'The model beat the training-mean baseline on this holdout. Confirm on another production campaign.':'The model did not improve on the training-mean baseline. Investigate predictor quality before deployment.'
 }
 if(!forest&&!boost)table('Terminal nodes',['Decision rule','Training N',binary?'Event probability':'Mean'],leaves(first,names))
 table('Holdout predictions',['Row','Observed','Predicted',binary?'Class':'Residual'],rows)
 return {chart,note:note+' This teaching model uses continuous predictors and fixed settings. Minitab model selection, pruning and sampling defaults differ.'}
}
