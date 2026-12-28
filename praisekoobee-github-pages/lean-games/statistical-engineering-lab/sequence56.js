import {esc} from './plot.js?v=steps23'
// Observed sequence only. The connecting line imposes no fitted model.
export function sequence(values,axis,title){
 if(!values.length||!values.every(Number.isFinite))return ''
 const low=Math.min(...values),high=Math.max(...values)
 const pad=(high-low)*.08||Math.abs(low)*.01||1
 const a=low-pad,b=high+pad
 if(!Number.isFinite(b-a)||b<=a)return ''
 const X=i=>100+600*i/Math.max(1,values.length-1)
 const Y=v=>202-158*(v-a)/(b-a)
 const label=v=>Number(v.toPrecision(6))
 const points=values.map((v,i)=>X(i)+','+Y(v))
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 266" role="img" aria-label="'+esc(title)+'" font-family="Arial" font-size="13" text-anchor="middle" fill="#183346"><rect width="740" height="266" fill="white"/><text x="400" y="24" font-size="17">'+esc(title)+'</text>'
 for(let i=0;i<=4;i++){
  const y=202-158*i/4
  svg+='<path d="M100 '+y+'H700" stroke="#dce1e5"/><text x="92" y="'+(y+4)+'" text-anchor="end">'+label(a+(b-a)*i/4)+'</text>'
 }
 svg+='<rect x="100" y="44" width="600" height="158" stroke="#777" fill="none"/><polyline points="'+points.join(' ')+'" stroke="#1156a1" stroke-width="1.5" fill="none"/>'
 values.forEach((v,i)=>{
  if(i%Math.ceil(values.length/12)===0)svg+='<text x="'+X(i)+'" y="222">'+(i+1)+'</text>'
  svg+='<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="3" fill="#095299"><title>'+esc(axis)+' '+(i+1)+' · '+label(v)+'</title></circle>'
 })
 return svg+'<text x="400" y="249">'+esc(axis)+'</text></svg>'
}
