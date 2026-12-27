export const rules=[
 'One point beyond 3σ','9 points on one side of center','6 increasing or decreasing','14 alternating up and down',
 '2 of 3 beyond 2σ on one side','4 of 5 beyond 1σ on one side','15 within 1σ','8 beyond 1σ on either side'
]
export function detect(values,selected,center,sd,offset=1){
 if(!selected.length)throw Error('Select at least one special-cause test.')
 const z=values.map((v,i)=>(v-center[i])/sd[i])
 const hits={}
 for(const id of selected){
  const span=[0,1,9,6,14,3,5,15,8][id]
  for(let i=span-1;i<values.length;i++){
   const start=i-span+1,window=z.slice(start,i+1)
   const steps=values.slice(start+1,i+1).map((v,j)=>Math.sign(v-values[start+j]))
   const side=(threshold,n)=>[1,-1].some(sign=>window.filter(v=>v*sign>threshold+1e-10).length>=n)
   const hit=id===1?side(3,1):id===2?side(0,9):
    id===3?steps.every(s=>s&&s===steps[0]):
    id===4?steps.every((s,j)=>s&&(!j||s===-steps[j-1])):
    id===5?side(2,2):id===6?side(1,4):
    id===7?window.every(v=>Math.abs(v)<=1+1e-10):window.every(v=>Math.abs(v)>1+1e-10)
   if(hit)(hits[i+offset]??=[]).push(id)
  }
 }
 return {hits,flags:Object.keys(hits).map(Number)}
}
export function signalTable(panels,selected){
 const rows=panels.flatMap(p=>selected.map(id=>{
  const points=p.flags.filter(i=>p.hits[i].includes(id))
  return points.length?'<tr><td>'+p.name+'</td><td>'+id+' · '+rules[id-1]+'</td><td>'+points.join(', ')+'</td></tr>':''
 })).join('')
 return '<p>Selected tests · '+selected.join(', ')+'</p>'+(rows?'<h3>Test results for special causes</h3><div class="scroll"><table><thead><tr><th>Chart</th><th>Test</th><th>Ending points</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'')
}
