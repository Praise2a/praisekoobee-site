const defaultsSPC=[3,9,6,14,2,4,15,8]
let shiftTests=defaultsSPC.slice()
const ruleLabels=k=>['One point beyond '+k[0]+'σ',k[1]+' on one side',k[2]+' increasing or decreasing',k[3]+' alternating',k[4]+' of '+(k[4]+1)+' beyond 2σ on one side',k[5]+' of '+(k[5]+1)+' beyond 1σ on one side',k[6]+' within 1σ',k[7]+' outside 1σ on either side']
function nelson(z,k=shiftTests,max=8,values=z){
 const test=(i,n,fn,a=z)=>i<=max&&k[i-1]>0&&a.length>=n&&fn(a.slice(-n))
 const side=(a,t,n)=>[1,-1].some(s=>a.filter(v=>s*v>t).length>=n)
 return [test(1,1,a=>Math.abs(a[0])>k[0]),test(2,k[1],a=>side(a,0,k[1])),
 test(3,k[2],a=>[1,-1].some(s=>a.slice(1).every((v,i)=>s*(v-a[i])>0)),values),
 test(4,k[3],a=>a.slice(2).every((v,i)=>(v-a[i+1])*(a[i+1]-a[i])<0),values),
 test(5,k[4]+1,a=>side(a,2,k[4])),test(6,k[5]+1,a=>side(a,1,k[5])),
 test(7,k[6],a=>a.every(v=>Math.abs(v)<1)),test(8,k[7],a=>a.every(v=>Math.abs(v)>1))]
 .flatMap((ok,i)=>ok?[i+1]:[])
}
// Each denominator determines its own sampling error. Laney uses successive standardized differences.
function lotLimits(type,data,ref,K=3){
 const bin=['P','NP','LP','PD'].includes(type),count=type==='NP'||type==='C'
 const rate=ref.reduce((s,a)=>s+a[0],0)/ref.reduce((s,a)=>s+a[1],0)
 const se=n=>Math.sqrt(rate*(bin?1-rate:1)/n)
 const z=ref.map(([v,n])=>se(n)?(v/n-rate)/se(n):0)
 const sz=z.slice(1).reduce((s,v,i)=>s+Math.abs(v-z[i]),0)/(z.length-1)/1.128379167
 const laney=type==='LP'||type==='LU'
 return data.map(([v,n])=>{
  const m=count?n:1,c=rate*m,s=se(n)*m*(laney?sz:1)
  return {v:v*m/n,c,s,l:Math.max(0,c-K*s),u:Math.min(bin?m:Infinity,c+K*s),n,sz}
 })
}
