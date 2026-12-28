export const joint=['hotelling','genVar','mewma']
const sum=v=>v.reduce((a,b)=>a+b,0),mean=v=>sum(v)/v.length,sq=x=>x*x
function cov(u,v){
 const a=mean(u),b=mean(v)
 return sum(u.map((t,i)=>(t-a)*(v[i]-b)))/(u.length-1)
}
export function jointChart(k,y,x,z,yn,xn,zn,limit,table){
 const groups=[]
 for(let i=0;i<z.length;i++){
  if(groups.at(-1)?.id!==z[i])groups.push({id:z[i],u:[],v:[]})
  groups.at(-1).u.push(y[i]);groups.at(-1).v.push(x[i])
 }
 const m=groups.length,n=groups[0].u.length
 if(m<4||n<3||groups.some(g=>g.u.length!==n)||new Set(z).size!==m)throw Error('Use at least four consecutive subgroups, each with the same number of paired readings (minimum three). Keep each ID together.')
 const matrices=groups.map(({u,v})=>[cov(u,u),cov(u,v),cov(v,v)])
 const [a,b,c]=[0,1,2].map(j=>mean(matrices.map(row=>row[j])))
 const det=a*c-b*b
 if(!(det>1e-12*a*c))throw Error('Within-subgroup covariance is singular. Check measurement resolution and redundant variables.')
 const mu=mean(y),nu=mean(x),r=n-1,df=m*r-1
 const gv=k==='genVar',ew=k==='mewma'
 const b1=(r-1)/r,b2=b1*((r+2)*(r+1)/sq(r)-b1)
 const center=gv?b1*det:null
 const upper=gv?center+3*Math.sqrt(b2)*det:ew?limit:2*(m-1)*r/df*jStat.centralF.inv(1-.00134989803156746,2,df)
 const lower=gv?Math.max(0,center-3*Math.sqrt(b2)*det):0
 if(!(upper>0&&Number.isFinite(upper)))throw Error('Enter a positive upper control limit.')
 let p=0,q=0
 const values=groups.map(({u,v},i)=>{
  if(gv){const [s,t,w]=matrices[i];return Math.max(0,s*w-t*t)}
  const w=ew?.2:1
  p=(1-w)*p+w*(mean(u)-mu);q=(1-w)*q+w*(mean(v)-nu)
  const scale=w/(2-w)*(1-(1-w)**(2*(i+1)))
  return n*(c*p*p-2*b*p*q+a*q*q)/(det*scale)
 })
 const signals=values.flatMap((v,i)=>v>upper||v<lower?[i]:[])
 table('Pooled Within-Subgroup Covariance Matrix',['Variable',yn,xn],[[yn,a,b],[xn,b,c]])
 const metric=gv?'Generalized Variance':ew?'MEWMA':'T²'
 table('Control Limits',['Subgroups','Size','LCL','Center','UCL'],[[m,n,gv?lower:'',center??'',upper]])
 table('Test Results for '+metric+' Chart',['Test','Points','Subgroup IDs'],[['One point beyond control limits',signals.map(i=>i+1).join(', ')||'None',signals.map(i=>groups[i].id).join(', ')]])
 table('Subgroup Statistics',[zn,'Mean '+yn,'Mean '+xn,metric],groups.map(({id,u,v},i)=>[id,mean(u),mean(v),values[i]]))
 const note=(ew?'Weight = 0.2. The UCL is user supplied. The example uses 10 as a teaching limit. Enter the calibrated limit from Minitab for your target average run length. ':gv?'Check the spread and relationship of the paired readings before interpreting mean shifts. ':'Phase I estimates use the same subgroups and pooled within covariance. Check dispersion first. ')+(signals.length?'Investigate subgroup IDs '+signals.map(i=>groups[i].id).join(', ')+' against the shift log.':'No points exceed these limits. This does not establish capability.')
 return {note,chart:{x:values.map((_,i)=>i+1),y:values,kind:'line',xlabel:'Sample',ylabel:metric,refs:[lower,upper],joint:true,signals,center}}
}
